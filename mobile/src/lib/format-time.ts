/** Short local date + time for list rows. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Elapsed between two ISO times, or null if either missing. */
export function formatDuration(
  startIso: string,
  endIso: string | null,
): string | null {
  if (!endIso) {
    return null;
  }
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime();
  if (ms < 0) {
    return null;
  }
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes}m`;
  }
  return `${hours}h ${minutes}m`;
}
