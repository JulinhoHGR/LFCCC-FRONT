/**
 * Exports an array of row objects as a CSV file download.
 * Column order follows the keys of the first row.
 * Includes a UTF-8 BOM so Excel opens the file correctly.
 */
export function exportToCSV(rows: Record<string, string | number>[], filename: string): void {
  if (rows.length === 0) return;

  const headers = Object.keys(rows[0]);

  function escapeCell(val: string | number | undefined): string {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('\n') || str.includes('"')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ];

  // \uFEFF = UTF-8 BOM — ensures Excel reads accented characters correctly
  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
