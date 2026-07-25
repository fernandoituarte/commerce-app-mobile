import React, { useRef, useEffect, useState } from "react";
import {
  Alert,
  Animated,
  PanResponder,
  View,
  Text,
  Pressable,
  StyleSheet,
  type LayoutChangeEvent,
} from "react-native";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { fonts, spacing, typography, useTheme } from "@/core/theme";
import type { OrderItem } from "@/features/orders/types";
import { itemStatusColors } from "./itemStatusColors";

// Fallback before the row's real height is measured via onLayout — the
// delete button is square (width === row height), so REVEAL_WIDTH tracks
// the measured height instead of a fixed constant.
const DEFAULT_REVEAL_WIDTH = 64;
const SWIPE_THRESHOLD = 40;

interface SwipeableItemRowProps {
  item: OrderItem;
  canWrite: boolean;
  canEditItems: boolean;
  isPending: boolean;
  onEditItem: () => void;
  onDelete: () => void;
}

export function SwipeableItemRow({
  item,
  canWrite,
  canEditItems,
  isPending,
  onEditItem,
  onDelete,
}: SwipeableItemRowProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  const translateX = useRef(new Animated.Value(0)).current;
  const isOpen = useRef(false);
  const canEditRef = useRef(canWrite && canEditItems);
  // Delete button is square: width === measured row height. Read via ref
  // inside the PanResponder callbacks (created once) so they always see the
  // latest measured value instead of a stale closure.
  const revealWidthRef = useRef(DEFAULT_REVEAL_WIDTH);
  const [revealWidth, setRevealWidth] = useState(DEFAULT_REVEAL_WIDTH);

  useEffect(() => {
    canEditRef.current = canWrite && canEditItems;
  }, [canWrite, canEditItems]);

  const handleRowLayout = (e: LayoutChangeEvent) => {
    const height = Math.round(e.nativeEvent.layout.height);
    if (height > 0 && height !== revealWidthRef.current) {
      revealWidthRef.current = height;
      setRevealWidth(height);
    }
  };

  const snapTo = (toValue: number) => {
    isOpen.current = toValue !== 0;
    Animated.spring(translateX, {
      toValue,
      useNativeDriver: true,
      bounciness: 3,
    }).start();
  };

  const closeRow = () => snapTo(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, { dx, dy }) =>
        canEditRef.current &&
        Math.abs(dx) > 8 &&
        Math.abs(dx) > Math.abs(dy) * 1.5,
      // Once we've claimed the gesture, don't let the parent ScrollView take
      // it back mid-swipe — without this, RN's default behavior hands the
      // responder back as soon as it sees any vertical movement, which is
      // what made the swipe feel like it kept cancelling itself.
      onPanResponderTerminationRequest: () => false,
      // Android: also stop the ScrollView's native responder from activating
      // in parallel while we're tracking this gesture.
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: () => {
        const base = isOpen.current ? -revealWidthRef.current : 0;
        translateX.setOffset(base);
        translateX.setValue(0);
      },
      onPanResponderMove: (_, { dx }) => {
        const w = revealWidthRef.current;
        const base = isOpen.current ? -w : 0;
        const clamped = Math.min(0, Math.max(base + dx, -w));
        translateX.setValue(clamped - base);
      },
      onPanResponderRelease: (_, { dx, vx }) => {
        translateX.flattenOffset();
        const w = revealWidthRef.current;
        const wasOpen = isOpen.current;
        const effective = (wasOpen ? -w : 0) + dx;
        if (!wasOpen && (effective < -SWIPE_THRESHOLD || vx < -0.5)) {
          snapTo(-w);
        } else if (
          wasOpen &&
          (effective > -w + SWIPE_THRESHOLD || vx > 0.3)
        ) {
          snapTo(0);
        } else {
          snapTo(wasOpen ? -w : 0);
        }
      },
      onPanResponderTerminate: () => {
        translateX.flattenOffset();
        snapTo(0);
      },
    }),
  ).current;

  const handleDeletePress = () => {
    Alert.alert(
      t("pos.detail.item.delete.title"),
      t("pos.detail.item.delete.message", { name: item.name }),
      [
        {
          text: t("pos.detail.item.delete.cancel"),
          style: "cancel",
          onPress: closeRow,
        },
        {
          text: t("pos.detail.item.delete.confirm"),
          style: "destructive",
          onPress: () => {
            closeRow();
            onDelete();
          },
        },
      ],
    );
  };

  const canInteract = canWrite && canEditItems && !isPending;
  const statusColors = item.status ? itemStatusColors(item.status, theme) : null;

  const rightSide = () => (
    <View style={styles.rightSide}>
      {statusColors && (
        <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
          <Text style={[styles.statusBadgeText, { color: statusColors.text }]}>
            {t(`pos.detail.itemStatus.${item.status}`)}
          </Text>
        </View>
      )}
      <Text style={[styles.price, styles.tabularNums, { color: theme.text }]}>
        ${item.total.toFixed(2)}
      </Text>
    </View>
  );

  return (
    <View style={styles.container} onLayout={handleRowLayout}>
      <View
        style={[
          styles.deleteBack,
          { width: revealWidth, backgroundColor: theme.dangerSoft },
        ]}
      >
        <Pressable
          onPress={handleDeletePress}
          style={styles.deleteBtn}
          disabled={!canInteract}
          hitSlop={4}
        >
          <Ionicons name="trash-outline" size={22} color={theme.danger} />
        </Pressable>
      </View>

      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.animatedRow,
          { backgroundColor: theme.bg, transform: [{ translateX }] },
        ]}
      >
        <Pressable
          onPress={
            canInteract
              ? () => {
                  closeRow();
                  onEditItem();
                }
              : undefined
          }
          style={({ pressed }) => [
            styles.rowPressable,
            { borderBottomColor: theme.divider },
            pressed && canInteract && { opacity: 0.7 },
          ]}
        >
          <View style={styles.info}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
              {item.name}
            </Text>
            {item.extras.length > 0 && (
              <Text
                style={[typography.caption, { color: theme.textMuted }]}
                numberOfLines={1}
              >
                + {item.extras.map((e) => e.name).join(", ")}
              </Text>
            )}
            {item.removedIngredients.length > 0 && (
              <Text
                style={[typography.caption, { color: theme.danger }]}
                numberOfLines={1}
              >
                — {item.removedIngredients.map((r) => r.name).join(", ")}
              </Text>
            )}
            <Text style={[styles.qty, { color: theme.textFaint }]}>
              x{item.quantity}
            </Text>
          </View>
          {rightSide()}
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: "hidden" },
  deleteBack: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  deleteBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  animatedRow: { backgroundColor: "transparent" },
  rowPressable: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 13,
    gap: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 14, lineHeight: 18, fontFamily: fonts.bold },
  qty: { fontSize: 11, lineHeight: 14, fontFamily: fonts.medium },
  rightSide: { alignItems: "flex-end", gap: 6 },
  price: { fontSize: 13, lineHeight: 16, fontFamily: fonts.semiBold },
  tabularNums: { fontVariant: ["tabular-nums"] },
  statusBadge: {
    height: 24,
    paddingHorizontal: 10,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadgeText: { fontSize: 12, lineHeight: 14, fontFamily: fonts.bold },
});
