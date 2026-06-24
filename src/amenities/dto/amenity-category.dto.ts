import { AmenitySectionType } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { PaginationDto } from "src/Pagination-dto/pagination.dto";


export class CreateAmenityCategoryDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsNotEmpty()
  @IsString()
  description!: string;

  @IsOptional()
  @IsEnum(AmenitySectionType)
  section_type?: AmenitySectionType;
}

export class UpdateAmenityCategoryDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(AmenitySectionType)
  section_type?: AmenitySectionType;
}

export class AmenityCategoryFilterDto extends PaginationDto {
  @IsOptional()
  @IsEnum(AmenitySectionType)
  section_type?: AmenitySectionType;

  @IsOptional()
  @IsString()
  name?: string;
}
