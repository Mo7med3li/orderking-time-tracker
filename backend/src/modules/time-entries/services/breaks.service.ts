import { getSupabaseService } from "../../../lib/supabase";
import { AppError } from "../../../utils/response/error.response";
import type { AuthUser } from "../../../middlewares/auth.middleware";
import timeEntriesService from "./time-entries.service";

export type BreakRow = {
  id: string;
  time_entry_id: string;
  start_at: string;
  end_at: string | null;
  created_at: string;
};

class BreaksService {
  /**
   * Starts a break on an open entry owned by the user.
   */
  startBreak = async (user: AuthUser, timeEntryId: string): Promise<BreakRow> => {
    const entry = await timeEntriesService.getOwnedEntryOrThrow(
      timeEntryId,
      user.id,
    );

    if (entry.clock_out) {
      throw new AppError(400, "Bad Request", "Cannot start a break on a closed entry");
    }

    const running = await this.findRunningBreakForEntry(entry.id);
    if (running) {
      throw new AppError(
        409,
        "Conflict",
        "A break is already running on this time entry",
      );
    }

    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("breaks")
      .insert({
        time_entry_id: entry.id,
        start_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        "Internal Server Error",
        error?.message ?? "Could not start break",
      );
    }

    return data as BreakRow;
  };

  /**
   * Ends a running break owned by the user (via its time entry).
   */
  endBreak = async (user: AuthUser, breakId: string): Promise<BreakRow> => {
    const supabase = getSupabaseService();
    const { data: breakRow, error } = await supabase
      .from("breaks")
      .select("*")
      .eq("id", breakId)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    if (!breakRow) {
      throw new AppError(404, "Not Found", "Break not found");
    }

    const row = breakRow as BreakRow;
    if (row.end_at) {
      throw new AppError(400, "Bad Request", "This break is already ended");
    }

    await timeEntriesService.getOwnedEntryOrThrow(row.time_entry_id, user.id);

    const { data, error: updateError } = await supabase
      .from("breaks")
      .update({ end_at: new Date().toISOString() })
      .eq("id", breakId)
      .select("*")
      .single();

    if (updateError || !data) {
      throw new AppError(
        500,
        "Internal Server Error",
        updateError?.message ?? "Could not end break",
      );
    }

    return data as BreakRow;
  };

  findRunningBreakForEntry = async (
    timeEntryId: string,
  ): Promise<BreakRow | null> => {
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("breaks")
      .select("*")
      .eq("time_entry_id", timeEntryId)
      .is("end_at", null)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return (data as BreakRow | null) ?? null;
  };

  /** Active company break rule for in-app display (e.g. 30 min after 6 h). */
  getActiveRule = async (): Promise<{
    min_work_minutes: number;
    required_break_minutes: number;
  } | null> => {
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("break_rules")
      .select("min_work_minutes, required_break_minutes")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return data;
  };
}

export default new BreaksService();
