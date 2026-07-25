import { OrderItemStatus, OrderStatus, type OrderItem } from "../types";

// Keeps order.status in sync with whether every item has been sent to the
// kitchen — the POS never lets the user set this manually, it's a pure
// function of the item list.
//
//   - Any item still NEW (unsent)              → PENDING
//   - All items SENT_TO_KITCHEN / PREPARED     → IN_PROGRESS
//
// Only toggles between these two "live" statuses; READY/COMPLETED/CANCELLED/
// REOPENED are left untouched (adding/removing/sending items has no defined
// meaning there, and admin dashboards may have set them intentionally).
export function deriveOrderStatus(
  items: OrderItem[],
  currentStatus: string,
): OrderStatus | null {
  if (
    currentStatus !== OrderStatus.PENDING &&
    currentStatus !== OrderStatus.IN_PROGRESS
  ) {
    return null;
  }
  // An order with no items left has nothing to be "in progress" about —
  // leave its status alone rather than force IN_PROGRESS.
  if (items.length === 0) return null;

  const hasUnsentItems = items.some((i) => i.status === OrderItemStatus.NEW);
  const nextStatus = hasUnsentItems ? OrderStatus.PENDING : OrderStatus.IN_PROGRESS;

  return nextStatus === currentStatus ? null : nextStatus;
}
