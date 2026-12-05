import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @MinLength(1)
  title!: string;

  @IsString()
  @MinLength(1)
  author!: string;

  @IsOptional()
  @IsString()
  isbn?: string | null;

  @IsInt()
  @Min(0)
  totalCopies!: number;

  @IsInt()
  @Min(1)
  genreId!: number;
}
