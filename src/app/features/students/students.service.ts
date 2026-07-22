import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Student, StudentCreatePayload, StudentUpdatePayload } from './student.model';

export interface StudentsPage {
  items: Student[];
  total: number;
}

export interface StudentsQuery {
  search: string;
  page: number;
  pageSize: number;
}

/** Réservé admin : le backend doit rejeter (403) tout appelant non-admin, indépendamment de roleGuard côté frontend. */
@Injectable({ providedIn: 'root' })
export class StudentsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/students`;

  getStudents(query: StudentsQuery): Observable<StudentsPage> {
    let params = new HttpParams().set('page', query.page).set('pageSize', query.pageSize);
    if (query.search.trim()) {
      params = params.set('search', query.search.trim());
    }

    return this.http.get<StudentsPage>(this.apiUrl, { params });
  }

  getStudentById(studentId: string): Observable<Student> {
    return this.http.get<Student>(`${this.apiUrl}/${studentId}`);
  }

  createStudent(payload: StudentCreatePayload): Observable<Student> {
    return this.http.post<Student>(this.apiUrl, payload);
  }

  updateStudent(studentId: string, payload: StudentUpdatePayload): Observable<Student> {
    return this.http.put<Student>(`${this.apiUrl}/${studentId}`, payload);
  }

  deactivateStudent(studentId: string): Observable<Student> {
    return this.http.patch<Student>(`${this.apiUrl}/${studentId}/deactivate`, {});
  }
}
