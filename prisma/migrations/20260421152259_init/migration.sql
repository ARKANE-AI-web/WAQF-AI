/*
  Warnings:

  - You are about to drop the column `notes` on the `Asset` table. All the data in the column will be lost.
  - You are about to drop the column `fullName` on the `Beneficiary` table. All the data in the column will be lost.
  - You are about to drop the column `percentage` on the `Beneficiary` table. All the data in the column will be lost.
  - You are about to drop the column `relationType` on the `Beneficiary` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Beneficiary` table. All the data in the column will be lost.
  - You are about to drop the column `distributedBy` on the `Distribution` table. All the data in the column will be lost.
  - You are about to drop the column `distributionAt` on the `Distribution` table. All the data in the column will be lost.
  - You are about to drop the column `notes` on the `Distribution` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Distribution` table. All the data in the column will be lost.
  - You are about to drop the column `startDate` on the `Waqf` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Waqf` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `Waqf` table. All the data in the column will be lost.
  - Added the required column `name` to the `Beneficiary` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sharePercent` to the `Beneficiary` table without a default value. This is not possible if the table is not empty.
  - Added the required column `beneficiaryId` to the `Distribution` table without a default value. This is not possible if the table is not empty.
  - Added the required column `month` to the `Distribution` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Waqf` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,
    CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionToken" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires" DATETIME NOT NULL,
    CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Revenue" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amount" REAL NOT NULL,
    "month" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "waqfId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Revenue_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Revenue_waqfId_fkey" FOREIGN KEY ("waqfId") REFERENCES "Waqf" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Asset" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "value" REAL NOT NULL,
    "waqfId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Asset_waqfId_fkey" FOREIGN KEY ("waqfId") REFERENCES "Waqf" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Asset" ("createdAt", "id", "name", "type", "updatedAt", "value", "waqfId") SELECT "createdAt", "id", "name", "type", "updatedAt", "value", "waqfId" FROM "Asset";
DROP TABLE "Asset";
ALTER TABLE "new_Asset" RENAME TO "Asset";
CREATE TABLE "new_Beneficiary" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "sharePercent" REAL NOT NULL,
    "waqfId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Beneficiary_waqfId_fkey" FOREIGN KEY ("waqfId") REFERENCES "Waqf" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Beneficiary" ("createdAt", "id", "waqfId") SELECT "createdAt", "id", "waqfId" FROM "Beneficiary";
DROP TABLE "Beneficiary";
ALTER TABLE "new_Beneficiary" RENAME TO "Beneficiary";
CREATE TABLE "new_Distribution" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amount" REAL NOT NULL,
    "waqfId" TEXT NOT NULL,
    "beneficiaryId" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Distribution_waqfId_fkey" FOREIGN KEY ("waqfId") REFERENCES "Waqf" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Distribution_beneficiaryId_fkey" FOREIGN KEY ("beneficiaryId") REFERENCES "Beneficiary" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Distribution" ("amount", "createdAt", "id", "waqfId") SELECT "amount", "createdAt", "id", "waqfId" FROM "Distribution";
DROP TABLE "Distribution";
ALTER TABLE "new_Distribution" RENAME TO "Distribution";
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "email" TEXT,
    "emailVerified" DATETIME,
    "image" TEXT,
    "password" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("createdAt", "email", "id", "name", "password", "updatedAt") SELECT "createdAt", "email", "id", "name", "password", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE TABLE "new_Waqf" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "ownerId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Waqf_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Waqf" ("createdAt", "description", "id", "ownerId", "updatedAt") SELECT "createdAt", "description", "id", "ownerId", "updatedAt" FROM "Waqf";
DROP TABLE "Waqf";
ALTER TABLE "new_Waqf" RENAME TO "Waqf";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");
