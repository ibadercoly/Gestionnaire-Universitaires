export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  /** Date ISO. */
  sentAt: string;
}
