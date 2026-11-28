import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ApplicationCard } from "../src/components/ApplicationCard";
import { FilterBar, type StatusFilter } from "../src/components/FilterBar";
import { SummaryBar } from "../src/components/SummaryBar";
import { useApplications } from "../src/context/ApplicationContext";
import { colors, radius, spacing } from "../src/theme/theme";

export default function HomeScreen() {
  const { applications, isLoading } = useApplications();
  const [filter, setFilter] = useState<StatusFilter>("All");
  const insets = useSafeAreaInsets();

  // Newest application first; the id breaks ties between two same-day entries.
  const visibleApplications = useMemo(() => {
    const matching =
      filter === "All"
        ? applications
        : applications.filter((application) => application.status === filter);

    return [...matching].sort((a, b) => {
      if (a.dateApplied !== b.dateApplied) {
        return a.dateApplied < b.dateApplied ? 1 : -1;
      }
      return a.id < b.id ? 1 : -1;
    });
  }, [applications, filter]);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading your applications…</Text>
      </View>
    );
  }

  const hasNoApplications = applications.length === 0;

  return (
    <View style={styles.screen}>
      <FlatList
        data={visibleApplications}
        keyExtractor={(application) => application.id}
        contentContainerStyle={[
          styles.listContent,
          visibleApplications.length === 0 && styles.listContentEmpty,
        ]}
        ListHeaderComponent={
          <View style={styles.header}>
            <SummaryBar applications={applications} />
            <FilterBar selected={filter} onSelect={setFilter} />
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {hasNoApplications ? "No applications yet" : `Nothing marked ${filter}`}
            </Text>
            <Text style={styles.emptyText}>
              {hasNoApplications
                ? "Tap “Add application” below to track the first job you applied for."
                : "Try another filter, or add an application with this status."}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ApplicationCard
            application={item}
            onPress={() => router.push({ pathname: "/form", params: { id: item.id } })}
          />
        )}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Pressable
          onPress={() => router.push("/form")}
          accessibilityRole="button"
          style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
        >
          <Text style={styles.addButtonLabel}>+ Add application</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  loadingText: {
    fontSize: 15,
    color: colors.textMuted,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  header: {
    marginBottom: spacing.md,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
  },
  emptyText: {
    marginTop: spacing.sm,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    alignItems: "center",
  },
  addButtonPressed: {
    opacity: 0.8,
  },
  addButtonLabel: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: "700",
  },
});
