'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/authStore';
import { Sparkles, RefreshCw } from 'lucide-react';

export default function RootLandingPage() {
  const router = useRouter();
  const { token } = useAuthStore();

  useEffect(() => {
    // Quick redirect depending on login state
    if (token) {
      router.replace('/dashboard');
    } else {
      router.replace('/login');
    }
  }, [token, router]);

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground space-y-4">
      <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary/10">
        <Sparkles className="w-6 h-6 animate-pulse" />
      </div>
      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
        <RefreshCw className="w-3.5 h-3.5 animate-spin text-primary" />
        <span>Initializing SaaS Workspace...</span>
      </div>
    </main>
  );
}
