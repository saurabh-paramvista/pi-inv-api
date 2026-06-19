import { Module } from '@nestjs/common';
import { ProjectMediaService } from './project-media.service';
import { ProjectMediaController } from './project-media.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports:[PrismaModule],
  controllers: [ProjectMediaController],
  providers: [ProjectMediaService],
})
export class ProjectMediaModule {}
