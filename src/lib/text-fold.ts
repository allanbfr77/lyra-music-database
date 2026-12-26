/**
 * Accent-insensitive search helpers.
 * "joão", "joao" and "JOÃO" must match the same songs.
 */

const ACCENT_CLASS: Record<string, string> = {
  a: 'aAáàâãäåÁÀÂÃÄÅ',
  e: 'eEéèêëÉÈÊË',
  i: 'iIíìîïÍÌÎÏ',
  o: 'oOóòôõöÓÒÔÕÖ',
  u: 'uUúùûüÚÙÛÜ',
  c: 'cCçÇ',
  n: 'nNñÑ',
  y: 'yYýÿÝŸ',
};

/** Strips combining marks: "João" → "Joao", "ação" → "acao", "há" → "ha". */
export function foldAccents(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '');
}

/**
 * PostgreSQL `~*` pattern that matches the term with or without accents,
 * and treats any run of spaces/punctuation as interchangeable: a query
 * typed as "tua voz senhor" also matches "tua voz, senhor" in the text.
 */
export function accentInsensitivePattern(value: string): string {
  let pattern = '';
  let pendingSeparator = false;
  for (const char of value) {
    const base = foldAccents(char).toLowerCase();
    if (!base) continue;
    if (!/^[a-z0-9]$/.test(base)) {
      pendingSeparator = true;
      continue;
    }
    if (pendingSeparator && pattern) {
      pattern += '[[:space:][:punct:]]*';
    }
    pendingSeparator = false;
    const group = ACCENT_CLASS[base];
    pattern += group ? `[${group}]` : base;
  }
  return pattern;
}

/** PostgREST `or` filter: column.imatch."pattern" for each column. */
export function accentInsensitiveOr(columns: string[], value: string): string | null {
  const pattern = accentInsensitivePattern(value);
  if (!pattern || columns.length === 0) return null;
  const quoted = `"${pattern.replace(/"/g, '""')}"`;
  return columns.map((column) => `${column}.imatch.${quoted}`).join(',');
}
