import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  DashboardNotification,
  PendingGradeEntry,
  ProgramSuccessRate,
  StudentCountSummary,
  TeacherCourse,
  UpcomingEvaluation
} from './dashboard.model';

/**
 * Une méthode par widget, chacune sur son propre endpoint : chaque widget vérifie ainsi son
 * propre droit d'accès via l'API. Comme pour les notes/l'emploi du temps/la messagerie, les
 * endpoints student/teacher sont scopés à l'appelant authentifié (session), sans identifiant
 * transmis par le frontend ; les endpoints admin sont des agrégats globaux légitimes.
 */
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/dashboard`;

  getUpcomingEvaluations(): Observable<UpcomingEvaluation[]> {
    return this.http.get<UpcomingEvaluation[]>(`${this.apiUrl}/student/upcoming-evaluations`);
  }

  getNotifications(): Observable<DashboardNotification[]> {
    return this.http.get<DashboardNotification[]>(`${this.apiUrl}/student/notifications`);
  }

  getMyCourses(): Observable<TeacherCourse[]> {
    return this.http.get<TeacherCourse[]>(`${this.apiUrl}/teacher/courses`);
  }

  getPendingGrades(): Observable<PendingGradeEntry[]> {
    return this.http.get<PendingGradeEntry[]>(`${this.apiUrl}/teacher/pending-grades`);
  }

  getSuccessRateByProgram(): Observable<ProgramSuccessRate[]> {
    return this.http.get<ProgramSuccessRate[]>(`${this.apiUrl}/admin/success-rate`);
  }

  getStudentCount(): Observable<StudentCountSummary> {
    return this.http.get<StudentCountSummary>(`${this.apiUrl}/admin/student-count`);
  }
}
