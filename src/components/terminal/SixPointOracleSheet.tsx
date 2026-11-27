"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Database,
  FileCheck2,
  Globe2,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Ship,
  X,
} from "lucide-react";
import { MeterBar, TerminalBadge, TerminalButton } from "@/components/ui/primitives";
import { useTradeSync } from "@/context/TradeSyncContext";
import { buildSixPointOracleNodes } from "@/data/mockData";
import { cn, formatUSD, generateSha256Hex } from "@/lib/utils";
import type { OracleCheckNode } from "@/types/tradesync";

type PingState = "queued" | "pinging" | "complete";

const NODE_ICON_MAP: Record<
  OracleCheckNode["id"],
  React.ComponentType<{ className?: string }>
> = {
  icegate: FileCheck2,
  shipping: Ship,
  swift: Globe2,
  lei: Building2,
  gstin: Database,
  ofac: ShieldAlert,
};

export function SixPointOracleSheet() {
  const { actions, meta } = useTradeSync();
  const asset = meta.activeOracleAsset;

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [completedCount, setCompletedCount] = useState<number>(0);
  const [copiedHash, setCopiedHash] = useState(false);

  const nodes = useMemo(
    () => (asset ? buildSixPointOracleNodes(asset) : []),
    [asset]
  );

  const sha256Digest = useMemo(() => {
    if (!asset) return "";
    return (
      asset.sha256Hash ||
      generateSha256Hex(
        `${asset.assetId}-${asset.buyerLei}-${asset.shippingBillNo}-${asset.swiftRef}`
      )
    );
  }, [asset]);

  const computedScore = asset?.oracleRiskScore ?? 98;

  useEffect(() => {
    if (!asset) return;
    setCopiedHash(false);

    // Move focus into drawer header close button for keyboard accessibility
    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 50);

    if (
      asset.status === "Oracle Verified" ||
      asset.status === "Funded & Syndicated"
    ) {
      setCompletedCount(6);
      return () => clearTimeout(focusTimer);
    }

    setCompletedCount(0);
    const timers: ReturnType<typeof setTimeout>[] = [focusTimer];

    for (let step = 1; step <= 6; step++) {
      timers.push(
        setTimeout(() => {
          setCompletedCount(step);
          if (step === 6) {
            const hash = generateSha256Hex(
              `${asset.assetId}-${asset.buyerLei}-${asset.shippingBillNo}-${asset.swiftRef}`
            );
            actions.markOracleVerified(asset.assetId, 98, hash);
          }
        }, step * 500)
      );
    }

    return () => {
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asset?.assetId]);

  useEffect(() => {
    if (!asset) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") actions.closeOracleAssessment();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [asset, actions]);

  const allVerified = completedCount >= 6;
  const isFunded = asset?.status === "Funded & Syndicated";

  const handleCopyHash = async () => {
    try {
      await navigator.clipboard.writeText(sha256Digest);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 1800);
    } catch {
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 1800);
    }
  };

  return (
    <AnimatePresence>
      {asset ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={actions.closeOracleAssessment}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="6-Point DeepTech Risk Oracle Assessment"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-slate-800 bg-[#060B16] text-slate-100 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 bg-[#0B1221] px-6 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <TerminalBadge tone="emerald">
                    <Cpu className="h-3 w-3" aria-hidden="true" />
                    6-POINT DEEPTECH RISK ORACLE
                  </TerminalBadge>
                  <span className="font-mono text-xs font-semibold text-white">
                    {asset.assetId}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {asset.rating}
                  </span>
                </div>
                <h2 className="mt-2 text-base font-semibold tracking-tight text-white">
                  {asset.exporter} → {asset.globalBuyer}
                </h2>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  LEI: {asset.buyerLei} • {asset.buyerCountry} • {asset.shippingBillNo}
                </p>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={actions.closeOracleAssessment}
                aria-label="Close Oracle Assessment (Escape)"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 text-slate-300 transition-colors hover:border-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-[#0B1221] p-4 font-mono">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Face Value
                  </p>
                  <p className="mt-1 text-base font-bold text-white tabular-nums">
                    {formatUSD(asset.faceValueUsd)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Discount Yield / Tenor
                  </p>
                  <p className="mt-1 text-base font-bold text-emerald-400 tabular-nums">
                    {asset.discountYieldPct.toFixed(2)}% • {asset.tenorDays}D
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    Syndication Split
                  </p>
                  <p className="mt-1 text-base font-bold text-slate-200">
                    80% / 20%
                  </p>
                </div>
              </div>

              <div className="space-y-2" aria-live="polite">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="flex items-center gap-2 font-semibold text-white">
                    {allVerified ? (
                      <>
                        <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                        6/6 International Verification Nodes Passed
                      </>
                    ) : (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-emerald-400" aria-hidden="true" />
                        Executing sequential API ping sequence (500ms/node)...
                      </>
                    )}
                  </span>
                  <span className="text-emerald-400 tabular-nums">
                    {completedCount}/6
                  </span>
                </div>
                <MeterBar value={completedCount} max={6} />
              </div>

              <div className="space-y-2.5">
                {nodes.map((node, index) => {
                  const pingState: PingState =
                    index < completedCount
                      ? "complete"
                      : index === completedCount
                      ? "pinging"
                      : "queued";
                  const Icon = NODE_ICON_MAP[node.id];

                  return (
                    <motion.div
                      key={node.id}
                      initial={{ opacity: 0.55, y: 4 }}
                      animate={{
                        opacity: pingState === "queued" ? 0.55 : 1,
                        y: 0,
                      }}
                      transition={{ duration: 0.2 }}
                      className={cn(
                        "flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors",
                        pingState === "complete"
                          ? "border-emerald-500/35 bg-emerald-500/8"
                          : pingState === "pinging"
                          ? "border-sky-500/40 bg-slate-900/90"
                          : "border-slate-800/80 bg-[#0B1221]"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                            pingState === "complete"
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                              : pingState === "pinging"
                              ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                              : "border-slate-800 bg-slate-900 text-slate-400"
                          )}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-white">
                              {node.nodeName}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {node.endpointLabel}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-slate-300">
                            {pingState === "complete"
                              ? node.verifiedDetail
                              : node.validatingText}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right font-mono">
                        {pingState === "complete" ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              [{node.tag}]
                            </span>
                            <p className="text-[10px] text-slate-400 tabular-nums">
                              {node.latencyMs}ms
                            </p>
                          </div>
                        ) : pingState === "pinging" ? (
                          <span className="inline-flex items-center gap-1 rounded border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-medium text-sky-300">
                            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                            PINGING
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-400">
                            QUEUED
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <AnimatePresence>
                {allVerified ? (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-3 rounded-xl border border-emerald-500/40 bg-[#0B1221] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          Cryptographic Proof-of-Trade
                        </span>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="font-mono text-2xl font-bold text-white tabular-nums">
                            {computedScore}/100
                          </span>
                          <span className="font-mono text-xs font-semibold text-emerald-400">
                            Institutional Grade • Low Fraud Variance
                          </span>
                        </div>
                      </div>
                      <TerminalBadge tone="emerald">
                        80% Secondary Eligible
                      </TerminalBadge>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-[#020617] p-3">
                      <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-slate-400">
                        <span>IMMUTABLE SHA-256 ATTESTATION DIGEST</span>
                        <button
                          type="button"
                          onClick={handleCopyHash}
                          className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 cursor-pointer"
                        >
                          {copiedHash ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              COPIED
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              COPY SHA-256
                            </>
                          )}
                        </button>
                      </div>
                      <p className="break-all font-mono text-[11px] text-emerald-300">
                        {sha256Digest}
                      </p>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Footer Action */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#0B1221] px-6 py-4">
              {isFunded ? (
                <>
                  <span className="flex items-center gap-2 font-mono text-xs text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    Non-Recourse Funding Authorized &amp; Listed on Secondary Exchange
                  </span>
                  <TerminalButton
                    tone="slate"
                    onClick={actions.closeOracleAssessment}
                  >
                    Close Panel
                  </TerminalButton>
                </>
              ) : (
                <>
                  <div className="font-mono text-xs text-slate-400">
                    <span className="block font-semibold text-white">
                      IBU Retention: {formatUSD(Math.round(asset.faceValueUsd * 0.2))} (20%)
                    </span>
                    <span>
                      Secondary Syndicate:{" "}
                      {formatUSD(Math.round(asset.faceValueUsd * 0.8))} (80%)
                    </span>
                  </div>
                  <TerminalButton
                    tone="emerald"
                    size="lg"
                    disabled={!allVerified}
                    onClick={() =>
                      actions.authorizeNonRecourseFunding(
                        asset.assetId,
                        computedScore,
                        sha256Digest
                      )
                    }
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Authorize Non-Recourse Funding
                  </TerminalButton>
                </>
              )}
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
