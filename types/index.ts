export type UserRole = 'Admin' | 'Agent' | 'User';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Activity {
  ticketId?: string;
  ticketTitle?: string;
  action: string;
  description: string;
  timestamp: string;
  performedBy: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  category: 'Bug' | 'Feature' | 'Support' | 'Billing' | 'Other';
  status: 'Open' | 'In Progress' | 'Closed';
  assignedPerson?: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  createdBy: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  activityHistory: Activity[];
  createdAt: string;
  updatedAt: string;
}

export interface ChartData {
  name: string;
  value: number;
}

export interface DashboardStats {
  total: number;
  open: number;
  inProgress: number;
  closed: number;
  statusDistribution: ChartData[];
  priorityDistribution: ChartData[];
  categoryDistribution: ChartData[];
  recentActivity: Activity[];
  latestAssigned: Ticket[];
  performanceIndicator: number;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export type SimulateScenario = 'normal' | 'slow' | 'failure' | 'empty' | 'duplicate';
