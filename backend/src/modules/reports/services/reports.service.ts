import { getSupabaseService } from "../../../lib/supabase";
import { AppError } from "../../../utils/response/error.response";
import {
  addUtcDays,
  startOfUtcDay,
  startOfUtcWeekMonday,
} from "../../../utils/date/utc";
import type { ReportsQuery } from "../schema/reports.validation";

/** PostgREST default page size; page until exhausted so large weeks are not truncated. */
const REPORT_PAGE_SIZE = 1000;

type TimeEntryRow = {
  id: string;
  user_id: string;
  shift_id: string | null;
  clock_in: string;
  clock_out: string | null;
  status: string;
};

type BreakRow = {
  time_entry_id: string;
  start_at: string;
  end_at: string | null;
};

type ShiftRow = {
  id: string;
  planned_start: string;
  planned_end: string;
};

type ProfileRow = {
  id: string;
  name: string;
};

export type ReportsSummary = {
  from: string;
  to: string;
  clockedInNow: number;
  hoursThisWeek: number;
  overtimeHours: number;
  lateToday: number;
};

export type ReportsOverviewDay = {
  date: string;
  hours: number;
  overtimeHours: number;
  lateCount: number;
};

export type ReportsStatusCount = {
  status: "pending" | "approved" | "corrected";
  count: number;
};

export type ReportsEmployeeHours = {
  userId: string;
  name: string;
  hours: number;
};

export type ReportsOverview = ReportsSummary & {
  lateThisWeek: number;
  pendingApprovals: number;
  correctedThisWeek: number;
  plannedShifts: number;
  cancelledShifts: number;
  days: ReportsOverviewDay[];
  statusMix: ReportsStatusCount[];
  hoursByEmployee: ReportsEmployeeHours[];
};

type ComputedRow = {
  entry: TimeEntryRow;
  employeeName: string;
  workedMinutes: number;
  late: boolean;
  overtimeMinutes: number;
};

class ReportsService {
  summary = async (query: ReportsQuery): Promise<ReportsSummary> => {
    const window = resolveWindow(query);
    const [rows, clockedInNow, lateToday] = await Promise.all([
      this.loadComputedRows(window.from, window.to),
      this.countOpenEntries(),
      this.countLateToday(),
    ]);

    let workedMinutes = 0;
    let overtimeMinutes = 0;
    for (const row of rows) {
      workedMinutes += row.workedMinutes;
      overtimeMinutes += row.overtimeMinutes;
    }

    return {
      from: window.from,
      to: window.to,
      clockedInNow,
      hoursThisWeek: roundHours(workedMinutes),
      overtimeHours: roundHours(overtimeMinutes),
      lateToday,
    };
  };

  /**
   * Dashboard overview: summary tiles plus daily, status, and employee series.
   * Reuses the same closed-entry hours math as summary and CSV export.
   */
  overview = async (query: ReportsQuery): Promise<ReportsOverview> => {
    const window = resolveWindow(query);
    const [rows, clockedInNow, lateToday, shiftCounts] = await Promise.all([
      this.loadComputedRows(window.from, window.to),
      this.countOpenEntries(),
      this.countLateToday(),
      this.countShiftsInWindow(window.from, window.to),
    ]);

    let workedMinutes = 0;
    let overtimeMinutes = 0;
    let lateThisWeek = 0;
    let pendingApprovals = 0;
    let correctedThisWeek = 0;
    const statusCounts = { pending: 0, approved: 0, corrected: 0 };
    const dayBuckets = new Map<
      string,
      { workedMinutes: number; overtimeMinutes: number; lateCount: number }
    >();
    const employeeMinutes = new Map<string, { name: string; minutes: number }>();

    for (const date of eachUtcDate(window.from, window.to)) {
      dayBuckets.set(date, {
        workedMinutes: 0,
        overtimeMinutes: 0,
        lateCount: 0,
      });
    }

    for (const row of rows) {
      workedMinutes += row.workedMinutes;
      overtimeMinutes += row.overtimeMinutes;
      if (row.late) {
        lateThisWeek += 1;
      }

      const status = row.entry.status;
      if (status === "pending" || status === "approved" || status === "corrected") {
        statusCounts[status] += 1;
      }
      if (status === "pending") {
        pendingApprovals += 1;
      }
      if (status === "corrected") {
        correctedThisWeek += 1;
      }

      const date = utcDateKey(row.entry.clock_in);
      const bucket = dayBuckets.get(date) ?? {
        workedMinutes: 0,
        overtimeMinutes: 0,
        lateCount: 0,
      };
      bucket.workedMinutes += row.workedMinutes;
      bucket.overtimeMinutes += row.overtimeMinutes;
      if (row.late) {
        bucket.lateCount += 1;
      }
      dayBuckets.set(date, bucket);

      const current = employeeMinutes.get(row.entry.user_id) ?? {
        name: row.employeeName,
        minutes: 0,
      };
      current.minutes += row.workedMinutes;
      if (!current.name && row.employeeName) {
        current.name = row.employeeName;
      }
      employeeMinutes.set(row.entry.user_id, current);
    }

    const days = [...dayBuckets.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, bucket]) => ({
        date,
        hours: roundHours(bucket.workedMinutes),
        overtimeHours: roundHours(bucket.overtimeMinutes),
        lateCount: bucket.lateCount,
      }));

    const hoursByEmployee = [...employeeMinutes.entries()]
      .map(([userId, value]) => ({
        userId,
        name: value.name || "Unknown",
        hours: roundHours(value.minutes),
      }))
      .sort((left, right) => right.hours - left.hours);

    return {
      from: window.from,
      to: window.to,
      clockedInNow,
      hoursThisWeek: roundHours(workedMinutes),
      overtimeHours: roundHours(overtimeMinutes),
      lateToday,
      lateThisWeek,
      pendingApprovals,
      correctedThisWeek,
      plannedShifts: shiftCounts.planned,
      cancelledShifts: shiftCounts.cancelled,
      days,
      statusMix: [
        { status: "pending", count: statusCounts.pending },
        { status: "approved", count: statusCounts.approved },
        { status: "corrected", count: statusCounts.corrected },
      ],
      hoursByEmployee,
    };
  };

  exportCsv = async (query: ReportsQuery): Promise<string> => {
    const window = resolveWindow(query);
    const rows = await this.loadComputedRows(window.from, window.to);
    const header =
      "entryId,userId,employeeName,clockIn,clockOut,status,workedMinutes,late,overtimeMinutes";

    const lines = rows.map((row) =>
      [
        row.entry.id,
        row.entry.user_id,
        csvEscape(row.employeeName),
        row.entry.clock_in,
        row.entry.clock_out ?? "",
        row.entry.status,
        String(row.workedMinutes),
        row.late ? "true" : "false",
        String(row.overtimeMinutes),
      ].join(","),
    );

    return [header, ...lines].join("\n");
  };

  private loadComputedRows = async (
    from: string,
    to: string,
  ): Promise<ComputedRow[]> => {
    const closed = await this.loadClosedEntriesInWindow(from, to);
    if (closed.length === 0) {
      return [];
    }

    const entryIds = closed.map((entry) => entry.id);
    const shiftIds = [
      ...new Set(
        closed
          .map((entry) => entry.shift_id)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const userIds = [...new Set(closed.map((entry) => entry.user_id))];

    const [breaks, shifts, profiles] = await Promise.all([
      this.loadBreaks(entryIds),
      this.loadShifts(shiftIds),
      this.loadProfiles(userIds),
    ]);

    const breaksByEntry = groupBreaks(breaks);
    const shiftById = new Map(shifts.map((shift) => [shift.id, shift]));
    const nameByUser = new Map(profiles.map((profile) => [profile.id, profile.name]));

    return closed.map((entry) => {
      const workedMinutes = computeWorkedMinutes(
        entry,
        breaksByEntry.get(entry.id) ?? [],
      );
      const shift = entry.shift_id ? shiftById.get(entry.shift_id) : undefined;
      return {
        entry,
        employeeName: nameByUser.get(entry.user_id) ?? "",
        workedMinutes,
        late: isLate(entry, shift),
        overtimeMinutes: computeOvertimeMinutes(entry, shift),
      };
    });
  };

  private loadClosedEntriesInWindow = async (
    from: string,
    to: string,
  ): Promise<TimeEntryRow[]> => {
    const supabase = getSupabaseService();
    const rows: TimeEntryRow[] = [];
    let offset = 0;

    for (;;) {
      const { data, error } = await supabase
        .from("time_entries")
        .select("id, user_id, shift_id, clock_in, clock_out, status")
        .not("clock_out", "is", null)
        .gte("clock_in", from)
        .lte("clock_in", to)
        .order("clock_in", { ascending: true })
        .range(offset, offset + REPORT_PAGE_SIZE - 1);

      if (error) {
        throw new AppError(500, "Internal Server Error", error.message);
      }

      const page = (data ?? []) as TimeEntryRow[];
      rows.push(...page);
      if (page.length < REPORT_PAGE_SIZE) {
        break;
      }
      offset += REPORT_PAGE_SIZE;
    }

    return rows;
  };

  private countOpenEntries = async (): Promise<number> => {
    const supabase = getSupabaseService();
    const { count, error } = await supabase
      .from("time_entries")
      .select("id", { count: "exact", head: true })
      .is("clock_out", null);

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return count ?? 0;
  };

  private countLateToday = async (): Promise<number> => {
    const start = startOfUtcDay(new Date());
    const end = addUtcDays(start, 1);
    const supabase = getSupabaseService();

    const { data: entries, error } = await supabase
      .from("time_entries")
      .select("id, user_id, shift_id, clock_in, clock_out, status")
      .gte("clock_in", start.toISOString())
      .lt("clock_in", end.toISOString());

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    const today = (entries ?? []) as TimeEntryRow[];
    const shiftIds = [
      ...new Set(
        today
          .map((entry) => entry.shift_id)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const shifts = await this.loadShifts(shiftIds);
    const shiftById = new Map(shifts.map((shift) => [shift.id, shift]));

    return today.filter((entry) => {
      const shift = entry.shift_id ? shiftById.get(entry.shift_id) : undefined;
      return isLate(entry, shift);
    }).length;
  };

  private countShiftsInWindow = async (
    from: string,
    to: string,
  ): Promise<{ planned: number; cancelled: number }> => {
    const supabase = getSupabaseService();
    let planned = 0;
    let cancelled = 0;
    let offset = 0;

    for (;;) {
      const { data, error } = await supabase
        .from("shifts")
        .select("status")
        .gte("planned_start", from)
        .lte("planned_start", to)
        .range(offset, offset + REPORT_PAGE_SIZE - 1);

      if (error) {
        throw new AppError(500, "Internal Server Error", error.message);
      }

      const page = (data ?? []) as { status: string }[];
      for (const row of page) {
        if (row.status === "cancelled") {
          cancelled += 1;
        } else {
          planned += 1;
        }
      }
      if (page.length < REPORT_PAGE_SIZE) {
        break;
      }
      offset += REPORT_PAGE_SIZE;
    }

    return { planned, cancelled };
  };

  private loadBreaks = async (entryIds: string[]): Promise<BreakRow[]> => {
    if (entryIds.length === 0) {
      return [];
    }
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("breaks")
      .select("time_entry_id, start_at, end_at")
      .in("time_entry_id", entryIds);

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return (data ?? []) as BreakRow[];
  };

  private loadShifts = async (shiftIds: string[]): Promise<ShiftRow[]> => {
    if (shiftIds.length === 0) {
      return [];
    }
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("shifts")
      .select("id, planned_start, planned_end")
      .in("id", shiftIds);

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return (data ?? []) as ShiftRow[];
  };

  private loadProfiles = async (userIds: string[]): Promise<ProfileRow[]> => {
    if (userIds.length === 0) {
      return [];
    }
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, name")
      .in("id", userIds);

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return (data ?? []) as ProfileRow[];
  };
}

function resolveWindow(query: ReportsQuery): { from: string; to: string } {
  const now = new Date();
  return {
    from: query.from ?? startOfUtcWeekMonday(now).toISOString(),
    to: query.to ?? now.toISOString(),
  };
}

function groupBreaks(breaks: BreakRow[]): Map<string, BreakRow[]> {
  const grouped = new Map<string, BreakRow[]>();
  for (const row of breaks) {
    const list = grouped.get(row.time_entry_id) ?? [];
    list.push(row);
    grouped.set(row.time_entry_id, list);
  }
  return grouped;
}

function computeWorkedMinutes(entry: TimeEntryRow, breaks: BreakRow[]): number {
  if (!entry.clock_out) {
    return 0;
  }

  const spanMs =
    new Date(entry.clock_out).getTime() - new Date(entry.clock_in).getTime();
  let breakMs = 0;
  for (const row of breaks) {
    if (!row.end_at) {
      continue;
    }
    breakMs += new Date(row.end_at).getTime() - new Date(row.start_at).getTime();
  }

  return Math.max(0, Math.round((spanMs - breakMs) / 60_000));
}

function isLate(entry: TimeEntryRow, shift: ShiftRow | undefined): boolean {
  if (!shift) {
    return false;
  }
  return new Date(entry.clock_in).getTime() > new Date(shift.planned_start).getTime();
}

function computeOvertimeMinutes(
  entry: TimeEntryRow,
  shift: ShiftRow | undefined,
): number {
  if (!shift || !entry.clock_out) {
    return 0;
  }
  const extraMs =
    new Date(entry.clock_out).getTime() - new Date(shift.planned_end).getTime();
  return extraMs > 0 ? Math.round(extraMs / 60_000) : 0;
}

function roundHours(minutes: number): number {
  return Math.round((minutes / 60) * 100) / 100;
}

function utcDateKey(iso: string): string {
  return startOfUtcDay(new Date(iso)).toISOString().slice(0, 10);
}

function eachUtcDate(from: string, to: string): string[] {
  const dates: string[] = [];
  let cursor = startOfUtcDay(new Date(from));
  const end = startOfUtcDay(new Date(to));
  while (cursor.getTime() <= end.getTime()) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor = addUtcDays(cursor, 1);
  }
  return dates;
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

export default new ReportsService();
