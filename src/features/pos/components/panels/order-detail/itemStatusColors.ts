import type { Theme } from "@/core/theme";
import { OrderItemStatus } from "@/features/orders/types";

export function itemStatusColors(
  status: OrderItemStatus,
  theme: Theme,
): { bg: string; text: string } {
  switch (status) {
    case OrderItemStatus.NEW:
      return { bg: theme.infoSoft, text: theme.info };
    case OrderItemStatus.SENT_TO_KITCHEN:
      return { bg: theme.accentSoft, text: theme.accentText };
    case OrderItemStatus.PREPARED:
      return { bg: theme.successSoft, text: theme.success };
    default:
      return { bg: theme.surface, text: theme.textMuted };
  }
}
