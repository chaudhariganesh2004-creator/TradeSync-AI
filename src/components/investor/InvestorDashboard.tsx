"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Coins,
  Globe2,
  Lock,
  Percent,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  ProgressBar,
} from "@/components/ui/primitives";
import { cn, formatCompactUSD, formatUSD } from "@/lib/utils";
import type { InvestorHolding, SyndicatedNote } from "@/types/tradesync";

interface InvestorDashboardProps {
  notes: SyndicatedNote[];
  holdings: InvestorHolding[];
  totalInvestedUsd: number;
  currentYieldPct: number;
  nextPayoutDays: number;
  activeSection: string;
  onBuyFraction: (noteId: string, amountUsd: number) => void;
}

export function InvestorDashboard({
  notes,
  holdings,
  totalInvestedUsd,
  currentYieldPct,
  nextPayoutDays,
  activeSection,
  onBuyFraction,
}: InvestorDashboardProps) {
  const [selectedNote, setSelectedNote] = useState<SyndicatedNote | null>(null);
  const [allocationUsd, setAllocationUsd] = useState<number>(20000);
  const [recentSuccess, setRecentSuccess] = useState<string | null>(null);

  const openBuyModal = (note: SyndicatedNote) => {
    setSelectedNote(note);
    const defaultAmt = Math.min(20000, note.remainingAllocationUsd);
    setAllocationUsd(Math.max(5000, Math.floor(defaultAmt / 5000) * 5000 || note.remainingAllocationUsd));
  };

  const handleConfirmAllocation = () => {
    if (!selectedNote || allocationUsd <= 0) return;
    onBuyFraction(selectedNote.id, allocationUsd);
    setRecentSuccess(
      `Allocated ${formatUSD(allocationUsd)} into ${selectedNote.title}. Settlement queued via GIFT City Clearing.`
    );
    setSelectedNote(null);
    setTimeout(() => setRecentSuccess(null), 5000);
  };

  const showMarketplace = activeSection === "yield" || activeSection === "orderbook";
  const showHoldings = activeSection === "yield" || activeSection === "holdings";

  return (
    <div className="space-y-6">
      {/* Wealth-Management KPI Strip */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="border-slate-200/90 bg-gradient-to-br from-[#0B162C] to-[#13254B] text-white">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-300">
                  Total Capital Invested
                </p>
                <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-white tabular-nums">
                  {formatCompactUSD(totalInvestedUsd)}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
                <Wallet className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
              <span className="font-mono text-emerald-300">
                {formatUSD(totalInvestedUsd)} Active Principal
              </span>
              <span className="text-slate-300">{holdings.length} ITFS Notes</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Current Yield
                </p>
                <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-emerald-600 tabular-nums">
                  {currentYieldPct.toFixed(1)}%{" "}
                  <span className="text-base font-semibold text-slate-500">
                    Annualized
                  </span>
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Percent className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                <ArrowUpRight className="h-3.5 w-3.5" />
                +710 bps vs US T-Bills
              </span>
              <span className="text-slate-400">USD-denominated</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Next Payout
                </p>
                <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-[#0B162C] tabular-nums">
                  {nextPayoutDays} Days
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0B162C]">
                <CalendarClock className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
              <span className="font-medium text-slate-700">
                30 Nov 2026 • $412,130
              </span>
              <span className="text-slate-400">Auto-sweep to IBU</span>
            </div>
          </CardContent>
        </Card>
      </section>

      {recentSuccess && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 shadow-xs">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{recentSuccess}</span>
        </div>
      )}

      {/* Marketplace / Order Book */}
      {showMarketplace && (
        <Card>
          <CardHeader className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold tracking-tight text-[#0B162C]">
                  Fractionalized ITFS Invoice Order Book
                </h2>
                <Badge variant="success">
                  <ShieldCheck className="h-3 w-3" />
                  Oracle-Attested 80% Risk Tranches
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Subscribe to institutional-grade, short-duration export receivables co-underwritten (20% skin-in-the-game) by GIFT City IBUs
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Globe2 className="h-4 w-4 text-emerald-600" />
              <span>GIFT City Clearing • Zero FX Haircut</span>
            </div>
          </CardHeader>

          <CardContent className="divide-y divide-slate-100 p-0">
            {notes.map((note) => {
              const filledUsd = note.totalTrancheUsd - note.remainingAllocationUsd;
              const filledPct = (filledUsd / note.totalTrancheUsd) * 100;
              const soldOut = note.remainingAllocationUsd <= 0;

              return (
                <div
                  key={note.id}
                  className="flex flex-col gap-4 p-5 transition-colors hover:bg-slate-50/80 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold tracking-tight text-[#0B162C]">
                        {note.title}
                      </span>
                      <Badge variant="navy" className="font-mono">
                        {note.yieldPct.toFixed(1)}% Yield
                      </Badge>
                      <Badge variant="success">
                        Score {note.riskScore}/100
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>Originator: {note.originatorBank}</span>
                      <span>•</span>
                      <span>Maturity: {note.maturityDate}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-600">
                        <Lock className="h-3 w-3 text-emerald-600" />
                        {note.proofHash}
                      </span>
                    </div>

                    <div className="max-w-lg pt-1">
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="font-medium text-slate-600">
                          Tranche Subscription ({filledPct.toFixed(0)}% Filled)
                        </span>
                        <span className="font-mono font-semibold text-[#0B162C] tabular-nums">
                          {formatUSD(note.remainingAllocationUsd)} Allocation Remaining
                        </span>
                      </div>
                      <ProgressBar
                        value={filledUsd}
                        max={note.totalTrancheUsd}
                        barClassName={soldOut ? "bg-slate-400" : "bg-emerald-500"}
                      />
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <div className="hidden text-right sm:block">
                      <p className="text-[11px] uppercase tracking-wider text-slate-400">
                        Tranche Size
                      </p>
                      <p className="font-mono text-sm font-semibold text-[#0B162C] tabular-nums">
                        {formatUSD(note.totalTrancheUsd)}
                      </p>
                    </div>
                    <Button
                      variant={soldOut ? "secondary" : "primary"}
                      size="md"
                      disabled={soldOut}
                      onClick={() => openBuyModal(note)}
                    >
                      <Coins className="h-4 w-4 text-emerald-400" />
                      {soldOut ? "Fully Subscribed" : "Buy Fraction"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Active Holdings Table */}
      {showHoldings && (
        <Card>
          <CardHeader className="border-b border-slate-100 pb-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-[#0B162C]">
                  Active Yield Holdings
                </h2>
                <p className="text-xs text-slate-500">
                  Settled fractionalized notes custodied under IFSCA ITFS registry
                </p>
              </div>
              <Badge variant="outline" className="font-mono">
                {holdings.length} Positions
              </Badge>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-5 pr-3">Note Series</th>
                  <th className="px-3 py-3">Oracle Proof</th>
                  <th className="px-3 py-3 text-right">Allocated Principal</th>
                  <th className="px-3 py-3">Coupon (APR)</th>
                  <th className="px-3 py-3">Maturity</th>
                  <th className="py-3 pl-3 pr-5 text-right">Est. Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {holdings.map((h) => {
                  const estInterest =
                    h.allocatedUsd * (h.yieldPct / 100) * (h.tenorDays / 365);
                  return (
                    <tr key={h.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="font-medium text-[#0B162C]">
                          {h.title}
                        </div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {h.id} • Acquired {h.acquiredAt}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs text-emerald-700">
                        {h.proofHash}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono font-semibold text-[#0B162C] tabular-nums">
                        {formatUSD(h.allocatedUsd)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs font-semibold text-emerald-700">
                        {h.yieldPct.toFixed(1)}%
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">
                        {h.maturityDate} ({h.tenorDays}D)
                      </td>
                      <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                        {formatUSD(h.allocatedUsd + estInterest)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Buy Fraction Allocation Modal */}
      {selectedNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0B162C]/60 backdrop-blur-xs"
            onClick={() => setSelectedNote(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Allocate Capital to Fractionalized Note"
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between bg-[#0B162C] px-6 py-4 text-white">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                  ITFS Fractional Allocation
                </p>
                <h3 className="mt-1 text-base font-semibold tracking-tight">
                  {selectedNote.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNote(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Selected Allocation
                  </p>
                  <p className="font-mono text-2xl font-bold text-[#0B162C] tabular-nums">
                    {formatUSD(allocationUsd)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Available Cap
                  </p>
                  <p className="font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                    {formatUSD(selectedNote.remainingAllocationUsd)}
                  </p>
                </div>
              </div>

              {/* Capital Allocation Slider */}
              <div className="space-y-3">
                <input
                  type="range"
                  min={Math.min(5000, selectedNote.remainingAllocationUsd)}
                  max={selectedNote.remainingAllocationUsd}
                  step={Math.min(5000, selectedNote.remainingAllocationUsd)}
                  value={allocationUsd}
                  onChange={(e) => setAllocationUsd(Number(e.target.value))}
                  className="institutional-slider w-full bg-slate-200"
                />
                <div className="flex flex-wrap gap-2">
                  {[10000, 20000, 30000, selectedNote.remainingAllocationUsd]
                    .filter((v, i, arr) => v <= selectedNote.remainingAllocationUsd && arr.indexOf(v) === i)
                    .map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAllocationUsd(preset)}
                        className={cn(
                          "rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors cursor-pointer",
                          allocationUsd === preset
                            ? "border-[#0B162C] bg-[#0B162C] text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        {preset === selectedNote.remainingAllocationUsd
                          ? `Max (${formatCompactUSD(preset)})`
                          : formatCompactUSD(preset)}
                      </button>
                    ))}
                </div>
              </div>

              {/* Maturity Projection */}
              <div className="space-y-2 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Annualized Note Yield</span>
                  <span className="font-mono font-semibold text-emerald-700">
                    {selectedNote.yieldPct.toFixed(1)}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">
                    Projected Net Return ({selectedNote.tenorDays} Days)
                  </span>
                  <span className="font-mono font-semibold text-emerald-700">
                    +
                    {formatUSD(
                      allocationUsd *
                        (selectedNote.yieldPct / 100) *
                        (selectedNote.tenorDays / 365)
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-emerald-200/70 pt-2">
                  <span className="font-semibold text-[#0B162C]">
                    Maturity Settlement ({selectedNote.maturityDate})
                  </span>
                  <span className="font-mono font-bold text-[#0B162C]">
                    {formatUSD(
                      allocationUsd +
                        allocationUsd *
                          (selectedNote.yieldPct / 100) *
                          (selectedNote.tenorDays / 365)
                    )}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <Button
                  variant="outline"
                  onClick={() => setSelectedNote(null)}
                >
                  Cancel
                </Button>
                <Button variant="emerald" onClick={handleConfirmAllocation}>
                  <TrendingUp className="h-4 w-4" />
                  Confirm {formatCompactUSD(allocationUsd)} Allocation
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
