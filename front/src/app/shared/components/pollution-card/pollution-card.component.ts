import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PollutionDeclaration } from '../../../core/models/pollution-declaration.model';
import { HighlightPollutionDirective } from '../../directives/highlight-pollution.directive';
import { FavoriteButtonComponent } from '../favorite-button/favorite-button.component';
import { PollutionLevelPipe } from '../../pipes/pollution-level.pipe';
import { openStreetMapUrl } from '../../utils/open-street-map';

// Carte d'une pollution (liste, favoris). Les actions propres à la page sont projetées via <ng-content>.
@Component({
  selector: 'app-pollution-card',
  imports: [RouterLink, PollutionLevelPipe, HighlightPollutionDirective, FavoriteButtonComponent],
  templateUrl: './pollution-card.component.html',
  styleUrl: './pollution-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PollutionCardComponent {
  readonly pollution = input.required<PollutionDeclaration>();
  readonly mapUrl = computed(() => openStreetMapUrl(this.pollution().latitude, this.pollution().longitude));
}
