"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Leaf, List, X } from "@phosphor-icons/react";

const links = [
  { label: "Fitur", href: "#fitur" },
  { label: "102 Katalog", href: "/dashboard?tab=catalog" },
];

export function LandingNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 md:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-accent">
            <Leaf size={18} weight="fill" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">
            AgroVision
          </span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-line bg-surface p-1 shadow-[0_1px_0_rgba(13,13,12,0.03)] lg:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-full px-4 py-1.5 text-sm text-muted transition-colors hover:bg-soft hover:text-brand"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-medium text-white transition-all hover:-translate-y-px hover:bg-brand-strong active:translate-y-0"
          >
            Coba Demo
            <ArrowUpRight size={14} weight="bold" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink lg:hidden"
          >
            {open ? <X size={18} /> : <List size={18} />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-line bg-paper px-5 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm text-ink transition-colors hover:bg-soft"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-xl bg-brand px-3 py-2.5 text-center text-sm font-medium text-white"
            >
              Coba Demo
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
