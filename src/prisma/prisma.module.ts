// src/prisma/prisma.module.ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // This makes PrismaService available everywhere without needing to import PrismaModule constantly
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // This is required for auth.service.ts to see it!
})
export class PrismaModule {}