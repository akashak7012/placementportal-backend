import { Module } from '@nestjs/common';
import { StudentsService } from './students.service';
import { StudentsController } from './students.controller';
import { PrismaModule } from '../prisma/prisma.module'; // Needed for the database connection

@Module({
  imports: [PrismaModule], // Must import this so the Chef can talk to the Vault
  controllers: [StudentsController],
  providers: [StudentsService],
})
export class StudentsModule {}