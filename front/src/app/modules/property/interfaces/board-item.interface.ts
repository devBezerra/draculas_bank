type BoardItemType = 'COMPANY' | 'LOT' | 'SUBWAY_STATION';

export interface BoardItemInterface {
  id: number;
  order_number: number;
  title: string;
  buy_value: number;
  hent_value: number | null;
  hent_one_house_value: number | null;
  hent_two_house_value: number | null;
  hent_three_house_value: number | null;
  hent_four_house_value: number | null;
  hent_hotel_value: number | null;
  build_house_value: number | null;
  build_hotel_value: number | null;
  hypothec_value: number | null;
  pay_hypothec_value: number | null;
  subdivision_id: number | null;
  type: BoardItemType;
}
