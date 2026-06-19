import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProjectMediaDto } from './dto/create-project-media.dto';
import { UpdateProjectMediaDto } from './dto/update-project-media.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';

@Injectable()
export class ProjectMediaService {
  constructor(private prisma: PrismaService) { }


 async create(
  createProjectMediaDto: CreateProjectMediaDto,
  imageFile?: Express.Multer.File,
) {
  // Validate image
  if (!imageFile) {
    throw new BadRequestException('Image file is required');
  }

  // Check project exists
  const project = await this.prisma.project.findFirst({
    where: {
      id: createProjectMediaDto.project_id,
      is_deleted: false,
    },
  });

  if (!project) {
    throw new NotFoundException(
      `Project with ID ${createProjectMediaDto.project_id} not found`,
    );
  }

  // Build image path
  const imagePath = `uploads/project/media/${imageFile.originalname}`;

  // Create media
  const media = await this.prisma.projectMedia.create({
    data: {
      project_id: createProjectMediaDto.project_id,
      media_type: createProjectMediaDto.media_type,
      title: createProjectMediaDto.title,
      sort_order: createProjectMediaDto.sort_order,
      file_url: imagePath,
    },
  });

  return {
    status: true,
    message: 'Project media created successfully',
    data: media,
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

    const [projectMedia, total] = await this.prisma.$transaction([
      this.prisma.projectMedia.findMany({
        skip,
        take: limit,
        orderBy: {
          [sortBy]: order.toLowerCase() as 'asc' | 'desc',
          
        },
      }),

      this.prisma.projectMedia.count(),
    ]);

    return {
      status: true,
      message:
        total > 0
          ? 'Project media retrieved successfully'
          : 'No project media found',
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      sort: {
        sortBy,
        order: order.toUpperCase(),
      },
      data: projectMedia,
    };
  }


  async findOne(id: number) {
    const media = await this.prisma.projectMedia.findUnique({
      where: {
        id, is_deleted: false
      },
    });

    if (!media) {
      throw new NotFoundException(
        `Project media with ID ${id} not found`,
      );
    }

    return {
      status: true,
      message: 'Project media retrieved successfully',
      data: media,
    };
  }

  async update(
  id: number,
  updateProjectMediaDto: UpdateProjectMediaDto,
  imageFile?: Express.Multer.File,
) {

  // Check media exists
  const existingMedia = await this.prisma.projectMedia.findUnique({
    where: { id },
  });

  if (!existingMedia) {
    throw new NotFoundException(
      `Project media with ID ${id} not found`,
    );
  }

  // Validate project if project_id is changed
  if (updateProjectMediaDto.project_id) {
    const project = await this.prisma.project.findFirst({
      where: {
        id: updateProjectMediaDto.project_id,
        is_deleted: false,
      },
    });

    if (!project) {
      throw new NotFoundException(
        `Project with ID ${updateProjectMediaDto.project_id} not found or already deleted`,
      );
    }
  }

  // Prepare update data
  const updateData: any = {
    ...updateProjectMediaDto,
  };

  if (imageFile) {
    updateData.file_url = `uploads/project/media/${imageFile.originalname}`;
  }

  // Update media
  const media = await this.prisma.projectMedia.update({
    where: { id },
    data: updateData,
  });

  return {
    status: true,
    message: 'Project media updated successfully',
    data: media,
  };
}


  async remove(id: number) {
    const existingMedia = await this.prisma.projectMedia.findUnique({
      where: {
        id, is_deleted: false
      },
    });

    if (!existingMedia) {
      throw new NotFoundException(
        `Project media with ID ${id} not found or alrady deleted`,
      );
    }

    const media = await this.prisma.projectMedia.update({
      where: {
        id,
      },
      data: {
        is_deleted: true,
      },
    });

    return {
      status: true,
      message: 'Project media deleted successfully',
      data: media,
    };
  }
}
