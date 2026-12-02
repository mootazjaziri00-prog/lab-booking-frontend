import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  message = signal('');
  open = signal(false);
  private action: (() => void) | null = null;

  ask(message: string, action: () => void) {
    this.message.set(message);
    this.action = action;
    this.open.set(true);
  }

  yes() {
    this.open.set(false);
    this.action?.();
    this.action = null;
  }

  no() {
    this.open.set(false);
    this.action = null;
  }
}
