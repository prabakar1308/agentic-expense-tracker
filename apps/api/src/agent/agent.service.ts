import { Injectable } from '@nestjs/common';
import { runAgent } from './langchain/graph';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class AgentService {
  constructor(private uploadService: UploadService) { }

  async runAgent(message: string, file?: Express.Multer.File) {
    let filePath: string | undefined;

    // If file is provided, save it first
    if (file) {
      filePath = this.uploadService.saveFile(file);
    }

    // Simple wrapper around LangGraph runner
    const result = await runAgent({ input: message, filePath });
    return result;
  }
}
