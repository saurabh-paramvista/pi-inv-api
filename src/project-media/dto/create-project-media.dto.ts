import { MediaType } from "@prisma/client"
import { Type } from "class-transformer"
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator"

export class CreateProjectMediaDto {
    @Type(() => Number)
    @IsNotEmpty()
    @IsNumber()
    project_id!: number

    @IsNotEmpty()
    @IsEnum(MediaType)
    media_type!: MediaType

    @IsOptional()
    @IsString()
    title?: string

    @Type(() => Number)
    @IsOptional()
    @IsNumber()
    sort_order?: number
}
