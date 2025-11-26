import { Module } from '@nestjs/common';
import { AgentController } from './agent.controller';
import { AgentService } from './agent.service';
import { ExpensesModule } from '../expenses/expenses.module';
import { ActivitiesModule } from '../activities/activities.module';

@Module({
  imports: [ExpensesModule, ActivitiesModule],
  controllers: [AgentController],
  providers: [AgentService],
})
export class AgentModule {}
