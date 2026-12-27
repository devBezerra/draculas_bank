import { Component, DestroyRef, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BackArrowComponent } from '../../../../shared/components/back-arrow/back-arrow.component';
import { PropertyService } from '../../property.service';
import { PropertyCardComponent } from '../property-card/property-card.component';
import { getPropertyColor } from '../../../../shared/helpers/property-color.helper';
import { BoardItemInterface } from '../../interfaces/board-item.interface';
import { ShortcutInterface } from '../../../../shared/interfaces/shortcut-button.interface';
import { ShortcutButtonComponent } from '../../../game/components/shortcut-button/shortcut-button.component';
import { ConstructionAction } from '../../interfaces/construction-action.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'sb-my-properties',
  standalone: true,
  imports: [BackArrowComponent, PropertyCardComponent, ShortcutButtonComponent],
  templateUrl: './my-properties.component.html',
})
export class MyPropertiesComponent {
  protected roomId!: number;
  protected properties: any[] = [];
  protected loading: boolean = false;
  private destroyRef = inject(DestroyRef);

  getPropertyColor = getPropertyColor;

  protected getShortcuts(property: BoardItemInterface): ShortcutInterface[] {
    return [
      {
        description: 'Cobrar Aluguel',
        icon: 'shopping-cart',
        path: `/game/${this.roomId}/transfers/confirm`,
        disabled: !!property.owner_id,
        state: {
          purchase: {
            propertyId: property.id,
            type: property.type,
            title: property.title,
            buyValue: property.buy_value,
          },
        } as any,
      },
      {
        description: 'Hipotecar',
        icon: 'shopping-cart',
        path: `/game/${this.roomId}/transfers/confirm`,
        disabled: !!property.owner_id,
        state: {
          purchase: {
            propertyId: property.id,
            type: property.type,
            title: property.title,
            buyValue: property.buy_value,
          },
        } as any,
      },
      {
        description: 'Construir Casa',
        icon: 'house',
        path: `/game/${this.roomId}/transfers/confirm`,
        disabled:
          property.type !== 'LOT' ||
          !!property.has_hotel ||
          (property.house_count ?? 0) >= 4 ||
          !!property.is_mortgaged,
        state: {
          constructionAction: {
            propertyId: property.property_id,
            title: property.title,
            amount: property.build_house_value!,
            type: 'BUILD_HOUSE',
          } satisfies ConstructionAction,
        },
      },
      {
        description: 'Vender Casa',
        icon: 'house',
        path: `/game/${this.roomId}/transfers/confirm`,
        disabled:
          property.type !== 'LOT' ||
          !!property.has_hotel ||
          (property.house_count ?? 0) <= 0 ||
          !!property.is_mortgaged,
        state: {
          constructionAction: {
            propertyId: property.property_id,
            title: property.title,
            amount: Math.floor(property.build_house_value! / 2),
            type: 'SELL_HOUSE',
          } satisfies ConstructionAction,
        },
      },
      {
        description: 'Vender Hotel',
        icon: 'hotel',
        path: `/game/${this.roomId}/transfers/confirm`,
        disabled: !property.has_hotel,
        state: {
          constructionAction: {
            propertyId: property.property_id,
            title: property.title,
            amount: Math.floor(property.build_house_value! / 2),
            type: 'SELL_HOTEL',
          } satisfies ConstructionAction,
        },
      },
      {
        description: 'Construir hotel',
        icon: 'hotel',
        path: `/game/${this.roomId}/transfers/confirm`,
        disabled:
          property.type !== 'LOT' ||
          !!property.has_hotel ||
          property.house_count !== 4 ||
          !!property.is_mortgaged,
        state: {
          constructionAction: {
            propertyId: property.property_id,
            title: property.title,
            amount: property.build_hotel_value!,
            type: 'BUILD_HOTEL',
          } satisfies ConstructionAction,
        },
      },
    ];
  }

  constructor(
    private readonly route: ActivatedRoute,
    private readonly propertyService: PropertyService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
    this.getMyProperties();
  }

  private getMyProperties(): void {
    this.loading = true;

    this.propertyService
      .findMyProperties()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.properties = response;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        },
      });
  }
}
