import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  content: string;

  @IsString()
  documentId: string;

  @IsNumber()
  @IsOptional()
  anchorOffset?: number;
}
