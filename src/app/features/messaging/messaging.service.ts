import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Conversation } from './conversation.model';
import { Message } from './message.model';

@Injectable({ providedIn: 'root' })
export class MessagingService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/messaging`;

  /**
   * Ne prend volontairement aucun identifiant utilisateur en paramètre : le backend doit
   * déduire l'appelant de sa session (cookie HttpOnly) et ne renvoyer que ses propres
   * conversations. Un étudiant ne peut donc même pas tenter de demander celles d'un autre —
   * il n'y a pas de paramètre pour le faire côté frontend.
   */
  getConversations(): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(`${this.apiUrl}/conversations`);
  }

  getMessages(conversationId: string): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.apiUrl}/conversations/${conversationId}/messages`);
  }

  sendMessage(conversationId: string, content: string): Observable<Message> {
    return this.http.post<Message>(`${this.apiUrl}/conversations/${conversationId}/messages`, { content });
  }
}
