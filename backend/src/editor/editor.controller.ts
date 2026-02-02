import { Controller, Post, Body } from '@nestjs/common';
import { EditorService } from './editor.service';

@Controller('editor')
export class EditorController {
  constructor(private readonly editorService: EditorService) {}

  @Post('polish')
  async polish(@Body() body: any) {
    const result = await this.editorService.polish(body);
    return result;
  }
}
