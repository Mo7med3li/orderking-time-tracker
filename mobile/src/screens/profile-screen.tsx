import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { meApi, type PublicUser } from "../api/auth.api";
import { ApiError } from "../api/client";
import { useAuth } from "../context/auth-context";
import { colors, radius, space, type } from "../theme/tokens";
import { AppButton } from "../ui/AppButton";

export function ProfileScreen() {
  const { token, user, logout } = useAuth();
  const [profile, setProfile] = useState<PublicUser | null>(user);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!user);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!token) {
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const next = await meApi(token);
        if (!cancelled) {
          setProfile(next);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError ? err.message : "Could not load profile",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function onLogout() {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.kicker}>Your account</Text>
      {profile ? (
        <>
          <Text style={styles.name}>{profile.name}</Text>
          <View style={styles.card}>
            <Row label="Email" value={profile.email} />
            <Row label="Role" value={profile.role} />
            <Row
              label="Weekly target"
              value={`${profile.weeklyTargetHours} hours`}
              last
            />
          </View>
        </>
      ) : (
        <Text style={styles.meta}>No profile loaded.</Text>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <AppButton
        label="Log out"
        onPress={() => void onLogout()}
        variant="danger"
        loading={signingOut}
        disabled={signingOut}
        style={styles.logout}
      />
    </View>
  );
}

function Row({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  container: {
    flex: 1,
    padding: space.lg,
    backgroundColor: colors.surface,
  },
  kicker: {
    fontFamily: type.bodyMedium,
    fontSize: 13,
    color: colors.inkMuted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  name: {
    marginTop: space.sm,
    marginBottom: space.lg,
    fontFamily: type.display,
    fontSize: 34,
    color: colors.ink,
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: space.md,
  },
  row: {
    paddingVertical: space.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLabel: {
    fontFamily: type.body,
    fontSize: 13,
    color: colors.inkFaint,
    marginBottom: 2,
  },
  rowValue: {
    fontFamily: type.bodyMedium,
    fontSize: 16,
    color: colors.ink,
  },
  meta: {
    fontFamily: type.body,
    color: colors.inkMuted,
  },
  error: {
    marginTop: space.md,
    fontFamily: type.bodyMedium,
    color: colors.danger,
  },
  logout: {
    marginTop: space.xl,
  },
});
