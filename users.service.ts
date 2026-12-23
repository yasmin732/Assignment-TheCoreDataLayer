import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async create(input: CreateUserDto) {
    const user = await this.userModel.create({
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      profile: input.profile ?? {},
      skills: input.skills ?? [],
    });
    return this.toResponse(user);
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(new Types.ObjectId(id)).exec();
    if (!user) throw new NotFoundException(`User with ID "${id}" was not found`);
    return this.toResponse(user);
  }

  private toResponse(user: UserDocument) {
    const result = user.toObject();
    return { ...result, id: result._id.toString(), _id: undefined, __v: undefined };
  }
}
