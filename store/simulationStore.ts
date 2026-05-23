import { create } from 'zustand';
import { SimulateScenario } from '../types';

interface SimulationState {
  activeScenario: SimulateScenario;
  hasInteracted: boolean; // True if user manually configured it
  setScenario: (scenario: SimulateScenario) => void;
  randomizeScenario: () => SimulateScenario;
}

const SCENARIOS: SimulateScenario[] = ['slow', 'failure', 'empty', 'duplicate'];

export const useSimulationStore = create<SimulationState>((set, get) => ({
  activeScenario: 'normal', // Will be randomized on initial load
  hasInteracted: false,

  setScenario: (scenario) => {
    console.log(`[SIMULATOR] Overriding active simulation mode to: ${scenario}`);
    set({ activeScenario: scenario, hasInteracted: true });
  },

  randomizeScenario: () => {
    // Pick a random condition out of the 4 tricky requirements
    const randomIndex = Math.floor(Math.random() * SCENARIOS.length);
    const selected = SCENARIOS[randomIndex];
    console.log(`[SIMULATOR] Randomly selected simulation condition for this refresh: ${selected}`);
    set({ activeScenario: selected });
    return selected;
  },
}));
