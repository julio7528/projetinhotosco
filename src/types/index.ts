export interface Demand {
  id: string;
  title: string;
  description: string;
  status: 'inbox' | 'reference' | 'future' | 'actionable' | 'delegated' | 'scheduled' | 'executing' | 'completed' | 'archived';
  createdAt: Date;
  updatedAt: Date;
  
  // GTD Classification
  isExecutable: boolean;
  isMultipleSteps: boolean;
  canDoIn2Minutes: boolean;
  
  // GUT + Deadline
  gravity?: number; // 1-10
  urgency?: number; // 1-10
  tendency?: number; // 1-10
  deadline?: Date;
  priorityScore?: number;
  
  // PDCA/MASP Execution
  pdcaData?: PDCAData;
}

export interface PDCAData {
  // Plan Phase - MASP Steps 1-4
  problemIdentification?: string;
  observation?: string;
  causeAnalysis?: string;
  actionPlan?: ActionPlan[];
  
  // Do Phase - MASP Step 5
  implementation?: ImplementationRecord[];
  
  // Check Phase - MASP Step 6
  results?: string;
  indicators?: string;
  
  // Act Phase - MASP Steps 7-8
  standardization?: string;
  improvements?: string;
  learnings?: string;
  conclusion?: string;
  
  currentPhase: 'plan' | 'do' | 'check' | 'act';
  currentStep: number; // 1-8 for MASP steps
}

export interface ActionPlan {
  id: string;
  what: string;
  how: string;
  who: string;
  when: Date;
  completed: boolean;
}

export interface ImplementationRecord {
  id: string;
  action: string;
  status: string;
  issues?: string;
  timestamp: Date;
}

export interface AppSettings {
  gutFormula: {
    k: number; // default 24
    b: number; // default 1
  };
}