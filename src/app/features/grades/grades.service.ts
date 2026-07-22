import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Grade } from './grade.model';

export interface GradeUpdatePayload {
  value: number;
  comment?: string;
}

@Injectable({ providedIn: 'root' })
export class GradesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/grades`;

  getGradesForStudent(studentId: string): Observable<Grade[]> {
    return this.http.get<Grade[]>(this.apiUrl, { params: { studentId } });
  }

  getGradeById(gradeId: string): Observable<Grade> {
    return this.http.get<Grade>(`${this.apiUrl}/${gradeId}`);
  }

  updateGrade(gradeId: string, payload: GradeUpdatePayload): Observable<Grade> {
    return this.http.patch<Grade>(`${this.apiUrl}/${gradeId}`, payload);
  }
}
