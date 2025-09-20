import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { Demand, AppSettings } from '../types';

interface AppState {
  demands: Demand[];
  settings: AppSettings;
  currentDemand?: Demand;
}

type AppAction = 
  | { type: 'ADD_DEMAND'; payload: Demand }
  | { type: 'UPDATE_DEMAND'; payload: Demand }
  | { type: 'DELETE_DEMAND'; payload: string }
  | { type: 'SET_CURRENT_DEMAND'; payload: Demand | undefined }
  | { type: 'UPDATE_SETTINGS'; payload: AppSettings }
  | { type: 'LOAD_DATA'; payload: AppState };

const initialState: AppState = {
  demands: [],
  settings: {
    gutFormula: { k: 24, b: 1 }
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  calculatePriorityScore: (demand: Demand) => number;
  getSortedDemands: () => Demand[];
}>({
  state: initialState,
  dispatch: () => {},
  calculatePriorityScore: () => 0,
  getSortedDemands: () => []
});

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_DEMAND':
      return {
        ...state,
        demands: [...state.demands, action.payload]
      };
    case 'UPDATE_DEMAND':
      return {
        ...state,
        demands: state.demands.map(d => 
          d.id === action.payload.id ? action.payload : d
        )
      };
    case 'DELETE_DEMAND':
      return {
        ...state,
        demands: state.demands.filter(d => d.id !== action.payload)
      };
    case 'SET_CURRENT_DEMAND':
      return {
        ...state,
        currentDemand: action.payload
      };
    case 'UPDATE_SETTINGS':
      return {
        ...state,
        settings: action.payload
      };
    case 'LOAD_DATA':
      return action.payload;
    default:
      return state;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('gtd-system-data');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        // Convert date strings back to Date objects
        parsedData.demands = parsedData.demands.map((d: any) => ({
          ...d,
          createdAt: new Date(d.createdAt),
          updatedAt: new Date(d.updatedAt),
          deadline: d.deadline ? new Date(d.deadline) : undefined
        }));
        dispatch({ type: 'LOAD_DATA', payload: parsedData });
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    }
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('gtd-system-data', JSON.stringify(state));
  }, [state]);

  const calculatePriorityScore = (demand: Demand): number => {
    if (!demand.gravity || !demand.urgency || !demand.tendency) {
      return 0;
    }

    const { k, b } = state.settings.gutFormula;
    let timeWeight = 0.01; // Default for demands without deadline

    if (demand.deadline) {
      const now = new Date();
      const hoursRemaining = Math.max(0, (demand.deadline.getTime() - now.getTime()) / (1000 * 60 * 60));
      timeWeight = k / (hoursRemaining + b);
    }

    return demand.gravity * demand.urgency * demand.tendency * timeWeight;
  };

  const getSortedDemands = (): Demand[] => {
    return [...state.demands]
      .filter(d => ['actionable', 'scheduled'].includes(d.status))
      .map(d => ({
        ...d,
        priorityScore: calculatePriorityScore(d)
      }))
      .sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0));
  };

  return (
    <AppContext.Provider value={{
      state,
      dispatch,
      calculatePriorityScore,
      getSortedDemands
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);