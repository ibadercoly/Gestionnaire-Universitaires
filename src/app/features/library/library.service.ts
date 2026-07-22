import { HttpClient, HttpEvent } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { LibraryDocument } from './document.model';

@Injectable({ providedIn: 'root' })
export class LibraryService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/library`;

  getDocuments(): Observable<LibraryDocument[]> {
    return this.http.get<LibraryDocument[]>(this.apiUrl);
  }

  /** `reportProgress`/`observe: 'events'` exposent les événements HttpEventType.UploadProgress pour la barre de progression. */
  upload(file: File, courseName: string): Observable<HttpEvent<LibraryDocument>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('courseName', courseName);

    return this.http.post<LibraryDocument>(`${this.apiUrl}/upload`, formData, {
      reportProgress: true,
      observe: 'events'
    });
  }

  download(documentId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${documentId}/download`, { responseType: 'blob' });
  }
}