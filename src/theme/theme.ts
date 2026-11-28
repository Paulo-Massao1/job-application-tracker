// Shared design tokens so every screen and component looks the same.
import type { ApplicationStatus } from "../schemas/applicationSchema";

export const colors = {
  background: "#F2F4F7",
  surface: "#FFFFFF",
  border: "#D7DCE3",
  text: "#111827",
  textMuted: "#6B7280",
  primary: "#2563EB",
  primaryText: "#FFFFFF",
  danger: "#DC2626",
  dangerSurface: "#FEF2F2",
};

// One colour per status, reused on the list, the badges and the form.
export const statusColors: Record<ApplicationStatus, string> = {
  Applied: "#2563EB",
  Interview: "#D97706",
  Offer: "#059669",
  Rejected: "#DC2626",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
};
