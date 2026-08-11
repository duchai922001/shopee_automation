import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';

import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UsersModule } from 'src/users/users.module';

@Module({
    imports: [
        UsersModule,

        PassportModule,

        JwtModule.register({
            secret:
                process.env.JWT_SECRET ||
                'your_super_secret_key',
            signOptions: {
                expiresIn: '7d',
            },
        }),
    ],

    controllers: [AuthController],

    providers: [
        AuthService,
        JwtStrategy,
    ],
})
export class AuthModule { }