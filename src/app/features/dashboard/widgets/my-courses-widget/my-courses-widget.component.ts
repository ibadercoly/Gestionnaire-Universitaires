import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { TeacherCourse } from '../../dashboard.model';
import { DashboardService } from '../../dashboard.service';

@Component({
  selector: 'app-my-courses-widget',
  standalone: true,
  templateUrl: './my-courses-widget.component.html',
  styleUrl: './my-courses-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MyCoursesWidgetComponent {
  private readonly dashboardService = inject(DashboardService);

  readonly courses = signal<TeacherCourse[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  constructor() {
    this.dashboardService.getMyCourses().subscribe({
      next: (courses) => {
        this.courses.set(courses);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }
}
