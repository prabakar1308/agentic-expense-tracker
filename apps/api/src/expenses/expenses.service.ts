import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ExpensesService {
  constructor(private prisma: PrismaService) {}

  list(params: { skip?: number; take?: number; where?: Prisma.ExpenseWhereInput } = {}) {
    const { skip, take, where } = params;
    return this.prisma.expense.findMany({
      skip,
      take,
      where,
      orderBy: { timestamp: 'desc' },
    });
  }

  create(data: Prisma.ExpenseCreateInput) {
    return this.prisma.expense.create({ data });
  }

  findOne(id: number) {
    return this.prisma.expense.findUnique({ where: { id } });
  }
}
