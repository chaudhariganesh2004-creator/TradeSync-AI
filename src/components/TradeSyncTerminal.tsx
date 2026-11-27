"use client";

import React from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { BottomTicker } from "@/components/layout/BottomTicker";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MacroCommandCenter } from "@/components/terminal/MacroCommandCenter";
import { SixPointOracleSheet } from "@/components/terminal/SixPointOracleSheet";
import { TradeSyncProvider, useTradeSync } from "@/context/TradeSyncContext";

const SyndicationExchange = dynamic(
  () =>
    import("@/components/terminal/SyndicationExchange").then(
      (mod) => mod.SyndicationExchange
    ),
  {
    loading: () => (
      <div className="space-y-4">
        <div className="h-64 w-full animate-pulse rounded-xl border border-slate-800 bg-[#0B1221]" />
        <div className="h-72 w-full animate-pulse rounded-xl border border-slate-800 bg-[#0B1221]" />
      </div>
    ),
  }
);

const ComplianceAuditLog = dynamic(
  () =>
    import("@/components/terminal/ComplianceAuditLog").then(
      (mod) => mod.ComplianceAuditLog
    ),
  {
    loading: () => (
      <div className="space-y-4">
        <div className="h-48 w-full animate-pulse rounded-xl border border-slate-800 bg-[#0B1221]" />
        <div className="h-72 w-full animate-pulse rounded-xl border border-slate-800 bg-[#0B1221]" />
      </div>
    ),
  }
);

function TerminalShell() {
  const { state } = useTradeSync();

  return (
    <div className="min-h-screen bg-[#020617] pb-12 text-slate-100">
      <Sidebar />

      <div className="flex min-h-screen flex-col lg:pl-68">
        <Header />

        <main className="flex-1 px-4 py-5 sm:px-6">
          {state.bannerMessage ? (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{state.bannerMessage}</span>
            </div>
          ) : null}

          <AnimatePresence mode="wait">
            {state.activeTab === "command" ? (
              <motion.div
                key="command"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <MacroCommandCenter />
              </motion.div>
            ) : null}

            {state.activeTab === "exchange" ? (
              <motion.div
                key="exchange"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <SyndicationExchange />
              </motion.div>
            ) : null}

            {state.activeTab === "compliance" ? (
              <motion.div
                key="compliance"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <ComplianceAuditLog />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </main>
      </div>

      <SixPointOracleSheet />
      <BottomTicker />
    </div>
  );
}

export function TradeSyncTerminal() {
  return (
    <MotionConfig reducedMotion="user">
      <TradeSyncProvider>
        <TerminalShell />
      </TradeSyncProvider>
    </MotionConfig>
  );
}
