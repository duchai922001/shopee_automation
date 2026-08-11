import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { ExcelService } from 'src/common/services/excel.service';
import { GeminiModule } from 'src/ai/ai.module';
import { GeminiService } from 'src/ai/ai.service';

@Module({
  imports: [GeminiModule],
  controllers: [ProductsController],
  providers: [ProductsService, ExcelService, GeminiService],
})
export class ProductsModule { }
