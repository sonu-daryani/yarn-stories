export type Role = "OWNER" | "ADMIN" | "EDITOR" | "SUPPORT";

export type Permission =
  | "dashboard.view" | "orders.read" | "customers.read" | "team.manage" | "audit.read"
  | "catalog.manage" | "content.manage" | "coupons.manage";

// OWNER is the superadmin. Add a permission here before using it anywhere else.
const GRANTS: Record<Permission, readonly Role[]> = {
  "dashboard.view": ["OWNER", "ADMIN", "EDITOR", "SUPPORT"],
  "orders.read": ["OWNER", "ADMIN", "SUPPORT"],
  "customers.read": ["OWNER", "ADMIN", "SUPPORT"],
  "team.manage": ["OWNER"],
  "audit.read": ["OWNER"],
  "catalog.manage": ["OWNER", "ADMIN", "EDITOR"],
  "content.manage": ["OWNER", "ADMIN", "EDITOR"],
  "coupons.manage": ["OWNER", "ADMIN"],
};

export const can = (role: string, permission: Permission): boolean => (GRANTS[permission] as readonly string[]).includes(role);

export const INVITABLE_ROLES: readonly Role[] = ["ADMIN", "EDITOR", "SUPPORT"];
