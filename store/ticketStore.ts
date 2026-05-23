import { create } from 'zustand';
import { Ticket, DashboardStats, Pagination } from '../types';
import { apiService } from '../services/api';

interface TicketFilters {
  search: string;
  status: string;
  priority: string;
  category: string;
  sort: string;
  page: string;
  limit: string;
}

interface TicketState {
  tickets: Ticket[];
  stats: DashboardStats | null;
  agents: any[];
  pagination: Pagination | null;
  isLoading: boolean;
  isStatsLoading: boolean;
  isAgentsLoading: boolean;
  error: string | null;
  statsError: string | null;
  duplicateRecordsDetected: boolean;
  duplicateCount: number;
  filters: TicketFilters;
  
  setFilter: (key: keyof TicketFilters, value: string) => void;
  resetFilters: () => void;
  fetchTickets: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchAgents: () => Promise<void>;
  createTicket: (body: any) => Promise<Ticket>;
  updateTicket: (id: string, body: any) => Promise<Ticket>;
  deleteTicket: (id: string) => Promise<void>;
  clearDuplicateAlert: () => void;
}

const initialFilters: TicketFilters = {
  search: '',
  status: '',
  priority: '',
  category: '',
  sort: '-createdAt',
  page: '1',
  limit: '6', // 6 tickets per page feels beautiful for cards layout
};

export const useTicketStore = create<TicketState>((set, get) => ({
  tickets: [],
  stats: null,
  agents: [],
  pagination: null,
  isLoading: false,
  isStatsLoading: false,
  isAgentsLoading: false,
  error: null,
  statsError: null,
  duplicateRecordsDetected: false,
  duplicateCount: 0,
  filters: { ...initialFilters },

  setFilter: (key, value) => {
    set((state) => ({
      filters: {
        ...state.filters,
        [key]: value,
        // Reset page to '1' when filters change (except when changing page itself)
        page: key === 'page' ? value : '1',
      },
    }));
    // Auto-fetch tickets after filter changes (throttling/debouncing handled at call-sites for search)
    if (key !== 'search') {
      get().fetchTickets();
    }
  },

  resetFilters: () => {
    set({ filters: { ...initialFilters } });
    get().fetchTickets();
  },

  fetchTickets: async () => {
    set({ isLoading: true, error: null, duplicateRecordsDetected: false, duplicateCount: 0 });
    try {
      const response = await apiService.tickets.list(get().filters as unknown as Record<string, string>);
      
      const rawTickets: Ticket[] = response.tickets || [];
      const pagination: Pagination = response.pagination || { total: 0, page: 1, limit: 6, pages: 0 };
      
      // Client-Side Duplicate Detection and Graceful Filtering
      const seenIds = new Set<string>();
      const uniqueTickets: Ticket[] = [];
      let duplicatesFound = false;
      let duplicateCount = 0;

      rawTickets.forEach((ticket) => {
        if (seenIds.has(ticket._id)) {
          duplicatesFound = true;
          duplicateCount++;
          console.warn(`[DUPLICATE DETECTION] Duplicate record found with _id: ${ticket._id}. Title: "${ticket.title}". Filtering out to prevent React key collision.`);
        } else {
          seenIds.add(ticket._id);
          uniqueTickets.push(ticket);
        }
      });

      set({
        tickets: uniqueTickets,
        pagination,
        isLoading: false,
        duplicateRecordsDetected: duplicatesFound,
        duplicateCount: duplicateCount,
      });
    } catch (err: any) {
      console.error('Error fetching tickets:', err);
      set({
        isLoading: false,
        error: err.message || 'Failed to fetch tickets. Please try again.',
        tickets: [],
        pagination: null,
      });
    }
  },

  fetchStats: async () => {
    set({ isStatsLoading: true, statsError: null });
    try {
      const response = await apiService.tickets.stats();
      set({ stats: response.stats, isStatsLoading: false });
    } catch (err: any) {
      console.error('Error fetching dashboard stats:', err);
      set({
        isStatsLoading: false,
        statsError: err.message || 'Failed to load analytics dashboard statistics.',
        stats: null,
      });
    }
  },

  fetchAgents: async () => {
    set({ isAgentsLoading: true });
    try {
      const response = await apiService.tickets.agents();
      set({ agents: response.agents || [], isAgentsLoading: false });
    } catch (err) {
      console.error('Error fetching agents list:', err);
      set({ isAgentsLoading: false });
    }
  },

  createTicket: async (body) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.tickets.create(body);
      set({ isLoading: false });
      // Re-fetch tickets and stats to keep views synced
      get().fetchTickets();
      get().fetchStats();
      return response.ticket;
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'Failed to create ticket.' });
      throw err;
    }
  },

  updateTicket: async (id, body) => {
    // Note: We don't set global isLoading to true for updates so we can have smooth inline editing / sliders
    try {
      const response = await apiService.tickets.update(id, body);
      // Map and update ticket in place for optimistic/instant UI feel
      set((state) => ({
        tickets: state.tickets.map((t) => (t._id === id ? response.ticket : t)),
      }));
      // Re-fetch stats to update dashboard charts
      get().fetchStats();
      return response.ticket;
    } catch (err: any) {
      set({ error: err.message || 'Failed to update ticket.' });
      throw err;
    }
  },

  deleteTicket: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await apiService.tickets.delete(id);
      set((state) => ({
        tickets: state.tickets.filter((t) => t._id !== id),
        isLoading: false,
      }));
      get().fetchStats();
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'Failed to delete ticket.' });
      throw err;
    }
  },

  clearDuplicateAlert: () => set({ duplicateRecordsDetected: false, duplicateCount: 0 }),
}));
