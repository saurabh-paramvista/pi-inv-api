import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ProjectMediaService } from './project-media.service';
import { CreateProjectMediaDto } from './dto/create-project-media.dto';
import { UpdateProjectMediaDto } from './dto/update-project-media.dto';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('project-media')
export class ProjectMediaController {
  constructor(private readonly projectMediaService: ProjectMediaService) { }

  @UseInterceptors(FileInterceptor('image'))
@Post()
create(
  @Body() createProjectMediaDto: CreateProjectMediaDto,
  @UploadedFile() imageFile: Express.Multer.File,
) {

  return this.projectMediaService.create(
    createProjectMediaDto,
    imageFile,
  );
}

  @Get()
  findAll(@Query() filterDto: PaginationDto) {
    return this.projectMediaService.findAll(filterDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectMediaService.findOne(+id);
  }

  @UseInterceptors(FileInterceptor('image'))
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProjectMediaDto: UpdateProjectMediaDto,
  @UploadedFile() imageFile: Express.Multer.File,
) {
    return this.projectMediaService.update(+id, updateProjectMediaDto,imageFile);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projectMediaService.remove(+id);
  }
}
