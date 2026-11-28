import { zodResolver } from "@hookform/resolvers/zod";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { FormField } from "../src/components/FormField";
import { StatusPicker } from "../src/components/StatusPicker";
import { useApplications } from "../src/context/ApplicationContext";
import {
  applicationSchema,
  createEmptyApplicationForm,
  type Application,
  type ApplicationFormInput,
  type ApplicationFormValues,
} from "../src/schemas/applicationSchema";
import { colors, radius, spacing } from "../src/theme/theme";

export default function FormScreen() {
  // An id in the route params means we are editing an existing application.
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { isLoading, getApplication } = useApplications();

  // Wait for storage before deciding what to pre-fill the form with.
  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const existing = id ? getApplication(id) : undefined;

  // The id points at something that is no longer there.
  if (id && !existing) {
    return (
      <View style={styles.centered}>
        <Stack.Screen options={{ title: "Not found" }} />
        <Text style={styles.missingTitle}>This application is gone</Text>
        <Text style={styles.missingText}>It may have been deleted already.</Text>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.primaryButtonLabel}>Back to the list</Text>
        </Pressable>
      </View>
    );
  }

  // Remounts with the right defaults when switching between add and edit.
  return <ApplicationForm key={existing?.id ?? "new"} existing={existing} />;
}

function ApplicationForm({ existing }: { existing?: Application }) {
  const { addApplication, updateApplication, removeApplication } = useApplications();
  const isEditing = Boolean(existing);

  // The form holds the input shape; submitting hands back the parsed values.
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormInput, unknown, ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: existing
      ? {
          company: existing.company,
          jobTitle: existing.jobTitle,
          location: existing.location,
          dateApplied: existing.dateApplied,
          status: existing.status,
          salaryMin: existing.salaryMin,
          salaryMax: existing.salaryMax,
          interviewDate: existing.interviewDate,
          offerAmount: existing.offerAmount,
          contactEmail: existing.contactEmail,
          notes: existing.notes,
        }
      : createEmptyApplicationForm(),
  });

  // Drives the two conditional fields below.
  const status = useWatch({ control, name: "status" });

  const onSubmit = (values: ApplicationFormValues) => {
    if (existing) {
      updateApplication(existing.id, values);
    } else {
      addApplication(values);
    }
    router.back();
  };

  const confirmDelete = () => {
    if (!existing) return;

    Alert.alert(
      "Delete this application?",
      `${existing.jobTitle} at ${existing.company} will be removed for good.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            removeApplication(existing.id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen options={{ title: isEditing ? "Edit application" : "Add application" }} />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Controller
          control={control}
          name="company"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormField
              label="Company"
              placeholder="Shopify"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.company?.message}
              autoCapitalize="words"
            />
          )}
        />

        <Controller
          control={control}
          name="jobTitle"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormField
              label="Job title"
              placeholder="Junior Mobile Developer"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.jobTitle?.message}
              autoCapitalize="words"
            />
          )}
        />

        <Controller
          control={control}
          name="location"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormField
              label="Location"
              placeholder="Calgary, AB"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.location?.message}
              autoCapitalize="words"
            />
          )}
        />

        <Controller
          control={control}
          name="dateApplied"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormField
              label="Date applied"
              placeholder="2026-01-15"
              hint="Format: YYYY-MM-DD"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.dateApplied?.message}
              keyboardType="numbers-and-punctuation"
              maxLength={10}
            />
          )}
        />

        {/* All four status buttons live inside this single Controller. */}
        <Controller
          control={control}
          name="status"
          render={({ field: { value, onChange } }) => (
            <StatusPicker
              value={value ?? "Applied"}
              onChange={(status) => {
                onChange(status);
                // A conditional field is only part of the record while its own
                // status applies, so clear whichever one is now hidden.
                if (status !== "Interview") setValue("interviewDate", "");
                if (status !== "Offer") setValue("offerAmount", "");
              }}
              error={errors.status?.message}
            />
          )}
        />

        {/* Only shown while the application is at the Interview stage. */}
        {status === "Interview" ? (
          <Controller
            control={control}
            name="interviewDate"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormField
                label="Interview date"
                placeholder="2026-02-03"
                hint="Format: YYYY-MM-DD"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.interviewDate?.message}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
            )}
          />
        ) : null}

        {/* Only shown once there is an offer on the table. */}
        {status === "Offer" ? (
          <Controller
            control={control}
            name="offerAmount"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormField
                label="Offer amount"
                placeholder="85000"
                hint="Whole dollars, digits only"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.offerAmount?.message}
                keyboardType="number-pad"
              />
            )}
          />
        ) : null}

        <View style={styles.row}>
          <View style={styles.rowItem}>
            <Controller
              control={control}
              name="salaryMin"
              render={({ field: { value, onChange, onBlur } }) => (
                <FormField
                  label="Salary min"
                  placeholder="60000"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.salaryMin?.message}
                  keyboardType="number-pad"
                />
              )}
            />
          </View>

          <View style={styles.rowItem}>
            <Controller
              control={control}
              name="salaryMax"
              render={({ field: { value, onChange, onBlur } }) => (
                <FormField
                  label="Salary max"
                  placeholder="80000"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.salaryMax?.message}
                  keyboardType="number-pad"
                />
              )}
            />
          </View>
        </View>

        <Controller
          control={control}
          name="contactEmail"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormField
              label="Contact email"
              placeholder="recruiter@company.com"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.contactEmail?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          )}
        />

        <Controller
          control={control}
          name="notes"
          render={({ field: { value, onChange, onBlur } }) => (
            <FormField
              label="Notes"
              placeholder="Referred by a classmate, take-home due Friday"
              hint={`${value.length}/500 characters`}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.notes?.message}
              multiline
              numberOfLines={4}
              maxLength={500}
              style={styles.notesInput}
            />
          )}
        />

        <Pressable
          onPress={() => void handleSubmit(onSubmit)()}
          disabled={isSubmitting}
          accessibilityRole="button"
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.primaryButtonLabel}>
            {isEditing ? "Save changes" : "Save application"}
          </Text>
        </Pressable>

        {/* Deleting is only possible for an application that already exists. */}
        {isEditing ? (
          <Pressable
            onPress={confirmDelete}
            accessibilityRole="button"
            style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
          >
            <Text style={styles.deleteButtonLabel}>Delete application</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  row: {
    flexDirection: "row",
    gap: spacing.md,
  },
  rowItem: {
    flex: 1,
  },
  notesInput: {
    minHeight: 96,
    textAlignVertical: "top",
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    alignItems: "center",
    marginTop: spacing.sm,
    alignSelf: "stretch",
  },
  primaryButtonLabel: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: "700",
  },
  deleteButton: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.dangerSurface,
    paddingVertical: spacing.lg,
    alignItems: "center",
  },
  deleteButtonLabel: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.8,
  },
  missingTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  missingText: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
  },
});
