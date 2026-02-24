// Converts AppSheet "descripcion" to a formatted string ("tabla").
// - If descripcion is plain text -> returns normalized single line
// - If descripcion contains columns -> returns "por partida" formatted list
export function parseDescripcionToTabla(srcInput) {
  const src = srcInput ?? '';

  // Normaliza: \t literal -> tab, tab real -> "|", \n literal -> salto real
  let norm = String(src).replace(/\\t/g, '\t').replace(/\t/g, '|').replace(/\\n/g, '\n').trim();

  // Si NO hay separadores de columnas, es descripción simple
  if (!norm.includes('|')) {
    const single = norm.replace(/\s+/g, ' ').trim();
    return single;
  }

  // ----- Formato "por partida" -----
  const lines = norm.split(/\r?\n/).filter((l) => l.trim() !== '');

  // Si la primera línea es encabezado, sáltala
  let start = 0;
  if (lines[0] && /^cantidad\s*\|/i.test(lines[0])) start = 1;

  const addDollar = (s) => {
    const t = (s || '').trim();
    if (!t) return '';
    return t.startsWith('$') ? t : `$${t}`;
  };

  let out = '';
  let idx = 1;

  for (let i = start; i < lines.length; i++) {
    const cols = lines[i].split('|');
    const qty = (cols[0] || '').trim();
    const tipoI = (cols[1] || '').trim();
    const desc = (cols[2] || '').trim();
    const tipo = (cols[3] || '').trim();
    const pu = (cols[4] || '').trim();
    const tot = (cols[5] || '').trim();

    if (!qty && !desc) continue;

    out += `${idx}) ${tipoI ? `${tipoI} ` : ''}x${qty || '1'}\n`;
    out += `   Desc: ${desc}\n`;
    if (tipo) out += `   Tipo: ${tipo}\n`;
    if (pu || tot) {
      out += `   Unitario: ${pu ? addDollar(pu) : '-'} | Total: ${tot ? addDollar(tot) : '-'}\n`;
    }
    out += `\n`;
    idx++;
  }

  return out.trim();
}
