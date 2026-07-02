import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { JobsController } from './jobs.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule], // Crucial for database access
  controllers: [JobsController],
  providers: [JobsService],
})
export class JobsModule {}