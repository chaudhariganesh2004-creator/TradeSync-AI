"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Scale,
  ShieldCheck,
} from "lucide-react";
import {
  MeterBar,
  Panel,
  PanelBody,
  PanelHeader,
  TerminalBadge,
  TerminalButton,
} from "@/components/ui/primitives";
import { useTradeSync } from "@/context/TradeSyncContext";
import { FEMA_LIMITS } from "@/data/mockData";
import { formatUSD, truncateHash } from "@/lib/utils";

export function ComplianceAuditLog() {
  const { state } = useTradeSync();
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const handleExportCsv = () => {
    const headers = [
      "Audit ID",
      "Timestamp (UTC)",
      "Asset ID",
      "Event Type",
      "Actor",
      "Oracle Nodes",
      "Amount (USD)",
      "FEMA / IFSCA Rule",
      "SHA-256 Digest",
    ];
    const rows = state.auditEntries.map((e) => [
      e.id,
      e.timestampUtc,
      e.assetId,
      e.eventType,
      e.actor,
      e.nodesPassed,
      String(e.amountUsd),
      e.femaRule,
      e.sha256Hash,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "ifsca-sandbox-activity-report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice("Exported ifsca-sandbox-activity-report.csv (CSV)");
    setTimeout(() => setExportNotice(null), 4000);
  };

  const handleExportPdf = () => {
    setExportNotice("Preparing IFSCA Sandbox Activity Report for PDF print...");
    setTimeout(() => {
      window.print();
      setExportNotice(null);
    }, 200);
  };

  return (
    <div className="space-y-5">
      <Panel>
        <PanelHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight text-white sm:text-base">
                <Scale className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Real-Time FEMA Repatriation &amp; IFSCA Sandbox Limits
              </h2>
              <TerminalBadge tone="emerald">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Zero Breaches
              </TerminalBadge>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Continuous automated monitoring against RBI FEMA export realization windows and IFSCA ITFS exposure thresholds
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TerminalButton tone="outline" size="sm" onClick={handleExportCsv}>
              <Download className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Export IFSCA Sandbox Activity Report (CSV)
            </TerminalButton>
            <TerminalButton tone="emerald" size="sm" onClick={handleExportPdf}>
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Export PDF
            </TerminalButton>
          </div>
        </PanelHeader>

        <PanelBody>
          {exportNotice ? (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 font-mono text-xs text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>{exportNotice}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-4">
            {FEMA_LIMITS.map((metric) => (
              <div
                key={metric.id}
                className="rounded-xl border border-slate-800 bg-[#060B16] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">
                    {metric.title}
                  </span>
                  <TerminalBadge tone="emerald" className="text-[10px]">
                    {metric.status}
                  </TerminalBadge>
                </div>

                <div className="mt-3 flex items-baseline justify-between font-mono">
                  <span className="text-base font-bold text-white tabular-nums">
                    {metric.currentLabel}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {metric.limitLabel}
                  </span>
                </div>

                <MeterBar
                  value={metric.utilizationPct}
                  max={100}
                  className="mt-2.5"
                />

                <p className="mt-2.5 font-mono text-[10px] text-slate-400">
                  {metric.regulationRef}
                </p>
              </div>
            ))}
          </div>
        </PanelBody>
      </Panel>

      <Panel>
        <PanelHeader className="flex flex-row items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight text-white sm:text-base">
              <Lock className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              Immutable Regulatory &amp; Verification Audit Ledger
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Append-only cryptographic record of 6-point Oracle attestations, non-recourse funding authorizations, and secondary settlements
            </p>
          </div>
          <TerminalBadge tone="neutral" className="tabular-nums">
            {state.auditEntries.length} Immutable Entries
          </TerminalBadge>
        </PanelHeader>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-[#060B16]/80 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 pl-5 pr-3">Audit ID / UTC</th>
                <th className="px-3 py-3">Asset ID</th>
                <th className="px-3 py-3">Regulatory Event</th>
                <th className="px-3 py-3">Authorized Entity</th>
                <th className="px-3 py-3 text-right">Amount (USD)</th>
                <th className="px-3 py-3">FEMA / IFSCA Tag</th>
                <th className="py-3 pl-3 pr-5">SHA-256 Digest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {state.auditEntries.map((entry) => (
                <tr
                  key={entry.id}
                  className="transition-colors hover:bg-slate-900/70"
                >
                  <td className="whitespace-nowrap py-3.5 pl-5 pr-3 font-mono">
                    <div className="font-semibold text-white">{entry.id}</div>
                    <div className="text-[10px] text-slate-400">
                      {entry.timestampUtc}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-mono font-semibold text-emerald-400">
                    {entry.assetId}
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="font-medium text-slate-100">
                      {entry.eventType}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">
                      {entry.nodesPassed}
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-slate-200">{entry.actor}</td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono font-semibold text-white tabular-nums">
                    {formatUSD(entry.amountUsd)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-mono text-[11px] text-sky-300">
                    {entry.femaRule}
                  </td>
                  <td className="whitespace-nowrap py-3.5 pl-3 pr-5 font-mono text-[11px] text-emerald-300">
                    {truncateHash(entry.sha256Hash, 10, 8)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
