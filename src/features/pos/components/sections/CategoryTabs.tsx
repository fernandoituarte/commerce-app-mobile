import React from "react";
import { ScrollView, Pressable, Text, View, StyleSheet } from "react-native";
import { fonts, radius, spacing, typography, useTheme } from "@/core/theme";

interface IdName {
  id: string;
  name: string;
}

interface CategoryTabsProps {
  categories: IdName[];
  selectedId: string;
  onSelect: (id: string) => void;
  tags: IdName[];
  selectedTagId: string;
  onSelectTag: (tagId: string) => void;
  allLabel?: string;
}

export function CategoryTabs({
  categories,
  selectedId,
  onSelect,
  tags,
  selectedTagId,
  onSelectTag,
  allLabel = "All",
}: CategoryTabsProps) {
  const theme = useTheme();

  return (
    <View>
      {/* Category tabs (primary) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
        bounces={false}
      >
        <Pressable
          onPress={() => { onSelect("all"); onSelectTag("all"); }}
          style={({ pressed }) => [
            styles.tab,
            {
              backgroundColor: selectedId === "all" ? theme.primary : theme.surface,
              borderColor: selectedId === "all" ? theme.primary : theme.border,
            },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Text
            style={[
              typography.bodySm,
              { color: selectedId === "all" ? "#fff" : theme.textMuted, fontFamily: fonts.bold },
            ]}
          >
            {allLabel}
          </Text>
        </Pressable>

        {categories.map((cat) => {
          const active = selectedId === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => { onSelect(cat.id); onSelectTag("all"); }}
              style={({ pressed }) => [
                styles.tab,
                {
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.border,
                },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text
                style={[
                  typography.bodySm,
                  { color: active ? "#fff" : theme.text, fontFamily: fonts.bold },
                ]}
              >
                {cat.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Tag chips (secondary filter) — row always renders, even with 0 tags,
          so the category row above never shifts/grows depending on tag count. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.subRow}
        style={styles.subRowContainer}
        bounces={false}
      >
        {tags.map((tag) => {
          const active = selectedTagId === tag.id;
          return (
            <Pressable
              key={tag.id}
              onPress={() => onSelectTag(tag.id)}
              style={[
                styles.subChip,
                {
                  backgroundColor: active ? theme.primarySoft : "transparent",
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  { color: active ? theme.primary : theme.text, fontFamily: fonts.semiBold },
                ]}
              >
                {tag.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  // Fixed height = subChip height (paddingVertical 5*2 + caption lineHeight 16 = 26)
  // + subRow's paddingBottom (spacing.sm = 8). Keeps the row from collapsing
  // when the selected category has 0 tags.
  subRowContainer: {
    height: 34,
  },
  subRow: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
  },
  subChip: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
