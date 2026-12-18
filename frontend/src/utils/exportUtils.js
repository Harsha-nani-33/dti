import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const exportToCsv = (filename, headers, rows) => {
  const escapeCell = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(','))
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportTableToPdf = ({ title, subtitle, headers, rows, filename }) => {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

  doc.setFillColor(38, 86, 38);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 68, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('Eco-Friendly Crop Residue Management (Bio-Decomposer Portal)', 40, 28);
  doc.setFontSize(11);
  doc.text(title, 40, 48);

  doc.setTextColor(60, 60, 60);
  doc.setFontSize(9);
  doc.text(`${subtitle || ''}   |   Generated: ${new Date().toLocaleString()}`, 40, 86);

  autoTable(doc, {
    startY: 100,
    head: [headers],
    body: rows,
    styles: { fontSize: 8.5, cellPadding: 5 },
    headStyles: { fillColor: [47, 108, 46], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [243, 248, 242] }
  });

  doc.save(filename);
};
