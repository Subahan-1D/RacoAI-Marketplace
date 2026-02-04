'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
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
import { Plus, Briefcase, Clock, CheckCircle2 } from 'lucide-react';

interface Project {
  _id: string;
  title: string;
  description: string;
  status: string;
  budget?: number;
  deadline?: string;
  assignedSolverId?: string;
  createdAt: string;
}

export default function BuyerPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [newProject, setNewProject] = useState({ title: '', description: '', budget: '', deadline: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'buyer') {
      router.push('/dashboard');
      return;
    }

    if (token) {
      setAuthToken(token);
    }

    fetchProjects();
  }, [user, token, router]);

  const fetchProjects = async () => {
    try {
      const response = await api.getProjects();
      const buyerProjects = response.data.projects.filter((p: Project) => p.buyerId === user?._id);
      setProjects(buyerProjects);
    } catch (error: any) {
      toast.error('Failed to load projects');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async () => {
    if (!newProject.title || !newProject.description) {
      toast.error('Title and description are required');
      return;
    }

    setCreating(true);
    try {
      await api.createProject(
        newProject.title,
        newProject.description,
        newProject.budget ? parseInt(newProject.budget) : undefined,
        newProject.deadline || undefined
      );
      toast.success('Project created successfully');
      setOpen(false);
      setNewProject({ title: '', description: '', budget: '', deadline: '' });
      await fetchProjects();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-yellow-600 text-white';
      case 'assigned':
        return 'bg-blue-600 text-white';
      case 'in-progress':
        return 'bg-purple-600 text-white';
      case 'completed':
        return 'bg-green-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
        return <Clock className="w-4 h-4" />;
      case 'assigned':
      case 'in-progress':
        return <Briefcase className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle2 className="w-4 h-4" />;
      default:
        return null;
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <Briefcase className="w-8 h-8 text-blue-500" />
          <h1 className="text-3xl font-bold text-white">My Projects</h1>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Create Project
            </Button>
          </DialogTrigger>
          <DialogContent className="border-slate-700 bg-slate-800">
            <DialogHeader>
              <DialogTitle className="text-white">Create New Project</DialogTitle>
              <DialogDescription className="text-slate-400">
                Post a new project for problem solvers to work on
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-300">Project Title</label>
                <Input
                  placeholder="e.g., E-commerce Platform Development"
                  value={newProject.title}
                  onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                  className="mt-1 border-slate-600 bg-slate-700 text-white"
                  disabled={creating}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-300">Description</label>
                <Textarea
                  placeholder="Describe the project requirements..."
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  className="mt-1 border-slate-600 bg-slate-700 text-white resize-none"
                  disabled={creating}
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-300">Budget (Optional)</label>
                  <Input
                    type="number"
                    placeholder="$5000"
                    value={newProject.budget}
                    onChange={(e) => setNewProject({ ...newProject, budget: e.target.value })}
                    className="mt-1 border-slate-600 bg-slate-700 text-white"
                    disabled={creating}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-300">Deadline (Optional)</label>
                  <Input
                    type="date"
                    value={newProject.deadline}
                    onChange={(e) => setNewProject({ ...newProject, deadline: e.target.value })}
                    className="mt-1 border-slate-600 bg-slate-700 text-white"
                    disabled={creating}
                  />
                </div>
              </div>
              <Button
                onClick={handleCreateProject}
                disabled={creating}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {creating ? 'Creating...' : 'Create Project'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="grid gap-4"
      >
        {projects.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Briefcase className="w-12 h-12 text-slate-500 mb-4" />
              <p className="text-slate-400">No projects yet. Create one to get started!</p>
            </CardContent>
          </Card>
        ) : (
          projects.map((project, idx) => (
            <motion.div
              key={project._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.05 }}
            >
              <Card
                className="border-slate-700 bg-slate-800 hover:border-slate-600 transition-colors cursor-pointer"
                onClick={() => router.push(`/buyer/project/${project._id}`)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-white">{project.title}</CardTitle>
                      <CardDescription className="text-slate-400 line-clamp-2 mt-1">
                        {project.description}
                      </CardDescription>
                    </div>
                    <Badge className={`${getStatusColor(project.status)} flex items-center gap-1`}>
                      {getStatusIcon(project.status)}
                      {project.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm">
                    <div className="text-slate-400">
                      {project.budget && <span>Budget: ${project.budget}</span>}
                      {project.deadline && (
                        <span className="ml-4">Due: {new Date(project.deadline).toLocaleDateString()}</span>
                      )}
                    </div>
                    {project.assignedSolverId && (
                      <Badge variant="outline" className="border-green-600 text-green-400">
                        Assigned
                      </Badge>
                    )}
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
