import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CustomerService {

  constructor(private prisma: PrismaService) {}

async create(createCustomerDto: CreateCustomerDto) {
  
  const existing = await this.prisma.customers.findUnique({
    where: {
      email: createCustomerDto.email,
    },
  });

  if (existing && !existing.is_deleted) {
    throw new ConflictException('Email already in use');
  }

  const customer = await this.prisma.customers.create({
    data: createCustomerDto,
  });

  return {
    message: 'Customer created successfully',
    data: customer,
  };

}

  // GET ALL
 async findAll() {
  const users = await this.prisma.customers.findMany({
    where: { is_deleted: false },
  });
  return { message: 'Customers found successfully', data: users };
}

  // GET ONE
  async findOne(id: number) {
    const user = await this.prisma.customers.findUnique({
      where: { id ,is_deleted: false},
    });

    if (!user) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }

      return { 
      message: `Customer with id ${id} found successfully`,
      data: user,
    };
  }

async update(id: number, dto: UpdateCustomerDto) {
  console.log('updateData =', dto);

  await this.findOne(id);

  const updatedUser = await this.prisma.customers.update({
    where: { id ,is_deleted: false},
    data: dto,
  });

  return {
    message: `Customer with id ${id} updated successfully`,
    data: updatedUser,
  };
}

  async remove(id: number) {
    await this.findOne(id);

    const user = await this.prisma.customers.update({
      where: { id },
      data: { is_deleted: true },
    });
    return {
      message: `Customer with id ${id} deleted successfully`,
      data: user,
    };
  }
}
