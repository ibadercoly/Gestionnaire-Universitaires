export type TeacherStatus = 'titulaire' | 'vacataire' | 'contractuel';

export const TEACHER_STATUS_LABELS: Record<TeacherStatus, string> = {
  titulaire: 'Titulaire',
  vacataire: 'Vacataire',
  contractuel: 'Contractuel'
};

export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  subjects: string[];
  status: TeacherStatus;
  /** Compte actif ou désactivé (cf. TeachersService.deactivateTeacher) — distinct du statut d'emploi. */
  active: boolean;
  createdAt: string;
}

export interface TeacherCreatePayload {
  firstName: string;
  lastName: string;
  email: string;
  subjects: string[];
  status: TeacherStatus;
}

export type TeacherUpdatePayload = TeacherCreatePayload;
