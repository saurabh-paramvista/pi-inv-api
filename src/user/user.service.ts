import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

@Injectable()
export class UserService {

constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({
    where: { email: createUserDto.email, is_deleted: false },
  });
  if (existing) throw new ConflictException('Email already in use');

  const password = await bcrypt.hash(createUserDto.password, 10);

  const user= await this.prisma.user.create({
    data: {
      first_name: createUserDto.first_name,
      last_name: createUserDto.last_name,
      email: createUserDto.email,
      phone: createUserDto.phone,
      password,
      role: createUserDto.role ?? Role.USER,
    },
  });

  return {
    message: 'User created successfully',
    data: user
  }}

  // GET ALL
 async findAll() {
  const users = await this.prisma.user.findMany({
    where: { is_deleted: false },
  });
  return { message: 'Users found successfully', data: users };
}

  // GET ONE
  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id ,is_deleted: false},
    });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

      return { 
      message: `User with id ${id} found successfully`,
      data: user,
    };
  }

async update(id: number, dto: UpdateUserDto) {
  console.log('updateData =', dto);

  await this.findOne(id);

  const updatedUser = await this.prisma.user.update({
    where: { id ,is_deleted: false},
    data: dto,
  });

  return {
    message: `User with id ${id} updated successfully`,
    data: updatedUser,
  };
}

  async remove(id: number) {
    await this.findOne(id);

    const user = await this.prisma.user.update({
      where: { id },
      data: { is_deleted: true },
    });
    return {
      message: `User with id ${id} deleted successfully`,
      data: user,
    };
  }
}
