import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  const transaction = {
    space: { findUnique: vi.fn() },
    booking: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
  };
  const prisma = {
    $transaction: vi.fn(),
  };
  let service: BookingsService;

  beforeEach(async () => {
    transaction.space.findUnique.mockReset().mockResolvedValue({
      id: 2,
      isActive: true,
    });
    transaction.booking.findFirst.mockReset().mockResolvedValue({ id: 9 });
    transaction.booking.create.mockReset();
    prisma.$transaction.mockReset().mockImplementation((callback) =>
      callback(transaction),
    );

    const module = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = module.get(BookingsService);
  });

  it('rejects overlapping reservations before creating a booking', async () => {
    await expect(
      service.create(7, {
        spaceId: 2,
        date: '2099-06-10',
        startTime: '10:00',
        endTime: '11:00',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(transaction.booking.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          spaceId: 2,
          startTime: { lt: '11:00' },
          endTime: { gt: '10:00' },
        }),
      }),
    );
    expect(transaction.booking.create).not.toHaveBeenCalled();
  });
});
