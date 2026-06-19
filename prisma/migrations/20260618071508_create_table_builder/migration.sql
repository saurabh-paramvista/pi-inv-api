-- CreateTable
CREATE TABLE "builders" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "website" TEXT,
    "contact_person" TEXT,
    "description" TEXT,
    "rera_number" TEXT,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "builders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "builders_slug_key" ON "builders"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "builders_email_key" ON "builders"("email");

-- CreateIndex
CREATE UNIQUE INDEX "builders_phone_key" ON "builders"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "builders_rera_number_key" ON "builders"("rera_number");
