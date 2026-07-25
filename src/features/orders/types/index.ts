import { PaginationParams } from "@/shared/types";

// ─── Order Types ─────────────────────────────────────────────────

export interface Orders {
  items: Order[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  hasMore: boolean;
}

export enum VoidReason {
  CUSTOMER_REQUEST = "CUSTOMER_REQUEST",
  KITCHEN_ERROR    = "KITCHEN_ERROR",
  OUT_OF_STOCK     = "OUT_OF_STOCK",
  DUPLICATE        = "DUPLICATE",
  OTHER            = "OTHER",
}

export enum OrderType {
  DINE_IN = "DINE_IN",
  TAKEAWAY = "TAKEAWAY",
  DELIVERY = "DELIVERY",
}

export interface Order {
  id: string;
  organizationId: string;
  userId?: string;
  status: string;
  currency: string;
  subtotal: number;
  total: number;
  customerId?: string | null;
  customerName?: string;
  customerPhone?: string | null;
  customerAddress?: string | null;
  customerEmail?: string | null;
  orderNumber: number;
  orderType: OrderType;
  tableId?: string | null;
  partySize?: number | null;
  paymentStatus: string;
  voidReason?: VoidReason | null;
  voidReasonDetails?: string | null;
  /** ISO datetime. Null means "as soon as possible" (unscheduled). */
  scheduledFor?: string | null;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  total: number;
  status: OrderItemStatus;
  extras: OrderItemExtra[];
  removedIngredients: OrderItemRemovedIngredient[];
  /** Backend snapshot from the product's category at the time the item was added. */
  countsTowardKitchenCapacity: boolean;
}

export interface OrderItemExtra {
  id:       string;
  /** The originating product extra's UUID — exposed once the backend adds extraId to mapOrderResponse */
  extraId:  string;
  name:     string;
  price:    number;
  quantity: number;
  total:    number;
}

export interface OrderItemRemovedIngredient {
  id:           string;
  /** The originating product ingredient's UUID — exposed once the backend adds ingredientId to mapOrderResponse */
  ingredientId: string;
  name:         string;
}

export interface CreatePosOrderDto {
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerEmail?: string;
  orderType?: OrderType;
  tableId?: string;
  partySize?: number;
  /** ISO datetime. Omit for an unscheduled ("now") order. */
  scheduledFor?: string;
}

export interface CreateOrderDto {
  customerName?: string;
  items: CreateOrderItemDto[];
  /** ISO datetime. Omit for an unscheduled ("now") order. */
  scheduledFor?: string;
}

export interface CreateOrderItemDto {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  extras?: CreateOrderItemExtraDto[];
  removedIngredients?: CreateOrderItemRemovedIngredientDto[];
}

export interface CreateOrderItemExtraDto {
  extraId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CreateOrderItemRemovedIngredientDto {
  ingredientId: string;
  ingredientName: string;
}

export interface UpdateOrderDto {
  status?: string;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerEmail?: string;
  voidReason?: VoidReason;
  voidReasonDetails?: string;
  /** ISO datetime, or null to clear scheduling back to "as soon as possible". */
  scheduledFor?: string | null;
}

export interface AvailableSlot {
  /** ISO datetime for this slot's start. */
  time: string;
  remainingCapacity: number;
  isFull: boolean;
}

export interface UpdateOrderItemQuantityDto {
  quantity: number;
}

export interface UpdateOrderItemFullDto {
  quantity?: number;
  extras?: CreateOrderItemExtraDto[];
  removedIngredients?: CreateOrderItemRemovedIngredientDto[];
}

export enum Currency {
  Eur = "eur",
  Usd = "usd",
  Uyu = "uyu",
  Mxn = "mxn",
}

export enum PaymentStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}

export enum OrderItemStatus {
  NEW = "NEW",
  SENT_TO_KITCHEN = "SENT_TO_KITCHEN",
  PREPARED = "PREPARED",
}

export enum OrderStatus {
  PENDING = "PENDING",
  IN_PROGRESS = "IN_PROGRESS",
  READY = "READY",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  REOPENED = "REOPENED",
}

// The four statuses that represent live, actionable work in the POS.
// COMPLETED and CANCELLED are intentionally excluded — they belong in the
// organization dashboard view only.
export const POS_ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.IN_PROGRESS,
  OrderStatus.READY,
  OrderStatus.REOPENED,
];

// The default status filter for the organization dashboard ("all" selection).
// Currently undefined so the backend returns every status for the org.
// When the ARCHIVED status is added (cash-register close), replace undefined
// with an explicit array of all non-archived statuses so that archived orders
// are excluded from the dashboard default and routed to their own view.
export const DASHBOARD_DEFAULT_ORDER_STATUSES: OrderStatus[] | undefined = undefined;

export interface OrderParams extends PaginationParams {
  userId?: string;
  status?: OrderStatus | OrderStatus[];
}
