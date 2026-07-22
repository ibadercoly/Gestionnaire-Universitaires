export interface UpcomingEvaluation {
  id: string;
  courseName: string;
  type: string;
  date: string;
}

export interface DashboardNotification {
  id: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface TeacherCourse {
  id: string;
  courseName: string;
  studentCount: number;
}

export interface PendingGradeEntry {
  id: string;
  courseName: string;
  evaluationDate: string;
  studentsToGrade: number;
}

export interface ProgramSuccessRate {
  programName: string;
  successRatePercent: number;
}

export interface StudentCountSummary {
  totalStudents: number;
  byProgram: { programName: string; count: number }[];
}
