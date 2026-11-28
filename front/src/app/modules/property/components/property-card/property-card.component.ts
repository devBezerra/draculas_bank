import { Component, Input } from '@angular/core';

import {
  PropertyColor,
  PROPERTY_COLOR_HEX,
} from '../../../../shared/enums/property-color.enum';
import { BoardItemInterface } from '../../interfaces/board-item.interface';

@Component({
  selector: 'sb-property-card',
  standalone: true,
  templateUrl: './property-card.component.html',
  host: {
    class: 'block w-full',
  },
})
export class PropertyCardComponent {
  @Input({ required: true }) property!: BoardItemInterface;

  private readonly currencyFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  protected get headerColor(): string {
    const subdivisionId = this.property.subdivision_id;

    if (subdivisionId === null) return '#e7e5e4';

    return PROPERTY_COLOR_HEX[subdivisionId as PropertyColor] ?? '#e7e5e4';
  }

  protected get headerTextColor(): string {
    const hex = this.headerColor.replace('#', '');

    const red = parseInt(hex.substring(0, 2), 16);
    const green = parseInt(hex.substring(2, 4), 16);
    const blue = parseInt(hex.substring(4, 6), 16);

    const brightness = (red * 299 + green * 587 + blue * 114) / 1000;

    return brightness > 150 ? '#1c1917' : '#ffffff';
  }

  protected get propertyTypeLabel(): string {
    switch (this.property.type) {
      case 'LOT':
        return 'TERRENO';

      case 'COMPANY':
        return 'EMPRESA';

      case 'SUBWAY_STATION':
        return 'ESTAÇÃO';

      default:
        return 'PROPRIEDADE';
    }
  }

  protected get rentRows(): { label: string; value: number }[] {
    const rows = [
      { label: 'Aluguel', value: this.property.hent_value },
      { label: 'Com 1 casa', value: this.property.hent_one_house_value },
      { label: 'Com 2 casas', value: this.property.hent_two_house_value },
      { label: 'Com 3 casas', value: this.property.hent_three_house_value },
      { label: 'Com 4 casas', value: this.property.hent_four_house_value },
      { label: 'Com hotel', value: this.property.hent_hotel_value },
    ];

    return rows.filter(
      (row): row is { label: string; value: number } => row.value !== null,
    );
  }

  protected formatCurrency(value: number): string {
    return this.currencyFormatter.format(value);
  }

  protected get currentRentValue(): number | null {
    if (this.property.has_hotel) {
      return this.property.hent_hotel_value;
    }

    const rentValues = [
      this.property.hent_value,
      this.property.hent_one_house_value,
      this.property.hent_two_house_value,
      this.property.hent_three_house_value,
      this.property.hent_four_house_value,
    ];

    return rentValues[this.property.house_count ?? 0] ?? null;
  }
}
