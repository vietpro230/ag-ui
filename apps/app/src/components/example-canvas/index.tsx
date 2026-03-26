"use client";

import { useAgent } from "@copilotkit/react-core/v2";
import { RailInspectionCanvas } from "@/components/rail-inspection";

export function ExampleCanvas() {
  const { agent } = useAgent();

  return (
    <div className="h-full overflow-hidden bg-[--background]">
      <RailInspectionCanvas />
    </div>
  );
}
