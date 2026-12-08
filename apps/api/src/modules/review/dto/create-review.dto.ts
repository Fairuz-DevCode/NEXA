import { Transform } from "class-transformer";
import type { CreateReviewRequest } from "@shared/contracts/review.contract";
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";

export class CreateReviewDto implements CreateReviewRequest {
  @Transform(({ value }) => Number(value))
  @IsInt({ message: "Rating must be an integer" })
  @Min(1, { message: "Rating must be at least 1" })
  @Max(5, { message: "Rating must be at most 5" })
  rating: number;

  @IsOptional()
  @IsString({ message: "Comment must be a string" })
  @MaxLength(1000, { message: "Comment must not exceed 1000 characters" })
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  comment?: string;
}