// ─── Domain Types for Rail Inspection Demo ───────────────────────────────────

export type Priority = "High" | "Medium" | "Low";

/** A work package groups related issues under a cluster (cụm) */
export interface WorkPackage {
  id: number;
  cluster: string;      // e.g. "Hanh", "Nội thất"
  title: string;        // e.g. "Hệ Thống Mở Cửa"
  priority: Priority;
  codes: string[];      // specific unit codes e.g. ["A156", "B157"]
}

/** Checklist detail for a selected work package */
export interface Checklist {
  packageId: number;
  description: string;
  items: string[];
}

/** A worker assigned to handle an issue */
export interface Worker {
  id: string;
  name: string;
  task: string;
}

/** Full incident report generated after confirmation */
export interface IncidentReport {
  title: string;
  cluster: string;
  problem: string;
  target: string;
  projectCode: string;
  workers: Worker[];
}

/** UI filter mode */
export type FilterMode = "train" | "coach";
