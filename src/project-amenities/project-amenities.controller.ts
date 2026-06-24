import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ProjectAmenitiesService } from './project-amenities.service';
import { CreateProjectAmenityDto, ProjectAmenityFilterDto, UpdateProjectAmenityDto } from './dto/project-amenities.dto';


@Controller('project-amenities')
export class ProjectAmenitiesController {
  constructor(private readonly projectAmenitiesService: ProjectAmenitiesService) {}

  @Post()
  create(@Body() createProjectAmenityDto: CreateProjectAmenityDto) {
    return this.projectAmenitiesService.create(createProjectAmenityDto);
  }

  @Get()
  findAll(@Query() filterDto:ProjectAmenityFilterDto) {
    return this.projectAmenitiesService.findAll(filterDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectAmenitiesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProjectAmenityDto: UpdateProjectAmenityDto) {
    return this.projectAmenitiesService.update(+id, updateProjectAmenityDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projectAmenitiesService.remove(+id);
  }
}
