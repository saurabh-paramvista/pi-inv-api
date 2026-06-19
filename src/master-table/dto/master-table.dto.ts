import { PartialType } from "@nestjs/mapped-types";
import { Status } from "@prisma/client";
import { Transform, Type } from "class-transformer";
import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";
import { PaginationDto } from "src/Pagination-dto/pagination.dto";

export class CreateCityDto {
  @IsString()
  @IsNotEmpty()
  city_name!: string;

  @IsEnum(Status)
  status?: Status;

  @IsString()
  @IsNotEmpty()
  geo_place_id!: string;

  @IsString()
  @IsNotEmpty()
  longitude!: string;

  @IsString()
  @IsNotEmpty()
  latitude!: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  is_popular?: boolean;
}

export class UpdateCityDto extends PartialType(CreateCityDto) {
  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsEnum(Status)
  status?: Status;
}

export class FilterCitiesDto extends PartialType(PaginationDto) {
  @IsOptional()
  @IsString()
  city_name?: string;

  @IsOptional()
  @IsEnum(Status, { message: 'status must be ACTIVE or INACTIVE' })
  status?: Status;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  is_popular?: boolean;
}


export class CreateLocationDto {
  @IsString()
  @IsNotEmpty()
  location_name!: string;

  @IsEnum(Status)
  @IsOptional()
  status?: Status;

  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => Number(value))
  city_id?: number;
}

export class UpdateLocationDto extends PartialType(CreateLocationDto) {}

export class FilterLocationsDto extends PartialType(PaginationDto) {
  @IsOptional()
  @IsEnum(Status, { message: 'status must be ACTIVE or INACTIVE' })
  status?: Status;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  city_id?: number;

  @IsOptional()
  @IsString()
  location_name?: string;
}
