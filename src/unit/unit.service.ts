import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';

@Injectable()
export class UnitService {
  constructor(private prisma: PrismaService) { }

async create(createUnitDto: CreateUnitDto) {
  const existingProject = await this.prisma.project.findFirst({
    where: {
      id: createUnitDto.project_id,
      is_deleted: false,
    },
  });

  if (!existingProject) {
    throw new NotFoundException(
      `Project with ID ${createUnitDto.project_id} not found or already deleted`,
    );
  }

  const existingUnit = await this.prisma.unit.findFirst({
    where: {
      project_id: createUnitDto.project_id,
      unit_number: createUnitDto.unit_number,
      is_deleted: false,
    },
  });

  if (existingUnit) {
    throw new ConflictException(
      `Unit number ${createUnitDto.unit_number} already exists in this project`,
    );
  }

  const unit = await this.prisma.unit.create({
    data: createUnitDto
  });

  return {
    status: true,
    message: 'Unit created successfully',
    data: unit,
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

  const [units, total] = await this.prisma.$transaction([
    this.prisma.unit.findMany({
      skip,
      take: limit,
      where: {
        is_deleted: false,
      },
      orderBy: {
        [sortBy]: order.toLowerCase() as 'asc' | 'desc',
      },
      
    }),

    this.prisma.unit.count({
      where: {
        is_deleted: false,
      },
    }),
  ]);

  return {
    status: true,
    message:
      total > 0
        ? 'Units retrieved successfully'
        : 'No units found',
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    sort: {
      sortBy,
      order: order.toUpperCase(),
    },

    data: units,
  };
} 
 


async findOne(id: number) {
  const unit = await this.prisma.unit.findFirst({
    where: {
      id,
      is_deleted: false,
    },
  });

  if (!unit) {
    throw new NotFoundException(
      `Unit with ID ${id} not found or already deleted`,
    );
  }

  return {
    status: true,
    message: 'Unit retrieved successfully',
    data: unit,
  };
}



async update(id: number, updateUnitDto: UpdateUnitDto) {
  const existingUnit = await this.prisma.unit.findFirst({
    where: {
      id,
      is_deleted: false,
    },
  });

  if (!existingUnit) {
    throw new NotFoundException(
      `Unit with ID ${id} not found or already deleted`,
    );
  }

  if (updateUnitDto.project_id) {
    const project = await this.prisma.project.findFirst({
      where: {
        id: updateUnitDto.project_id,
        is_deleted: false,
      },
    });

    if (!project) {
      throw new NotFoundException(
        `Project with ID ${updateUnitDto.project_id} not found or already deleted`,
      );
    }
  }

  if (updateUnitDto.unit_number) {
    const duplicateUnit = await this.prisma.unit.findFirst({
      where: {
        unit_number: updateUnitDto.unit_number,
        project_id:
          updateUnitDto.project_id ?? existingUnit.project_id,
        is_deleted: false,
        NOT: {
          id,
        },
      },
    });

    if (duplicateUnit) {
      throw new ConflictException(
        `Unit number ${updateUnitDto.unit_number} already exists in this project`,
      );
    }
  }

  const updatedUnit = await this.prisma.unit.update({
    where: {
      id,
    },
    data: {
      ...updateUnitDto,
    }
  });

  return {
    status: true,
    message: 'Unit updated successfully',
    data: updatedUnit,
  };
}


async remove(id: number) {
  const existingUnit = await this.prisma.unit.findFirst({
    where: {
      id,
      is_deleted: false,
    },
  });

  if (!existingUnit) {
    throw new NotFoundException(
      `Unit with ID ${id} not found or already deleted`,
    );
  }

  const deletedUnit = await this.prisma.unit.update({
    where: {
      id,
    },
    data: {
      is_deleted: true,
    },
  });

  return {
    status: true,
    message: 'Unit deleted successfully',
    data: deletedUnit,
  };
}
}
