import { Status } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateProjectCategoryDto {

    @IsNotEmpty()
    @IsString()
    name!: string;

    @IsOptional()
    @IsEnum(Status)
    status?: Status;
}
