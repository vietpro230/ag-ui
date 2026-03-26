"use client";

import { useCopilotReadable } from "@copilotkit/react-core";
import { WORK_PACKAGES, CHECKLISTS, WORKERS, INCIDENT_REPORTS } from "@/components/rail-inspection/mock-data";

/**
 * Injects rail inspection data into the AI context via useCopilotReadable.
 * Only essential fields are included to keep message size small.
 */
export const useRailInspectionContext = () => {
  // Work packages list — used by AI in Scenario 1
  useCopilotReadable({
    description:
      "List of all rail work packages (gói công việc) to inspect. " +
      "Each has: id, cluster (cụm), title, priority (High/Medium/Low), and codes (unit IDs). " +
      "Use selectWorkPackage tool with the id to show checklist detail.",
    value: WORK_PACKAGES,
  });

  // Checklist detail per package — used by AI in Scenario 2
  useCopilotReadable({
    description:
      "Checklists for each work package. Key is the package id (1, 2, 3). " +
      "Each checklist has: packageId, description, and items (list of inspection actions). " +
      "Package 1 (id=1) contains WC/toilet door issues.",
    value: Object.fromEntries(
      Object.entries(CHECKLISTS).map(([k, v]) => [
        k,
        { packageId: v.packageId, description: v.description, itemCount: v.items.length },
      ])
    ),
  });

  // Workers — used by AI in Scenario 3
  useCopilotReadable({
    description:
      "Workers assigned to handle issues. " +
      "A=Chiên (repair), B=Sơn (materials), C=C.Trang (reporting).",
    value: WORKERS.map((w) => ({ id: w.id, name: w.name, task: w.task })),
  });

  // Incident report templates — summary only
  useCopilotReadable({
    description:
      "Incident report metadata per package id. Use confirmAndGenerateReport tool " +
      "to trigger the HITL confirmation flow before showing the full report.",
    value: Object.fromEntries(
      Object.entries(INCIDENT_REPORTS).map(([k, v]) => [
        k,
        { title: v.title, problem: v.problem, target: v.target, projectCode: v.projectCode },
      ])
    ),
  });
};
