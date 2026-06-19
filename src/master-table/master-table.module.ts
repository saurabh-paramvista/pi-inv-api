import { Module } from '@nestjs/common';
import { MasterTableService } from './master-table.service';
import { MasterTableController } from './master-table.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [MasterTableController],
  providers: [MasterTableService],
})
export class MasterTableModule {}
