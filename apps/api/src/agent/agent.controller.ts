import { Body, Controller, Post } from '@nestjs/common';
import { AgentService } from './agent.service';

@Controller('agent')
export class AgentController {
  constructor(private agentService: AgentService) {}

  @Post('query')
  async query(@Body() body: { message: string }) {
    const { message } = body;
    const result = await this.agentService.runAgent(message);
    return result;
  }
}
