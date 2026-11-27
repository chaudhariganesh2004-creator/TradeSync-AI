export type UserRole = "lead_financier" | "global_investor" | "msme_exporter";

export type InvoiceStatus =
  | "Pending Oracle"
  | "Oracle Verified"
  | "Funded & Syndicated"
  | "Under Compliance Review";

export interface OracleNodeStep {
  id: "icegate" | "gstin" | "bol" | "erp";
  label: string;
  loadingText: string;
  verifiedDetail: string;
  latencyMs: number;
}

export interface InvoiceRecord {
  id: string;
  exporter: string;
  exporterGstin: string;
  exporterCity: string;
  foreignBuyer: string;
  buyerCountry: string;
  valueUsd: number;
  tenorDays: number;
  aiRiskScore: number | null;
  riskTier: string;
  status: InvoiceStatus;
  shippingBillNo: string;
  billOfLadingNo: string;
  hsCode: string;
  proofHash?: string;
  expectedYieldPct: number;
  submittedAt: string;
}

export interface SyndicatedNote {
  id: string;
  title: string;
  series: string;
  sector: string;
  exporter: string;
  originatorBank: string;
  tenorDays: number;
  yieldPct: number;
  totalTrancheUsd: number;
  remainingAllocationUsd: number;
  riskScore: number;
  proofHash: string;
  maturityDate: string;
  rating: string;
}

export interface InvestorHolding {
  id: string;
  noteId: string;
  title: string;
  allocatedUsd: number;
  yieldPct: number;
  tenorDays: number;
  maturityDate: string;
  proofHash: string;
  acquiredAt: string;
}

export type ExporterStage = "uploaded" | "verified" | "funded" | "disbursed";

export interface ExporterSubmission {
  id: string;
  buyerName: string;
  buyerCountry: string;
  amountUsd: number;
  tenorDays: number;
  shippingBillNo: string;
  fileName: string;
  submittedDate: string;
  stage: ExporterStage;
  proofHash?: string;
  disbursedAmountUsd?: number;
}

export interface TelemetryChartPoint {
  date: string;
  volumeVerifiedM: number;
  fraudBlockedM: number;
  fraudIncidents: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  roleScope: UserRole | "all";
  type: "oracle" | "syndication" | "settlement";
  read: boolean;
}
