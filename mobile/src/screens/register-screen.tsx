import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useAuth } from "../context/auth-context";
import { colors } from "../theme/tokens";
import { AppButton } from "../ui/AppButton";
import { AuthShell, authFormStyles as styles } from "../ui/AuthShell";
import { formError } from "./login-screen";

type Props = {
  onBackToLogin: () => void;
};

export function RegisterScreen({ onBackToLogin }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit() {
    setError(null);
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (trimmedName.length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    if (!trimmedEmail.includes("@")) {
      setError("Enter a valid email.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await register(trimmedName, trimmedEmail, password);
    } catch (err) {
      setError(formError(err, "Could not create account"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell>
      <Text style={styles.title}>Create account</Text>
      <Text style={styles.hint}>Name, email, and a password (8+ characters).</Text>

      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="words"
        placeholder="Full name"
        value={name}
        onChangeText={setName}
        editable={!submitting}
        placeholderTextColor={colors.inkFaint}
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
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
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        editable={!submitting}
        placeholderTextColor={colors.inkFaint}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <AppButton
        label="Create account"
        onPress={() => void onSubmit()}
        loading={submitting}
        disabled={submitting}
      />

      <View style={styles.links}>
        <Pressable onPress={onBackToLogin} disabled={submitting}>
          <Text style={styles.link}>Back to sign in</Text>
        </Pressable>
      </View>
    </AuthShell>
  );
}
