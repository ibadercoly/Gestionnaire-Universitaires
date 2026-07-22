import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { AuthService } from '../../../core/auth/auth.service';
import { AdminDashboardComponent } from '../admin-dashboard/admin-dashboard.component';
import { StudentDashboardComponent } from '../student-dashboard/student-dashboard.component';
import { TeacherDashboardComponent } from '../teacher-dashboard/teacher-dashboard.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [AdminDashboardComponent, TeacherDashboardComponent, StudentDashboardComponent],
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private readonly authService = inject(AuthService);

  /** Priorité admin > teacher > student si l'utilisateur cumule plusieurs rôles. */
  protected readonly isAdmin = computed(() => this.authService.hasRole('admin'));
  protected readonly isTeacher = computed(() => this.authService.hasRole('teacher'));
}
