-- CreateEnum
CREATE TYPE "AmenitySectionType" AS ENUM ('BASIC', 'EXTRA');

-- CreateTable
CREATE TABLE "amenities" (
    "id" SERIAL NOT NULL,
    "category_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "icon_class" TEXT,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "amenities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "amenity_categories" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "section_type" "AmenitySectionType" NOT NULL DEFAULT 'EXTRA',
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "amenity_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "amenity_features" (
    "id" SERIAL NOT NULL,
    "amenity_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "amenity_features_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "amenities" ADD CONSTRAINT "amenities_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "amenity_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "amenity_features" ADD CONSTRAINT "amenity_features_amenity_id_fkey" FOREIGN KEY ("amenity_id") REFERENCES "amenities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
