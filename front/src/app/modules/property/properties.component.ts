import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BackArrowComponent } from '../../shared/components/back-arrow/back-arrow.component';
import { BoardItemInterface } from './interfaces/board-item.interface';
import { PropertyService } from './property.service';
import {
  PROPERTY_COLOR_HEX,
  PropertyColor,
} from '../../shared/enums/property-color.enum';
import { PropertyCardComponent } from './components/property-card/property-card.component';
import { ShortcutInterface } from '../../shared/interfaces/shortcut-button.interface';
import { ShortcutButtonComponent } from '../game/components/shortcut-button/shortcut-button.component';

@Component({
  selector: 'sb-properties',
  standalone: true,
  imports: [BackArrowComponent, PropertyCardComponent, ShortcutButtonComponent],
  templateUrl: './properties.component.html',
})
export class PropertiesComponent {
  protected roomId!: number;
  protected properties: BoardItemInterface[] = [];

  protected getShortcuts(property: BoardItemInterface): ShortcutInterface[] {
    return [
      {
        description: 'Comprar',
        icon: 'shopping_cart',
        path: `/game/${this.roomId}/transfers/confirm`,
        state: {
          purchase: {
            propertyId: property.id,
            type: property.type,
            title: property.title,
            buyValue: property.buy_value,
          },
        },
      },
      {
        description: 'Detalhes',
        icon: 'info',
        path: `/game/${this.roomId}/properties/details`,
        state: {
          propertyId: property.id,
          type: property.type,
        } as any,
      },
    ];
  }
  
  constructor(
    private readonly route: ActivatedRoute,
    private propertyService: PropertyService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
    this.getProperties();
  }

  private getProperties(): void {
    this.propertyService.findAll().subscribe({
      next: (response) => {
        this.properties = response;
      },
      error: (error) => {
        console.log('Não foi possível encontrar os jogadores', error);
      },
    });
  }

  protected getPropertyColor(subdivisionId: number | null): string {
    if (subdivisionId === null) return 'transparent';

    return PROPERTY_COLOR_HEX[subdivisionId as PropertyColor] ?? 'transparent';
  }
}
