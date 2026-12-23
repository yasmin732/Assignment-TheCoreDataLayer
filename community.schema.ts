import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CommunityDocument = HydratedDocument<Community>;
export type CommunityType = 'public' | 'private' | 'professional' | 'social';

@Schema({ timestamps: true })
export class Community {
  @Prop({ required: true, trim: true, maxlength: 100 })
  name!: string;

  @Prop({ required: true, trim: true, maxlength: 500 })
  description!: string;

  @Prop({
    required: true,
    enum: ['public', 'private', 'professional', 'social'],
  })
  type!: CommunityType;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug!: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy!: Types.ObjectId;
}

export const CommunitySchema = SchemaFactory.createForClass(Community);
CommunitySchema.index({ name: 'text', description: 'text' });
CommunitySchema.index({ slug: 1 }, { unique: true });

function makeSlug(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

CommunitySchema.pre('validate', function () {
  if (this.name && !this.slug) this.slug = makeSlug(this.name);
});
