import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  IsNumber,
  IsDecimal,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LeadSource, LeadStatus, UnitType } from '@prisma/client';

export class CreateLeadDto {
    
  @IsNotEmpty()
  @Type(() => Number)
  @IsNumber()
  project_id!: number;

  @IsNotEmpty()
  @IsString()
  customer_name!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsNotEmpty()
  @IsString()
  phone!: string;

  @IsOptional()
  @IsDecimal()
  budget?: string;

  @IsNotEmpty()
  @IsEnum(LeadSource)
  lead_source!: LeadSource;

  @IsNotEmpty()
  @IsEnum(UnitType)
  interested_unit_type!: UnitType;

  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}