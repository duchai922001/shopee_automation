import { Injectable } from '@nestjs/common';
import {
    PassportStrategy,
} from '@nestjs/passport';

import {
    ExtractJwt,
    Strategy,
} from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(
    Strategy,
    'jwt',
) {
    constructor() {
        super({
            jwtFromRequest:
                ExtractJwt.fromAuthHeaderAsBearerToken(),

            ignoreExpiration: false,

            secretOrKey:
                process.env.JWT_SECRET || 'your_super_secret_key',
        });
    }

    async validate(payload: any) {
        console.log(
            'JWT PAYLOAD:',
            payload,
        );

        return {
            id: payload.sub,
            username: payload.username,
        };
    }
}