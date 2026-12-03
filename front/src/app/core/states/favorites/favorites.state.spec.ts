import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngxs/store';
import { PollutionDeclaration } from '../../models/pollution-declaration.model';
import { AddFavorite, ClearFavorites, RemoveFavorite, ToggleFavorite, UpdateFavorite } from './favorites.actions';
import { FavoritesState } from './favorites.state';

const pollution = (id: number, title = `Pollution ${id}`): PollutionDeclaration => ({
  id,
  title,
  type: 'Eau',
  description: 'Description',
  observationDate: '2026-12-01',
  location: 'La Rochelle',
  latitude: 46.16,
  longitude: -1.15,
  dangerIndex: 30
});

describe('FavoritesState', () => {
  let store: Store;
  const items = () => store.selectSnapshot(FavoritesState.items);

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideStore([FavoritesState])] });
    store = TestBed.inject(Store);
  });

  it('ajoute une pollution sans créer de doublon', () => {
    store.dispatch(new AddFavorite(pollution(1)));
    store.dispatch(new AddFavorite(pollution(1)));
    store.dispatch(new AddFavorite({ ...pollution(1), id: '1' }));

    expect(items().map((item) => item.id)).toEqual([1]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);
  });

  it('ignore une pollution sans identifiant', () => {
    store.dispatch(new AddFavorite({ ...pollution(1), id: undefined }));

    expect(items()).toEqual([]);
  });

  it("retire une pollution par son identifiant, numérique ou texte", () => {
    store.dispatch([new AddFavorite(pollution(1)), new AddFavorite(pollution(2))]);
    store.dispatch(new RemoveFavorite('1'));

    expect(items().map((item) => item.id)).toEqual([2]);
  });

  it('vide tous les favoris', () => {
    store.dispatch([new AddFavorite(pollution(1)), new AddFavorite(pollution(2))]);
    store.dispatch(new ClearFavorites());

    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
  });

  it('bascule une pollution entre ajout et retrait', () => {
    store.dispatch(new ToggleFavorite(pollution(1)));
    expect(store.selectSnapshot(FavoritesState.favoriteIds).has('1')).toBe(true);

    store.dispatch(new ToggleFavorite(pollution(1)));
    expect(store.selectSnapshot(FavoritesState.favoriteIds).has('1')).toBe(false);
  });

  it("met à jour la copie d'un favori existant uniquement", () => {
    store.dispatch(new AddFavorite(pollution(1)));
    store.dispatch(new UpdateFavorite(pollution(1, 'Titre modifié')));
    store.dispatch(new UpdateFavorite(pollution(2, 'Pas en favori')));

    expect(items().map((item) => item.title)).toEqual(['Titre modifié']);
  });

  it("ne modifie jamais le tableau existant (immutabilité)", () => {
    store.dispatch(new AddFavorite(pollution(1)));
    const before = items();

    store.dispatch(new AddFavorite(pollution(2)));

    expect(before.map((item) => item.id)).toEqual([1]);
    expect(items()).not.toBe(before);
  });
});
