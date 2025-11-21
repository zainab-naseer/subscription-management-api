import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { Role } from '../common/decorators/roles.decorator';

interface CreateUserInput {
  email: string;
  password: string;
  role?: Role;
}

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  create(input: CreateUserInput): Promise<User> {
    const user = new this.userModel({ ...input, role: input.role ?? 'user' });
    return user.save();
  }

  findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).exec();
  }

  findById(id: string): Promise<User | null> {
    return this.userModel.findById(id).exec();
  }

  findAll(): Promise<User[]> {
    return this.userModel.find().exec();
  }
}
