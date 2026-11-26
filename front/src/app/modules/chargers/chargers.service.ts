import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';
import { TransactionDescription } from '../../shared/enums/transaction.enum';

export interface CreateChargerDto {
  senderId?: number | null;
  amount: number;
  description: TransactionDescription;
}

@Injectable({
  providedIn: 'root',
})
export class ChargersService {
  private readonly http = inject(HttpClient);

  private readonly url = `${environment.apiUrl}/transactions`;

  createCharge(dto: CreateChargerDto): Observable<any> {
    return this.http.post(`${this.url}/charges`, dto);
  }

  findPlayerChargerPendent(): Observable<any> {
    return this.http.get(`${this.url}/myPendingChargers`);
  }

  approveCharger(id: number): Observable<any> {
    return this.http.patch(`${this.url}/${id}/approve`, {});
  }

  rejectCharger(id: number): Observable<any> {
    return this.http.patch(`${this.url}/${id}/reject`, {});
  }
}
