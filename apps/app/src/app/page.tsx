"use client";

import React from "react";
import { Rajdhani, Sora } from "next/font/google";
import { RailDashboardApp } from "@/features/rail-dashboard/RailDashboardApp";

// ── FONTS ───────────────────────────────────────────────────────────────────
const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// ── HOME PAGE ───────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div
      style={{
        "--font-display": rajdhani.style.fontFamily,
        "--font-sans": sora.style.fontFamily,
      } as React.CSSProperties}
      className="min-h-screen relative"
    >
      <RailDashboardApp />
    </div>
  );
}
