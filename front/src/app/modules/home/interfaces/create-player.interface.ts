import { PawnType } from "@draculas-bank/shared";

export interface CreatePlayerInterface {
  name: string;
  password: number;
  roomId: number;
  pawn: PawnType;
}
