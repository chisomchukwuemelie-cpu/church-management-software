/**
 * scripts/seed-hierarchy.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * One-time script to bootstrap the Day 1 hierarchy structure:
 *   Rhema Ministries International (HQ)
 *     └── South-West Nigeria (Region)
 *           └── Trinity Haven [existing church] → linked here
 *
 * Run with:
 *   node -r ts-node/register scripts/seed-hierarchy.ts
 * OR (if using tsx):
 *   npx tsx scripts/seed-hierarchy.ts
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🏛️  Seeding Phase 3 Hierarchy...\n");

  // ── Step 1: Find the existing Trinity Haven tenant ────────────────────────
  const trinityHaven = await prisma.tenant.findFirst({
    orderBy: { createdAt: "asc" },
  });

  if (!trinityHaven) {
    console.error("❌ No existing tenant found. Please ensure the app has been set up first.");
    process.exit(1);
  }

  console.log(`✅ Found existing church: "${trinityHaven.name}" (${trinityHaven.id})`);

  // ── Step 2: Create the HQ unit ────────────────────────────────────────────
  const hq = await prisma.tenant.upsert({
    where: { subdomain: "rhema-hq" },
    update: {},
    create: {
      name: "Rhema Ministries International",
      subdomain: "rhema-hq",
      unitType: "HQ",
      verificationStatus: "VERIFIED",
      leaderName: "General Overseer",
      active: true,
    },
  });

  console.log(`✅ HQ created/found: "${hq.name}" (${hq.id})`);

  // ── Step 3: Create a stub Region ─────────────────────────────────────────
  const region = await prisma.tenant.upsert({
    where: { subdomain: "rhema-sw-nigeria" },
    update: {},
    create: {
      name: "South-West Nigeria Region",
      subdomain: "rhema-sw-nigeria",
      unitType: "REGION",
      parentId: hq.id,
      verificationStatus: "VERIFIED",
      active: true,
    },
  });

  console.log(`✅ Region created/found: "${region.name}" (${region.id})`);

  // ── Step 4: Link Trinity Haven to the Region ──────────────────────────────
  const updatedChurch = await prisma.tenant.update({
    where: { id: trinityHaven.id },
    data: {
      unitType: "LOCAL_CHURCH",
      parentId: region.id,
      verificationStatus: "VERIFIED",
    },
  });

  console.log(`✅ "${updatedChurch.name}" linked to "${region.name}" as LOCAL_CHURCH`);

  // ── Step 5: Upgrade the first ADMIN user to HQ_ADMIN ──────────────────────
  // We find the super admin (if any) and link them to HQ. 
  // Church-level admins remain as CHURCH_ADMIN for Trinity Haven.
  const superAdmin = await prisma.user.findFirst({
    where: { role: "SUPER_ADMIN" },
  });

  if (superAdmin) {
    await prisma.user.update({
      where: { id: superAdmin.id },
      data: {
        unitRole: "HQ_ADMIN",
        tenantId: hq.id,
      },
    });
    console.log(`✅ Super admin "${superAdmin.email}" upgraded to HQ_ADMIN and linked to HQ`);
  } else {
    console.log(`ℹ️  No SUPER_ADMIN found. You can manually set a user's unitRole to "HQ_ADMIN".`);
  }

  // ── Step 6: Set all existing ADMIN users to CHURCH_ADMIN ─────────────────
  const result = await prisma.user.updateMany({
    where: {
      role: "ADMIN",
      unitRole: null,
    },
    data: { unitRole: "CHURCH_ADMIN" },
  });

  console.log(`✅ Set ${result.count} existing ADMIN user(s) to CHURCH_ADMIN`);

  // ── Step 7: Set all existing USER users to MEMBER_PORTAL ─────────────────
  const memberResult = await prisma.user.updateMany({
    where: {
      role: "USER",
      unitRole: null,
    },
    data: { unitRole: "MEMBER_PORTAL" },
  });

  console.log(`✅ Set ${memberResult.count} existing USER(s) to MEMBER_PORTAL`);

  console.log("\n🎉 Hierarchy seed complete!\n");
  console.log("Hierarchy:");
  console.log(`  ${hq.name} (HQ)`);
  console.log(`    └── ${region.name} (REGION)`);
  console.log(`          └── ${updatedChurch.name} (LOCAL_CHURCH)`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
