import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Store } from '@ngxs/store';
import { PollutionDeclaration } from '../../../core/models/pollution-declaration.model';
import { ToggleFavorite } from '../../../core/states/favorites/favorites.actions';
import { FavoritesState } from '../../../core/states/favorites/favorites.state';
import { ToastService } from '../../services/toast.service';

// Étoile pour épingler / retirer une pollution des favoris
@Component({
  selector: 'app-favorite-button',
  templateUrl: './favorite-button.component.html',
  styleUrl: './favorite-button.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FavoriteButtonComponent {
  private readonly store = inject(Store);
  private readonly toastService = inject(ToastService);
  private readonly favoriteIds = this.store.selectSignal(FavoritesState.favoriteIds);

  readonly pollution = input.required<PollutionDeclaration>();
  readonly isFavorite = computed(() => this.favoriteIds().has(String(this.pollution().id)));
  readonly label = computed(() => (this.isFavorite() ? 'Retirer des favoris' : 'Ajouter aux favoris'));

  toggle(): void {
    const wasFavorite = this.isFavorite();
    this.store.dispatch(new ToggleFavorite(this.pollution()));
    this.toastService.show(wasFavorite ? 'Retiré des favoris' : 'Ajouté aux favoris');
  }
}
