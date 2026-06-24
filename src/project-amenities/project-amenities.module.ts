import { Module } from '@nestjs/common';
import { ProjectAmenitiesService } from './project-amenities.service';
import { ProjectAmenitiesController } from './project-amenities.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports:[PrismaModule],
  controllers: [ProjectAmenitiesController],
  providers: [ProjectAmenitiesService],
})
export class ProjectAmenitiesModule {}
