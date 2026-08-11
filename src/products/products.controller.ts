import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import type { Response } from 'express';

import { FileInterceptor } from '@nestjs/platform-express';

import { ProductsService } from './products.service';
import { CreateProductDto } from './create-product.dto';

import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) { }

  // ================================
  // CREATE PRODUCT
  // ================================

  @Post()
  async create(
    @Req() req: any,
    @Body() dto: CreateProductDto,
  ) {
    const userId = req.user.id;

    return this.productsService.create(
      userId,
      dto,
    );
  }

  // ================================
  // GET PRODUCTS
  // ================================

  @Get()
  async getProducts(
    @Req() req: any,
  ) {
    const userId = req.user.id;

    return this.productsService.getProducts(
      userId,
    );
  }

  // ================================
  // EXPORT EXCEL
  // ================================

  @Get('export')
  async exportExcel(
    @Req() req: any,
    @Res() res: Response,
  ) {
    const userId = req.user.id;

    const buffer =
      await this.productsService.exportProducts(
        userId,
      );

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',

      'Content-Disposition':
        'attachment; filename="products.xlsx"',

      'Content-Length':
        buffer.length,
    });

    res.end(buffer);
  }

  // ================================
  // IMPORT EXCEL
  // ================================

  @Post('import')
  @UseInterceptors(
    FileInterceptor('file'),
  )
  async importExcel(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const userId = req.user.id;

    return this.productsService.importProducts(
      userId,
      file,
    );
  }
}