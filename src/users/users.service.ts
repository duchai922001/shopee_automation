import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';



@Injectable()
export class UsersService {

    constructor(
        @InjectModel(User.name)
        private readonly userModel: Model<UserDocument>,
    ) { }

    async findByUsername(username: string) {

        return this.userModel.findOne({
            username: username.toLowerCase(),
        });
    }

    async findById(id: string) {

        return this.userModel.findById(id);
    }

    async create(data: {
        username: string;
        password: string;
        name: string;
    }) {

        return this.userModel.create(data);
    }
}