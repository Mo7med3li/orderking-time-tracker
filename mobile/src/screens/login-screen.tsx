import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { ApiError } from "../api/client";
import { useAuth } from "../context/auth-context";
import { colors } from "../theme/tokens";
import { AppButton } from "../ui/AppButton";
import { AuthShell, authFormStyles as styles } from "../ui/AuthShell";

const nativeDriver = Platform.OS !== "web";

type Props = {
  onRegister: () => void;
  onForgotPassword: () => void;
};

export function LoginScreen({ onRegister, onForgotPassword }: Props) {
  const { login } = useAuth();
  const brandOpacity = useRef(new Animated.Value(0)).current;
  const brandY = useRef(new Animated.Value(16)).current;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(formError(err, "Login failed"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      brandSlot={
        <Animated.View
          style={{
            opacity: brandOpacity,
            transform: [{ translateY: brandY }],
          }}
        >
          <Text style={styles.brand}>OrderKing</Text>
          <Text style={styles.tagline}>
            Time on the floor, tracked cleanly.
          </Text>
        </Animated.View>
      }
    >
      <Text style={styles.title}>Sign in</Text>
      <Text style={styles.hint}>Use your employee email and password.</Text>

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              editable={!submitting}
              placeholderTextColor={colors.inkFaint}
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
              secureTextEntry
              autoComplete="password"
              textContentType="password"
              placeholder="Password"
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

      <View style={styles.links}>
        <Pressable onPress={onRegister} disabled={submitting}>
          <Text style={styles.link}>Create account</Text>
        </Pressable>
        <Pressable onPress={onForgotPassword} disabled={submitting}>
          <Text style={styles.link}>Forgot password</Text>
        </Pressable>
      </View>
    </AuthShell>
  );
}

export function formError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    return err.message;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return fallback;
}
