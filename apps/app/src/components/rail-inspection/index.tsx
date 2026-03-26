"use client";

import { useState, useRef } from "react";
import { RailIssue, IssueStatus } from "./types";
import { TRAINS, COACHES, INITIAL_ISSUES } from "./mock-data";

// ── Column config ──────────────────────────────────────────
const COLUMNS: { id: IssueStatus; label: string; icon: string; color: string; border: string; bg: string }[] = [
  { id: "open",        label: "Chờ xử lý",   icon: "🔴", color: "text-red-400",     border: "border-red-500/30",     bg: "bg-red-500/5"     },
  { id: "in_progress", label: "Đang xửa",     icon: "🟡", color: "text-amber-400",   border: "border-amber-500/30",   bg: "bg-amber-500/5"   },
  { id: "resolved",    label: "Hoàn thành",   icon: "🟢", color: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-500/5" },
];

const SEVERITY_BADGE: Record<string, string> = {
  high:   "bg-red-500 text-white",
  medium: "bg-amber-500 text-white",
  low:    "bg-emerald-500 text-white",
};
const SEVERITY_LABEL: Record<string, string> = { high: "Cao", medium: "Trung bình", low: "Thấp" };

// ── Editable description ───────────────────────────────────
function EditableDescription({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLTextAreaElement>(null);

  const start = () => { setDraft(value); setEditing(true); setTimeout(() => ref.current?.focus(), 0); };
  const save  = () => { onChange(draft); setEditing(false); };

  if (editing) {
    return (
      <div className="mt-1.5 space-y-1">
        <textarea
          ref={ref}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          rows={3}
          className="w-full text-xs rounded-lg border border-[--border] bg-[--background] text-[--foreground] px-2 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500/50"
        />
        <div className="flex gap-1.5">
          <button onClick={save}   className="text-xs px-2.5 py-1 rounded-lg bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors">Lưu</button>
          <button onClick={() => setEditing(false)} className="text-xs px-2.5 py-1 rounded-lg bg-[--secondary] text-[--muted-foreground] hover:text-[--foreground] transition-colors">Hủy</button>
        </div>
      </div>
    );
  }

  return (
    <p
      onClick={start}
      title="Click để chỉnh sửa"
      className="mt-1 text-xs text-[--muted-foreground] line-clamp-2 cursor-pointer hover:text-[--foreground] hover:underline underline-offset-2 transition-colors"
    >
      {value}
    </p>
  );
}

// ── Issue card ─────────────────────────────────────────────
interface CardProps {
  issue: RailIssue;
  onDragStart: (id: string) => void;
  onDescriptionChange: (id: string, desc: string) => void;
}

function IssueCard({ issue, onDragStart, onDescriptionChange }: CardProps) {
  return (
    <div
      draggable
      onDragStart={() => onDragStart(issue.id)}
      className="group rounded-xl border border-[--border] bg-[--card] p-3.5 cursor-grab active:cursor-grabbing active:opacity-60 active:scale-95 hover:shadow-md hover:border-blue-500/30 transition-all duration-150 select-none"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-mono text-[--muted-foreground] opacity-60">{issue.code}</span>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${SEVERITY_BADGE[issue.severity]}`}>
            {SEVERITY_LABEL[issue.severity]}
          </span>
        </div>
        <span className="text-[--muted-foreground] opacity-0 group-hover:opacity-50 text-xs mt-0.5 transition-opacity">⠿⠿</span>
      </div>

      {/* Title */}
      <p className="mt-1.5 text-sm font-semibold text-[--foreground] leading-snug">{issue.title}</p>

      {/* Editable description */}
      <EditableDescription
        value={issue.description}
        onChange={desc => onDescriptionChange(issue.id, desc)}
      />

      {/* Footer */}
      <div className="mt-2.5 pt-2 border-t border-[--border] flex items-center gap-1.5">
        <span className="text-[10px]">📍</span>
        <span className="text-[10px] text-[--muted-foreground] truncate">{issue.location}</span>
      </div>
    </div>
  );
}

// ── Kanban column ──────────────────────────────────────────
interface ColumnProps {
  col: typeof COLUMNS[number];
  issues: RailIssue[];
  isDragOver: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: () => void;
  onDragStart: (id: string) => void;
  onDescriptionChange: (id: string, desc: string) => void;
}

function KanbanColumn({ col, issues, isDragOver, onDragOver, onDragLeave, onDrop, onDragStart, onDescriptionChange }: ColumnProps) {
  return (
    <div className="flex flex-col min-w-0 flex-1">
      {/* Column header */}
      <div className={`flex items-center justify-between px-4 py-2.5 rounded-xl mb-3 border ${col.border} ${col.bg}`}>
        <div className="flex items-center gap-2">
          <span>{col.icon}</span>
          <span className={`text-sm font-bold ${col.color}`}>{col.label}</span>
        </div>
        <span className={`text-sm font-bold tabular-nums ${col.color}`}>{issues.length}</span>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`flex-1 rounded-xl p-2 space-y-2.5 transition-all duration-150 min-h-[200px] ${
          isDragOver
            ? `border-2 border-dashed ${col.border} ${col.bg} scale-[1.01]`
            : "border-2 border-transparent"
        }`}
      >
        {issues.length === 0 && (
          <div className="flex items-center justify-center h-24 text-xs text-[--muted-foreground] opacity-50">
            {isDragOver ? "Thả vào đây ↓" : "Không có thẻ"}
          </div>
        )}
        {issues.map(issue => (
          <IssueCard
            key={issue.id}
            issue={issue}
            onDragStart={onDragStart}
            onDescriptionChange={onDescriptionChange}
          />
        ))}
      </div>
    </div>
  );
}

// ── Main Kanban board ──────────────────────────────────────
export function RailInspectionCanvas() {
  const [issues, setIssues] = useState<RailIssue[]>(INITIAL_ISSUES);
  const [selectedTrainId, setSelectedTrainId] = useState("SE1");
  const [selectedCoachId, setSelectedCoachId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<IssueStatus | null>(null);

  const coaches = COACHES.filter(c => c.trainId === selectedTrainId);
  const visible = issues.filter(i =>
    i.trainId === selectedTrainId &&
    (!selectedCoachId || i.coachId === selectedCoachId)
  );

  const handleDrop = (targetStatus: IssueStatus) => {
    if (!draggingId) return;
    setIssues(prev =>
      prev.map(i => i.id === draggingId ? { ...i, status: targetStatus } : i)
    );
    setDraggingId(null);
    setDragOverCol(null);
  };

  const handleDescriptionChange = (id: string, desc: string) => {
    setIssues(prev => prev.map(i => i.id === id ? { ...i, description: desc } : i));
  };

  const totalByStatus = (s: IssueStatus) => issues.filter(i => i.trainId === selectedTrainId && i.status === s).length;

  return (
    <div className="flex flex-col h-full bg-[--background]">
      {/* ── Header ── */}
      <div className="flex-shrink-0 px-5 pt-5 pb-4 border-b border-[--border]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-base flex-shrink-0">🚂</div>
          <div>
            <h1 className="text-base font-bold text-[--foreground]">Kiểm tra & Quản lý Lỗi Tàu hỏa</h1>
            <p className="text-xs text-[--muted-foreground]">Kéo thả thẻ để cập nhật trạng thái · Click mô tả để chỉnh sửa</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs text-[--muted-foreground] font-medium">Tàu:</span>
          {TRAINS.map(t => (
            <button key={t.id} onClick={() => { setSelectedTrainId(t.id); setSelectedCoachId(null); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${selectedTrainId === t.id ? "bg-blue-500 text-white border-blue-500 shadow" : "bg-[--secondary] text-[--foreground] border-[--border] hover:border-blue-400"}`}>
              🚂 {t.id}
            </button>
          ))}
          <span className="text-xs text-[--muted-foreground] font-medium ml-1">Toa:</span>
          <button onClick={() => setSelectedCoachId(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${!selectedCoachId ? "bg-indigo-500 text-white border-indigo-500" : "bg-[--secondary] text-[--foreground] border-[--border] hover:border-indigo-400"}`}>
            Tất cả
          </button>
          {coaches.map(c => {
            const count = issues.filter(i => i.coachId === c.id && i.status === "open").length;
            return (
              <button key={c.id} onClick={() => setSelectedCoachId(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1 ${selectedCoachId === c.id ? "bg-indigo-500 text-white border-indigo-500" : "bg-[--secondary] text-[--foreground] border-[--border] hover:border-indigo-400"}`}>
                🚃 {c.name.split(" - ")[0]}
                {count > 0 && <span className={`px-1.5 rounded-full text-[10px] ${selectedCoachId === c.id ? "bg-white/20" : "bg-red-500 text-white"}`}>{count}</span>}
              </button>
            );
          })}
        </div>

        {/* Stats row */}
        <div className="flex gap-3 mt-3">
          {COLUMNS.map(col => (
            <div key={col.id} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${col.border} ${col.bg}`}>
              <span className="text-xs">{col.icon}</span>
              <span className={`text-xs font-semibold ${col.color}`}>{totalByStatus(col.id)} {col.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Kanban board ── */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="flex gap-4 h-full px-5 py-4 min-w-[640px]">
          {COLUMNS.map(col => (
            <KanbanColumn
              key={col.id}
              col={col}
              issues={visible.filter(i => i.status === col.id)}
              isDragOver={dragOverCol === col.id}
              onDragOver={e => { e.preventDefault(); setDragOverCol(col.id); }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={() => handleDrop(col.id)}
              onDragStart={id => setDraggingId(id)}
              onDescriptionChange={handleDescriptionChange}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
