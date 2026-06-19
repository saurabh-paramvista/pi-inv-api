import { Status } from "@prisma/client"
import { IsBoolean, IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator"

export class CreateBuilderDto {
  @IsNotEmpty()
  @IsString()  
  name!:string
  
  @IsEmail()
  @IsString()
  email!:string
  
  @IsNotEmpty()
  @IsString()
  phone!:string   
  
  @IsOptional()
  @IsString()
  website?:string 

  @IsOptional()
  @IsString()
  contact_person?:string

  @IsOptional()
  @IsString()
  description?:string  
   
  @IsOptional()
  @IsString()
  rera_number?:string  

  @IsOptional()
  @IsBoolean()
  is_featured?:boolean 

  @IsOptional()
  @IsEnum(Status)  
  status?:Status         
         
}
