import { PawnEnum } from "../../../shared/enums/pawn.enum";

export interface CreatePlayerInterface {
  name: string;
  password: number;
  roomId: number;
  pawn: PawnEnum;
}
