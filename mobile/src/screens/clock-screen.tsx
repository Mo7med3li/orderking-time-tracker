import { useCallback, useLayoutEffect } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { useClockSession } from "../hooks/use-clock-session";
import type { RootTabParamList } from "../navigation/root-tabs";
import { colors, radius, space, type } from "../theme/tokens";
import { AppButton } from "../ui/AppButton";
import { StatusChip } from "../ui/StatusChip";

export function ClockScreen() {
  const session = useClockSession();
  const navigation =
    useNavigation<BottomTabNavigationProp<RootTabParamList, "Clock">>();

  const onRefresh = useCallback(() => {
    void session.refresh();
  }, [session.refresh]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          accessibilityLabel="Refresh session"
          onPress={onRefresh}
          disabled={session.busy || session.loading}
          style={({ pressed }) => [
            styles.headerBtn,
            pressed && { opacity: 0.7 },
          ]}
          hitSlop={12}
        >
          <Ionicons name="refresh" size={22} color={colors.accent} />
        </Pressable>
      ),
    });
  }, [navigation, onRefresh, session.busy, session.loading]);

  if (session.loading && !session.entry) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.muted}>Loading your shift…</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={session.loading}
          onRefresh={onRefresh}
          tintColor={colors.accent}
          colors={[colors.accent]}
        />
      }
    >
      <StatusChip label={session.statusLabel} tone={session.statusTone} />

      <Text style={styles.timer}>{session.elapsedLabel}</Text>
      <Text style={styles.timerCaption}>{session.timerCaption}</Text>

      {session.entry?.clock_in ? (
        <Text style={styles.meta}>
          Shift started {new Date(session.entry.clock_in).toLocaleTimeString()}
        </Text>
      ) : (
        <Text style={styles.meta}>Tap Clock in when your shift starts.</Text>
      )}

      {session.error ? (
        <View style={styles.bannerError}>
          <Text style={styles.bannerErrorText}>{session.error}</Text>
          <Pressable onPress={onRefresh} hitSlop={8}>
            <Text style={styles.bannerRetry}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      {session.warning ? (
        <View style={styles.bannerWarn}>
          <Text style={styles.bannerWarnText}>{session.warning}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        {!session.isClockedIn ? (
          <AppButton
            label="Clock in"
            onPress={session.clockIn}
            loading={session.busy}
            disabled={session.busy}
          />
        ) : session.isOnBreak ? (
          <>
            <AppButton
              label="End break"
              onPress={session.endBreak}
              loading={session.busy}
              disabled={session.busy}
            />
            <AppButton
              label="Clock out"
              onPress={session.clockOut}
              variant="secondary"
              disabled
            />
            <Text style={styles.hint}>End break first to clock out.</Text>
          </>
        ) : (
          <>
            <AppButton
              label="Clock out"
              onPress={session.clockOut}
              loading={session.busy}
              disabled={session.busy}
            />
            <AppButton
              label="Start break"
              onPress={session.startBreak}
              variant="secondary"
              disabled={session.busy}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.xxl,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    gap: space.md,
  },
  headerBtn: {
    marginRight: space.md,
    padding: space.xs,
  },
  timer: {
    marginTop: space.lg,
    fontFamily: type.display,
    fontSize: 56,
    letterSpacing: -1,
    textAlign: "center",
    color: colors.ink,
    fontVariant: ["tabular-nums"],
  },
  timerCaption: {
    marginTop: space.xs,
    textAlign: "center",
    fontFamily: type.bodyMedium,
    fontSize: 14,
    color: colors.inkMuted,
  },
  meta: {
    marginTop: space.md,
    textAlign: "center",
    fontFamily: type.body,
    fontSize: 14,
    color: colors.inkFaint,
  },
  muted: {
    fontFamily: type.body,
    color: colors.inkMuted,
  },
  bannerError: {
    marginTop: space.lg,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.sm,
  },
  bannerErrorText: {
    fontFamily: type.bodyMedium,
    color: colors.danger,
    textAlign: "center",
  },
  bannerRetry: {
    fontFamily: type.bodyBold,
    color: colors.danger,
    textAlign: "center",
  },
  bannerWarn: {
    marginTop: space.lg,
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    padding: space.md,
  },
  bannerWarnText: {
    fontFamily: type.bodyMedium,
    color: colors.warning,
    textAlign: "center",
  },
  actions: {
    marginTop: space.xl,
    gap: space.md,
  },
  hint: {
    textAlign: "center",
    fontFamily: type.body,
    fontSize: 13,
    color: colors.inkMuted,
  },
});
