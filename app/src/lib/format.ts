// Number + string formatting helpers. Tabular numerals are enabled in CSS.

export function fmtNum(v: number | null, maxDigits = 2): string {
  if (v === null || Number.isNaN(v)) return '—';
  return v.toLocaleString('en-US', {
    maximumFractionDigits: maxDigits,
    minimumFractionDigits: 0,
  });
}

/** Signed whole per cent with a true minus sign: +211%, −3%. */
export function fmtSignedPct(v: number | null): string {
  if (v === null) return '—';
  const r = Math.round(v);
  return `${r > 0 ? '+' : r < 0 ? '−' : '±'}${Math.abs(r)}%`;
}

/** 2026-12-14 -> 14 Dec 2026 */
export function fmtDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}
