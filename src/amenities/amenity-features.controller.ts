import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { AdminAuth } from 'src/auth/decorators/admin-auth.decorator';
import { CreateAmenityFeatureDto, FilterAmenityFeatureDto, UpdateAmenityFeatureDto } from './dto/amenity-feature.dto';
import { AmenityFeaturesService } from './amenity-features.service';


@Controller('amenity-features')
export class AmenityFeaturesController {
  constructor(private readonly featureService: AmenityFeaturesService) {}

  @AdminAuth()
  @Post()
  async create(@Body() dto: CreateAmenityFeatureDto) {
    return this.featureService.create(dto);
  }

  @Get()
  async findAll(@Query() query: FilterAmenityFeatureDto) {
    return this.featureService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.featureService.findOne(id);
  }

  @AdminAuth()
  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAmenityFeatureDto) {
    return this.featureService.update(id, dto);
  }

  @AdminAuth()
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.featureService.remove(id);
  }
}
