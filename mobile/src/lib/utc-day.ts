/** Match backend findTodaysShiftId — UTC calendar day. */
export function isSameUtcDay(iso: string, now = new Date()): boolean {
  const date = new Date(iso);
  return (
    date.getUTCFullYear() === now.getUTCFullYear() &&
    date.getUTCMonth() === now.getUTCMonth() &&
    date.getUTCDate() === now.getUTCDate()
  );
}

export function formatMinutes(total: number): string {
  if (total < 60) {
    return `${total}m`;
  }
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

/** Monday 00:00 UTC of the week containing `date`. Matches backend week bounds. */
export function startOfUtcWeekMonday(date: Date): Date {
  const start = startOfUtcDay(date);
  const weekday = start.getUTCDay();
  const daysFromMonday = weekday === 0 ? 6 : weekday - 1;
  start.setUTCDate(start.getUTCDate() - daysFromMonday);
  return start;
}

export function utcWeekKey(iso: string): string {
  return startOfUtcWeekMonday(new Date(iso)).toISOString();
}

/** Local calendar day for History day headers. */
export function localDayKey(iso: string): string {
  const date = new Date(iso);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
