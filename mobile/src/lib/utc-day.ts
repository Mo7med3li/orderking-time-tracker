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
