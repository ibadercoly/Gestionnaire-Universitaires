import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Teacher, TeacherCreatePayload, TeacherUpdatePayload } from './teacher.model';

export interface TeachersPage {
  items: Teacher[];
  total: number;
}

export interface TeachersQuery {
  page: number;
  pageSize: number;
}

/** Réservé admin : le backend doit rejeter (403) tout appelant non-admin, indépendamment de roleGuard côté frontend. */
@Injectable({ providedIn: 'root' })
export class TeachersService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/teachers`;

  getTeachers(query: TeachersQuery): Observable<TeachersPage> {
    const params = new HttpParams().set('page', query.page).set('pageSize', query.pageSize);
    return this.http.get<TeachersPage>(this.apiUrl, { params });
  }

  getTeacherById(teacherId: string): Observable<Teacher> {
    return this.http.get<Teacher>(`${this.apiUrl}/${teacherId}`);
  }

  createTeacher(payload: TeacherCreatePayload): Observable<Teacher> {
    return this.http.post<Teacher>(this.apiUrl, payload);
  }

  updateTeacher(teacherId: string, payload: TeacherUpdatePayload): Observable<Teacher> {
    return this.http.put<Teacher>(`${this.apiUrl}/${teacherId}`, payload);
  }

  deactivateTeacher(teacherId: string): Observable<Teacher> {
    return this.http.patch<Teacher>(`${this.apiUrl}/${teacherId}/deactivate`, {});
  }
}
