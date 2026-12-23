import { IsIn, IsMongoId, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import type { CommunityType } from '../schemas/community.schema';

export class CreateCommunityDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  description!: string;

  @IsString()
  @IsIn(['public', 'private', 'professional', 'social'])
  type!: CommunityType;

  // Temporary acting user until authentication is implemented next week.
  @IsMongoId()
  userId!: string;
}
