"use client";

import {
  ArrowsLeftRight,
  CheckCircle,
  WarningCircle,
} from "@phosphor-icons/react";

import { statusText } from "@/lib/format";
import type { ScanStatus } from "@/lib/types";

const STYLES: Record<
  ScanStatus,
  { className: string; Icon: typeof CheckCircle }
> = {
  verified: {
    className: "border-verified-line bg-verified-soft text-verified",
    Icon: CheckCircle,
  },
  expert_check: {
    className: "border-expert-line bg-expert-soft text-expert",
    Icon: WarningCircle,
  },
  disagreement: {
    className: "border-clay-line bg-clay-soft text-clay-ink",
    Icon: ArrowsLeftRight,
  },
};

export function StatusBadge({
  status,
  label,
  size = "sm",
}: {
  status: ScanStatus;
  label?: string;
  size?: "sm" | "md";
}) {
  const meta = STYLES[status] ?? STYLES.expert_check;
  const Icon = meta.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${meta.className} ${
        size === "md" ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-[11px]"
      }`}
    >
      <Icon size={size === "md" ? 16 : 13} weight="fill" />
      {label ?? statusText(status)}
    </span>
  );
}
