import { Injectable } from '@nestjs/common';
import { CreateProjectCategoryDto } from './dto/create-project-category.dto';
import { UpdateProjectCategoryDto } from './dto/update-project-category.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { generateSlug } from 'src/common/helper/helper.function';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';

@Injectable()
export class ProjectCategoriesService {
  constructor(private prisma:PrismaService) {}

  async create(createProjectCategoryDto: CreateProjectCategoryDto) {
    const slug = generateSlug(createProjectCategoryDto.name);

    const existing = await this.prisma.projectCategory.findUnique({  
      where: { slug ,is_deleted: false},
    });

    if (existing) {
      return { message: `Project category with name ${createProjectCategoryDto.name} already exists` };
    }
    const projectCategory = await this.prisma.projectCategory.create({
      data: {
        ...createProjectCategoryDto,
        slug,
      },
    });
    return { message: 'Project category created successfully', data: projectCategory };   
  }

  async findAll(filterDto: PaginationDto) {
  const {
    page = 1,
    limit = 10,
    sortBy = 'created_at',
    order = 'desc',
  } = filterDto;

  const skip = (page - 1) * limit;

  const [projectCategories, total] = await this.prisma.$transaction([
    this.prisma.projectCategory.findMany({
      skip,
      take: limit,
      where: {
        is_deleted: false,
      },
      orderBy: {
        [sortBy]: order.toLowerCase() as 'asc' | 'desc',
      },
    }),
    this.prisma.projectCategory.count({
      where: {
        is_deleted: false,
      },
    }),
  ]);

  return {
    status: true,
    message: total > 0
      ? 'Project categories retrieved successfully'
      : 'No project categories found',
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    sort: {
      sortBy,
      order: order.toUpperCase(),
    },
    data: projectCategories,
  };
}

  async findOne(id: number) {
    const projectCategory = await this.prisma.projectCategory.findUnique({  
      where: { id ,is_deleted: false},
    });
    if (!projectCategory) {
      return { message: `Project category with id ${id} not found or already deleted` };
    }
    return { message: `Project category with id ${id} retrieved successfully`, data: projectCategory }; 
  }

  async update(id: number, updateProjectCategoryDto: UpdateProjectCategoryDto) {

    const slug = generateSlug(updateProjectCategoryDto.name);

     const existing = await this.prisma.projectCategory.findUnique({
      where: { id ,is_deleted: false},
    });
    if (!existing) {
      return { message: `Project category with id ${id} not found or already deleted` };
    }
      const projectCategory = await this.prisma.projectCategory.update({
      where: { id },
      data: { ...updateProjectCategoryDto, slug },
    });
    return { message: `Project category with id ${id} updated successfully`, data: projectCategory }; 
    
  }

  async remove(id: number) {
    const existing = await this.prisma.projectCategory.findUnique({
      where: { id ,is_deleted: false},
    });
    if (!existing) {
      return { message: `Project category with id ${id} not found or alrady deleted` };
    }
    const projectCategory = await this.prisma.projectCategory.update({
      where: { id },
      data: { is_deleted: true },
    });
    return { message: `Project category with id ${id} deleted successfully`, data: projectCategory }; 
  }
}
