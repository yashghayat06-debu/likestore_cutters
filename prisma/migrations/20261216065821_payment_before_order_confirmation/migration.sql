-- CreateTable
CREATE TABLE "RazorpayCheckoutDraft" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "razorpayOrderId" TEXT NOT NULL,
    "userId" TEXT,
    "customerEmail" TEXT NOT NULL,
    "totalAmount" REAL NOT NULL,
    "draftJson" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CREATED',
    "orderNumber" TEXT,
    "failureReason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "RazorpayCheckoutDraft_razorpayOrderId_key" ON "RazorpayCheckoutDraft"("razorpayOrderId");

-- CreateIndex
CREATE INDEX "RazorpayCheckoutDraft_userId_idx" ON "RazorpayCheckoutDraft"("userId");

-- CreateIndex
CREATE INDEX "RazorpayCheckoutDraft_status_createdAt_idx" ON "RazorpayCheckoutDraft"("status", "createdAt");
