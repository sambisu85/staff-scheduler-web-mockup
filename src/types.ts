export type Workspace = "Schedule" | "Burn Forecast" | "Staffing Needs" | "People & Settings" | "Projects";

export type ViewMode = "Staff" | "Project";

export type ZoomLevel = "Week" | "Month";

export type AssignmentTone = "teal" | "blue" | "amber" | "coral" | "gray";

export type OverrideKind = "Add" | "Remove" | "Replace";

export interface AssignmentOverride {
  id: string;
  kind: OverrideKind;
  day: number;
  note: string;
}

export interface AssignmentBlock {
  id: string;
  staff: string;
  role: string;
  project: string;
  phase: string;
  startDay: number;
  duration: number;
  hoursPerDay: number;
  status: "Confirmed" | "At Risk" | "Placeholder" | "Draft";
  tone: AssignmentTone;
  locked?: boolean;
  copyOf?: string;
  overrides: AssignmentOverride[];
}

export interface StaffLane {
  name: string;
  role: string;
  capacity: number;
  utilization: number;
}

export interface ProjectEconomics {
  id: string;
  name: string;
  contractValue: number;
  actualCost: number;
  scheduledLaborEtc: number;
  forecastNonLaborEtc: number;
  burnRate: number;
  risk: "On Track" | "Watch" | "High";
}

export interface StaffingGap {
  id: string;
  role: string;
  project: string;
  startLabel: string;
  days: number;
  severity: "Open" | "Risk" | "Covered";
}
