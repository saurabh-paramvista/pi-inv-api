-- CreateEnum
CREATE TYPE "AmenityPrice" AS ENUM ('FREE', 'PAID');

-- CreateTable
CREATE TABLE "project_amenities" (
    "id" SERIAL NOT NULL,
    "project_id" INTEGER NOT NULL,
    "amenity_id" INTEGER NOT NULL,
    "price" "AmenityPrice" NOT NULL DEFAULT 'FREE',
    "available" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_amenities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_amenity_features" (
    "id" SERIAL NOT NULL,
    "project_amenity_id" INTEGER NOT NULL,
    "amenity_feature_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_amenity_features_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "project_amenities" ADD CONSTRAINT "project_amenities_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_amenities" ADD CONSTRAINT "project_amenities_amenity_id_fkey" FOREIGN KEY ("amenity_id") REFERENCES "amenities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_amenity_features" ADD CONSTRAINT "project_amenity_features_project_amenity_id_fkey" FOREIGN KEY ("project_amenity_id") REFERENCES "project_amenities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_amenity_features" ADD CONSTRAINT "project_amenity_features_amenity_feature_id_fkey" FOREIGN KEY ("amenity_feature_id") REFERENCES "amenity_features"("id") ON DELETE CASCADE ON UPDATE CASCADE;
