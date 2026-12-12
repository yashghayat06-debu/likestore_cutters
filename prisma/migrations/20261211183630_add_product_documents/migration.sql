-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "skuPrefix" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "vendorTag" TEXT NOT NULL,
    "hsnCode" TEXT NOT NULL,
    "gstRate" REAL NOT NULL DEFAULT 18,
    "brandId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "specsJson" TEXT NOT NULL,
    "imagesJson" TEXT NOT NULL,
    "documentsJson" TEXT NOT NULL DEFAULT '[]',
    "isNewArrival" BOOLEAN NOT NULL DEFAULT false,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "rating" REAL NOT NULL DEFAULT 0,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("brandId", "categoryId", "createdAt", "description", "gstRate", "hsnCode", "id", "imagesJson", "isFeatured", "isNewArrival", "rating", "reviewCount", "skuPrefix", "slug", "specsJson", "title", "vendorTag") SELECT "brandId", "categoryId", "createdAt", "description", "gstRate", "hsnCode", "id", "imagesJson", "isFeatured", "isNewArrival", "rating", "reviewCount", "skuPrefix", "slug", "specsJson", "title", "vendorTag" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");
CREATE INDEX "Product_brandId_idx" ON "Product"("brandId");
CREATE INDEX "Product_isFeatured_isNewArrival_idx" ON "Product"("isFeatured", "isNewArrival");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
