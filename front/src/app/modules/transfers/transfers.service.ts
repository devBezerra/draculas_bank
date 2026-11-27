import { Injectable, WritableSignal, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';
import { TransactionDescription } from '../../shared/enums/transaction.enum';
import { BoardItemInterface } from '../property/interfaces/board-item.interface';

export interface CreateTransferDto {
  receiverId?: number | null;
  amount: number;
  description: TransactionDescription;
}

export interface TransferConfirmDto {
  receiverId: number | 'bank' | null;
  description: TransactionDescription;
  descriptionLabel: string;
  amount: number;
  receiverName: string;
}

export interface BuyPropertyDto {
  propertyId: number;
  type: BoardItemInterface;
}

@Injectable({
  providedIn: 'root',
})
export class TransfersService {
  private readonly http = inject(HttpClient);

  private readonly url = `${environment.apiUrl}/transactions`;

  create(dto: CreateTransferDto): Observable<any> {
    return this.http.post(`${this.url}/transfers`, dto);
  }

  getPlayerHistory(
    limit: number,
    page: number = 1,
    filter: 'TRANSFER' | 'CHARGE' | null = null,
  ): Observable<any> {
    const params: Record<string, string | number> = {
      page,
      limit,
    };

    if (filter !== null) {
      params['filter'] = filter;
    }

    return this.http.get<any>(`${this.url}/player`, {
      params,
    });
  }

  buyProperty(dto: BuyPropertyDto): Observable<any> {
    return this.http.post(`${this.url}/buyProperty`, dto);
  }
}
