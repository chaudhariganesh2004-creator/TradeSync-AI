"use client";

import React from "react";
import { Building2, ShieldCheck, TrendingUp } from "lucide-react";
import { TerminalBadge } from "@/components/ui/primitives";
import { useTradeSync } from "@/context/TradeSyncContext";
import type { TerminalTab } from "@/types/tradesync";

const TAB_TITLES: Record<TerminalTab, { title: string; scope: string }> = {
  command: {
    title: "GIFT City Macro Command Center",
    scope: "IFSC OBU Clearing • Cross-Border Export Receivables",
  },
  exchange: {
    title: "Institutional Secondary Market",
    scope: "90-Day Trade Note Order Book • NRI / FPI Syndication Desk",
  },
  compliance: {
    title: "Regulatory & Compliance Audit Log",
    scope: "Immutable Proof-of-Trade Ledger • FEMA & IFSCA Telemetry",
  },
};

export function Header() {
  const { state } = useTradeSync();
  const meta = TAB_TITLES[state.activeTab];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#020617]/95 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">
            {meta.title}
          </h1>
          <p className="truncate font-mono text-[11px] text-slate-400">
            {meta.scope}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Live FX Strip */}
          <div
            aria-label="Live Foreign Exchange Rates"
            className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#0B1221] px-3 py-1.5 font-mono text-xs tabular-nums"
          >
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span className="text-slate-400">USD/INR</span>
              <span className="font-semibold text-white">
                {state.usdInr.toFixed(4)}
              </span>
              <span
                className={
                  state.usdInrDelta >= 0
                    ? "text-[10px] text-emerald-400"
                    : "text-[10px] text-rose-400"
                }
              >
                {state.usdInrDelta >= 0 ? "+" : ""}
                {state.usdInrDelta.toFixed(3)}
              </span>
            </div>

            <span className="h-3.5 w-px bg-slate-800" aria-hidden="true" />

            <div className="hidden items-center gap-1.5 sm:flex">
              <span className="text-slate-400">EUR/USD</span>
              <span className="font-semibold text-white">
                {state.eurUsd.toFixed(4)}
              </span>
              <span
                className={
                  state.eurUsdDelta >= 0
                    ? "text-[10px] text-emerald-400"
                    : "text-[10px] text-rose-400"
                }
              >
                {state.eurUsdDelta >= 0 ? "+" : ""}
                {state.eurUsdDelta.toFixed(4)}
              </span>
            </div>
          </div>

          <TerminalBadge tone="emerald" className="py-1.5 px-2.5">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>IFSCA Sandbox: Compliant</span>
          </TerminalBadge>

          <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-[#0B1221] px-3 py-1.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/15 font-mono text-xs font-bold text-emerald-300">
              SC
            </div>
            <div className="hidden text-left md:block">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Building2 className="h-3 w-3 text-slate-400" aria-hidden="true" />
                <span>Standard Chartered IBU - GIFT City</span>
              </div>
              <p className="font-mono text-[10px] text-slate-400">
                Lead Financier Desk • IFSCA/IBU/2026-09
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
