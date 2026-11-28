import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';
interface BuildHouseDto {
  propertyId: number;
}

interface BuildHotelDto {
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

  buildHouse(dto: BuildHouseDto) {
    return this.http.post(`${this.url}/build-house`, dto);
  }

  buildHotel(dto: BuildHotelDto) {
    return this.http.post(`${this.url}/build-hotel`, dto);
  }
}
