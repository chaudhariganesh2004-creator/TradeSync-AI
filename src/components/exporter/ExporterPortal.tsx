"use client";

import React, { useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck,
  FileUp,
  Landmark,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader } from "@/components/ui/primitives";
import { cn, formatUSD } from "@/lib/utils";
import type { ExporterStage, ExporterSubmission } from "@/types/tradesync";

interface ExporterPortalProps {
  submissions: ExporterSubmission[];
  activeSection: string;
  onSubmitNewInvoice: (payload: {
    buyerName: string;
    buyerCountry: string;
    amountUsd: number;
    tenorDays: number;
    shippingBillNo: string;
    fileName: string;
  }) => void;
}

const STAGE_STEPS: { key: ExporterStage; label: string }[] = [
  { key: "uploaded", label: "Submitted" },
  { key: "verified", label: "Verified by Oracle" },
  { key: "funded", label: "Funded by Lead Financier" },
  { key: "disbursed", label: "Funds Disbursed" },
];

function getStageIndex(stage: ExporterStage): number {
  return STAGE_STEPS.findIndex((s) => s.key === stage);
}

export function ExporterPortal({
  submissions,
  activeSection,
  onSubmitNewInvoice,
}: ExporterPortalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string>("");
  const [buyerName, setBuyerName] = useState("Zara Home Logistics S.A.");
  const [buyerCountry, setBuyerCountry] = useState("Madrid, ES");
  const [amountUsd, setAmountUsd] = useState(125000);
  const [tenorDays, setTenorDays] = useState(60);
  const [shippingBillNo, setShippingBillNo] = useState("SB-8843910 / INNSA1");
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setSelectedFileName(files[0].name);
  };

  const handleUseSample = () => {
    setSelectedFileName("Commercial_Invoice_SB8843910_NavkarExports.pdf");
    setBuyerName("Zara Home Logistics S.A.");
    setBuyerCountry("Madrid, ES");
    setAmountUsd(125000);
    setTenorDays(60);
    setShippingBillNo("SB-8843910 / INNSA1");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const docName =
      selectedFileName || "Commercial_Invoice_SB8843910_NavkarExports.pdf";
    onSubmitNewInvoice({
      buyerName,
      buyerCountry,
      amountUsd,
      tenorDays,
      shippingBillNo,
      fileName: docName,
    });
    setJustSubmittedId(docName);
    setSelectedFileName("");
    setTimeout(() => setJustSubmittedId(null), 5000);
  };

  const showUpload = activeSection === "upload" || activeSection === "tracker";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Clean Institutional Hero Summary */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="success">Non-Recourse Export Factoring</Badge>
            <span className="font-mono text-xs text-slate-400">
              Surat Diamond &amp; Textile Corridor
            </span>
          </div>
          <h2 className="mt-2 text-lg font-semibold tracking-tight text-[#0B162C]">
            Instant USD Liquidity for Verified Export Receivables
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Upload your Commercial Invoice &amp; ICEGATE Shipping Bill. TradeSync AI verifies Proof-of-Trade and settles 98.2% net proceeds via GIFT City IBU.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4 rounded-xl bg-slate-50 px-4 py-3 border border-slate-200/80">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Credit Line Available
            </p>
            <p className="font-mono text-xl font-bold text-[#0B162C] tabular-nums">
              $1.50M
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Avg Settlement
            </p>
            <p className="font-mono text-xl font-bold text-emerald-600">
              &lt; 24 hrs
            </p>
          </div>
        </div>
      </div>

      {/* Upload Export Invoice & Shipping Bill Zone */}
      {showUpload && (
        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold tracking-tight text-[#0B162C]">
                  Upload Export Invoice &amp; Shipping Bill
                </h3>
                <p className="text-xs text-slate-500">
                  Drag and drop PDF/XML documents or pre-fill from your ICEGATE EDI feed
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleUseSample}
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                Load Sample Invoice &amp; SB
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Drag-and-drop zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFiles(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all cursor-pointer",
                  isDragging
                    ? "border-emerald-500 bg-emerald-50/70"
                    : selectedFileName
                    ? "border-emerald-400 bg-emerald-50/40"
                    : "border-slate-300 bg-slate-50/70 hover:border-[#0B162C]/40 hover:bg-slate-50"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.xml,.json,.csv"
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-xl",
                    selectedFileName
                      ? "bg-emerald-600 text-white"
                      : "bg-[#0B162C] text-emerald-400"
                  )}
                >
                  {selectedFileName ? (
                    <FileCheck className="h-6 w-6" />
                  ) : (
                    <UploadCloud className="h-6 w-6" />
                  )}
                </div>
                {selectedFileName ? (
                  <>
                    <p className="mt-3 text-sm font-semibold text-[#0B162C]">
                      {selectedFileName}
                    </p>
                    <p className="mt-1 text-xs text-emerald-700">
                      Ready for ICEGATE &amp; GSTIN Oracle verification
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-sm font-semibold text-[#0B162C]">
                      Drag &amp; drop Export Invoice &amp; Shipping Bill, or click to browse
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Supports Commercial Invoice PDF, ICEGATE Shipping Bill XML, and e-BoL attachments
                    </p>
                  </>
                )}
              </div>

              {/* Clean Invoice Metadata Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Foreign Buyer
                  </label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-[#0B162C] focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Invoice Amount (USD)
                  </label>
                  <input
                    type="number"
                    min={10000}
                    step={5000}
                    required
                    value={amountUsd}
                    onChange={(e) => setAmountUsd(Number(e.target.value))}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs font-semibold text-[#0B162C] focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Credit Tenor (Days)
                  </label>
                  <select
                    value={tenorDays}
                    onChange={(e) => setTenorDays(Number(e.target.value))}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs font-medium text-[#0B162C] focus:border-emerald-500 focus:outline-none cursor-pointer"
                  >
                    <option value={45}>45 Days</option>
                    <option value={60}>60 Days</option>
                    <option value={90}>90 Days</option>
                    <option value={120}>120 Days</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    ICEGATE Shipping Bill No.
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingBillNo}
                    onChange={(e) => setShippingBillNo(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs font-medium text-[#0B162C] focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>
                    Submitting dispatches directly to Lead Financier IBU Oracle Queue
                  </span>
                </div>
                <Button type="submit" variant="primary" size="md">
                  <FileUp className="h-4 w-4 text-emerald-400" />
                  Submit to TradeSync Oracle
                </Button>
              </div>
            </form>

            {justSubmittedId && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>
                  Document <span className="font-mono font-semibold">{justSubmittedId}</span> submitted! Switch to Lead Financier view to run DeepTech Verification on this invoice.
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Status Tracker */}
      <Card>
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-[#0B162C]">
                Recent Invoice Verification &amp; Disbursement Tracker
              </h3>
              <p className="text-xs text-slate-500">
                Real-time milestone progression from Oracle validation to GIFT City IBU settlement
              </p>
            </div>
            <Badge variant="outline" className="font-mono">
              {submissions.length} Submissions
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100 p-0">
          {submissions.map((sub) => {
            const currentIdx = getStageIndex(sub.stage);
            return (
              <div key={sub.id} className="space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-[#0B162C]">
                      {sub.id}
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="font-mono text-sm font-bold text-[#0B162C] tabular-nums">
                      {formatUSD(sub.amountUsd)}
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="text-xs font-medium text-slate-600">
                      {sub.buyerName} ({sub.buyerCountry})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-400">
                      {sub.shippingBillNo}
                    </span>
                    {sub.stage === "disbursed" ? (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" />
                        Funds Disbursed
                      </Badge>
                    ) : sub.stage === "verified" ? (
                      <Badge variant="navy">Oracle Verified</Badge>
                    ) : (
                      <Badge variant="warning">
                        <Clock className="h-3 w-3" />
                        Awaiting IBU Oracle
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Horizontal Stepper */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {STAGE_STEPS.map((step, idx) => {
                    const completed = idx <= currentIdx;
                    return (
                      <div
                        key={step.key}
                        className={cn(
                          "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs transition-colors",
                          completed
                            ? "border-emerald-200 bg-emerald-50/60 text-emerald-900"
                            : "border-slate-200 bg-slate-50/70 text-slate-400"
                        )}
                      >
                        {completed ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <Landmark className="h-4 w-4 shrink-0 text-slate-300" />
                        )}
                        <span className="font-medium tracking-tight">
                          {step.label}
                        </span>
                        {idx < STAGE_STEPS.length - 1 && (
                          <ArrowRight className="ml-auto hidden h-3 w-3 text-slate-300 sm:block" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Readable Inline Status Summary matching prompt format */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3.5 py-2 text-xs">
                  <div className="font-mono text-slate-700">
                    <span className="font-semibold text-[#0B162C]">Status:</span>{" "}
                    {sub.stage === "disbursed"
                      ? "Verified by Oracle -> Funded by Lead Financier -> Funds Disbursed"
                      : sub.stage === "funded"
                      ? "Verified by Oracle -> Funded by Lead Financier"
                      : sub.stage === "verified"
                      ? "Verified by Oracle -> Pending Lead Financier Funding"
                      : "Uploaded -> Pending DeepTech Oracle Verification"}
                  </div>
                  {sub.disbursedAmountUsd && (
                    <span className="font-mono font-semibold text-emerald-700">
                      Settled Net: {formatUSD(sub.disbursedAmountUsd)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
