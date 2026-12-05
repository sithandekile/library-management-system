import { IsString, MinLength, ValidateIf } from 'class-validator';

export class UpdateGenreDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MinLength(1)
  name?: string;
}
