export interface ScheduleSlot {
  id: string;
  courseName: string;
  teacherId: string;
  teacherName: string;
  room: string;
  /** 1 = lundi ... 7 = dimanche */
  dayOfWeek: number;
  /** Format "HH:mm" */
  startTime: string;
  /** Format "HH:mm" */
  endTime: string;
}

export type ScheduleSlotPayload = Omit<ScheduleSlot, 'id' | 'teacherName'>;

export const DAY_LABELS: Record<number, string> = {
  1: 'Lundi',
  2: 'Mardi',
  3: 'Mercredi',
  4: 'Jeudi',
  5: 'Vendredi',
  6: 'Samedi',
  7: 'Dimanche'
};
