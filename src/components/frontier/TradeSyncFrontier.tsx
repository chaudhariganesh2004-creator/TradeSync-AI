"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Database,
  FileCheck2,
  Globe2,
  Landmark,
  Lock,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Ship,
} from "lucide-react";
import { OrbitHero } from "@/components/ui/orbit-cards-hero";
import { cn } from "@/lib/utils";

const ORACLE_NODES = [
  {
    code: "01",
    name: "ICEGATE Customs EDI",
    status: "MATCHED",
    detail:
      "Validates Shipping Bill number, Let Export Order (LEO), HS classification, and FOB value directly against CBIC customs records.",
    icon: FileCheck2,
  },
  {
    code: "02",
    name: "Global Shipping & AIS",
    status: "ON-ROUTE",
    detail:
      "Ingests Maersk / Hapag-Lloyd / MSC DCSA Bill of Lading milestones and live vessel AIS transit coordinates.",
    icon: Ship,
  },
  {
    code: "03",
    name: "SWIFT gpi Intent",
    status: "VERIFIED",
    detail:
      "Confirms buyer bank MT798 / ISO 20022 payment undertaking and UETR settlement path prior to financing.",
    icon: Globe2,
  },
  {
    code: "04",
    name: "GLEIF LEI Registry",
    status: "CLEARED",
    detail:
      "Verifies the 20-character Legal Entity Identifier of the foreign importer, corporate standing, and insolvency status.",
    icon: Building2,
  },
  {
    code: "05",
    name: "GSTIN E-Invoice Graph",
    status: "MATCHED",
    detail:
      "Cross-checks GSTR-1, GSTR-3B, and IRN hashes to detect circular invoicing or duplicate factoring attempts.",
    icon: Database,
  },
  {
    code: "06",
    name: "OFAC / FATF AML",
    status: "SAFE",
    detail:
      "Screens buyer, exporter, vessel, and UBOs across OFAC SDN, EU sanctions, and FATF high-risk corridor lists.",
    icon: ShieldAlert,
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "TFU Ingestion & Hash Lock",
    description:
      "Exporters or IBUs upload Commercial Invoices and Shipping Bills as Trade Financing Units (TFUs). SHA-256 fingerprinting prevents double financing across lenders.",
  },
  {
    step: "02",
    title: "6-Point Proof-of-Trade",
    description:
      "TradeSync AI pings customs, carrier AIS, SWIFT gpi, GLEIF LEI, GSTN, and AML nodes sequentially and issues an immutable Proof-of-Trade score.",
  },
  {
    step: "03",
    title: "Non-Recourse IBU Funding",
    description:
      "GIFT City IBUs retain 20% skin-in-the-game, approve non-recourse discounting, and disburse USD liquidity without balance-sheet guesswork.",
  },
  {
    step: "04",
    title: "80% Secondary Syndication",
    description:
      "The remaining 80% tranche fractionalizes onto the ITFS Secondary Exchange for T+0 subscription by NRI funds, VCCs, and offshore family offices.",
  },
];

const PERSONA_TABS = {
  ibu: {
    label: "GIFT City IBUs",
    headline: "Recycle capital in 8.4 days instead of 62-day L/C lockups.",
    points: [
      "Retain 20% senior exposure while syndicating 80% risk to qualified offshore credit desks.",
      "Eliminate duplicate-invoice fraud with real-time ICEGATE, GSTN, and carrier BoL reconciliation.",
      "Export audit-ready IFSCA Sandbox & RBI EDPMS MIS reports in CSV or PDF with one click.",
    ],
  },
  investor: {
    label: "NRI & Global Funds",
    headline: "Short-duration USD trade credit with 0% IFSC withholding tax.",
    points: [
      "Subscribe to fractional 60–90 day trade notes backed by LEI-verified global importers.",
      "Inspect full 6-point Oracle attestation and SHA-256 digest before lifting secondary asks.",
      "Configure programmatic Auto-Invest mandates by credit rating, sector, and minimum yield floor.",
    ],
  },
  exporter: {
    label: "Indian MSME Exporters",
    headline: "Non-recourse USD export liquidity without collateral pledges.",
    points: [
      "Unlock working capital against verified overseas buyer invoices within hours of LEO clearance.",
      "Competitive ITFS price discovery across multiple GIFT City International Banking Units.",
      "Automated FEMA 270-day realization tracking aligned with DGFT and OBU Nostro settlement.",
    ],
  },
} as const;

const COMPLIANCE_PILLARS = [
  {
    title: "Non-Assumption of Credit Risk",
    detail:
      "Architected strictly as an API verification bridge and ITFS marketplace intermediary per IFSCA (Finance Company) Regulations, 2021.",
    icon: Scale,
  },
  {
    title: "AES-256 & TLS 1.3 Encryption",
    detail:
      "End-to-end encrypted trade document ingestion with role-based access control and immutable SHA-256 attestation digests.",
    icon: Lock,
  },
  {
    title: "FEMA & SWITS Telemetry",
    detail:
      "Continuous realization monitoring under the 270-day RBI FEMA ceiling alongside exportable SWITS regulatory activity logs.",
    icon: ShieldCheck,
  },
];

const FAQS = [
  {
    q: "Does TradeSync AI lend capital directly or hold credit risk on its balance sheet?",
    a: "No. TradeSync AI operates purely as a DeepTech verification oracle and ITFS syndication bridge. Lead financing is originated by licensed GIFT City IBUs, and secondary risk tranches are settled directly between IBUs and institutional investors.",
  },
  {
    q: "How does the 6-Point Risk Oracle prevent duplicate invoice financing?",
    a: "Every Trade Financing Unit (TFU) is fingerprinted using its ICEGATE Shipping Bill, GSTN IRN, and Bill of Lading identifiers into an immutable SHA-256 digest, blocking cross-lender double pledging before funding authorization.",
  },
  {
    q: "What regulatory safeguards apply for NRI Funds and Family Offices on the Secondary Exchange?",
    a: "All transactions execute within the IFSCA GIFT City IFSC framework with zero Indian withholding tax on IFSC-issued notes, full LEI corporate verification, and real-time OFAC/FATF AML screening.",
  },
  {
    q: "How quickly can a GIFT City IBU integrate the Risk Oracle API?",
    a: "Standard REST & webhook endpoints connect to existing IBU core banking and SWIFT MT798 flows within the IFSCA FinTech Sandbox, or desks can operate immediately via the TradeSync Terminal.",
  },
];

export function TradeSyncFrontier() {
  const [activePersona, setActivePersona] = useState<keyof typeof PERSONA_TABS>("ibu");
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const persona = PERSONA_TABS[activePersona];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100">
      {/* Section 1: Orbit Cards Hero Frontier */}
      <OrbitHero />

      {/* Section 2: Institutional Scale Proof & Ecosystem Bar */}
      <section className="border-y border-slate-800/90 bg-[#060B16] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { value: "$142.5M+", label: "Cross-Border Volume Cleared" },
              { value: "8.4 Days", label: "Average Capital Velocity" },
              { value: "6 / 6 Nodes", label: "Live Trade Oracle Coverage" },
              { value: "0% Tax", label: "IFSC Withholding Exemption" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-800 bg-[#0B1221] p-5"
              >
                <p className="font-mono text-2xl font-bold tracking-tight text-emerald-400 tabular-nums sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-xs font-medium text-slate-300">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-6">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Verified Data &amp; Clearing Rails
            </span>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-xs font-semibold text-slate-300">
              <span>IFSCA GIFT CITY</span>
              <span>ICEGATE CBIC</span>
              <span>SWIFT gpi</span>
              <span>GLEIF LEI</span>
              <span>MAERSK DCSA</span>
              <span>GSTN GSP</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: 6-Point Proof-of-Trade Risk Oracle Architecture */}
      <section id="oracle-flow" className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                6-Point International Risk Oracle
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-300">
                Before a single dollar of non-recourse liquidity is disbursed, TradeSync AI reconciles customs, logistics, banking intent, tax, and sanctions telemetry.
              </p>
            </div>
            <Link
              href="/terminal"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25"
            >
              <Cpu className="h-4 w-4" aria-hidden="true" />
              Test Live Oracle in Terminal
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ORACLE_NODES.map((node) => {
              const Icon = node.icon;
              return (
                <div
                  key={node.code}
                  className="rounded-xl border border-slate-800 bg-[#0B1221] p-5 transition-colors hover:border-emerald-500/40"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/12 text-emerald-400">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="rounded border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      [{node.status}]
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-white">
                    {node.code}. {node.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {node.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: ITFS 4-Step Lifecycle */}
      <section
        id="itfs-lifecycle"
        className="border-y border-slate-800/90 bg-[#060B16] px-4 py-16 sm:px-6"
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            How the ITFS Syndication Bridge Works
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            End-to-end automated workflow from Trade Financing Unit ingestion to 80/20 risk syndication under IFSCA guidelines.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-800 bg-[#0B1221] p-5"
              >
                <span className="font-mono text-xs font-bold text-emerald-400">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Persona-Based Infrastructure Modules */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-2xl border border-slate-800 bg-[#0B1221] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 md:flex-row md:items-center">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  Purpose-Built for Every ITFS Participant
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Select a participant desk to inspect capital efficiency and settlement workflows
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Participant Desk Selector"
                className="inline-flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-[#060B16] p-1"
              >
                {(Object.keys(PERSONA_TABS) as Array<keyof typeof PERSONA_TABS>).map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={activePersona === key}
                      onClick={() => setActivePersona(key)}
                      className={cn(
                        "min-h-9 rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer",
                        activePersona === key
                          ? "bg-emerald-500 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      )}
                    >
                      {PERSONA_TABS[key].label}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8 space-y-4">
                <h3 className="text-lg font-semibold text-white sm:text-xl">
                  {persona.headline}
                </h3>
                <ul className="space-y-2.5">
                  {persona.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-sm text-slate-300"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#060B16] p-5 lg:col-span-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                  Interactive Sandbox Ready
                </span>
                <p className="text-xs leading-relaxed text-slate-300">
                  Inspect live 6-point Oracle verification, secondary Bid/Ask spreads, and FEMA compliance logs inside the terminal.
                </p>
                <Link
                  href="/terminal"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
                >
                  <Landmark className="h-4 w-4" aria-hidden="true" />
                  Open Command Center
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Regulatory, Security & IFSCA Compliance Architecture */}
      <section
        id="regulatory"
        className="border-y border-slate-800/90 bg-[#060B16] px-4 py-16 sm:px-6"
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            IFSCA Regulatory &amp; Security Architecture
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Engineered to satisfy IFSCA ITFS operational guidelines, RBI FEMA repatriation triggers, and institutional infosec standards.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {COMPLIANCE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-slate-800 bg-[#0B1221] p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/12 text-emerald-400">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {pillar.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 7: Enterprise FAQ & Final Conversion Block */}
      <section id="enterprise-faq" className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Institutional &amp; Regulatory FAQ
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Key architecture, compliance, and risk-isolation answers for IBU risk committees
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-slate-800 bg-[#0B1221]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                        isOpen ? "rotate-180 text-emerald-400" : ""
                      )}
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-slate-800/80 px-5 py-4 text-xs leading-relaxed text-slate-300">
                      {item.a}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Final CTA Banner */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-500/35 bg-gradient-to-r from-[#0B1221] to-[#0F1E36] p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold text-white">
                Ready to inspect live cross-border risk syndication?
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                Launch the TradeSync AI GIFT City Terminal to ping the 6-Point Oracle and trade 90-day notes.
              </p>
            </div>
            <Link
              href="/terminal"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              Launch ITFS Terminal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
