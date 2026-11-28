import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Application } from "../schemas/applicationSchema";
import { colors, radius, spacing, statusColors } from "../theme/theme";
import { StatusBadge } from "./StatusBadge";

type ApplicationCardProps = {
  application: Application;
  onPress: () => void;
};

/** One row in the list: company, job title, status and the date applied. */
export function ApplicationCard({ application, onPress }: ApplicationCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Edit ${application.jobTitle} at ${application.company}`}
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: statusColors[application.status] },
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.company} numberOfLines={1}>
          {application.company}
        </Text>
        <StatusBadge status={application.status} />
      </View>

      <Text style={styles.jobTitle} numberOfLines={1}>
        {application.jobTitle}
      </Text>

      <View style={styles.footer}>
        <Text style={styles.meta} numberOfLines={1}>
          {application.location}
        </Text>
        <Text style={styles.meta}>Applied {application.dateApplied}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderLeftWidth: 5,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardPressed: {
    opacity: 0.7,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  company: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
  },
  jobTitle: {
    marginTop: spacing.xs,
    fontSize: 15,
    color: colors.text,
  },
  footer: {
    marginTop: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  meta: {
    fontSize: 13,
    color: colors.textMuted,
    flexShrink: 1,
  },
});
