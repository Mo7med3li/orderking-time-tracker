import { useEffect, useRef, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const nativeDriver = Platform.OS !== "web";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ApiError } from "../api/client";
import { useAuth } from "../context/auth-context";
import { colors, radius, space, type } from "../theme/tokens";
import { AppButton } from "../ui/AppButton";

export function LoginScreen() {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const brandOpacity = useRef(new Animated.Value(0)).current;
  const brandY = useRef(new Animated.Value(16)).current;

  const [email, setEmail] = useState("employee1@orderking.local");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(brandOpacity, {
        toValue: 1,
        duration: 520,
        useNativeDriver: nativeDriver,
      }),
      Animated.timing(brandY, {
        toValue: 0,
        duration: 520,
        useNativeDriver: nativeDriver,
      }),
    ]).start();
  }, [brandOpacity, brandY]);

  async function onSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Login failed";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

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
            { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.lg },
          ]}
        >
          <Animated.View
            style={{
              opacity: brandOpacity,
              transform: [{ translateY: brandY }],
            }}
          >
            <Text style={styles.brand}>OrderKing</Text>
            <Text style={styles.tagline}>Time on the floor, tracked cleanly.</Text>
          </Animated.View>

          <View style={styles.panel}>
            <Text style={styles.title}>Sign in</Text>
            <Text style={styles.hint}>Use your employee email and password.</Text>

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              editable={!submitting}
              placeholderTextColor={colors.inkFaint}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              editable={!submitting}
              placeholderTextColor={colors.inkFaint}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <AppButton
              label="Sign in"
              onPress={() => void onSubmit()}
              loading={submitting}
              disabled={submitting}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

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
});
