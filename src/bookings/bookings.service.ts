import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { BookingStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

const bookingInclude = {
  space: true,
  user: { select: { id: true, email: true, name: true } },
};

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({
      where: { isActive: true },
      select: { id: true, name: true, capacity: true },
      orderBy: { name: 'asc' },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: bookingInclude,
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  async create(userId: number, data: CreateBookingDto) {
    if (data.endTime <= data.startTime) {
      throw new BadRequestException('End time must be later than start time.');
    }

    const date = new Date(`${data.date.slice(0, 10)}T00:00:00.000Z`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (date < today) {
      throw new BadRequestException('Booking date cannot be in the past.');
    }

    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const space = await transaction.space.findUnique({
            where: { id: data.spaceId },
            select: { id: true, isActive: true },
          });
          if (!space || !space.isActive) {
            throw new NotFoundException(`Space ${data.spaceId} not found`);
          }

          const conflict = await transaction.booking.findFirst({
            where: {
              spaceId: data.spaceId,
              date,
              status: { not: BookingStatus.CANCELLED },
              startTime: { lt: data.endTime },
              endTime: { gt: data.startTime },
            },
            select: { id: true },
          });
          if (conflict) {
            throw new ConflictException(
              'The selected space is already booked for that time.',
            );
          }

          return transaction.booking.create({
            data: {
              userId,
              spaceId: data.spaceId,
              date,
              startTime: data.startTime,
              endTime: data.endTime,
            },
            include: bookingInclude,
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2034'
      ) {
        throw new ConflictException(
          'The selected space is already booked for that time.',
        );
      }
      throw error;
    }
  }
}
