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
import { ArrowLeft, UserCheck, Send, FileText, Clock } from 'lucide-react';

interface Request {
  _id: string;
  solverId: string;
  status: string;
  proposal?: string;
  createdAt: string;
}

interface ProjectDetail {
  _id: string;
  title: string;
  description: string;
  status: string;
  budget?: number;
  deadline?: string;
  assignedSolverId?: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
}

export default function ProjectDetailPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [requests, setRequests] = useState<Request[]>([]);
  const [users, setUsers] = useState<Map<string, User>>(new Map());
  const [loading, setLoading] = useState(true);
  const [reviewingRequest, setReviewingRequest] = useState<Request | null>(null);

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
      const [projectRes, requestsRes, usersRes] = await Promise.all([
        api.getProject(projectId),
        api.getRequests(projectId),
        api.getUsers(),
      ]);

      setProject(projectRes.data);
      setRequests(requestsRes.data.requests);

      const userMap = new Map();
      usersRes.data.users.forEach((u: User) => {
        userMap.set(u._id, u);
      });
      setUsers(userMap);
    } catch (error: any) {
      toast.error('Failed to load project');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequest = async (requestId: string) => {
    try {
      await api.approveRequest(requestId);
      toast.success('Request approved and solver assigned!');
      await fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to approve request');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!project) {
    return <div className="flex items-center justify-center min-h-screen">Project not found</div>;
  }

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const approvedRequest = requests.find(r => r.status === 'accepted');

  return (
    <div className="space-y-8">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => router.back()}
        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Projects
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
                <CardTitle className="text-2xl text-white">{project.title}</CardTitle>
                <CardDescription className="text-slate-400 mt-2">
                  {project.description}
                </CardDescription>
              </div>
              <Badge className="bg-blue-600 text-white">
                {project.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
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
                <p className="text-slate-400">Status</p>
                <p className="text-white font-semibold capitalize">{project.status}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {project.status === 'open' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="border-slate-700 bg-slate-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Send className="w-5 h-5 text-blue-500" />
                Requests ({pendingRequests.length})
              </CardTitle>
              <CardDescription className="text-slate-400">
                Problem solvers interested in this project
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingRequests.length === 0 ? (
                <p className="text-slate-400 text-center py-8">No requests yet</p>
              ) : (
                <div className="space-y-4">
                  {pendingRequests.map((request, idx) => {
                    const solver = users.get(request.solverId);
                    return (
                      <motion.div
                        key={request._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.05 }}
                        className="p-4 bg-slate-700 rounded-lg border border-slate-600"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-semibold text-white">{solver?.name}</p>
                            <p className="text-sm text-slate-400">{solver?.email}</p>
                            {request.proposal && (
                              <div className="mt-3 p-3 bg-slate-600 rounded text-sm text-slate-200">
                                <p className="font-medium mb-1 flex items-center gap-2">
                                  <FileText className="w-4 h-4" /> Proposal
                                </p>
                                {request.proposal}
                              </div>
                            )}
                            <p className="text-xs text-slate-500 mt-2">
                              <Clock className="w-3 h-3 inline mr-1" />
                              {new Date(request.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Button
                            onClick={() => handleApproveRequest(request._id)}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <UserCheck className="w-4 h-4 mr-2" />
                            Assign Solver
                          </Button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {project.status === 'assigned' && approvedRequest && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="border-green-900 bg-slate-800 border-2">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-green-500" />
                Assigned Solver
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const solver = users.get(approvedRequest.solverId);
                return (
                  <div className="p-4 bg-slate-700 rounded-lg">
                    <p className="font-semibold text-white">{solver?.name}</p>
                    <p className="text-sm text-slate-400">{solver?.email}</p>
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {(project.status === 'in-progress' || project.status === 'completed') && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Button
            onClick={() => router.push(`/buyer/project/${projectId}/submissions`)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            View Task Submissions
          </Button>
        </motion.div>
      )}
    </div>
  );
}
