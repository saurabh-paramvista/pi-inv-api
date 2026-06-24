import { PartialType } from "@nestjs/mapped-types";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { PaginationDto } from "src/Pagination-dto/pagination.dto";


export class CreateAmenityFeatureDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  @IsNotEmpty()
  amenity_id!: number;
}

export class UpdateAmenityFeatureDto extends PartialType(CreateAmenityFeatureDto) {}

export class FilterAmenityFeatureDto extends PaginationDto {
  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  amenity_id?: number;
}
