import { Test } from '@nestjs/testing';
import { compare } from 'bcryptjs';
import { Role } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  const prisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };
  const jwtService = {
    signAsync: vi.fn(),
  };
  let service: AuthService;

  beforeEach(async () => {
    prisma.user.findUnique.mockReset().mockResolvedValue(null);
    prisma.user.create.mockReset().mockResolvedValue({
      id: 7,
      email: 'patron@example.com',
      name: 'Test Patron',
      role: Role.PATRON,
    });
    jwtService.signAsync.mockReset().mockResolvedValue('signed-token');
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();
    service = module.get(AuthService);
  }, 30000);

  it('hashes registration passwords and issues a token for a patron', async () => {
    const response = await service.register({
      email: 'patron@example.com',
      name: 'Test Patron',
      password: 'correct horse battery',
    });

    const createArgs = prisma.user.create.mock.calls[0][0];
    expect(await compare('correct horse battery', createArgs.data.passwordHash)).toBe(
      true,
    );
    expect(createArgs.data.role).toBe(Role.PATRON);
    expect(response).toEqual({
      access_token: 'signed-token',
      user: {
        id: 7,
        email: 'patron@example.com',
        name: 'Test Patron',
        role: Role.PATRON,
      },
    });
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: 7,
      email: 'patron@example.com',
    });
  }, 30000);
});
