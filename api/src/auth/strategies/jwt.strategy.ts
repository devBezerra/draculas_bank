import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthenticatedUserInterface } from '../interfaces/authenticated-request.interface';

interface JwtPayload {
  sub: string;
  roomId: number;
  role: 'PLAYER' | 'HOST';
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  validate(payload: JwtPayload): AuthenticatedUserInterface {
    if (!Number.isInteger(payload.roomId) || payload.roomId <= 0) {
      throw new UnauthorizedException('Token inválido');
    }

    if (payload.role === 'PLAYER') {
      const playerId = Number(payload.sub);

      if (!Number.isInteger(playerId) || playerId <= 0) {
        throw new UnauthorizedException('Token inválido');
      }

      return {
        playerId,
        roomId: payload.roomId,
        role: 'PLAYER',
      };
    }

    if (payload.role === 'HOST' && payload.sub === 'host') {
      return {
        playerId: null,
        roomId: payload.roomId,
        role: 'HOST',
      };
    }

    throw new UnauthorizedException('Token inválido');
  }
}
