import { PartialType } from '@nestjs/mapped-types';
import { CreateProjectCategoryDto } from './create-project-category.dto';
import { Status } from '.prisma/client/edge';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class UpdateProjectCategoryDto extends PartialType(CreateProjectCategoryDto) {
        @IsNotEmpty()
        @IsString()
        name!: string;
    
        @IsOptional()
        @IsEnum(Status)
        status?: Status;
}
