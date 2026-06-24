import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { CustomerModule } from './customer/customer.module';
import { MasterTableModule } from './master-table/master-table.module';
import { ProjectCategoriesModule } from './project-categories/project-categories.module';
import { BuilderModule } from './builder/builder.module';
import { ProjectModule } from './project/project.module';
import { UnitModule } from './unit/unit.module';
import { ProjectMediaModule } from './project-media/project-media.module';
import { LeadModule } from './lead/lead.module';
import { SiteVisitModule } from './site-visit/site-visit.module';
import { AmenitiesModule } from './amenities/amenities.module';
import { ProjectAmenitiesModule } from './project-amenities/project-amenities.module';
import * as dotenv from 'dotenv';
dotenv.config();

@Module({
  imports: [
     ConfigModule.forRoot({
      isGlobal: true, 
    }),
    PrismaModule, UserModule, AuthModule, CustomerModule, MasterTableModule, ProjectCategoriesModule, BuilderModule, ProjectModule, UnitModule, ProjectMediaModule, LeadModule, SiteVisitModule, AmenitiesModule, ProjectAmenitiesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
