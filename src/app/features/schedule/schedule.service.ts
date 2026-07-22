import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ScheduleSlot, ScheduleSlotPayload } from './schedule-slot.model';

@Injectable({ providedIn: 'root' })
export class ScheduleService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/schedule`;

  getScheduleForStudent(studentId: string): Observable<ScheduleSlot[]> {
    return this.http.get<ScheduleSlot[]>(this.apiUrl, { params: { studentId } });
  }

  getScheduleForTeacher(teacherId: string): Observable<ScheduleSlot[]> {
    return this.http.get<ScheduleSlot[]>(this.apiUrl, { params: { teacherId } });
  }

  /** Réservé à l'admin : l'emploi du temps complet, tous enseignants/salles confondus. */
  getFullSchedule(): Observable<ScheduleSlot[]> {
    return this.http.get<ScheduleSlot[]>(`${this.apiUrl}/all`);
  }

  createSlot(payload: ScheduleSlotPayload): Observable<ScheduleSlot> {
    return this.http.post<ScheduleSlot>(this.apiUrl, payload);
  }

  updateSlot(id: string, payload: ScheduleSlotPayload): Observable<ScheduleSlot> {
    return this.http.put<ScheduleSlot>(`${this.apiUrl}/${id}`, payload);
  }
}
