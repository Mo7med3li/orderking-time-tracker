import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, space, type } from "../theme/tokens";

type Props = {
  children: ReactNode;
  brandSlot?: ReactNode;
};

/** Shared logged-out chrome: gradient, brand, raised form panel. */
export function AuthShell({ children, brandSlot }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={["#E7F5F2", colors.surface, "#EFE8DC"]}
      locations={[0, 0.45, 1]}
      style={styles.gradient}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={[
            styles.container,
            {
              paddingTop: insets.top + space.xl,
              paddingBottom: insets.bottom + space.lg,
            },
          ]}
        >
          {brandSlot ?? (
            <View>
              <Text style={styles.brand}>OrderKing</Text>
              <Text style={styles.tagline}>
                Time on the floor, tracked cleanly.
              </Text>
            </View>
          )}
          <View style={styles.panel}>{children}</View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

export const authFormStyles = StyleSheet.create({
  brand: {
    fontFamily: type.display,
    fontSize: 42,
    color: colors.ink,
    letterSpacing: -0.5,
  },
  tagline: {
    marginTop: space.sm,
    marginBottom: space.xl,
    fontFamily: type.body,
    fontSize: 17,
    color: colors.inkMuted,
    maxWidth: 280,
  },
  title: {
    fontFamily: type.displayMedium,
    fontSize: 24,
    color: colors.ink,
  },
  hint: {
    marginTop: space.sm,
    marginBottom: space.lg,
    fontFamily: type.body,
    fontSize: 14,
    color: colors.inkMuted,
  },
  label: {
    marginBottom: space.xs,
    fontFamily: type.bodyMedium,
    fontSize: 13,
    color: colors.inkMuted,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: space.md,
    fontSize: 16,
    fontFamily: type.body,
    color: colors.ink,
    backgroundColor: colors.white,
  },
  error: {
    marginBottom: space.md,
    fontFamily: type.bodyMedium,
    color: colors.danger,
  },
  success: {
    marginBottom: space.md,
    fontFamily: type.bodyMedium,
    color: colors.success,
  },
  links: {
    marginTop: space.md,
    gap: space.sm,
  },
  link: {
    fontFamily: type.bodyMedium,
    fontSize: 14,
    color: colors.accent,
    textAlign: "center",
  },
});

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  flex: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: space.lg,
  },
  brand: {
    fontFamily: type.display,
    fontSize: 42,
    color: colors.ink,
    letterSpacing: -0.5,
  },
  tagline: {
    marginTop: space.sm,
    marginBottom: space.xl,
    fontFamily: type.body,
    fontSize: 17,
    color: colors.inkMuted,
    maxWidth: 280,
  },
  panel: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
