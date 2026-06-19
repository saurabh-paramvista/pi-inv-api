import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Req, UseGuards, NotFoundException } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService,
              private readonly prisma: PrismaService
  ) {}
  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.userService.create(dto);
  }

@UseGuards(JwtAuthGuard)
@Get('me')
async getProfile(@Req() req): Promise<any> {
  const userId = req.user.sub; 

  const user = await this.prisma.user.findUnique({
    where: { id: BigInt(userId) }, 
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      phone: true,
      role: true,
      is_active: true,
      created_at: true,
      updated_at: true,
    
    },
  });

  if (!user) throw new NotFoundException('User not found');

  const name = `${user.first_name} ${user.last_name}`; 

  return {
    message: `Currently logged-in user is ${name}`,
    data: user,
  };
}
  // GET ALL
  @UseGuards(JwtAuthGuard,RolesGuard)
  @Roles(Role.ADMIN) 
  @Get()
  findAll() {
    return this.userService.findAll();
  }

  // GET ONE
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  // UPDATE
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<UpdateUserDto>,
  ) {
    return this.userService.update(id, dto);
  }

  // DELETE
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.userService.remove(id);
  }
 
}
