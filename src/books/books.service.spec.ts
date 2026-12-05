import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { BooksService } from './books.service.js';

describe('BooksService', () => {
  const prisma = {
    book: {
      findMany: vi.fn(),
    },
  };
  let service: BooksService;

  beforeEach(async () => {
    prisma.book.findMany.mockReset().mockResolvedValue([]);
    const module = await Test.createTestingModule({
      providers: [BooksService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get(BooksService);
  });

  it('filters by genre and title or author and applies page offsets', async () => {
    await service.findAll({
      genreId: 4,
      search: 'Tolkien',
      page: 3,
      limit: 5,
    });

    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: {
        genreId: 4,
        OR: [
          { title: { contains: 'Tolkien', mode: 'insensitive' } },
          { author: { contains: 'Tolkien', mode: 'insensitive' } },
        ],
      },
      include: { genre: true },
      orderBy: { title: 'asc' },
      skip: 10,
      take: 5,
    });
  });

  it('uses the first page and default page size when pagination is omitted', async () => {
    await service.findAll({});

    expect(prisma.book.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0, take: 10 }),
    );
  });
});
