import { getSupabaseService } from "../../../lib/supabase";
import { AppError } from "../../../utils/response/error.response";
import type { AuthUser } from "../../../middlewares/auth.middleware";
import { addUtcDays, startOfUtcDay } from "../../../utils/date/utc";
import type {
  AdminEntriesQuery,
  CorrectTimeEntryBody,
  MyEntriesQuery,
} from "../schema/time-entries.validation";

export type TimeEntryRow = {
  id: string;
  user_id: string;
  shift_id: string | null;
  clock_in: string;
  clock_out: string | null;
  status: "pending" | "approved" | "corrected";
  corrected_by: string | null;
  correction_note: string | null;
  created_at: string;
  updated_at: string;
};

/** Entry plus break/work totals for list UIs (History, admin table). */
export type TimeEntryListItem = TimeEntryRow & {
  break_minutes: number;
  /** Net worked minutes after breaks; null while still clocked in. */
  worked_minutes: number | null;
};

/** Admin list row: list item plus the employee display name. */
export type TimeEntryAdminListItem = TimeEntryListItem & {
  employeeName: string;
};

class TimeEntriesService {
  /**
   * Opens a new time entry for the user.
   * Rejects if one is already open (clock_out is null).
   */
  clockIn = async (user: AuthUser): Promise<TimeEntryRow> => {
    const supabase = getSupabaseService();
    const open = await this.findOpenEntry(user.id);
    if (open) {
      throw new AppError(
        409,
        "Conflict",
        "You already have an open time entry. Clock out before clocking in again.",
      );
    }

    const shiftId = await this.findTodaysShiftId(user.id);
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("time_entries")
      .insert({
        user_id: user.id,
        shift_id: shiftId,
        clock_in: now,
        status: "pending",
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        "Internal Server Error",
        error?.message ?? "Could not clock in",
      );
    }

    return data as TimeEntryRow;
  };

  /**
   * Closes the user's open entry. May include a break-rule warning.
   */
  clockOut = async (
    user: AuthUser,
  ): Promise<{ entry: TimeEntryRow; breakRuleWarning: string | null }> => {
    const supabase = getSupabaseService();
    const open = await this.findOpenEntry(user.id);
    if (!open) {
      throw new AppError(400, "Bad Request", "No open time entry to clock out");
    }

    const runningBreak = await this.findRunningBreakForEntry(open.id);
    if (runningBreak) {
      throw new AppError(
        409,
        "Conflict",
        "End your running break before clocking out",
      );
    }

    const clockOut = new Date().toISOString();
    const { data, error } = await supabase
      .from("time_entries")
      .update({ clock_out: clockOut })
      .eq("id", open.id)
      .eq("user_id", user.id)
      .select("*")
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        "Internal Server Error",
        error?.message ?? "Could not clock out",
      );
    }

    const entry = data as TimeEntryRow;
    const breakRuleWarning = await this.buildBreakRuleWarning(entry);

    return { entry, breakRuleWarning };
  };

  listMine = async (user: AuthUser, query: MyEntriesQuery) => {
    const supabase = getSupabaseService();
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from("time_entries")
      .select("*", { count: "exact" })
      .eq("user_id", user.id)
      .order("clock_in", { ascending: false })
      .range(from, to);

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    const items = await this.attachBreakSummaries(
      (data ?? []) as TimeEntryRow[],
    );

    return {
      items,
      page,
      limit,
      total: count ?? 0,
    };
  };

  /**
   * Admin list with optional filters and pagination.
   */
  listAll = async (query: AdminEntriesQuery) => {
    const supabase = getSupabaseService();
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let builder = supabase
      .from("time_entries")
      .select("*", { count: "exact" })
      .order("clock_in", { ascending: false });

    if (query.userId) {
      builder = builder.eq("user_id", query.userId);
    }
    if (query.status) {
      builder = builder.eq("status", query.status);
    }
    if (query.from) {
      builder = builder.gte("clock_in", query.from);
    }
    if (query.to) {
      builder = builder.lte("clock_in", query.to);
    }

    const { data, error, count } = await builder.range(from, to);

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    const items = await this.attachEmployeeNames(
      await this.attachBreakSummaries((data ?? []) as TimeEntryRow[]),
    );

    return {
      items,
      page,
      limit,
      total: count ?? 0,
    };
  };

  /**
   * Approves a closed entry. Already-approved rows stay fail-closed with 409.
   */
  approve = async (entryId: string): Promise<TimeEntryRow> => {
    const entry = await this.getByIdOrThrow(entryId);
    this.assertClosed(entry, "approve");

    if (entry.status === "approved") {
      throw new AppError(409, "Conflict", "This time entry is already approved");
    }

    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("time_entries")
      .update({ status: "approved" })
      .eq("id", entryId)
      .select("*")
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        "Internal Server Error",
        error?.message ?? "Could not approve time entry",
      );
    }

    return data as TimeEntryRow;
  };

  /**
   * Corrects clock times on a closed entry. Note is required by schema + DB.
   */
  correct = async (
    admin: AuthUser,
    entryId: string,
    body: CorrectTimeEntryBody,
  ): Promise<TimeEntryRow> => {
    const entry = await this.getByIdOrThrow(entryId);
    this.assertClosed(entry, "correct");

    const clockIn = body.clockIn ?? entry.clock_in;
    const clockOut = body.clockOut ?? entry.clock_out;

    if (!clockOut || new Date(clockOut) <= new Date(clockIn)) {
      throw new AppError(400, "Bad Request", "clockOut must be after clockIn");
    }

    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("time_entries")
      .update({
        clock_in: clockIn,
        clock_out: clockOut,
        status: "corrected",
        corrected_by: admin.id,
        correction_note: body.correctionNote,
      })
      .eq("id", entryId)
      .select("*")
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        "Internal Server Error",
        error?.message ?? "Could not correct time entry",
      );
    }

    return data as TimeEntryRow;
  };

  /** Returns the open entry for a user, or null. */
  findOpenEntry = async (userId: string): Promise<TimeEntryRow | null> => {
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("time_entries")
      .select("*")
      .eq("user_id", userId)
      .is("clock_out", null)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return (data as TimeEntryRow | null) ?? null;
  };

  getOwnedEntryOrThrow = async (
    entryId: string,
    userId: string,
  ): Promise<TimeEntryRow> => {
    const entry = await this.getByIdOrThrow(entryId);
    if (entry.user_id !== userId) {
      throw new AppError(403, "Forbidden", "You do not own this time entry");
    }
    return entry;
  };

  private getByIdOrThrow = async (entryId: string): Promise<TimeEntryRow> => {
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("time_entries")
      .select("*")
      .eq("id", entryId)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    if (!data) {
      throw new AppError(404, "Not Found", "Time entry not found");
    }

    return data as TimeEntryRow;
  };

  private assertClosed = (
    entry: TimeEntryRow,
    action: "approve" | "correct",
  ): void => {
    if (!entry.clock_out) {
      throw new AppError(
        400,
        "Bad Request",
        `Cannot ${action} an open time entry. The employee must clock out first.`,
      );
    }
  };

  private findRunningBreakForEntry = async (
    timeEntryId: string,
  ): Promise<{ id: string } | null> => {
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("breaks")
      .select("id")
      .eq("time_entry_id", timeEntryId)
      .is("end_at", null)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return data;
  };

  /**
   * Batch-loads breaks for the page of entries and attaches totals.
   * Open breaks count elapsed time until now (fail-open for display, not payroll).
   */
  private attachBreakSummaries = async (
    entries: TimeEntryRow[],
  ): Promise<TimeEntryListItem[]> => {
    if (entries.length === 0) {
      return [];
    }

    const supabase = getSupabaseService();
    const ids = entries.map((entry) => entry.id);
    const { data, error } = await supabase
      .from("breaks")
      .select("time_entry_id, start_at, end_at")
      .in("time_entry_id", ids);

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    const byEntry = new Map<
      string,
      { start_at: string; end_at: string | null }[]
    >();
    for (const row of data ?? []) {
      const list = byEntry.get(row.time_entry_id) ?? [];
      list.push({ start_at: row.start_at, end_at: row.end_at });
      byEntry.set(row.time_entry_id, list);
    }

    const now = Date.now();
    return entries.map((entry) => {
      const breaks = byEntry.get(entry.id) ?? [];
      let breakMs = 0;
      for (const row of breaks) {
        const endMs = row.end_at ? new Date(row.end_at).getTime() : now;
        breakMs += Math.max(0, endMs - new Date(row.start_at).getTime());
      }
      const breakMinutes = Math.round(breakMs / 60_000);

      let workedMinutes: number | null = null;
      if (entry.clock_out) {
        const spanMs =
          new Date(entry.clock_out).getTime() -
          new Date(entry.clock_in).getTime();
        workedMinutes = Math.max(
          0,
          Math.round((spanMs - breakMs) / 60_000),
        );
      }

      return {
        ...entry,
        break_minutes: breakMinutes,
        worked_minutes: workedMinutes,
      };
    });
  };

  /**
   * Batch-loads profile names for the current admin page.
   * Missing profiles stay visible as "Unknown" so one bad row does not hide the list.
   */
  private attachEmployeeNames = async (
    entries: TimeEntryListItem[],
  ): Promise<TimeEntryAdminListItem[]> => {
    if (entries.length === 0) {
      return [];
    }

    const supabase = getSupabaseService();
    const userIds = [...new Set(entries.map((entry) => entry.user_id))];
    const { data, error } = await supabase
      .from("profiles")
      .select("id, name")
      .in("id", userIds);

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    const nameByUser = new Map(
      ((data ?? []) as { id: string; name: string }[]).map((profile) => [
        profile.id,
        profile.name,
      ]),
    );

    return entries.map((entry) => ({
      ...entry,
      employeeName: nameByUser.get(entry.user_id) || "Unknown",
    }));
  };

  /**
   * Links clock-in to today's planned shift when one exists (UTC calendar day).
   */
  private findTodaysShiftId = async (userId: string): Promise<string | null> => {
    const supabase = getSupabaseService();
    const start = startOfUtcDay(new Date());
    const end = addUtcDays(start, 1);

    const { data, error } = await supabase
      .from("shifts")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "planned")
      .gte("planned_start", start.toISOString())
      .lt("planned_start", end.toISOString())
      .order("planned_start", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return data?.id ?? null;
  };

  private buildBreakRuleWarning = async (
    entry: TimeEntryRow,
  ): Promise<string | null> => {
    if (!entry.clock_out) {
      return null;
    }

    const supabase = getSupabaseService();
    const { data: rule, error: ruleError } = await supabase
      .from("break_rules")
      .select("min_work_minutes, required_break_minutes")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (ruleError) {
      throw new AppError(500, "Internal Server Error", ruleError.message);
    }

    if (!rule) {
      return null;
    }

    const { data: breaks, error: breaksError } = await supabase
      .from("breaks")
      .select("start_at, end_at")
      .eq("time_entry_id", entry.id);

    if (breaksError) {
      throw new AppError(500, "Internal Server Error", breaksError.message);
    }

    const clockInMs = new Date(entry.clock_in).getTime();
    const clockOutMs = new Date(entry.clock_out).getTime();
    let breakMs = 0;

    for (const row of breaks ?? []) {
      if (!row.end_at) {
        continue;
      }
      breakMs +=
        new Date(row.end_at).getTime() - new Date(row.start_at).getTime();
    }

    const workedMinutes = Math.max(
      0,
      Math.round((clockOutMs - clockInMs - breakMs) / 60_000),
    );
    const breakMinutes = Math.round(breakMs / 60_000);

    if (
      workedMinutes >= rule.min_work_minutes &&
      breakMinutes < rule.required_break_minutes
    ) {
      return `Break rule not met: at least ${rule.required_break_minutes} minutes of break are required after ${rule.min_work_minutes} minutes of work (worked ${workedMinutes}m, broke ${breakMinutes}m).`;
    }

    return null;
  };
}

export default new TimeEntriesService();
