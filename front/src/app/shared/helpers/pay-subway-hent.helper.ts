import { BoardItemInterface } from '../../modules/property/interfaces/board-item.interface';

export function getSubwayStationHentValue(
  property: BoardItemInterface,
  properties: BoardItemInterface[],
): number {
  const individualSubwayStationHentValue = 25;
  const array = properties.filter((item: BoardItemInterface) => {
    return item.owner_id === property.owner_id;
  });

  return array.length * individualSubwayStationHentValue;
}
