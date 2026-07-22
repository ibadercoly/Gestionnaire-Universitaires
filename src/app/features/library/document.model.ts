export interface LibraryDocument {
  id: string;
  fileName: string;
  /** Taille en octets. */
  fileSize: number;
  mimeType: string;
  courseName: string;
  uploadedByName: string;
  /** Date ISO. */
  uploadedAt: string;
}
