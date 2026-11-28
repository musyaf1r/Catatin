-- Refuse the rollback before dropping OAuth data if Google-only users exist.
ALTER TABLE "User"
  ALTER COLUMN "email" SET NOT NULL,
  ALTER COLUMN "name" SET NOT NULL,
  ALTER COLUMN "passwordHash" SET NOT NULL;

ALTER TABLE "User"
  ALTER COLUMN "shopName" DROP DEFAULT,
  DROP COLUMN "emailVerified",
  DROP COLUMN "image";

DROP TABLE "Account";
DROP TABLE "Session";
DROP TABLE "VerificationToken";
