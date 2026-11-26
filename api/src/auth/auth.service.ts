import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Player } from 'src/modules/player/entities/player.entity';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async generateToken(player: Player) {
    const payload = {
      sub: String(player.id),
      roomId: player.roomId,
      role: 'PLAYER' as const,
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }

  async generateHostToken(roomId: number) {
    const payload = {
      sub: 'host',
      roomId,
      role: 'HOST' as const,
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
