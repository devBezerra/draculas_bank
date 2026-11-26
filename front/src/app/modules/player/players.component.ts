import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PlayerInterface } from './interfaces/player.interface';
import { PlayersService } from './player.service';
import { BackArrowComponent } from '../../shared/components/back-arrow/back-arrow.component';

@Component({
  selector: 'sb-players',
  standalone: true,
  imports: [BackArrowComponent],
  templateUrl: './players.component.html',
})
export class PlayersComponent {
  protected roomId!: number;
  protected players!: PlayerInterface[];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly playersService: PlayersService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
    this.getPlayers();
  }

  private getPlayers(): void {
    this.playersService.findRoomPlayers().subscribe({
      next: (response) => {
        this.players = response;
      },
      error: (error) => {
        console.log('Não foi possível encontrar os jogadores', error);
      },
    });
  }
}
