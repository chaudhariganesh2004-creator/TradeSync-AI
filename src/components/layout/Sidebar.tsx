"use client";

import React from "react";
import {
  Activity,
  BarChart3,
  Building2,
  FileSpreadsheet,
  FileUp,
  Globe2,
  Landmark,
  Layers,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/tradesync";

interface SidebarProps {
  activeRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  activeSection: string;
  onSelectSection: (section: string) => void;
  pendingCount: number;
  marketplaceCount: number;
}

const ROLE_NAV_ITEMS: Record<
  UserRole,
  { id: string; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[]
> = {
  lead_financier: [
    { id: "overview", label: "Clearing Command", icon: Landmark },
    { id: "analytics", label: "Oracle Telemetry", icon: BarChart3 },
    { id: "queue", label: "Pending Syndication", icon: Layers },
  ],
  global_investor: [
    { id: "yield", label: "Yield Portfolio", icon: TrendingUp },
    { id: "orderbook", label: "ITFS Order Book", icon: Globe2 },
    { id: "holdings", label: "Settled Holdings", icon: Wallet },
  ],
  msme_exporter: [
    { id: "upload", label: "Upload & Discount", icon: FileUp },
    { id: "tracker", label: "Disbursement Tracker", icon: FileSpreadsheet },
  ],
};

const ROLE_SWITCHER_OPTIONS: {
  role: UserRole;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    role: "lead_financier",
    label: "Lead Financier",
    sublabel: "IBU Bank (GIFT City)",
    icon: Landmark,
  },
  {
    role: "global_investor",
    label: "Global Investor",
    sublabel: "NRI / Family Office",
    icon: Globe2,
  },
  {
    role: "msme_exporter",
    label: "MSME Exporter",
    sublabel: "Surat / Indian SME",
    icon: Building2,
  },
];

export function Sidebar({
  activeRole,
  onSelectRole,
  activeSection,
  onSelectSection,
  pendingCount,
  marketplaceCount,
}: SidebarProps) {
  const navItems = ROLE_NAV_ITEMS[activeRole];

  return (
    <aside className="flex w-full flex-col justify-between border-b border-slate-800 bg-[#0B162C] text-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-72 lg:border-b-0 lg:border-r lg:border-slate-800/90">
      {/* Top Brand + Nav */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-950/50">
              <ShieldCheck className="h-5 w-5 text-[#0B162C]" strokeWidth={2.3} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold tracking-tight text-white">
                  TradeSync AI
                </span>
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-500/30">
                  ITFS
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400">
                Proof-of-Trade Risk Oracle
              </p>
            </div>
          </div>
        </div>

        {/* Sandbox & Infrastructure Strip */}
        <div className="mx-4 mt-4 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-slate-300">IFSCA FinTech Sandbox</span>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
              <Activity className="h-3 w-3" />
              v2.4
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            80/20 Automated Risk Syndication Engine
          </p>
        </div>

        {/* Role Contextual Navigation */}
        <div className="px-3 pt-5 pb-3">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Workspace Modules
          </p>
          <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const dynamicCount =
                item.id === "queue"
                  ? pendingCount
                  : item.id === "orderbook"
                  ? marketplaceCount
                  : undefined;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={cn(
                    "group flex shrink-0 items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 cursor-pointer",
                    isActive
                      ? "bg-white/10 text-white shadow-xs ring-1 ring-white/15"
                      : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={cn(
                        "h-4 w-4 transition-colors",
                        isActive
                          ? "text-emerald-400"
                          : "text-slate-400 group-hover:text-slate-200"
                      )}
                    />
                    <span>{item.label}</span>
                  </span>
                  {dynamicCount !== undefined && (
                    <span
                      className={cn(
                        "ml-2 rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums",
                        isActive
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-white/10 text-slate-300"
                      )}
                    >
                      {dynamicCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom User-Role Toggle */}
      <div className="border-t border-white/10 bg-[#081122] p-4">
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Active Persona View
          </span>
          <span className="text-[10px] font-medium text-emerald-400">
            Live Sync
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 lg:grid-cols-1">
          {ROLE_SWITCHER_OPTIONS.map((option) => {
            const Icon = option.icon;
            const selected = activeRole === option.role;
            return (
              <button
                key={option.role}
                type="button"
                onClick={() => onSelectRole(option.role)}
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-3 py-2 text-left transition-all duration-150 cursor-pointer",
                  selected
                    ? "border-emerald-500/50 bg-emerald-500/15 text-white shadow-sm"
                    : "border-white/5 bg-white/[0.03] text-slate-300 hover:border-white/15 hover:bg-white/[0.07]"
                )}
              >
                <div
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                    selected
                      ? "bg-emerald-500 text-[#0B162C]"
                      : "bg-white/10 text-slate-300"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold tracking-tight">
                    {option.label}
                  </div>
                  <div className="hidden truncate text-[11px] text-slate-400 lg:block">
                    {option.sublabel}
                  </div>
                </div>
                {selected && (
                  <span className="hidden h-2 w-2 rounded-full bg-emerald-400 lg:block" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
