export type ConstructionActionType =
  'BUILD_HOUSE' | 'BUILD_HOTEL' | 'SELL_HOUSE' | 'SELL_HOTEL';

export interface ConstructionAction {
  propertyId: number;
  title: string;
  amount: number;
  type: ConstructionActionType;
}
