import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { STATUSES, type ApplicationStatus } from "../schemas/applicationSchema";
import { colors, radius, spacing, statusColors } from "../theme/theme";

/** "All" plus one option per status. */
export type StatusFilter = "All" | ApplicationStatus;

export const FILTERS: StatusFilter[] = ["All", ...STATUSES];

type FilterBarProps = {
  selected: StatusFilter;
  onSelect: (filter: StatusFilter) => void;
};

/** The row of filter buttons above the list. */
export function FilterBar({ selected, onSelect }: FilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {FILTERS.map((filter) => {
        const isSelected = filter === selected;
        const activeColor = filter === "All" ? colors.primary : statusColors[filter];

        return (
          <Pressable
            key={filter}
            onPress={() => onSelect(filter)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => [
              styles.chip,
              isSelected && { backgroundColor: activeColor, borderColor: activeColor },
              pressed && styles.chipPressed,
            ]}
          >
            <Text style={[styles.label, isSelected && styles.labelSelected]}>{filter}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipPressed: {
    opacity: 0.7,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  labelSelected: {
    color: "#FFFFFF",
  },
});
