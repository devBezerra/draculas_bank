import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreatePlayerInterface } from '../home/interfaces/create-player.interface';
import { environment } from '../../../environments/environments';
import { PlayerInterface } from './interfaces/player.interface';

@Injectable({
  providedIn: 'root',
})
export class PlayersService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/player`;

  private readonly _player = signal<PlayerInterface | null>(
    this.getStoredPlayer(),
  );

  readonly player = this._player.asReadonly();

  setPlayer(player: PlayerInterface): void {
    this._player.set(player);
    sessionStorage.setItem('player', JSON.stringify(player));
  }

  private getStoredPlayer(): PlayerInterface | null {
    const player = sessionStorage.getItem('player');

    return player ? JSON.parse(player) : null;
  }

  clearPlayer(): void {
    this._player.set(null);
    sessionStorage.removeItem('player');
  }

  create(dto: CreatePlayerInterface): Observable<any> {
    return this.http.post(this.url, dto);
  }

  getMe(): Observable<any> {
    return this.http.get(`${this.url}/me`);
  }

  findRoomPlayers(): Observable<any> {
    return this.http.get(`${this.url}/room-players`);
  }

  validatePassword(password: string): Observable<any> {
    return this.http.patch(`${this.url}/validate-password`, { password });
  }

  updatePlayer(player: Partial<PlayerInterface>): void {
    const currentPlayer = this._player();

    if (!currentPlayer) return;

    this.setPlayer({
      ...currentPlayer,
      ...player,
    });
  }

  updateDisabledPassword(
    disabledPassword: boolean,
    password?: string,
  ): Observable<void> {
    return this.http.patch<void>(`${this.url}/disabled-password`, {
      disabledPassword,
      password,
    });
  }
}
