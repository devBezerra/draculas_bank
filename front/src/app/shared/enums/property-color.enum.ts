export enum PropertyColor {
  BROWN = 1,
  LIGHT_BLUE = 2,
  PINK = 3,
  ORANGE = 4,
  RED = 5,
  YELLOW = 6,
  GREEN = 7,
  DARK_BLUE = 8,
}

export const PROPERTY_COLOR_HEX: Record<PropertyColor, string> = {
  [PropertyColor.BROWN]: '#955436',
  [PropertyColor.LIGHT_BLUE]: '#AAE0FA',
  [PropertyColor.PINK]: '#D93A96',
  [PropertyColor.ORANGE]: '#F7941D',
  [PropertyColor.RED]: '#ED1B24',
  [PropertyColor.YELLOW]: '#FEF200',
  [PropertyColor.GREEN]: '#1FB25A',
  [PropertyColor.DARK_BLUE]: '#0072BB',
};
