import { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { meApi, type PublicUser } from "../api/auth.api";
import { ApiError } from "../api/client";
import { useAuth } from "../context/auth-context";
import { colors, radius, space, type } from "../theme/tokens";
import { AppButton } from "../ui/AppButton";
import { ProfileSkeleton } from "../ui/Skeleton";
import { StatusBadge } from "../ui/StatusBadge";

export function ProfileScreen() {
  const { token, user, logout } = useAuth();
  const [profile, setProfile] = useState<PublicUser | null>(user);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const load = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (!token) {
        return;
      }
      if (mode === "refresh") {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const next = await meApi(token);
        setProfile(next);
      } catch (err) {
        setError(
          err instanceof ApiError ? err.message : "Could not load profile",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token],
  );

  useEffect(() => {
    void load("initial");
  }, [load]);

  async function onLogout() {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  }

  if (loading) {
    return <ProfileSkeleton />;
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void load("refresh")}
          tintColor={colors.accent}
          colors={[colors.accent]}
        />
      }
    >
      {profile ? (
        <>
          <View style={styles.hero}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(profile.name)}</Text>
            </View>
            <Text style={styles.name}>{profile.name}</Text>
            <Text style={styles.email}>{profile.email}</Text>
            <View style={styles.badgeWrap}>
              <StatusBadge
                label={profile.role}
                tone={profile.role === "admin" ? "warning" : "accent"}
              />
            </View>
          </View>

          <View style={styles.targetCard}>
            <Text style={styles.targetKicker}>Weekly target</Text>
            <Text style={styles.targetValue}>
              {profile.weeklyTargetHours}
              <Text style={styles.targetUnit}> hours</Text>
            </Text>
            <Text style={styles.targetHint}>
              History compares this week’s closed hours against this number.
            </Text>
          </View>

          <View style={styles.card}>
            <DetailRow
              icon="mail-outline"
              label="Email"
              value={profile.email}
            />
            <DetailRow
              icon="shield-outline"
              label="Role"
              value={profile.role}
              capitalize
            />
            <DetailRow
              icon="time-outline"
              label="Weekly target"
              value={`${profile.weeklyTargetHours} hours`}
              last
            />
          </View>
        </>
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.meta}>No profile loaded.</Text>
        </View>
      )}

      {error ? (
        <View style={styles.bannerError}>
          <Text style={styles.bannerErrorText}>{error}</Text>
          <Pressable onPress={() => void load("refresh")} hitSlop={8}>
            <Text style={styles.bannerRetry}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <AppButton
        label="Log out"
        onPress={() => void onLogout()}
        variant="danger"
        loading={signingOut}
        disabled={signingOut}
        style={styles.logout}
      />
    </ScrollView>
  );
}

function DetailRow({
  icon,
  label,
  value,
  last,
  capitalize,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  last?: boolean;
  capitalize?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={colors.accent} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={[styles.rowValue, capitalize && styles.rowValueCap]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    padding: space.lg,
    paddingBottom: space.xxl,
  },
  hero: {
    alignItems: "center",
    marginBottom: space.lg,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: space.md,
  },
  avatarText: {
    fontFamily: type.display,
    fontSize: 28,
    color: colors.accent,
  },
  name: {
    fontFamily: type.display,
    fontSize: 30,
    color: colors.ink,
    letterSpacing: -0.4,
    textAlign: "center",
  },
  email: {
    marginTop: space.xs,
    fontFamily: type.body,
    fontSize: 15,
    color: colors.inkMuted,
    textAlign: "center",
  },
  badgeWrap: {
    marginTop: space.sm,
  },
  targetCard: {
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.md,
  },
  targetKicker: {
    fontFamily: type.bodyMedium,
    fontSize: 12,
    color: colors.accentSoft,
    textTransform: "uppercase",
    letterSpacing: 0.7,
  },
  targetValue: {
    marginTop: space.xs,
    fontFamily: type.display,
    fontSize: 36,
    color: colors.white,
  },
  targetUnit: {
    fontFamily: type.bodyMedium,
    fontSize: 16,
    color: colors.accentSoft,
  },
  targetHint: {
    marginTop: space.sm,
    fontFamily: type.body,
    fontSize: 13,
    color: colors.accentSoft,
    lineHeight: 18,
  },
  card: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: space.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingVertical: space.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: {
    flex: 1,
  },
  rowLabel: {
    fontFamily: type.body,
    fontSize: 12,
    color: colors.inkFaint,
    marginBottom: 2,
  },
  rowValue: {
    fontFamily: type.bodyMedium,
    fontSize: 16,
    color: colors.ink,
  },
  rowValueCap: {
    textTransform: "capitalize",
  },
  emptyCard: {
    padding: space.lg,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  meta: {
    fontFamily: type.body,
    color: colors.inkMuted,
    textAlign: "center",
  },
  bannerError: {
    marginTop: space.md,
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
  logout: {
    marginTop: space.xl,
  },
});
