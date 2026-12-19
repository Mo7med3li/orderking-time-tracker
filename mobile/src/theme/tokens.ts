/**
 * OrderKing employee app visual language.
 * Warm surface + charcoal ink + one teal accent (not purple / cream-terracotta).
 */
export const colors = {
  surface: "#F3F0EA",
  surfaceRaised: "#FFFCF7",
  ink: "#1A2332",
  inkMuted: "#5C6570",
  inkFaint: "#8B939C",
  accent: "#0F766E",
  accentSoft: "#CCFBF1",
  accentDeep: "#0D9488",
  line: "#E4DED4",
  danger: "#B42318",
  dangerSoft: "#FEE4E2",
  warning: "#B54708",
  warningSoft: "#FEF0C7",
  success: "#027A48",
  successSoft: "#D1FADF",
  break: "#C2410C",
  breakSoft: "#FFEDD5",
  white: "#FFFFFF",
  overlay: "rgba(26, 35, 50, 0.04)",
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

/** Must match keys passed to useFonts in App.tsx */
export const type = {
  display: "Fraunces_700Bold",
  displayMedium: "Fraunces_600SemiBold",
  body: "DMSans_400Regular",
  bodyMedium: "DMSans_500Medium",
  bodyBold: "DMSans_700Bold",
} as const;
