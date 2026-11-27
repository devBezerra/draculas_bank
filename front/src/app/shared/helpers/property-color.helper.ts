import { PropertyType } from '@draculas-bank/shared';
import {
  PROPERTY_COLOR_HEX,
  PropertyColor,
} from '../enums/property-color.enum';

export function getPropertyColor(
  subdivisionId: number | null,
  type?: PropertyType,
): string {
  if (subdivisionId !== null) {
    return PROPERTY_COLOR_HEX[subdivisionId as PropertyColor] ?? 'transparent';
  }

  switch (type) {
    case PropertyType.COMPANY:
      return '#64748b';

    case PropertyType.SUBWAY_STATION:
      return '#0ea5e9';

    default:
      return 'transparent';
  }
}
