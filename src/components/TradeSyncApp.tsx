"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { FinancierDashboard } from "@/components/financier/FinancierDashboard";
import { DeepTechOracleDrawer } from "@/components/oracle/DeepTechOracleDrawer";
import { InvestorDashboard } from "@/components/investor/InvestorDashboard";
import { ExporterPortal } from "@/components/exporter/ExporterPortal";
import {
  INITIAL_EXPORTER_SUBMISSIONS,
  INITIAL_INVESTOR_HOLDINGS,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SYNDICATED_NOTES,
  TELEMETRY_90D_DATA,
} from "@/data/mockData";
import { formatUSD } from "@/lib/utils";
import type {
  ExporterSubmission,
  InvestorHolding,
  InvoiceRecord,
  NotificationItem,
  SyndicatedNote,
  UserRole,
} from "@/types/tradesync";

const DEFAULT_SECTION_BY_ROLE: Record<UserRole, string> = {
  lead_financier: "overview",
  global_investor: "yield",
  msme_exporter: "upload",
};

export function TradeSyncApp() {
  const [activeRole, setActiveRole] = useState<UserRole>("lead_financier");
  const [activeSection, setActiveSection] = useState<string>("overview");

  // Shared domain state across all 3 roles
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(INITIAL_INVOICES);
  const [oracleInvoiceId, setOracleInvoiceId] = useState<string | null>(null);

  const [totalCapitalDeployedM, setTotalCapitalDeployedM] = useState<number>(45.2);
  const [fillRatePct, setFillRatePct] = useState<number>(84.5);
  const [avgVelocityDays] = useState<number>(14);
  const [oracleFeesUsd, setOracleFeesUsd] = useState<number>(12400);

  const [notes, setNotes] = useState<SyndicatedNote[]>(INITIAL_SYNDICATED_NOTES);
  const [holdings, setHoldings] = useState<InvestorHolding[]>(
    INITIAL_INVESTOR_HOLDINGS
  );
  const [totalInvestedUsd, setTotalInvestedUsd] = useState<number>(1200000);
  const [currentYieldPct] = useState<number>(12.4);
  const [nextPayoutDays] = useState<number>(3);

  const [exporterSubmissions, setExporterSubmissions] = useState<
    ExporterSubmission[]
  >(INITIAL_EXPORTER_SUBMISSIONS);

  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [bannerAlert, setBannerAlert] = useState<string | null>(null);

  const activeOracleInvoice =
    invoices.find((inv) => inv.id === oracleInvoiceId) ?? null;

  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
    setActiveSection(DEFAULT_SECTION_BY_ROLE[role]);
  };

  const pushToast = (message: string) => {
    setBannerAlert(message);
    setTimeout(() => {
      setBannerAlert((prev) => (prev === message ? null : prev));
    }, 5500);
  };

  const handleVerificationComplete = (
    invoiceId: string,
    score: number,
    proofHash: string
  ) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        if (inv.status === "Funded & Syndicated") return inv;
        return {
          ...inv,
          aiRiskScore: score,
          riskTier: `${score}/100 - Institutional Grade`,
          status: "Oracle Verified",
          proofHash,
        };
      })
    );

    setOracleFeesUsd((prev) => prev + 45);

    setExporterSubmissions((prev) =>
      prev.map((sub) =>
        sub.id === invoiceId && sub.stage === "uploaded"
          ? { ...sub, stage: "verified", proofHash }
          : sub
      )
    );
  };

  const handleFundAndSyndicate = (
    invoiceId: string,
    proofHash: string,
    score: number
  ) => {
    const target = invoices.find((inv) => inv.id === invoiceId);
    if (!target) return;

    const syndicatedUsd = Math.round(target.valueUsd * 0.8);

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              aiRiskScore: score,
              proofHash,
              status: "Funded & Syndicated",
            }
          : inv
      )
    );

    setTotalCapitalDeployedM((prev) =>
      Number((prev + target.valueUsd / 1_000_000).toFixed(2))
    );
    setFillRatePct((prev) => Math.min(99.2, Number((prev + 0.4).toFixed(1))));

    // Publish 80% fractionalized tranche to Global Investor Marketplace if not already listed
    const newNoteId = `NOTE-${invoiceId}`;
    setNotes((prev) => {
      if (prev.some((n) => n.id === newNoteId)) return prev;
      const shortExporter = target.exporter.split(" ")[0];
      const newNote: SyndicatedNote = {
        id: newNoteId,
        title: `Series E - ${shortExporter} (${target.tenorDays}-Day Note)`,
        series: "Series E",
        sector: `Cross-Border Trade (${target.buyerCountry})`,
        exporter: target.exporter,
        originatorBank: "Indus Sovereign Bank IBU",
        tenorDays: target.tenorDays,
        yieldPct: target.expectedYieldPct,
        totalTrancheUsd: syndicatedUsd,
        remainingAllocationUsd: syndicatedUsd,
        riskScore: score,
        proofHash: `${proofHash.slice(0, 10)}...${proofHash.slice(-3)}`,
        maturityDate: "28 Feb 2027",
        rating: "AAA (Oracle Proof)",
      };
      return [newNote, ...prev];
    });

    // Advance MSME Exporter tracker if applicable
    setExporterSubmissions((prev) =>
      prev.map((sub) =>
        sub.id === invoiceId
          ? {
              ...sub,
              stage: "disbursed",
              proofHash,
              disbursedAmountUsd: Math.round(sub.amountUsd * 0.982),
            }
          : sub
      )
    );

    // Add live notification
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `${invoiceId} Funded & 80% Syndicated`,
        description: `${formatUSD(target.valueUsd)} cleared by IBU. ${formatUSD(syndicatedUsd)} fractional tranche published to Global Investor Order Book.`,
        timestamp: "Just now",
        roleScope: "all",
        type: "syndication",
        read: false,
      },
      ...prev,
    ]);

    setOracleInvoiceId(null);
    pushToast(
      `${invoiceId} funded (${formatUSD(target.valueUsd)}) & 80% risk (${formatUSD(syndicatedUsd)}) syndicated to Global Investor Order Book.`
    );
  };

  const handleBuyFraction = (noteId: string, amountUsd: number) => {
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;

    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              remainingAllocationUsd: Math.max(
                0,
                n.remainingAllocationUsd - amountUsd
              ),
            }
          : n
      )
    );

    setTotalInvestedUsd((prev) => prev + amountUsd);

    setHoldings((prev) => [
      {
        id: `HLD-${Math.floor(900 + Math.random() * 99)}`,
        noteId: note.id,
        title: note.title,
        allocatedUsd: amountUsd,
        yieldPct: note.yieldPct,
        tenorDays: note.tenorDays,
        maturityDate: note.maturityDate,
        proofHash: note.proofHash,
        acquiredAt: "27 Nov 2026",
      },
      ...prev,
    ]);

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Fraction Acquired: ${formatUSD(amountUsd)}`,
        description: `Allocated to ${note.title} @ ${note.yieldPct}% annualized yield.`,
        timestamp: "Just now",
        roleScope: "global_investor",
        type: "settlement",
        read: false,
      },
      ...prev,
    ]);
  };

  const handleExporterSubmit = (payload: {
    buyerName: string;
    buyerCountry: string;
    amountUsd: number;
    tenorDays: number;
    shippingBillNo: string;
    fileName: string;
  }) => {
    const newId = `INV-${Math.floor(9490 + exporterSubmissions.length * 3)}`;

    const newSubmission: ExporterSubmission = {
      id: newId,
      buyerName: payload.buyerName,
      buyerCountry: payload.buyerCountry,
      amountUsd: payload.amountUsd,
      tenorDays: payload.tenorDays,
      shippingBillNo: payload.shippingBillNo,
      fileName: payload.fileName,
      submittedDate: "27 Nov 2026",
      stage: "uploaded",
    };

    const newClearingInvoice: InvoiceRecord = {
      id: newId,
      exporter: "Navkar Diamond & Textiles Pvt. Ltd.",
      exporterGstin: "24AABCN4821K1Z8",
      exporterCity: "Surat, GJ",
      foreignBuyer: payload.buyerName,
      buyerCountry: payload.buyerCountry,
      valueUsd: payload.amountUsd,
      tenorDays: payload.tenorDays,
      aiRiskScore: null,
      riskTier: "Awaiting Proof-of-Trade",
      status: "Pending Oracle",
      shippingBillNo: payload.shippingBillNo,
      billOfLadingNo: "MAEU920998120",
      hsCode: "5407.52",
      expectedYieldPct: 12.2,
      submittedAt: "Just now",
    };

    setExporterSubmissions((prev) => [newSubmission, ...prev]);
    setInvoices((prev) => [newClearingInvoice, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `New MSME Export Bill: ${newId}`,
        description: `Navkar Diamond & Textiles uploaded ${formatUSD(payload.amountUsd)} receivable (${payload.shippingBillNo}) for Oracle verification.`,
        timestamp: "Just now",
        roleScope: "lead_financier",
        type: "oracle",
        read: false,
      },
      ...prev,
    ]);
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const pendingOracleCount = invoices.filter(
    (inv) => inv.status !== "Funded & Syndicated"
  ).length;
  const openNotesCount = notes.filter(
    (n) => n.remainingAllocationUsd > 0
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        activeRole={activeRole}
        onSelectRole={handleRoleChange}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        pendingCount={pendingOracleCount}
        marketplaceCount={openNotesCount}
      />

      <div className="flex min-h-screen flex-col lg:pl-72">
        <Header
          activeRole={activeRole}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {bannerAlert && (
            <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900 shadow-xs">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{bannerAlert}</span>
            </div>
          )}

          {activeRole === "lead_financier" && (
            <FinancierDashboard
              invoices={invoices}
              chartData={TELEMETRY_90D_DATA}
              totalCapitalDeployedM={totalCapitalDeployedM}
              fillRatePct={fillRatePct}
              avgVelocityDays={avgVelocityDays}
              oracleFeesUsd={oracleFeesUsd}
              activeSection={activeSection}
              onRunVerification={(inv) => setOracleInvoiceId(inv.id)}
            />
          )}

          {activeRole === "global_investor" && (
            <InvestorDashboard
              notes={notes}
              holdings={holdings}
              totalInvestedUsd={totalInvestedUsd}
              currentYieldPct={currentYieldPct}
              nextPayoutDays={nextPayoutDays}
              activeSection={activeSection}
              onBuyFraction={handleBuyFraction}
            />
          )}

          {activeRole === "msme_exporter" && (
            <ExporterPortal
              submissions={exporterSubmissions}
              activeSection={activeSection}
              onSubmitNewInvoice={handleExporterSubmit}
            />
          )}
        </main>
      </div>

      {/* Module 3: DeepTech Risk Oracle Sliding Drawer */}
      <DeepTechOracleDrawer
        invoice={activeOracleInvoice}
        onClose={() => setOracleInvoiceId(null)}
        onVerificationComplete={handleVerificationComplete}
        onFundAndSyndicate={handleFundAndSyndicate}
      />
    </div>
  );
}
