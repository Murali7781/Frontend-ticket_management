'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTicketStore } from '../../store/ticketStore';
import { useSimulationStore } from '../../store/simulationStore';
import { 
  Search, 
  Terminal, 
  LayoutDashboard, 
  Ticket as TicketIcon, 
  Zap, 
  Moon, 
  Sun,
  X,
  FileCode2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  const router = useRouter();
  const { tickets } = useTicketStore();
  const { activeScenario, setScenario } = useSimulationStore();
  
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Monitor keys for Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Autofocus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen]);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
    setIsOpen(false);
  };

  // Commands lists
  const globalCommands = [
    {
      id: 'nav_dash',
      title: 'Navigate to Dashboard',
      subtitle: 'View analytics, stats, and recent activities',
      icon: LayoutDashboard,
      action: () => { router.push('/dashboard'); setIsOpen(false); }
    },
    {
      id: 'nav_tix',
      title: 'Navigate to Tickets Board',
      subtitle: 'Create, edit, filter, and assign support tickets',
      icon: TicketIcon,
      action: () => { router.push('/tickets'); setIsOpen(false); }
    },
    {
      id: 'theme_toggle',
      title: 'Toggle Color Theme',
      subtitle: 'Switch between Dark and Light mode themes',
      icon: Moon,
      action: () => { toggleTheme(); }
    },
    {
      id: 'sim_normal',
      title: 'Simulation: Live normal connection',
      subtitle: 'Reset API to default database requests',
      icon: Zap,
      action: () => { setScenario('normal'); setIsOpen(false); window.location.reload(); }
    },
    {
      id: 'sim_slow',
      title: 'Simulation: Slow API response',
      subtitle: 'Add 3.5s lag to visualize skeleton loading screens',
      icon: Zap,
      action: () => { setScenario('slow'); setIsOpen(false); window.location.reload(); }
    },
    {
      id: 'sim_fail',
      title: 'Simulation: Full API Failure (500 Error)',
      subtitle: 'Verify recovery buttons and fallback state elements',
      icon: Zap,
      action: () => { setScenario('failure'); setIsOpen(false); window.location.reload(); }
    },
    {
      id: 'sim_empty',
      title: 'Simulation: Empty Responses',
      subtitle: 'Test dashboard and board behavior on zero record lists',
      icon: Zap,
      action: () => { setScenario('empty'); setIsOpen(false); window.location.reload(); }
    },
    {
      id: 'sim_dup',
      title: 'Simulation: Duplicate Records',
      subtitle: 'Observe duplicate filters and warning UI elements',
      icon: Zap,
      action: () => { setScenario('duplicate'); setIsOpen(false); window.location.reload(); }
    }
  ];

  // Fuzzy match tickets based on title
  const matchedTickets = query
    ? tickets.filter(t => t.title.toLowerCase().includes(query.toLowerCase())).slice(0, 5)
    : [];

  const matchedCommands = query
    ? globalCommands.filter(c => c.title.toLowerCase().includes(query.toLowerCase()) || c.subtitle.toLowerCase().includes(query.toLowerCase()))
    : globalCommands;

  const totalItems = matchedTickets.length + matchedCommands.length;

  // Handle keyboard index scrolling
  useEffect(() => {
    const handleScrollKeys = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % totalItems);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + totalItems) % totalItems);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        triggerItemAction(selectedIndex);
      }
    };

    window.addEventListener('keydown', handleScrollKeys);
    return () => window.removeEventListener('keydown', handleScrollKeys);
  }, [isOpen, totalItems, selectedIndex]);

  const triggerItemAction = (index: number) => {
    if (index < matchedTickets.length) {
      // It's a ticket click
      const ticket = matchedTickets[index];
      // Open ticket in details modal or navigate to tickets board
      router.push(`/tickets?id=${ticket._id}`);
      setIsOpen(false);
    } else {
      // It's a command click
      const commandIndex = index - matchedTickets.length;
      matchedCommands[commandIndex].action();
    }
  };

  return (
    <>
      {/* Floating Trigger Info bar in Page layouts */}
      <div 
        onClick={() => setIsOpen(true)}
        className="hidden md:flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg border border-border bg-card/40 backdrop-blur cursor-pointer hover:bg-muted/40 hover:text-foreground text-muted-foreground transition-all duration-200"
      >
        <Terminal className="w-3.5 h-3.5" />
        <span>Press</span>
        <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px] font-mono shadow-sm">Ctrl K</kbd>
        <span>to trigger actions</span>
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
            {/* Dark blur backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Main Command Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="w-full max-w-2xl rounded-2xl border border-border bg-card/95 backdrop-blur-xl shadow-2xl overflow-hidden relative z-10 glass-panel flex flex-col max-h-[70vh]"
            >
              {/* Search Bar Input */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
                <Search className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search tickets or select system controls..."
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                  className="w-full bg-transparent border-0 outline-none text-foreground placeholder-muted-foreground text-sm focus:ring-0"
                />
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors duration-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-2 min-h-[200px]">
                {totalItems === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                    <Search className="w-8 h-8 stroke-[1.5] mb-2" />
                    <p className="text-sm font-medium">No results found matching &quot;{query}&quot;</p>
                    <p className="text-xs mt-1">Try searching for &quot;SSO&quot;, &quot;SSO&quot; or changing parameters.</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {/* Tickets Section */}
                    {matchedTickets.length > 0 && (
                      <div className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                        Matching Tickets
                      </div>
                    )}
                    {matchedTickets.map((ticket, index) => {
                      const isSel = selectedIndex === index;
                      return (
                        <div
                          key={ticket._id}
                          onClick={() => triggerItemAction(index)}
                          onMouseEnter={() => setSelectedIndex(index)}
                          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
                            isSel ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'hover:bg-muted/40 text-foreground'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500 flex-shrink-0">
                              <FileCode2 className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-semibold truncate">{ticket.title}</span>
                              <span className="text-[10px] text-muted-foreground truncate">{ticket.category} • Priority: {ticket.priority}</span>
                            </div>
                          </div>
                          {isSel && <ArrowRight className="w-3.5 h-3.5 text-primary flex-shrink-0 animate-pulse" />}
                        </div>
                      );
                    })}

                    {/* Commands Section */}
                    {matchedCommands.length > 0 && matchedTickets.length > 0 && (
                      <div className="px-3 py-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider mt-3">
                        System Actions & Commands
                      </div>
                    )}
                    {matchedCommands.map((cmd, index) => {
                      const actualIndex = index + matchedTickets.length;
                      const isSel = selectedIndex === actualIndex;
                      const CmdIcon = cmd.icon;
                      
                      // Highlight simulated scenario triggers
                      const isSimulation = cmd.id.startsWith('sim_');
                      const isActiveSim = isSimulation && activeScenario === cmd.id.replace('sim_', '');

                      return (
                        <div
                          key={cmd.id}
                          onClick={() => triggerItemAction(actualIndex)}
                          onMouseEnter={() => setSelectedIndex(actualIndex)}
                          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
                            isSel ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'hover:bg-muted/40 text-foreground'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`p-2 rounded-lg flex-shrink-0 ${
                              isActiveSim ? 'bg-amber-500/10 text-amber-500' : 'bg-secondary text-muted-foreground'
                            }`}>
                              <CmdIcon className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-semibold flex items-center gap-2">
                                {cmd.title}
                                {isActiveSim && (
                                  <span className="text-[8px] bg-amber-500/15 text-amber-500 border border-amber-500/25 px-1 rounded-md font-bold uppercase tracking-wide">Active</span>
                                )}
                              </span>
                              <span className="text-[10px] text-muted-foreground truncate">{cmd.subtitle}</span>
                            </div>
                          </div>
                          {isSel && <ArrowRight className="w-3.5 h-3.5 text-primary flex-shrink-0 animate-pulse" />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bottom Instructions Panel */}
              <div className="px-5 py-3 border-t border-border bg-muted/30 flex items-center justify-between text-[10px] text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-muted border border-border">↑↓</kbd> to navigate</span>
                  <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-muted border border-border">Enter</kbd> to select</span>
                  <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 rounded bg-muted border border-border">ESC</kbd> to close</span>
                </div>
                <div className="flex items-center gap-1 font-bold text-indigo-500">
                  <Sparkles className="w-3 h-3 text-indigo-500" />
                  <span>SaaS Admin Palette</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
