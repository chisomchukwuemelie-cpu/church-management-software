
-- 1. Update/Insert Default Plans with SMS limits
INSERT OR REPLACE INTO "Plan" ("id", "name", "price", "interval", "features", "createdAt", "updatedAt") 
VALUES ('plan-free-id', 'FREE', 0, 'MONTHLY', '{"members": 100, "events": 10, "smsLimit": 50}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT OR REPLACE INTO "Plan" ("id", "name", "price", "interval", "features", "createdAt", "updatedAt") 
VALUES ('plan-pro-id', 'PRO', 29.99, 'MONTHLY', '{"members": 1000, "events": 100, "smsLimit": 1000}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT OR REPLACE INTO "Plan" ("id", "name", "price", "interval", "features", "createdAt", "updatedAt") 
VALUES ('plan-premium-id', 'PREMIUM', 99.99, 'MONTHLY', '{"members": "unlimited", "events": "unlimited", "smsLimit": 10000}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
