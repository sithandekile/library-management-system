import {
  IsDateString,
  IsInt,
  Matches,
  Min,
} from 'class-validator';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateBookingDto {
  @IsInt()
  @Min(1)
  spaceId!: number;

  @IsDateString({ strict: true, strictSeparator: true })
  date!: string;

  @Matches(TIME_PATTERN)
  startTime!: string;

  @Matches(TIME_PATTERN)
  endTime!: string;
}
