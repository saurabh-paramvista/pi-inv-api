import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt-access') {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          return req?.cookies?.access_token ?? null;
        },
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        
      ]),
      secretOrKey: process.env.JWT_ACCESS_SECRET!,
    });
  }

 async validate(payload: any) {
     const user = await this.prisma.user.findUnique({where:{id:payload.sub}});
    if (!user) throw new UnauthorizedException('Invalid site user token');
    return user;;
  }
}