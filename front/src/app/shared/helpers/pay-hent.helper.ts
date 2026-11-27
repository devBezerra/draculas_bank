import { BoardItemInterface } from '../../modules/property/interfaces/board-item.interface';

export function getHentValue(property: BoardItemInterface): number {
  return property.hent_value!;
}
