import { UnitStatus, UnitType, Facing } from '@prisma/client';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateUnitDto {
  @IsNumber()
  @IsNotEmpty()
  project_id!: number;

  @IsString()
  @IsNotEmpty()
  unit_number!: string;

  @IsNotEmpty()
  @IsEnum(UnitType)
  unit_type!: UnitType;

  @IsOptional()
  @IsString()
  tower?: string;

  @IsOptional()
  @IsNumber()
  floor_no?: number;

  @IsOptional()
  @IsNumber()
  area?: number;

  @IsOptional()
  @IsString()
  area_unit?: string;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsNumber()
  bedrooms?: number;

  @IsOptional()
  @IsNumber()
  bathrooms?: number;

  @IsArray()
  @IsEnum(Facing, { each: true })
  facing!: Facing[];

  @IsOptional()
  @IsNumber()
  parking_count?: number;

  @IsNotEmpty()
  @IsEnum(UnitStatus)
  status!: UnitStatus;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  is_deleted?: boolean;
}