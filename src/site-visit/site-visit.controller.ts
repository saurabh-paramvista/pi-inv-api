import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Query } from '@nestjs/common';
import { SiteVisitService } from './site-visit.service';
import { CreateSiteVisitDto } from './dto/create-site-visit.dto';
import { UpdateSiteVisitDto } from './dto/update-site-visit.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { PaginationDto } from 'src/Pagination-dto/pagination.dto';

@Controller('site-visit')
export class SiteVisitController {
  constructor(private readonly siteVisitService: SiteVisitService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Req() req:any, @Body() createSiteVisitDto: CreateSiteVisitDto) {
    return this.siteVisitService.create(createSiteVisitDto,req.user);
  }

  @Get()
  findAll(@Query() filterDto:PaginationDto) {
    return this.siteVisitService.findAll(filterDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.siteVisitService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSiteVisitDto: UpdateSiteVisitDto) {
    return this.siteVisitService.update(+id, updateSiteVisitDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.siteVisitService.remove(+id);
  }
}
