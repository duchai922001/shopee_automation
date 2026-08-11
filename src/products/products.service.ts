import { Injectable } from '@nestjs/common';

import { ExcelService } from 'src/common/services/excel.service';

import { CreateProductDto } from './create-product.dto';

@Injectable()
export class ProductsService {
    constructor(
        private readonly excelService: ExcelService,
    ) { }

    async create(
        userId: string,
        dto: CreateProductDto,
    ) {
        await this.excelService.appendProduct(
            userId,
            dto,
        );

        return {
            success: true,
            message: 'Saved successfully',
        };
    }

    async getProducts(
        userId: string,
    ) {
        return this.excelService.getProducts(
            userId,
        );
    }

    async exportProducts(
        userId: string,
    ) {
        return this.excelService.exportProducts(
            userId,
        );
    }

    async importProducts(
        userId: string,
        file: Express.Multer.File,
    ) {
        return this.excelService.importProducts(
            userId,
            file,
        );
    }
}