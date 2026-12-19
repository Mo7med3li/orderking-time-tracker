import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from "@expo-google-fonts/dm-sans";
import {
  Fraunces_600SemiBold,
  Fraunces_700Bold,
} from "@expo-google-fonts/fraunces";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "./src/context/auth-context";
import { RootTabs } from "./src/navigation/root-tabs";
import { ForgotPasswordScreen } from "./src/screens/forgot-password-screen";
import { LoginScreen } from "./src/screens/login-screen";
import { RegisterScreen } from "./src/screens/register-screen";
import { colors } from "./src/theme/tokens";

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.surface,
    card: colors.surfaceRaised,
    text: colors.ink,
    border: colors.line,
    primary: colors.accent,
  },
};

type AuthView = "login" | "register" | "forgot";

function Root() {
  const { token, isBootstrapping } = useAuth();
  const [authView, setAuthView] = useState<AuthView>("login");

  useEffect(() => {
    if (token) {
      setAuthView("login");
    }
  }, [token]);

  if (isBootstrapping) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (!token) {
    if (authView === "register") {
      return <RegisterScreen onBackToLogin={() => setAuthView("login")} />;
    }
    if (authView === "forgot") {
      return (
        <ForgotPasswordScreen onBackToLogin={() => setAuthView("login")} />
      );
    }
    return (
      <LoginScreen
        onRegister={() => setAuthView("register")}
        onForgotPassword={() => setAuthView("forgot")}
      />
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <RootTabs />
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Root />
        <StatusBar style="dark" />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
});
