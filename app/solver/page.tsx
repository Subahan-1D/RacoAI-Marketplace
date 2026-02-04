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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Zap, Send, CheckCircle2, Clock, BriefcaseIcon as BriefcaseOpen } from 'lucide-react';

interface Project {
  _id: string;
  title: string;
  description: string;
  budget?: number;
  deadline?: string;
  status: string;
  buyerId: string;
}

interface MyAssignment {
  _id: string;
  title: string;
  description: string;
  budget?: number;
  deadline?: string;
  status: string;
}

export default function SolverPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [availableProjects, setAvailableProjects] = useState<Project[]>([]);
  const [myProject, setMyProject] = useState<MyAssignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [proposalOpen, setProposalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [proposal, setProposal] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'problem-solver') {
      router.push('/dashboard');
      return;
    }

    if (token) {
      setAuthToken(token);
    }

    fetchData();
  }, [user, token, router]);

  const fetchData = async () => {
    try {
      const projectsRes = await api.getProjects();
      const openProjects = projectsRes.data.projects.filter(
        (p: Project) => p.status === 'open'
      );
      setAvailableProjects(openProjects);

      // Check if user is assigned to a project
      const assignedProject = projectsRes.data.projects.find(
        (p: Project) => p.assignedSolverId === user?._id
      );
      if (assignedProject) {
        setMyProject(assignedProject);
      }
    } catch (error: any) {
      toast.error('Failed to load projects');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProposal = async () => {
    if (!selectedProject || !proposal) {
      toast.error('Please write a proposal');
      return;
    }

    setSubmitting(true);
    try {
      await api.createRequest(selectedProject._id, proposal);
      toast.success('Proposal submitted successfully!');
      setProposalOpen(false);
      setProposal('');
      setSelectedProject(null);
      await fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to submit proposal');
    } finally {
      setSubmitting(false);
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
        className="flex items-center gap-3"
      >
        <Zap className="w-8 h-8 text-green-500" />
        <h1 className="text-3xl font-bold text-red-500">Problem Solver Dashboard</h1>
      </motion.div>

      <Tabs defaultValue={myProject ? 'my-project' : 'available'} className="space-y-6">
        <TabsList className="bg-slate-800 border-slate-700">
          {myProject && (
            <TabsTrigger value="my-project" className="data-[state=active]:bg-blue-600">
              My Project
            </TabsTrigger>
          )}
          <TabsTrigger value="available" className="data-[state=active]:bg-blue-600">
            Available Projects
          </TabsTrigger>
        </TabsList>

        {myProject && (
          <TabsContent value="my-project" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-green-900 bg-slate-800 border-2">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-2xl text-white">{myProject.title}</CardTitle>
                      <CardDescription className="text-slate-400 mt-2">
                        {myProject.description}
                      </CardDescription>
                    </div>
                    <Badge className="bg-green-600 text-white">
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Assigned
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    {myProject.budget && (
                      <div>
                        <p className="text-slate-400">Budget</p>
                        <p className="text-white font-semibold">${myProject.budget}</p>
                      </div>
                    )}
                    {myProject.deadline && (
                      <div>
                        <p className="text-slate-400">Deadline</p>
                        <p className="text-white font-semibold">
                          {new Date(myProject.deadline).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    <div>
                      <p className="text-slate-400">Status</p>
                      <p className="text-white font-semibold capitalize">{myProject.status}</p>
                    </div>
                  </div>

                  <Button
                    onClick={() => router.push(`/solver/project/${myProject._id}`)}
                    className="bg-blue-600 hover:bg-blue-700 text-white w-full"
                  >
                    <BriefcaseOpen className="w-4 h-4 mr-2" />
                    Manage Tasks
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        )}

        <TabsContent value="available" className="space-y-6">
          {availableProjects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-slate-700 bg-slate-800 border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BriefcaseOpen className="w-12 h-12 text-slate-500 mb-4" />
                  <p className="text-slate-400">No available projects right now</p>
                  <p className="text-slate-500 text-sm mt-1">Check back later for new opportunities</p>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {availableProjects.map((project, idx) => (
                <motion.div
                  key={project._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.05 }}
                >
                  <Card className="border-slate-700 bg-slate-800 hover:border-slate-600 transition-colors">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-white">{project.title}</CardTitle>
                          <CardDescription className="text-slate-400 line-clamp-2 mt-1">
                            {project.description}
                          </CardDescription>
                        </div>
                        {project.budget && (
                          <Badge className="bg-blue-600 text-white ml-4">
                            ${project.budget}
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between">
                      <div className="text-sm text-slate-400">
                        {project.deadline && (
                          <>
                            <Clock className="w-4 h-4 inline mr-2" />
                            Due: {new Date(project.deadline).toLocaleDateString()}
                          </>
                        )}
                      </div>
                      <Dialog open={proposalOpen && selectedProject?._id === project._id} onOpenChange={setProposalOpen}>
                        <DialogTrigger asChild>
                          <Button
                            onClick={() => setSelectedProject(project)}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <Send className="w-4 h-4 mr-2" />
                            Submit Proposal
                          </Button>
                        </DialogTrigger>
                        {selectedProject && (
                          <DialogContent className="border-slate-700 bg-slate-800">
                            <DialogHeader>
                              <DialogTitle className="text-white">Submit Proposal</DialogTitle>
                              <DialogDescription className="text-slate-400">
                                Write a proposal for {selectedProject.title}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <label className="text-sm font-medium text-slate-300">Your Proposal</label>
                                <Textarea
                                  placeholder="Describe your approach, experience, timeline, etc."
                                  value={proposal}
                                  onChange={(e) => setProposal(e.target.value)}
                                  className="mt-1 border-slate-600 bg-slate-700 text-white resize-none"
                                  disabled={submitting}
                                  rows={6}
                                />
                              </div>
                              <Button
                                onClick={handleSubmitProposal}
                                disabled={submitting}
                                className="w-full bg-green-600 hover:bg-green-700 text-white"
                              >
                                {submitting ? 'Submitting...' : 'Submit Proposal'}
                              </Button>
                            </div>
                          </DialogContent>
                        )}
                      </Dialog>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
