import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { Payment, PaymentStatus } from '../payment.model';
import { PaymentsService } from '../payments.service';

const STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'En attente',
  paid: 'Payé',
  failed: 'Échoué',
  refunded: 'Remboursé'
};

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PaymentsComponent {
  private readonly authService = inject(AuthService);
  private readonly paymentsService = inject(PaymentsService);
  private readonly route = inject(ActivatedRoute);

  readonly isAdmin = computed(() => this.authService.hasRole('admin'));

  readonly payments = signal<Payment[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal(false);

  readonly checkoutError = signal<string | null>(null);
  readonly initiatingPaymentId = signal<string | null>(null);

  /**
   * Statut de retour après redirection depuis le formulaire hébergé du prestataire. Le paramètre
   * `payment` de l'URL de retour est défini par nous côté configuration du checkout (indépendant
   * du prestataire choisi), pas par le prestataire lui-même.
   */
  readonly returnStatus = signal<'success' | 'cancelled' | null>(null);

  constructor() {
    const status = this.route.snapshot.queryParamMap.get('payment');
    if (status === 'success' || status === 'cancelled') {
      this.returnStatus.set(status);
    }

    this.fetchPayments();
  }

  statusLabel(status: PaymentStatus): string {
    return STATUS_LABELS[status];
  }

  private fetchPayments(): void {
    this.loading.set(true);
    this.loadError.set(false);

    const payments$ = this.isAdmin() ? this.paymentsService.getAllPayments() : this.paymentsService.getMyPayments();

    payments$.subscribe({
      next: (payments) => {
        this.payments.set(payments);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      }
    });
  }

  payNow(payment: Payment): void {
    this.checkoutError.set(null);
    this.initiatingPaymentId.set(payment.id);

    this.paymentsService.initiatePayment(payment.id).subscribe({
      next: ({ redirectUrl }) => {
        window.location.href = redirectUrl;
      },
      error: () => {
        this.checkoutError.set('Impossible de démarrer le paiement. Veuillez réessayer.');
        this.initiatingPaymentId.set(null);
      }
    });
  }
}
