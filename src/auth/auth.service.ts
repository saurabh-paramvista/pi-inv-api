import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';


@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || user.is_deleted) {
      throw new UnauthorizedException('The credentials you entered are incorrect. Please try again.');
    }

    const passwordValid = await bcrypt.compare(password, user.password);

    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password. Please check your credentials.');
    }

    const payload = { sub: user.id, impersonatedSub: user.id, role: user.role };

    const access_token = this.jwtService.sign(payload, {
      expiresIn: '22h',
      secret: process.env.JWT_ACCESS_SECRET,
    });

    const refresh_token = this.jwtService.sign(payload, {
      expiresIn: '7d',
      secret: process.env.JWT_REFRESH_SECRET,
    });

    return { access_token, refresh_token, user: { id: user.id, email: user.email, role: user.role } };
  }

}