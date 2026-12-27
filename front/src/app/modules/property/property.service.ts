import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';
import { BuyPropertyDto } from '../transfers/transfers.service';
interface ConstructionOperationDto {
  propertyId: number;
}

@Injectable({
  providedIn: 'root',
})
export class PropertyService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/property`;

  findAll(): Observable<any> {
    return this.http.get(`${this.url}`);
  }

  findMyProperties(): Observable<any> {
    return this.http.get(`${this.url}/my-properties`);
  }

  buildHouse(dto: ConstructionOperationDto) {
    return this.http.post(`${this.url}/build-house`, dto);
  }

  buildHotel(dto: ConstructionOperationDto) {
    return this.http.post(`${this.url}/build-hotel`, dto);
  }

  sellHouse(dto: ConstructionOperationDto) {
    return this.http.post(`${this.url}/sell-house`, dto);
  }

  sellHotel(dto: ConstructionOperationDto) {
    return this.http.post(`${this.url}/sell-hotel`, dto);
  }

  buyProperty(dto: BuyPropertyDto): Observable<any> {
    return this.http.post(`${this.url}/buy-property`, dto);
  }
}
