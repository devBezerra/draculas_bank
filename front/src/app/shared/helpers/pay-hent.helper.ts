import { BoardItemInterface } from '../../modules/property/interfaces/board-item.interface';

export function getHentValue(property: BoardItemInterface): number {
  if (property.has_hotel) {
    return property.hent_hotel_value!;
  }

  switch (property.house_count ?? 0) {
    case 1:
      return property.hent_one_house_value!;
    case 2:
      return property.hent_two_house_value!;
    case 3:
      return property.hent_three_house_value!;
    case 4:
      return property.hent_four_house_value!;
    default:
      return property.hent_value!;
  }
}
