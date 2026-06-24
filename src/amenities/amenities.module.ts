import { Module } from '@nestjs/common';
import { AmenitiesService } from './amenities.service';
import { AmenitiesController } from './amenities.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AmenityCategoryService } from './amenity-category.service';
import { AmenityCategoryController } from './amenity-category.controller';
import { AmenityFeaturesController } from './amenity-features.controller';
import { AmenityFeaturesService } from './amenity-features.service';

@Module({
  imports:[PrismaModule],
  controllers: [AmenitiesController,AmenityCategoryController,AmenityFeaturesController],
  providers: [AmenitiesService,AmenityCategoryService,AmenityFeaturesService],
})
export class AmenitiesModule {}
