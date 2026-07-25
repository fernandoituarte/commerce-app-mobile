import { PaginationParams } from "@/shared/types";

// ─── Cash Session Types ────────────────────────────────────────────
// All money fields are integers in minor units (cents), matching the
// payments feature's convention — divide by 100 before display.

export enum CashSessionStatus {
  OPEN = "OPEN",
  CLOSED = "CLOSED",
}

export interface CashSession {
  id: string;
  organizationId: string;
  status: CashSessionStatus;
  openedBy: string;
  openedAt: string;
  openingCash: number;
  closedBy: string | null;
  closedAt: string | null;
  countedCash: number | null;
  expectedCash: number | null;
  discrepancy: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Only present on the response of the close() call — how expectedCash was derived. */
export interface CashSessionCloseSummary {
  cashTotal: number;
  unclassifiedTotal: number;
  unclassifiedCount: number;
  hasCashMethodConfigured: boolean;
}

export interface ClosedCashSession extends CashSession {
  cashSummary: CashSessionCloseSummary;
}

export interface CashSessions {
  items: CashSession[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  hasMore: boolean;
}

export interface CashSessionParams extends PaginationParams {
  status?: CashSessionStatus;
}

export interface OpenCashSessionDto {
  /** Integer minor units (cents). */
  openingCash: number;
}

export interface CloseCashSessionDto {
  /** Integer minor units (cents). */
  countedCash: number;
  notes?: string;
}

export interface PaymentMethodTotal {
  paymentMethodId: string | null;
  paymentMethodName: string;
  isCash: boolean;
  totalAmount: number;
  paymentCount: number;
}

export interface PaymentTotalsByMethod {
  totals: PaymentMethodTotal[];
  grandTotal: number;
  totalPayments: number;
  cashTotal: number;
  unclassifiedTotal: number;
  unclassifiedCount: number;
  hasCashMethodConfigured: boolean;
}

export interface CashSessionReport {
  session: CashSession;
  window: { from: string; to: string };
  orders: {
    totalOrders: number;
    cancelledOrders: number;
    completedOrders: number;
  };
  payments: PaymentTotalsByMethod;
}
