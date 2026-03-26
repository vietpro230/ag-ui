"use client";

import { z } from "zod";
import { useTheme } from "@/hooks/use-theme";
import {
  useFrontendTool,
  useDefaultRenderTool,
  useHumanInTheLoop,
} from "@copilotkit/react-core/v2";
import { ToolReasoning } from "@/components/tool-rendering";
import { DiffViewer, DiffToken } from "@/components/generative-ui/diff-viewer";

// ─── Zod schema for a single diff token ──────────────────────────────────────
const DiffTokenSchema = z.object({
  type:  z.enum(["original", "added", "removed"]).describe(
    "Token type: 'original' = unchanged, 'added' = new/corrected text, 'removed' = deleted text"
  ),
  value: z.string().describe("The text content of this token"),
});

export const useGenerativeUIExamples = () => {
  const { theme, setTheme } = useTheme();

  // ── 1. Default tool rendering (shows tool calls in chat) ─────────────────
  const ignoredTools = ["generate_form", "log_a2ui_event"];
  useDefaultRenderTool({
    render: ({ name, status, parameters }) => {
      if (ignoredTools.includes(name)) return <></>;
      return <ToolReasoning name={name} status={status} args={parameters} />;
    },
  });

  // ── 2. Theme toggle frontend tool ─────────────────────────────────────────
  useFrontendTool(
    {
      name: "toggleTheme",
      description: "Toggles the app between dark and light mode.",
      parameters: z.object({}),
      handler: async () => {
        setTheme(theme === "dark" ? "light" : "dark");
      },
    },
    [theme, setTheme],
  );

  // ── 3. Diff Mode — HITL for report formatting ─────────────────────────────
  // The AI calls this tool with a list of diff tokens (original/added/removed).
  // A diff UI is rendered in the chat; the user clicks Accept or Reject.
  // The decision is returned to the agent so it can proceed accordingly.
  useHumanInTheLoop({
    name: "formatReportDiff",
    description:
      "Formats a raw report text by showing a diff comparison in Diff Mode. " +
      "Call this when the user asks to format or correct a report text. " +
      "Generate diffTokens as an array of {type, value} objects where: " +
      "  - type='original': unchanged text " +
      "  - type='removed': text to delete (shown red strikethrough) " +
      "  - type='added': corrected/new text (shown green bold) " +
      "Wait for the user to Accept (saves new text) or Reject (keeps original).",
    parameters: z.object({
      diffTokens: z.array(DiffTokenSchema).describe(
        "Array of diff tokens representing the before/after comparison. " +
        "Pair each 'removed' token with the corresponding 'added' correction."
      ),
      description: z.string().optional().describe(
        "Brief explanation of what was changed, shown above the diff. Max 20 words."
      ),
    }),
    render: ({ status, respond, args }) => {
      return (
        <DiffViewer
          diffTokens={args.diffTokens as DiffToken[]}
          description={args.description}
          status={status}
          respond={respond}
        />
      );
    },
  });
};
