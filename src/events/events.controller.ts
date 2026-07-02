import { Controller, Post, Body, UseGuards, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Events & Schedules')
@Controller('events')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class EventsController { // <-- CRITICAL: Double check "export class EventsController" is exactly here
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @Roles('PR', 'ADMIN')
  @ApiOperation({ summary: 'Schedule a new placement timeline event (PR/Admin only)' })
  @ApiResponse({ status: 201, description: 'Event successfully broadcasted to calendars.' })
  create(@Body() dto: CreateEventDto) {
    return this.eventsService.createEvent(dto);
  }

  @Get()
  @Roles('STUDENT', 'PR', 'DEPARTMENTAL', 'ADMIN')
  @ApiOperation({ summary: 'Get full upcoming placement calendars/seminars list' })
  findAll() {
    return this.eventsService.findAllEvents();
  }
}