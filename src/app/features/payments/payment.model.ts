export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Payment {
  id: string;
  studentId: string;
  studentName: string;
  /** Montant dans l'unité principale de la devise (ex. 150.00). */
  amount: number;
  /** Code devise ISO 4217 (ex. "XOF", "EUR"). */
  currency: string;
  status: PaymentStatus;
  description: string;
  /** Date ISO. */
  createdAt: string;
  /** Date ISO, absente tant que le paiement n'est pas confirmé par le prestataire. */
  paidAt?: string;
}
