import { StyleSheet, Text, View } from "react-native";

import type { ApplicationStatus } from "../schemas/applicationSchema";
import { radius, spacing, statusColors } from "../theme/theme";

/** A small coloured pill showing the status of an application. */
export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <View style={[styles.badge, { backgroundColor: statusColors[status] }]}>
      <Text style={styles.label}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
