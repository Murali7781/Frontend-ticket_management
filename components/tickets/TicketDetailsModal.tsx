'use client';

import { useEffect, useState } from 'react';
import { useTicketStore } from '../../store/ticketStore';
import { useAuthStore } from '../../store/authStore';
import { 
  X, 
  Trash2, 
  User as UserIcon, 
  Clock, 
  Tag, 
  AlertCircle, 
  Calendar,
  Layers,
  CheckCircle2,
  Sparkles,
  Lock,
  UserPlus
} from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDate } from '../../lib/utils';

interface TicketDetailsModalProps {
  ticketId: string;
  onClose: () => void;
}

export default function TicketDetailsModal({ ticketId, onClose }: TicketDetailsModalProps) {
  const { user } = useAuthStore();
  const { 
    tickets, 
    agents, 
    updateTicket, 
    deleteTicket, 
    isAgentsLoading 
  } = useTicketStore();

  const ticket = tickets.find((t) => t._id === ticketId);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [category, setCategory] = useState<'Bug' | 'Feature' | 'Support' | 'Billing' | 'Other'>('Support');
  const [status, setStatus] = useState<'Open' | 'In Progress' | 'Closed'>('Open');
  const [assignedUserId, setAssignedUserId] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sync ticket states on load
  useEffect(() => {
    if (ticket) {
      setTitle(ticket.title);
      setDescription(ticket.description);
      setPriority(ticket.priority);
      setCategory(ticket.category);
      setStatus(ticket.status);
      setAssignedUserId(ticket.assignedPerson?._id || '');
    }
  }, [ticket]);

  if (!ticket) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        <div className="glass-panel p-6 rounded-2xl bg-card border border-border text-center max-w-sm relative z-10 space-y-3">
          <p className="text-sm font-semibold text-foreground">Ticket could not be found.</p>
          <button onClick={onClose} className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg">Close Panel</button>
        </div>
      </div>
    );
  }

  const hasWritePrivilege = user?.role === 'Admin' || user?.role === 'Agent' || ticket.createdBy._id === user?.id;
  const isAdminOrAgent = user?.role === 'Admin' || user?.role === 'Agent';

  // Instant field change updates
  const handleFieldChange = async (field: string, value: any) => {
    if (!hasWritePrivilege) return;

    try {
      const updateData: any = {};
      if (field === 'priority') { setPriority(value); updateData.priority = value; }
      if (field === 'category') { setCategory(value); updateData.category = value; }
      if (field === 'status') { setStatus(value); updateData.status = value; }
      if (field === 'assignedUserId') { setAssignedUserId(value); updateData.assignedUserId = value; }
      
      await updateTicket(ticket._id, updateData);
    } catch (err) {
      console.error('Failed to update ticket field:', err);
    }
  };

  const handleTextSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasWritePrivilege) return;

    try {
      await updateTicket(ticket._id, { title, description });
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to save text details:', err);
    }
  };

  const handleDelete = async () => {
    if (user?.role !== 'Admin' && ticket.createdBy._id !== user?.id) return;
    
    try {
      await deleteTicket(ticket._id);
      onClose();
    } catch (err) {
      console.error('Failed to delete ticket:', err);
    }
  };

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'ticket_created': return <Sparkles className="w-3.5 h-3.5 text-indigo-500" />;
      case 'status_changed': return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />;
      case 'assigned_person_changed': return <UserPlus className="w-3.5 h-3.5 text-amber-500" />;
      default: return <Clock className="w-3.5 h-3.5 text-muted-foreground" />;
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      {/* Dim backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Slide-over panel container */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        className="w-full max-w-xl bg-card border-l border-border h-full relative z-10 flex flex-col shadow-2xl overflow-hidden glass-panel"
      >
        {/* Panel Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-border bg-muted/10">
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 px-2 py-0.5 rounded font-black tracking-wider uppercase">SSID: {ticket._id.slice(-6)}</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Delete button (Admin or Creator) */}
            {(user?.role === 'Admin' || ticket.createdBy._id === user?.id) && (
              <>
                {isDeleting ? (
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-rose-500 font-bold">Confirm Delete?</span>
                    <button 
                      onClick={handleDelete}
                      className="px-2.5 py-1 rounded bg-rose-500 text-white text-[10px] font-bold hover:bg-rose-600 transition-all"
                    >
                      Delete
                    </button>
                    <button 
                      onClick={() => setIsDeleting(false)}
                      className="px-2 py-1 rounded border border-border text-[10px] font-semibold hover:bg-muted"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsDeleting(true)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/15 transition-all"
                    title="Delete Ticket"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground border border-transparent hover:border-border transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Panel Content (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Main Title/Description Editor */}
          {isEditing ? (
            <form onSubmit={handleTextSave} className="space-y-4 border border-primary/20 p-4 rounded-xl bg-primary/5">
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-muted-foreground tracking-wider">Edit Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-card text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-muted-foreground tracking-wider">Edit Description</label>
                <textarea
                  required
                  rows={6}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-card text-xs text-foreground outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 border border-border rounded-lg text-xs font-semibold hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary/95 shadow-md shadow-primary/10"
                >
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <h2 className="text-lg font-black text-foreground tracking-tight leading-tight">{ticket.title}</h2>
              <div className="text-xs text-muted-foreground leading-relaxed bg-muted/30 border border-border/40 p-4 rounded-xl whitespace-pre-wrap font-medium">
                {ticket.description}
              </div>
              {hasWritePrivilege && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-xs text-indigo-500 font-bold hover:underline flex items-center gap-1"
                >
                  <span>Edit details</span>
                </button>
              )}
            </div>
          )}

          {/* Quick status sliders / settings */}
          <div className="glass-panel p-4 rounded-xl border border-border bg-muted/10 grid grid-cols-2 gap-4">
            {/* Status selection */}
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-wider flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                <span>Status</span>
              </label>
              <select
                disabled={!hasWritePrivilege}
                value={status}
                onChange={(e) => handleFieldChange('status', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-card text-xs text-foreground cursor-pointer outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            {/* Priority selection */}
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-wider flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-primary" />
                <span>Priority</span>
              </label>
              <select
                disabled={!hasWritePrivilege}
                value={priority}
                onChange={(e) => handleFieldChange('priority', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-card text-xs text-foreground cursor-pointer outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            {/* Category selection */}
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-wider flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-primary" />
                <span>Category</span>
              </label>
              <select
                disabled={!hasWritePrivilege}
                value={category}
                onChange={(e) => handleFieldChange('category', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-card text-xs text-foreground cursor-pointer outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
              >
                <option value="Bug">Bug</option>
                <option value="Feature">Feature</option>
                <option value="Support">Support</option>
                <option value="Billing">Billing</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Agent Assignee selector */}
            <div className="space-y-1 col-span-1">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-wider flex items-center gap-1">
                <UserIcon className="w-3.5 h-3.5 text-primary" />
                <span>Assignee</span>
              </label>
              {isAdminOrAgent ? (
                <select
                  disabled={isAgentsLoading}
                  value={assignedUserId}
                  onChange={(e) => handleFieldChange('assignedUserId', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-card text-xs text-foreground cursor-pointer outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                >
                  <option value="">Unassigned</option>
                  {agents.map((ag) => (
                    <option key={ag._id} value={ag._id}>
                      {ag.name} ({ag.role})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="px-2.5 py-2 rounded-lg border border-border bg-secondary/40 text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <Lock className="w-3 h-3 text-muted-foreground/60" />
                  <span>{ticket.assignedPerson?.name || 'Unassigned'}</span>
                </div>
              )}
            </div>
          </div>

          {/* Creation Details Card */}
          <div className="p-4 rounded-xl border border-border bg-muted/10 space-y-2 text-[10px] font-semibold text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Created: <strong>{new Date(ticket.createdAt).toLocaleString()}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <UserIcon className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Reporter: <strong>{ticket.createdBy.name} ({ticket.createdBy.role})</strong></span>
            </div>
          </div>

          {/* Vertical Activity History Timeline Audit Log */}
          <div className="space-y-4">
            <h3 className="font-extrabold text-xs text-foreground uppercase tracking-wider border-b border-border pb-1">Activity Audit Log</h3>
            
            <div className="relative border-l border-border ml-3.5 pl-6 space-y-5 py-1">
              {ticket.activityHistory?.map((act, index) => (
                <div key={index} className="relative">
                  {/* Timeline dot nodes */}
                  <div className="absolute -left-[32px] top-0.5 w-4 h-4 rounded-full bg-background border-2 border-border flex items-center justify-center flex-shrink-0 shadow-sm z-10">
                    {getActivityIcon(act.action)}
                  </div>
                  
                  <div className="flex flex-col space-y-0.5">
                    <span className="text-[11px] text-muted-foreground whitespace-nowrap font-bold">{formatDate(act.timestamp)}</span>
                    <p className="text-xs font-semibold text-foreground leading-snug">
                      {act.description}
                    </p>
                    <span className="text-[9px] text-muted-foreground">
                      performed by {act.performedBy?.name || 'SaaS System'} ({act.performedBy?.role || 'System'})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
