/**
 * Seed OrderKing demo users + 2 weeks of shifts/entries, plus next week’s planned shifts.
 *
 * Prerequisites:
 * 1. Apply backend/supabase/schema.sql in the Supabase SQL Editor
 * 2. Fill backend/.env (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY at minimum)
 *
 * Run from the backend folder: npm run seed
 *
 * Fail closed: any missing env or insert error aborts with a non-zero exit code.
 */
import { config } from "dotenv";
import { resolve } from "node:path";
import { getSupabaseService } from "../src/lib/supabase";
import {
  clearWorkDataForUser,
  ensureAuthUser,
  ensureDefaultBreakRule,
  seedEntriesForUser,
  seedShiftsForUser,
  upsertProfile,
  type SeedUserSpec,
} from "./seed-helpers";

config({ path: resolve(process.cwd(), ".env") });

const SEED_PASSWORD = "Password123!";
const HISTORY_DAYS = 14;

/** Demo accounts documented in README — safe for a private interview project. */
const SEED_USERS: SeedUserSpec[] = [
  {
    email: "admin@orderking.local",
    password: SEED_PASSWORD,
    name: "OrderKing Admin",
    role: "admin",
    weeklyTargetHours: 40,
  },
  {
    email: "employee1@orderking.local",
    password: SEED_PASSWORD,
    name: "Amira Hassan",
    role: "employee",
    weeklyTargetHours: 40,
  },
  {
    email: "employee2@orderking.local",
    password: SEED_PASSWORD,
    name: "Omar Farouk",
    role: "employee",
    weeklyTargetHours: 40,
  },
  {
    email: "employee3@orderking.local",
    password: SEED_PASSWORD,
    name: "Nour El Din",
    role: "employee",
    weeklyTargetHours: 40,
  },
  {
    email: "employee4@orderking.local",
    password: SEED_PASSWORD,
    name: "Sara Mahmoud",
    role: "employee",
    weeklyTargetHours: 40,
  },
  {
    email: "employee5@orderking.local",
    password: SEED_PASSWORD,
    name: "Youssef Ali",
    role: "employee",
    weeklyTargetHours: 40,
  },
];

async function main(): Promise<void> {
  assertSeedEnv();

  const supabase = getSupabaseService();
  console.log("Seeding break rules…");
  await ensureDefaultBreakRule(supabase);

  let adminUserId: string | null = null;

  for (const spec of SEED_USERS) {
    console.log(`Seeding user ${spec.email} (${spec.role})…`);
    const authUser = await ensureAuthUser(supabase, spec);
    await upsertProfile(supabase, authUser.id, spec);

    // Admin account is for the dashboard; employees get schedule + clock history
    if (spec.role === "admin") {
      adminUserId = authUser.id;
      continue;
    }

    if (!adminUserId) {
      throw new Error("Admin must be seeded before employees (check SEED_USERS order).");
    }

    await clearWorkDataForUser(supabase, authUser.id);
    const shifts = await seedShiftsForUser(supabase, authUser.id, HISTORY_DAYS);
    await seedEntriesForUser(supabase, authUser.id, shifts, {
      lateShiftCount: 3,
      overtimeShiftCount: 4,
      correctedByAdminId: adminUserId,
    });
    console.log(`  → ${shifts.length} shifts (past entries + upcoming planned)`);
  }

  console.log("\nSeed complete.");
  console.log("Test logins (password for all): Password123!");
  console.log("  Admin:    admin@orderking.local");
  console.log("  Employee: employee1@orderking.local");
}

function assertSeedEnv(): void {
  const required = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"] as const;
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(
      `Missing env: ${missing.join(", ")}. Copy .env.example → .env and fill Supabase keys.`,
    );
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error("\nSeed failed:", message);
  process.exit(1);
});
