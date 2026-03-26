"use client";

import { useState } from "react";
import { z } from "zod";
import { useFrontendTool, useHumanInTheLoop } from "@copilotkit/react-core/v2";
import { WorkPackage, Checklist, IncidentReport, FilterMode, Priority } from "./types";
import { WORK_PACKAGES, CHECKLISTS, INCIDENT_REPORTS, WORKERS } from "./mock-data";

// ─── Constants ────────────────────────────────────────────────────────────────

const PRIORITY_STYLE: Record<Priority, { badge: string; dot: string; border: string; glow: string }> = {
  High:   { badge: "bg-red-500 text-white",     dot: "bg-red-400",     border: "border-red-500/40",     glow: "shadow-red-500/10" },
  Medium: { badge: "bg-amber-500 text-white",   dot: "bg-amber-400",   border: "border-amber-500/40",   glow: "shadow-amber-500/10" },
  Low:    { badge: "bg-emerald-500 text-white", dot: "bg-emerald-400", border: "border-emerald-500/40", glow: "shadow-emerald-500/10" },
};

const WORKER_COLORS = [
  "bg-blue-500/15 border-blue-500/30 text-blue-400",
  "bg-purple-500/15 border-purple-500/30 text-purple-400",
  "bg-pink-500/15 border-pink-500/30 text-pink-400",
];

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Left panel: a single clickable work package card */
function PackageCard({
  pkg,
  isSelected,
  onClick,
}: {
  pkg: WorkPackage;
  isSelected: boolean;
  onClick: () => void;
}) {
  const style = PRIORITY_STYLE[pkg.priority];
  return (
    <div
      onClick={onClick}
      className={`group relative rounded-2xl border p-4 cursor-pointer transition-all duration-200
        hover:shadow-lg hover:scale-[1.02] active:scale-[0.99]
        ${style.border} ${style.glow}
        ${isSelected
          ? "bg-[--card] shadow-xl ring-2 ring-white/20 scale-[1.02]"
          : "bg-[--card] hover:bg-[--secondary]/50"
        }`}
    >
      {/* Priority + cluster row */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${style.badge}`}>
            <span className={`h-1.5 w-1.5 rounded-full bg-white/60`} />
            {pkg.priority}
          </span>
          <span className="text-[10px] text-[--muted-foreground] font-medium">Cụm: {pkg.cluster}</span>
        </div>
        {isSelected && (
          <span className="text-[10px] font-bold text-blue-400 bg-blue-500/15 px-2 py-0.5 rounded-full border border-blue-500/30">
            ● Đang xem
          </span>
        )}
      </div>

      {/* Title */}
      <p className="text-sm font-bold text-[--foreground] mb-2.5 leading-snug">{pkg.title}</p>

      {/* Unit codes */}
      <div className="flex flex-wrap gap-1.5">
        {pkg.codes.map((code) => (
          <span
            key={code}
            className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[--secondary] border border-[--border] text-[--muted-foreground]"
          >
            {code}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Right panel: the checklist table for the selected package */
function ChecklistPanel({
  checklist,
  pkg,
  onConfirm,
}: {
  checklist: Checklist;
  pkg: WorkPackage;
  onConfirm: () => void;
}) {
  const style = PRIORITY_STYLE[pkg.priority];
  return (
    <div className="flex flex-col h-full">
      {/* Panel header */}
      <div className="flex-shrink-0 mb-4">
        <div className={`rounded-xl border ${style.border} bg-[--card] p-4`}>
          <div className="flex items-start gap-3">
            <div className={`mt-0.5 h-2.5 w-2.5 rounded-full flex-shrink-0 ${style.dot} animate-pulse`} />
            <div>
              <p className="text-xs font-bold text-[--foreground]">{pkg.title}</p>
              <p className="text-[11px] text-[--muted-foreground] mt-0.5">{checklist.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Checklist table */}
      <div className="flex-1 overflow-y-auto rounded-xl border border-[--border] bg-[--card] overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[2.5rem_1fr] border-b border-[--border] bg-[--secondary]/60">
          <div className="px-3 py-2.5 text-[10px] font-bold text-[--muted-foreground] uppercase tracking-wider text-center">#</div>
          <div className="px-3 py-2.5 text-[10px] font-bold text-[--muted-foreground] uppercase tracking-wider">Hành Động Cần Kiểm Tra</div>
        </div>

        {/* Table rows */}
        {checklist.items.map((item, idx) => (
          <div
            key={idx}
            className="grid grid-cols-[2.5rem_1fr] border-b border-[--border]/60 last:border-0 hover:bg-[--secondary]/30 transition-colors group"
          >
            <div className="px-3 py-3 text-xs font-bold text-[--muted-foreground] text-center tabular-nums self-start pt-3.5">
              {idx + 1}.
            </div>
            <div className="px-3 py-3 text-sm text-[--foreground] leading-relaxed">{item}</div>
          </div>
        ))}
      </div>

      {/* Confirm button */}
      <div className="flex-shrink-0 pt-4">
        <button
          onClick={onConfirm}
          className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25 hover:opacity-90 hover:shadow-xl active:scale-[0.99] transition-all duration-150"
        >
          ✅ Xác nhận — Tạo báo cáo & Phân công
        </button>
      </div>
    </div>
  );
}

/** Empty state for the right panel */
function EmptyRightPanel() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center gap-3 opacity-50">
      <div className="text-5xl">👈</div>
      <p className="text-sm font-semibold text-[--foreground]">Chọn một gói công việc</p>
      <p className="text-xs text-[--muted-foreground]">Click vào thẻ bên trái để xem chi tiết kiểm tra</p>
    </div>
  );
}

/** Modal: incident report + worker assignments */
function ReportModal({
  report,
  onClose,
}: {
  report: IncidentReport;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-[--card] border border-[--border] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className="px-6 py-4 border-b border-[--border] bg-gradient-to-r from-blue-500/10 to-indigo-600/10 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[--foreground]">📋 {report.title}</h2>
            <p className="text-xs text-[--muted-foreground] mt-0.5">Báo cáo tự động từ hệ thống kiểm tra</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[--muted-foreground] hover:text-[--foreground] hover:bg-[--secondary] transition-colors text-lg leading-none"
          >
            ×
          </button>
        </div>

        {/* Report fields */}
        <div className="px-6 py-4 space-y-2.5 border-b border-[--border]">
          <p className="text-xs font-bold text-[--muted-foreground] uppercase tracking-wider mb-3">Thông Tin Sự Cố</p>
          {[
            { label: "Cụm", value: report.cluster },
            { label: "Vấn đề", value: report.problem },
            { label: "Đối tượng", value: report.target },
            { label: "Mã dự án", value: report.projectCode },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="text-xs text-[--muted-foreground] w-24 flex-shrink-0">{label}</span>
              <span className="text-xs font-semibold text-[--foreground] font-mono bg-[--secondary] px-2 py-0.5 rounded-md">{value}</span>
            </div>
          ))}
        </div>

        {/* Worker assignments */}
        <div className="px-6 py-4">
          <p className="text-xs font-bold text-[--muted-foreground] uppercase tracking-wider mb-3">👷 Phân Công Công Việc</p>
          <div className="space-y-2">
            {report.workers.map((worker, i) => (
              <div
                key={worker.id}
                className={`flex items-start gap-3 p-3 rounded-xl border ${WORKER_COLORS[i % WORKER_COLORS.length]}`}
              >
                <span className="text-sm font-bold w-6 text-center flex-shrink-0">{worker.id}</span>
                <div>
                  <p className="text-xs font-bold">{worker.name}</p>
                  <p className="text-xs opacity-80 mt-0.5">{worker.task}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[--border] bg-[--secondary]/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-[--primary] text-[--primary-foreground] hover:opacity-90 transition-opacity"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Canvas Component ────────────────────────────────────────────────────

export function RailInspectionCanvas() {
  // ── Local state ───────────────────────────────────────────────────────────
  const [filterMode, setFilterMode] = useState<FilterMode>("train");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [reportId, setReportId] = useState<number | null>(null);

  const selectedPackage = WORK_PACKAGES.find((p) => p.id === selectedId) ?? null;
  const selectedChecklist = selectedId ? CHECKLISTS[selectedId] : null;
  const activeReport = reportId ? INCIDENT_REPORTS[reportId] : null;

  // Count per priority
  const countHigh = WORK_PACKAGES.filter((p) => p.priority === "High").length;
  const countMed  = WORK_PACKAGES.filter((p) => p.priority === "Medium").length;

  // ── AG-UI: Frontend tool — AI can select a work package ──────────────────
  useFrontendTool(
    {
      name: "selectWorkPackage",
      description:
        "Selects a work package by ID to display its checklist in the right panel. " +
        "Valid IDs: 1 (Mở Cửa), 2 (Đèn Chiếu Sáng), 3 (Phanh Khẩn Cấp).",
      parameters: z.object({
        packageId: z.number().describe("The work package ID to select (1, 2, or 3)"),
      }),
      handler: async ({ packageId }) => {
        setSelectedId(packageId);
      },
    },
    [setSelectedId],
  );

  // ── AG-UI: Human-in-the-Loop — AI requests user to confirm before report ─
  useHumanInTheLoop(
    {
      name: "confirmAndGenerateReport",
      description:
        "Shows a confirmation UI in the chat asking the user to approve generating " +
        "the incident report and worker assignment for the currently selected work package.",
      parameters: z.object({
        packageId: z.number().describe("The work package ID to generate the report for"),
        summary:   z.string().describe("Brief summary shown to the user before confirming, max 20 words"),
      }),
      render: ({ status, respond, args }) => {
        // Rendered inside the chat panel as a HITL decision card
        const pkg = WORK_PACKAGES.find((p) => p.id === args.packageId);
        const isDone = status === "complete";

        return (
          <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 space-y-3 my-2">
            <p className="text-xs font-bold text-blue-400 uppercase tracking-wider">⚠️ Xác nhận yêu cầu</p>
            <p className="text-sm text-[--foreground]">
              Tạo báo cáo cho: <strong>{pkg?.title}</strong>
            </p>
            {args.summary && (
              <p className="text-xs text-[--muted-foreground] italic">{args.summary}</p>
            )}
            {!isDone && (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    // On confirm: open report modal in canvas AND respond to agent
                    setSelectedId(args.packageId as number);
                    setReportId(args.packageId as number);
                    respond?.({ confirmed: true });
                  }}
                  className="flex-1 py-2 rounded-lg text-xs font-bold bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                >
                  ✅ Xác nhận
                </button>
                <button
                  onClick={() => respond?.({ confirmed: false })}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-[--secondary] text-[--muted-foreground] hover:text-[--foreground] transition-colors"
                >
                  Hủy
                </button>
              </div>
            )}
            {isDone && (
              <p className="text-xs text-emerald-400 font-semibold">✅ Đã xác nhận</p>
            )}
          </div>
        );
      },
    },
    [setSelectedId, setReportId],
  );

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-[--background]">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 px-5 pt-5 pb-4 border-b border-[--border]">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-base flex-shrink-0 shadow-lg shadow-blue-500/30">
              🚂
            </div>
            <div>
              <h1 className="text-base font-bold text-[--foreground] leading-tight">
                Hệ thống Kiểm tra Tàu hỏa
              </h1>
              <p className="text-[11px] text-[--muted-foreground]">Rail Inspection · AG-UI Demo</p>
            </div>
          </div>

          {/* Filter toggle: V Tàu | V Toa */}
          <div className="flex items-center gap-1 bg-[--secondary] rounded-xl p-1 border border-[--border]">
            {(["train", "coach"] as FilterMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 ${
                  filterMode === mode
                    ? "bg-blue-500 text-white shadow"
                    : "text-[--muted-foreground] hover:text-[--foreground]"
                }`}
              >
                {mode === "train" ? "🚂 V Tàu" : "🚃 V Toa"}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-2 mt-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/25">
            <div className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
            <span className="text-[11px] font-bold text-red-400">{countHigh} High</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/25">
            <div className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span className="text-[11px] font-bold text-amber-400">{countMed} Medium</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[--secondary] border border-[--border]">
            <span className="text-[11px] font-medium text-[--muted-foreground]">{WORK_PACKAGES.length} gói công việc</span>
          </div>
        </div>
      </div>

      {/* ── Main: 2-column layout ──────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left column: work package card list */}
        <div className="w-[42%] flex-shrink-0 border-r border-[--border] overflow-y-auto p-4 space-y-3">
          <p className="text-[10px] font-bold text-[--muted-foreground] uppercase tracking-wider px-1 mb-1">
            Gói Công Việc ({WORK_PACKAGES.length})
          </p>
          {WORK_PACKAGES.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              isSelected={selectedId === pkg.id}
              onClick={() => setSelectedId(pkg.id)}
            />
          ))}
        </div>

        {/* Right column: checklist detail */}
        <div className="flex-1 overflow-y-auto p-4">
          {selectedPackage && selectedChecklist ? (
            <ChecklistPanel
              pkg={selectedPackage}
              checklist={selectedChecklist}
              onConfirm={() => setReportId(selectedPackage.id)}
            />
          ) : (
            <EmptyRightPanel />
          )}
        </div>
      </div>

      {/* ── Report Modal ───────────────────────────────────────────────────── */}
      {activeReport && (
        <ReportModal
          report={activeReport}
          onClose={() => setReportId(null)}
        />
      )}
    </div>
  );
}
