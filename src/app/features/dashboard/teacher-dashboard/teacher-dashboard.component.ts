import { ChangeDetectionStrategy, Component } from '@angular/core';

import { MyCoursesWidgetComponent } from '../widgets/my-courses-widget/my-courses-widget.component';
import { PendingGradesWidgetComponent } from '../widgets/pending-grades-widget/pending-grades-widget.component';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [MyCoursesWidgetComponent, PendingGradesWidgetComponent],
  templateUrl: './teacher-dashboard.component.html',
  styleUrl: './teacher-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TeacherDashboardComponent {}
