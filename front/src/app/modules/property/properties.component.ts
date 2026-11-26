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

@Component({
  selector: 'sb-properties',
  standalone: true,
  imports: [BackArrowComponent, PropertyCardComponent],
  templateUrl: './properties.component.html',
})
export class PropertiesComponent {
  protected roomId!: number;
  protected properties: BoardItemInterface[] = [];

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
