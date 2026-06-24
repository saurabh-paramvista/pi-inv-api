import { TimeSlot, VisitStatus } from "@prisma/client"
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator"

export class CreateSiteVisitDto {
    @IsNotEmpty()
    @IsNumber()
    lead_id!: number

    @IsNotEmpty()
    @IsNumber()
    project_id!: number

    @IsNotEmpty()
    @IsDateString()
    visit_date!: string

    @IsNotEmpty()
    @IsEnum(TimeSlot)
    time_slot!: TimeSlot

    @IsOptional()
    @IsEnum(VisitStatus)
    status?: VisitStatus

    @IsOptional()
    @IsString()
    remarks?: string
}
