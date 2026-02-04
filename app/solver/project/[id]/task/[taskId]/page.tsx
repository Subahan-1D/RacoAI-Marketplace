'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, setAuthToken } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { ArrowLeft, Upload, CheckCircle2, Clock, AlertCircle, FileUp } from 'lucide-react';

interface TaskDetail {
  _id: string;
  title: string;
  description: string;
  status: string;
  deadline: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}

interface Submission {
  _id: string;
  fileUrl: string;
  fileName: string;
  status: string;
  feedback?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export default function TaskDetailPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const taskId = params.taskId as string;

  const [task, setTask] = useState<TaskDetail | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [taskStatusOpen, setTaskStatusOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('in-progress');

  useEffect(() => {
    if (!user || user.role !== 'problem-solver') {
      router.push('/dashboard');
      return;
    }

    if (token) {
      setAuthToken(token);
    }

    fetchData();
  }, [user, token, router, taskId]);

  const fetchData = async () => {
    try {
      const [taskRes, submissionsRes] = await Promise.all([
        api.getTaskById?.(taskId) || Promise.resolve({ data: null }),
        api.getSubmissions(taskId),
      ]);

      // For now, we'll fetch task from the tasks list
      const tasksRes = await api.getTasks(projectId);
      const foundTask = tasksRes.data.tasks.find((t: TaskDetail) => t._id === taskId);
      setTask(foundTask);
      setSubmissions(submissionsRes.data.submissions);
    } catch (error: any) {
      toast.error('Failed to load task');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitWork = async () => {
    if (!fileName || !fileUrl) {
      toast.error('Please provide a file name and URL');
      return;
    }

    setSubmitting(true);
    try {
      await api.createSubmission(taskId, fileUrl, fileName);
      toast.success('Work submitted successfully!');
      setSubmitOpen(false);
      setFileName('');
      setFileUrl('');
      await fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to submit work');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateTaskStatus = async () => {
    try {
      await api.updateTask(taskId, { status: newStatus });
      toast.success('Task status updated');
      setTaskStatusOpen(false);
      await fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update task status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'not-started':
        return 'bg-gray-600 text-white';
      case 'in-progress':
        return 'bg-blue-600 text-white';
      case 'submitted':
        return 'bg-yellow-600 text-white';
      case 'completed':
        return 'bg-green-600 text-white';
      case 'rejected':
        return 'bg-red-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!task) {
    return <div className="flex items-center justify-center min-h-screen">Task not found</div>;
  }

  const latestSubmission = submissions[submissions.length - 1];

  return (
    <div className="space-y-8">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => router.push(`/solver/project/${projectId}`)}
        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Project
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="border-slate-700 bg-slate-800">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl text-white">{task.title}</CardTitle>
                <CardDescription className="text-slate-400 mt-2">
                  {task.description}
                </CardDescription>
              </div>
              <Badge className={getStatusColor(task.status)}>
                {task.status.replace('-', ' ')}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-400">Deadline</p>
                <p className="text-white font-semibold">
                  {new Date(task.deadline).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Created</p>
                <p className="text-white font-semibold">
                  {new Date(task.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              {task.status === 'not-started' && (
                <Dialog open={taskStatusOpen} onOpenChange={setTaskStatusOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white flex-1">
                      Start Working
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="border-slate-700 bg-slate-800">
                    <DialogHeader>
                      <DialogTitle className="text-white">Start Task</DialogTitle>
                      <DialogDescription className="text-slate-400">
                        Mark this task as in-progress
                      </DialogDescription>
                    </DialogHeader>
                    <Button
                      onClick={handleUpdateTaskStatus}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Start Task
                    </Button>
                  </DialogContent>
                </Dialog>
              )}

              {(task.status === 'in-progress' || task.status === 'rejected') && (
                <Dialog open={submitOpen} onOpenChange={setSubmitOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-green-600 hover:bg-green-700 text-white flex-1">
                      <FileUp className="w-4 h-4 mr-2" />
                      Submit Work
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="border-slate-700 bg-slate-800 max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-white">Submit Completed Work</DialogTitle>
                      <DialogDescription className="text-slate-400">
                        Upload your ZIP file with the completed work
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-slate-300">File Name</label>
                        <Input
                          placeholder="e.g., task-submission.zip"
                          value={fileName}
                          onChange={(e) => setFileName(e.target.value)}
                          className="mt-1 border-slate-600 bg-slate-700 text-white"
                          disabled={submitting}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-slate-300">File URL / Path</label>
                        <Input
                          placeholder="/files/submission.zip"
                          value={fileUrl}
                          onChange={(e) => setFileUrl(e.target.value)}
                          className="mt-1 border-slate-600 bg-slate-700 text-white"
                          disabled={submitting}
                        />
                        <p className="text-xs text-slate-500 mt-1">
                          In production, this would be a file upload with Vercel Blob
                        </p>
                      </div>
                      <Button
                        onClick={handleSubmitWork}
                        disabled={submitting}
                        className="w-full bg-green-600 hover:bg-green-700 text-white"
                      >
                        {submitting ? 'Submitting...' : 'Submit Work'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {submissions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="border-slate-700 bg-slate-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Upload className="w-5 h-5 text-blue-500" />
                Submissions ({submissions.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {submissions.map((submission, idx) => (
                <motion.div
                  key={submission._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.05 }}
                  className="p-4 bg-slate-700 rounded-lg border border-slate-600"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-white">{submission.fileName}</p>
                      <p className="text-sm text-slate-400">
                        {new Date(submission.submittedAt).toLocaleString()}
                      </p>
                    </div>
                    <Badge className={getStatusColor(submission.status)}>
                      {submission.status === 'accepted' ? 'Accepted' : 
                       submission.status === 'rejected' ? 'Rejected' : 
                       'Under Review'}
                    </Badge>
                  </div>

                  {submission.feedback && (
                    <div className="mt-3 p-3 bg-slate-600 rounded text-sm text-slate-200 border-l-2 border-yellow-500">
                      <p className="font-medium mb-1">Feedback:</p>
                      {submission.feedback}
                    </div>
                  )}

                  {submission.status === 'accepted' && (
                    <div className="mt-3 flex items-center gap-2 text-green-400 text-sm">
                      <CheckCircle2 className="w-4 h-4" />
                      Approved on {new Date(submission.reviewedAt || '').toLocaleDateString()}
                    </div>
                  )}
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
