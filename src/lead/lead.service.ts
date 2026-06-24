import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { User } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';

@Injectable()
export class LeadService {
  constructor(private prisma: PrismaService) { }

  async create(createLeadDto: CreateLeadDto, user: User,) {
    const existingUser = await this.prisma.user.findFirst({ where: { id: user.id, is_deleted: false } })
    if (!existingUser) {
      throw new NotFoundException("User Not Found.")
    }
    const project = await this.prisma.project.findFirst({ where: { id: createLeadDto.project_id, is_deleted: false } })
    if (!project) {
      throw new NotFoundException(`project with id ${createLeadDto.project_id} not found or already deleted.`)
    }

    const lead = await this.prisma.lead.create({
      data: {
        ...createLeadDto,
        assigned_to: existingUser.id
      },
    });
    return {
      status: true,
      message: 'lead created Successfully',
      data: lead
    };
  }

  async findAll(filterDto: PaginationDto) {
    const { page = 1, limit = 10 } = filterDto;

    const leads = await this.prisma.lead.findMany({
      where: {
        is_deleted: false,
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        created_at: 'desc',
      },
    });

    const total = await this.prisma.lead.count({
      where: {
        is_deleted: false,
      },
    });

    return {
      status: true,
      message:
        total > 0
          ? 'lead retrieved successfully'
          : 'No lead found', total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: leads,

    };
  }

  async findOne(id: number) {
    const lead = await this.prisma.lead.findFirst({ where: { id, is_deleted: false } })
    if (!lead) {
      throw new NotFoundException(`lead with id ${id} not found or already deleted.`)
    }
    return {
      status: true,
      message: 'lead retrieved successfully',
      data: lead,
    };
  }

  async update(id: number, updateLeadDto: UpdateLeadDto) {
    const lead = await this.prisma.lead.findFirst({
      where: {
        id,
        is_deleted: false,
      },
    });

    if (!lead) {
      throw new NotFoundException(`Lead with id ${id} not found`);
    }

    if (updateLeadDto.project_id) {
      const project = await this.prisma.project.findFirst({
        where: {
          id: updateLeadDto.project_id,
          is_deleted: false,
        },
      });

      if (!project) {
        throw new NotFoundException(
          `Project with id ${updateLeadDto.project_id} not found`,
        );
      }
    }

    const updatedLead = await this.prisma.lead.update({
      where: {
        id,
      },
      data: {
        ...updateLeadDto,
        updated_at: new Date(),
      },
    });

    return { 
      status:true,
      message:'Lead Updated Successfully.',
      data:updatedLead
  }
  }
  async remove(id: number) {
    const existingLead = await this.prisma.lead.findFirst({ where: { id, is_deleted: false } })
    if (!existingLead) {
      throw new NotFoundException(`lead with id ${id} not found or already deleted.`)

    }
   const lead= await this.prisma.lead.update({where:{id},data:{is_deleted:true}})
    return {
      status: true,
      message: 'lead deleted successfully',
      data: lead,
    };;
  }
}
