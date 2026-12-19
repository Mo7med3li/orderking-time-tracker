import { kvDelete, kvGet, kvSet } from "./kv-store";

const KEY = "orderking_active_break";

export type ActiveBreakRef = {
  entryId: string;
  breakId: string;
  /** ISO start time — needed so the break timer survives app restarts. */
  startAt: string;
};

/** Remembers the running break id across app restarts (API has no list-breaks yet). */
export async function saveActiveBreak(ref: ActiveBreakRef) {
  await kvSet(KEY, JSON.stringify(ref));
}

export async function getActiveBreak(): Promise<ActiveBreakRef | null> {
  const raw = await kvGet(KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<ActiveBreakRef>;
    if (!parsed.entryId || !parsed.breakId || !parsed.startAt) {
      await kvDelete(KEY);
      return null;
    }
    return {
      entryId: parsed.entryId,
      breakId: parsed.breakId,
      startAt: parsed.startAt,
    };
  } catch {
    await kvDelete(KEY);
    return null;
  }
}

export async function clearActiveBreak() {
  await kvDelete(KEY);
}
