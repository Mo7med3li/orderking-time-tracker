import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View, type ViewStyle } from "react-native";
import { colors, radius, space } from "../theme/tokens";

type BarProps = {
  width?: number | `${number}%`;
  height?: number;
  style?: ViewStyle;
};

/** Pulsing placeholder bar for first-load screens. */
export function SkeletonBar({ width = "100%", height = 14, style }: BarProps) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.bar,
        { width, height, opacity },
        style,
      ]}
    />
  );
}

export function ClockSkeleton() {
  return (
    <View style={styles.clock}>
      <SkeletonBar width={96} height={28} style={styles.pill} />
      <SkeletonBar width="70%" height={56} style={styles.timer} />
      <SkeletonBar width="40%" height={14} style={styles.center} />
      <View style={styles.card}>
        <SkeletonBar width="30%" height={12} />
        <SkeletonBar width="90%" height={16} />
        <SkeletonBar width="80%" height={16} />
      </View>
      <SkeletonBar height={52} style={styles.button} />
      <SkeletonBar height={52} style={styles.button} />
    </View>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: rows }, (_, index) => (
        <View key={index} style={styles.card}>
          <SkeletonBar width="55%" height={16} />
          <SkeletonBar width="90%" height={14} />
          <SkeletonBar width="70%" height={14} />
        </View>
      ))}
    </View>
  );
}

export function ProfileSkeleton() {
  return (
    <View style={styles.profile}>
      <SkeletonBar width={84} height={84} style={styles.avatar} />
      <SkeletonBar width="60%" height={28} style={styles.center} />
      <SkeletonBar width="45%" height={14} style={styles.center} />
      <SkeletonBar height={110} style={styles.target} />
      <View style={styles.card}>
        <SkeletonBar width="30%" height={12} />
        <SkeletonBar width="80%" height={16} />
        <SkeletonBar width="24%" height={12} />
        <SkeletonBar width="50%" height={16} />
      </View>
      <SkeletonBar height={52} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.line,
    borderRadius: radius.sm,
  },
  clock: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
  },
  pill: {
    alignSelf: "center",
    borderRadius: radius.pill,
  },
  timer: {
    alignSelf: "center",
    marginTop: space.lg,
  },
  center: {
    alignSelf: "center",
    marginTop: space.sm,
  },
  card: {
    marginTop: space.lg,
    padding: space.md,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    gap: space.sm,
  },
  button: {
    marginTop: space.md,
    borderRadius: radius.md,
  },
  list: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingVertical: space.md,
  },
  profile: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: space.lg,
    alignItems: "stretch",
  },
  avatar: {
    alignSelf: "center",
    borderRadius: 42,
    marginBottom: space.md,
  },
  target: {
    marginTop: space.lg,
    borderRadius: radius.lg,
  },
  name: {
    marginTop: space.sm,
    marginBottom: space.sm,
  },
});
