import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { Prisma } from '@prisma/client';

@Controller('activities')
export class ActivitiesController {
  constructor(private activitiesService: ActivitiesService) {}

  @Get()
  list(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.activitiesService.list({
      skip: skip ? Number(skip) : undefined,
      take: take ? Number(take) : undefined,
    });
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.activitiesService.findOne(Number(id));
  }

  @Post()
  create(@Body() body: Prisma.ActivityCreateInput) {
    return this.activitiesService.create(body);
  }
}
