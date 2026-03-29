"use client";

import { Fragment, useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { X, ChevronLeft, Sparkles, Pencil } from 'lucide-react';
import { useCopilotReadable, useCopilotAction } from "@copilotkit/react-core";
import { CopilotChat } from "@copilotkit/react-core/v2";
import { getCarriageSystems, getActiveIssuesByCarriage } from '../data/mockData';
import { DocumentEditor } from '@/features/document-editor/components/DocumentEditor';
import { ConfirmChanges } from '@/features/document-editor/components/ConfirmChanges';

// ─── HELPERS ───────────────────────────────────────────────────────────────────

const getHealthStatus = (health) => {
  if (health >= 85) return {
    color: 'text-emerald-600', bg: 'bg-emerald-500',
    glow: 'shadow-[0_0_8px_rgba(16,185,129,0.2)]', label: 'Healthy',
    border: 'border-emerald-500/30', lightBg: 'bg-emerald-50',
  };
  if (health >= 70) return {
    color: 'text-amber-600', bg: 'bg-amber-500',
    glow: 'shadow-[0_0_8px_rgba(245,158,11,0.2)]', label: 'Warning',
    border: 'border-amber-500/30', lightBg: 'bg-amber-50',
  };
  return {
    color: 'text-red-600', bg: 'bg-red-500',
    glow: 'shadow-[0_0_12px_rgba(239,68,68,0.3)]', label: 'Critical',
    border: 'border-red-500/30', lightBg: 'bg-red-50',
  };
};

const getPriorityStyle = (priority) => ({
  high: 'bg-red-50 text-red-700 border-red-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-blue-50 text-blue-700 border-blue-200',
}[priority] ?? 'bg-slate-50 text-slate-700 border-slate-200');

const PRIORITY_LEVEL = { high: 3, medium: 2, low: 1 };

const SYSTEM_OPTIONS = [
  { value: 'All', label: 'All Systems' },
  { value: 'HVAC', label: 'HVAC' },
  { value: 'Brakes', label: 'Brakes' },
  { value: 'Doors', label: 'Doors' },
  { value: 'Power', label: 'Power' },
  { value: 'Network', label: 'Network' },
];

const PRIORITY_OPTIONS = [
  { value: 'All', label: 'All Priorities' },
  { value: 'High', label: 'High' },
  { value: 'Medium', label: 'Medium' },
  { value: 'Low', label: 'Low' },
];

const SORT_OPTIONS = [
  { value: 'date-desc', label: 'Newest First' },
  { value: 'date-asc', label: 'Oldest First' },
  { value: 'priority', label: 'Priority (High→Low)' },
];

// ─── SUB-COMPONENTS ────────────────────────────────────────────────────────────

function SystemTooltip({ system, hasIssues, status }) {
  return (
    <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-52 bg-white rounded-xl shadow-2xl border border-slate-200 p-3 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50 transform group-hover:-translate-y-1">
      <div className="flex justify-between items-center mb-2">
        <span className="font-bold text-slate-800 text-sm">{system.name}</span>
        {hasIssues && (
          <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold uppercase animate-pulse">
            Issue
          </span>
        )}
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-slate-500 font-medium">Health Status</span>
          <span className={`font-bold ${status.color}`}>{system.health}%</span>
        </div>
        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div className={`h-full ${status.bg}`} style={{ width: `${system.health}%` }} />
        </div>
      </div>
    </div>
  );
}

function PingRings({ status, rounded = 'rounded-full' }) {
  return (
    <>
      <span className={`absolute -inset-2 ${status.bg} opacity-10 ${rounded}`} />
      <span className={`absolute -inset-4 ${status.bg} ${rounded} animate-breathe`} />
    </>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</label>
      <select
        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

function AssigneeAvatar({ assignee }) {
  if (assignee) {
    return (
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs ${assignee.color} shadow-sm border-2 border-white cursor-help`}
        title={`Assigned to ${assignee.name}`}
      >
        {assignee.initials}
      </div>
    );
  }
  return (
    <div
      className="w-7 h-7 rounded-full flex items-center justify-center bg-slate-100 text-slate-400 text-xs border border-slate-300 border-dashed cursor-help"
      title="Unassigned"
    >
      ?
    </div>
  );
}

// ─── SYSTEM BLUEPRINT RENDERING ────────────────────────────────────────────────

function renderSystemUI(system, hasIssues, status) {
  switch (system.name) {
    case 'HVAC':
      return (
        <div className="absolute top-[-14px] left-[25%] group cursor-pointer">
          <SystemTooltip system={system} hasIssues={hasIssues} status={status} />
          <div className="relative">
            {hasIssues && <PingRings status={status} />}
            <div className={`w-20 h-4 bg-slate-200 border-2 border-b-0 ${status.border} rounded-t-md flex items-center justify-evenly px-1 relative z-10 overflow-hidden`}>
              <div className="w-4 h-full bg-slate-300 border-x border-slate-400 opacity-50 flex items-center justify-center">
                <div className={`w-2 h-2 rounded-full ${status.bg} ${status.glow}`} />
              </div>
              <div className="w-10 flex gap-0.5">
                {[1, 2, 3, 4, 5].map(i => <div key={i} className="flex-1 h-3 bg-slate-800 rounded-sm" />)}
              </div>
            </div>
          </div>
        </div>
      );

    case 'Network':
      return (
        <div className="absolute top-[-20px] right-[25%] group cursor-pointer">
          <SystemTooltip system={system} hasIssues={hasIssues} status={status} />
          <div className="relative flex flex-col items-center">
            {hasIssues && <PingRings status={status} />}
            <div className={`w-6 h-3 border-t-2 border-slate-400 rounded-t-full mb-0.5 ${hasIssues ? 'border-red-400' : ''}`} />
            <div className={`w-4 h-2 border-t-2 border-slate-400 rounded-t-full mb-0.5 ${hasIssues ? 'border-red-400' : ''}`} />
            <div className={`w-6 h-3 bg-slate-200 border-2 border-b-0 ${status.border} rounded-t-full flex justify-center items-end pb-0.5 relative z-10`}>
              <div className={`w-1.5 h-1.5 rounded-full ${status.bg} ${status.glow}`} />
            </div>
          </div>
        </div>
      );

    case 'Doors':
      return (
        <div className="absolute top-[10%] left-[58%] -translate-x-1/2 w-[100px] h-[80%] group cursor-pointer">
          <SystemTooltip system={system} hasIssues={hasIssues} status={status} />
          <div className="relative w-full h-full">
            {hasIssues && (
              <>
                <span className={`absolute -inset-2 ${status.bg} opacity-10 rounded-md`} />
                <span className={`absolute -inset-4 ${status.bg} rounded-md animate-breathe`} />
              </>
            )}
            <div className={`w-full h-full border-2 ${status.border} bg-slate-100 rounded-sm flex relative z-10`}>
              <div className="flex-1 border-r border-slate-300 flex flex-col items-center pt-2 gap-1">
                <div className="w-5 h-12 bg-slate-800 rounded-sm shadow-inner" />
              </div>
              <div className="flex-1 border-l border-slate-300 flex flex-col items-center pt-2 gap-1">
                <div className="w-5 h-12 bg-slate-800 rounded-sm shadow-inner" />
              </div>
            </div>
            <div className={`absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-1.5 rounded-full ${status.bg} ${status.glow} z-20`} />
          </div>
        </div>
      );

    case 'Power':
      return (
        <div className="absolute bottom-[-17px] right-[32%] group cursor-pointer">
          <SystemTooltip system={system} hasIssues={hasIssues} status={status} />
          <div className="relative">
            {hasIssues && <PingRings status={status} />}
            <div className={`w-16 h-5 bg-slate-700 border-2 ${status.border} rounded-b-md flex items-center justify-between px-1 relative z-10`}>
              <div className="w-3 h-2 bg-slate-600 border border-slate-500 rounded-sm" />
              <div className="w-3 h-2 bg-slate-600 border border-slate-500 rounded-sm" />
              <div className={`w-2 h-2 rounded-full ${status.bg} ${status.glow}`} />
            </div>
          </div>
        </div>
      );

    case 'Brakes':
      return (
        <div className="absolute bottom-[-24px] left-[20%] group cursor-pointer z-30">
          <SystemTooltip system={system} hasIssues={hasIssues} status={status} />
          <div className="relative flex gap-4">
            {hasIssues && <PingRings status={status} />}
            <div className="relative z-10">
              <div className={`absolute -top-1 -right-1 w-3 h-3 ${status.bg} border border-white rounded-sm z-20 ${status.glow} rotate-45`} />
              <div className="w-10 h-10 rounded-full border-[3px] border-slate-600 bg-slate-300 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full border border-slate-400 bg-slate-200" />
              </div>
            </div>
            <div className="relative z-10">
              <div className={`absolute -top-1 -left-1 w-3 h-3 ${status.bg} border border-white rounded-sm z-20 ${status.glow} -rotate-45`} />
              <div className="w-10 h-10 rounded-full border-[3px] border-slate-600 bg-slate-300 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full border border-slate-400 bg-slate-200" />
              </div>
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
}

// ─── ISSUE CARD ────────────────────────────────────────────────────────────────

function IssueCard({ issue, isSelected, onSelect, editedDescription }) {
  const description = editedDescription || issue.description;

  return (
    <button
      onClick={() => onSelect(issue)}
      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 group ${isSelected
        ? 'bg-blue-50 border-blue-300 shadow-md ring-2 ring-blue-200'
        : 'bg-white border-slate-200 hover:border-blue-200 hover:shadow-sm'
        }`}
    >
      {/* Top row */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
            {issue.id}
          </span>
          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getPriorityStyle(issue.priority)}`}>
            {issue.priority}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <AssigneeAvatar assignee={issue.assignee} />
          {isSelected && (
            <span className="text-[10px] font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
              Editing
            </span>
          )}
        </div>
      </div>

      {/* Description preview */}
      <p className="text-sm text-slate-700 leading-snug line-clamp-2 mb-3">
        {description}
      </p>

      {/* Bottom row */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="font-medium">{issue.system}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full border font-medium capitalize ${issue.status === 'open'
            ? 'bg-red-50 text-red-500 border-red-200'
            : 'bg-blue-50 text-blue-500 border-blue-200'
            }`}>
            {issue.status.replace('-', ' ')}
          </span>
          {!isSelected && (
            <span className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-blue-500">
              <Pencil className="w-3 h-3" />
              Edit
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

function InlineAiChat() {
  return (
    <div className="shrink-0 border-t border-violet-100 bg-gradient-to-b from-white to-violet-50/30 flex flex-col h-[280px]">
      {/* Embedded CopilotChat */}
      <div className="flex-1 overflow-hidden">
        <CopilotChat
          agentId="predictive_state_updates"
          className="h-full flex flex-col"
        />
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ────────────────────────────────────────────────────────────

export function CarriageDetailsModal({ isOpen, onClose, train, carriage }) {
  const [filterSystem, setFilterSystem] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterAssignee, setFilterAssignee] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc');
  const [showFilters, setShowFilters] = useState(false);

  const [selectedIssue, setSelectedIssue] = useState(null);
  const [editedDescriptions, setEditedDescriptions] = useState({});

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  // Reset selection when modal closes
  useEffect(() => {
    if (!isOpen) setSelectedIssue(null);
  }, [isOpen]);

  const systems = useMemo(
    () => (train && carriage ? getCarriageSystems(train.id, carriage.id) : []),
    [train, carriage],
  );

  const rawIssues = useMemo(
    () => (train && carriage ? getActiveIssuesByCarriage(train.id, carriage.id) : []),
    [train, carriage],
  );

  const assigneeOptions = useMemo(() => {
    const names = rawIssues.map(i => i.assignee?.name).filter(Boolean);
    return ['All', 'Unassigned', ...new Set(names)].map(a => ({ value: a, label: a }));
  }, [rawIssues]);

  const filteredIssues = useMemo(() => {
    let result = [...rawIssues];
    if (filterSystem !== 'All') result = result.filter(i => i.system === filterSystem);
    if (filterPriority !== 'All') result = result.filter(i => i.priority === filterPriority.toLowerCase());
    if (filterAssignee !== 'All') {
      result = filterAssignee === 'Unassigned'
        ? result.filter(i => !i.assignee)
        : result.filter(i => i.assignee?.name === filterAssignee);
    }
    return result.sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'priority') return PRIORITY_LEVEL[b.priority] - PRIORITY_LEVEL[a.priority];
      return 0;
    });
  }, [rawIssues, filterSystem, filterPriority, filterAssignee, sortBy]);

  // CopilotKit readable context
  useCopilotReadable({
    description: "ACTIVE DIAGNOSTIC ISSUES (TICKETS): This is the primary list of all reported problems for this carriage. It includes fields like 'id' (e.g. ISS-1001), 'system', 'priority', and 'currentDescription'.",
    value: filteredIssues.map(i => ({
      id: i.id,
      system: i.system,
      priority: i.priority,
      status: i.status,
      currentDescription: editedDescriptions[i.id] || i.description
    })),
  });

  useCopilotReadable({
    description: "CURRENTLY FOCUSED ISSUE (PREDICTIVE EDITING TARGET): This is the issue the user is actively editing right now in the DocumentEditor. If the user asks to rewrite, fix grammar, or improve 'this issue', YOU MUST use the 'write_document' tool to replace its content.",
    value: selectedIssue ? {
      id: selectedIssue.id,
      currentTextEditing: editedDescriptions[selectedIssue.id] || selectedIssue.description
    } : "User is not actively editing any specific issue right now.",
  });

  useCopilotAction({
    name: "proposeIssueDescriptionFix",
    description: "Propose a grammar or context fix for a specific issue's description. Use this when the user asks you to rewrite a specific issue ID that is NOT the 'CURRENTLY FOCUSED ISSUE'.",
    available: "remote",
    parameters: [
      { name: "issueId", type: "string", description: "The exact string ID of the issue to fix (e.g. 'IS-HVC-01')", required: true },
      { name: "oldDescription", type: "string", description: "The current description text", required: true },
      { name: "newDescription", type: "string", description: "The proposed new description with corrections applied", required: true }
    ],
    handler: async (args) => {
      return "Proposing changes to the user. Awaiting their acceptance.";
    },
    render: ({ status, args, respond }) => (
      <ConfirmChanges
        args={args}
        respond={respond}
        status={status}
        onReject={() => { }}
        onConfirm={() => {
          if (args.issueId && args.newDescription) {
            setEditedDescriptions(prev => ({ ...prev, [args.issueId]: args.newDescription }));
          }
        }}
      />
    )
  }, []);

  const handleSelectIssue = useCallback((issue) => {
    setSelectedIssue(prev => prev?.id === issue.id ? null : issue);
  }, []);

  const handleCloseEditor = useCallback(() => {
    setSelectedIssue(null);
  }, []);

  if (!isOpen || !carriage) return null;

  const editorOpen = !!selectedIssue;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white w-full max-w-7xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200/80">

        {/* ── Header ── */}
        <div className="bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-3">
            <span className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-bold shadow-sm">
              {carriage.id}
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-800 leading-tight">
                {carriage.type} Carriage Diagnostics
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Train: <span className="font-semibold text-slate-600">{train?.name}</span>
                <span className="mx-1.5 text-slate-300">·</span>
                <span className="font-mono">{train?.id}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Body: 3-panel layout ── */}
        <div className="flex flex-1 overflow-hidden">

          {/* Panel 1: Carriage Blueprint — hidden when editor is open */}
          <div
            className={`bg-white relative overflow-hidden flex items-center justify-center border-r border-slate-100 transition-all duration-500 ${editorOpen ? 'w-0 opacity-0 pointer-events-none' : 'w-[45%] opacity-100'
              }`}
          >
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }}
            />

            {/* Live Schema badge */}
            <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm px-2.5 py-1.5 rounded-lg border border-slate-200 shadow-sm z-20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
              </span>
              <span className="text-slate-700 font-bold text-[10px] uppercase tracking-wider">Live Schema</span>
            </div>

            {/* Blueprint */}
            <div className={`relative bg-gradient-to-b from-slate-50 to-slate-200 rounded-2xl border-2 border-slate-300 shadow-xl flex flex-col justify-between z-10 transition-all duration-300 ${editorOpen ? 'w-[90%] aspect-[1.2/1]' : 'w-full max-w-2xl aspect-[2/1]'
              }`}>
              <div className="absolute top-[60%] left-0 right-0 h-2 bg-blue-600 opacity-80" />

              {/* Windows */}
              <div className={`flex justify-between px-6 gap-4 absolute inset-x-0 ${editorOpen ? 'pt-8' : 'pt-14 px-10'}`}>
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-10 flex-1 bg-slate-800 rounded-lg border-2 border-slate-400 shadow-inner relative overflow-hidden">
                    <div className="absolute top-0 right-2 w-8 h-full bg-white/10 skew-x-12" />
                  </div>
                ))}
                <div className="w-[60px]" />
                {[4, 5].map(i => (
                  <div key={i} className="h-10 flex-1 bg-slate-800 rounded-lg border-2 border-slate-400 shadow-inner relative overflow-hidden">
                    <div className="absolute top-0 right-2 w-8 h-full bg-white/10 skew-x-12" />
                  </div>
                ))}
              </div>

              {/* Right-side wheels */}
              <div className="absolute bottom-[-20px] right-[15%] flex gap-4 z-0">
                {[0, 1].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-[3px] border-slate-600 bg-slate-300 flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full border border-slate-400 bg-slate-200" />
                  </div>
                ))}
              </div>

              {/* System overlays */}
              {systems.map(system => {
                const status = getHealthStatus(system.health);
                const hasIssues = rawIssues.some(i => i.system === system.name);
                return (
                  <Fragment key={system.id}>
                    {renderSystemUI(system, hasIssues, status)}
                  </Fragment>
                );
              })}
            </div>

            {/* System health legend */}
            <div className="absolute bottom-4 left-4 right-4 flex gap-2 z-20">
              {systems.slice(0, editorOpen ? 2 : systems.length).map(sys => {
                const st = getHealthStatus(sys.health);
                const hasIssue = rawIssues.some(i => i.system === sys.name);
                return (
                  <div key={sys.id} className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-medium ${st.border} ${st.lightBg}`}>
                    <div className={`w-2 h-2 rounded-full ${st.bg}`} />
                    {!editorOpen && <span className={st.color}>{sys.name}</span>}
                    {hasIssue && <span className="text-red-500 font-bold">!</span>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Panel 2: Issues List */}
          <div className={`flex flex-col bg-slate-50 border-r border-slate-100 transition-all duration-500 ${editorOpen ? 'w-[38%]' : 'w-[55%]'
            }`}>

            {/* Issues header + filter toggle */}
            <div className="bg-white px-4 py-3 border-b border-slate-100 shrink-0">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-800 text-base">Reported Issues</h3>
                  <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs font-bold">
                    {filteredIssues.length}
                  </span>
                </div>
                <button
                  onClick={() => setShowFilters(f => !f)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-lg border transition-colors ${showFilters
                    ? 'bg-blue-50 text-blue-600 border-blue-200'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  {showFilters ? 'Hide filters' : 'Filters'}
                </button>
              </div>

              {showFilters && (
                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                  <FilterSelect label="System" value={filterSystem} onChange={setFilterSystem} options={SYSTEM_OPTIONS} />
                  <FilterSelect label="Priority" value={filterPriority} onChange={setFilterPriority} options={PRIORITY_OPTIONS} />
                  <FilterSelect label="Assignee" value={filterAssignee} onChange={setFilterAssignee} options={assigneeOptions} />
                  <FilterSelect label="Sort by" value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} />
                </div>
              )}

              {/* Hint */}
              {!editorOpen && (
                <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                  <Pencil className="w-3 h-3" />
                  Click a ticket to edit its description with AI
                </p>
              )}
            </div>

            {/* Issues list */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin scrollbar-thumb-slate-200">
              {filteredIssues.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3 py-12">
                  <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-slate-500">No active issues found.</p>
                </div>
              ) : (
                filteredIssues.map(issue => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    isSelected={selectedIssue?.id === issue.id}
                    onSelect={handleSelectIssue}
                    editedDescription={editedDescriptions[issue.id]}
                  />
                ))
              )}
            </div>
          </div>

          {/* Panel 3: Document Editor (slides in) */}
          {editorOpen && (
            <div className="flex-3 flex flex-col bg-white overflow-hidden">

              {/* Editor header */}
              <div className="px-5 py-3 border-b border-slate-100 bg-white shrink-0 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  {/* ── Back button – prominent ── */}
                  <button
                    onClick={handleCloseEditor}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-semibold text-sm rounded-lg transition-all shrink-0 border border-slate-200"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>

                  <div className="w-px h-5 bg-slate-200 shrink-0" />

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded shrink-0">
                        {selectedIssue.id}
                      </span>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border shrink-0 ${getPriorityStyle(selectedIssue.priority)}`}>
                        {selectedIssue.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {selectedIssue.system} · {selectedIssue.status}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 bg-gradient-to-r from-violet-50 to-blue-50 border border-violet-200 px-3 py-1.5 rounded-lg shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-violet-500 animate-pulse" />
                  <span className="text-xs font-semibold text-violet-700">AI Editing</span>
                </div>
              </div>

              {/* Fixed Editor body (Scrollable) */}
              <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-200">
                <DocumentEditor
                  key={selectedIssue.id}
                  initialValue={editedDescriptions[selectedIssue.id] || selectedIssue.description}
                  onChange={(val) => setEditedDescriptions(prev => ({ ...prev, [selectedIssue.id]: val }))}
                  className="relative min-h-full w-full bg-white"
                  agentId="predictive_state_updates"
                />
              </div>

              {/* Fixed Bottom AI Interaction Bar */}
              <div className="shrink-0">
                <InlineAiChat />
              </div>
            </div>
          )}

          {/* Empty state when no issue selected */}
          {!editorOpen && (
            <div className="hidden" />
          )}
        </div>
      </div>
    </div>
  );
}
