'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, setAuthToken } from '@/lib/api-client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Shield, CheckCircle2, User } from 'lucide-react';

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export default function AdminPage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigningRoles, setAssigningRoles] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    if (token) setAuthToken(token);
    fetchUsers();
  }, [user, token, router]);

  const fetchUsers = async () => {
    try {
      const res = await api.getUsers();
      setUsers(res.data.users);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignBuyer = async (userId: string) => {
    setAssigningRoles(prev => new Set(prev).add(userId));
    try {
      await api.assignRole(userId, 'buyer');
      toast.success('Buyer role assigned');
      fetchUsers();
    } catch {
      toast.error('Failed to assign role');
    } finally {
      setAssigningRoles(prev => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const getRoleColor = (role: string) => {
    if (role === 'admin') return 'bg-red-600';
    if (role === 'buyer') return 'bg-blue-600';
    if (role === 'problem-solver') return 'bg-green-600';
    return 'bg-gray-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-0 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3">
          <Shield className="w-7 h-7 sm:w-8 sm:h-8 text-red-500" />
          <h1 className="text-2xl sm:text-3xl font-bold text-black">
            Admin Panel
          </h1>
        </div>
      </motion.div>

      {/* Card */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl text-white">
            User Management
          </CardTitle>
          <CardDescription className="text-slate-400">
            {users.length} total users
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {users.map(u => (
            <motion.div
              key={u._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="
                flex flex-col gap-4
                sm:flex-row sm:items-center sm:justify-between
                p-4 rounded-lg
                bg-slate-700 border border-slate-600
              "
            >
              {/* User info */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center">
                  <User className="w-5 h-5 text-slate-300" />
                </div>
                <div>
                  <p className="text-white font-medium">{u.name}</p>
                  <p className="text-sm text-slate-400 break-all">
                    {u.email}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="
                flex flex-wrap gap-3
                sm:flex-nowrap sm:items-center
              ">
                <Badge className={`${getRoleColor(u.role)} text-white`}>
                  {u.role === 'problem-solver' ? 'Solver' : u.role}
                </Badge>

                {u.role !== 'admin' && u.role !== 'buyer' && (
                  <Button
                    size="sm"
                    onClick={() => handleAssignBuyer(u._id)}
                    disabled={assigningRoles.has(u._id)}
                  >
                    {assigningRoles.has(u._id) ? 'Assigning…' : 'Assign Buyer'}
                  </Button>
                )}

                {u.role === 'buyer' && (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                )}
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
