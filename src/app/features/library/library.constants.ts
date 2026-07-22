/**
 * Restrictions appliquées côté frontend pour un retour immédiat à l'utilisateur.
 * Le backend doit revalider ces mêmes règles : voir l'explication donnée dans la conversation
 * (un client HTTP direct contourne trivialement tout contrôle qui n'existerait que côté Angular).
 */
export const ACCEPTED_FILE_EXTENSIONS = ['.pdf', '.docx'];

export const ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
