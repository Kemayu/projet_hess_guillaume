import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
}

const DEFAULT_DURATION_MS = 2500;

// Notifications discrètes affichées par <app-toasts>, qui se ferment toutes seules
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  private readonly toastList = signal<Toast[]>([]);

  readonly toasts = this.toastList.asReadonly();

  show(message: string, durationMs = DEFAULT_DURATION_MS): void {
    const toast: Toast = { id: ++this.nextId, message };
    this.toastList.update((toasts) => [...toasts, toast]);
    setTimeout(() => this.dismiss(toast.id), durationMs);
  }

  dismiss(id: number): void {
    this.toastList.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }
}
