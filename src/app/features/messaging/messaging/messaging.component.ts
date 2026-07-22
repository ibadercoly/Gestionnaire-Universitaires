import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Conversation } from '../conversation.model';
import { MessagingSocketService } from '../messaging-socket.service';
import { MessagingService } from '../messaging.service';
import { Message } from '../message.model';

@Component({
  selector: 'app-messaging',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './messaging.component.html',
  styleUrl: './messaging.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MessagingComponent {
  private readonly messagingService = inject(MessagingService);
  private readonly socketService = inject(MessagingSocketService);
  private readonly destroyRef = inject(DestroyRef);

  readonly conversations = signal<Conversation[]>([]);
  readonly conversationsLoading = signal(true);
  readonly conversationsError = signal(false);

  readonly selectedConversationId = signal<string | null>(null);
  readonly selectedConversation = computed(
    () => this.conversations().find((conversation) => conversation.id === this.selectedConversationId()) ?? null
  );

  readonly messages = signal<Message[]>([]);
  readonly messagesLoading = signal(false);
  readonly messagesError = signal(false);

  readonly draft = signal('');
  readonly sending = signal(false);

  constructor() {
    this.fetchConversations();

    this.socketService.connect();
    this.destroyRef.onDestroy(() => this.socketService.disconnect());

    effect(() => {
      const message = this.socketService.incomingMessage();
      if (message) {
        this.handleIncomingMessage(message);
      }
    });
  }

  private fetchConversations(): void {
    this.conversationsLoading.set(true);
    this.conversationsError.set(false);

    this.messagingService.getConversations().subscribe({
      next: (conversations) => {
        this.conversations.set(conversations);
        this.conversationsLoading.set(false);
      },
      error: () => {
        this.conversationsError.set(true);
        this.conversationsLoading.set(false);
      }
    });
  }

  selectConversation(conversationId: string): void {
    this.selectedConversationId.set(conversationId);
    this.messages.set([]);
    this.messagesLoading.set(true);
    this.messagesError.set(false);

    this.conversations.update((conversations) =>
      conversations.map((conversation) =>
        conversation.id === conversationId ? { ...conversation, unreadCount: 0 } : conversation
      )
    );

    this.messagingService.getMessages(conversationId).subscribe({
      next: (messages) => {
        this.messages.set(messages);
        this.messagesLoading.set(false);
      },
      error: () => {
        this.messagesError.set(true);
        this.messagesLoading.set(false);
      }
    });
  }

  sendMessage(): void {
    const conversationId = this.selectedConversationId();
    const content = this.draft().trim();
    if (!conversationId || !content) {
      return;
    }

    this.sending.set(true);

    this.messagingService.sendMessage(conversationId, content).subscribe({
      next: (message) => {
        this.appendMessageIfNew(message);
        this.draft.set('');
        this.sending.set(false);
      },
      error: () => {
        this.sending.set(false);
      }
    });
  }

  private handleIncomingMessage(message: Message): void {
    if (message.conversationId === this.selectedConversationId()) {
      this.appendMessageIfNew(message);
      return;
    }

    this.conversations.update((conversations) =>
      conversations.map((conversation) =>
        conversation.id === message.conversationId
          ? {
              ...conversation,
              lastMessagePreview: message.content,
              lastMessageAt: message.sentAt,
              unreadCount: conversation.unreadCount + 1
            }
          : conversation
      )
    );
  }

  /** Évite un doublon si un message envoyé revient aussi via le WebSocket (écho serveur). */
  private appendMessageIfNew(message: Message): void {
    this.messages.update((messages) =>
      messages.some((existing) => existing.id === message.id) ? messages : [...messages, message]
    );
  }
}
