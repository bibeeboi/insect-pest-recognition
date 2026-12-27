import { Suspense } from "react";
import type { Metadata } from "next";

import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Dashboard | AgroVision AI",
  description:
    "Live Scan, perbandingan model, katalog 102 hama, dan analitik AgroVision AI.",
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[100dvh] items-center justify-center bg-paper text-sm text-muted">
          Memuat dashboard...
        </div>
      }
    >
      <DashboardShell />
    </Suspense>
  );
}
