import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  // 1. Create a scheduled placement event drive
  async createEvent(dto: CreateEventDto) {
    if (dto.companyId) {
      const companyExists = await this.prisma.company.findUnique({ where: { id: dto.companyId } });
      if (!companyExists) throw new NotFoundException('Linked company profile not found.');
    }

    return this.prisma.event.create({
      data: {
        ...dto,
        scheduledAt: new Date(dto.scheduledAt),
      },
    });
  }

  // 2. Fetch all upcoming events for the Student & PR Dashboard calendars
  async findAllEvents() {
    return this.prisma.event.findMany({
      include: {
        company: {
          select: { name: true, website: true }
        }
      },
      orderBy: { scheduledAt: 'asc' }, // Sort sequentially: soonest events show first
    });
  }
}