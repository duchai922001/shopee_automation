export class ProductVariationDto {
    name: string;

    values: ProductVariationValueDto[];
}

export class ProductVariationValueDto {

    value: string;

    asin?: string;

    image?: string;

}


export class CreateProductDto {
    titleShopee: string;

    title: string;

    brand: string;

    bulletPoints: string[];

    images: string[];

    variations?: ProductVariationDto[];

}