import { Room } from '../entities/room.entity';

export interface CreateRoomResponse {
  room: Room;
  access_token: string;
}
