/**
 * src/lib/permissions.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Enforces the Role × Resource × Action permission matrix.
 * Every server action and API route should call requirePermission() before
 * touching data, to ensure the user has access to the requested scope.
 *
 * Usage:
 *   await requirePermission(session, 'finance.view', targetTenantId);
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { getAllowedTenantIds } from "@/lib/hierarchy";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type PermissionAction =
  | "member.view"
  | "member.create"
  | "member.edit"
  | "member.delete"
  | "finance.view"
  | "finance.create"
  | "finance.remit"
  | "report.view"
  | "report.submit"
  | "unit.view"
  | "unit.create"
  | "unit.verify"
  | "unit.suspend"
  | "compliance.view"
  | "asset.view"
  | "asset.create"
  | "asset.edit"
  | "training.view"
  | "training.manage"
  | "settings.view"
  | "settings.edit"
  | "user.view"
  | "user.manage"
  | "remittance_rule.view"
  | "remittance_rule.manage";

/** Session shape expected — matches what auth.ts puts in the JWT */
export interface SessionUser {
  id: string;
  role: string;       // legacy: "ADMIN" | "USER"
  unitRole?: string;  // hierarchy: "HQ_ADMIN" | "REGIONAL_ADMIN" | ...
  tenantId: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// PERMISSION MATRIX
// ─────────────────────────────────────────────────────────────────────────────

type PermissionValue = "ALLOWED" | "OWN_ONLY" | "SCOPED" | "DENIED";

type RoleMatrix = Record<PermissionAction, PermissionValue>;

const PERMISSION_MATRIX: Record<string, RoleMatrix> = {
  HQ_ADMIN: {
    "member.view":            "SCOPED",
    "member.create":          "ALLOWED",
    "member.edit":            "ALLOWED",
    "member.delete":          "ALLOWED",
    "finance.view":           "SCOPED",
    "finance.create":         "ALLOWED",
    "finance.remit":          "DENIED",
    "report.view":            "SCOPED",
    "report.submit":          "OWN_ONLY",
    "unit.view":              "SCOPED",
    "unit.create":            "ALLOWED",
    "unit.verify":            "ALLOWED",
    "unit.suspend":           "ALLOWED",
    "compliance.view":        "SCOPED",
    "asset.view":             "SCOPED",
    "asset.create":           "ALLOWED",
    "asset.edit":             "ALLOWED",
    "training.view":          "SCOPED",
    "training.manage":        "ALLOWED",
    "settings.view":          "SCOPED",
    "settings.edit":          "ALLOWED",
    "user.view":              "SCOPED",
    "user.manage":            "ALLOWED",
    "remittance_rule.view":   "SCOPED",
    "remittance_rule.manage": "ALLOWED",
  },

  REGIONAL_ADMIN: {
    "member.view":            "SCOPED",
    "member.create":          "DENIED",
    "member.edit":            "DENIED",
    "member.delete":          "DENIED",
    "finance.view":           "SCOPED",
    "finance.create":         "DENIED",
    "finance.remit":          "DENIED",
    "report.view":            "SCOPED",
    "report.submit":          "OWN_ONLY",
    "unit.view":              "SCOPED",
    "unit.create":            "ALLOWED",
    "unit.verify":            "ALLOWED",
    "unit.suspend":           "DENIED",
    "compliance.view":        "SCOPED",
    "asset.view":             "SCOPED",
    "asset.create":           "OWN_ONLY",
    "asset.edit":             "OWN_ONLY",
    "training.view":          "SCOPED",
    "training.manage":        "DENIED",
    "settings.view":          "OWN_ONLY",
    "settings.edit":          "OWN_ONLY",
    "user.view":              "SCOPED",
    "user.manage":            "DENIED",
    "remittance_rule.view":   "SCOPED",
    "remittance_rule.manage": "DENIED",
  },

  DISTRICT_ADMIN: {
    "member.view":            "SCOPED",
    "member.create":          "DENIED",
    "member.edit":            "DENIED",
    "member.delete":          "DENIED",
    "finance.view":           "SCOPED",
    "finance.create":         "DENIED",
    "finance.remit":          "DENIED",
    "report.view":            "SCOPED",
    "report.submit":          "OWN_ONLY",
    "unit.view":              "SCOPED",
    "unit.create":            "ALLOWED",
    "unit.verify":            "ALLOWED",
    "unit.suspend":           "DENIED",
    "compliance.view":        "SCOPED",
    "asset.view":             "SCOPED",
    "asset.create":           "OWN_ONLY",
    "asset.edit":             "OWN_ONLY",
    "training.view":          "SCOPED",
    "training.manage":        "DENIED",
    "settings.view":          "OWN_ONLY",
    "settings.edit":          "OWN_ONLY",
    "user.view":              "SCOPED",
    "user.manage":            "DENIED",
    "remittance_rule.view":   "SCOPED",
    "remittance_rule.manage": "DENIED",
  },

  ZONAL_ADMIN: {
    "member.view":            "SCOPED",
    "member.create":          "DENIED",
    "member.edit":            "DENIED",
    "member.delete":          "DENIED",
    "finance.view":           "SCOPED",
    "finance.create":         "DENIED",
    "finance.remit":          "DENIED",
    "report.view":            "SCOPED",
    "report.submit":          "OWN_ONLY",
    "unit.view":              "SCOPED",
    "unit.create":            "ALLOWED",
    "unit.verify":            "ALLOWED",
    "unit.suspend":           "DENIED",
    "compliance.view":        "SCOPED",
    "asset.view":             "OWN_ONLY",
    "asset.create":           "OWN_ONLY",
    "asset.edit":             "OWN_ONLY",
    "training.view":          "SCOPED",
    "training.manage":        "DENIED",
    "settings.view":          "OWN_ONLY",
    "settings.edit":          "OWN_ONLY",
    "user.view":              "SCOPED",
    "user.manage":            "DENIED",
    "remittance_rule.view":   "SCOPED",
    "remittance_rule.manage": "DENIED",
  },

  CHURCH_ADMIN: {
    "member.view":            "OWN_ONLY",
    "member.create":          "ALLOWED",
    "member.edit":            "ALLOWED",
    "member.delete":          "ALLOWED",
    "finance.view":           "OWN_ONLY",
    "finance.create":         "ALLOWED",
    "finance.remit":          "ALLOWED",
    "report.view":            "OWN_ONLY",
    "report.submit":          "ALLOWED",
    "unit.view":              "OWN_ONLY",
    "unit.create":            "DENIED",
    "unit.verify":            "DENIED",
    "unit.suspend":           "DENIED",
    "compliance.view":        "DENIED",
    "asset.view":             "OWN_ONLY",
    "asset.create":           "ALLOWED",
    "asset.edit":             "ALLOWED",
    "training.view":          "OWN_ONLY",
    "training.manage":        "ALLOWED",
    "settings.view":          "OWN_ONLY",
    "settings.edit":          "ALLOWED",
    "user.view":              "OWN_ONLY",
    "user.manage":            "ALLOWED",
    "remittance_rule.view":   "OWN_ONLY",
    "remittance_rule.manage": "DENIED",
  },

  CELL_LEADER: {
    "member.view":            "OWN_ONLY",
    "member.create":          "ALLOWED",
    "member.edit":            "OWN_ONLY",
    "member.delete":          "DENIED",
    "finance.view":           "DENIED",
    "finance.create":         "DENIED",
    "finance.remit":          "DENIED",
    "report.view":            "OWN_ONLY",
    "report.submit":          "ALLOWED",
    "unit.view":              "DENIED",
    "unit.create":            "DENIED",
    "unit.verify":            "DENIED",
    "unit.suspend":           "DENIED",
    "compliance.view":        "DENIED",
    "asset.view":             "DENIED",
    "asset.create":           "DENIED",
    "asset.edit":             "DENIED",
    "training.view":          "OWN_ONLY",
    "training.manage":        "DENIED",
    "settings.view":          "DENIED",
    "settings.edit":          "DENIED",
    "user.view":              "DENIED",
    "user.manage":            "DENIED",
    "remittance_rule.view":   "DENIED",
    "remittance_rule.manage": "DENIED",
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// ENFORCEMENT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Checks whether the user has permission to perform `action` on `targetTenantId`.
 * Throws a PermissionError if the check fails.
 */
export async function requirePermission(
  user: SessionUser,
  action: PermissionAction,
  targetTenantId?: string
): Promise<void> {
  const unitRole = user.unitRole ?? "CHURCH_ADMIN";
  const roleMatrix = PERMISSION_MATRIX[unitRole];

  if (!roleMatrix) {
    throw new PermissionError(`Unknown role: ${unitRole}`);
  }

  const permission = roleMatrix[action];

  if (permission === "DENIED") {
    throw new PermissionError(
      `Role "${unitRole}" is not permitted to perform "${action}".`
    );
  }

  // OWN_ONLY: target must be the user's own tenantId
  if (permission === "OWN_ONLY" && targetTenantId) {
    if (targetTenantId !== user.tenantId) {
      throw new PermissionError(
        `Role "${unitRole}" can only access data within own unit.`
      );
    }
  }

  // SCOPED or ALLOWED: target must be within the user's hierarchy
  if ((permission === "SCOPED" || permission === "ALLOWED") && targetTenantId) {
    const allowedIds = await getAllowedTenantIds(user.tenantId);
    if (!allowedIds.includes(targetTenantId)) {
      throw new PermissionError(
        `Target unit is outside the permitted scope of "${unitRole}".`
      );
    }
  }
}

/**
 * Non-throwing version. Use in UI components to conditionally show/hide controls.
 */
export async function hasPermission(
  user: SessionUser,
  action: PermissionAction,
  targetTenantId?: string
): Promise<boolean> {
  try {
    await requirePermission(user, action, targetTenantId);
    return true;
  } catch {
    return false;
  }
}

/**
 * Synchronous role-only check (no DB call).
 * Use this to show/hide UI elements where hierarchy scope check isn't needed.
 */
export function canRole(unitRole: string, action: PermissionAction): boolean {
  const roleMatrix = PERMISSION_MATRIX[unitRole];
  if (!roleMatrix) return false;
  return roleMatrix[action] !== "DENIED";
}

// ─────────────────────────────────────────────────────────────────────────────
// ERRORS
// ─────────────────────────────────────────────────────────────────────────────

export class PermissionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PermissionError";
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ROLE HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/** Returns true if the user is a parent-level admin (sees aggregated data) */
export function isParentAdmin(unitRole: string): boolean {
  return ["HQ_ADMIN", "REGIONAL_ADMIN", "DISTRICT_ADMIN", "ZONAL_ADMIN"].includes(
    unitRole
  );
}

/** Returns true if the role manages a single local church */
export function isChurchAdmin(unitRole: string): boolean {
  return unitRole === "CHURCH_ADMIN";
}

/** Returns the display label for a unitRole */
export function getRoleLabel(unitRole: string): string {
  const labels: Record<string, string> = {
    HQ_ADMIN:       "HQ Administrator",
    REGIONAL_ADMIN: "Regional Director",
    DISTRICT_ADMIN: "District Pastor",
    ZONAL_ADMIN:    "Zonal Supervisor",
    CHURCH_ADMIN:   "Church Administrator",
    CELL_LEADER:    "Cell Group Leader",
    MEMBER_PORTAL:  "Member",
  };
  return labels[unitRole] ?? unitRole;
}

/** Returns the display label for a unitType */
export function getUnitTypeLabel(unitType: string): string {
  const labels: Record<string, string> = {
    HQ:            "Headquarters",
    REGION:        "Region",
    DISTRICT:      "District",
    ZONE:          "Zone",
    LOCAL_CHURCH:  "Local Church",
  };
  return labels[unitType] ?? unitType;
}
