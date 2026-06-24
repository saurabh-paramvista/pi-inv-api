-- CreateEnum
CREATE TYPE "VisitStatus" AS ENUM ('SCHEDULED', 'RESCHEDULED', 'CONFIRMED', 'VISITED', 'CANCELLED', 'NOT_VISITED');

-- CreateEnum
CREATE TYPE "TimeSlot" AS ENUM ('AM_9_12', 'PM_12_3', 'PM_3_6', 'PM_6_9');

-- CreateTable
CREATE TABLE "site_visits" (
    "id" SERIAL NOT NULL,
    "lead_id" INTEGER NOT NULL,
    "project_id" INTEGER NOT NULL,
    "visit_date" TIMESTAMP(3) NOT NULL,
    "time_slot" "TimeSlot" NOT NULL DEFAULT 'AM_9_12',
    "status" "VisitStatus" NOT NULL DEFAULT 'SCHEDULED',
    "remarks" TEXT,
    "created_by" BIGINT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "site_visits_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "site_visits" ADD CONSTRAINT "site_visits_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_visits" ADD CONSTRAINT "site_visits_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_visits" ADD CONSTRAINT "site_visits_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
