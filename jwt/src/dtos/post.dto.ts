import { IsOptional } from '@nestjs/class-validator';

export class PostDto {
  title: string;
  description: string;

  @IsOptional()
  image?: string;
}
