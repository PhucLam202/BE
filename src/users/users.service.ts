import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../config/database.service';
import { CreateUserDto, UpdateUserDto } from './dto';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.databaseService.user.findFirst({
      where: {
        OR: [
          { email: createUserDto.email },
          { username: createUserDto.username },
        ],
      },
    });

    if (existingUser) {
      if (existingUser.email === createUserDto.email) {
        throw new ConflictException('Email already exists');
      }
      if (existingUser.username === createUserDto.username) {
        throw new ConflictException('Username already exists');
      }
    }

    return this.databaseService.user.create({
      data: createUserDto,
      select: this.getUserSelectFields(),
    });
  }

  async findAll(): Promise<User[]> {
    return this.databaseService.user.findMany({
      where: { isActive: true },
      select: this.getUserSelectFields(),
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.databaseService.user.findUnique({
      where: { id },
      select: this.getUserSelectFields(),
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.databaseService.user.findUnique({
      where: { email },
      select: this.getUserSelectFields(),
    });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.databaseService.user.findUnique({
      where: { username },
      select: this.getUserSelectFields(),
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const existingUser = await this.databaseService.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    if (updateUserDto.email || updateUserDto.username) {
      const conflictUser = await this.databaseService.user.findFirst({
        where: {
          AND: [
            { id: { not: id } },
            {
              OR: [
                updateUserDto.email ? { email: updateUserDto.email } : {},
                updateUserDto.username
                  ? { username: updateUserDto.username }
                  : {},
              ].filter(Boolean),
            },
          ],
        },
      });

      if (conflictUser) {
        if (conflictUser.email === updateUserDto.email) {
          throw new ConflictException('Email already exists');
        }
        if (conflictUser.username === updateUserDto.username) {
          throw new ConflictException('Username already exists');
        }
      }
    }

    return this.databaseService.user.update({
      where: { id },
      data: updateUserDto,
      select: this.getUserSelectFields(),
    });
  }

  async remove(id: string): Promise<User> {
    const existingUser = await this.databaseService.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return this.databaseService.user.update({
      where: { id },
      data: { isActive: false },
      select: this.getUserSelectFields(),
    });
  }

  private getUserSelectFields() {
    return {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      avatar: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    };
  }
}
