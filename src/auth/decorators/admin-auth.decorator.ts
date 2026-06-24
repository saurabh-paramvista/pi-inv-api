import { applyDecorators, UseGuards } from '@nestjs/common';

import { RolesGuard } from '../guards/roles.guard';
import { Roles } from './roles.decorator';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { Role } from '@prisma/client';

export function AdminAuth() {
  return applyDecorators(UseGuards(JwtAuthGuard, RolesGuard), Roles(Role.ADMIN));
}
