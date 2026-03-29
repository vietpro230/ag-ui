"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Rnd } from "react-rnd";
import {
  useAgent,
  UseAgentUpdate,
  useHumanInTheLoop,
  useConfigureSuggestions,
} from "@copilotkit/react-core/v2";
import { useCopilotAction } from "@copilotkit/react-core";
import { ConfirmChanges } from "./ConfirmChanges";
import { fromMarkdown, diffPartialText } from "../utils/editor-utils";

const extensions = [StarterKit];

interface AgentState {
  document: string;
}

interface DocumentEditorProps {
  initialValue?: string;
  onChange?: (value: string) => void;
  className?: string;
  agentId?: string;
}

export const DocumentEditor = ({
  initialValue = "",
  onChange,
  className = "relative min-h-[400px] w-full",
  agentId = "predictive_state_updates"
}: DocumentEditorProps) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const lastValueRef = useRef(initialValue);
  const isLoadingRef = useRef(false);
  const [pendingDiffData, setPendingDiffData] = useState<{ old: string; new: string } | null>(null);
  const isPendingDiffRef = useRef(false);

  const editor = useEditor({
    extensions,
    content: fromMarkdown(initialValue),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "p-4 focus:outline-none min-h-[inherit] [&_em]:bg-emerald-100 [&_em]:text-emerald-800 [&_em]:not-italic [&_em]:rounded-sm [&_em]:px-0.5 [&_s]:bg-rose-100 [&_s]:text-rose-800 [&_s]:line-through [&_s]:rounded-sm [&_s]:px-0.5"
      },
    },
    onUpdate: ({ editor }) => {
      if (isLoadingRef.current || isPendingDiffRef.current) return; // Prevent saving mangled HTML diffs to state
      const currentText = editor.getText();
      if (currentText !== lastValueRef.current) {
        lastValueRef.current = currentText;
        onChange?.(currentText);
      }
    }
  });

  const [placeholderVisible, setPlaceholderVisible] = useState(false);
  const [currentDocument, setCurrentDocument] = useState(initialValue);

  // Unified maintenance and reporting suggestions
  useConfigureSuggestions({
    suggestions: [
      {
        title: "Fix grammar & tone",
        message: "Fix the grammar, spelling, and tone of the current description.",
      },
      {
        title: "Professional rewrite",
        message: "Rewrite the current description to be more professional and technically detailed.",
      },
      {
        title: "Help me expand",
        message: "Expand on the current issue description with more specific technical details.",
      },
      {
        title: "Fix all issues",
        message: "Briefly summarize and propose fixes for all reported issues in this carriage.",
      },
      {
        title: "Write final report",
        message: "Write a comprehensive maintenance report based on all identified issues.",
      },
    ],
    available: (agentId === "predictive_state_updates" ? "always" : "disabled") as any,
  });

  const { agent } = useAgent({
    agentId: agentId,
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });

  const agentState = agent.state as AgentState | undefined;
  const setAgentState = useCallback((s: AgentState) => agent.setState(s), [agent]);
  const isLoading = agent.isRunning;
  isLoadingRef.current = isLoading;

  // Track when a run transitions from running to not running
  const wasRunning = useRef(false);

  useEffect(() => {
    if (editor && !isInitialized && initialValue) {
      if (editor.getText() !== initialValue) {
        editor.commands.setContent(fromMarkdown(initialValue));
        lastValueRef.current = initialValue;
      }
      setIsInitialized(true);
    }
  }, [editor, isInitialized, initialValue]);

  useEffect(() => {
    if (isLoading) {
      setCurrentDocument(editor?.getText() || "");
    }
    editor?.setEditable(!isLoading);
  }, [isLoading, editor]);

  useEffect(() => {
    if (wasRunning.current && !isLoading) {
      // Run just finished - Keep the diff in the editor, and wait for manual confirmation
      if (currentDocument !== agentState?.document) {
        const newDocument = agentState?.document || "";
        const diff = diffPartialText(currentDocument, newDocument, true);
        const markdown = fromMarkdown(diff);
        editor?.commands.setContent(markdown);
        setPendingDiffData({ old: currentDocument, new: newDocument });
        isPendingDiffRef.current = true;
      }
    }
    wasRunning.current = isLoading;
  }, [isLoading, agentState?.document, currentDocument, editor]);

  useEffect(() => {
    if (isLoading) {
      if (currentDocument.trim().length > 0) {
        const newDocument = agentState?.document || "";
        const diff = diffPartialText(currentDocument, newDocument);
        const markdown = fromMarkdown(diff);
        editor?.commands.setContent(markdown);
      } else {
        const markdown = fromMarkdown(agentState?.document || "");
        editor?.commands.setContent(markdown);
      }
    }
  }, [agentState?.document, isLoading, currentDocument, editor]);

  const text = editor?.getText() || "";

  useEffect(() => {
    const isTextEmpty = text.length === 0;
    setPlaceholderVisible(isTextEmpty);

    if (!isLoading && text !== agentState?.document) {
      setCurrentDocument(text);
      setAgentState({
        document: text,
      });
      // REMOVED redundant onChange call here
    }
  }, [text, isLoading, setAgentState, agentState?.document]);

  // confirm_changes tool handler (legacy support)
  useHumanInTheLoop(
    {
      agentId: agentId,
      name: "confirm_changes",
      render: ({ args, respond, status }) => (
        <ConfirmChanges
          args={args}
          respond={respond}
          status={status}
          onReject={() => {
            editor?.commands.setContent(fromMarkdown(currentDocument));
            setAgentState({ document: currentDocument });
          }}
          onConfirm={() => {
            const finalDoc = agentState?.document || "";
            editor?.commands.setContent(fromMarkdown(finalDoc));
            setCurrentDocument(finalDoc);
            setAgentState({ document: finalDoc });
          }}
        />
      ),
    },
    [agentState?.document, currentDocument, editor, setAgentState, agentId],
  );

  // write_document tool handler
  useCopilotAction(
    {
      name: "write_document",
      description: `Present the proposed changes to the user for review`,
      available: "remote",
      parameters: [
        {
          name: "document",
          type: "string",
          description: "The full updated document in markdown format",
          required: true,
        }
      ],
      handler: async () => {
        return "Changes drafted. User is reviewing in the editor.";
      },
      render: ({ status }: { status: string }) => {
        if (status === "executing") {
          return (
            <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-xl font-medium border border-emerald-100 shadow-sm animate-pulse">
              <svg className="w-5 h-5 animate-spin text-emerald-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Drafting changes in editor...
            </div>
          );
        }
        return (
          <div className="flex items-center gap-2 p-3 bg-slate-50 text-slate-600 text-sm rounded-xl font-medium border border-slate-200 shadow-sm">
            <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            Review the drafted changes in the editor.
          </div>
        );
      },
    },
    [agentId]
  );

  const handleConfirmDiff = () => {
    if (!pendingDiffData) return;
    const finalDoc = pendingDiffData.new;
    // Apply final clean text to editor immediately
    editor?.commands.setContent(fromMarkdown(finalDoc));
    lastValueRef.current = editor?.getText() || "";
    setCurrentDocument(finalDoc);
    setAgentState({ document: finalDoc });
    onChange?.(lastValueRef.current);

    setPendingDiffData(null);
    isPendingDiffRef.current = false;
  };

  const handleRejectDiff = () => {
    if (!pendingDiffData) return;
    const finalDoc = pendingDiffData.old;
    // Revert to original text
    editor?.commands.setContent(fromMarkdown(finalDoc));
    lastValueRef.current = editor?.getText() || "";
    setCurrentDocument(finalDoc);
    setAgentState({ document: finalDoc });
    onChange?.(lastValueRef.current);

    setPendingDiffData(null);
    isPendingDiffRef.current = false;
  };

  return (
    <div className={className}>
      {placeholderVisible && (
        <div className="absolute top-4 left-4 pointer-events-none text-gray-400">
          Type code or text here...
        </div>
      )}
      <EditorContent editor={editor} />

      {pendingDiffData && (
        <Rnd
          default={{
            x: 450, // Top-right for Panel 3
            y: 20,
            width: 220,
            height: 'auto',
          }}
          enableResizing={false}
          bounds="parent"
          className="z-50"
        >
          <ConfirmChanges
            args={{}}
            respond={() => { }}
            status="executing"
            onConfirm={handleConfirmDiff}
            onReject={handleRejectDiff}
          />
        </Rnd>
      )}
    </div>
  );
};
