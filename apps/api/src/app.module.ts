import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ExpensesModule } from './expenses/expenses.module';
import { ActivitiesModule } from './activities/activities.module';
import { UploadModule } from './upload/upload.module';
import { AgentModule } from './agent/agent.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    ExpensesModule,
    ActivitiesModule,
    UploadModule,
    AgentModule,
    HealthModule,
  ],
})
export class AppModule {}
