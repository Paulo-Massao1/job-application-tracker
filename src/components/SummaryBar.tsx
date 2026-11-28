import { StyleSheet, Text, View } from "react-native";

import { STATUSES, type Application, type ApplicationStatus } from "../schemas/applicationSchema";
import { colors, radius, spacing, statusColors } from "../theme/theme";

/** How many applications sit in each status. */
export type StatusCounts = Record<ApplicationStatus, number>;

/** Counts the applications per status. */
export function countByStatus(applications: Application[]): StatusCounts {
  const counts: StatusCounts = { Applied: 0, Interview: 0, Offer: 0, Rejected: 0 };
  for (const application of applications) {
    counts[application.status] += 1;
  }
  return counts;
}

/** The totals shown at the top of the home screen. */
export function SummaryBar({ applications }: { applications: Application[] }) {
  const counts = countByStatus(applications);

  return (
    <View style={styles.card}>
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total applications</Text>
        <Text style={styles.totalValue}>{applications.length}</Text>
      </View>

      <View style={styles.statusRow}>
        {STATUSES.map((status) => (
          <View key={status} style={styles.statusItem}>
            <Text style={[styles.statusCount, { color: statusColors[status] }]}>
              {counts[status]}
            </Text>
            <Text style={styles.statusLabel}>{status}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textMuted,
  },
  totalValue: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
  statusRow: {
    flexDirection: "row",
    marginTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.background,
    paddingTop: spacing.md,
  },
  statusItem: {
    flex: 1,
    alignItems: "center",
  },
  statusCount: {
    fontSize: 20,
    fontWeight: "700",
  },
  statusLabel: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
});
