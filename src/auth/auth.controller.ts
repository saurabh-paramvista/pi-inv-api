import { Controller, Post, Body, UseGuards, Req, HttpCode, HttpStatus, UnauthorizedException, Res, } from '@nestjs/common';
import { AuthService } from './auth.service';

import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt/dist/jwt.service';
import { PrismaService } from 'src/prisma/prisma.service';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService,
    private readonly jwtService: JwtService,
    private prisma: PrismaService,
  ) { }

  @Post('login')
  async login(@Body() loginDto: LoginDto, @Res() res: Response) {
    const { email, password } = loginDto;

    try {
      const { access_token, refresh_token, user } = await this.authService.login(email, password);

      res.cookie('access_token', access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 22 * 60 * 60 * 1000,
        sameSite: 'lax',
      });

      res.cookie('refresh_token', refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        sameSite: 'lax',
      });

      return res.status(200).json({
        message: `Welcome back, ${user.first_name}! You have logged in successfully.`,
        user,
      });
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        return res.status(401).json({
          message: error.message,
        });
      }

      return res.status(500).json({
        message: 'An unexpected error occurred. Please try again later.',
      });
    }
  }

  @Post('logout')
  async logout(@Res() res: Response) {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return res.json({ message: 'You have successfully logged out.' });
  }

  async refreshAccessToken(refreshToken: string): Promise<{ access_token: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_ACCESS_SECRET,
      });

      const user = await this.prisma.user.findUnique({ where: { id: BigInt(payload.sub) } });

      if (!user) throw new UnauthorizedException('Invalid refresh token.');

      const newAccessToken = this.jwtService.sign(
        { sub: user.id, role: user.role },
        { expiresIn: '24h', secret: process.env.JWT_ACCESS_SECRET },
      );

      return { access_token: newAccessToken };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }
  }
}