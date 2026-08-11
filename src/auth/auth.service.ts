import {
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsersService } from '../users/users.service';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {

    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto) {

        const existedUser =
            await this.usersService.findByUsername(
                dto.username,
            );

        if (existedUser) {
            throw new ConflictException(
                'Username already exists',
            );
        }

        const hashedPassword =
            await bcrypt.hash(dto.password, 10);

        const user =
            await this.usersService.create({
                username: dto.username,
                password: hashedPassword,
                name: dto.name,
            });

        return this.generateToken(user);
    }

    async login(dto: LoginDto) {

        const user =
            await this.usersService.findByUsername(
                dto.username,
            );

        if (!user) {
            throw new UnauthorizedException(
                'Invalid username or password',
            );
        }

        const isPasswordValid =
            await bcrypt.compare(
                dto.password,
                user.password,
            );

        if (!isPasswordValid) {
            throw new UnauthorizedException(
                'Invalid username or password',
            );
        }

        return this.generateToken(user);
    }

    private async generateToken(user: any) {

        const payload = {
            sub: user._id.toString(),
            username: user.username,
        };

        return {
            accessToken:
                await this.jwtService.signAsync(
                    payload,
                ),

            user: {
                id: user._id,
                username: user.username,
                name: user.name,
            },
        };
    }
}