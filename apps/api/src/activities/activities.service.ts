import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ActivitiesService {
  constructor(private prisma: PrismaService) {}

  list(params: { skip?: number; take?: number; where?: Prisma.ActivityWhereInput } = {}) {
    const { skip, take, where } = params;
    return this.prisma.activity.findMany({
      skip,
      take,
      where,
      orderBy: { timestamp: 'desc' },
    });
  }

  create(data: Prisma.ActivityCreateInput) {
    return this.prisma.activity.create({ data });
  }

  findOne(id: number) {
    return this.prisma.activity.findUnique({ where: { id } });
  }
}
