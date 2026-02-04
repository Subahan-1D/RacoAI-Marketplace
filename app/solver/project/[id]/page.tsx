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
import { ArrowLeft, Plus, CheckCircle2, Clock, FileUp, AlertCircle } from 'lucide-react';

interface Task {
  _id: string;
  title: string;
  description: string;
  status: string;
  deadline: string;
  createdAt: string;
}

interface ProjectDetail {
  _id: string;
  title: string;
  description: string;
  status: string;
  budget?: number;
  deadline?: string;
}

export default function SolverProjectPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', deadline: '' });
  const [creatingTask, setCreatingTask] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'problem-solver') {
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
      const [projectRes, tasksRes] = await Promise.all([
        api.getProject(projectId),
        api.getTasks(projectId),
      ]);

      setProject(projectRes.data);
      setTasks(tasksRes.data.tasks);
    } catch (error: any) {
      toast.error('Failed to load project');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async () => {
    if (!newTask.title || !newTask.description || !newTask.deadline) {
      toast.error('All fields are required');
      return;
    }

    setCreatingTask(true);
    try {
      await api.createTask(projectId, newTask.title, newTask.description, newTask.deadline);
      toast.success('Task created successfully');
      setCreateTaskOpen(false);
      setNewTask({ title: '', description: '', deadline: '' });
      await fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create task');
    } finally {
      setCreatingTask(false);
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'submitted':
        return <FileUp className="w-4 h-4" />;
      case 'rejected':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!project) {
    return <div className="flex items-center justify-center min-h-screen">Project not found</div>;
  }

  return (
    <div className="space-y-8">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => router.push('/solver')}
        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="border-slate-700 bg-slate-800">
          <CardHeader>
            <CardTitle className="text-2xl text-black">{project.title}</CardTitle>
            <CardDescription className="text-slate-400 mt-2">
              {project.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-4 text-sm">
            {project.budget && (
              <div>
                <p className="text-slate-400">Budget</p>
                <p className="text-white font-semibold">${project.budget}</p>
              </div>
            )}
            {project.deadline && (
              <div>
                <p className="text-slate-400">Deadline</p>
                <p className="text-white font-semibold">
                  {new Date(project.deadline).toLocaleDateString()}
                </p>
              </div>
            )}
            <div>
              <p className="text-slate-400">Tasks</p>
              <p className="text-white font-semibold">{tasks.length}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="flex items-center justify-between"
      >
        <h2 className="text-2xl font-bold text-white">Tasks / Sub-Modules</h2>
        <Dialog open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Create Task
            </Button>
          </DialogTrigger>
          <DialogContent className="border-slate-700 bg-slate-800">
            <DialogHeader>
              <DialogTitle className="text-white">Create New Task</DialogTitle>
              <DialogDescription className="text-slate-400">
                Create a sub-module or task for this project
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-300">Task Title</label>
                <Input
                  placeholder="e.g., User Authentication Module"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="mt-1 border-slate-600 bg-slate-700 text-white"
                  disabled={creatingTask}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300">Description</label>
                <Textarea
                  placeholder="Describe what this task involves..."
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="mt-1 border-slate-600 bg-slate-700 text-white resize-none"
                  disabled={creatingTask}
                  rows={4}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300">Deadline</label>
                <Input
                  type="date"
                  value={newTask.deadline}
                  onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                  className="mt-1 border-slate-600 bg-slate-700 text-white"
                  disabled={creatingTask}
                />
              </div>
              <Button
                onClick={handleCreateTask}
                disabled={creatingTask}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {creatingTask ? 'Creating...' : 'Create Task'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
        className="space-y-4"
      >
        {tasks.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Plus className="w-12 h-12 text-slate-500 mb-4" />
              <p className="text-slate-400">No tasks yet. Create one to get started!</p>
            </CardContent>
          </Card>
        ) : (
          tasks.map((task, idx) => (
            <motion.div
              key={task._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.05 }}
            >
              <Card
                className="border-slate-700 bg-slate-800 hover:border-slate-600 transition-colors cursor-pointer"
                onClick={() => router.push(`/solver/project/${projectId}/task/${task._id}`)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-white">{task.title}</CardTitle>
                      <CardDescription className="text-slate-400 line-clamp-2 mt-1">
                        {task.description}
                      </CardDescription>
                    </div>
                    <Badge className={`${getStatusColor(task.status)} flex items-center gap-1`}>
                      {getStatusIcon(task.status)}
                      <span className="capitalize">{task.status.replace('-', ' ')}</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm">
                    <div className="text-slate-400">
                      <Clock className="w-4 h-4 inline mr-2" />
                      Due: {new Date(task.deadline).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </motion.div>
    </div>
  );
}
