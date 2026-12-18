export const ROLES = {
  EMPLOYEE: "employee",
  ADMIN: "admin",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
