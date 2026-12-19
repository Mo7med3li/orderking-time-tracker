import { StyleSheet, Text, View } from "react-native";
import { colors, radius, space, type } from "../theme/tokens";

type Tone = "neutral" | "accent" | "success" | "warning" | "danger" | "muted";

type Props = {
  label: string;
  tone?: Tone;
};

const toneMap: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: colors.overlay, fg: colors.inkMuted },
  accent: { bg: colors.accentSoft, fg: colors.accent },
  success: { bg: colors.successSoft, fg: colors.success },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  muted: { bg: colors.line, fg: colors.inkFaint },
};

export function StatusBadge({ label, tone = "neutral" }: Props) {
  const palette = toneMap[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.label, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: space.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  label: {
    fontFamily: type.bodyMedium,
    fontSize: 12,
    textTransform: "capitalize",
  },
});
