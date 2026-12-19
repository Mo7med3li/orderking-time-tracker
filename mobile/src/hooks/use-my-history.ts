import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useRef, useState } from "react";
import { ApiError } from "../api/client";
import { listMyEntriesApi, type TimeEntry } from "../api/time-entries.api";
import { useAuth } from "../context/auth-context";

/** API max — enough for a week of seed entries plus grouping. */
const PAGE_LIMIT = 100;

export function useMyHistory() {
  const { token } = useAuth();
  const [items, setItems] = useState<TimeEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isFirstFocus = useRef(true);

  const load = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (!token) {
        setItems([]);
        setTotal(0);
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
        const result = await listMyEntriesApi(token, {
          page: 1,
          limit: PAGE_LIMIT,
        });
        setItems(result.items);
        setTotal(result.total);
      } catch (err) {
        setError(toMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token],
  );

  // Reload whenever History tab is opened (e.g. after clock-out on Clock).
  useFocusEffect(
    useCallback(() => {
      const mode = isFirstFocus.current ? "initial" : "refresh";
      isFirstFocus.current = false;
      void load(mode);
    }, [load]),
  );

  const refresh = useCallback(() => load("refresh"), [load]);

  return { items, total, loading, refreshing, error, refresh };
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
