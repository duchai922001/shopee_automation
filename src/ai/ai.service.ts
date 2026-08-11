import {
    Injectable,
    InternalServerErrorException,
    Logger,
} from "@nestjs/common";

import { ConfigService } from "@nestjs/config";
import { GoogleGenAI } from "@google/genai";


@Injectable()
export class GeminiService {

    private readonly logger =
        new Logger(GeminiService.name);


    private readonly ai: GoogleGenAI;

    private readonly model: string;



    constructor(
        private readonly config: ConfigService,
    ) {


        this.ai =
            new GoogleGenAI({

                apiKey:
                    this.config.get<string>(
                        "GEMINI_API_KEY"
                    )!,

            });



        this.model =
            this.config.get<string>(
                "GEMINI_MODEL"
            )
            ||
            "gemini-2.5-flash";


    }





    async optimizeShopeeTitle(
        amazonTitle: string,
        competitorTitle: string,
    ) {


        try {


            const prompt = `

You are an expert Shopee SEO product listing specialist.

Your task:
Create a high-converting Shopee Singapore product title.

You will analyze:

1. Original product title from supplier:
"${amazonTitle}"


2. Competitor Shopee title:
"${competitorTitle}"


Goal:
Create a new Shopee title that can rank better in search and attract buyers.


Rules:

- Do NOT copy the competitor title.
- Do NOT copy the original title exactly.
- Combine important keywords from both sources.
- Keep the real product information only.
- Remove unnecessary words.
- Put the strongest search keywords at the beginning.
- Use natural buyer search keywords.
- Optimize for Shopee Singapore marketplace.
- Make the title easy to read on mobile.
- Maximum around 120 characters.
- No emoji.
- No ALL CAPS.
- No promotional claims that cannot be proven.
- Do not mention:
  Amazon
  supplier
  dropshipping
  wholesale
  source website


Keyword strategy:

Structure example:

[Main Keyword] + [Product Type] + [Key Feature] + [Size/Quantity] + [Benefit]


Example:

Bad:
"Amazon Japanese Rice Hinokari Unwashed Rice Original Product"

Good:
"Japanese Rice Hinokari Premium White Rice 5kg Kumamoto Imported Rice"


Only return the final title.

Format:

TITLE:
your title here


`;



            const response =
                await this.ai.models.generateContent({

                    model:
                        this.model,


                    contents:
                        prompt,

                });



            const text =
                response.text
                    ?.trim();



            if (!text) {

                throw new Error(
                    "Gemini empty response"
                );

            }



            return {

                title:
                    this.cleanTitle(text)

            };


        }
        catch (error) {


            this.logger.error(
                error
            );


            throw new InternalServerErrorException(
                "Gemini optimize title failed"
            );

        }


    }

    async optimizeShopeeDescription(
        title: string,
        originalDescription: string[],
    ) {


        try {


            const bulletContent =
                originalDescription
                    ?.map(
                        item => `- ${item}`
                    )
                    .join("\n")
                || "";



            const prompt = `

You are an expert Shopee Singapore product listing copywriter and SEO specialist.

Your task:
Create a professional Shopee product description based on the product title and original product information.


Product Title:

"${title}"


Original Product Information:

${bulletContent}



IMPORTANT RULES:

- Write in English.
- Follow the exact format provided below.
- Do not change the order of sections.
- Optimize naturally for Shopee SEO.
- Use important keywords from the product title naturally.
- Make the description attractive and easy to read on mobile.
- Keep information accurate.
- Do not invent specifications that are not provided.
- Do not mention Amazon.
- Do not mention dropshipping.
- Do not mention supplier or source website.
- Do not mention wholesale.
- Do not copy the original description word by word.
- Do not make fake claims.
- You may create customer feedback examples based on product features only.
- Add relevant hashtags at the very end.



Use exactly this format:



Product Name : [SEO optimized product name]



こんにちは！(Konnichiwa!)

Thank you so much for visiting our shop.
Our products are carefully selected and we aim to provide high quality products at reasonable prices.



■About Product :

[Detailed product introduction with important SEO keywords]



■How to use :

[How customers use this product]



■Benefits :

[Main advantages and features]



■Contents :

[Package information, quantity, size if available]



■Ingredient :

[Ingredients/materials if available.
If unavailable write "Please refer to product information."]



■Cautions:

[Important usage warnings or notes]



■Other (size, color...) :

[Other product information]



■Customer 1 feedback :

[Short natural customer-style feedback based on product features]



■Customer 2 feedback :

[Short natural customer-style feedback based on product features]



*We promise to deliver your order as soon as possible.
Estimated arrival time: 1 week ~ 2 weeks

*If you have any questions, feel free to chat with us.



Hashtags:

#keyword1 #keyword2 #keyword3 #keyword4 #keyword5



Only return the description content.
Do not add explanations.



`;



            const response =
                await this.ai.models.generateContent({

                    model:
                        this.model,


                    contents:
                        prompt,

                });



            const text =
                response.text
                    ?.trim();



            if (!text) {

                throw new Error(
                    "Gemini empty description"
                );

            }



            return {

                description:
                    text

            };


        }
        catch (error) {


            this.logger.error(
                error
            );


            throw new InternalServerErrorException(
                "Gemini optimize description failed"
            );

        }


    }




    private cleanTitle(
        text: string
    ) {

        return text
            .replace(
                "TITLE:",
                ""
            )
            .trim();

    }


}