"use client";

import React, { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import {
  INITIAL_AUTO_INVEST_RULES,
  INITIAL_COMPLIANCE_LEDGER,
  INITIAL_ORDER_BOOK_ASSETS,
  INITIAL_SECONDARY_NOTES,
  INITIAL_TICKER_EVENTS,
} from "@/data/mockData";
import { formatCompactUSD, formatUSD } from "@/lib/utils";
import type {
  AutoInvestRule,
  ComplianceAuditEntry,
  OrderBookAsset,
  SecondaryMarketOrder,
  TerminalTab,
} from "@/types/tradesync";

export interface TradeSyncContextValue {
  state: {
    activeTab: TerminalTab;
    liveFeedEnabled: boolean;
    tickerPaused: boolean;
    usdInr: number;
    eurUsd: number;
    usdInrDelta: number;
    eurUsdDelta: number;
    totalVolumeM: number;
    capitalVelocityDays: number;
    arbitrageSpreadPct: number;
    fillRatePct: number;
    assets: OrderBookAsset[];
    selectedAssetId: string | null;
    secondaryOrders: SecondaryMarketOrder[];
    autoInvestRules: AutoInvestRule[];
    auditEntries: ComplianceAuditEntry[];
    tickerEvents: string[];
    bannerMessage: string | null;
  };
  actions: {
    setActiveTab: (tab: TerminalTab) => void;
    toggleLiveFeed: () => void;
    toggleTickerPause: () => void;
    openOracleAssessment: (assetId: string) => void;
    closeOracleAssessment: () => void;
    markOracleVerified: (assetId: string, score: number, sha256: string) => void;
    authorizeNonRecourseFunding: (
      assetId: string,
      score: number,
      sha256: string
    ) => void;
    executeSecondarySubscription: (orderId: string, amountUsd: number) => void;
    toggleAutoInvestRule: (ruleId: string) => void;
  };
  meta: {
    activeOracleAsset: OrderBookAsset | null;
    pendingOracleCount: number;
    openExchangeOrdersCount: number;
    auditCount: number;
  };
}

const TradeSyncContext = createContext<TradeSyncContextValue | null>(null);

export function useTradeSync(): TradeSyncContextValue {
  const ctx = use(TradeSyncContext);
  if (!ctx) {
    throw new Error("useTradeSync must be used inside TradeSyncProvider");
  }
  return ctx;
}

export function TradeSyncProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<TerminalTab>("command");
  const [liveFeedEnabled, setLiveFeedEnabled] = useState<boolean>(true);
  const [tickerPaused, setTickerPaused] = useState<boolean>(false);

  const [usdInr, setUsdInr] = useState<number>(84.425);
  const [eurUsd, setEurUsd] = useState<number>(1.0548);
  const [usdInrDelta, setUsdInrDelta] = useState<number>(0.042);
  const [eurUsdDelta, setEurUsdDelta] = useState<number>(-0.0014);

  const [totalVolumeM, setTotalVolumeM] = useState<number>(142.5);
  const [capitalVelocityDays] = useState<number>(8.4);
  const [arbitrageSpreadPct, setArbitrageSpreadPct] = useState<number>(4.2);
  const [fillRatePct, setFillRatePct] = useState<number>(94);

  const [assets, setAssets] = useState<OrderBookAsset[]>(
    INITIAL_ORDER_BOOK_ASSETS
  );
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  const [secondaryOrders, setSecondaryOrders] = useState<
    SecondaryMarketOrder[]
  >(INITIAL_SECONDARY_NOTES);
  const [autoInvestRules, setAutoInvestRules] = useState<AutoInvestRule[]>(
    INITIAL_AUTO_INVEST_RULES
  );
  const [auditEntries, setAuditEntries] = useState<ComplianceAuditEntry[]>(
    INITIAL_COMPLIANCE_LEDGER
  );
  const [tickerEvents, setTickerEvents] = useState<string[]>(
    INITIAL_TICKER_EVENTS
  );
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Live market FX and yield telemetry pulse
  useEffect(() => {
    if (!liveFeedEnabled) return;
    const timer = setInterval(() => {
      const fxJitter = (Math.random() - 0.5) * 0.008;
      const eurJitter = (Math.random() - 0.5) * 0.0006;

      setUsdInr((prev) => Number((prev + fxJitter).toFixed(4)));
      setEurUsd((prev) => Number((prev + eurJitter).toFixed(4)));
      setUsdInrDelta((prev) => Number((prev + fxJitter).toFixed(4)));
      setEurUsdDelta((prev) => Number((prev + eurJitter).toFixed(4)));

      setSecondaryOrders((prev) =>
        prev.map((order, idx) => {
          if (idx > 1) return order;
          const shift = (Math.random() - 0.5) * 0.02;
          const nextBidYield = Number(
            Math.max(10.8, order.bidYieldPct + shift).toFixed(2)
          );
          return {
            ...order,
            bidYieldPct: nextBidYield,
            askYieldPct: Number((nextBidYield + 0.15).toFixed(2)),
          };
        })
      );

      setArbitrageSpreadPct((prev) =>
        Number(
          Math.min(4.4, Math.max(4.1, prev + (Math.random() - 0.5) * 0.04)).toFixed(2)
        )
      );
    }, 2800);

    return () => clearInterval(timer);
  }, [liveFeedEnabled]);

  // Terminal keyboard shortcuts: 1, 2, 3 to switch views when not typing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (selectedAssetId) return;
      if (e.key === "1") setActiveTab("command");
      if (e.key === "2") setActiveTab("exchange");
      if (e.key === "3") setActiveTab("compliance");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedAssetId]);

  const pushBanner = useCallback((msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => {
      setBannerMessage((prev) => (prev === msg ? null : prev));
    }, 5000);
  }, []);

  const toggleLiveFeed = useCallback(() => {
    setLiveFeedEnabled((prev) => !prev);
  }, []);

  const toggleTickerPause = useCallback(() => {
    setTickerPaused((prev) => !prev);
  }, []);

  const openOracleAssessment = useCallback((assetId: string) => {
    setSelectedAssetId(assetId);
  }, []);

  const closeOracleAssessment = useCallback(() => {
    setSelectedAssetId(null);
  }, []);

  const markOracleVerified = useCallback(
    (assetId: string, score: number, sha256: string) => {
      let targetFaceUsd = 0;
      setAssets((prev) =>
        prev.map((item) => {
          if (item.assetId !== assetId) return item;
          targetFaceUsd = item.faceValueUsd;
          if (item.status === "Funded & Syndicated") return item;
          return {
            ...item,
            oracleRiskScore: score,
            sha256Hash: sha256,
            status: "Oracle Verified",
          };
        })
      );

      const nowUtc =
        new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
      setAuditEntries((prev) => {
        const exists = prev.some(
          (e) =>
            e.assetId === assetId &&
            e.eventType === "6-Point Oracle Attestation"
        );
        if (exists) return prev;
        return [
          {
            id: `AUD-${4100 + prev.length}`,
            timestampUtc: nowUtc,
            assetId,
            eventType: "6-Point Oracle Attestation",
            actor: "TradeSync 6-Point Oracle Engine",
            nodesPassed: "6/6 (ICEGATE, AIS, SWIFT, LEI, GSTN, OFAC)",
            sha256Hash: sha256,
            femaRule: "IFSCA Sandbox-ITFS-2026",
            amountUsd: targetFaceUsd || 250000,
          },
          ...prev,
        ];
      });
    },
    []
  );

  const authorizeNonRecourseFunding = useCallback(
    (assetId: string, score: number, sha256: string) => {
      const target = assets.find((a) => a.assetId === assetId);
      if (!target) return;

      const syndicatedUsd = Math.round(target.faceValueUsd * 0.8);

      setAssets((prev) =>
        prev.map((item) =>
          item.assetId === assetId
            ? {
                ...item,
                oracleRiskScore: score,
                sha256Hash: sha256,
                status: "Funded & Syndicated",
                syndicatedPct: 80,
              }
            : item
        )
      );

      setTotalVolumeM((prev) =>
        Number((prev + target.faceValueUsd / 1_000_000).toFixed(2))
      );
      setFillRatePct((prev) => Math.min(99, Number((prev + 0.5).toFixed(1))));

      const newNoteId = `SEC-${target.assetId}`;
      setSecondaryOrders((prev) => {
        if (prev.some((o) => o.id === newNoteId)) return prev;
        const newOrder: SecondaryMarketOrder = {
          id: newNoteId,
          noteCode: `TS-${target.assetId.slice(-4)}-${target.tenorDays}D`,
          title: `${target.exporter.split(" ")[0]} ${target.tenorDays}-Day Note`,
          sector: target.sector,
          rating: target.rating,
          tenorDays: target.tenorDays,
          bidYieldPct: Number((target.discountYieldPct - 0.15).toFixed(2)),
          askYieldPct: target.discountYieldPct,
          bidPricePct: 97.18,
          askPricePct: 97.14,
          availableUsd: syndicatedUsd,
          totalSizeUsd: syndicatedUsd,
          sha256Short: `0x${sha256.slice(0, 4).toUpperCase()}...${sha256.slice(-4).toUpperCase()}`,
          originatorIbu: "Standard Chartered IBU",
        };
        return [newOrder, ...prev];
      });

      const nowUtc =
        new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
      setAuditEntries((prev) => [
        {
          id: `AUD-${4100 + prev.length}`,
          timestampUtc: nowUtc,
          assetId,
          eventType: "Non-Recourse Funding Authorized",
          actor: "Standard Chartered IBU - GIFT City",
          nodesPassed: "6/6 (ICEGATE, AIS, SWIFT, LEI, GSTN, OFAC)",
          sha256Hash: sha256,
          femaRule: "FEMA Reg 9(1) • IFSCA ITFS Sec 14",
          amountUsd: target.faceValueUsd,
        },
        ...prev,
      ]);

      setTickerEvents((prev) => [
        `SYS-ALERT: ${formatCompactUSD(syndicatedUsd)} ${target.assetId} (${target.exporter}) cleared & listed @ ${target.discountYieldPct.toFixed(1)}% Yield`,
        ...prev,
      ]);

      setSelectedAssetId(null);
      pushBanner(
        `Authorized non-recourse funding for ${target.assetId} (${formatUSD(target.faceValueUsd)}). 80% tranche (${formatUSD(syndicatedUsd)}) listed on Syndication Exchange.`
      );
    },
    [assets, pushBanner]
  );

  const executeSecondarySubscription = useCallback(
    (orderId: string, amountUsd: number) => {
      const order = secondaryOrders.find((o) => o.id === orderId);
      if (!order) return;

      setSecondaryOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, availableUsd: Math.max(0, o.availableUsd - amountUsd) }
            : o
        )
      );

      const nowUtc =
        new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
      setAuditEntries((prev) => [
        {
          id: `AUD-${4100 + prev.length}`,
          timestampUtc: nowUtc,
          assetId: order.noteCode,
          eventType: "Secondary Tranche Settled",
          actor: "NRI Fund Alpha / GIFT Clearing",
          nodesPassed: "6/6 (Pre-Verified Proof-of-Trade)",
          sha256Hash: `${order.sha256Short.replace("0x", "")}${"a4f9c210e8b3714d".repeat(3)}`,
          femaRule: "IFSC Authority (ITFS) Secondary Clearing",
          amountUsd,
        },
        ...prev,
      ]);

      setTickerEvents((prev) => [
        `EXCHANGE-FILL: ${formatCompactUSD(amountUsd)} ${order.noteCode} subscribed @ ${order.askYieldPct.toFixed(2)}% Yield`,
        ...prev,
      ]);
    },
    [secondaryOrders]
  );

  const toggleAutoInvestRule = useCallback((ruleId: string) => {
    setAutoInvestRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    );
  }, []);

  const activeOracleAsset = useMemo(
    () => assets.find((item) => item.assetId === selectedAssetId) ?? null,
    [assets, selectedAssetId]
  );

  const pendingOracleCount = useMemo(
    () => assets.filter((a) => a.status !== "Funded & Syndicated").length,
    [assets]
  );

  const openExchangeOrdersCount = useMemo(
    () => secondaryOrders.filter((o) => o.availableUsd > 0).length,
    [secondaryOrders]
  );

  const value: TradeSyncContextValue = {
    state: {
      activeTab,
      liveFeedEnabled,
      tickerPaused,
      usdInr,
      eurUsd,
      usdInrDelta,
      eurUsdDelta,
      totalVolumeM,
      capitalVelocityDays,
      arbitrageSpreadPct,
      fillRatePct,
      assets,
      selectedAssetId,
      secondaryOrders,
      autoInvestRules,
      auditEntries,
      tickerEvents,
      bannerMessage,
    },
    actions: {
      setActiveTab,
      toggleLiveFeed,
      toggleTickerPause,
      openOracleAssessment,
      closeOracleAssessment,
      markOracleVerified,
      authorizeNonRecourseFunding,
      executeSecondarySubscription,
      toggleAutoInvestRule,
    },
    meta: {
      activeOracleAsset,
      pendingOracleCount,
      openExchangeOrdersCount,
      auditCount: auditEntries.length,
    },
  };

  return (
    <TradeSyncContext.Provider value={value}>
      {children}
    </TradeSyncContext.Provider>
  );
}
