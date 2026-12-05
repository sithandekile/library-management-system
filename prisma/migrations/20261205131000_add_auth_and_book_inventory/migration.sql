-- AlterTable
ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Book" ADD COLUMN "totalCopies" INTEGER NOT NULL DEFAULT 0;

-- Remove the temporary value after adding the column for existing users.
ALTER TABLE "User" ALTER COLUMN "passwordHash" DROP DEFAULT;
