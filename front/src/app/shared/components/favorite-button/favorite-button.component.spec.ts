import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngxs/store';
import { PollutionDeclaration } from '../../../core/models/pollution-declaration.model';
import { FavoritesState } from '../../../core/states/favorites/favorites.state';
import { ToastService } from '../../services/toast.service';
import { FavoriteButtonComponent } from './favorite-button.component';

const pollution: PollutionDeclaration = {
  id: 7,
  title: 'Fuite au port',
  type: 'Eau',
  description: 'Description',
  observationDate: '2026-12-01',
  location: 'La Rochelle',
  latitude: 46.16,
  longitude: -1.15,
  dangerIndex: 60
};

describe('FavoriteButtonComponent', () => {
  it('ajoute puis retire la pollution des favoris au clic', () => {
    TestBed.configureTestingModule({ providers: [provideStore([FavoritesState])] });
    const fixture = TestBed.createComponent(FavoriteButtonComponent);
    fixture.componentRef.setInput('pollution', pollution);
    fixture.detectChanges();

    const store = TestBed.inject(Store);
    const toasts = TestBed.inject(ToastService).toasts;
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-pressed')).toBe('false');

    button.click();
    fixture.detectChanges();
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toContain('★');
    expect(toasts().at(-1)?.message).toBe('Ajouté aux favoris');

    button.click();
    fixture.detectChanges();
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
    expect(button.textContent).toContain('☆');
    expect(toasts().at(-1)?.message).toBe('Retiré des favoris');
  });
});
