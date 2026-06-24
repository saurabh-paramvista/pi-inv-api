import { Module } from '@nestjs/common';
import { SiteVisitService } from './site-visit.service';
import { SiteVisitController } from './site-visit.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports:[PrismaModule],
  controllers: [SiteVisitController],
  providers: [SiteVisitService],
})
export class SiteVisitModule {}
