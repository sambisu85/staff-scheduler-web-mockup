import type { AssignmentBlock, ProjectEconomics, StaffLane, StaffingGap } from "./types";

export const timelineDays = [
  "Mon 15",
  "Tue 16",
  "Wed 17",
  "Thu 18",
  "Fri 19",
  "Mon 22",
  "Tue 23",
  "Wed 24",
  "Thu 25",
  "Fri 26"
];

export const staffLanes: StaffLane[] = [
  { name: "Ava Collins", role: "Senior PM", capacity: 40, utilization: 88 },
  { name: "Mateo Ruiz", role: "Scheduler", capacity: 40, utilization: 76 },
  { name: "Priya Shah", role: "Cost Lead", capacity: 36, utilization: 92 },
  { name: "Lena Ortiz", role: "Field Coordinator", capacity: 40, utilization: 63 },
  { name: "Open Role", role: "Estimator", capacity: 40, utilization: 35 }
];

export const seedAssignments: AssignmentBlock[] = [
  {
    id: "AB-1042",
    staff: "Ava Collins",
    role: "Senior PM",
    project: "Ditesco Municipal",
    phase: "Mobilization",
    startDay: 0,
    duration: 5,
    hoursPerDay: 8,
    status: "Confirmed",
    tone: "teal",
    overrides: [
      { id: "OR-77", kind: "Remove", day: 2, note: "Client onsite conflict" }
    ]
  },
  {
    id: "AB-1088",
    staff: "Ava Collins",
    role: "Senior PM",
    project: "North Yard",
    phase: "Closeout",
    startDay: 5,
    duration: 3,
    hoursPerDay: 6,
    status: "At Risk",
    tone: "amber",
    locked: true,
    overrides: []
  },
  {
    id: "AB-1120",
    staff: "Mateo Ruiz",
    role: "Scheduler",
    project: "North Yard",
    phase: "Baseline refresh",
    startDay: 1,
    duration: 4,
    hoursPerDay: 7,
    status: "Confirmed",
    tone: "blue",
    overrides: [
      { id: "OR-81", kind: "Replace", day: 3, note: "Backfilled by Lena" }
    ]
  },
  {
    id: "AB-1144",
    staff: "Priya Shah",
    role: "Cost Lead",
    project: "Ditesco Municipal",
    phase: "Forecast review",
    startDay: 2,
    duration: 4,
    hoursPerDay: 8,
    status: "Confirmed",
    tone: "teal",
    overrides: []
  },
  {
    id: "AB-1172",
    staff: "Lena Ortiz",
    role: "Field Coordinator",
    project: "River Intake",
    phase: "Procurement",
    startDay: 0,
    duration: 3,
    hoursPerDay: 6,
    status: "Confirmed",
    tone: "coral",
    overrides: [
      { id: "OR-90", kind: "Add", day: 4, note: "One-day procurement support" }
    ]
  },
  {
    id: "AB-1199",
    staff: "Open Role",
    role: "Estimator",
    project: "River Intake",
    phase: "Estimate validation",
    startDay: 6,
    duration: 3,
    hoursPerDay: 8,
    status: "Placeholder",
    tone: "gray",
    overrides: []
  }
];

export const projectEconomics: ProjectEconomics[] = [
  {
    id: "P-10",
    name: "Ditesco Municipal",
    contractValue: 850000,
    actualCost: 342500,
    scheduledLaborEtc: 216800,
    forecastNonLaborEtc: 108200,
    burnRate: 78,
    risk: "On Track"
  },
  {
    id: "P-22",
    name: "North Yard",
    contractValue: 410000,
    actualCost: 208400,
    scheduledLaborEtc: 152300,
    forecastNonLaborEtc: 68100,
    burnRate: 112,
    risk: "Watch"
  },
  {
    id: "P-31",
    name: "River Intake",
    contractValue: 620000,
    actualCost: 181800,
    scheduledLaborEtc: 262900,
    forecastNonLaborEtc: 132600,
    burnRate: 126,
    risk: "High"
  }
];

export const staffingGaps: StaffingGap[] = [
  { id: "G-14", role: "Estimator", project: "River Intake", startLabel: "Tue 23", days: 3, severity: "Open" },
  { id: "G-18", role: "Controls Analyst", project: "North Yard", startLabel: "Thu 18", days: 2, severity: "Risk" },
  { id: "G-21", role: "Field Coordinator", project: "Ditesco Municipal", startLabel: "Mon 22", days: 1, severity: "Covered" }
];
