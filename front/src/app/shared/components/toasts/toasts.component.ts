import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toasts',
  templateUrl: './toasts.component.html',
  styleUrl: './toasts.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToastsComponent {
  readonly toastService = inject(ToastService);
}
