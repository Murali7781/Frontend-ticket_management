'use client';

import { useSimulationStore } from '../../store/simulationStore';
import { useTicketStore } from '../../store/ticketStore';
import { Zap, AlertTriangle, HelpCircle, RefreshCw, Layers } from 'lucide-react';
import { SimulateScenario } from '../../types';

export default function SimulationControl() {
  const { activeScenario, setScenario, randomizeScenario } = useSimulationStore();
  const { duplicateRecordsDetected, duplicateCount, clearDuplicateAlert } = useTicketStore();

  const scenarios: Array<{ id: SimulateScenario; label: string; desc: string; color: string }> = [
    {
      id: 'normal',
      label: 'Normal API',
      desc: 'API calls connect with no delay and real data.',
      color: 'bg-emerald-500 text-emerald-500 border-emerald-500/20 bg-emerald-500/5',
    },
    {
      id: 'slow',
      label: 'Slow API Response',
      desc: 'Injects a 3.5-second artificial lag to test skeletons.',
      color: 'bg-indigo-500 text-indigo-500 border-indigo-500/20 bg-indigo-500/5',
    },
    {
      id: 'failure',
      label: 'API Failure (500)',
      desc: 'Returns a simulated DB crash to test failure fallbacks.',
      color: 'bg-rose-500 text-rose-500 border-rose-500/20 bg-rose-500/5',
    },
    {
      id: 'empty',
      label: 'Empty Dataset',
      desc: 'Empties out all dashboard charts and board tickets.',
      color: 'bg-slate-500 text-slate-500 border-slate-500/20 bg-slate-500/5',
    },
    {
      id: 'duplicate',
      label: 'Duplicate Records',
      desc: 'Returns duplicate records to test client key filters.',
      color: 'bg-amber-500 text-amber-500 border-amber-500/20 bg-amber-500/5',
    },
  ];

  const handleScenarioChange = (scenario: SimulateScenario) => {
    setScenario(scenario);
    // Reload page to apply condition to fresh API requests immediately
    window.location.reload();
  };

  const handleRandomize = () => {
    randomizeScenario();
    window.location.reload();
  };

  return (
    <div className="space-y-4">
      {/* Active Banner Alerts for Tricky scenarios */}
      {duplicateRecordsDetected && (
        <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-500 flex items-center justify-between gap-3 text-xs font-semibold animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>Duplicate Records Detected! Client-side duplicate-key filter successfully resolved {duplicateCount} record collisions.</span>
          </div>
          <button 
            onClick={clearDuplicateAlert} 
            className="px-2 py-0.5 rounded border border-amber-500/20 hover:bg-amber-500/25 transition-all text-[10px]"
          >
            Clear Warning
          </button>
        </div>
      )}

      {activeScenario !== 'normal' && (
        <div className="p-3 rounded-xl border border-indigo-500/15 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center gap-2.5 text-xs font-semibold">
          <Zap className="w-4 h-4 text-indigo-500 animate-bounce flex-shrink-0" />
          <span>Active Simulation: <strong>{scenarios.find(s => s.id === activeScenario)?.label}</strong>. Click Normal API below to disable.</span>
        </div>
      )}

      {/* Main Grid Selector */}
      <div className="glass-panel p-5 rounded-2xl border border-border space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-sm text-foreground">SaaS API Condition Simulator</h3>
          </div>
          
          <button
            onClick={handleRandomize}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-xs font-semibold text-muted-foreground hover:text-foreground transition-all duration-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Pick Random Condition</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {scenarios.map((scen) => {
            const isSel = activeScenario === scen.id;
            return (
              <button
                key={scen.id}
                onClick={() => handleScenarioChange(scen.id)}
                className={`p-3 text-left rounded-xl border transition-all duration-300 relative overflow-hidden group flex flex-col justify-between min-h-[90px] ${
                  isSel 
                    ? `border-primary ring-2 ring-primary/20 ${scen.color}` 
                    : 'border-border bg-card/40 hover:bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className={`text-xs font-bold ${isSel ? 'text-primary' : 'text-foreground'}`}>
                    {scen.label}
                  </span>
                  {isSel && (
                    <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed font-medium">
                  {scen.desc}
                </p>
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mt-1">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Simulations inject conditions straight into database requests, demonstrating fluid loading spinners, error alerts, duplicate checks, and empty screens gracefully.</span>
        </div>
      </div>
    </div>
  );
}
