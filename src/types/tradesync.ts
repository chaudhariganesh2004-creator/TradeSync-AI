export type TerminalTab = "command" | "exchange" | "compliance";

export type AssetStatus =
  | "Pending Oracle"
  | "Oracle Verified"
  | "Funded & Syndicated";

export type OracleBadgeTag =
  | "MATCHED"
  | "ON-ROUTE"
  | "VERIFIED"
  | "CLEARED"
  | "SAFE";

export interface OracleCheckNode {
  id: "icegate" | "shipping" | "swift" | "lei" | "gstin" | "ofac";
  nodeName: string;
  endpointLabel: string;
  validatingText: string;
  verifiedDetail: string;
  tag: OracleBadgeTag;
  latencyMs: number;
}

export interface OrderBookAsset {
  assetId: string;
  globalBuyer: string;
  buyerLei: string;
  buyerCountry: string;
  exporter: string;
  exporterGstin: string;
  sector: string;
  rating: string;
  faceValueUsd: number;
  discountYieldPct: number;
  tenorDays: number;
  oracleRiskScore: number | null;
  status: AssetStatus;
  shippingBillNo: string;
  vesselBlNo: string;
  swiftRef: string;
  sha256Hash?: string;
  syndicatedPct: number;
}

export interface LiquiditySeriesPoint {
  date: string;
  originationM: number;
  secondaryDemandM: number;
  avgSpreadBps: number;
}

export interface HeatmapCell {
  sector: string;
  corridor: string;
  fillPct: number;
  volumeM: number;
}

export interface SecondaryMarketOrder {
  id: string;
  noteCode: string;
  title: string;
  sector: string;
  rating: string;
  tenorDays: number;
  bidYieldPct: number;
  askYieldPct: number;
  bidPricePct: number;
  askPricePct: number;
  availableUsd: number;
  totalSizeUsd: number;
  sha256Short: string;
  originatorIbu: string;
}

export interface AutoInvestRule {
  id: string;
  label: string;
  mandate: string;
  minRating: string;
  targetYieldFloor: number;
  maxAllocationUsd: number;
  enabled: boolean;
  matchedCount: number;
}

export interface ComplianceAuditEntry {
  id: string;
  timestampUtc: string;
  assetId: string;
  eventType:
    | "6-Point Oracle Attestation"
    | "Non-Recourse Funding Authorized"
    | "Secondary Tranche Settled"
    | "FEMA Repatriation Check";
  actor: string;
  nodesPassed: string;
  sha256Hash: string;
  femaRule: string;
  amountUsd: number;
}

export interface FemaLimitMetric {
  id: string;
  title: string;
  currentLabel: string;
  limitLabel: string;
  utilizationPct: number;
  status: "COMPLIANT" | "MONITORED";
  regulationRef: string;
}
