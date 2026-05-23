'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { useSimulationStore } from '../../store/simulationStore';
import { 
  LayoutDashboard, 
  Ticket as TicketIcon, 
  LogOut, 
  ChevronLeft, 
  ChevronRight, 
  Shield, 
  Zap, 
  User as UserIcon,
  Sparkles
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { motion, AnimatePresence } from 'framer-motion';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { activeScenario } = useSimulationStore();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard',
    },
    {
      name: 'Tickets',
      icon: TicketIcon,
      path: '/tickets',
    },
  ];

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'Agent': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default: return 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20';
    }
  };

  const getScenarioLabel = (scenario: string) => {
    switch (scenario) {
      case 'slow': return 'Slow API Active';
      case 'failure': return 'API Failing';
      case 'empty': return 'Empty Responses';
      case 'duplicate': return 'Duplicate Data';
      default: return 'Live Server';
    }
  };

  const getScenarioColor = (scenario: string) => {
    if (scenario === 'normal') return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    return 'bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse';
  };

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 76 : 260 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="hidden md:flex flex-col h-screen sticky top-0 border-r border-border bg-card/60 backdrop-blur z-30"
    >
      {/* Header Logo */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-border">
        <AnimatePresence mode="wait">
          {!isCollapsed ? (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2 font-bold text-lg tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent"
            >
              <Sparkles className="w-5 h-5 text-indigo-500 flex-shrink-0" />
              <span>OmniDesk</span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="w-full flex justify-center text-indigo-500"
            >
              <Sparkles className="w-6 h-6" />
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 rounded hover:bg-muted text-muted-foreground border border-transparent hover:border-border transition-all duration-200"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav Menu */}
      <div className="flex-1 py-6 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 relative group overflow-hidden ${
                isActive
                  ? 'text-primary bg-primary/5 border border-primary/10 shadow-sm shadow-primary/5'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'
              }`}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-105 ${isActive ? 'text-primary' : ''}`} />
              
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {item.name}
                </motion.span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-border bg-muted/20 space-y-3">
        {/* Simulation Indicator Widget */}
        {!isCollapsed && (
          <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 shadow-inner ${getScenarioColor(activeScenario)}`}>
            <div className="flex items-center gap-1.5 min-w-0">
              <Zap className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{getScenarioLabel(activeScenario)}</span>
            </div>
            {activeScenario !== 'normal' && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping flex-shrink-0" />
            )}
          </div>
        )}

        {/* Profile Card */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-semibold text-sm shadow flex-shrink-0">
              {user?.name ? user.name[0].toUpperCase() : <UserIcon className="w-4 h-4" />}
            </div>

            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col min-w-0"
              >
                <span className="font-semibold text-xs text-foreground truncate">{user?.name}</span>
                <span className="text-[10px] text-muted-foreground truncate">{user?.email}</span>
                <div className="flex mt-1">
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-md border font-bold ${getRoleColor(user?.role || 'User')}`}>
                    {user?.role}
                  </span>
                </div>
              </motion.div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {!isCollapsed && <ThemeToggle />}
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/15 transition-all duration-200"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
