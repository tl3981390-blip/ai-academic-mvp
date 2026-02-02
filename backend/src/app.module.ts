import { Module } from '@nestjs/common';
import { EditorModule } from './editor/editor.module';

@Module({
  imports: [EditorModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
