import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { homeRedirectGuard } from './core/guards/home-redirect.guard';
import { roleGuard } from './core/guards/role.guard';
import { HomePlaceholderComponent } from './core/home-placeholder.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [homeRedirectGuard],
    component: HomePlaceholderComponent
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent)
  },
  {
    // Toutes les routes authentifiées partagent le shell (toolbar + sidenav responsive) ;
    // authGuard est vérifié une fois ici, chaque enfant ne garde que son éventuel roleGuard.
    // loadComponent (et non component) : le shell embarque tout Angular Material/CDK, qui ne
    // doit jamais faire partie du bundle initial (chargé même pour un simple /login).
    path: '',
    loadComponent: () => import('./shell/shell.component').then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard/dashboard.component').then((m) => m.DashboardComponent)
      },
      {
        path: 'grades',
        loadComponent: () =>
          import('./features/grades/grade-list/grade-list.component').then((m) => m.GradeListComponent)
      },
      {
        path: 'grades/:studentId',
        loadComponent: () =>
          import('./features/grades/grade-list/grade-list.component').then((m) => m.GradeListComponent)
      },
      {
        path: 'grades/:id/edit',
        canActivate: [roleGuard(['teacher', 'admin'])],
        loadComponent: () =>
          import('./features/grades/grade-edit/grade-edit.component').then((m) => m.GradeEditComponent)
      },
      {
        path: 'schedule',
        loadComponent: () =>
          import('./features/schedule/schedule-list/schedule-list.component').then((m) => m.ScheduleListComponent)
      },
      {
        path: 'schedule/new',
        canActivate: [roleGuard('admin')],
        loadComponent: () =>
          import('./features/schedule/schedule-edit/schedule-edit.component').then((m) => m.ScheduleEditComponent)
      },
      {
        path: 'schedule/:id/edit',
        canActivate: [roleGuard('admin')],
        loadComponent: () =>
          import('./features/schedule/schedule-edit/schedule-edit.component').then((m) => m.ScheduleEditComponent)
      },
      {
        path: 'library',
        loadComponent: () => import('./features/library/library/library.component').then((m) => m.LibraryComponent)
      },
      {
        path: 'messaging',
        loadComponent: () =>
          import('./features/messaging/messaging/messaging.component').then((m) => m.MessagingComponent)
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('./features/payments/payments/payments.component').then((m) => m.PaymentsComponent)
      },
      {
        path: 'students',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('./features/students/students-list/students-list.component').then((m) => m.StudentsListComponent)
      },
      {
        path: 'students/new',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('./features/students/student-form/student-form.component').then((m) => m.StudentFormComponent)
      },
      {
        path: 'students/:id/edit',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('./features/students/student-form/student-form.component').then((m) => m.StudentFormComponent)
      },
      {
        path: 'teachers',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('./features/teachers/teachers-list/teachers-list.component').then((m) => m.TeachersListComponent)
      },
      {
        path: 'teachers/new',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('./features/teachers/teacher-form/teacher-form.component').then((m) => m.TeacherFormComponent)
      },
      {
        path: 'teachers/:id/edit',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('./features/teachers/teacher-form/teacher-form.component').then((m) => m.TeacherFormComponent)
      }
    ]
  }
];
