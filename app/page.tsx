'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Zap, Users, Briefcase, CheckCircle2, ArrowRight } from 'lucide-react';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <header className="border-b border-slate-700 bg-slate-800/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">
              R
            </div>
            <h1 className="text-xl font-bold text-white">RacoAI Marketplace</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={() => router.push('/auth/login')}
              variant="ghost"
              className="text-slate-300 hover:text-white hover:bg-slate-700"
            >
              Login
            </Button>
            <Button
              onClick={() => router.push('/auth/register')}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <h2 className="text-5xl md:text-6xl font-bold text-white leading-tight">
            Connect Buyers with
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent"> Expert Problem Solvers</span>
          </h2>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            A modern marketplace platform for posting projects, requesting work, and delivering exceptional results with clear workflow management and task tracking.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <Button
              onClick={() => router.push('/auth/register')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg"
            >
              Get Started <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button
              onClick={() => router.push('/auth/login')}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700 px-8 py-6 text-lg"
            >
              Sign In
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <motion.h3
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-bold text-white text-center mb-12"
        >
          Powerful Features for Everyone
        </motion.h3>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Admin Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0 }}
          >
            <Card className="border-slate-700 bg-slate-800 hover:border-slate-600 transition-colors h-full">
              <CardHeader>
                <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center mb-3">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-white">Admin Control</CardTitle>
                <CardDescription className="text-slate-400">
                  Manage users and assign roles
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-slate-400">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  <span>Assign buyer roles to users</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  <span>View all users and projects</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  <span>System oversight</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Buyer Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className="border-slate-700 bg-slate-800 hover:border-slate-600 transition-colors h-full">
              <CardHeader>
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mb-3">
                  <Briefcase className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-white">For Buyers</CardTitle>
                <CardDescription className="text-slate-400">
                  Post projects and find solvers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-slate-400">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  <span>Create and manage projects</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  <span>Review solver proposals</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  <span>Review task submissions</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Solver Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="border-slate-700 bg-slate-800 hover:border-slate-600 transition-colors h-full">
              <CardHeader>
                <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center mb-3">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-white">For Problem Solvers</CardTitle>
                <CardDescription className="text-slate-400">
                  Find work and build your portfolio
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-slate-400">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  <span>Browse available projects</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  <span>Create tasks and manage deadlines</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-1 flex-shrink-0" />
                  <span>Submit completed work for review</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <motion.h3
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-bold text-white text-center mb-12"
        >
          How It Works
        </motion.h3>

        <div className="grid md:grid-cols-4 gap-4">
          {[
            { num: 1, title: 'Post Project', desc: 'Buyers create projects with details' },
            { num: 2, title: 'Request Work', desc: 'Solvers submit proposals' },
            { num: 3, title: 'Assign', desc: 'Buyer selects a solver' },
            { num: 4, title: 'Deliver', desc: 'Solver submits work for review' },
          ].map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="relative"
            >
              <Card className="border-slate-700 bg-slate-800 text-center">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center font-bold text-white mx-auto mb-4">
                    {step.num}
                  </div>
                  <h4 className="text-white font-semibold mb-2">{step.title}</h4>
                  <p className="text-slate-400 text-sm">{step.desc}</p>
                </CardContent>
              </Card>
              {idx < 3 && (
                <div className="hidden md:block absolute top-1/2 -right-2 w-4 h-0.5 bg-gradient-to-r from-blue-600 to-transparent transform -translate-y-1/2" />
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl p-12 text-center"
        >
          <h3 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h3>
          <p className="text-blue-100 mb-8 text-lg">
            Join thousands of users connecting on the RacoAI Marketplace
          </p>
          <Button
            onClick={() => router.push('/auth/register')}
            className="bg-white text-blue-600 hover:bg-slate-100 px-8 py-6 text-lg font-semibold"
          >
            Sign Up Now <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-800/50 mt-20 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400">
          <p>&copy;{new Date().getFullYear()} RacoAI Marketplace. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
