-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "iconName" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "App" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "seoTitle" TEXT NOT NULL,
    "metaDescription" TEXT NOT NULL,
    "developer" TEXT NOT NULL,
    "packageName" TEXT,
    "version" TEXT NOT NULL,
    "fileSize" TEXT NOT NULL,
    "androidRequirement" TEXT NOT NULL,
    "modLabel" TEXT NOT NULL,
    "isEditorsChoice" BOOLEAN NOT NULL DEFAULT false,
    "isTopFeatured" BOOLEAN NOT NULL DEFAULT false,
    "rating" REAL NOT NULL DEFAULT 4.5,
    "ratingCount" INTEGER NOT NULL DEFAULT 120,
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "iconUrl" TEXT NOT NULL,
    "screenshotsJson" TEXT NOT NULL,
    "modFeaturesJson" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "changelog" TEXT,
    "categoryId" TEXT NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "App_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AppVersion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "appId" TEXT NOT NULL,
    "versionLabel" TEXT NOT NULL,
    "fileSize" TEXT NOT NULL,
    "architecture" TEXT,
    "modInfo" TEXT NOT NULL,
    "externalDownloadUrl" TEXT NOT NULL,
    "mirrorDownloadUrl" TEXT,
    "isLatest" BOOLEAN NOT NULL DEFAULT true,
    "releasedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AppVersion_appId_fkey" FOREIGN KEY ("appId") REFERENCES "App" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "Category_slug_idx" ON "Category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "App_slug_key" ON "App"("slug");

-- CreateIndex
CREATE INDEX "App_slug_idx" ON "App"("slug");

-- CreateIndex
CREATE INDEX "App_categoryId_idx" ON "App"("categoryId");

-- CreateIndex
CREATE INDEX "App_isPublished_createdAt_idx" ON "App"("isPublished", "createdAt");

-- CreateIndex
CREATE INDEX "App_isPublished_downloadCount_idx" ON "App"("isPublished", "downloadCount");

-- CreateIndex
CREATE INDEX "App_isPublished_rating_idx" ON "App"("isPublished", "rating");

-- CreateIndex
CREATE INDEX "App_isTopFeatured_idx" ON "App"("isTopFeatured");

-- CreateIndex
CREATE INDEX "AppVersion_appId_idx" ON "AppVersion"("appId");

-- CreateIndex
CREATE INDEX "AppVersion_appId_isLatest_idx" ON "AppVersion"("appId", "isLatest");
