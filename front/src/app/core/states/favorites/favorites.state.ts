import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { PollutionDeclaration } from '../../models/pollution-declaration.model';
import { AddFavorite, ClearFavorites, RemoveFavorite, ToggleFavorite, UpdateFavorite } from './favorites.actions';

export interface FavoritesStateModel {
  items: PollutionDeclaration[];
}

// L'API renvoie des identifiants numériques, l'URL des chaînes : on compare toujours sous forme de texte
const sameId = (a: number | string | undefined, b: number | string | undefined): boolean =>
  a !== undefined && b !== undefined && String(a) === String(b);

// Pollutions épinglées par l'utilisateur.
// Persistées dans le localStorage par le storage plugin (clé "favorites").
@State<FavoritesStateModel>({
  name: 'favorites',
  defaults: { items: [] }
})
@Injectable()
export class FavoritesState {
  @Selector()
  static items(state: FavoritesStateModel): PollutionDeclaration[] {
    return state.items;
  }

  @Selector()
  static countFavorites(state: FavoritesStateModel): number {
    return state.items.length;
  }

  // Ensemble des identifiants favoris : savoir si une pollution est épinglée sans reparcourir la liste
  @Selector()
  static favoriteIds(state: FavoritesStateModel): ReadonlySet<string> {
    return new Set(state.items.map((item) => String(item.id)));
  }

  @Action(AddFavorite)
  add(ctx: StateContext<FavoritesStateModel>, { pollution }: AddFavorite): void {
    const { items } = ctx.getState();
    if (pollution.id === undefined || items.some((item) => sameId(item.id, pollution.id))) {
      return;
    }
    ctx.setState({ items: [...items, pollution] });
  }

  @Action(RemoveFavorite)
  remove(ctx: StateContext<FavoritesStateModel>, { pollutionId }: RemoveFavorite): void {
    ctx.setState({ items: ctx.getState().items.filter((item) => !sameId(item.id, pollutionId)) });
  }

  @Action(UpdateFavorite)
  update(ctx: StateContext<FavoritesStateModel>, { pollution }: UpdateFavorite): void {
    const { items } = ctx.getState();
    if (!items.some((item) => sameId(item.id, pollution.id))) {
      return;
    }
    ctx.setState({ items: items.map((item) => (sameId(item.id, pollution.id) ? pollution : item)) });
  }

  @Action(ClearFavorites)
  clear(ctx: StateContext<FavoritesStateModel>): void {
    ctx.setState({ items: [] });
  }

  @Action(ToggleFavorite)
  toggle(ctx: StateContext<FavoritesStateModel>, { pollution }: ToggleFavorite) {
    if (pollution.id === undefined) {
      return;
    }
    const isFavorite = ctx.getState().items.some((item) => sameId(item.id, pollution.id));
    return ctx.dispatch(isFavorite ? new RemoveFavorite(pollution.id) : new AddFavorite(pollution));
  }
}
