export enum PawnEnum {
  CAR = 'CAR',
  SHIP = 'SHIP',
  CAT = 'CAT',
  DOG = 'DOG',
}

export const PawnsOptions: { value: PawnEnum; option: string }[] = [
  {
    value: PawnEnum.CAR,
    option: 'Carro',
  },
  {
    value: PawnEnum.DOG,
    option: 'Cachorro',
  },
  {
    value: PawnEnum.SHIP,
    option: 'Navio',
  },
  {
    value: PawnEnum.CAT,
    option: 'Gato',
  },
];
