import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private uploadService: UploadService) {}

  @Post('receipt')
  @UseInterceptors(FileInterceptor('file'))
  uploadReceipt(@UploadedFile() file: Express.Multer.File) {
    const path = this.uploadService.saveFile(file);
    return { path };
  }
}
