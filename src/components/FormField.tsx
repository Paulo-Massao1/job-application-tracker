import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";

import { colors, radius, spacing } from "../theme/theme";

type FormFieldProps = TextInputProps & {
  label: string;
  /** Message to show under the field; the border turns red while it is set. */
  error?: string;
  hint?: string;
};

/** A labelled text input that shows its own validation error. */
export function FormField({ label, error, hint, style, ...inputProps }: FormFieldProps) {
  const hasError = Boolean(error);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        style={[styles.input, hasError && styles.inputError, style]}
        placeholderTextColor={colors.textMuted}
      />
      {hasError ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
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
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  inputError: {
    borderColor: colors.danger,
    borderWidth: 2,
    backgroundColor: colors.dangerSurface,
  },
  error: {
    marginTop: spacing.xs + 2,
    fontSize: 13,
    color: colors.danger,
  },
  hint: {
    marginTop: spacing.xs + 2,
    fontSize: 13,
    color: colors.textMuted,
  },
});
