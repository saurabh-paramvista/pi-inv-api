-- CreateEnum
CREATE TYPE "UnitStatus" AS ENUM ('AVAILABLE', 'BOOKED', 'PROVISIONAL', 'REGISTERED', 'SOLD', 'HOLD');

-- CreateEnum
CREATE TYPE "Facing" AS ENUM ('EAST', 'WEST', 'NORTH', 'SOUTH');

-- CreateEnum
CREATE TYPE "UnitType" AS ENUM ('BHK_1', 'BHK_2', 'BHK_3', 'BHK_4', 'RK_1', 'CORNER_UNIT', 'COMMERCIAL_UNIT', 'SEMI_RESIDENTIAL', 'WEST_CORNER', 'EAST_CORNER');

-- CreateTable
CREATE TABLE "units" (
    "id" SERIAL NOT NULL,
    "project_id" INTEGER NOT NULL,
    "unit_number" TEXT NOT NULL,
    "unit_type" "UnitType" NOT NULL,
    "tower" TEXT,
    "floor_no" INTEGER,
    "area" DECIMAL(10,2),
    "area_unit" TEXT,
    "price" DECIMAL(15,2),
    "bedrooms" INTEGER,
    "bathrooms" INTEGER,
    "facing" "Facing"[],
    "parking_count" INTEGER,
    "status" "UnitStatus" NOT NULL DEFAULT 'AVAILABLE',
    "metadata" JSONB,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "units_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "units" ADD CONSTRAINT "units_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
