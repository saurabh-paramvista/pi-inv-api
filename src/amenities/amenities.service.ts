import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAmenityDto, FilterAmenitiesDto, UpdateAmenityDto } from './dto/amenity.dto';
import { PrismaService } from 'src/prisma/prisma.service';


@Injectable()
export class AmenitiesService {
  constructor(private prisma: PrismaService) { }

  async create(createAmenityDto: CreateAmenityDto) {
    const category = await this.prisma.amenityCategory.findFirst({ where: { id: createAmenityDto.category_id, is_deleted: false } })
    if (!category) throw new NotFoundException('Amenity category not found');

    const amenity = await this.prisma.amenity.create({ data: createAmenityDto })

    return {
      status: true,
      message: 'Amenity Created Successfully.',
      data: amenity
    };
  }

  async findAll(query: FilterAmenitiesDto) {
    const {
      page = 1,
      limit,
      sortBy = 'created_at',
      order = 'desc',
      category_id,
      name,
    } = query;

    const where: any = {
      is_deleted: false,
    };

    if (category_id) {
      where.category_id = category_id;
    }

    if (name) {
      where.name = {
        contains: name,
        mode: 'insensitive',
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.amenity.findMany({
        where,
        include: {
          category: true,
          features: {
            where: {
              is_deleted: false,
            },
          },
        },
        orderBy: {
          [sortBy]: order.toLowerCase() === 'desc' ? 'desc' : 'asc',
        },
        ...(limit && {
          skip: (page - 1) * limit,
          take: limit,
        }),
      }),
      this.prisma.amenity.count({
        where,
      }),
    ]);

    const data = items.map((item) => ({
      ...item,
      feature_values:
        item.features
          ?.map((feature) => feature.name)
          .join('|') || '',
    }));

    return {
      status: true,
      message: items.length
        ? 'Amenities retrieved successfully'
        : 'No amenities found',
      total,
      page: limit ? page : null,
      limit: limit ?? null,
      sort: {
        sortBy,
        order,
      },
      data,
    };
  }

  async findOne(id: number) {
    const amenity = await this.prisma.amenity.findFirst({
      where: {
        id,
        is_deleted: false,
      },
      include: {
        category: true,
        features: {
          where: {
            is_deleted: false,
          },
        },
      },
    });

    if (!amenity) {
      throw new NotFoundException('Amenity not found');
    }

    const feature_values =
      amenity.features
        ?.map((feature) => feature.name)
        .join('|') || '';

    return {
      status: true,
      message: 'Amenity fetched successfully',
      data: {
        ...amenity,
        feature_values,
      },
    };
  }

  async update(id: number, dto: UpdateAmenityDto) {
    const amenity = await this.prisma.amenity.findFirst({
      where: {
        id,
        is_deleted: false,
      },
    });

    if (!amenity) {
      throw new NotFoundException('Amenity not found');
    }

    if (dto.category_id) {
      const category = await this.prisma.amenityCategory.findFirst({
        where: {
          id: dto.category_id,
          is_deleted: false,
        },
      });

      if (!category) {
        throw new NotFoundException('Amenity category not found');
      }
    }

    const updatedAmenity = await this.prisma.amenity.update({
      where: {
        id,
      },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.icon_class !== undefined && {
          icon_class: dto.icon_class,
        }),
        ...(dto.category_id && {
          category_id: dto.category_id,
        }),
      },
      include: {
        category: true,
        features: {
          where: {
            is_deleted: false,
          },
        },
      },
    });

    return {
      status: true,
      message: 'Amenity updated successfully',
      data: updatedAmenity,
    };
  }

  async remove(id: number) {
    const existingAmenity = await this.prisma.amenity.findFirst({ where: { id, is_deleted: false } })
    if (!existingAmenity) throw new NotFoundException('Amenity Not Found Successfully or already deleted.')
    const amenity = await this.prisma.amenity.update({
      where: { id },
      data: {
        is_deleted: true,
      },
    })
    return {
      status:true,
      message:'amenity deleted successfully.',
      data:amenity
    };
  }
}
