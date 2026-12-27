import { Component, DestroyRef, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BackArrowComponent } from '../../shared/components/back-arrow/back-arrow.component';
import { BoardItemInterface } from './interfaces/board-item.interface';
import { PropertyService } from './property.service';
import { PropertyCardComponent } from './components/property-card/property-card.component';
import { ShortcutInterface } from '../../shared/interfaces/shortcut-button.interface';
import { ShortcutButtonComponent } from '../game/components/shortcut-button/shortcut-button.component';
import { getHentValue } from '../../shared/helpers/pay-hent.helper';
import { PropertyType, TransactionDescription } from '@draculas-bank/shared';
import { PlayersService } from '../player/player.service';
import { getPropertyColor } from '../../shared/helpers/property-color.helper';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { getSubwayStationHentValue } from '../../shared/helpers/pay-subway-hent.helper';

@Component({
  selector: 'sb-properties',
  standalone: true,
  imports: [BackArrowComponent, PropertyCardComponent, ShortcutButtonComponent],
  templateUrl: './properties.component.html',
})
export class PropertiesComponent {
  protected roomId!: number;
  protected properties: BoardItemInterface[] = [];
  private player = this.playerService.player();
  getPropertyColor = getPropertyColor;
  private destroyRef = inject(DestroyRef);

  protected getShortcuts(property: BoardItemInterface): ShortcutInterface[] {
    return [
      {
        description: 'Comprar',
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
        description: 'Pagar Aluguel',
        icon: 'money',
        path: `/game/${this.roomId}/transfers/confirm`,
        disabled:
          !property.owner_id ||
          property.owner_id === this.player!.id ||
          property.type === PropertyType.COMPANY,
        state: {
          transfer: {
            amount:
              property.type === PropertyType.SUBWAY_STATION
                ? getSubwayStationHentValue(property, this.properties)
                : getHentValue(property),
            receiverId: property.owner_id,
            description: TransactionDescription.HENT,
            descriptionLabel: 'Aluguel',
            receiverName: property.owner_name,
          },
        },
      },
    ];
  }

  constructor(
    private readonly route: ActivatedRoute,
    private readonly propertyService: PropertyService,
    private readonly playerService: PlayersService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
    this.getProperties();
  }

  private getProperties(): void {
    this.propertyService
      .findAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.properties = response;
        },
      });
  }
}
