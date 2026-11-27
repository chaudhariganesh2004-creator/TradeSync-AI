"use client";

import React, { useState } from "react";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ORACLE_LIVE_NODES, ROLE_PROFILES } from "@/data/mockData";
import type { NotificationItem, UserRole } from "@/types/tradesync";

interface HeaderProps {
  activeRole: UserRole;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
}

const ROLE_HEADER_META: Record<
  UserRole,
  { title: string; subtitle: string }
> = {
  lead_financier: {
    title: "IBU Clearing & Syndication Desk",
    subtitle: "GIFT City International Banking Unit • DeepTech Invoice Underwriting",
  },
  global_investor: {
    title: "Global Investor Yield Desk",
    subtitle: "Fractionalized ITFS Short-Duration Trade Credit Marketplace",
  },
  msme_exporter: {
    title: "MSME Exporter Liquidity Portal",
    subtitle: "Instant Non-Recourse Export Invoice Verification & Disbursement",
  },
};

export function Header({
  activeRole,
  notifications,
  onMarkAllRead,
}: HeaderProps) {
  const [showOraclePopover, setShowOraclePopover] = useState(false);
  const [showNotifPopover, setShowNotifPopover] = useState(false);

  const profile = ROLE_PROFILES[activeRole];
  const headerMeta = ROLE_HEADER_META[activeRole];
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Title & Subtitle */}
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="truncate text-lg font-semibold tracking-tight text-[#0B162C] sm:text-xl">
              {headerMeta.title}
            </h1>
          </div>
          <p className="truncate text-xs text-slate-500">
            {headerMeta.subtitle}
          </p>
        </div>

        {/* Right Controls: Live Oracle Badge, Notification Bell, Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Live System Status Badge */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowOraclePopover((prev) => !prev);
                setShowNotifPopover(false);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1.5 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100/80 cursor-pointer"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="hidden sm:inline">
                Live System Status: All Data Oracles Operational
              </span>
              <span className="sm:hidden">Oracles Operational</span>
              <ChevronDown className="h-3.5 w-3.5 text-emerald-700" />
            </button>

            {showOraclePopover && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10 z-50">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Radio className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-[#0B162C]">
                      Oracle Node Telemetry
                    </span>
                  </div>
                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                    4/4 ONLINE
                  </span>
                </div>
                <div className="space-y-2.5">
                  {ORACLE_LIVE_NODES.map((node) => (
                    <div
                      key={node.id}
                      className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2"
                    >
                      <div>
                        <p className="text-xs font-medium text-[#0B162C]">
                          {node.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {node.protocol}
                        </p>
                      </div>
                      <div className="text-right font-mono text-[11px]">
                        <p className="font-semibold text-emerald-600">
                          {node.latency}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {node.uptime}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => {
                setShowNotifPopover((prev) => !prev);
                setShowOraclePopover(false);
              }}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0B162C] cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 font-mono text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifPopover && (
              <div className="absolute right-0 mt-2 w-88 rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 z-50">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <span className="text-xs font-semibold text-[#0B162C]">
                    ITFS & Oracle Event Feed
                  </span>
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                </div>
                <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={cn(
                        "px-4 py-3 transition-colors",
                        !notif.read ? "bg-emerald-50/40" : "bg-white"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[#0B162C]">
                          {notif.title}
                        </p>
                        {!notif.read && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {notif.description}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-slate-400">
                        {notif.timestamp}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Pill */}
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-1.5 pr-3">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold tracking-tight",
                profile.avatarBg
              )}
            >
              {profile.initials}
            </div>
            <div className="hidden text-left md:block">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[#0B162C]">
                  {profile.userName}
                </span>
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <p className="text-[11px] text-slate-500">
                {profile.organization} • {profile.jurisdiction}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
