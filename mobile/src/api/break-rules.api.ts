import { apiRequest } from "./client";

export type BreakRule = {
  min_work_minutes: number;
  required_break_minutes: number;
};

/** Company break policy shown on Clock (null if none configured). */
export function getBreakRuleApi(token: string) {
  return apiRequest<BreakRule | null>("/breaks/rules", { token });
}
