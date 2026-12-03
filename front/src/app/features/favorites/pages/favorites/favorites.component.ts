import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { ClearFavorites } from '../../../../core/states/favorites/favorites.actions';
import { FavoritesState } from '../../../../core/states/favorites/favorites.state';
import { PollutionCardComponent } from '../../../../shared/components/pollution-card/pollution-card.component';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-favorites',
  imports: [RouterLink, PollutionCardComponent],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FavoritesComponent {
  private readonly store = inject(Store);
  private readonly toastService = inject(ToastService);

  readonly favorites = this.store.selectSignal(FavoritesState.items);
  readonly count = this.store.selectSignal(FavoritesState.countFavorites);

  clearAll(): void {
    if (!confirm('Vider tous vos favoris ? Cette action est définitive.')) {
      return;
    }
    this.store.dispatch(new ClearFavorites());
    this.toastService.show('Tous vos favoris ont été supprimés');
  }
}
