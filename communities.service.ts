import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Membership, MembershipDocument } from '../memberships/schemas/membership.schema';
import { CreateCommunityDto } from './dto/create-community.dto';
import { JoinCommunityDto } from './dto/join-community.dto';
import { Community, CommunityDocument } from './schemas/community.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name)
    private readonly communityModel: Model<CommunityDocument>,
    @InjectModel(Membership.name)
    private readonly membershipModel: Model<MembershipDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async findAll(search?: string) {
    const filter = search?.trim()
      ? { $text: { $search: search.trim() } }
      : {};
    return this.communityModel.find(filter).sort({ createdAt: -1}).exec();
  }

  async findOne(id: string) {
    const community = await this.communityModel.findById(id).exec();
    if (!community) {
      throw new NotFoundException(`Community with ID "${id}" was not found`);
    }
    return community;
  }

  async create(input: CreateCommunityDto) {
    const creatorId = new Types.ObjectId(input.userId);
    const creator = await this.userModel.findById(creatorId).exec();
    if (!creator) throw new NotFoundException(`User with ID \"${input.userId}\" was not found`);
    const community = await this.communityModel.create({
      name: input.name.trim(),
      description: input.description.trim(),
      type: input.type,
      createdBy: creatorId,
    });

    // The person creating the community is automatically its admin.
    await this.membershipModel.create({
      userId: creatorId,
      communityId: community._id,
      role: 'admin',
      status: 'active',
    });

    return community;
  }

  async join(id: string, input: JoinCommunityDto) {
    const community = await this.communityModel.findById(id).exec();
    if (!community) {
      throw new NotFoundException(`Community with ID "${id}" was not found`);
    }

    const userId = new Types.ObjectId(input.userId);
    const user = await this.userModel.findById(userId).exec();
    if (!user) throw new NotFoundException(`User with ID \"${input.userId}\" was not found`);

    return this.membershipModel.create({
      userId,
      communityId: community._id,
      role: 'member',
      status: 'active',
    });
  }
}
