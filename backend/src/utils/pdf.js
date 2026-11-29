import { AppError } from './errors.js';

function ascii(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '?')
    .replace(/[()\\]/g, '\\$&');
}

export function createPdf(title, lines) {
  const rows = [title, ...lines].map(ascii);
  const chunks = [];
  for (let index = 0; index < rows.length; index += 48) chunks.push(rows.slice(index, index + 48));
  const pageChunks = chunks.length ? chunks : [[]];
  const objects = [];
  const pageIds = pageChunks.map((_, index) => 4 + index * 2);
  const fontId = 4 + pageChunks.length * 2;
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  pageChunks.forEach((pageLines, index) => {
    const pageId = pageIds[index];
    const streamId = pageId + 1;
    const commands = ['BT', '/F1 10 Tf', '50 790 Td', '14 TL'];
    for (const line of pageLines) {
      commands.push(`(${line.slice(0, 110)}) Tj`, 'T*');
    }
    commands.push('ET');
    const stream = commands.join('\n');
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${streamId} 0 R >>`;
    objects[streamId] = `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`;
  });
  objects[fontId] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';

  let output = '%PDF-1.4\n';
  const offsets = [0];
  for (let index = 1; index < objects.length; index++) {
    offsets[index] = Buffer.byteLength(output, 'binary');
    output += `${index} 0 obj\n${objects[index]}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(output, 'binary');
  output += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let index = 1; index < objects.length; index++) {
    output += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  }
  output += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(output, 'binary');
}

export function sendPdf(res, filename, buffer) {
  if (buffer.length > 10 * 1024 * 1024) {
    throw new AppError(422, 'REPORT_TOO_LARGE', 'El PDF generado supera el máximo permitido de 10 MB');
  }
  res.type('application/pdf');
  res.set('Content-Disposition', `attachment; filename="${filename}"`);
  return res.send(buffer);
}
