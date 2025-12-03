import { Body, Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AgentService } from './agent.service';

@Controller('agent')
export class AgentController {
  constructor(private agentService: AgentService) { }

  @Post('query')
  @UseInterceptors(FileInterceptor('file'))
  async query(
    @Body() body: { message: string },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const { message } = body;
    const result = await this.agentService.runAgent(message, file);
    return result;
  }
}
