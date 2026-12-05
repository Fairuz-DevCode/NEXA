import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class SubmitFeedbackDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category = 'Umum';
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating = 5;
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  message!: string;
}
