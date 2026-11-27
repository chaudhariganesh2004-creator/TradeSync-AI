"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeftRight,
  Bot,
  Calculator,
  CheckCircle2,
  Lock,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Panel,
  PanelBody,
  PanelHeader,
  TerminalBadge,
  TerminalButton,
} from "@/components/ui/primitives";
import { useTradeSync } from "@/context/TradeSyncContext";
import { cn, formatUSD } from "@/lib/utils";
import type { SecondaryMarketOrder } from "@/types/tradesync";

const MaturityPayoutChart = dynamic(
  () => import("@/components/terminal/charts/MaturityPayoutChart"),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading payout chart"
        className="h-[190px] w-full animate-pulse rounded-lg bg-[#060B16] p-3"
      >
        <div className="h-full w-full rounded border border-slate-800/70 bg-slate-900/40" />
      </div>
    ),
  }
);

export function SyndicationExchange() {
  const { state, actions } = useTradeSync();
  const [principalUsd, setPrincipalUsd] = useState<number>(50000);
  const [selectedYieldPct, setSelectedYieldPct] = useState<number>(12.0);
  const [tenorDays, setTenorDays] = useState<number>(90);
  const [lastOrderToast, setLastOrderToast] = useState<string | null>(null);

  const accruedYieldUsd = useMemo(() => {
    return principalUsd * (selectedYieldPct / 100) * (tenorDays / 365);
  }, [principalUsd, selectedYieldPct, tenorDays]);

  const maturityPayoutUsd = principalUsd + accruedYieldUsd;

  const payoutChartData = useMemo(
    () => [
      {
        stage: "Day 0 Principal",
        amount: Math.round(principalUsd),
        color: "#38BDF8",
      },
      {
        stage: `Day ${tenorDays} Yield`,
        amount: Math.round(accruedYieldUsd),
        color: "#22C55E",
      },
      {
        stage: "Maturity Payout",
        amount: Math.round(maturityPayoutUsd),
        color: "#10B981",
      },
    ],
    [principalUsd, accruedYieldUsd, maturityPayoutUsd, tenorDays]
  );

  const handleLiftAsk = (order: SecondaryMarketOrder, amount: number) => {
    const alloc = Math.min(amount, order.availableUsd);
    if (alloc <= 0) return;
    actions.executeSecondarySubscription(order.id, alloc);
    setLastOrderToast(
      `Executed ${formatUSD(alloc)} lift on ${order.noteCode} @ ${order.askYieldPct.toFixed(2)}% Ask Yield.`
    );
    setTimeout(() => setLastOrderToast(null), 4500);
  };

  return (
    <div className="space-y-5">
      {lastOrderToast ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 font-mono text-xs text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>{lastOrderToast}</span>
        </div>
      ) : null}

      {/* Bid / Ask Spread Order Book for 90-Day Trade Notes */}
      <Panel>
        <PanelHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-white sm:text-base">
                90-Day Trade Notes — Secondary Bid / Ask Order Book
              </h2>
              <TerminalBadge tone="emerald">
                <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                T+0 GIFT Clearing
              </TerminalBadge>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Fractionalized 80% export risk tranches available for NRI funds, VCCs, and offshore family offices
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            Withholding Tax: <strong className="text-emerald-400">0% IFSC Exempt</strong>
          </span>
        </PanelHeader>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-[#060B16]/80 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 pl-5 pr-3">Note / Series</th>
                <th className="px-3 py-3">Rating &amp; Proof</th>
                <th className="px-3 py-3 text-right">Bid (Px / Yld)</th>
                <th className="px-3 py-3 text-right">Ask (Px / Yld)</th>
                <th className="px-3 py-3 text-right">Spread</th>
                <th className="px-3 py-3 text-right">Available Float</th>
                <th className="py-3 pl-3 pr-5 text-right">Execution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {state.secondaryOrders.map((order) => {
                const spreadBps = Math.round(
                  (order.askYieldPct - order.bidYieldPct) * 100
                );
                const exhausted = order.availableUsd <= 0;

                return (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-slate-900/75"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-white">
                          {order.noteCode}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="font-medium text-slate-200">
                          {order.title}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                        {order.originatorIbu} • {order.sector} • {order.tenorDays}D
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5">
                      <TerminalBadge tone="cyan">{order.rating}</TerminalBadge>
                      <div className="mt-1 flex items-center gap-1 font-mono text-[10px] text-slate-400">
                        <Lock className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        <span>{order.sha256Short}</span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono tabular-nums">
                      <div className="font-semibold text-sky-300">
                        {order.bidPricePct.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {order.bidYieldPct.toFixed(2)}%
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono tabular-nums">
                      <div className="font-semibold text-emerald-400">
                        {order.askPricePct.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-emerald-300">
                        {order.askYieldPct.toFixed(2)}%
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono text-slate-300 tabular-nums">
                      {spreadBps} bps
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono tabular-nums">
                      <div className="font-semibold text-white">
                        {formatUSD(order.availableUsd)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        of {formatUSD(order.totalSizeUsd)}
                      </div>
                    </td>

                    <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <TerminalButton
                          tone="outline"
                          size="sm"
                          disabled={exhausted}
                          onClick={() => handleLiftAsk(order, 25000)}
                        >
                          Buy $25k
                        </TerminalButton>
                        <TerminalButton
                          tone="emerald"
                          size="sm"
                          disabled={exhausted}
                          onClick={() => handleLiftAsk(order, 50000)}
                        >
                          {exhausted ? "Filled" : "Lift $50k Ask"}
                        </TerminalButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Bottom Grid: Yield Calculator Widget + Auto-Invest Strategy */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Panel className="xl:col-span-7">
          <PanelHeader className="flex flex-row items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight text-white">
                <Calculator className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                90-Day Trade Note Yield Calculator
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Simulate principal deployment, annualized discount yield, and net IFSC settlement payout
              </p>
            </div>
            <TerminalBadge tone="emerald" className="tabular-nums">
              {selectedYieldPct.toFixed(1)}% APR
            </TerminalBadge>
          </PanelHeader>

          <PanelBody className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="calc-principal"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                >
                  Allocation (USD)
                </label>
                <input
                  id="calc-principal"
                  type="number"
                  min={10000}
                  max={1000000}
                  step={5000}
                  value={principalUsd}
                  onChange={(e) =>
                    setPrincipalUsd(Math.max(1000, Number(e.target.value) || 0))
                  }
                  className="h-10 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 font-mono text-sm font-semibold text-white focus:border-emerald-500 focus:outline-none tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-yield"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                >
                  Selected Note Yield
                </label>
                <select
                  id="calc-yield"
                  value={selectedYieldPct}
                  onChange={(e) => setSelectedYieldPct(Number(e.target.value))}
                  className="h-10 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 font-mono text-sm font-semibold text-emerald-400 focus:border-emerald-500 focus:outline-none cursor-pointer"
                >
                  <option value={12.0}>12.0% — Series C Surat Textiles</option>
                  <option value={11.5}>11.5% — Series B Pharma APIs</option>
                  <option value={11.6}>11.6% — Series A UK Apparel</option>
                  <option value={11.2}>11.2% — Series D EV Drivetrain</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="calc-tenor"
                  className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                >
                  Maturity Tenor
                </label>
                <select
                  id="calc-tenor"
                  value={tenorDays}
                  onChange={(e) => setTenorDays(Number(e.target.value))}
                  className="h-10 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 font-mono text-sm font-semibold text-white focus:border-emerald-500 focus:outline-none cursor-pointer"
                >
                  <option value={60}>60 Days</option>
                  <option value={90}>90 Days</option>
                  <option value={120}>120 Days</option>
                </select>
              </div>
            </div>

            <input
              type="range"
              min={10000}
              max={250000}
              step={5000}
              value={Math.min(250000, principalUsd)}
              onChange={(e) => setPrincipalUsd(Number(e.target.value))}
              aria-label="Allocation amount slider"
              className="terminal-slider w-full"
            />

            <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-[#060B16] p-3.5 font-mono">
              <div>
                <p className="text-[10px] uppercase text-slate-400">
                  Day 0 Principal
                </p>
                <p className="mt-1 text-base font-bold text-white tabular-nums">
                  {formatUSD(principalUsd)}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-slate-400">
                  {tenorDays}D Net Yield
                </p>
                <p className="mt-1 text-base font-bold text-emerald-400 tabular-nums">
                  +{formatUSD(accruedYieldUsd, 2)}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-slate-400">
                  Maturity Payout
                </p>
                <p className="mt-1 text-base font-bold text-emerald-300 tabular-nums">
                  {formatUSD(maturityPayoutUsd, 2)}
                </p>
              </div>
            </div>

            <MaturityPayoutChart data={payoutChartData} />
          </PanelBody>
        </Panel>

        <Panel className="xl:col-span-5">
          <PanelHeader className="flex flex-row items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight text-white">
                <Bot className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Auto-Invest Strategy Mandates
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Programmatic sweeping into 6-point Oracle-verified secondary notes
              </p>
            </div>
            <TerminalBadge tone="neutral">
              <TrendingUp className="h-3 w-3 text-emerald-400" aria-hidden="true" />
              Rule Engine
            </TerminalBadge>
          </PanelHeader>

          <PanelBody className="space-y-3.5">
            {state.autoInvestRules.map((rule) => (
              <div
                key={rule.id}
                className={cn(
                  "rounded-xl border p-4 transition-colors",
                  rule.enabled
                    ? "border-emerald-500/40 bg-emerald-500/8"
                    : "border-slate-800 bg-[#060B16]"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">
                        {rule.label}
                      </span>
                      <TerminalBadge
                        tone={rule.enabled ? "emerald" : "neutral"}
                        className="text-[10px]"
                      >
                        {rule.enabled ? "ACTIVE" : "STANDBY"}
                      </TerminalBadge>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {rule.mandate}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={rule.enabled}
                    aria-label={rule.label}
                    onClick={() => actions.toggleAutoInvestRule(rule.id)}
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 cursor-pointer",
                      rule.enabled
                        ? "border-emerald-400 bg-emerald-500"
                        : "border-slate-700 bg-slate-800"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-slate-950 transition-transform",
                        rule.enabled ? "translate-x-5" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 font-mono text-[10px] text-slate-400">
                  <span>Floor: {rule.targetYieldFloor.toFixed(1)}%</span>
                  <span>Cap: {formatUSD(rule.maxAllocationUsd)}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {rule.matchedCount} Auto-Fills YTD
                  </span>
                </div>
              </div>
            ))}

            <div className="rounded-xl border border-slate-800 bg-[#060B16] p-3.5 font-mono text-[11px] text-slate-300">
              <div className="flex items-center justify-between">
                <span>Custody Account</span>
                <span className="text-emerald-400">GIFT-AIF-CAT3-902</span>
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                All auto-allocations require 6/6 Oracle verification &amp; minimum 95/100 Proof-of-Trade score.
              </p>
            </div>
          </PanelBody>
        </Panel>
      </div>
    </div>
  );
}
