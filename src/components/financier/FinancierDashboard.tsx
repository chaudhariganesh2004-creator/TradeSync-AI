"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Cpu,
  DollarSign,
  Eye,
  Filter,
  Layers,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge, Button, Card, CardContent, CardHeader } from "@/components/ui/primitives";
import { cn, formatUSD } from "@/lib/utils";
import type { InvoiceRecord, InvoiceStatus, TelemetryChartPoint } from "@/types/tradesync";

interface FinancierDashboardProps {
  invoices: InvoiceRecord[];
  chartData: TelemetryChartPoint[];
  totalCapitalDeployedM: number;
  fillRatePct: number;
  avgVelocityDays: number;
  oracleFeesUsd: number;
  activeSection: string;
  onRunVerification: (invoice: InvoiceRecord) => void;
}

const STATUS_BADGE_MAP: Record<
  InvoiceStatus,
  { variant: "warning" | "success" | "navy" | "default"; label: string }
> = {
  "Pending Oracle": { variant: "warning", label: "Pending Oracle" },
  "Oracle Verified": { variant: "success", label: "Oracle Verified" },
  "Funded & Syndicated": { variant: "navy", label: "Funded & Syndicated (80/20)" },
  "Under Compliance Review": { variant: "default", label: "Compliance Review" },
};

export function FinancierDashboard({
  invoices,
  chartData,
  totalCapitalDeployedM,
  fillRatePct,
  avgVelocityDays,
  oracleFeesUsd,
  activeSection,
  onRunVerification,
}: FinancierDashboardProps) {
  const [mounted, setMounted] = useState(false);
  const [timeframe, setTimeframe] = useState<"30D" | "60D" | "90D">("90D");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  useEffect(() => {
    setMounted(true);
  }, []);

  const visibleChartData = useMemo(() => {
    if (timeframe === "30D") return chartData.slice(-5);
    if (timeframe === "60D") return chartData.slice(-9);
    return chartData;
  }, [chartData, timeframe]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesStatus =
        statusFilter === "ALL" ? true : inv.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        inv.exporter.toLowerCase().includes(q) ||
        inv.foreignBuyer.toLowerCase().includes(q) ||
        inv.buyerCountry.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [invoices, searchQuery, statusFilter]);

  const kpis = [
    {
      label: "Total Capital Deployed",
      value: `$${totalCapitalDeployedM.toFixed(1)}M`,
      delta: "+14.2% MoM",
      subtext: "Across 182 ITFS cleared bills",
      icon: DollarSign,
      accent: "bg-[#0B162C] text-white",
    },
    {
      label: "Active Syndications",
      value: `${fillRatePct.toFixed(1)}% Fill Rate`,
      delta: "80% Risk Offloaded",
      subtext: "Avg 4.2 hrs to full tranche close",
      icon: Layers,
      accent: "bg-emerald-600 text-white",
    },
    {
      label: "Average Capital Velocity",
      value: `${avgVelocityDays} Days`,
      delta: "-3.5 Days vs Q3",
      subtext: "T+0 Oracle to IBU disbursement",
      icon: Clock,
      accent: "bg-slate-800 text-white",
    },
    {
      label: "Oracle API Fees Paid",
      value: formatUSD(oracleFeesUsd),
      delta: "$45 / Proof-of-Trade",
      subtext: "ICEGATE + GSTN + BoL + ERP",
      icon: Cpu,
      accent: "bg-slate-100 text-[#0B162C]",
    },
  ];

  const showAnalytics = activeSection === "overview" || activeSection === "analytics";
  const showQueue = activeSection === "overview" || activeSection === "queue";

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card
              key={kpi.label}
              className="group relative overflow-hidden hover:border-slate-300 hover:shadow-md"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-[#0B162C] tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105",
                      kpi.accent
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    {kpi.delta}
                  </span>
                  <span className="truncate text-slate-400">{kpi.subtext}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Dual-Axis Telemetry Chart */}
      {showAnalytics && (
        <Card>
          <CardHeader className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold tracking-tight text-[#0B162C]">
                  Oracle Verification Telemetry: Volume Verified vs. Fraud Blocked
                </h2>
                <Badge variant="success" className="hidden sm:inline-flex">
                  <ShieldCheck className="h-3 w-3" />
                  99.4% Precision
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Cross-border export bills reconciled via ICEGATE, GSTN, and AIS Container Feeds (USD Millions)
              </p>
            </div>
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1">
              {(["30D", "60D", "90D"] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs font-semibold transition-all cursor-pointer",
                    timeframe === tf
                      ? "bg-[#0B162C] text-white shadow-xs"
                      : "text-slate-600 hover:text-[#0B162C]"
                  )}
                >
                  {tf}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="h-[300px] w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={visibleChartData}
                    margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E2E8F0"
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: "#64748B", fontSize: 11 }}
                      axisLine={{ stroke: "#CBD5E1" }}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      tickFormatter={(val) => `$${val}M`}
                      tick={{ fill: "#475569", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tickFormatter={(val) => `$${val}M`}
                      tick={{ fill: "#059669", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0B162C",
                        borderColor: "#1E293B",
                        borderRadius: "10px",
                        color: "#FFFFFF",
                        fontSize: "12px",
                        boxShadow: "0 10px 25px -5px rgba(11, 22, 44, 0.35)",
                      }}
                      labelStyle={{ color: "#94A3B8", marginBottom: "4px" }}
                      formatter={(value: number, name: string) => {
                        if (name === "Invoice Volume Verified") {
                          return [`$${value.toFixed(1)}M`, name];
                        }
                        return [`$${value.toFixed(2)}M`, name];
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="volumeVerifiedM"
                      name="Invoice Volume Verified"
                      fill="#0B162C"
                      radius={[5, 5, 0, 0]}
                      barSize={26}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="fraudBlockedM"
                      name="Fraud Blocked"
                      stroke="#10B981"
                      strokeWidth={2.75}
                      dot={{ r: 4, fill: "#10B981", stroke: "#FFFFFF", strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: "#059669" }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center rounded-lg bg-slate-50 text-xs text-slate-400">
                  Initializing Oracle Telemetry Visualization...
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending Clearing & Syndication Data Table */}
      {showQueue && (
        <Card>
          <CardHeader className="flex flex-col gap-4 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold tracking-tight text-[#0B162C]">
                  Pending Clearing &amp; Syndication
                </h2>
                <Badge variant="outline" className="font-mono">
                  {filteredInvoices.length} Bills
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Execute Proof-of-Trade verification against live government &amp; logistics nodes prior to 80/20 syndication
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID, exporter, buyer..."
                  className="h-9 w-56 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-[#0B162C] placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="relative flex items-center">
                <Filter className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-white pl-8 pr-7 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Pending Oracle">Pending Oracle</option>
                  <option value="Oracle Verified">Oracle Verified</option>
                  <option value="Funded & Syndicated">Funded &amp; Syndicated</option>
                  <option value="Under Compliance Review">Compliance Review</option>
                </select>
              </div>
            </div>
          </CardHeader>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-5 pr-3">Invoice ID</th>
                  <th className="px-3 py-3">Exporter</th>
                  <th className="px-3 py-3">Foreign Buyer</th>
                  <th className="px-3 py-3 text-right">Value (USD)</th>
                  <th className="px-3 py-3">Tenor</th>
                  <th className="px-3 py-3">AI Risk Score</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredInvoices.map((inv) => {
                  const statusMeta = STATUS_BADGE_MAP[inv.status];
                  const isFunded = inv.status === "Funded & Syndicated";
                  const isVerified = inv.status === "Oracle Verified";

                  return (
                    <tr
                      key={inv.id}
                      className="group transition-colors hover:bg-slate-50/90"
                    >
                      <td className="whitespace-nowrap py-3.5 pl-5 pr-3">
                        <div className="font-mono text-xs font-semibold text-[#0B162C]">
                          {inv.id}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {inv.shippingBillNo.split(" ")[0]}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-medium text-[#0B162C]">
                          {inv.exporter}
                        </div>
                        <div className="text-xs text-slate-500">
                          {inv.exporterCity} •{" "}
                          <span className="font-mono text-[11px]">
                            {inv.exporterGstin}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-medium text-slate-800">
                          {inv.foreignBuyer}
                        </div>
                        <div className="text-xs text-slate-500">
                          {inv.buyerCountry}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono text-sm font-semibold text-[#0B162C] tabular-nums">
                        {formatUSD(inv.valueUsd)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs text-slate-600">
                        {inv.tenorDays} Days
                      </td>

                      <td className="whitespace-nowrap px-3 py-3.5">
                        {inv.aiRiskScore !== null ? (
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                              <CheckCircle2 className="h-3 w-3" />
                              {inv.aiRiskScore}/100
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                            <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                            Unscored
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3.5">
                        <Badge variant={statusMeta.variant}>
                          {statusMeta.label}
                        </Badge>
                      </td>

                      <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right">
                        {isFunded ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onRunVerification(inv)}
                          >
                            <Eye className="h-3.5 w-3.5 text-slate-500" />
                            View Proof
                          </Button>
                        ) : isVerified ? (
                          <Button
                            variant="emerald"
                            size="sm"
                            onClick={() => onRunVerification(inv)}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            Syndicate 80%
                          </Button>
                        ) : (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onRunVerification(inv)}
                          >
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                            Run DeepTech Verification
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredInvoices.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-10 text-center text-xs text-slate-500"
                    >
                      No trade invoices match the current filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
