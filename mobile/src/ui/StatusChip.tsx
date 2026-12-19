import { useEffect, useRef } from "react";
import { Animated, Platform, StyleSheet, Text } from "react-native";
import { colors, radius, space, type } from "../theme/tokens";

const nativeDriver = Platform.OS !== "web";

export type StatusTone = "idle" | "active" | "break" | "error";

type Props = {
  label: string;
  tone: StatusTone;
};

const toneStyles: Record<
  StatusTone,
  { bg: string; fg: string; dot: string }
> = {
  idle: {
    bg: colors.overlay,
    fg: colors.inkMuted,
    dot: colors.inkFaint,
  },
  active: {
    bg: colors.accentSoft,
    fg: colors.accent,
    dot: colors.accentDeep,
  },
  break: {
    bg: colors.breakSoft,
    fg: colors.break,
    dot: colors.break,
  },
  error: {
    bg: colors.dangerSoft,
    fg: colors.danger,
    dot: colors.danger,
  },
};

export function StatusChip({ label, tone }: Props) {
  const scale = useRef(new Animated.Value(0.92)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    scale.setValue(0.92);
    opacity.setValue(0);
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 120,
        useNativeDriver: nativeDriver,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: nativeDriver,
      }),
    ]).start();
  }, [label, tone, scale, opacity]);

  const palette = toneStyles[tone];

  return (
    <Animated.View
      style={[
        styles.chip,
        { backgroundColor: palette.bg, opacity, transform: [{ scale }] },
      ]}
    >
      <Text style={[styles.dot, { color: palette.dot }]}>●</Text>
      <Text style={[styles.label, { color: palette.fg }]}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
  },
  dot: {
    fontSize: 8,
  },
  label: {
    fontFamily: type.bodyMedium,
    fontSize: 14,
    letterSpacing: 0.2,
  },
});
