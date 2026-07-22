import { ChangeDetectionStrategy, Component } from '@angular/core';

import { StudentCountWidgetComponent } from '../widgets/student-count-widget/student-count-widget.component';
import { SuccessRateWidgetComponent } from '../widgets/success-rate-widget/success-rate-widget.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [SuccessRateWidgetComponent, StudentCountWidgetComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminDashboardComponent {}
