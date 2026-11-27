"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Database,
  FileCheck2,
  Globe2,
  Landmark,
  Loader2,
  Lock,
  ShieldCheck,
  Ship,
  Sparkles,
  X,
} from "lucide-react";
import { Badge, Button, ProgressBar } from "@/components/ui/primitives";
import { buildOracleStepsForInvoice } from "@/data/mockData";
import { cn, formatUSD, generateProofHash } from "@/lib/utils";
import type { InvoiceRecord } from "@/types/tradesync";

interface DeepTechOracleDrawerProps {
  invoice: InvoiceRecord | null;
  onClose: () => void;
  onVerificationComplete: (invoiceId: string, score: number, proofHash: string) => void;
  onFundAndSyndicate: (invoiceId: string, proofHash: string, score: number) => void;
}

type NodeStatus = "queued" | "checking" | "verified";

const NODE_ICONS = {
  icegate: FileCheck2,
  gstin: Database,
  bol: Ship,
  erp: Globe2,
};

export function DeepTechOracleDrawer({
  invoice,
  onClose,
  onVerificationComplete,
  onFundAndSyndicate,
}: DeepTechOracleDrawerProps) {
  const [nodeStates, setNodeStates] = useState<Record<string, NodeStatus>>({
    icegate: "queued",
    gstin: "queued",
    bol: "queued",
    erp: "queued",
  });
  const [copiedHash, setCopiedHash] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const steps = useMemo(
    () => (invoice ? buildOracleStepsForInvoice(invoice) : []),
    [invoice]
  );

  const proofHash = useMemo(() => {
    if (!invoice) return "";
    return invoice.proofHash || generateProofHash(`${invoice.id}-${invoice.shippingBillNo}`);
  }, [invoice]);

  const computedScore = useMemo(() => {
    if (!invoice) return 98;
    return invoice.aiRiskScore ?? 98;
  }, [invoice]);

  useEffect(() => {
    if (!invoice) return;

    setCopiedHash(false);

    // If invoice already passed Oracle, show verified state immediately
    if (
      invoice.status === "Oracle Verified" ||
      invoice.status === "Funded & Syndicated"
    ) {
      setNodeStates({
        icegate: "verified",
        gstin: "verified",
        bol: "verified",
        erp: "verified",
      });
      setIsDone(true);
      return;
    }

    // Run sequential verification engine animation
    setIsDone(false);
    setNodeStates({
      icegate: "checking",
      gstin: "queued",
      bol: "queued",
      erp: "queued",
    });

    const timers: ReturnType<typeof setTimeout>[] = [];

    timers.push(
      setTimeout(() => {
        setNodeStates({
          icegate: "verified",
          gstin: "checking",
          bol: "queued",
          erp: "queued",
        });
      }, 650)
    );

    timers.push(
      setTimeout(() => {
        setNodeStates({
          icegate: "verified",
          gstin: "verified",
          bol: "checking",
          erp: "queued",
        });
      }, 1300)
    );

    timers.push(
      setTimeout(() => {
        setNodeStates({
          icegate: "verified",
          gstin: "verified",
          bol: "verified",
          erp: "checking",
        });
      }, 2000)
    );

    timers.push(
      setTimeout(() => {
        setNodeStates({
          icegate: "verified",
          gstin: "verified",
          bol: "verified",
          erp: "verified",
        });
        setIsDone(true);
        const generated = generateProofHash(`${invoice.id}-${invoice.shippingBillNo}`);
        onVerificationComplete(invoice.id, 98, generated);
      }, 2650)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoice?.id]);

  // Escape key close
  useEffect(() => {
    if (!invoice) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [invoice, onClose]);

  if (!invoice) return null;

  const verifiedCount = Object.values(nodeStates).filter(
    (s) => s === "verified"
  ).length;
  const progressPct = (verifiedCount / 4) * 100;
  const isAlreadyFunded = invoice.status === "Funded & Syndicated";
  const syndicatedUsd = Math.round(invoice.valueUsd * 0.8);
  const retainedUsd = invoice.valueUsd - syndicatedUsd;

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(proofHash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 1800);
    } catch {
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0B162C]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Sliding Drawer Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="DeepTech Proof-of-Trade Risk Oracle"
        className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        {/* Top Drawer Header */}
        <div className="flex items-start justify-between border-b border-slate-800 bg-[#0B162C] px-6 py-5 text-white">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                <Cpu className="h-3 w-3" />
                DEEPTECH RISK ORACLE v2.4
              </span>
              <span className="font-mono text-xs text-slate-400">
                {invoice.id}
              </span>
            </div>
            <h2 className="mt-2 text-lg font-semibold tracking-tight">
              Proof-of-Trade Verification Engine
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">
              {invoice.exporter} → {invoice.foreignBuyer} ({invoice.buyerCountry})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Verification Drawer"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Deal Snapshot */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Invoice Value
              </p>
              <p className="mt-1 font-mono text-base font-bold text-[#0B162C] tabular-nums">
                {formatUSD(invoice.valueUsd)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Tenor / Yield
              </p>
              <p className="mt-1 font-mono text-base font-bold text-[#0B162C]">
                {invoice.tenorDays}D • {invoice.expectedYieldPct}%
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                HS Code
              </p>
              <p className="mt-1 font-mono text-base font-bold text-[#0B162C]">
                {invoice.hsCode}
              </p>
            </div>
          </div>

          {/* Engine Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-semibold text-[#0B162C]">
                {isDone ? (
                  <>
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    All 4 Sovereign &amp; Logistics Nodes Verified
                  </>
                ) : (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                    Verification Engine querying live trade nodes...
                  </>
                )}
              </span>
              <span className="font-mono text-xs font-semibold text-slate-600">
                {verifiedCount}/4 Nodes
              </span>
            </div>
            <ProgressBar value={progressPct} />
          </div>

          {/* 4-Node Checklist */}
          <div className="space-y-2.5">
            {steps.map((step, idx) => {
              const status = nodeStates[step.id];
              const Icon = NODE_ICONS[step.id];
              return (
                <div
                  key={step.id}
                  className={cn(
                    "flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-all duration-300",
                    status === "verified"
                      ? "border-emerald-200 bg-emerald-50/40"
                      : status === "checking"
                      ? "border-[#0B162C]/30 bg-slate-50 shadow-xs"
                      : "border-slate-200/80 bg-white opacity-60"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                        status === "verified"
                          ? "bg-emerald-600 text-white"
                          : status === "checking"
                          ? "bg-[#0B162C] text-emerald-400"
                          : "bg-slate-100 text-slate-400"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-slate-400">
                          0{idx + 1}
                        </span>
                        <h3 className="text-sm font-semibold text-[#0B162C]">
                          {step.label}
                        </h3>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {status === "verified"
                          ? step.verifiedDetail
                          : step.loadingText}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 pt-0.5">
                    {status === "verified" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" />
                        [Verified]
                      </span>
                    )}
                    {status === "checking" && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0B162C]">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Verifying
                      </span>
                    )}
                    {status === "queued" && (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] text-slate-400">
                        Queued
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cryptographic Result & Risk Score */}
          {isDone && (
            <div className="space-y-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-[#0B162C] to-[#13254B] p-5 text-white shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
                    <Lock className="h-3 w-3" />
                    Proof-of-Trade Attestation
                  </span>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-2xl font-bold tracking-tight text-white">
                      {computedScore}/100
                    </span>
                    <Badge variant="success" className="border-emerald-400/40 bg-emerald-500/20 text-emerald-200">
                      Institutional Grade
                    </Badge>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Cryptographic Hash
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyHash}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-xs text-emerald-300 transition-colors hover:bg-white/15 cursor-pointer"
                  >
                    <span>{proofHash}</span>
                    {copiedHash ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-slate-300" />
                    )}
                  </button>
                </div>
              </div>

              {/* 80/20 Syndication Split Breakdown */}
              <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">
                    ITFS Automated Syndication Split
                  </span>
                  <span className="font-mono font-semibold text-emerald-300">
                    80% Global / 20% IBU
                  </span>
                </div>
                <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="w-[80%] bg-emerald-400" />
                  <div className="w-[20%] bg-slate-400" />
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5">
                    <span className="text-slate-300">Global Investors (80%)</span>
                    <span className="font-mono font-semibold text-white">
                      {formatUSD(syndicatedUsd)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5">
                    <span className="text-slate-300">IBU Retention (20%)</span>
                    <span className="font-mono font-semibold text-white">
                      {formatUSD(retainedUsd)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
          {isAlreadyFunded ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Funded by IBU &amp; 80% syndicated to Global Investor Order Book
              </div>
              <Button variant="outline" size="md" onClick={onClose}>
                Close
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                <span className="flex items-center gap-1 font-medium text-[#0B162C]">
                  <Landmark className="h-3.5 w-3.5 text-emerald-600" />
                  Disburse {formatUSD(invoice.valueUsd)}
                </span>
                <span>Mint {formatUSD(syndicatedUsd)} ITFS Note</span>
              </div>
              <Button
                variant="emerald"
                size="lg"
                disabled={!isDone}
                onClick={() => onFundAndSyndicate(invoice.id, proofHash, computedScore)}
                className="min-w-[230px] font-semibold"
              >
                <Sparkles className="h-4 w-4" />
                Fund &amp; Syndicate 80% Risk
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
