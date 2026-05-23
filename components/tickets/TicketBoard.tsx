'use client';

import { useEffect, useState, useRef } from 'react';
import { useTicketStore } from '../../store/ticketStore';
import { useAuthStore } from '../../store/authStore';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  Plus, 
  ArrowUpDown, 
  AlertTriangle, 
  User as UserIcon,
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  Inbox,
  RefreshCw,
  FolderSync
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '../../lib/utils';
import SimulationControl from '../shared/SimulationControl';
import TicketDetailsModal from './TicketDetailsModal';

// Status styling mapping
const STATUS_STYLES: Record<string, string> = {
  Open: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'In Progress': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  Closed: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
};

const PRIORITY_STYLES: Record<string, string> = {
  High: 'bg-red-500/10 text-red-500 border-red-500/20',
  Medium: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  Low: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
};

export default function TicketBoard() {
  const { user } = useAuthStore();
  const searchParams = useSearchParams();
  const router = useRouter();

  const {
    tickets,
    isLoading,
    error,
    filters,
    pagination,
    setFilter,
    resetFilters,
    fetchTickets,
    fetchAgents,
  } = useTicketStore();

  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  
  // Search input debouncer ref
  const [searchVal, setSearchVal] = useState(filters.search);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Form states for creating a ticket
  const [createForm, setCreateForm] = useState({ title: '', description: '', priority: 'Medium', category: 'Support' });
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Synchronize deep-link query parameter `id` to open the detail panel automatically
  useEffect(() => {
    const tId = searchParams.get('id');
    if (tId) {
      setSelectedTicketId(tId);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchTickets();
    fetchAgents();
  }, [fetchTickets, fetchAgents]);

  // Debounced search handler
  const handleSearchChange = (val: string) => {
    setSearchVal(val);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setFilter('search', val);
      fetchTickets();
    }, 400);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.title || !createForm.description) {
      setCreateError('Please fill in title and description fields.');
      return;
    }
    
    setIsCreating(true);
    setCreateError(null);
    try {
      await useTicketStore.getState().createTicket(createForm);
      setCreateForm({ title: '', description: '', priority: 'Medium', category: 'Support' });
      setIsCreateOpen(false);
    } catch (err: any) {
      setCreateError(err.message || 'Failed to create ticket.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleTicketClick = (id: string) => {
    setSelectedTicketId(id);
    router.push(`/tickets?id=${id}`);
  };

  const closeDetails = () => {
    setSelectedTicketId(null);
    router.push('/tickets');
  };

  // Rendering loading skeletons
  const renderSkeletons = () => (
    <div className="space-y-4 animate-pulse">
      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, colIdx) => (
            <div key={colIdx} className="space-y-4">
              <div className="h-8 w-24 bg-secondary/50 rounded-lg shimmer-wrapper" />
              {[...Array(2)].map((_, cardIdx) => (
                <div key={cardIdx} className="h-[140px] rounded-xl bg-secondary/50 border border-border shimmer-wrapper" />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="h-10 bg-secondary/50 rounded-xl shimmer-wrapper" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-secondary/40 rounded-xl shimmer-wrapper" />
          ))}
        </div>
      )}
    </div>
  );

  // Rendering API error fallbacks
  const renderError = () => (
    <div className="glass-panel p-10 rounded-2xl border border-destructive/20 bg-destructive/5 text-center max-w-xl mx-auto space-y-5">
      <div className="w-14 h-14 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl flex items-center justify-center mx-auto">
        <AlertTriangle className="w-7 h-7" />
      </div>
      <div>
        <h3 className="text-base font-bold text-foreground">API Connection Offline</h3>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto leading-normal">
          {error || 'Database connection error. Try retrying the call or disabling simulation modes.'}
        </p>
      </div>
      <button
        onClick={() => fetchTickets()}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-destructive hover:bg-destructive/90 text-white text-xs font-semibold transition-all shadow-md shadow-destructive/10"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Retry Connection</span>
      </button>
    </div>
  );

  // Group tickets by status for Kanban Board view
  const openTickets = tickets.filter(t => t.status === 'Open');
  const progressTickets = tickets.filter(t => t.status === 'In Progress');
  const closedTickets = tickets.filter(t => t.status === 'Closed');

  return (
    <div className="space-y-6">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-1.5">
            <span>Customer Service Board</span>
            <FolderSync className="w-5 h-5 text-indigo-500" />
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Manage, categorize, assign, and audit active customer support workflows.</p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold text-xs shadow-lg shadow-primary/10 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          <span>New Ticket</span>
        </button>
      </div>

      <SimulationControl />

      {/* Control bar: searching, filters, toggles */}
      <div className="glass-panel p-4 rounded-xl border border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search & Filter Inputs */}
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search bar */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by title..."
              value={searchVal}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-card/50 text-foreground placeholder-muted-foreground text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all"
            />
          </div>

          {/* Status filter */}
          <select
            value={filters.status}
            onChange={(e) => setFilter('status', e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-card/50 text-foreground text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Closed">Closed</option>
          </select>

          {/* Priority filter */}
          <select
            value={filters.priority}
            onChange={(e) => setFilter('priority', e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-card/50 text-foreground text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          {/* Category filter */}
          <select
            value={filters.category}
            onChange={(e) => setFilter('category', e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-card/50 text-foreground text-xs focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
          >
            <option value="">All Categories</option>
            <option value="Bug">Bug</option>
            <option value="Feature">Feature</option>
            <option value="Support">Support</option>
            <option value="Billing">Billing</option>
            <option value="Other">Other</option>
          </select>

          {/* Reset Filters button */}
          {(filters.search || filters.status || filters.priority || filters.category) && (
            <button
              onClick={resetFilters}
              className="px-3 py-2 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground text-xs font-semibold transition-all"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* View togglers */}
        <div className="flex items-center justify-between sm:justify-start gap-3">
          <div className="border border-border rounded-lg p-0.5 bg-card/50 flex items-center shadow-inner">
            <button
              onClick={() => setViewMode('board')}
              className={`p-1.5 rounded-md transition-all ${
                viewMode === 'board' 
                  ? 'bg-primary/10 text-primary font-bold' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title="Kanban Board View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition-all ${
                viewMode === 'table' 
                  ? 'bg-primary/10 text-primary font-bold' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title="Data Table List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main views rendering */}
      {isLoading ? (
        renderSkeletons()
      ) : error ? (
        renderError()
      ) : tickets.length === 0 ? (
        /* 3. EMPTY STATE UI */
        <div className="glass-panel p-16 rounded-2xl border border-border text-center max-w-xl mx-auto space-y-5 shadow-sm">
          <div className="w-14 h-14 bg-muted border border-border rounded-xl flex items-center justify-center mx-auto text-muted-foreground">
            <Inbox className="w-7 h-7 stroke-[1]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">No Tickets Found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto leading-relaxed">
              We couldn&apos;t find any records matching your active filters. Seed database or create a new ticket to get started.
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={resetFilters}
              className="px-4 py-2 border border-border hover:bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground rounded-xl transition-all"
            >
              Clear Search filters
            </button>
            <button
              onClick={() => setIsCreateOpen(true)}
              className="px-4 py-2 bg-primary hover:bg-primary/95 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-primary/10"
            >
              Add New Ticket
            </button>
          </div>
        </div>
      ) : viewMode === 'board' ? (
        /* KANBAN BOARD VIEW LAYOUT */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Column 1: Open */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2 px-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <h3 className="font-bold text-xs text-foreground uppercase tracking-wide">Open</h3>
              </div>
              <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full font-bold text-muted-foreground">{openTickets.length}</span>
            </div>
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
              {openTickets.map((t) => (
                <div
                  key={t._id}
                  onClick={() => handleTicketClick(t._id)}
                  className="glass-panel p-4 rounded-xl border border-border bg-card/40 hover:bg-card hover:translate-y-[-2px] cursor-pointer transition-all duration-200 relative overflow-hidden group space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${PRIORITY_STYLES[t.priority]}`}>
                      {t.priority}
                    </span>
                    <span className="text-[9px] bg-muted border border-border px-1.5 py-0.5 rounded font-bold text-muted-foreground uppercase">{t.category}</span>
                  </div>
                  <h4 className="text-xs font-bold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">{t.title}</h4>
                  <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[10px] text-muted-foreground">
                    <div className="flex items-center gap-1.5 truncate">
                      <div className="w-4 h-4 rounded bg-indigo-500 text-white flex items-center justify-center font-bold text-[8px] flex-shrink-0">
                        {t.createdBy?.name[0].toUpperCase()}
                      </div>
                      <span className="truncate">{t.createdBy?.name}</span>
                    </div>
                    <span>{formatDate(t.createdAt)}</span>
                  </div>
                  <div className="absolute inset-0 bg-primary/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: In Progress */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2 px-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <h3 className="font-bold text-xs text-foreground uppercase tracking-wide">In Progress</h3>
              </div>
              <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full font-bold text-muted-foreground">{progressTickets.length}</span>
            </div>
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
              {progressTickets.map((t) => (
                <div
                  key={t._id}
                  onClick={() => handleTicketClick(t._id)}
                  className="glass-panel p-4 rounded-xl border border-border bg-card/40 hover:bg-card hover:translate-y-[-2px] cursor-pointer transition-all duration-200 relative overflow-hidden group space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${PRIORITY_STYLES[t.priority]}`}>
                      {t.priority}
                    </span>
                    <span className="text-[9px] bg-muted border border-border px-1.5 py-0.5 rounded font-bold text-muted-foreground uppercase">{t.category}</span>
                  </div>
                  <h4 className="text-xs font-bold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">{t.title}</h4>
                  <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[10px] text-muted-foreground">
                    <div className="flex items-center gap-1.5 truncate">
                      <div className="w-4 h-4 rounded bg-indigo-500 text-white flex items-center justify-center font-bold text-[8px] flex-shrink-0">
                        {t.createdBy?.name[0].toUpperCase()}
                      </div>
                      <span className="truncate">{t.createdBy?.name}</span>
                    </div>
                    {t.assignedPerson ? (
                      <span className="truncate max-w-[70px] bg-amber-500/10 text-amber-500 border border-amber-500/10 px-1 py-0.5 rounded text-[8px] font-extrabold">@{t.assignedPerson.name.split(' ')[0]}</span>
                    ) : (
                      <span>{formatDate(t.createdAt)}</span>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-primary/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                </div>
              ))}
            </div>
          </div>

          {/* Column 3: Closed */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2 px-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <h3 className="font-bold text-xs text-foreground uppercase tracking-wide">Closed</h3>
              </div>
              <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full font-bold text-muted-foreground">{closedTickets.length}</span>
            </div>
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
              {closedTickets.map((t) => (
                <div
                  key={t._id}
                  onClick={() => handleTicketClick(t._id)}
                  className="glass-panel p-4 rounded-xl border border-border bg-card/40 hover:bg-card hover:translate-y-[-2px] cursor-pointer transition-all duration-200 relative overflow-hidden group space-y-3 opacity-80 hover:opacity-100"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${PRIORITY_STYLES[t.priority]}`}>
                      {t.priority}
                    </span>
                    <span className="text-[9px] bg-muted border border-border px-1.5 py-0.5 rounded font-bold text-muted-foreground uppercase">{t.category}</span>
                  </div>
                  <h4 className="text-xs font-bold text-foreground leading-snug line-clamp-2 line-through text-muted-foreground">{t.title}</h4>
                  <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[10px] text-muted-foreground">
                    <div className="flex items-center gap-1.5 truncate">
                      <div className="w-4 h-4 rounded bg-indigo-500 text-white flex items-center justify-center font-bold text-[8px] flex-shrink-0">
                        {t.createdBy?.name[0].toUpperCase()}
                      </div>
                      <span className="truncate text-[9px]">{t.createdBy?.name}</span>
                    </div>
                    <span>{formatDate(t.createdAt)}</span>
                  </div>
                  <div className="absolute inset-0 bg-emerald-500/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Sleek Table view layout */
        <div className="glass-panel rounded-xl border border-border overflow-hidden bg-card/30">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  <th className="px-5 py-4">Title</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Priority</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Assignee</th>
                  <th className="px-5 py-4">Created By</th>
                  <th className="px-5 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-xs">
                {tickets.map((t) => (
                  <tr
                    key={t._id}
                    onClick={() => handleTicketClick(t._id)}
                    className="hover:bg-card cursor-pointer transition-all duration-150 group"
                  >
                    <td className="px-5 py-3.5 font-bold text-foreground group-hover:text-primary max-w-xs truncate">
                      {t.title}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground font-semibold">{t.category}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${PRIORITY_STYLES[t.priority]}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${STATUS_STYLES[t.status]}`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {t.assignedPerson ? (
                        <div className="flex items-center gap-1.5 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          <span>{t.assignedPerson.name}</span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-muted-foreground/60">Unassigned</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground font-semibold">{t.createdBy?.name}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">{formatDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Server-side Pagination controls */}
          {pagination && pagination.pages > 1 && (
            <div className="px-5 py-4 border-t border-border bg-muted/15 flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>Showing Page {pagination.page} of {pagination.pages}</span>
              <div className="flex items-center gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => setFilter('page', String(pagination.page - 1))}
                  className="p-1.5 rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-40 disabled:pointer-events-none transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => setFilter('page', String(pagination.page + 1))}
                  className="p-1.5 rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-40 disabled:pointer-events-none transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CREATE TICKET DIALOG MODAL */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-lg rounded-2xl border border-border bg-card/95 backdrop-blur-md shadow-2xl relative z-10 p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="font-extrabold text-sm text-foreground flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
                  <span>Log Support Ticket</span>
                </h3>
                <button onClick={() => setIsCreateOpen(false)} className="text-muted-foreground hover:text-foreground text-xs">✕</button>
              </div>

              {createError && (
                <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold">
                  {createError}
                </div>
              )}

              <form onSubmit={handleCreateSubmit} className="space-y-4">
                {/* Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Ticket Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Short description of checkout failure..."
                    value={createForm.title}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-card text-xs text-foreground placeholder-muted-foreground outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Describe Issue</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Include steps to replicate, error stack logs, viewports, or billing invoice numbers..."
                    value={createForm.description}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-card text-xs text-foreground placeholder-muted-foreground outline-none focus:ring-1 focus:ring-primary resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Priority selector */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Priority Weight</label>
                    <select
                      value={createForm.priority}
                      onChange={(e) => setCreateForm(prev => ({ ...prev, priority: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-card text-xs text-foreground cursor-pointer outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="Low">Low (General alignment)</option>
                      <option value="Medium">Medium (System operations)</option>
                      <option value="High">High (Hotfix required)</option>
                    </select>
                  </div>

                  {/* Category selector */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Issue Category</label>
                    <select
                      value={createForm.category}
                      onChange={(e) => setCreateForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-card text-xs text-foreground cursor-pointer outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="Bug">Bug (System crash)</option>
                      <option value="Feature">Feature (Addition)</option>
                      <option value="Support">Support (Consultation)</option>
                      <option value="Billing">Billing (Invoicing)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-border/60">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2 border border-border hover:bg-muted text-xs font-semibold text-muted-foreground rounded-lg transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="px-4 py-2 bg-primary hover:bg-primary/95 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1.5"
                  >
                    {isCreating ? <RefreshCw className="w-3 h-3 animate-spin" /> : null}
                    <span>{isCreating ? 'Submitting...' : 'Log Ticket'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAIL MODAL PANEL */}
      <AnimatePresence>
        {selectedTicketId && (
          <TicketDetailsModal
            ticketId={selectedTicketId}
            onClose={closeDetails}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
