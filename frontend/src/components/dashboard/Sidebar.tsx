"use client";

import Link from "next/link";
import {
  ArrowsLeftRight,
  BookOpenText,
  ChartLineUp,
  Cpu,
  GearSix,
  Leaf,
  Scan,
} from "@phosphor-icons/react";

import type { HealthResponse } from "@/lib/types";

export type TabKey = "scan" | "compare" | "catalog" | "analytics" | "settings";

export const NAV_ITEMS: {
  key: TabKey;
  label: string;
  shortLabel: string;
  Icon: typeof Scan;
}[] = [
  { key: "scan", label: "Live Scan", shortLabel: "Scan", Icon: Scan },
  {
    key: "compare",
    label: "Bandingkan Model",
    shortLabel: "Banding",
    Icon: ArrowsLeftRight,
  },
  {
    key: "catalog",
    label: "Katalog 102 Hama",
    shortLabel: "Katalog",
    Icon: BookOpenText,
  },
  {
    key: "analytics",
    label: "Analitik",
    shortLabel: "Analitik",
    Icon: ChartLineUp,
  },
  {
    key: "settings",
    label: "Pengaturan",
    shortLabel: "Atur",
    Icon: GearSix,
  },
];

function backendState(health: HealthResponse | null): {
  label: string;
  dot: string;
} {
  if (!health) {
    return { label: "Backend offline", dot: "bg-clay" };
  }
  const allLoaded = health.models.every((model) => model.loaded);
  return allLoaded
    ? { label: "Backend online", dot: "bg-brand" }
    : { label: "Model belum lengkap", dot: "bg-harvest" };
}

export function Sidebar({
  activeTab,
  onChange,
  health,
}: {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
  health: HealthResponse | null;
}) {
  const state = backendState(health);

  return (
    <aside className="hidden w-16 shrink-0 flex-col items-center border-r border-line bg-surface py-4 lg:flex">
      <Link
        href="/"
        aria-label="Kembali ke halaman utama"
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-accent"
      >
        <Leaf size={18} weight="fill" />
      </Link>

      <nav className="mt-8 flex flex-1 flex-col items-center gap-2">
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.key;
          const Icon = item.Icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onChange(item.key)}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`group relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                active
                  ? "bg-brand text-white"
                  : "text-muted hover:bg-soft hover:text-brand"
              }`}
            >
              <Icon size={20} weight={active ? "fill" : "regular"} />
              <span className="pointer-events-none absolute left-full z-50 ml-2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] font-medium text-paper opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <div
        title={state.label}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-paper text-muted"
      >
        <Cpu size={18} />
        <span
          className={`absolute right-1.5 top-1.5 h-2 w-2 rounded-full ring-2 ring-paper ${state.dot}`}
        />
        <span className="sr-only">{state.label}</span>
      </div>
    </aside>
  );
}

export function MobileTopBar({
  activeTab,
  health,
}: {
  activeTab: TabKey;
  health: HealthResponse | null;
}) {
  const state = backendState(health);
  const current = NAV_ITEMS.find((item) => item.key === activeTab);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4 lg:hidden">
      <Link href="/" className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-accent">
          <Leaf size={16} weight="fill" />
        </span>
        <span className="text-sm font-semibold tracking-tight">
          {current?.label ?? "AgroVision"}
        </span>
      </Link>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] text-muted">
        <span className={`h-1.5 w-1.5 rounded-full ${state.dot}`} />
        {state.label}
      </span>
    </header>
  );
}

export function MobileNav({
  activeTab,
  onChange,
}: {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
}) {
  return (
    <nav className="flex shrink-0 items-stretch justify-around border-t border-line bg-surface px-1 py-1.5 lg:hidden">
      {NAV_ITEMS.map((item) => {
        const active = activeTab === item.key;
        const Icon = item.Icon;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            aria-current={active ? "page" : undefined}
            aria-label={item.label}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-medium transition-colors ${
              active ? "bg-brand text-white" : "text-muted"
            }`}
          >
            <Icon size={19} weight={active ? "fill" : "regular"} />
            {item.shortLabel}
          </button>
        );
      })}
    </nav>
  );
}
