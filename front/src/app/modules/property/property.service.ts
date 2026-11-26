import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';

@Injectable({
  providedIn: 'root',
})
export class PropertyService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/property`;

  findAll(): Observable<any> {
    return this.http.get(`${this.url}`)
  }
}
