import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ProjectCategoriesService } from './project-categories.service';
import { CreateProjectCategoryDto } from './dto/create-project-category.dto';
import { UpdateProjectCategoryDto } from './dto/update-project-category.dto';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';

@Controller('project-categories')
export class ProjectCategoriesController {
  constructor(private readonly projectCategoriesService: ProjectCategoriesService) {}

  @Post()
  create(@Body() createProjectCategoryDto: CreateProjectCategoryDto) {
    return this.projectCategoriesService.create(createProjectCategoryDto);
  }

  @Get()
  findAll(@Query() filterDto:PaginationDto) {
    return this.projectCategoriesService.findAll(filterDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectCategoriesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProjectCategoryDto: UpdateProjectCategoryDto) {
    return this.projectCategoriesService.update(+id, updateProjectCategoryDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projectCategoriesService.remove(+id);
  }
}
