
INSERT OR IGNORE INTO "Tenant" ("id", "name", "subdomain", "active", "createdAt", "updatedAt") 
VALUES ('primary-tenant-id', 'Default Church', 'default', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

UPDATE "User" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Household" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Member" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Department" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "HomeCell" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Event" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Transaction" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "ServiceReport" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Message" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Task" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Settings" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Media" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Resource" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Channel" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Devotional" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "PrayerRequest" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Announcement" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Feedback" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
UPDATE "Appointment" SET "tenantId" = 'primary-tenant-id' WHERE "tenantId" IS NULL;
