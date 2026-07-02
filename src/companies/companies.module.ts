import { Module } from '@nestjs/common';
import { CompaniesService } from './companies.service';
import { CompaniesController } from './companies.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule], // Required to talk to the database
  controllers: [CompaniesController],
  providers: [CompaniesService],
})
export class CompaniesModule {}