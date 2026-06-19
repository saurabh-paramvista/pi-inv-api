import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { BuilderService } from './builder.service';
import { CreateBuilderDto } from './dto/create-builder.dto';
import { UpdateBuilderDto } from './dto/update-builder.dto';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';

@Controller('builder')
export class BuilderController {
  constructor(private readonly builderService: BuilderService) {}

  @Post()
  create(@Body() createBuilderDto: CreateBuilderDto) {
    return this.builderService.create(createBuilderDto);
  }

  @Get()
  findAll(@Query() filterDto:PaginationDto) {
    return this.builderService.findAll(filterDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.builderService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBuilderDto: UpdateBuilderDto) {
    return this.builderService.update(+id, updateBuilderDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.builderService.remove(+id);
  }
}
