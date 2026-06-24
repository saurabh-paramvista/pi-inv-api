import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { AmenityCategoryFilterDto, CreateAmenityCategoryDto, UpdateAmenityCategoryDto } from "./dto/amenity-category.dto";
import { AmenitySectionType } from "@prisma/client";

@Injectable()
export class AmenityCategoryService {

    constructor(private prisma: PrismaService) { }

    async create(dto: CreateAmenityCategoryDto) {
        const existingCategory = await this.prisma.amenityCategory.findFirst({
            where: {
                name: dto.name,
                is_deleted: false,
            },
        });

        if (existingCategory) {
            throw new ConflictException(
                `Amenity category '${dto.name}' already exists.`,
            );
        }

        const amenityCategory = await this.prisma.amenityCategory.create({
            data: {
                ...dto,
            },
        });

        return {
            status: true,
            message: 'Amenity category created successfully.',
            data: amenityCategory,
        };
    }

    async findAll(filter: AmenityCategoryFilterDto) {
        const {
            page = 1,
            limit,
            sortBy = 'created_at',
            order = 'DESC',
            section_type,
            name,
        } = filter;

        const where: any = {
            is_deleted: false,
        };

        if (section_type) {
            where.section_type = section_type;
        }

        if (name) {
            where.name = {
                contains: name,
                mode: 'insensitive',
            };
        }

        const [categories, total] = await Promise.all([
            this.prisma.amenityCategory.findMany({
                where,
                include: {
                    amenities: {
                        where: {
                            is_deleted: false,
                        },
                        include: {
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
            this.prisma.amenityCategory.count({
                where,
            }),
        ]);

        const data = categories.map((category) => ({
            ...category,
            amenities: category.amenities.map((amenity) => ({
                ...amenity,
                feature_values:
                    amenity.features
                        ?.map((feature) => feature.name)
                        .join('|') || '',
            })),
        }));

        return {
            status: true,
            message: total
                ? 'Amenity categories fetched successfully'
                : 'No amenity categories found',
            total,
            page: limit ? page : null,
            limit: limit ?? null,
            sort: {
                sortBy,
                order,
            },
            filters: {
                section_type,
                name,
            },
            data,
        };
    }

    async update(id: number, dto: UpdateAmenityCategoryDto) {
        const category = await this.prisma.amenityCategory.findFirst({
            where: {
                id,
                is_deleted: false,
            },
        });

        if (!category) {
            throw new NotFoundException('Amenity category not found');
        }

        const updatedCategory = await this.prisma.amenityCategory.update({
            where: {
                id,
            },
            data: {
                ...dto,
            },
        });

        return {
            status: true,
            message: 'Amenity category updated successfully',
            data: updatedCategory,
        };
    }

    async findOne(id: number) {
        const category = await this.prisma.amenityCategory.findFirst({
            where: {
                id,
                is_deleted: false,
            },
            include: {
                amenities: {
                    where: {
                        is_deleted: false,
                    },
                    include: {
                        features: {
                            where: {
                                is_deleted: false,
                            },
                        },
                    },
                },
            },
        });

        if (!category) {
            throw new NotFoundException('Amenity category not found');
        }

        const data = {
            ...category,
            amenities: category.amenities.map((amenity) => ({
                ...amenity,
                feature_values:
                    amenity.features
                        ?.map((feature) => feature.name)
                        .join('|') || '',
            })),
        };

        return {
            status: true,
            message: 'Amenity category fetched successfully',
            data,
        };
    }

    async remove(id: number) {
        const category = await this.prisma.amenityCategory.findFirst({
            where: {
                id,
                is_deleted: false,
            },
        });

        if (!category) {
            throw new NotFoundException('Amenity category not found');
        }

        const deletedCategory = await this.prisma.amenityCategory.update({
            where: { id },
            data: {
                is_deleted: true,
            },
        });

        return {
            status: true,
            message: 'Amenity category deleted successfully',
            data: deletedCategory,
        };
    }
}