import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MembershipDocument = HydratedDocument<Membership>;
export type MembershipRole = 'admin' | 'member';

@Schema({ timestamps: true })
export class Membership {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Community', required: true })
  communityId!: Types.ObjectId;

  @Prop({ required: true, enum: ['admin', 'member'], default: 'member' })
  role!: MembershipRole;

  @Prop({ required: true, default: 'active', enum: ['active', 'left'] })
  status!: 'active' | 'left';
}

export const MembershipSchema = SchemaFactory.createForClass(Membership);
MembershipSchema.index(
  { userId: 1, communityId: 1 },
  { unique: true, name: 'unique_user_community_membership' },
);
