export type Severity = "high" | "medium" | "low";
export type IssueStatus = "open" | "in_progress" | "resolved";
export type WorkerRole = "electrician" | "painter" | "decoration";

export interface RailIssue {
  id: string;
  code: string;
  title: string;
  description: string;
  location: string;
  severity: Severity;
  status: IssueStatus;
  coachId: string;
  coachName: string;
  trainId: string;
  assignedTo?: WorkerRole;
  reportedAt: string;
  formattedReport?: string;
}

export interface WorkAssignment {
  issueId: string;
  role: WorkerRole;
  workerName: string;
  estimatedHours: number;
  notes: string;
}

export interface RailInspectionState {
  selectedTrainId: string | null;
  selectedCoachId: string | null;
  issues: RailIssue[];
  assignments: WorkAssignment[];
  viewMode: "list" | "report" | "assignment";
  showSummary: boolean;
  isLoading: boolean;
  activeStep: 1 | 2 | 3 | 4;
}
