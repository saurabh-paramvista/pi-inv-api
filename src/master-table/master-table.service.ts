import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateCityDto, CreateLocationDto, FilterCitiesDto, FilterLocationsDto, UpdateCityDto, UpdateLocationDto } from './dto/master-table.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ImageUpload } from '@prisma/client/edge';
import { generateSlug } from 'src/common/helper/helper.function';

@Injectable()
export class MasterTableService {

  constructor(private prisma:PrismaService) {}
  
 async createCity(
  createCityDto: CreateCityDto,
  imageFile?: Express.Multer.File,
): Promise<{ status: boolean; message: string; data?: any }> {
  const baseSlug = generateSlug(createCityDto.city_name);

  const existingCity = await this.prisma.city.findFirst({
    where: {
      slug: baseSlug,
      is_deleted: false,
    },
  });

  if (existingCity) {
    throw new ConflictException(
      `City '${createCityDto.city_name}' already exists.`,
    );
  }

  const result = await this.prisma.$transaction(async (tx) => {
    // Create city
    const city = await tx.city.create({
      data: {
        city_name: createCityDto.city_name,
        slug: baseSlug,
        status: createCityDto.status,
        geo_place_id: createCityDto.geo_place_id,
        longitude: createCityDto.longitude,
        latitude: createCityDto.latitude,
        is_popular: createCityDto.is_popular ?? false,
      },
    });

  let image: ImageUpload | null = null;

    if (imageFile) {
      const imagePath = `uploads/cities/${city.id}/${imageFile.originalname}`;

      image = await tx.imageUpload.create({
        data: {
          resource_type: 'CITY',
          resource_id:  Number(city.id),
          original_path: imagePath,
          variants: {},
          metadata: {
            fileName: imageFile.originalname,
            mimeType: imageFile.mimetype,
            size: imageFile.size,
          },
        },
      });
    }

    return {
      city,
      image,
    };
  });

  return {
    status: true,
    message: 'City created successfully',
    data: {
      ...result.city,
      image: result.image,
    },
  };
}

async getCities(filterDto: FilterCitiesDto): Promise<any> {
  const {
    page = 1, 
    limit = 10,
    sortBy = 'created_at',
    order = 'DESC',
    status,
    is_popular,
    city_name,
  } = filterDto;

  try {
    const where: any = {
      is_deleted: false,
    };

    if (status) {
      where.status = status;
    }

    if (typeof is_popular === 'boolean') {
      where.is_popular = is_popular;
    }

    if (city_name) {
      where.city_name = {
        contains: city_name,
        mode: 'insensitive',
      };
    }

    const [cities, total] = await this.prisma.$transaction([
      this.prisma.city.findMany({
        where,
        orderBy: {
          [sortBy]: order.toLowerCase() === 'desc' ? 'desc' : 'asc',
        },
        ...(limit && {
          skip: (page - 1) * limit,
          take: limit,
        }),
      }),

      this.prisma.city.count({
        where,
      }),
    ]);

    // Get all city ids
    const cityIds = cities.map((city) => city.id);

    // Fetch images
    const images = await this.prisma.imageUpload.findMany({
      where: {
        resource_type: 'CITY',
        resource_id: {
          in: cityIds.map(Number),
        },
      },
    });

    // Group images by city id
   const imageMap = images.reduce(
  (acc, image) => {
    const key = image.resource_id.toString();

    acc[key] ??= [];
    acc[key].push(image);

    return acc;
  },
  {} as Record<string, typeof images>,
);

const data = cities.map((city) => ({
  ...city,
  images: imageMap[city.id.toString()] || [],
}));
    return {
      status: true,
      message: total ? 'Cities successfully retrieved' : 'No cities found',
      total,
      page: limit ? page : null,
      limit: limit ?? null,
      sort: {
        sortBy,
        order: order.toUpperCase(),
      },
      data,
    };
  } catch (error) {
    throw new InternalServerErrorException(
      `Failed to retrieve cities: ${error.message}`,
    );
  }
}

  async findCity(identifier: string) {
  const isId = !isNaN(Number(identifier));

  const city = await this.prisma.city.findFirst({
    where: {
      is_deleted: false,
      ...(isId
        ? { id: BigInt(identifier) }
        : { slug: identifier }),
    },
  });

  if (!city) {
    throw new NotFoundException('City not found');
  }

  return {
    status: true,
    message: 'City successfully retrieved',
    data: {
      ...city,
      images: await this.getCityImages(city.id),
    },
  };
}

async updateCity(
  id: number,
  updateCityDto: UpdateCityDto,
  imageFile?: Express.Multer.File,
): Promise<any> {
  const result = await this.prisma.$transaction(async (tx) => {
    const city = await tx.city.findFirst({
      where: {
        id,
        is_deleted: false,
      },
    });

    if (!city) {
      throw new NotFoundException('City not found');
    }

    const oldSlug = city.slug;

    // Update slug if city name changed
    if (
      updateCityDto.city_name &&
      updateCityDto.city_name.toLowerCase() !== city.city_name.toLowerCase()
    ) {
      const newSlug = generateSlug(updateCityDto.city_name);

      const slugExists = await tx.city.findFirst({
        where: {
          slug: newSlug,
          is_deleted: false,
          NOT: {
            id,
          },
        },
      });

      if (slugExists) {
        throw new ConflictException('City name already exists.');
      }

      updateCityDto.slug = newSlug;
    }

    // Update city
    const updatedCity = await tx.city.update({
      where: { id },
      data: {
        ...updateCityDto,
      },
    });

    // Find existing image
    let image = await tx.imageUpload.findFirst({
      where: {
        resource_type: 'CITY',
        resource_id: Number(id),
      },
    });

    // Upload new image if provided
    if (imageFile) {
      const imagePath = `uploads/cities/${id}/${imageFile.originalname}`;

      if (image) {
        image = await tx.imageUpload.update({
          where: {
            id: image.id,
          },
          data: {
            original_path: imagePath,
            metadata: {
              fileName: imageFile.originalname,
              mimeType: imageFile.mimetype,
              size: imageFile.size,
            },
          },
        });
      } else {
        image = await tx.imageUpload.create({
          data: {
            resource_type: 'CITY',
            resource_id: Number(id),
            original_path: imagePath,
            variants: {},
            metadata: {
              fileName: imageFile.originalname,
              mimeType: imageFile.mimetype,
              size: imageFile.size,
            },
          },
        });
      }
    }

    return {
      city: updatedCity,
      image, // existing image, updated image, or newly created image
      oldSlug,
    };
  });

  return {
    status: true,
    message: 'City updated successfully',
    data: {
      ...result.city,
      image: result.image,
    },
  };
}

   async deleteCity(id: number): Promise<{ status: boolean; message: string }> {
    const city = await this.prisma.city.findFirst({ where: { id, is_deleted: false } });
    if (!city) throw new NotFoundException(`City with ID ${id} not found`);

    city.is_deleted = true;
    await this.prisma.city.update({ where: { id }, data: city });

    return { status: true, message: `City with ID ${id} deleted successfully` };
  }

  async createLocation(
  createLocationDto: CreateLocationDto,
): Promise<{ status: boolean; message: string; data?: any }> {
  const { location_name, status, city_id } = createLocationDto;

  const location = await this.prisma.$transaction(async (tx) => {
    // Check city exists
    const city = await tx.city.findFirst({
      where: {
        id: city_id,
        is_deleted: false,
      },
    });

    if (!city) {
      throw new BadRequestException(
        'City not found or has been deleted.',
      );
    }

    // Generate slug
    const baseSlug = generateSlug(
      `${city.city_name}-${location_name}`,
    );

    // Check duplicate location in same city
    const existingLocation = await tx.location.findFirst({
      where: {
        slug: baseSlug,
        city_id,
        is_deleted: false,
      },
    });

    if (existingLocation) {
      throw new ConflictException(
        `A location with the name '${location_name}' already exists in city '${city.city_name}'.`,
      );
    }

    // Create location
    const newLocation = await tx.location.create({
      data: {
        location_name,
        slug: baseSlug,
        status,
        is_deleted: false,
        city: {
          connect: {
            id: city_id,
          },
        },
      },
      include: {
        city: true,
      },
    });

    return newLocation;
  });

  return {
    status: true,
    message: 'Location created successfully',
    data: location,
  };
}


 async updateLocation(
  id: number,
  updateLocationDto: UpdateLocationDto,
): Promise<{ status: boolean; message: string; data?: any }> {
  try {
    const updatedLocation = await this.prisma.$transaction(async (tx) => {
      const { location_name, status, city_id } = updateLocationDto;

      // Find location
      const location = await tx.location.findFirst({
        where: {
          id,
          is_deleted: false,
        },
        include: {
          city: true,
        },
      });

      if (!location) {
        throw new NotFoundException(
          'Location not found or has been deleted.',
        );
      }

      const oldCityId = location.city_id;
      let targetCityId = location.city_id;
      let targetCityName = location.city.city_name;

      // Update city if provided
      if (city_id !== undefined && city_id !== Number(location.city_id)) {
        const city = await tx.city.findFirst({
          where: {
            id: city_id,
            is_deleted: false,
          },
        });

        if (!city) {
          throw new BadRequestException(
            'City not found or has been deleted.',
          );
        }

        targetCityId = city.id;
        targetCityName = city.city_name;
      }

      const updateData: any = {};

      // Update location name
      if (
        location_name &&
        location_name.toLowerCase() !== location.location_name.toLowerCase()
      ) {
        const slug = generateSlug(location_name);

        const existingLocation = await tx.location.findFirst({
          where: {
            slug,
            city_id: targetCityId,
            is_deleted: false,
            NOT: {
              id,
            },
          },
        });

        if (existingLocation) {
          throw new ConflictException(
            `A location with the name '${location_name}' already exists in city '${targetCityName}'.`,
          );
        }

        updateData.location_name = location_name;
        updateData.slug = slug;
      }

      if (status !== undefined) {
        updateData.status = status;
      }

      if (city_id !== undefined) {
        updateData.city_id = city_id;
      }

      const result = await tx.location.update({
        where: {
          id,
        },
        data: updateData,
        include: {
          city: true,
        },
      });

      return {
        location: result,
        oldCityId,
      };
    });

    

    // Clear cache for new city if changed
   

    return {
      status: true,
      message: 'Location updated successfully',
      data: updatedLocation.location,
    };
  } catch (error) {
    console.error('Error updating location:', error);

    // Prisma unique constraint error
    if (error.code === 'P2002') {
      return {
        status: false,
        message: 'A location with the same name already exists in this city.',
      };
    }

    if (
      error instanceof NotFoundException ||
      error instanceof BadRequestException ||
      error instanceof ConflictException
    ) {
      throw error;
    }

    throw new InternalServerErrorException(
      'Failed to update Location',
    );
  }
}

async getAllLocations(filterDto: FilterLocationsDto): Promise<any> {
  const {
    page = 1,
    limit,
    sortBy = 'created_at',
    order = 'DESC',
    city_id,
    status,
    location_name,
  } = filterDto;

  try {
    const where: any = {
      is_deleted: false,
    };

    if (city_id) {
      where.city_id = city_id;
    }

    if (status) {
      where.status = status;
    }

    if (location_name) {
      where.location_name = {
        contains: location_name,
        mode: 'insensitive',
      };
    }

    const [locations, total] = await this.prisma.$transaction([
      this.prisma.location.findMany({
        where,
        include: {
          city: true,
        },
        orderBy: {
          [sortBy]: order.toLowerCase() === 'desc' ? 'desc' : 'asc',
        },
        ...(limit && {
          skip: (page - 1) * limit,
          take: limit,
        }),
      }),

      this.prisma.location.count({
        where,
      }),
    ]);

    return {
      status: true,
      message: total
        ? 'Locations successfully retrieved'
        : 'No locations found',
      total,
      page: limit ? page : null,
      limit: limit ?? null,
      sort: {
        sortBy,
        order: order.toUpperCase(),
      },
      data: locations,
    };
  } catch (error) {
    throw new InternalServerErrorException(
      `Failed to retrieve locations: ${error.message}`,
    );
  }
}

async findLocation(
  identifier: number | string,
): Promise<{ status: boolean; message: string; data?: any }> {

  const isId =
    typeof identifier === 'number' ||
    !isNaN(Number(identifier));

  const location = await this.prisma.location.findFirst({
    where: {
      is_deleted: false,
      ...(isId
        ? { id: Number(identifier) } 
        : { slug: identifier as string }),
    },
    include: {
      city: true,
    },
  });

  if (!location) {
    throw new NotFoundException('Location not found.');
  }

  return {
    status: true,
    message: 'Location successfully retrieved',
    data: location,
  };
}

async deleteLocation(
  id: number,
): Promise<{ status: boolean; message: string }> {
  // Find location with city relation
  const location = await this.prisma.location.findFirst({
    where: {
      id,
      is_deleted: false,
    },
    include: {
      city: true,
    },
  });

  if (!location) {
    throw new NotFoundException(
      `Location with ID ${id} not found or already deleted`,
    );
  }

  // Soft delete
  await this.prisma.location.update({
    where: {
      id,
    },
    data: {
      is_deleted: true,
      updated_at: new Date(),
    },
  });

  return {
    status: true,
    message: 'Location deleted successfully',
  };
}
    

private async getCityImages(cityId: bigint) {
  return this.prisma.imageUpload.findMany({
    where: {
      resource_type: 'CITY',
      resource_id: Number(cityId),
    },
  });
}
}
