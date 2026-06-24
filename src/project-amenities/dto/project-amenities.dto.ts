import { AmenityPrice } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';


export class CreateProjectAmenityDto {
  @IsInt()
  @IsNotEmpty()
  @Type(() => Number)
  project_id!: number;

  @IsInt()
  @IsNotEmpty()
  @Type(() => Number)
  amenity_id!: number;

  @IsNotEmpty()
  @IsEnum(AmenityPrice)
  price!: AmenityPrice;

  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  available?: boolean;

  @IsOptional()
  @IsArray()
  @Type(() => Number)
  amenity_feature_ids?: number[];
}

export class UpdateProjectAmenityDto {
  @IsOptional()
  @IsEnum(AmenityPrice)
  price?: AmenityPrice;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  available?: boolean;

  @IsOptional()
  @IsArray()
  @Type(() => Number)
  amenity_feature_ids?: number[];
}

export class ProjectAmenityFilterDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  project_id?: number;

  @IsOptional()
  @IsEnum(AmenityPrice)
  price?: AmenityPrice;

  @IsOptional()
  available?: boolean;
}
