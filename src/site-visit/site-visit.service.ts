import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateSiteVisitDto } from './dto/create-site-visit.dto';
import { UpdateSiteVisitDto } from './dto/update-site-visit.dto';
import { User } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';

@Injectable()
export class SiteVisitService {
  constructor(private prisma: PrismaService) { }

  async create(createSiteVisitDto: CreateSiteVisitDto, req: User) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        id: req.id,
        is_deleted: false,
      },
    });

    if (!existingUser) {
      throw new NotFoundException('User not found. Please login.');
    }

    const existingProject = await this.prisma.project.findFirst({
      where: {
        id: createSiteVisitDto.project_id,
        is_deleted: false,
      },
    });

    if (!existingProject) {
      throw new NotFoundException(
        `Project with id ${createSiteVisitDto.project_id} not found.`,
      );
    }

    const existingLead = await this.prisma.lead.findFirst({
      where: {
        id: createSiteVisitDto.lead_id,
        is_deleted: false,
      },
    });

    if (!existingLead) {
      throw new NotFoundException(
        `Lead with id ${createSiteVisitDto.lead_id} not found.`,
      );
    }

    const visitDate = new Date(createSiteVisitDto.visit_date);

    if (isNaN(visitDate.getTime())) {
      throw new BadRequestException('Invalid visit date.');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    visitDate.setHours(0, 0, 0, 0);

    if (visitDate < today) {
      throw new BadRequestException(
        'Visit date cannot be earlier than today.',
      );
    }

    const visit = await this.prisma.siteVisit.create({
      data: {
        ...createSiteVisitDto,
        visit_date: new Date(createSiteVisitDto.visit_date),
        created_by:Number(existingUser.id)
      },
    });

    return {
      status: true,
      message: 'Site visit created successfully.',
      data: visit,
    };
  }

  async findAll(filterDto: PaginationDto) {
    const { page = 1, limit = 10 } = filterDto;

    const skip = (page - 1) * limit;

    const [siteVisits, total] = await Promise.all([
      this.prisma.siteVisit.findMany({
        where: {
          is_deleted: false,
        },
        include: {
          lead: true,
          project: true,
          createdBy: true,
        },
        orderBy: {
          created_at: 'desc',
        },
        skip,
        take: limit,
      }),
      this.prisma.siteVisit.count({
        where: {
          is_deleted: false,
        },
      }),
    ]);

    return {
      status: true,
      message: 'Site visits fetched successfully.',
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        data: siteVisits,
      },
    };
  }

  async findOne(id: number) {
    const siteVisit = await this.prisma.siteVisit.findFirst({
      where: {
        id,
        is_deleted: false,
      },
      include: {
        project: true,
        createdBy: true,
      },
    });

    if (!siteVisit) {
      throw new NotFoundException(
        `Site visit with id ${id} not found.`,
      );
    }

    return {
      status: true,
      message: 'Site visit fetched successfully.',
      data: siteVisit,
    };
  }

  async update(id: number, updateSiteVisitDto: UpdateSiteVisitDto) {
    const existingVisit = await this.prisma.siteVisit.findFirst({
      where: {
        id,
        is_deleted: false,
      },
    });

    if (!existingVisit) {
      throw new NotFoundException(
        `Site visit with id ${id} not found.`,
      );
    }

    if (updateSiteVisitDto.project_id) {
      const project = await this.prisma.project.findFirst({
        where: {
          id: updateSiteVisitDto.project_id,
          is_deleted: false,
        },
      });

      if (!project) {
        throw new NotFoundException(
          `Project with id ${updateSiteVisitDto.project_id} not found.`,
        );
      }
    }

    if (updateSiteVisitDto.lead_id) {
      const lead = await this.prisma.lead.findFirst({
        where: {
          id: updateSiteVisitDto.lead_id,
          is_deleted: false,
        },
      });

      if (!lead) {
        throw new NotFoundException(
          `Lead with id ${updateSiteVisitDto.lead_id} not found.`,
        );
      }
    }

  const data: any = {
    ...updateSiteVisitDto,
  };

    if (data.visit_date) {
      const visitDate = new Date(data.visit_date);

      if (isNaN(visitDate.getTime())) {
        throw new BadRequestException('Invalid visit date.');
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      visitDate.setHours(0, 0, 0, 0);

      if (visitDate < today) {
        throw new BadRequestException(
          'Visit date cannot be earlier than today.',
        );
      }
      data.visit_date=visitDate
    }

    const updatedVisit = await this.prisma.siteVisit.update({
      where: {
        id,
      },
      data:data,
      include: {
        lead: true,
        project: true,
        createdBy: true,
      },
    });

    return {
      status: true,
      message: 'Site visit updated successfully.',
      data: updatedVisit,
    };
  }

 async remove(id: number) {
  const existingVisit = await this.prisma.siteVisit.findFirst({
    where: {
      id,
      is_deleted: false,
    },
  });

  if (!existingVisit) {
    throw new NotFoundException(
      `Site visit with id ${id} not found.`,
    );
  }

  const deletedVisit = await this.prisma.siteVisit.update({
    where: { id },
    data: {
      is_deleted: true,
    },
  });

  return {
    status: true,
    message: 'Site visit deleted successfully.',
    data: deletedVisit,
  };
}
}
