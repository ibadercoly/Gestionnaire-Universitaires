export type RealtimeNotificationType = 'grade' | 'message';

export interface RealtimeNotification {
  id: string;
  type: RealtimeNotificationType;
  message: string;
  /** Date ISO. */
  createdAt: string;
}
