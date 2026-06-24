import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateProjectAmenityDto, ProjectAmenityFilterDto, UpdateProjectAmenityDto } from './dto/project-amenities.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Amenity, AmenityFeature, Prisma, Project } from '@prisma/client';
;

@Injectable()
export class ProjectAmenitiesService {

  constructor(private prisma: PrismaService) { }

  async create(dto: CreateProjectAmenityDto) {
    const project = await this.prisma.project.findFirst({ where: { id: dto.project_id, is_deleted: false } })
    if (!project) throw new NotFoundException(`project with id ${dto.project_id} not found.`)

    const amenity = await this.prisma.amenity.findFirst({ where: { id: dto.amenity_id, is_deleted: false } })
    if (!amenity) throw new NotFoundException(`amenity with id ${dto.amenity_id}`)

    let features: AmenityFeature[] = [];

    if (dto.amenity_feature_ids?.length) {
      features = await this.getAmenityFeatures(dto.amenity_id, dto.amenity_feature_ids);
    }

    const projectAmenity = await this.saveProjectAmenity(project.id, amenity.id, dto);
    if (features.length > 0) {
      await this.saveProjectAmenityFeatures(projectAmenity.id, features);
    }
    const savedProjectAmenity = await this.prisma.projectAmenity.findUnique({
      where: {
        id: projectAmenity.id,
      },
      include: {
        project: true,
        amenity: true,
        features: {
          include: {
            amenity_feature: true,
          },
        },
      },
    });

    return {
      status: true,
      message: 'Project amenity created successfully',
      data: this.formatProjectAmenityResponse(savedProjectAmenity),
      projectId: project.id,
    };

  }

  async findAll(filterDto: ProjectAmenityFilterDto) {
    const { project_id, price, available } = filterDto
    const where: Prisma.ProjectAmenityWhereInput = {};

    if (project_id) {
      where.project_id = project_id;
    }

    if (price !== undefined) {
      where.price = price;
    }

    if (available !== undefined) {
      where.available = available;
    }

    const projectAmenities = await this.prisma.projectAmenity.findMany({
      where,
      include: {
        project: true,
        amenity: {
          include: {
            category: true,
          },
        },
        features: {
          include: {
            amenity_feature: true,
          },
        },
      },
    });
    const data = await Promise.all(
      projectAmenities.map(async (wa) => {
        const formatted = this.formatProjectAmenityResponse(wa);
        return formatted;
      }),
    );
    return {
      status: true,
      message: 'find all project amenities',
      data: data
    };
  }

  async findOne(id: number) {
    const projectAmenity = await this.prisma.projectAmenity.findFirst({
      where: { id },
      include: {
        project: true,
        amenity: {
          include: {
            category: true,
            features: true,
          },
        },
        features: {
          include: {
            project_amenity: true,
            amenity_feature: true
          }
        }

      }
    })
    if (!projectAmenity) {
      throw new NotFoundException({
        status: false,
        message: `Project amenity with ID ${id} not found`,
      });
    }

    return {
      status: true,
      message: 'Workspace amenity fetched successfully',
      data: this.formatProjectAmenityResponse(projectAmenity),
    };
  }

  async update(id: number, updateProjectAmenityDto: UpdateProjectAmenityDto) {
    return await this.prisma.$transaction(async (tx) => {
      const existingProjectAmenity = await tx.projectAmenity.findFirst({
        where: { id },
        include: {
          project: true,
          amenity: true,
          features: {
            include: {
              amenity_feature: true,
            }
          },
        }
      })

      if (!existingProjectAmenity) throw new NotFoundException(` Project Amenity with id ${id} not found.`)
      
    
      const projectAmenity = await tx.projectAmenity.update({
        where: { id }, data: {
          price:updateProjectAmenityDto.price,
          available:updateProjectAmenityDto.available
        }
      })
      if (updateProjectAmenityDto.amenity_feature_ids !== undefined) {
        const currentFeatures =
          existingProjectAmenity.features;

        // Remove all features
        if (updateProjectAmenityDto.amenity_feature_ids.length === 0) {
          await tx.projectAmenityFeature.deleteMany({
            where: {
              project_amenity_id: projectAmenity.id,
            },
          });
        } else {
          const validFeatures =
            await this.getAmenityFeatures(
              projectAmenity.amenity_id,
              updateProjectAmenityDto.amenity_feature_ids,
            );

          const currentFeatureIds =
            currentFeatures.map(
              (f) => f.amenity_feature_id,
            );

          const newFeatureIds =
            validFeatures.map(
              (f) => f.id,
            );

          // Remove old features
          await tx.projectAmenityFeature.deleteMany({
            where: {
              project_amenity_id:
                projectAmenity.id,
              amenity_feature_id: {
                notIn: newFeatureIds,
              },
            },
          });

          // Add new features
          const featuresToAdd =
            validFeatures.filter(
              (f) =>
                !currentFeatureIds.includes(
                  f.id,
                ),
            );

          if (featuresToAdd.length > 0) {
            await tx.projectAmenityFeature.createMany({
              data: featuresToAdd.map(
                (feature) => ({
                  project_amenity_id:
                    projectAmenity.id,
                  amenity_feature_id:
                    feature.id,
                }),
              ),
            });
          }
        }
      }

      const updatePA= await tx.projectAmenity.findFirst({where:{id},include:{
        project:true,
        amenity:true,
        features:{
          include:{
            amenity_feature:true
          }
        }
      }})

      return{
        status:true,
        message:'Project Amenity Updated Successfully.',
        data:updatePA,
           
      }
    })
    
  }

  async remove(id: number) {
    return await this.prisma.$transaction(async (tx) => {
      const projectAmenity = await tx.projectAmenity.findFirst({
        where: { id },
        include: {
          project: true,
          features: true,
        },
      });

      if (!projectAmenity) {
        throw new NotFoundException(
          `Project amenity with id ${id} not found`,
        );
      }

      const projectId = projectAmenity.project_id;

      if (projectAmenity.features.length > 0) {
        await tx.projectAmenityFeature.deleteMany({
          where: {
            project_amenity_id: projectAmenity.id,
          },
        });
      }
      await tx.projectAmenity.delete({
        where: {
          id,
        },
      });

      return {
        status: true,
        message: 'Project amenity deleted successfully',
        projectId,
      };
    });
  }

  private async saveProjectAmenity(
    projectId: number,
    amenityId: number,
    dto: CreateProjectAmenityDto,
  ) {
    return await this.prisma.projectAmenity.create({
      data: {
        project_id: projectId,
        amenity_id: amenityId,
        price: dto.price,
        available: dto.available ?? true,
      },
    });
  }

  private async getAmenityFeatures(
    amenityId: number,
    featureIds: number[],
  ) {
    const features = await this.prisma.amenityFeature.findMany({
      where: {
        id: {
          in: featureIds,
        },
        amenity_id: amenityId,
        is_deleted: false,
      },
    });

    const foundIds = features.map((f) => f.id);

    const invalidIds = featureIds.filter(
      (id) => !foundIds.includes(id),
    );

    if (invalidIds.length > 0) {
      throw new BadRequestException({
        status: false,
        message:
          'Some amenity features are invalid or do not belong to the selected amenity',
        invalid_feature_ids: invalidIds,
      });
    }

    return features;
  }

  private async saveProjectAmenityFeatures(
    projectAmenityId: number,
    features: AmenityFeature[],
  ) {
    return await Promise.all(
      features.map((feature) =>
        this.prisma.projectAmenityFeature.create({
          data: {
            project_amenity_id: projectAmenityId,
            amenity_feature_id: feature.id,
          },
        }),
      ),
    );
  }


  private formatProjectAmenityResponse(projectAmenity: any) {
    if (!projectAmenity || !projectAmenity.project || !projectAmenity.amenity) {
      return null;
    }

    const { project, amenity, features = [] } = projectAmenity;

    return {
      id: projectAmenity.id,
      price: projectAmenity.price,
      available: projectAmenity.available,
      created_at: projectAmenity.created_at,
      updated_at: projectAmenity.updated_at,

      project: {
        id: project.id,
        name: project.name,
      },

      amenity,

      projectAmenityFeatures: features
        .map((feature) => {
          if (!feature.amenity_feature) return null;

          return {
            id: feature.amenity_feature.id,
            title: feature.amenity_feature.title,
            created_at: feature.amenity_feature.created_at,
            updated_at: feature.amenity_feature.updated_at,
          };
        })
        .filter(Boolean),
    };
  }


}
