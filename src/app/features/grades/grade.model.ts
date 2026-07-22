export interface Grade {
  id: string;
  studentId: string;
  courseName: string;
  value: number;
  maxValue: number;
  date: string;
  comment?: string;
}
