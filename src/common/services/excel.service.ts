import {
    Injectable,
    BadRequestException,
} from '@nestjs/common';

import * as ExcelJS from 'exceljs';
import * as fs from 'fs';
import * as path from 'path';

import { GeminiService } from 'src/ai/ai.service';
import { CreateProductDto } from 'src/products/create-product.dto';

@Injectable()
export class ExcelService {
    constructor(
        private readonly geminiService: GeminiService,
    ) { }

    private readonly excelFolder = path.join(
        process.cwd(),
        'storage',
        'excel',
    );

    /**
     * Mỗi user một file Excel riêng
     *
     * storage/excel/
     *   userId-1.xlsx
     *   userId-2.xlsx
     *   userId-3.xlsx
     */
    private getExcelPath(userId: string) {
        return path.join(
            this.excelFolder,
            `${userId}.xlsx`,
        );
    }

    private lock: Promise<any> = Promise.resolve();

    async appendProduct(
        userId: string,
        product: CreateProductDto,
    ) {
        this.lock = this.lock.then(() =>
            this.saveProduct(
                userId,
                product,
            ),
        );

        return this.lock;
    }

    private async saveProduct(
        userId: string,
        product: CreateProductDto,
    ) {
        try {
            if (!fs.existsSync(this.excelFolder)) {
                fs.mkdirSync(
                    this.excelFolder,
                    {
                        recursive: true,
                    },
                );
            }

            const excelPath =
                this.getExcelPath(userId);

            const workbook =
                new ExcelJS.Workbook();

            let worksheet: ExcelJS.Worksheet;

            if (fs.existsSync(excelPath)) {
                await workbook.xlsx.readFile(
                    excelPath,
                );

                worksheet =
                    workbook.getWorksheet(
                        'Products',
                    ) ??
                    workbook.addWorksheet(
                        'Products',
                    );

                if (
                    worksheet.rowCount === 0
                ) {
                    this.createHeader(
                        worksheet,
                    );
                }
            } else {
                worksheet =
                    workbook.addWorksheet(
                        'Products',
                    );

                this.createHeader(
                    worksheet,
                );
            }

            const stt =
                worksheet.rowCount;

            const shopeeTitle =
                await this.geminiService.optimizeShopeeTitle(
                    product.title,
                    product.titleShopee,
                );

            const shopeeDescription =
                await this.geminiService.optimizeShopeeDescription(
                    shopeeTitle.title,
                    product.bulletPoints,
                );

            worksheet.addRow([
                stt,

                shopeeTitle.title,

                product.brand,

                0,

                5,

                1,

                1,

                20,

                20,

                20,

                shopeeDescription.description,

                (
                    product.images ?? []
                ).join('\n'),

                JSON.stringify(
                    product.variations?.map(
                        (v) => ({
                            name: v.name,

                            values:
                                v.values.map(
                                    (x) => ({
                                        value:
                                            x.value,

                                        asin:
                                            x.asin ??
                                            '',

                                        image:
                                            x.image ??
                                            '',
                                    }),
                                ),
                        }),
                    ) ?? [],
                ),

                new Date().toISOString(),
            ]);

            await workbook.xlsx.writeFile(
                excelPath,
            );

            return {
                success: true,
                message:
                    'Product saved to Excel',
            };
        } catch (error) {
            console.error(
                'Excel error:',
                error,
            );

            throw error;
        }
    }

    private createHeader(
        worksheet: ExcelJS.Worksheet,
    ) {
        worksheet.columns = [
            {
                header: 'ID',
                width: 10,
            },

            {
                header: 'Title',
                width: 60,
            },

            {
                header: 'Brand',
                width: 25,
            },

            {
                header: 'Price',
                width: 15,
            },

            {
                header: 'Stock',
                width: 15,
            },

            {
                header: 'Minimum Order Quantity',
                width: 25,
            },

            {
                header: 'Weight (g)',
                width: 15,
            },

            {
                header: 'Length (cm)',
                width: 15,
            },

            {
                header: 'Width (cm)',
                width: 15,
            },

            {
                header: 'Height (cm)',
                width: 15,
            },

            {
                header: 'Bullet Points',
                width: 80,
            },

            {
                header: 'Images',
                width: 100,
            },

            {
                header: 'Variations',
                width: 80,
            },

            {
                header: 'Created At',
                width: 25,
            },
        ];

        worksheet.getRow(1).font = {
            bold: true,
        };
    }

    async getProducts(userId: string) {
        const excelPath =
            this.getExcelPath(userId);

        if (!fs.existsSync(excelPath)) {
            return [];
        }

        const workbook =
            new ExcelJS.Workbook();

        await workbook.xlsx.readFile(
            excelPath,
        );

        const worksheet =
            workbook.getWorksheet(
                'Products',
            );

        if (!worksheet) {
            return [];
        }

        const products: any[] = [];

        worksheet.eachRow(
            (row, rowNumber) => {
                if (rowNumber === 1) {
                    return;
                }

                products.push({
                    id:
                        row.getCell(1).value,

                    title:
                        row.getCell(2).value ??
                        '',

                    brand:
                        row.getCell(3).value ??
                        '',

                    price:
                        row.getCell(4).value ??
                        0,

                    stock:
                        row.getCell(5).value ??
                        5,

                    minimumOrderQuantity:
                        row.getCell(6).value ??
                        1,

                    weight:
                        row.getCell(7).value ??
                        1000,

                    length:
                        row.getCell(8).value ??
                        20,

                    width:
                        row.getCell(9).value ??
                        20,

                    height:
                        row.getCell(10).value ??
                        20,

                    bulletPoints:
                        String(
                            row.getCell(11)
                                .value ?? '',
                        ),

                    images:
                        String(
                            row.getCell(12)
                                .value ?? '',
                        )
                            .split('\n')
                            .filter(Boolean),

                    variations:
                        this.parseVariations(
                            row.getCell(13)
                                .value,
                        ),

                    createdAt:
                        row.getCell(14).value,
                });
            },
        );

        return products;
    }

    private parseVariations(
        value: ExcelJS.CellValue,
    ) {
        try {
            return JSON.parse(
                String(value ?? '[]'),
            );
        } catch {
            return [];
        }
    }

    /**
     * EXPORT
     */
    async exportProducts(
        userId: string,
    ): Promise<Buffer> {
        const excelPath =
            this.getExcelPath(userId);

        if (!fs.existsSync(excelPath)) {
            const workbook =
                new ExcelJS.Workbook();

            const worksheet =
                workbook.addWorksheet(
                    'Products',
                );

            this.createHeader(
                worksheet,
            );

            return Buffer.from(
                await workbook.xlsx.writeBuffer(),
            );
        }

        return fs.promises.readFile(
            excelPath,
        );
    }

    /**
     * IMPORT
     *
     * Excel upload từ FE
     */
    async importProducts(
        userId: string,
        file: Express.Multer.File,
    ) {
        if (!file) {
            throw new BadRequestException(
                'Excel file is required',
            );
        }

        const workbook =
            new ExcelJS.Workbook();

        await workbook.xlsx.load(
            file.buffer as any,
        );

        const worksheet =
            workbook.getWorksheet(
                'Products',
            );

        if (!worksheet) {
            throw new BadRequestException(
                'Worksheet "Products" not found',
            );
        }

        if (
            worksheet
                .getRow(1)
                .getCell(1)
                .value !== 'ID'
        ) {
            throw new BadRequestException(
                'Invalid Excel format',
            );
        }

        const excelPath =
            this.getExcelPath(userId);

        if (
            !fs.existsSync(
                this.excelFolder,
            )
        ) {
            fs.mkdirSync(
                this.excelFolder,
                {
                    recursive: true,
                },
            );
        }

        await workbook.xlsx.writeFile(
            excelPath,
        );

        return {
            success: true,
            message:
                'Excel imported successfully',
            count:
                worksheet.rowCount - 1,
        };
    }
}