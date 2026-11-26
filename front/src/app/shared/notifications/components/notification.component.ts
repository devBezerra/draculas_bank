import { Component, inject } from '@angular/core';
import { NotificationService } from '../notification.service';

@Component({
  selector: 'sb-notifications',
  standalone: true,
  templateUrl: './notification.component.html',
})
export class NotificationsComponent {
  protected readonly notificationService = inject(NotificationService);
}
