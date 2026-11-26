import { Request } from 'express';

export interface AuthenticatedUserInterface {
  playerId: number | null;
  roomId: number;
  role: 'PLAYER' | 'HOST';
}

export interface AuthenticatedRequestInterface extends Request {
  user: AuthenticatedUserInterface;
}
