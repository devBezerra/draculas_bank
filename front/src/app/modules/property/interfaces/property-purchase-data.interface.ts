import { BoardItemInterface } from "./board-item.interface";

export interface PropertyPurchaseData {
  propertyId: number;
  type: BoardItemInterface;
  title: string;
  buyValue: number;
  isAuction?: boolean;
}
