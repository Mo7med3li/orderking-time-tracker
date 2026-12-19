import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "../api/client";
import {
  clockInApi,
  clockOutApi,
  endBreakApi,
  listMyEntriesApi,
  startBreakApi,
  type BreakRow,
  type TimeEntry,
} from "../api/time-entries.api";
import { useAuth } from "../context/auth-context";
import {
  clearActiveBreak,
  getActiveBreak,
  saveActiveBreak,
} from "../lib/active-break-store";

function formatElapsed(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export function useClockSession() {
  const { token } = useAuth();
  const [entry, setEntry] = useState<TimeEntry | null>(null);
  const [activeBreak, setActiveBreak] = useState<BreakRow | null>(null);
  const [elapsedLabel, setElapsedLabel] = useState("00:00:00");
  const [timerCaption, setTimerCaption] = useState("Shift time");
  const [warning, setWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const isOnBreak = Boolean(activeBreak && !activeBreak.end_at);
  const isClockedIn = Boolean(entry && !entry.clock_out);

  const refresh = useCallback(async () => {
    if (!token) {
      setEntry(null);
      setActiveBreak(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { items } = await listMyEntriesApi(token, { limit: 30 });
      const open = items.find((item) => item.clock_out === null) ?? null;
      setEntry(open);

      if (!open) {
        await clearActiveBreak();
        setActiveBreak(null);
        return;
      }

      const stored = await getActiveBreak();
      if (stored && stored.entryId === open.id) {
        setActiveBreak({
          id: stored.breakId,
          time_entry_id: open.id,
          start_at: stored.startAt,
          end_at: null,
          created_at: stored.startAt,
        });
      } else {
        setActiveBreak(null);
        if (stored) {
          await clearActiveBreak();
        }
      }
    } catch (err) {
      setError(toMessage(err));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Tick: break elapsed while on break, otherwise shift elapsed.
  useEffect(() => {
    if (!entry?.clock_in || entry.clock_out) {
      setElapsedLabel("00:00:00");
      setTimerCaption("Ready when you are");
      return;
    }

    const tick = () => {
      const onBreak = Boolean(activeBreak && !activeBreak.end_at);
      const originIso = onBreak ? activeBreak!.start_at : entry.clock_in;
      const started = new Date(originIso).getTime();
      const seconds = Math.max(0, Math.floor((Date.now() - started) / 1000));
      setElapsedLabel(formatElapsed(seconds));
      setTimerCaption(onBreak ? "Break elapsed" : "Shift elapsed");
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [entry, activeBreak]);

  const run = useCallback(
    async (action: () => Promise<void>) => {
      if (!token || busy) {
        return;
      }
      setBusy(true);
      setError(null);
      try {
        await action();
      } catch (err) {
        setError(toMessage(err));
      } finally {
        setBusy(false);
      }
    },
    [token, busy],
  );

  const clockIn = useCallback(() => {
    void run(async () => {
      if (!token) {
        return;
      }
      setWarning(null);
      try {
        const created = await clockInApi(token);
        setEntry(created);
        setActiveBreak(null);
        await clearActiveBreak();
      } catch (err) {
        if (err instanceof ApiError && err.status === 409) {
          await refresh();
          return;
        }
        throw err;
      }
    });
  }, [run, token, refresh]);

  const startBreak = useCallback(() => {
    void run(async () => {
      if (!token || !entry) {
        return;
      }
      const created = await startBreakApi(token, entry.id);
      setActiveBreak(created);
      await saveActiveBreak({
        entryId: entry.id,
        breakId: created.id,
        startAt: created.start_at,
      });
    });
  }, [run, token, entry]);

  const endBreak = useCallback(() => {
    void run(async () => {
      if (!token || !activeBreak) {
        return;
      }
      const ended = await endBreakApi(token, activeBreak.id);
      setActiveBreak(ended);
      await clearActiveBreak();
    });
  }, [run, token, activeBreak]);

  const clockOut = useCallback(() => {
    void run(async () => {
      if (!token) {
        return;
      }
      const result = await clockOutApi(token);
      // Clear open session so Clock shows idle (History refetches on tab focus).
      setEntry(null);
      setActiveBreak(null);
      setWarning(result.breakRuleWarning);
      await clearActiveBreak();
    });
  }, [run, token]);

  const statusLabel = useMemo(() => {
    if (loading) {
      return "Loading…";
    }
    if (isOnBreak) {
      return "On break";
    }
    if (isClockedIn) {
      return "Clocked in";
    }
    if (error && !entry) {
      return "Couldn't load session";
    }
    return "Not clocked in";
  }, [loading, isOnBreak, isClockedIn, error, entry]);

  const statusTone = useMemo(() => {
    if (error && !entry && !loading) {
      return "error" as const;
    }
    if (isOnBreak) {
      return "break" as const;
    }
    if (isClockedIn) {
      return "active" as const;
    }
    return "idle" as const;
  }, [error, entry, loading, isOnBreak, isClockedIn]);

  return {
    entry,
    activeBreak,
    elapsedLabel,
    timerCaption,
    warning,
    error,
    loading,
    busy,
    isOnBreak,
    isClockedIn,
    statusLabel,
    statusTone,
    refresh,
    clockIn,
    startBreak,
    endBreak,
    clockOut,
  };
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
