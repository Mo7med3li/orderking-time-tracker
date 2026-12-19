import type { SupabaseClient, User } from "@supabase/supabase-js";

export type SeedRole = "employee" | "admin";

export type SeedUserSpec = {
  email: string;
  password: string;
  name: string;
  role: SeedRole;
  weeklyTargetHours: number;
};

export type SeedShiftRow = {
  id: string;
  user_id: string;
  planned_start: string;
  planned_end: string;
  location: string;
  status: "planned" | "cancelled";
};

const DEFAULT_LOCATION = "Cairo HQ";

/**
 * Creates an Auth user or returns the existing one with the same email.
 * Uses the Admin API so we never insert into auth.users by hand.
 */
export async function ensureAuthUser(
  supabase: SupabaseClient,
  spec: SeedUserSpec,
): Promise<User> {
  const { data, error } = await supabase.auth.admin.createUser({
    email: spec.email,
    password: spec.password,
    email_confirm: true,
    user_metadata: { name: spec.name },
  });

  if (!error && data.user) {
    return data.user;
  }

  const alreadyExists =
    error?.message.toLowerCase().includes("already") ||
    error?.message.toLowerCase().includes("registered");

  if (!alreadyExists) {
    throw new Error(`Failed to create auth user ${spec.email}: ${error?.message}`);
  }

  const existing = await findAuthUserByEmail(supabase, spec.email);
  if (!existing) {
    throw new Error(`Auth user ${spec.email} reported as existing but was not found`);
  }
  return existing;
}

/**
 * Finds a user by email via paginated Admin listUsers.
 */
export async function findAuthUserByEmail(
  supabase: SupabaseClient,
  email: string,
): Promise<User | null> {
  const normalized = email.toLowerCase();
  let page = 1;
  const perPage = 200;

  for (;;) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw new Error(`listUsers failed: ${error.message}`);
    }

    const match = data.users.find((user) => user.email?.toLowerCase() === normalized);
    if (match) {
      return match;
    }

    if (data.users.length < perPage) {
      return null;
    }
    page += 1;
  }
}

/**
 * Upserts the app profile that extends auth.users (role + weekly target).
 */
export async function upsertProfile(
  supabase: SupabaseClient,
  userId: string,
  spec: SeedUserSpec,
): Promise<void> {
  const { error } = await supabase.from("profiles").upsert(
    {
      id: userId,
      name: spec.name,
      role: spec.role,
      weekly_target_hours: spec.weeklyTargetHours,
    },
    { onConflict: "id" },
  );

  if (error) {
    throw new Error(`upsertProfile failed for ${spec.email}: ${error.message}`);
  }
}

/**
 * Ensures the MVP break rule exists (30 minutes after 6 hours of work).
 */
export async function ensureDefaultBreakRule(supabase: SupabaseClient): Promise<void> {
  const { data, error } = await supabase
    .from("break_rules")
    .select("id")
    .eq("min_work_minutes", 360)
    .eq("required_break_minutes", 30)
    .maybeSingle();

  if (error) {
    throw new Error(`ensureDefaultBreakRule read failed: ${error.message}`);
  }

  if (data) {
    return;
  }

  const { error: insertError } = await supabase.from("break_rules").insert({
    min_work_minutes: 360,
    required_break_minutes: 30,
  });

  if (insertError) {
    throw new Error(`ensureDefaultBreakRule insert failed: ${insertError.message}`);
  }
}

const UPCOMING_DAYS = 7;

/**
 * Builds weekday planned shifts for the last `dayCount` calendar days
 * (inclusive of today) plus the next week of upcoming shifts (no entries).
 */
export function buildPlannedShiftsForUser(
  userId: string,
  dayCount: number,
  now = new Date(),
): Omit<SeedShiftRow, "id">[] {
  const shifts: Omit<SeedShiftRow, "id">[] = [];

  for (let dayOffset = dayCount - 1; dayOffset >= 0; dayOffset -= 1) {
    pushWeekdayShift(shifts, userId, startOfUtcDay(addDays(now, -dayOffset)));
  }

  // Future planned rows so the mobile Shifts tab can show upcoming date/start/end/location.
  for (let dayOffset = 1; dayOffset <= UPCOMING_DAYS; dayOffset += 1) {
    pushWeekdayShift(shifts, userId, startOfUtcDay(addDays(now, dayOffset)));
  }

  return shifts;
}

function pushWeekdayShift(
  shifts: Omit<SeedShiftRow, "id">[],
  userId: string,
  day: Date,
) {
  const weekday = day.getUTCDay();
  // Skip Friday/Saturday for a MENA-friendly demo week (Sun–Thu work pattern optional);
  // use Mon–Fri (UTC) so overtime/late demos stay dense.
  if (weekday === 0 || weekday === 6) {
    return;
  }

  shifts.push({
    user_id: userId,
    planned_start: withUtcHours(day, 9, 0).toISOString(),
    planned_end: withUtcHours(day, 17, 0).toISOString(),
    location: DEFAULT_LOCATION,
    status: "planned",
  });
}

/**
 * Inserts planned shifts and returns rows with ids.
 */
export async function seedShiftsForUser(
  supabase: SupabaseClient,
  userId: string,
  dayCount: number,
): Promise<SeedShiftRow[]> {
  const payload = buildPlannedShiftsForUser(userId, dayCount);
  if (payload.length === 0) {
    return [];
  }

  const { data, error } = await supabase.from("shifts").insert(payload).select("*");
  if (error) {
    throw new Error(`seedShiftsForUser failed: ${error.message}`);
  }

  return data as SeedShiftRow[];
}

type EntrySeedOptions = {
  /** First N shifts get a late clock-in (minutes after planned_start). */
  lateShiftCount: number;
  /** First N shifts get overtime past planned_end (minutes). */
  overtimeShiftCount: number;
  /** Admin profile id used when status is corrected. */
  correctedByAdminId: string;
};

/**
 * Creates closed time entries + a lunch break for each shift.
 * Mixes pending / approved / corrected statuses for the admin demo.
 */
export async function seedEntriesForUser(
  supabase: SupabaseClient,
  userId: string,
  shifts: SeedShiftRow[],
  options: EntrySeedOptions,
): Promise<void> {
  for (let index = 0; index < shifts.length; index += 1) {
    const shift = shifts[index];
    if (!shift) {
      continue;
    }

    const plannedStart = new Date(shift.planned_start);
    const plannedEnd = new Date(shift.planned_end);

    // Upcoming planned shifts stay empty so History/Clock stay about real punches.
    if (plannedStart.getTime() > Date.now()) {
      continue;
    }

    const lateMinutes = index < options.lateShiftCount ? 15 + (index % 3) * 5 : 0;
    const overtimeMinutes =
      index < options.overtimeShiftCount ? 45 + (index % 2) * 30 : 0;

    const clockIn = addMinutes(plannedStart, lateMinutes);
    const clockOut = addMinutes(plannedEnd, overtimeMinutes);

    const status = pickEntryStatus(index);
    const correctionNote =
      status === "corrected" ? "Adjusted clock-out after forgotten punch." : null;

    const { data: entry, error } = await supabase
      .from("time_entries")
      .insert({
        user_id: userId,
        shift_id: shift.id,
        clock_in: clockIn.toISOString(),
        clock_out: clockOut.toISOString(),
        status,
        correction_note: correctionNote,
        corrected_by: status === "corrected" ? options.correctedByAdminId : null,
      })
      .select("id")
      .single();

    if (error || !entry) {
      throw new Error(`seedEntriesForUser insert failed: ${error?.message}`);
    }

    // Mid-shift break (~30 minutes) so break-rule demos have real rows
    const breakStart = addMinutes(clockIn, 4 * 60);
    const breakEnd = addMinutes(breakStart, 30);

    const { error: breakError } = await supabase.from("breaks").insert({
      time_entry_id: entry.id,
      start_at: breakStart.toISOString(),
      end_at: breakEnd.toISOString(),
    });

    if (breakError) {
      throw new Error(`seedEntriesForUser break insert failed: ${breakError.message}`);
    }
  }
}

/**
 * Deletes prior demo shifts/entries for a user so re-seeding stays idempotent-ish.
 * Auth users and profiles are kept (upserted).
 */
export async function clearWorkDataForUser(
  supabase: SupabaseClient,
  userId: string,
): Promise<void> {
  const { error: entriesError } = await supabase
    .from("time_entries")
    .delete()
    .eq("user_id", userId);

  if (entriesError) {
    throw new Error(`clearWorkDataForUser time_entries failed: ${entriesError.message}`);
  }

  const { error: shiftsError } = await supabase.from("shifts").delete().eq("user_id", userId);
  if (shiftsError) {
    throw new Error(`clearWorkDataForUser shifts failed: ${shiftsError.message}`);
  }
}

function pickEntryStatus(index: number): "pending" | "approved" | "corrected" {
  if (index % 5 === 0) {
    return "corrected";
  }
  if (index % 2 === 0) {
    return "approved";
  }
  return "pending";
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function withUtcHours(day: Date, hours: number, minutes: number): Date {
  const next = new Date(day);
  next.setUTCHours(hours, minutes, 0, 0);
  return next;
}
