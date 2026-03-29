"use client";

import { ReactNode } from "react";
import { CopilotKit } from "@copilotkit/react-core/v2";
import { ThemeProvider } from "@/hooks/use-theme";
import { URLParamsProvider } from "@/contexts/url-params-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit"
    >
      <ThemeProvider>
        <URLParamsProvider>
          {children}
        </URLParamsProvider>
      </ThemeProvider>
    </CopilotKit>
  );
}
