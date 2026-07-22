import { Component } from '@angular/core';

/**
 * Ne s'affiche jamais : homeRedirectGuard renvoie toujours un UrlTree (vers /login ou
 * /dashboard), donc cette route n'est jamais activée. Angular exige néanmoins qu'une route
 * déclare component/loadComponent/redirectTo/children pour être valide (NG04014) — ce composant
 * ne sert qu'à satisfaire cette contrainte de configuration.
 */
@Component({
  selector: 'app-home-placeholder',
  standalone: true,
  template: ''
})
export class HomePlaceholderComponent {}
