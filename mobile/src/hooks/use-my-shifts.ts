import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useRef, useState } from "react";
import { ApiError } from "../api/client";
import { listMyShiftsApi, type Shift } from "../api/shifts.api";
import { useAuth } from "../context/auth-context";

export function useMyShifts() {
  const { token } = useAuth();
  const [items, setItems] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isFirstFocus = useRef(true);

  const load = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (!token) {
        setItems([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (mode === "refresh") {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const { items: next } = await listMyShiftsApi(token);
        setItems(next);
      } catch (err) {
        setError(toMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token],
  );

  useFocusEffect(
    useCallback(() => {
      const mode = isFirstFocus.current ? "initial" : "refresh";
      isFirstFocus.current = false;
      void load(mode);
    }, [load]),
  );

  const refresh = useCallback(() => load("refresh"), [load]);

  return { items, loading, refreshing, error, refresh };
}

function toMessage(err: unknown): string {
  if (err instanceof ApiError) {
    return err.message;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return "Something went wrong";
}
