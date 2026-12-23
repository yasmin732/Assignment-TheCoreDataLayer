import { IsMongoId } from 'class-validator';

export class JoinCommunityDto {
  // Temporary acting user until authentication is implemented next week.
  @IsMongoId()
  userId!: string;
}
