import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AlertService {
  private alertState = new BehaviorSubject<{
    message: string;
    type: string;
    isConfirm: boolean;
    confirmMessage?: string;
  } | null>(null);

  alertState$ = this.alertState.asObservable();

  showAlert(
    message: string,
    type: 'success' | 'error' | 'info' | 'warning' | 'soli' | 'confirm'
  ) {
    this.alertState.next({ message, type, isConfirm: type === 'confirm' });
  }

  showConfirmDelete(message: string) {
    this.alertState.next({
      message,
      type: 'confirm',
      isConfirm: true,
      confirmMessage: message,
    });
  }

  closeAlert() {
    this.alertState.next(null);
  }
}
