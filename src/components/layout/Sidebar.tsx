"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowLeftRight,
  ArrowUpRight,
  Cpu,
  FileCheck2,
  Landmark,
  Pause,
  Play,
  ShieldCheck,
} from "lucide-react";
import { useTradeSync } from "@/context/TradeSyncContext";
import { cn } from "@/lib/utils";
import type { TerminalTab } from "@/types/tradesync";

const NAV_ITEMS: {
  id: TerminalTab;
  label: string;
  sublabel: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "command",
    label: "Macro Command",
    sublabel: "Lead Financier Desk",
    shortcut: "1",
    icon: Landmark,
  },
  {
    id: "exchange",
    label: "Syndication Exchange",
    sublabel: "Secondary Yield Book",
    shortcut: "2",
    icon: ArrowLeftRight,
  },
  {
    id: "compliance",
    label: "Compliance",
    sublabel: "IFSCA & FEMA Ledger",
    shortcut: "3",
    icon: FileCheck2,
  },
];

export function Sidebar() {
  const { state, actions, meta } = useTradeSync();

  const countByTab: Record<TerminalTab, number> = {
    command: meta.pendingOracleCount,
    exchange: meta.openExchangeOrdersCount,
    compliance: meta.auditCount,
  };

  return (
    <aside className="flex w-full flex-col justify-between border-b border-slate-800/90 bg-[#060B16] text-slate-100 lg:fixed lg:inset-y-0 lg:left-0 lg:w-68 lg:border-b-0 lg:border-r lg:border-slate-800/90 lg:pb-10">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-white">
                  TradeSync AI
                </span>
                <span className="rounded border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  ITFS
                </span>
              </div>
              <p className="font-mono text-[10px] text-slate-400">
                GIFT CITY IFSC TERMINAL
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="px-3 py-4">
          <p className="px-3 pb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Terminal Modules
          </p>
          <nav
            aria-label="Primary Terminal Navigation"
            className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = state.activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => actions.setActiveTab(item.id)}
                  className={cn(
                    "relative flex min-h-11 shrink-0 items-center justify-between rounded-lg px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 cursor-pointer",
                    isActive
                      ? "text-white"
                      : "text-slate-300 hover:bg-slate-900/80 hover:text-white"
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg border border-emerald-500/35 bg-[#0F182D]"
                    />
                  ) : null}

                  <span className="relative z-10 flex items-center gap-3">
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "h-4 w-4 transition-colors",
                        isActive ? "text-emerald-400" : "text-slate-400"
                      )}
                    />
                    <span>
                      <span className="block text-xs font-semibold tracking-tight">
                        {item.label}
                      </span>
                      <span className="hidden text-[10px] text-slate-400 lg:block">
                        {item.sublabel}
                      </span>
                    </span>
                  </span>

                  <span className="relative z-10 ml-2 flex items-center gap-1.5">
                    <kbd className="hidden rounded border border-slate-700 bg-slate-900 px-1 py-0.5 font-mono text-[9px] text-slate-400 lg:inline-block">
                      {item.shortcut}
                    </kbd>
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
                        isActive
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-800/90 text-slate-300"
                      )}
                    >
                      {countByTab[item.id]}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Terminal Diagnostics & Telemetry Toggle */}
      <div className="hidden space-y-3 border-t border-slate-800/80 p-4 lg:block">
        <div className="rounded-lg border border-slate-800 bg-[#0B1221] p-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-200">
              <Cpu className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              6-Point Risk Oracle
            </span>
            <span className="font-mono text-[10px] font-semibold text-emerald-400">
              6/6 ONLINE
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
            ICEGATE • AIS BoL • SWIFT gpi • LEI • GSTN • OFAC/FATF
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="flex min-h-10 items-center justify-between rounded-lg border border-slate-800 bg-[#0B1221] px-2.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80"
          >
            <span>Home</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          </Link>
          <Link
            href="/frontier"
            className="flex min-h-10 items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2 text-xs font-medium text-emerald-300 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/20 hover:text-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80"
          >
            <span>Frontier</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          aria-pressed={state.liveFeedEnabled}
          onClick={actions.toggleLiveFeed}
          className="flex min-h-10 w-full items-center justify-between rounded-lg border border-slate-800 bg-[#0B1221] px-3 py-2 text-xs text-slate-200 transition-colors hover:border-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Activity
              aria-hidden="true"
              className={cn(
                "h-3.5 w-3.5",
                state.liveFeedEnabled ? "text-emerald-400" : "text-slate-400"
              )}
            />
            <span className="font-mono text-[11px]">
              {state.liveFeedEnabled ? "Market Feed: LIVE" : "Market Feed: PAUSED"}
            </span>
          </span>
          {state.liveFeedEnabled ? (
            <Pause className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          )}
        </button>
      </div>
    </aside>
  );
}
