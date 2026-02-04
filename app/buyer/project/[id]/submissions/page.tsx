'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, setAuthToken } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, X, FileUp, MessageSquare } from 'lucide-react';

interface Task {
  _id: string;
  title: string;
  description: string;
  status: string;
  deadline: string;
  solverId: string;
}

interface Submission {
  _id: string;
  taskId: string;
  fileName: string;
  fileUrl: string;
  status: string;
  feedback?: string;
  submittedAt: string;
  reviewedAt?: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
}

export default function SubmissionsPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<Map<string, User>>(new Map());
  const [submissions, setSubmissions] = useState<Map<string, Submission[]>>(new Map());
  const [loading, setLoading] = useState(true);
  const [reviewingSubmission, setReviewingSubmission] = useState<Submission | null>(null);
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'buyer') {
      router.push('/dashboard');
      return;
    }

    if (token) {
      setAuthToken(token);
    }

    fetchData();
  }, [user, token, router, projectId]);

  const fetchData = async () => {
    try {
      const [tasksRes, usersRes] = await Promise.all([
        api.getTasks(projectId),
        api.getUsers(),
      ]);

      setTasks(tasksRes.data.tasks);

      const userMap = new Map();
      usersRes.data.users.forEach((u: User) => {
        userMap.set(u._id, u);
      });
      setUsers(userMap);

      // Fetch submissions for each task
      const submissionsMap = new Map();
      for (const task of tasksRes.data.tasks) {
        try {
          const submissionsRes = await api.getSubmissions(task._id);
          submissionsMap.set(task._id, submissionsRes.data.submissions);
        } catch (error) {
          submissionsMap.set(task._id, []);
        }
      }
      setSubmissions(submissionsMap);
    } catch (error: any) {
      toast.error('Failed to load submissions');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmission = async (status: 'accepted' | 'rejected') => {
    if (!reviewingSubmission) return;

    setReviewing(true);
    try {
      await api.reviewSubmission(reviewingSubmission._id, status, reviewFeedback);
      toast.success(`Submission ${status === 'accepted' ? 'accepted' : 'rejected'}`);
      setReviewingSubmission(null);
      setReviewFeedback('');
      await fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to review submission');
    } finally {
      setReviewing(false);
    }
  };

  const getSubmissionStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-yellow-600 text-white';
      case 'accepted':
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

  const allSubmissions = Array.from(submissions.values()).flat();
  const pendingSubmissions = allSubmissions.filter(s => s.status === 'submitted');

  return (
    <div className="space-y-8">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => router.back()}
        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Project
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center gap-3"
      >
        <FileUp className="w-8 h-8 text-blue-500" />
        <h1 className="text-3xl font-bold text-white">Task Submissions</h1>
      </motion.div>

      {pendingSubmissions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="border-yellow-900 bg-slate-800 border-2">
            <CardHeader>
              <CardTitle className="text-white text-lg">
                Pending Review ({pendingSubmissions.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {pendingSubmissions.map((submission, idx) => {
                const task = tasks.find(t => t._id === submission.taskId);
                const solver = users.get(task?.solverId || '');

                return (
                  <motion.div
                    key={submission._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.05 }}
                    className="p-4 bg-slate-700 rounded-lg border border-slate-600"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-semibold text-white">{task?.title}</p>
                        <p className="text-sm text-slate-400 mb-2">
                          From {solver?.name} ({solver?.email})
                        </p>
                        <p className="text-sm text-slate-300 mb-3">{submission.fileName}</p>
                        <p className="text-xs text-slate-500">
                          Submitted: {new Date(submission.submittedAt).toLocaleString()}
                        </p>
                      </div>
                      <Badge className="bg-yellow-600 text-white ml-4">Pending</Badge>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            onClick={() => setReviewingSubmission(submission)}
                            variant="outline"
                            className="flex-1 border-slate-500 text-slate-300 hover:bg-slate-600"
                          >
                            <MessageSquare className="w-4 h-4 mr-2" />
                            Review
                          </Button>
                        </DialogTrigger>
                        {reviewingSubmission && (
                          <DialogContent className="border-slate-700 bg-slate-800">
                            <DialogHeader>
                              <DialogTitle className="text-white">Review Submission</DialogTitle>
                              <DialogDescription className="text-slate-400">
                                Review and approve/reject: {submission.fileName}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-medium text-slate-300">Feedback (Optional)</label>
                                <Textarea
                                  placeholder="Provide feedback to the solver..."
                                  value={reviewFeedback}
                                  onChange={(e) => setReviewFeedback(e.target.value)}
                                  className="mt-1 border-slate-600 bg-slate-700 text-white resize-none"
                                  disabled={reviewing}
                                  rows={4}
                                />
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => handleReviewSubmission('rejected')}
                                  disabled={reviewing}
                                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                                >
                                  {reviewing ? 'Processing...' : 'Reject'}
                                </Button>
                                <Button
                                  onClick={() => handleReviewSubmission('accepted')}
                                  disabled={reviewing}
                                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                                >
                                  {reviewing ? 'Processing...' : 'Accept'}
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        )}
                      </Dialog>
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
      >
        <Card className="border-slate-700 bg-slate-800">
          <CardHeader>
            <CardTitle className="text-white">All Submissions</CardTitle>
            <CardDescription className="text-slate-400">
              {allSubmissions.length} total submissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {allSubmissions.length === 0 ? (
              <p className="text-slate-400 text-center py-8">No submissions yet</p>
            ) : (
              <div className="space-y-4">
                {tasks.map((task, idx) => {
                  const taskSubmissions = submissions.get(task._id) || [];
                  if (taskSubmissions.length === 0) return null;

                  return (
                    <motion.div
                      key={task._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: idx * 0.05 }}
                    >
                      <div className="bg-slate-700 rounded-lg p-4 border border-slate-600">
                        <p className="font-semibold text-white mb-3">{task.title}</p>
                        <div className="space-y-2">
                          {taskSubmissions.map(sub => (
                            <div key={sub._id} className="flex items-center justify-between text-sm p-2 bg-slate-600 rounded">
                              <div>
                                <p className="text-slate-200">{sub.fileName}</p>
                                <p className="text-xs text-slate-400">
                                  {new Date(sub.submittedAt).toLocaleDateString()}
                                </p>
                              </div>
                              <Badge className={getSubmissionStatusColor(sub.status)}>
                                {sub.status === 'accepted' ? 'Accepted' :
                                 sub.status === 'rejected' ? 'Rejected' :
                                 'Pending'}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
