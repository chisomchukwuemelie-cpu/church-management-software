/**
 * src/lib/hierarchy.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Core utility for the Global Accountability Architecture.
 * ALL data-fetching server actions should call getAllowedTenantIds() to enforce
 * the data isolation strategy: a user can only see their own unit's data
 * and the data of all descendant units.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { prisma } from "@/lib/prisma";
import type { Tenant } from "@prisma/client";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type UnitType = "HQ" | "REGION" | "DISTRICT" | "ZONE" | "LOCAL_CHURCH";
export type UnitRole =
  | "HQ_ADMIN"
  | "REGIONAL_ADMIN"
  | "DISTRICT_ADMIN"
  | "ZONAL_ADMIN"
  | "CHURCH_ADMIN"
  | "CELL_LEADER"
  | "MEMBER_PORTAL";

export type VerificationStatus = "UNVERIFIED" | "PENDING" | "VERIFIED" | "SUSPENDED";

/** Maps a unitRole to the unitType it governs */
export const ROLE_UNIT_MAP: Record<string, UnitType> = {
  HQ_ADMIN: "HQ",
  REGIONAL_ADMIN: "REGION",
  DISTRICT_ADMIN: "DISTRICT",
  ZONAL_ADMIN: "ZONE",
  CHURCH_ADMIN: "LOCAL_CHURCH",
};

/** Ordered hierarchy levels (top → bottom) */
export const HIERARCHY_ORDER: UnitType[] = [
  "HQ",
  "REGION",
  "DISTRICT",
  "ZONE",
  "LOCAL_CHURCH",
];

// ─────────────────────────────────────────────────────────────────────────────
// CORE: DATA ISOLATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns the flat list of ALL tenantIds that a user is permitted to see.
 * This is the single source of truth for data isolation.
 *
 * @param tenantId - The tenantId of the currently logged-in user
 * @returns Array of tenantIds (includes own + all descendants)
 */
export async function getAllowedTenantIds(tenantId: string): Promise<string[]> {
  const descendants = await getDescendants(tenantId);
  return [tenantId, ...descendants.map((d) => d.id)];
}

// ─────────────────────────────────────────────────────────────────────────────
// TREE TRAVERSAL
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns the direct children of a given unit.
 */
export async function getChildUnits(tenantId: string): Promise<Tenant[]> {
  return prisma.tenant.findMany({
    where: { parentId: tenantId, active: true },
    orderBy: { name: "asc" },
  });
}

/**
 * Returns ALL descendants (children, grandchildren, etc.) recursively.
 * Uses iterative BFS to avoid deep recursion on large hierarchies.
 */
export async function getDescendants(tenantId: string): Promise<Tenant[]> {
  const result: Tenant[] = [];
  const queue: string[] = [tenantId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const children = await prisma.tenant.findMany({
      where: { parentId: currentId, active: true },
    });

    for (const child of children) {
      result.push(child);
      queue.push(child.id);
    }
  }

  return result;
}

/**
 * Returns all ancestors of a given unit (path to HQ).
 * Useful for breadcrumb navigation.
 */
export async function getAncestors(tenantId: string): Promise<Tenant[]> {
  const ancestors: Tenant[] = [];
  let current = await prisma.tenant.findUnique({ where: { id: tenantId } });

  while (current?.parentId) {
    const parent = await prisma.tenant.findUnique({
      where: { id: current.parentId },
    });
    if (!parent) break;
    ancestors.unshift(parent); // prepend so list is top-down
    current = parent;
  }

  return ancestors;
}

/**
 * Returns the full unit tree rooted at a given tenantId.
 * Useful for building the visual hierarchy explorer.
 */
export async function getUnitTree(tenantId: string): Promise<UnitTreeNode> {
  const root = await prisma.tenant.findUniqueOrThrow({
    where: { id: tenantId },
  });
  return buildTree(root);
}

async function buildTree(tenant: Tenant): Promise<UnitTreeNode> {
  const children = await getChildUnits(tenant.id);
  const childNodes = await Promise.all(children.map(buildTree));
  return { ...tenant, children: childNodes };
}

export type UnitTreeNode = Tenant & { children: UnitTreeNode[] };

// ─────────────────────────────────────────────────────────────────────────────
// VERIFICATION (BLUE BADGE)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Grants a Blue Verification Badge to a child unit.
 * The caller must be an admin of the child's parent unit.
 *
 * @param childId        - The tenantId of the unit being verified
 * @param verifiedByUserId - The userId of the admin granting verification
 */
export async function verifyUnit(
  childId: string,
  verifiedByUserId: string
): Promise<Tenant> {
  return prisma.tenant.update({
    where: { id: childId },
    data: {
      verificationStatus: "VERIFIED",
      verifiedById: verifiedByUserId,
      verifiedAt: new Date(),
    },
  });
}

/**
 * Suspends a unit (e.g. for non-compliance or misconduct).
 */
export async function suspendUnit(childId: string): Promise<Tenant> {
  return prisma.tenant.update({
    where: { id: childId },
    data: { verificationStatus: "SUSPENDED" },
  });
}

/**
 * Returns all units pending verification under a given parent.
 */
export async function getPendingVerifications(parentId: string): Promise<Tenant[]> {
  const allowedIds = await getAllowedTenantIds(parentId);
  return prisma.tenant.findMany({
    where: {
      id: { in: allowedIds },
      verificationStatus: "PENDING",
    },
    orderBy: { createdAt: "asc" },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// AGGREGATION HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns aggregated member count across all allowed tenants.
 */
export async function getAggregatedMemberCount(tenantId: string): Promise<number> {
  const allowedIds = await getAllowedTenantIds(tenantId);
  return prisma.member.count({
    where: {
      tenantId: { in: allowedIds },
      status: { not: "ARCHIVED" },
    },
  });
}

/**
 * Returns aggregated offering total for a given time period across all allowed tenants.
 */
export async function getAggregatedFinancials(
  tenantId: string,
  from: Date,
  to: Date
): Promise<{ income: number; expense: number }> {
  const allowedIds = await getAllowedTenantIds(tenantId);

  const [income, expense] = await Promise.all([
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: {
        tenantId: { in: allowedIds },
        category: "INCOME",
        date: { gte: from, lte: to },
        status: "COMPLETED",
      },
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: {
        tenantId: { in: allowedIds },
        category: "EXPENSE",
        date: { gte: from, lte: to },
        status: "COMPLETED",
      },
    }),
  ]);

  return {
    income: income._sum.amount ?? 0,
    expense: expense._sum.amount ?? 0,
  };
}

/**
 * Returns aggregated service report attendance for the most recent Sunday
 * across all allowed tenants.
 */
export async function getAggregatedAttendance(
  tenantId: string,
  weekOf: Date
): Promise<number> {
  const allowedIds = await getAllowedTenantIds(tenantId);

  const startOfWeek = new Date(weekOf);
  startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(weekOf);
  endOfWeek.setHours(23, 59, 59, 999);

  const result = await prisma.serviceReport.aggregate({
    _sum: { totalAttendance: true },
    where: {
      tenantId: { in: allowedIds },
      date: { gte: startOfWeek, lte: endOfWeek },
    },
  });

  return result._sum.totalAttendance ?? 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// REMITTANCE RULES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns the active remittance rules that apply to a given LOCAL_CHURCH.
 * Will walk up the tree to find rules from the nearest parent that set them.
 */
export async function getApplicableRemittanceRules(tenantId: string) {
  const ancestors = await getAncestors(tenantId);

  // Combine all ancestor IDs (nearest parent first via unshift in getAncestors)
  const ancestorIds = ancestors.map((a) => a.id);

  return prisma.remittanceRule.findMany({
    where: {
      tenantId: { in: ancestorIds },
      isActive: true,
    },
    orderBy: { createdAt: "asc" },
  });
}
