export interface Conversation {
  id: string;
  participantName: string;
  participantRole: string;
  lastMessagePreview: string;
  lastMessageAt: string;
  unreadCount: number;
}
