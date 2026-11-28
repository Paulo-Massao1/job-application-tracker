import { Pressable, StyleSheet, Text, View } from "react-native";

import { STATUSES, type ApplicationStatus } from "../schemas/applicationSchema";
import { colors, radius, spacing, statusColors } from "../theme/theme";

type StatusPickerProps = {
  value: ApplicationStatus;
  onChange: (status: ApplicationStatus) => void;
  error?: string;
};

/** The four status buttons used by the form; the selected one is filled in. */
export function StatusPicker({ value, onChange, error }: StatusPickerProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Status</Text>

      <View style={styles.row}>
        {STATUSES.map((status) => {
          const isSelected = status === value;

          return (
            <Pressable
              key={status}
              onPress={() => onChange(status)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.option,
                isSelected && {
                  backgroundColor: statusColors[status],
                  borderColor: statusColors[status],
                },
                pressed && styles.optionPressed,
              ]}
            >
              <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                {status}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs + 2,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  option: {
    flexGrow: 1,
    flexBasis: "22%",
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  optionLabelSelected: {
    color: "#FFFFFF",
  },
  error: {
    marginTop: spacing.xs + 2,
    fontSize: 13,
    color: colors.danger,
  },
});
