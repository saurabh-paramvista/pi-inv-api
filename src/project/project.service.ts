import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { User } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { generateSlug } from 'src/common/helper/helper.function';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';

@Injectable()
export class ProjectService {

  constructor(private prisma: PrismaService) { }

  async create(user: User, createProjectDto: CreateProjectDto) {
    const [
      existingUser,
      projectCategory,
      builder,
      city,
      location,
    ] = await Promise.all([
      this.prisma.user.findFirst({
        where: {
          id: user.id,
          is_deleted: false,
        },
      }),
      this.prisma.projectCategory.findFirst({
        where: {
          id: createProjectDto.project_category_id,
          is_deleted: false,
        },
      }),
      this.prisma.builder.findFirst({
        where: {
          id: createProjectDto.builder_id,
          is_deleted: false,
        },
      }),
      this.prisma.city.findFirst({
        where: {
          id: createProjectDto.city_id,
          is_deleted: false,
        },
      }),
      this.prisma.location.findFirst({
        where: {
          id: createProjectDto.location_id,
          is_deleted: false,
        },
      }),
    ]);

    if (!existingUser) {
      throw new UnauthorizedException('User not found. Please login.');
    }

    if (!projectCategory) {
      throw new NotFoundException(
        'Project category not found or already deleted',
      );
    }

    if (!builder) {
      throw new NotFoundException(
        'Builder not found or already deleted',
      );
    }

    if (!city) {
      throw new NotFoundException('City not found');
    }

    if (!location) {
      throw new NotFoundException('Location not found');
    }

    const launchDate = createProjectDto.launch_date
      ? new Date(createProjectDto.launch_date)
      : undefined;

    const possessionDate = createProjectDto.possession_date
      ? new Date(createProjectDto.possession_date)
      : undefined;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (launchDate) {
      launchDate.setHours(0, 0, 0, 0);

      if (launchDate < today) {
        throw new BadRequestException(
          'Launch date cannot be in the past.',
        );
      }
    }

    if (possessionDate) {
      possessionDate.setHours(0, 0, 0, 0);

      if (possessionDate < today) {
        throw new BadRequestException(
          'Possession date cannot be in the past.',
        );
      }
    }

    if (launchDate && possessionDate && possessionDate < launchDate) {
      throw new BadRequestException(
        'Possession date cannot be earlier than launch date.',
      );
    }

    const slug = generateSlug(createProjectDto.name);

    const project = await this.prisma.project.create({
      data: {
        ...createProjectDto,
        launch_date: launchDate,
        possession_date: possessionDate,
        slug,
        city_id: Number(city.id),
        location_id: Number(location.id),
        builder_id: builder.id,
        project_category_id: projectCategory.id,
        created_by: Number(existingUser.id),
      },
    });

    return {
      status: true,
      message: 'Project created successfully',
      data: project,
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

    const [projects, total] = await this.prisma.$transaction([
      this.prisma.project.findMany({
        skip,
        take: limit,
        where: {
          is_deleted: false,
        },
        orderBy: {
          [sortBy]: order.toLowerCase() as 'asc' | 'desc',
        },
        include: {
          builder: true,
          projectCategory: true,
          city: true,
          location: true,
          project_amenity:true,
          unit: {
            where: {
              is_deleted: false,
            },
            orderBy: {
              created_at: 'desc',
            },
          },
          createdBy: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              email: true,
              role: true,
            },
          },
        },
      }),

      this.prisma.project.count({
        where: {
          is_deleted: false,
        },
      }),
    ]);

    return {
      status: true,
      message:
        total > 0
          ? 'Projects retrieved successfully'
          : 'No projects found',
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      sort: {
        sortBy,
        order: order.toUpperCase(),
      },

      data: projects,
    };
  }


  async findOne(id: number) {
    const project = await this.prisma.project.findFirst({
      where: {
        id,
        is_deleted: false,
      },
      include: {
        builder: true,
        projectCategory: true,
        city: true,
        location: true,
        project_amenity:true,
        unit: {
          where: {
            is_deleted: false,
          },
          orderBy: {
            created_at: 'desc',
          },
        },
        createdBy: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            role: true,
          },
        },

      },
    });

    if (!project) {
      throw new NotFoundException(
        `Project with ID ${id} not found or already deleted`,
      );
    }

    return {
      status: true,
      message: 'Project retrieved successfully',
      data: project,
    };
  }

  async update(id: number, updateProjectDto: UpdateProjectDto) {
    const existingProject = await this.prisma.project.findFirst({
      where: {
        id,
        is_deleted: false,
      },
    });

    if (!existingProject) {
      throw new NotFoundException(
        `Project with ID ${id} not found or already deleted`,
      );
    }

    if (updateProjectDto.builder_id) {
      const builder = await this.prisma.builder.findFirst({
        where: {
          id: updateProjectDto.builder_id,
          is_deleted: false,
        },
      });

      if (!builder) {
        throw new NotFoundException(
          `Builder with ID ${updateProjectDto.builder_id} not found or already deleted`,
        );
      }
    }

    if (updateProjectDto.project_category_id) {
      const projectCategory = await this.prisma.projectCategory.findFirst({
        where: {
          id: updateProjectDto.project_category_id,
          is_deleted: false,
        },
      });

      if (!projectCategory) {
        throw new NotFoundException(
          `Project category with ID ${updateProjectDto.project_category_id} not found or already deleted`,
        );
      }
    }

    if (updateProjectDto.city_id) {
      const city = await this.prisma.city.findFirst({
        where: {
          id: updateProjectDto.city_id,
          is_deleted: false,
        },
      });

      if (!city) {
        throw new NotFoundException(
          `City with ID ${updateProjectDto.city_id} not found`,
        );
      }
    }

    if (updateProjectDto.location_id) {
      const location = await this.prisma.location.findFirst({
        where: {
          id: updateProjectDto.location_id,
          is_deleted: false,
        },
      });

      if (!location) {
        throw new NotFoundException(
          `Location with ID ${updateProjectDto.location_id} not found`,
        );
      }
    }

    // Date validation
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const launchDate = updateProjectDto.launch_date
      ? new Date(updateProjectDto.launch_date)
      : existingProject.launch_date;

    const possessionDate = updateProjectDto.possession_date
      ? new Date(updateProjectDto.possession_date)
      : existingProject.possession_date;

    if (launchDate) {
      launchDate.setHours(0, 0, 0, 0);

      if (launchDate < today) {
        throw new BadRequestException(
          'Launch date cannot be in the past.',
        );
      }
    }

    if (possessionDate) {
      possessionDate.setHours(0, 0, 0, 0);

      if (possessionDate < today) {
        throw new BadRequestException(
          'Possession date cannot be in the past.',
        );
      }
    }

    if (launchDate && possessionDate && possessionDate < launchDate) {
      throw new BadRequestException(
        'Possession date cannot be earlier than launch date.',
      );
    }

    const slug = updateProjectDto.name
      ? generateSlug(updateProjectDto.name)
      : existingProject.slug;

    const updatedProject = await this.prisma.project.update({
      where: {
        id,
      },
      data: {
        ...updateProjectDto,
        launch_date: launchDate,
        possession_date: possessionDate,
        slug,
      },
      include: {
        builder: true,
        projectCategory: true,
        city: true,
        location: true,
        createdBy: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return {
      status: true,
      message: 'Project updated successfully',
      data: updatedProject,
    };
  }

  async remove(id: number) {
    const project = await this.prisma.project.findFirst({
      where: {
        id,
        is_deleted: false,
      },
    });

    if (!project) {
      throw new NotFoundException(
        `Project with ID ${id} not found or already deleted`,
      );
    }

    await this.prisma.project.update({
      where: { id },
      data: {
        is_deleted: true,
      },
    });

    return {
      status: true,
      message: 'Project deleted successfully',
    };
  }
}
