import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Payment } from './payment.model';

@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/payments`;

  /** Session-scopé : l'historique de l'étudiant authentifié, jamais celui d'un autre. */
  getMyPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}/mine`);
  }

  /** Réservé admin : vue de gestion globale, tous étudiants confondus. */
  getAllPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}/all`);
  }

  /**
   * Démarre un paiement : le backend crée la session/facture auprès du prestataire (Stripe
   * Checkout, PayDunya, etc.) et renvoie l'URL de son formulaire hébergé. Angular ne reçoit et
   * ne manipule jamais de numéro de carte — il ne fait que rediriger vers cette URL.
   */
  initiatePayment(paymentId: string): Observable<{ redirectUrl: string }> {
    return this.http.post<{ redirectUrl: string }>(`${this.apiUrl}/${paymentId}/checkout`, {});
  }
}
