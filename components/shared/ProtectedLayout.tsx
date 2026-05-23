'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { useSimulationStore } from '../../store/simulationStore';
import { apiService } from '../../services/api';
import Sidebar from './Sidebar';
import CommandPalette from './CommandPalette';
import ThemeToggle from './ThemeToggle';
import { 
  Sparkles, 
  RefreshCw, 
  Menu, 
  X,
  LogOut,
  LayoutDashboard,
  Ticket as TicketIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { token, user, login, logout, setUser } = useAuthStore();
  const { randomizeScenario, hasInteracted } = useSimulationStore();
  
  const [isVerifying, setIsVerifying] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 1. JWT auth Verification & Profile Synchronization on mount/refresh
  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setIsVerifying(false);
        router.replace('/login');
        return;
      }

      try {
        // Fetch fresh profile from backend using JWT
        const response = await apiService.auth.me();
        if (response.success && response.user) {
          setUser(response.user);
        } else {
          throw new Error('Token verification failed');
        }
      } catch (err) {
        console.error('Session verification crashed, logging out:', err);
        logout();
        router.replace('/login');
      } finally {
        setIsVerifying(false);
      }
    };

    verifySession();
  }, [token, router, setUser, logout]);

  // 2. Tricky requirement: Randomize simulated API scenario on page load (refresh)
  // We only run this if the user hasn't manually overridden it yet to keep developer feedback highly consistent!
  useEffect(() => {
    if (!hasInteracted && token) {
      randomizeScenario();
    }
  }, [randomizeScenario, hasInteracted, token]);

  if (isVerifying) {
    return (
      <main className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground space-y-4">
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary/10">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-primary" />
          <span>Verifying secure SaaS session...</span>
        </div>
      </main>
    );
  }

  const handleMobileNav = (path: string) => {
    setMobileMenuOpen(false);
    router.push(path);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* 1. DESKTOP Collapsible Sidebar */}
      <Sidebar />

      {/* 2. MAIN LAYOUT WRAPPER */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        
        {/* MOBILE TOP BAR (COLLAPSIBLE SIDEBAR DRAWERS) */}
        <header className="h-16 border-b border-border bg-card/75 backdrop-blur flex md:hidden items-center justify-between px-5 sticky top-0 z-20">
          <div className="flex items-center gap-2 font-black text-sm tracking-tight text-indigo-500">
            <Sparkles className="w-4.5 h-4.5" />
            <span>OmniDesk</span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 rounded-lg border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* MOBILE MENU DRAWER OVERLAY */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />

              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="w-72 bg-card border-l border-border h-full relative z-10 flex flex-col justify-between p-6 shadow-2xl"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="font-bold text-xs tracking-wide text-muted-foreground uppercase">Navigation Menu</span>
                    <button 
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-1 rounded-lg border border-border text-muted-foreground"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => handleMobileNav('/dashboard')}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-muted text-sm font-semibold text-foreground transition-all"
                    >
                      <LayoutDashboard className="w-5 h-5 text-primary" />
                      <span>Dashboard Analytics</span>
                    </button>
                    <button
                      onClick={() => handleMobileNav('/tickets')}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-muted text-sm font-semibold text-foreground transition-all"
                    >
                      <TicketIcon className="w-5 h-5 text-primary" />
                      <span>Tickets Board</span>
                    </button>
                  </div>
                </div>

                <div className="border-t border-border pt-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-xs">
                      {user?.name[0].toUpperCase()}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-foreground truncate">{user?.name}</span>
                      <span className="text-[9px] text-muted-foreground truncate">{user?.role}</span>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full py-2.5 rounded-xl border border-destructive/20 bg-destructive/5 hover:bg-destructive text-destructive hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* 3. SCROLLABLE CHILDREN MAIN FRAME */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto min-w-0 relative">
          {children}

          {/* Floating Command Palette Spotlight HUD Trigger */}
          <div className="fixed bottom-6 right-6 z-20 hidden md:block">
            <CommandPalette />
          </div>
        </main>
      </div>
    </div>
  );
}
