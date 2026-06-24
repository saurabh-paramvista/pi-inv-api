import { PartialType } from "@nestjs/mapped-types";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { PaginationDto } from "src/Pagination-dto/pagination.dto";


export class CreateAmenityDto {
  @Transform(({ value }) => Number(value))
  @IsNumber()
  category_id!: number;

  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  icon_class?: string;
}

export class UpdateAmenityDto extends PartialType(CreateAmenityDto) {}

export class FilterAmenitiesDto extends PaginationDto {
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  category_id?: number;

  @IsOptional()
  @IsString()
  name?: string;
}
