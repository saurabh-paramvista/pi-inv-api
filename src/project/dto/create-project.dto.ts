import { ProjectStatus } from "@prisma/client"
import { IsBoolean, IsDate, isDateString, IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator"

export class CreateProjectDto {

    @IsNotEmpty()
    @IsNumber()
    builder_id!: number

    @IsNotEmpty()
    @IsNumber()
    project_category_id!: number

    @IsNotEmpty()
    @IsString()
    name!: string

    @IsNotEmpty()
    @IsString()
    description?: string

    @IsNotEmpty()
    @IsNumber()
    city_id!: number

    @IsNotEmpty()
    @IsNumber()
    location_id!: number

    @IsNotEmpty()
    @IsString()
    address!: string

    @IsOptional()
    @IsNumber()
    latitude?: number

    @IsOptional()
    @IsNumber()
    longitude?: number

    @IsNotEmpty()
    @IsNumber()
    project_area!: number

    @IsOptional()
    @IsDateString()
    launch_date?: Date

    @IsOptional()
    @IsDateString()
    possession_date?: Date

    @IsOptional()
    @IsNumber()
    starting_price?: number

    @IsOptional()
    @IsEnum(ProjectStatus)
    status!: ProjectStatus

    @IsOptional()
    @IsBoolean()
    is_featured?: boolean


}
