'use client';

import { useEffect, useState } from 'react';
import { useTicketStore } from '../../store/ticketStore';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'next/navigation';
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  Layers, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  ChevronRight, 
  Plus,
  RefreshCw,
  TrendingUp,
  Activity as ActivityIcon
} from 'lucide-react';
import SimulationControl from '../shared/SimulationControl';
import { formatDate } from '../../lib/utils';

// Chart Color Palettes
const PRIORITY_COLORS: Record<string, string> = {
  Low: '#10b981',    // Emerald
  Medium: '#f59e0b', // Amber
  High: '#ef4444',   // Red
};

const CATEGORY_COLORS: Record<string, string> = {
  Bug: '#ef4444',     // Rose/Red
  Feature: '#a855f7', // Purple
  Support: '#3b82f6', // Blue
  Billing: '#10b981', // Emerald
  Other: '#71717a',   // Gray
};

export default function AnalyticsDashboard() {
  const { user } = useAuthStore();
  const { 
    stats, 
    isStatsLoading, 
    statsError, 
    fetchStats 
  } = useTicketStore();
  
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchStats();
  }, [fetchStats]);

  if (!mounted) return null;

  // Custom Chart Tooltip styling
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 bg-card border border-border rounded-xl shadow-lg text-xs font-semibold">
          <p className="text-foreground">{`${payload[0].name}: ${payload[0].value}`}</p>
        </div>
      );
    }
    return null;
  };

  // 1. SKELETON LOADING LOOPS (FOR SLOW API RESPONSES)
  const renderSkeletons = () => (
    <div className="space-y-6 animate-pulse">
      {/* 4 Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-[120px] rounded-2xl bg-secondary/50 border border-border flex flex-col justify-between p-5 shimmer-wrapper" />
        ))}
      </div>
      {/* Charts + Feed Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-[350px] rounded-2xl bg-secondary/50 border border-border shimmer-wrapper" />
        <div className="h-[350px] rounded-2xl bg-secondary/50 border border-border shimmer-wrapper" />
      </div>
    </div>
  );

  // 2. ERROR STATE (FOR API FAILURES)
  const renderError = () => (
    <div className="glass-panel p-12 rounded-3xl border border-destructive/20 bg-destructive/5 text-center max-w-2xl mx-auto space-y-6 shadow-xl">
      <div className="w-16 h-16 bg-destructive/10 text-destructive border border-destructive/25 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
        <AlertCircle className="w-8 h-8" />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-bold text-foreground">API Load Error</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          {statsError || 'We were unable to secure connection to the database. The simulation controller might be causing this error.'}
        </p>
      </div>
      <button
        onClick={() => fetchStats()}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-destructive hover:bg-destructive/95 text-white text-sm font-semibold transition-all shadow-md shadow-destructive/10"
      >
        <RefreshCw className="w-4 h-4" />
        <span>Retry API Call</span>
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
            <span>Welcome back, {user?.name?.split(' ')[0]}</span>
            <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Here is a real-time overview of your support tickets and analytics metrics.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/tickets')}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-card/60 hover:bg-muted font-bold text-xs text-muted-foreground hover:text-foreground transition-all duration-200 shadow-sm"
          >
            <span>Go to Board</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Simulator hud widget */}
      <SimulationControl />

      {isStatsLoading ? (
        renderSkeletons()
      ) : statsError ? (
        renderError()
      ) : stats ? (
        <div className="space-y-6">
          {/* Dashboard Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total */}
            <div className="glass-panel p-5 rounded-2xl border border-border flex flex-col justify-between h-[120px] transition-all hover:translate-y-[-2px] relative overflow-hidden group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Total Tickets</span>
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/15">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mt-4">
                <span className="text-3xl font-black text-foreground">{stats.total}</span>
                <span className="text-[10px] text-muted-foreground">in system</span>
              </div>
              <div className="absolute inset-0 bg-indigo-500/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>

            {/* Card 2: Open */}
            <div className="glass-panel p-5 rounded-2xl border border-border flex flex-col justify-between h-[120px] transition-all hover:translate-y-[-2px] relative overflow-hidden group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Open Tickets</span>
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/15">
                  <AlertCircle className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mt-4">
                <span className="text-3xl font-black text-foreground">{stats.open}</span>
                <span className="text-[10px] text-blue-500 font-semibold">awaiting agent</span>
              </div>
              <div className="absolute inset-0 bg-blue-500/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>

            {/* Card 3: In Progress */}
            <div className="glass-panel p-5 rounded-2xl border border-border flex flex-col justify-between h-[120px] transition-all hover:translate-y-[-2px] relative overflow-hidden group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">In Progress</span>
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/15">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mt-4">
                <span className="text-3xl font-black text-foreground">{stats.inProgress}</span>
                <span className="text-[10px] text-amber-500 font-semibold">active triage</span>
              </div>
              <div className="absolute inset-0 bg-amber-500/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>

            {/* Card 4: Closed */}
            <div className="glass-panel p-5 rounded-2xl border border-border flex flex-col justify-between h-[120px] transition-all hover:translate-y-[-2px] relative overflow-hidden group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Closed Tickets</span>
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/15">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mt-4">
                <span className="text-3xl font-black text-foreground">{stats.closed}</span>
                <span className="text-[10px] text-emerald-500 font-semibold">resolved rate: {stats.performanceIndicator}%</span>
              </div>
              <div className="absolute inset-0 bg-emerald-500/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>
          </div>

          {/* Central Analytics Charts & timelines */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart 1: Priority Trend & Performance */}
            <div className="glass-panel p-5 rounded-2xl border border-border lg:col-span-2 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-sm text-foreground">Priority Distribution</h3>
                </div>
                <span className="text-[10px] text-muted-foreground font-semibold">Categorized workload weight</span>
              </div>

              {stats.total === 0 ? (
                <div className="h-[220px] flex items-center justify-center text-xs text-muted-foreground">
                  No ticket distribution data available.
                </div>
              ) : (
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsBarChart 
                      data={stats.priorityDistribution}
                      margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--muted)', opacity: 0.2 }} />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={48}>
                        {stats.priorityDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name] || '#6366f1'} />
                        ))}
                      </Bar>
                    </RechartsBarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Performance Indicators Dial */}
            <div className="glass-panel p-5 rounded-2xl border border-border flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Resolution Score</span>
                <span className="text-[9px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Metric</span>
              </div>

              <div className="flex flex-col items-center py-6">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  {/* Glowing Ring */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="50"
                      className="stroke-muted"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="50"
                      className="stroke-primary transition-all duration-1000 ease-out"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray="314.15"
                      strokeDashoffset={314.15 - (314.15 * stats.performanceIndicator) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center text-center">
                    <span className="text-3xl font-black text-foreground">{stats.performanceIndicator}%</span>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase">resolved</span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-center text-muted-foreground leading-relaxed font-semibold">
                Your team resolved {stats.closed} out of {stats.total} total logged support assignments. Maintain this resolution threshold.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart 2: Category Breakdown */}
            <div className="glass-panel p-5 rounded-2xl border border-border flex flex-col justify-between h-[360px]">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="font-bold text-sm text-foreground">Categories Allocation</h3>
                <span className="text-[10px] text-muted-foreground font-semibold">Type distribution</span>
              </div>

              {stats.total === 0 ? (
                <div className="h-[220px] flex items-center justify-center text-xs text-muted-foreground">
                  No ticket categories available.
                </div>
              ) : (
                <div className="h-[200px] w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Tooltip content={<CustomTooltip />} />
                      <Pie
                        data={stats.categoryDistribution.filter(c => c.value > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {stats.categoryDistribution.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={CATEGORY_COLORS[entry.name] || '#6366f1'} 
                          />
                        ))}
                      </Pie>
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Legend details */}
              <div className="grid grid-cols-5 gap-1.5 text-center mt-4">
                {stats.categoryDistribution.map((entry) => (
                  <div key={entry.name} className="flex flex-col items-center">
                    <span 
                      className="w-1.5 h-1.5 rounded-full mb-1" 
                      style={{ backgroundColor: CATEGORY_COLORS[entry.name] }}
                    />
                    <span className="text-[9px] font-bold text-foreground truncate max-w-full">{entry.name}</span>
                    <span className="text-[10px] text-muted-foreground font-bold">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent activity timeline feed */}
            <div className="glass-panel p-5 rounded-2xl border border-border lg:col-span-2 flex flex-col h-[360px]">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <ActivityIcon className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-sm text-foreground">Global Activity Timeline</h3>
                </div>
                <span className="text-[10px] text-muted-foreground font-semibold">Triage audit logs</span>
              </div>

              <div className="flex-1 overflow-y-auto mt-4 pr-1 space-y-4">
                {stats.recentActivity.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-xs text-muted-foreground">
                    <ActivityIcon className="w-8 h-8 stroke-[1] text-muted-foreground/50 mb-1" />
                    <span>No historical activities logged in this scope.</span>
                  </div>
                ) : (
                  <div className="relative border-l border-border ml-3 pl-5 space-y-4 py-1">
                    {stats.recentActivity.map((activity, idx) => (
                      <div key={idx} className="relative">
                        {/* Timeline Node dot */}
                        <div className="absolute -left-[26px] top-1 w-3 h-3 rounded-full bg-background border-2 border-primary" />
                        
                        <div className="flex flex-col space-y-1">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-xs font-semibold text-foreground hover:text-primary transition-colors cursor-pointer" onClick={() => router.push(`/tickets?id=${activity.ticketId}`)}>
                              {activity.ticketTitle}
                            </span>
                            <span className="text-[10px] text-muted-foreground whitespace-nowrap">{formatDate(activity.timestamp)}</span>
                          </div>
                          <p className="text-[11px] text-muted-foreground font-medium">
                            {activity.description}
                          </p>
                          <span className="text-[9px] text-muted-foreground">
                            by {activity.performedBy.name} ({activity.performedBy.role})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground font-semibold text-sm">
          Failed to load analytics dashboard statistics.
        </div>
      )}
    </div>
  );
}
