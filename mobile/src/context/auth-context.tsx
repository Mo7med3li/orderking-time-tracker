import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AppState } from "react-native";
import {
  forgotPasswordApi,
  loginApi,
  meApi,
  registerApi,
  type PublicUser,
} from "../api/auth.api";
import { setUnauthorizedHandler } from "../api/client";
import { getJwtExpiryMs, isJwtExpired } from "../lib/jwt";
import { clearToken, getToken, saveToken } from "../lib/secure-store";

type AuthContextValue = {
  token: string | null;
  user: PublicUser | null;
  isBootstrapping: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<string>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const logout = useCallback(async () => {
    await clearToken();
    setToken(null);
    setUser(null);
  }, []);

  const applySession = useCallback(
    async (accessToken: string, profile: PublicUser) => {
      if (isJwtExpired(accessToken)) {
        throw new Error("Session expired. Sign in again.");
      }
      await saveToken(accessToken);
      setToken(accessToken);
      setUser(profile);
    },
    [],
  );

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void logout();
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const stored = await getToken();
        if (!stored) {
          return;
        }
        if (isJwtExpired(stored)) {
          await clearToken();
          return;
        }
        const profile = await meApi(stored);
        if (cancelled) {
          return;
        }
        setToken(stored);
        setUser(profile);
      } catch {
        await clearToken();
        if (!cancelled) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setIsBootstrapping(false);
        }
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }

    const expMs = getJwtExpiryMs(token);
    if (expMs === null) {
      void logout();
      return;
    }

    const delay = Math.max(0, expMs - Date.now());
    // Hosts cap setTimeout near 24.8 days; clamp so a far `exp` still fires.
    const timeoutId = setTimeout(() => {
      void logout();
    }, Math.min(delay, 2_147_483_647));

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && isJwtExpired(token)) {
        void logout();
      }
    });

    return () => {
      clearTimeout(timeoutId);
      sub.remove();
    };
  }, [token, logout]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await loginApi(email.trim(), password);
      await applySession(result.accessToken, result.user);
    },
    [applySession],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const result = await registerApi(name.trim(), email.trim(), password);
      await applySession(result.accessToken, result.user);
    },
    [applySession],
  );

  const forgotPassword = useCallback(async (email: string) => {
    const result = await forgotPasswordApi(email.trim());
    return result.message;
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isBootstrapping,
      login,
      register,
      forgotPassword,
      logout,
    }),
    [token, user, isBootstrapping, login, register, forgotPassword, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
