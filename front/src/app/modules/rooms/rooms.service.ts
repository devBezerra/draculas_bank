import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';

export interface CreateRoomDto {
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class RoomsService {
  private readonly http = inject(HttpClient);

  private readonly url = `${environment.apiUrl}/room`;

  create(dto: CreateRoomDto): Observable<any> {
    return this.http.post(this.url, dto);
  }

  findAll(): Observable<any> {
    return this.http.get(this.url);
  }

  findOne(): Observable<any> {
    return this.http.get(this.url + '/room');
  }
}
