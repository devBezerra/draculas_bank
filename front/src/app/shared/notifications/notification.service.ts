import { Injectable, signal } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: number;
  message: string;
  type: NotificationType;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly notificationList = signal<Notification[]>([]);

  private nextId = 0;

  readonly notifications = this.notificationList.asReadonly();

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  warning(message: string): void {
    this.show(message, 'warning');
  }

  info(message: string): void {
    this.show(message, 'info');
  }

  dismiss(id: number): void {
    this.notificationList.update((notifications) =>
      notifications.filter((notification) => notification.id !== id),
    );
  }

  private show(message: string, type: NotificationType): void {
    const id = ++this.nextId;

    this.notificationList.update((notifications) => [
      ...notifications,
      { id, message, type },
    ]);

    setTimeout(() => this.dismiss(id), 4000);
  }
}