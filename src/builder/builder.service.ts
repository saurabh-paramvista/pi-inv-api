import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBuilderDto } from './dto/create-builder.dto';
import { UpdateBuilderDto } from './dto/update-builder.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { generateSlug } from 'src/common/helper/helper.function';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class BuilderService {

  constructor(private prisma: PrismaService) { }

  async create(createBuilderDto: CreateBuilderDto) {

    const slug = generateSlug(createBuilderDto.name)

    const existing = await this.prisma.builder.findUnique({ where: { slug: slug, is_deleted: false } })
    if (existing) {
      return `builder with ${createBuilderDto.name} already created`
    }

    const builder = await this.prisma.builder.create({
      data: { ...createBuilderDto, slug }
    })

    return {
      message: 'builder created Succesfully',
      data: builder
    };
  }

  async findAll(filterDto: PaginationDto) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      order = 'desc',
    } = filterDto;

    const skip = (page - 1) * limit;

    const [builder, total] = await this.prisma.$transaction([
      this.prisma.builder.findMany({
        skip,
        take: limit,
        where: {
          is_deleted: false,
        },
        orderBy: {
          [sortBy]: order.toLowerCase() as 'asc' | 'desc',
        },
      }),
      this.prisma.builder.count({
        where: {
          is_deleted: false,
        },
      }),
    ]);

    return {
      status: true,
      message: total > 0
        ? 'builder retrieved successfully'
        : 'No builder found',
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      sort: {
        sortBy,
        order: order.toUpperCase(),
      },
      data: builder,
    };
  }

  async findOne(id: number) {
    const builder = await this.prisma.builder.findUnique({
      where: { id, is_deleted: false },
    });
    if (!builder) {
      return { message: `builder with id ${id} not found or already deleted` };
    }
    return { message: `builder with id ${id} retrieved successfully`, data: builder };
  }

  async update(id: number, updateBuilderDto: UpdateBuilderDto) {
    const existingBuilder = await this.prisma.builder.findFirst({
      where: {
        id,
        is_deleted: false,
      },
    });

    if (!existingBuilder) {
      throw new NotFoundException(
        `Builder with ID ${id} not found or already deleted`,
      );
    }

    // Prepare update data
    const updateData: Prisma.BuilderUpdateInput = {
      ...updateBuilderDto,
    };

    if (updateBuilderDto.name) {
      updateData.slug = generateSlug(updateBuilderDto.name);
    }

    const builder = await this.prisma.builder.update({
      where: { id },
      data: updateData,
    });

    return {
      status: true,
      message: `Builder with ID ${id} updated successfully`,
      data: builder,
    };
  }

  async remove(id: number) {
    const existing = await this.prisma.builder.findUnique({
      where: { id, is_deleted: false },
    });
    if (!existing) {
      return { message: `builder with id ${id} not found or alrady deleted` };
    }
    const builder = await this.prisma.builder.update({
      where: { id },
      data: { is_deleted: true },
    });
    return { message: `builder with id ${id} deleted successfully`, data: builder };
  }
}
