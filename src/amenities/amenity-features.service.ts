import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';


import { CreateAmenityFeatureDto, FilterAmenityFeatureDto, UpdateAmenityFeatureDto } from './dto/amenity-feature.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma } from '@prisma/client';


@Injectable()
export class AmenityFeaturesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateAmenityFeatureDto) {
    const amenity = await this.prisma.amenity.findFirst({
      where: {
        id: dto.amenity_id,
        is_deleted: false,
      },
    });

    if (!amenity) {
      throw new NotFoundException('Amenity not found');
    }

    const feature = await this.prisma.amenityFeature.create({
      data: {
        name: dto.name.trim(),
        amenity_id: dto.amenity_id,
      },
      include: {
        amenity: true,
      },
    });

    return {
      status: true,
      message: 'Amenity feature created successfully',
      data: feature,
    };
  }

  async findAll(query: FilterAmenityFeatureDto) {
    const {
      page = 1,
      limit,
      sortBy = 'id',
      order = 'DESC',
      amenity_id,
    } = query;

    const where: any = {
      is_deleted: false,
    };

    if (amenity_id) {
      where.amenity_id = amenity_id;
    }
    const [features, total] = await Promise.all([
      this.prisma.amenityFeature.findMany({
        where,
        include: {
          amenity: {
            include: {
              category: true,
              features: {
                where: {
                  is_deleted: false,
                },
              },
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

      this.prisma.amenityFeature.count({
        where,
      }),
    ]);

    const data = features.map((feature) => ({
      ...feature,
      amenity: {
        ...feature.amenity,
        feature_values:
          feature.amenity?.features
            ?.map((f) => f.name)
            .join('|') || '',
      },
    }));

    return {
      status: true,
      message: data.length
        ? 'Amenity features retrieved successfully'
        : 'No features found',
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
    const feature = await this.prisma.amenityFeature.findFirst({
      where: {
        id,
        is_deleted: false,
      },
      include: {
        amenity: {
          include: {
            category: true,
            features: {
              where: {
                is_deleted: false,
              },
            },
          },
        },
      },
    });

    if (!feature) {
      throw new NotFoundException('Amenity feature not found');
    }

    return {
      status: true,
      message: 'Amenity feature fetched successfully',
      data: {
        ...feature,
        amenity: {
          ...feature.amenity,
          feature_values: feature.amenity.features
            .map((f) => f.name)
            .join('|'),
        },
      },
    };
  }

  async update(id: number, dto: UpdateAmenityFeatureDto) {
    const feature = await this.prisma.amenityFeature.findFirst({
      where: {
        id,
        is_deleted: false,
      },
    });

    if (!feature) {
      throw new NotFoundException('Amenity feature not found');
    }

    if (
      dto.amenity_id &&
      dto.amenity_id !== feature.amenity_id
    ) {
      throw new BadRequestException(
        'Cannot change amenity of an existing feature',
      );
    }
    const data: Prisma.AmenityFeatureUpdateInput = {};

    if (dto.name !== undefined) {
      data.name = dto.name?.trim();
    }

    const updatedFeature = await this.prisma.amenityFeature.update({
      where: { id },
      data,
    });

    return {
      status: true,
      message: 'Amenity feature updated successfully',
      data: updatedFeature,
    };
  }

  async remove(id: number) {
    const feature = await this.prisma.amenityFeature.findFirst({
      where: {
        id,
        is_deleted: false,
      },
    });

    if (!feature) {
      throw new NotFoundException('Amenity feature not found');
    }

    await this.prisma.amenityFeature.update({
      where: {
        id,
      },
      data: {
        is_deleted: true,
      },
    });

    return {
      status: true,
      message: 'Amenity feature deleted successfully',
    };
  }

}
