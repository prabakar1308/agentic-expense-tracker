import { Injectable } from '@nestjs/common';
import { runAgent } from './langchain/graph';

@Injectable()
export class AgentService {
  async runAgent(message: string) {
    // Simple wrapper around LangGraph runner
    const result = await runAgent({ input: message });
    return result;
  }
}
