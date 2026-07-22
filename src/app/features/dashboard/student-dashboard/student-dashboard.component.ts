import { ChangeDetectionStrategy, Component } from '@angular/core';

import { NotificationsWidgetComponent } from '../widgets/notifications-widget/notifications-widget.component';
import { UpcomingEvaluationsWidgetComponent } from '../widgets/upcoming-evaluations-widget/upcoming-evaluations-widget.component';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [UpcomingEvaluationsWidgetComponent, NotificationsWidgetComponent],
  templateUrl: './student-dashboard.component.html',
  styleUrl: './student-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentDashboardComponent {}
