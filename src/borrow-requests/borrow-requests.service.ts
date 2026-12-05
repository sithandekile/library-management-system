import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 1;
const borrowRequestInclude = {
  book: { include: { genre: true } },
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  createFromReadingList(userId: number, data: CreateBorrowRequestDto) {
    return this.prisma.$transaction(async (transaction) => {
      const books = await transaction.book.findMany({
        where: { id: { in: data.bookIds } },
        select: { id: true },
      });
      const foundBookIds = new Set(books.map((book) => book.id));
      const missingBookIds = data.bookIds.filter((id) => !foundBookIds.has(id));

      if (missingBookIds.length > 0) {
        throw new NotFoundException(
          `Books not found: ${missingBookIds.join(', ')}`,
        );
      }

      return Promise.all(
        data.bookIds.map((bookId) =>
          transaction.borrowRequest.create({
            data: { userId, bookId },
            include: borrowRequestInclude,
          }),
        ),
      );
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        ...borrowRequestInclude,
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(id: number, data: UpdateBorrowRequestDto) {
    const borrowRequest = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!borrowRequest) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }

    if (data.status === BorrowStatus.APPROVED) {
      const dueDate = new Date();
      dueDate.setUTCDate(dueDate.getUTCDate() + LOAN_PERIOD_DAYS);
      return this.prisma.borrowRequest.update({
        where: { id },
        data: {
          status: data.status,
          dueDate,
          returnDate: null,
          fineAmount: 0,
        },
        include: borrowRequestInclude,
      });
    }

    if (data.status === BorrowStatus.RETURNED) {
      if (!borrowRequest.dueDate) {
        throw new BadRequestException(
          'A borrow request must be approved before it can be returned.',
        );
      }

      const returnDate = data.returnDate ? new Date(data.returnDate) : new Date();
      return this.prisma.borrowRequest.update({
        where: { id },
        data: {
          status: data.status,
          returnDate,
          fineAmount: calculateFine(
            borrowRequest.dueDate,
            returnDate,
            FINE_RATE_PER_DAY,
          ),
        },
        include: borrowRequestInclude,
      });
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: data.status,
        dueDate: null,
        returnDate: null,
        fineAmount: 0,
      },
      include: borrowRequestInclude,
    });
  }
}
