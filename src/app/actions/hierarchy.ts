"use server";

/**
 * src/app/actions/hierarchy.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Server actions for the Hierarchy & Accountability system.
 * These are the approved entry points for all UI components to interact
 * with the hierarchy data layer.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  getAllowedTenantIds,
  getChildUnits,
  getDescendants,
  getUnitTree,
  getAncestors,
  verifyUnit,
  suspendUnit,
  getPendingVerifications,
  getAggregatedMemberCount,
  getAggregatedFinancials,
  getAggregatedAttendance,
  getApplicableRemittanceRules,
} from "@/lib/hierarchy";
import { requirePermission, isParentAdmin } from "@/lib/permissions";

// ─────────────────────────────────────────────────────────────────────────────
// READ: Unit Tree & Navigation
// ─────────────────────────────────────────────────────────────────────────────

/** Returns the full unit tree visible to the current user */
export async function getMyUnitTree() {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  await requirePermission(session.user as any, "unit.view");
  return getUnitTree(session.user.tenantId);
}

/** Returns all direct children of the current user's unit */
export async function getMyChildUnits() {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  await requirePermission(session.user as any, "unit.view");
  return getChildUnits(session.user.tenantId);
}

/** Returns breadcrumb path from the current user's unit up to HQ */
export async function getMyBreadcrumb() {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const [ancestors, current] = await Promise.all([
    getAncestors(session.user.tenantId),
    prisma.tenant.findUnique({ where: { id: session.user.tenantId } }),
  ]);

  return [...ancestors, current].filter(Boolean);
}

// ─────────────────────────────────────────────────────────────────────────────
// READ: Aggregated Dashboard Stats
// ─────────────────────────────────────────────────────────────────────────────

/** Returns aggregated KPIs for the current user's scope (own + all descendants) */
export async function getHierarchyDashboardStats() {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const tenantId = session.user.tenantId;

  // Get the most recent Sunday
  const now = new Date();
  const dayOfWeek = now.getDay();
  const lastSunday = new Date(now);
  lastSunday.setDate(now.getDate() - (dayOfWeek === 0 ? 0 : dayOfWeek));
  lastSunday.setHours(0, 0, 0, 0);

  // Current month start/end
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const allowedIds = await getAllowedTenantIds(tenantId);

  const [
    totalMembers,
    financials,
    sundayAttendance,
    totalUnits,
    pendingVerifications,
    openFlags,
  ] = await Promise.all([
    getAggregatedMemberCount(tenantId),
    getAggregatedFinancials(tenantId, monthStart, monthEnd),
    getAggregatedAttendance(tenantId, lastSunday),
    prisma.tenant.count({
      where: { id: { in: allowedIds }, active: true },
    }),
    getPendingVerifications(tenantId).then((r) => r.length),
    prisma.complianceFlag.count({
      where: {
        tenantId: { in: allowedIds },
        status: "OPEN",
      },
    }),
  ]);

  return {
    totalMembers,
    monthIncome: financials.income,
    monthExpense: financials.expense,
    sundayAttendance,
    totalUnits,
    pendingVerifications,
    openFlags,
    lastSunday,
    monthStart,
    monthEnd,
  };
}

/** Returns per-child-unit breakdown for the hierarchy table */
export async function getChildUnitBreakdown() {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  if (!isParentAdmin(session.user.unitRole ?? "CHURCH_ADMIN")) {
    return [];
  }

  const children = await getChildUnits(session.user.tenantId);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const breakdown = await Promise.all(
    children.map(async (child) => {
      const [members, financials, flags] = await Promise.all([
        getAggregatedMemberCount(child.id),
        getAggregatedFinancials(child.id, monthStart, monthEnd),
        prisma.complianceFlag.count({
          where: {
            tenantId: child.id,
            status: "OPEN",
          },
        }),
      ]);

      return {
        id: child.id,
        name: child.name,
        unitType: child.unitType,
        verificationStatus: child.verificationStatus,
        members,
        monthIncome: financials.income,
        openFlags: flags,
      };
    })
  );

  return breakdown;
}

// ─────────────────────────────────────────────────────────────────────────────
// WRITE: Verification
// ─────────────────────────────────────────────────────────────────────────────

/** Verifies (grants Blue Badge to) a child unit */
export async function approveUnitVerification(childId: string) {
  const session = await auth();
  if (!session?.user?.id || !session?.user?.tenantId) throw new Error("Unauthorized");

  await requirePermission(session.user as any, "unit.verify", childId);
  return verifyUnit(childId, session.user.id);
}

/** Suspends a unit (HQ Admin only) */
export async function suspendChildUnit(childId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  await requirePermission(session.user as any, "unit.suspend", childId);
  return suspendUnit(childId);
}

/** Returns all units pending verification within the user's scope */
export async function getPendingUnits() {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  await requirePermission(session.user as any, "unit.verify");
  return getPendingVerifications(session.user.tenantId);
}

// ─────────────────────────────────────────────────────────────────────────────
// WRITE: Register a New Unit
// ─────────────────────────────────────────────────────────────────────────────

export async function registerNewUnit(data: {
  name: string;
  unitType: string;
  parentId: string;
  leaderName: string;
  leaderPhone: string;
  leaderEmail: string;
  address?: string;
}) {
  // Registration is public (new churches onboarding) but needs a valid parentId
  const parent = await prisma.tenant.findUnique({ where: { id: data.parentId } });
  if (!parent) throw new Error("Invalid parent unit selected.");

  return prisma.tenant.create({
    data: {
      name: data.name,
      unitType: data.unitType,
      parentId: data.parentId,
      leaderName: data.leaderName,
      leaderPhone: data.leaderPhone,
      leaderEmail: data.leaderEmail,
      address: data.address,
      verificationStatus: "PENDING",
      active: true,
    },
  });
}

/** Search for units by name — used in the parent selector dropdown */
export async function searchUnits(query: string, unitTypes?: string[]) {
  return prisma.tenant.findMany({
    where: {
      name: { contains: query, mode: "insensitive" },
      active: true,
      ...(unitTypes ? { unitType: { in: unitTypes } } : {}),
    },
    select: {
      id: true,
      name: true,
      unitType: true,
      verificationStatus: true,
      address: true,
    },
    take: 10,
    orderBy: { name: "asc" },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// READ: Compliance Flags
// ─────────────────────────────────────────────────────────────────────────────

export async function getOpenComplianceFlags() {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  await requirePermission(session.user as any, "compliance.view");

  const allowedIds = await getAllowedTenantIds(session.user.tenantId);

  return prisma.complianceFlag.findMany({
    where: {
      tenantId: { in: allowedIds },
      status: { in: ["OPEN", "ESCALATED"] },
    },
    include: {
      tenant: {
        select: { id: true, name: true, unitType: true },
      },
    },
    orderBy: [{ status: "asc" }, { weekOf: "desc" }],
  });
}

export async function resolveComplianceFlag(flagId: string) {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  return prisma.complianceFlag.update({
    where: { id: flagId },
    data: { status: "RESOLVED", resolvedAt: new Date() },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// READ: Remittance Rules
// ─────────────────────────────────────────────────────────────────────────────

export async function getMyRemittanceRules() {
  const session = await auth();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  return getApplicableRemittanceRules(session.user.tenantId);
}
