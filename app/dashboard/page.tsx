'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();

  if (!user) {
    return null;
  }

  // Route to appropriate dashboard based on role
  if (user.role === 'admin') {
    router.push('/admin');
  } else if (user.role === 'buyer') {
    router.push('/buyer');
  } else if (user.role === 'problem-solver') {
    router.push('/solver');
  }

  return null;
}
