import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GeminiService } from './ai.service';


@Module({

    imports: [
        ConfigModule
    ],


    providers: [
        GeminiService
    ],


    exports: [
        GeminiService
    ]

})
export class GeminiModule { }