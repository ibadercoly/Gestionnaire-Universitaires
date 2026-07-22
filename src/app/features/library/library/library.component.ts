import { HttpEventType } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../../core/auth/auth.service';
import { LibraryDocument } from '../document.model';
import { ACCEPTED_FILE_EXTENSIONS, ACCEPTED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from '../library.constants';
import { LibraryService } from '../library.service';

function formatFileSize(bytes: number): string {
  const megabytes = bytes / (1024 * 1024);
  return megabytes >= 1 ? `${megabytes.toFixed(1)} Mo` : `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './library.component.html',
  styleUrl: './library.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LibraryComponent {
  private readonly authService = inject(AuthService);
  private readonly libraryService = inject(LibraryService);

  protected readonly acceptAttribute = ACCEPTED_FILE_EXTENSIONS.join(',');
  protected readonly formatFileSize = formatFileSize;

  /** Seuls teacher et admin peuvent uploader ; student ne voit que la consultation/téléchargement. */
  readonly canUpload = computed(() => this.authService.hasRole('teacher') || this.authService.hasRole('admin'));

  readonly documents = signal<LibraryDocument[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal(false);

  readonly courseName = signal('');
  readonly selectedFile = signal<File | null>(null);
  readonly uploadError = signal<string | null>(null);
  readonly uploading = signal(false);
  readonly uploadProgress = signal<number | null>(null);

  readonly downloadingId = signal<string | null>(null);
  readonly downloadError = signal<string | null>(null);

  constructor() {
    this.fetchDocuments();
  }

  private fetchDocuments(): void {
    this.loading.set(true);
    this.loadError.set(false);

    this.libraryService.getDocuments().subscribe({
      next: (documents) => {
        this.documents.set(documents);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.uploadError.set(null);
    this.selectedFile.set(null);

    if (!file) {
      return;
    }

    const validationError = this.validateFile(file);
    if (validationError) {
      this.uploadError.set(validationError);
      input.value = '';
      return;
    }

    this.selectedFile.set(file);
  }

  private validateFile(file: File): string | null {
    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    const hasAcceptedExtension = ACCEPTED_FILE_EXTENSIONS.includes(extension);
    const hasAcceptedMimeType = !file.type || ACCEPTED_MIME_TYPES.includes(file.type);

    if (!hasAcceptedExtension || !hasAcceptedMimeType) {
      return 'Seuls les fichiers .pdf et .docx sont acceptés.';
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return 'Le fichier dépasse la taille maximale autorisée (10 Mo).';
    }

    return null;
  }

  onUpload(): void {
    const file = this.selectedFile();
    if (!file || !this.courseName().trim()) {
      this.uploadError.set('Sélectionnez un fichier et indiquez le cours associé.');
      return;
    }

    this.uploading.set(true);
    this.uploadError.set(null);
    this.uploadProgress.set(0);

    this.libraryService.upload(file, this.courseName().trim()).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.uploadProgress.set(Math.round((event.loaded / event.total) * 100));
          return;
        }

        if (event.type === HttpEventType.Response && event.body) {
          const uploadedDocument = event.body;
          this.documents.update((documents) => [uploadedDocument, ...documents]);
          this.selectedFile.set(null);
          this.courseName.set('');
          this.uploading.set(false);
          this.uploadProgress.set(null);
        }
      },
      error: () => {
        this.uploadError.set("L'envoi du fichier a échoué. Veuillez réessayer.");
        this.uploading.set(false);
        this.uploadProgress.set(null);
      }
    });
  }

  onDownload(doc: LibraryDocument): void {
    this.downloadError.set(null);
    this.downloadingId.set(doc.id);

    this.libraryService.download(doc.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = doc.fileName;
        anchor.click();
        URL.revokeObjectURL(url);
        this.downloadingId.set(null);
      },
      error: () => {
        this.downloadError.set('Le téléchargement a échoué. Veuillez réessayer.');
        this.downloadingId.set(null);
      }
    });
  }
}
