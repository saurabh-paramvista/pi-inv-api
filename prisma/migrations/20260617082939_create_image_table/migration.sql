-- CreateTable
CREATE TABLE "image_uploads" (
    "id" SERIAL NOT NULL,
    "resource_type" VARCHAR(100) NOT NULL,
    "resource_id" INTEGER NOT NULL,
    "original_path" TEXT,
    "variants" JSONB NOT NULL DEFAULT '{}',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "image_uploads_pkey" PRIMARY KEY ("id")
);
