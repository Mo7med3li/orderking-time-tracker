import { useEffect, useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { ApiError } from "../api/client";
import { useAuth } from "../context/auth-context";
import { colors } from "../theme/tokens";
import { AppButton } from "../ui/AppButton";
import { AuthShell, authFormStyles as styles } from "../ui/AuthShell";
import { formError } from "./login-screen";

type Props = {
  onBackToLogin: () => void;
};

const COOLDOWN_SECONDS = 60;

export function ForgotPasswordScreen({ onBackToLogin }: Props) {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const inFlight = useRef(false);

  const locked = submitting || cooldownLeft > 0;

  useEffect(() => {
    if (cooldownLeft <= 0) {
      return;
    }
    const id = setInterval(() => {
      setCooldownLeft((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldownLeft]);

  async function onSubmit() {
    if (inFlight.current || locked) {
      return;
    }

    setError(null);
    setMessage(null);
    if (!email.trim()) {
      setError("Enter the email on your account.");
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    try {
      const next = await forgotPassword(email);
      setMessage(
        `${next} Check Gmail inbox, Spam, and Promotions. Delivery can take a few minutes.`,
      );
      setCooldownLeft(COOLDOWN_SECONDS);
    } catch (err) {
      setError(formError(err, "Could not send reset email"));
      if (err instanceof ApiError && (err.status === 429 || err.status === 502)) {
        setCooldownLeft(COOLDOWN_SECONDS);
      }
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  const buttonLabel =
    cooldownLeft > 0 ? `Wait ${cooldownLeft}s` : "Send reset email";

  return (
    <AuthShell>
      <Text style={styles.title}>Forgot password</Text>
      <Text style={styles.hint}>
        Enter the email on your account. Check Spam if nothing arrives.
      </Text>

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        editable={!locked}
        placeholderTextColor={colors.inkFaint}
        onSubmitEditing={() => void onSubmit()}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {message ? <Text style={styles.success}>{message}</Text> : null}

      <AppButton
        label={buttonLabel}
        onPress={() => void onSubmit()}
        loading={submitting}
        disabled={locked}
      />

      <View style={styles.links}>
        <Pressable onPress={onBackToLogin} disabled={submitting}>
          <Text style={styles.link}>Back to sign in</Text>
        </Pressable>
      </View>
    </AuthShell>
  );
}
