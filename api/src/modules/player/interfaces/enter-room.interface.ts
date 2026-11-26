import { PlayerInterface } from './player.interface';

export interface EnterRoomResponse {
  player: PlayerInterface;
  access_token: string;
}
