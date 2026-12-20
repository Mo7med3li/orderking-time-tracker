import { getSupabaseService } from "../../../lib/supabase";
import { AppError } from "../../../utils/response/error.response";
import type { AuthUser } from "../../../middlewares/auth.middleware";
import { addUtcDays, startOfUtcDay } from "../../../utils/date/utc";
import {
  attachEmployeeNames,
  loadProfileOrThrow,
} from "../../auth/services/profile.helper";
import type {
  AdminShiftsQuery,
  CreateShiftBody,
  MyShiftsQuery,
  UpdateShiftBody,
} from "../schema/shifts.validation";

export type ShiftRow = {
  id: string;
  user_id: string;
  planned_start: string;
  planned_end: string;
  location: string;
  status: "planned" | "cancelled";
  created_at: string;
  updated_at: string;
};

/** Admin list row: shift plus the employee display name. */
export type ShiftAdminListItem = ShiftRow & {
  employeeName: string;
};

class ShiftsService {
  /**
   * Lists the caller's shifts. Default window: last 7 UTC days through open future.
   */
  listMine = async (user: AuthUser, query: MyShiftsQuery) => {
    const { from, to } = resolveMineWindow(query);
    const supabase = getSupabaseService();

    let builder = supabase
      .from("shifts")
      .select("*")
      .eq("user_id", user.id)
      .gte("planned_start", from)
      .order("planned_start", { ascending: true });

    if (to) {
      builder = builder.lte("planned_start", to);
    }

    const { data, error } = await builder;

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    return { items: (data ?? []) as ShiftRow[] };
  };

  /**
   * Admin list with optional filters and pagination.
   */
  listAll = async (query: AdminShiftsQuery) => {
    const supabase = getSupabaseService();
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let builder = supabase
      .from("shifts")
      .select("*", { count: "exact" })
      .order("planned_start", { ascending: false });

    if (query.userId) {
      builder = builder.eq("user_id", query.userId);
    }
    if (query.from) {
      builder = builder.gte("planned_start", query.from);
    }
    if (query.to) {
      builder = builder.lte("planned_start", query.to);
    }

    const { data, error, count } = await builder.range(from, to);

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    const items = await attachEmployeeNames(
      supabase,
      (data ?? []) as ShiftRow[],
    );

    return {
      items,
      page,
      limit,
      total: count ?? 0,
    };
  };

  create = async (body: CreateShiftBody): Promise<ShiftRow> => {
    const supabase = getSupabaseService();
    await loadProfileOrThrow(supabase, body.userId);

    const { data, error } = await supabase
      .from("shifts")
      .insert({
        user_id: body.userId,
        planned_start: body.plannedStart,
        planned_end: body.plannedEnd,
        location: body.location ?? "Main branch",
        status: body.status ?? "planned",
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        "Internal Server Error",
        error?.message ?? "Could not create shift",
      );
    }

    return data as ShiftRow;
  };

  update = async (id: string, body: UpdateShiftBody): Promise<ShiftRow> => {
    const supabase = getSupabaseService();
    const existing = await this.getByIdOrThrow(id);

    const plannedStart = body.plannedStart ?? existing.planned_start;
    const plannedEnd = body.plannedEnd ?? existing.planned_end;

    if (new Date(plannedEnd) <= new Date(plannedStart)) {
      throw new AppError(
        400,
        "Bad Request",
        "plannedEnd must be after plannedStart",
      );
    }

    const patch: Record<string, string> = {};
    if (body.plannedStart !== undefined) {
      patch.planned_start = body.plannedStart;
    }
    if (body.plannedEnd !== undefined) {
      patch.planned_end = body.plannedEnd;
    }
    if (body.location !== undefined) {
      patch.location = body.location;
    }
    if (body.status !== undefined) {
      patch.status = body.status;
    }

    const { data, error } = await supabase
      .from("shifts")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      throw new AppError(
        500,
        "Internal Server Error",
        error?.message ?? "Could not update shift",
      );
    }

    return data as ShiftRow;
  };

  private getByIdOrThrow = async (id: string): Promise<ShiftRow> => {
    const supabase = getSupabaseService();
    const { data, error } = await supabase
      .from("shifts")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new AppError(500, "Internal Server Error", error.message);
    }

    if (!data) {
      throw new AppError(404, "Not Found", "Shift not found");
    }

    return data as ShiftRow;
  };
}

function resolveMineWindow(query: MyShiftsQuery): {
  from: string;
  to: string | null;
} {
  if (query.from || query.to) {
    return {
      from: query.from ?? startOfUtcDay(addUtcDays(new Date(), -7)).toISOString(),
      to: query.to ?? null,
    };
  }

  const from = startOfUtcDay(addUtcDays(new Date(), -7));
  return { from: from.toISOString(), to: null };
}

export default new ShiftsService();
