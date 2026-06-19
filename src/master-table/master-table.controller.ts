import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { MasterTableService } from './master-table.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateCityDto, CreateLocationDto, FilterCitiesDto, FilterLocationsDto, UpdateCityDto, UpdateLocationDto } from './dto/master-table.dto';
;

@Controller('master-table')
export class MasterTableController {
  constructor(private readonly masterTableService: MasterTableService) {}

  @Post('city')
  @UseInterceptors(FileInterceptor('image'))
  async createCity(@Body() createCityDto: CreateCityDto, @UploadedFile() imageFile?: Express.Multer.File) {
    return this.masterTableService.createCity(createCityDto, imageFile);
  }

  
  @Patch('city/:id')
  @UseInterceptors(FileInterceptor('image'))
  async updateCity(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCityDto: UpdateCityDto,
    @UploadedFile() imageFile?: Express.Multer.File,
  ) {
    return this.masterTableService.updateCity(id, updateCityDto, imageFile);
  }

  @Get('city')
  async getCities(@Query() filterDto: FilterCitiesDto) {
    return await this.masterTableService.getCities(filterDto);
  }

  
  @Get('city/:identifier')
  async getCity(@Param('identifier') identifier: string) {
    return this.masterTableService.findCity(identifier);
  }

 
  @Delete('city/:id')
  async deleteCity(@Param('id', ParseIntPipe) id: number) {
    await this.masterTableService.deleteCity(id);
    return { status: true, message: 'City successfully deleted' };
  }

  // --------------location endpoints------------------

    @Post('location')
  async createLocation(@Body() createLocationDto: CreateLocationDto) {
    return this.masterTableService.createLocation(createLocationDto);
  }

  @Patch('location/:id')
  async updateLocation(@Param('id', ParseIntPipe) id: number, @Body() updateLocationDto: UpdateLocationDto) {
    return this.masterTableService.updateLocation(id, updateLocationDto);
  }

  @Get('locations')
  async getAllLocations(@Query() filterDto: FilterLocationsDto) {
    return await this.masterTableService.getAllLocations(filterDto);
  }

  @Get('location/:identifier')
  async getLocation(@Param('identifier') identifier: string) {
    return await this.masterTableService.findLocation(identifier);
  }

   @Delete('location/:id')
  async deleteLocation(@Param('id', ParseIntPipe) id: number) {
    await this.masterTableService.deleteLocation(id);
    return { message: `Location with ID ${id} deleted successfully` };
  }

}
