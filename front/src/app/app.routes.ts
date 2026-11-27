import { Routes } from '@angular/router';
import { RoomsComponent } from './modules/rooms/rooms.component';
import { HostComponent } from './modules/host/host.component';
import { GameComponent } from './modules/game/game.component';
import { authGuard } from './auth/guards/auth.guard';
import { guestGuard } from './auth/guards/guest.guard';
import { TransfersComponent } from './modules/transfers/transfers.component';
import { NewTransferComponent } from './modules/transfers/components/new-transfer/new-transfer.component';
import { TransferConfirmationComponent } from './modules/transfers/components/transfer-confirmation/transfer-confirmation.component';
import { HomePageComponent } from './modules/home/home-page.component';
import { HistoryComponent } from './modules/history/history.component';
import { ChargersComponent } from './modules/chargers/chargers.component';
import { NewChargerComponent } from './modules/chargers/components/new-charger/new-charger.component';
import { ChargerConfirmationComponent } from './modules/chargers/components/charger-confirmation/charger-confirmation.component';
import { PlayersComponent } from './modules/player/players.component';
import { PropertiesComponent } from './modules/property/properties.component';
import { PasswordConfirmationComponent } from './shared/components/password-confimation/password-confirmation.component';
import { MyPropertiesComponent } from './modules/property/components/my-properties/my-properties.component';

export const routes: Routes = [
  {
    path: '',
    component: HomePageComponent,
  },
  {
    path: 'host',
    canActivate: [guestGuard],
    component: RoomsComponent,
  },
  {
    path: 'host/:roomId',
    canActivate: [authGuard],
    component: HostComponent,
  },
  {
    path: 'game/:roomId/transfers/new-transfer',
    component: NewTransferComponent,
  },
  {
    path: 'game/:roomId/transfers/confirm',
    component: TransferConfirmationComponent,
  },
  {
    path: 'game/:roomId/transfers',
    component: TransfersComponent,
  },
  {
    path: 'game/:roomId/confirmation-password',
    component: PasswordConfirmationComponent,
  },
  {
    path: 'game/:roomId/chargers/new-charger',
    component: NewChargerComponent,
  },
  {
    path: 'game/:roomId/chargers/confirm',
    component: ChargerConfirmationComponent,
  },
  {
    path: 'game/:roomId/my-properties',
    component: MyPropertiesComponent,
  },
  {
    path: 'game/:roomId/chargers',
    component: ChargersComponent,
  },
  {
    path: 'game/:roomId/history',
    component: HistoryComponent,
  },
  {
    path: 'game/:roomId/players',
    component: PlayersComponent,
  },
  {
    path: 'game/:roomId/properties',
    component: PropertiesComponent,
  },
  {
    path: 'game/:roomId',
    component: GameComponent,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
