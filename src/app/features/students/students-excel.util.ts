import { Student } from './student.model';

/** xlsx est importé dynamiquement pour ne pas alourdir le chunk de students-list-component : le téléchargement ne se déclenche qu'au clic sur "Exporter". */
export async function exportStudentsToExcel(students: Student[]): Promise<void> {
  const XLSX = await import('xlsx');

  const rows = students.map((student) => ({
    Prénom: student.firstName,
    Nom: student.lastName,
    Email: student.email,
    Filière: student.program,
    Statut: student.active ? 'Actif' : 'Désactivé',
    "Date d'inscription": student.createdAt
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Étudiants');
  XLSX.writeFile(workbook, 'etudiants.xlsx');
}
