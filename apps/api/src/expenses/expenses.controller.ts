import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ExpensesService } from './expenses.service';
import { Prisma } from '@prisma/client';

@Controller('expenses')
export class ExpensesController {
  constructor(private expensesService: ExpensesService) {}

  @Get()
  list(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.expensesService.list({
      skip: skip ? Number(skip) : undefined,
      take: take ? Number(take) : undefined,
    });
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.expensesService.findOne(Number(id));
  }

  @Post()
  create(@Body() body: Prisma.ExpenseCreateInput) {
    return this.expensesService.create(body);
  }
}
