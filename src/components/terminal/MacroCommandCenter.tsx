"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  Activity,
  ArrowDownUp,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Filter,
  Flame,
  Gauge,
  Layers,
  Search,
  ShieldCheck,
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
import { LIQUIDITY_90D_SERIES, LIQUIDITY_HEATMAP_CELLS } from "@/data/mockData";
import { cn, formatUSD } from "@/lib/utils";
import type { AssetStatus } from "@/types/tradesync";

const OriginationDemandChart = dynamic(
  () => import("@/components/terminal/charts/OriginationDemandChart"),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-label="Loading liquidity curve"
        className="h-[290px] w-full animate-pulse rounded-lg bg-[#060B16] p-4"
      >
        <div className="h-full w-full rounded border border-slate-800/70 bg-slate-900/40" />
      </div>
    ),
  }
);

const STATUS_BADGE_TONE: Record<
  AssetStatus,
  { tone: "amber" | "cyan" | "emerald"; label: string }
> = {
  "Pending Oracle": { tone: "amber", label: "Pending Oracle" },
  "Oracle Verified": { tone: "cyan", label: "Oracle Verified" },
  "Funded & Syndicated": { tone: "emerald", label: "Funded • 80% Syndicated" },
};

type SortField = "faceValueUsd" | "discountYieldPct" | "tenorDays" | "oracleRiskScore";

export function MacroCommandCenter() {
  const { state, actions } = useTradeSync();
  const [chartMode, setChartMode] = useState<"lines" | "heatmap">("lines");
  const [timeframe, setTimeframe] = useState<"30D" | "60D" | "90D">("90D");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const visibleSeries = useMemo(() => {
    if (timeframe === "30D") return LIQUIDITY_90D_SERIES.slice(-5);
    if (timeframe === "60D") return LIQUIDITY_90D_SERIES.slice(-9);
    return LIQUIDITY_90D_SERIES;
  }, [timeframe]);

  const latestPoint = visibleSeries[visibleSeries.length - 1];

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = state.assets.filter((item) => {
      const matchesStatus =
        statusFilter === "ALL" ? true : item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.assetId.toLowerCase().includes(q) ||
        item.globalBuyer.toLowerCase().includes(q) ||
        item.buyerLei.toLowerCase().includes(q) ||
        item.exporter.toLowerCase().includes(q) ||
        item.sector.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    if (!sortField) return list;

    return [...list].sort((a, b) => {
      const valA = a[sortField] ?? -1;
      const valB = b[sortField] ?? -1;
      return sortDir === "desc" ? valB - valA : valA - valB;
    });
  }, [state.assets, searchQuery, statusFilter, sortField, sortDir]);

  const sectors = useMemo(
    () => Array.from(new Set(LIQUIDITY_HEATMAP_CELLS.map((c) => c.sector))),
    []
  );
  const corridors = useMemo(
    () => Array.from(new Set(LIQUIDITY_HEATMAP_CELLS.map((c) => c.corridor))),
    []
  );

  const kpiCards = [
    {
      label: "Total USD Volume Processed",
      value: `$${state.totalVolumeM.toFixed(1)}M`,
      delta: "+18.4% QoQ",
      meta: "Cumulative ITFS Origination",
      icon: TrendingUp,
    },
    {
      label: "Capital Velocity",
      value: `Avg ${state.capitalVelocityDays.toFixed(1)} Days`,
      delta: "to Recycle",
      meta: "vs 62D traditional L/C cycle",
      icon: Gauge,
    },
    {
      label: "Yield Arbitrage Spread",
      value: `Avg ${state.arbitrageSpreadPct.toFixed(1)}%`,
      delta: "+420 bps",
      meta: "SOFR + Risk-Adjusted Alpha",
      icon: Activity,
    },
    {
      label: "Active Syndication Fill Rate",
      value: `${state.fillRatePct.toFixed(0)}%`,
      delta: "80/20 Risk Offload",
      meta: "T+0 NRI / FPI Book Clearing",
      icon: Layers,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Top KPI Row */}
      <section aria-label="Key Macro Metrics" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Panel
              key={kpi.label}
              className="transition-colors duration-150 hover:border-slate-700"
            >
              <PanelBody className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-400">
                      {kpi.label}
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-white tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-emerald-400">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-400">
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    {kpi.delta}
                  </span>
                  <span className="truncate text-slate-400">{kpi.meta}</span>
                </div>
              </PanelBody>
            </Panel>
          );
        })}
      </section>

      {/* Main Chart: Origination vs Secondary Market Demand / Liquidity Heatmap */}
      <Panel>
        <PanelHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-white sm:text-base">
                {chartMode === "lines"
                  ? "Invoice Origination vs. Secondary Market Demand (90D)"
                  : "Corridor & Sector Liquidity Heatmap"}
              </h2>
              <TerminalBadge tone="emerald">
                <Flame className="h-3 w-3" aria-hidden="true" />
                Live Spread Telemetry
              </TerminalBadge>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              {chartMode === "lines"
                ? "Comparing GIFT City IBU invoice origination against global NRI/FPI secondary demand ($M)"
                : "Syndication fill velocity and secondary bid depth across verified export corridors"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Chart visualization mode"
              className="inline-flex rounded-lg border border-slate-800 bg-[#060B16] p-0.5"
            >
              <button
                type="button"
                aria-pressed={chartMode === "lines"}
                onClick={() => setChartMode("lines")}
                className={cn(
                  "min-h-8 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer",
                  chartMode === "lines"
                    ? "bg-slate-800 text-emerald-300"
                    : "text-slate-400 hover:text-white"
                )}
              >
                90D Velocity Curve
              </button>
              <button
                type="button"
                aria-pressed={chartMode === "heatmap"}
                onClick={() => setChartMode("heatmap")}
                className={cn(
                  "min-h-8 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer",
                  chartMode === "heatmap"
                    ? "bg-slate-800 text-emerald-300"
                    : "text-slate-400 hover:text-white"
                )}
              >
                Liquidity Heatmap
              </button>
            </div>

            {chartMode === "lines" ? (
              <div
                role="group"
                aria-label="Chart timeframe"
                className="inline-flex rounded-lg border border-slate-800 bg-[#060B16] p-0.5"
              >
                {(["30D", "60D", "90D"] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    aria-pressed={timeframe === tf}
                    onClick={() => setTimeframe(tf)}
                    className={cn(
                      "min-h-8 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer",
                      timeframe === tf
                        ? "bg-emerald-500 text-slate-950"
                        : "text-slate-400 hover:text-white"
                    )}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </PanelHeader>

        <PanelBody className="space-y-4">
          {chartMode === "lines" ? (
            <>
              <div className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-800/80 bg-[#060B16] px-4 py-2 font-mono text-xs">
                <span className="text-slate-400">
                  Latest ({latestPoint.date}):
                </span>
                <span className="text-sky-300">
                  Origination: <strong>${latestPoint.originationM.toFixed(1)}M</strong>
                </span>
                <span className="text-emerald-400">
                  Secondary Demand:{" "}
                  <strong>${latestPoint.secondaryDemandM.toFixed(1)}M</strong>
                </span>
                <span className="text-slate-300">
                  Avg Spread: <strong>{latestPoint.avgSpreadBps} bps</strong>
                </span>
              </div>
              <OriginationDemandChart data={visibleSeries} />
            </>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[540px]">
                <div className="mb-2 grid grid-cols-4 gap-2.5 text-center font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <div className="text-left">Export Sector</div>
                  {corridors.map((c) => (
                    <div key={c}>{c}</div>
                  ))}
                </div>
                <div className="space-y-2.5">
                  {sectors.map((sector) => (
                    <div
                      key={sector}
                      className="grid grid-cols-4 items-center gap-2.5"
                    >
                      <div className="text-xs font-medium text-slate-200">
                        {sector}
                      </div>
                      {corridors.map((corridor) => {
                        const cell = LIQUIDITY_HEATMAP_CELLS.find(
                          (x) =>
                            x.sector === sector && x.corridor === corridor
                        );
                        if (!cell) return <div key={corridor} />;
                        const high = cell.fillPct >= 94;
                        const mid = cell.fillPct >= 89 && cell.fillPct < 94;
                        return (
                          <div
                            key={corridor}
                            className={cn(
                              "flex items-center justify-between rounded-lg border px-3 py-2.5 font-mono transition-colors",
                              high
                                ? "border-emerald-500/40 bg-emerald-500/18 text-emerald-200"
                                : mid
                                ? "border-emerald-500/25 bg-emerald-500/10 text-slate-100"
                                : "border-slate-700/80 bg-slate-900/70 text-slate-200"
                            )}
                          >
                            <span className="text-xs font-bold tabular-nums">
                              {cell.fillPct}% Fill
                            </span>
                            <span className="text-[11px] text-slate-300 tabular-nums">
                              ${cell.volumeM}M
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </PanelBody>
      </Panel>

      {/* Live Order Book Table */}
      <Panel>
        <PanelHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-white sm:text-base">
                Live ITFS Order Book — Fractionalized Export Invoices
              </h2>
              <TerminalBadge tone="neutral" className="tabular-nums">
                {filteredAssets.length} Assets
              </TerminalBadge>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              LEI-verified cross-border receivables queued for 6-point Risk Oracle attestation and 80% secondary syndication
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                aria-label="Search Asset ID, LEI, or buyer"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Asset ID, LEI, buyer..."
                className="h-9 w-56 rounded-lg border border-slate-700/90 bg-[#060B16] pl-8 pr-3 font-mono text-xs text-slate-100 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="relative flex items-center">
              <Filter
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter assets by status"
                className="h-9 rounded-lg border border-slate-700/90 bg-[#060B16] pl-8 pr-7 font-mono text-xs text-slate-100 focus:border-emerald-500 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Statuses</option>
                <option value="Pending Oracle">Pending Oracle</option>
                <option value="Oracle Verified">Oracle Verified</option>
                <option value="Funded & Syndicated">Funded &amp; Syndicated</option>
              </select>
            </div>
          </div>
        </PanelHeader>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-[#060B16]/80 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 pl-5 pr-3">Asset ID</th>
                <th className="px-3 py-3">Global Buyer (LEI Verified)</th>
                <th className="px-3 py-3">Exporter</th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("faceValueUsd")}
                    className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    Face Value
                    <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("discountYieldPct")}
                    className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    Discount Yield
                    <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("tenorDays")}
                    className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    Tenor (Days)
                    <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("oracleRiskScore")}
                    className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    Oracle Risk Score
                    <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 pl-3 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {filteredAssets.map((asset) => {
                const badge = STATUS_BADGE_TONE[asset.status];
                return (
                  <tr
                    key={asset.assetId}
                    className="group transition-colors duration-150 hover:bg-slate-900/75"
                  >
                    <td className="whitespace-nowrap py-3.5 pl-5 pr-3">
                      <div className="font-mono font-semibold text-white">
                        {asset.assetId}
                      </div>
                      <TerminalBadge tone={badge.tone} className="mt-1 text-[10px]">
                        {badge.label}
                      </TerminalBadge>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-medium text-slate-100">
                        {asset.globalBuyer}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                        <span className="text-emerald-400">LEI</span>
                        <span>{asset.buyerLei}</span>
                        <span>• {asset.buyerCountry}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-medium text-slate-200">
                        {asset.exporter}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                        {asset.sector} • {asset.rating}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono text-sm font-semibold text-white tabular-nums">
                      {formatUSD(asset.faceValueUsd)}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono font-semibold text-emerald-400 tabular-nums">
                      {asset.discountYieldPct.toFixed(2)}%
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono text-slate-200 tabular-nums">
                      {asset.tenorDays}D
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5">
                      {asset.oracleRiskScore !== null ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/12 px-2 py-1 font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {asset.oracleRiskScore}/100
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[11px] text-slate-300">
                          Awaiting 6-Pt Ping
                        </span>
                      )}
                    </td>

                    <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right">
                      {asset.status === "Funded & Syndicated" ? (
                        <TerminalButton
                          tone="outline"
                          size="sm"
                          onClick={() => actions.openOracleAssessment(asset.assetId)}
                        >
                          <Eye className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          View Oracle Assessment
                        </TerminalButton>
                      ) : (
                        <TerminalButton
                          tone="emerald"
                          size="sm"
                          onClick={() => actions.openOracleAssessment(asset.assetId)}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          View Oracle Assessment
                        </TerminalButton>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredAssets.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center font-mono text-xs text-slate-400"
                  >
                    No ITFS order-book assets match your search.{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setStatusFilter("ALL");
                      }}
                      className="text-emerald-400 underline hover:text-emerald-300 cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
