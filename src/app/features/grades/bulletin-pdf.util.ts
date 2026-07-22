import type JsPDF from 'jspdf';

import { Grade } from './grade.model';

/**
 * jspdf/jspdf-autotable sont importés dynamiquement pour ne pas alourdir le chunk de
 * grade-list-component (jsPDF embarque des dépendances lourdes comme html2canvas) : le
 * téléchargement ne se déclenche qu'au moment réel de l'export, pas à chaque visite de la page.
 */
export async function generateBulletinPdf(studentLabel: string, grades: Grade[]): Promise<JsPDF> {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable')
  ]);

  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text('Bulletin de notes', 14, 18);

  doc.setFontSize(11);
  doc.text(`Étudiant : ${studentLabel}`, 14, 26);
  doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 14, 32);

  autoTable(doc, {
    startY: 38,
    head: [['Matière', 'Note', 'Date', 'Commentaire']],
    body: grades.map((grade) => [grade.courseName, `${grade.value} / ${grade.maxValue}`, grade.date, grade.comment ?? ''])
  });

  return doc;
}
