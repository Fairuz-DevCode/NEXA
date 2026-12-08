import { Transform, Type } from 'class-transformer';
import type { SubmitFeedbackRequest } from '@shared/contracts/user.contract';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class SubmitFeedbackDto implements SubmitFeedbackRequest {
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string = 'Umum';

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number = 5;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Pesan feedback tidak boleh kosong' })
  @MaxLength(2000)
  message!: string;
}