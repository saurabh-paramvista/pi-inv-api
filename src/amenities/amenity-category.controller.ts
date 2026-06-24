import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { AdminAuth } from "src/auth/decorators/admin-auth.decorator";
import { AmenityCategoryFilterDto, CreateAmenityCategoryDto, UpdateAmenityCategoryDto } from "./dto/amenity-category.dto";
import { AmenityCategoryService } from "./amenity-category.service";

@Controller('amenity-categories')
export class AmenityCategoryController {

     constructor(private readonly amenitiesCategoryService: AmenityCategoryService) {}
    
      @AdminAuth()
      @Post()
      create(@Body() dto: CreateAmenityCategoryDto) {
        return this.amenitiesCategoryService.create(dto);
      }
    
      @Get()
      findAll(@Query() query: AmenityCategoryFilterDto) {
        return this.amenitiesCategoryService.findAll(query);
      }
    
      @Get(':id')
      findOne(@Param('id') id: string) {
        return this.amenitiesCategoryService.findOne(+id);
      }
    
      @AdminAuth()
      @Patch(':id')
      update(@Param('id') id: string, @Body() dto: UpdateAmenityCategoryDto) {
        return this.amenitiesCategoryService.update(+id, dto);
      }
    
      @AdminAuth()
      @Delete(':id')
      remove(@Param('id') id: string) {
        return this.amenitiesCategoryService.remove(+id);
      }
}