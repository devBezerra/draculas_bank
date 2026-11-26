import {
  HttpErrorResponse,
  HttpEvent,
  HttpInterceptorFn,
  HttpResponse,
} from '@angular/common/http';

import { inject } from '@angular/core';
import { catchError, tap, throwError } from 'rxjs';

import { NotificationService } from './notification.service';
import { BaseResponse } from '../interfaces/base-response.interface';

export const notificationInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    tap((event: HttpEvent<unknown>) => {
      if (event instanceof HttpResponse) {
        const response = event.body as BaseResponse<any> | null;

        if (response?.message?.trim()) {
          notificationService.success(response.message);
        }
      }
    }),

    catchError((error: HttpErrorResponse) => {
      const responseMessage = error.error?.message;

      let message = 'Ocorreu um erro ao processar sua solicitação.';

      if (typeof responseMessage === 'string' && responseMessage.trim()) {
        message = responseMessage;
      } else if (Array.isArray(responseMessage)) {
        message = responseMessage.join('\n');
      }

      notificationService.error(message);

      return throwError(() => error);
    }),
  );
};
