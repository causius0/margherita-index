import type { Market } from '../data/markets.ts';
import { BASE_KEY } from '../data/markets.ts';
import { fmtNum, fmtSignedPct, esc } from '../lib/format.ts';
import { USD_PER_EUR } from '../data/fx.ts';

export type DisplayCcy = 'EUR' | 'USD';
export type SortKey = 'overUnderPct' | 'avgEur' | 'nCertified' | 'label';

/** Diverging bar geometry, in per cent of the track, for a shared zero line. */
function barScale(rows: Market[]): (v: number) => { left: number; width: number; zero: number } {
  const vals = rows.map((r) => r.overUnderPct ?? 0);
  const lo = Math.min(0, ...vals);
  const hi = Math.max(0, ...vals);
  const range = hi - lo || 1;
  const zero = (-lo / range) * 100;
  return (v) => {
    const w = (Math.abs(v) / range) * 100;
    return { left: v >= 0 ? zero : zero - w, width: Math.max(w, 0.6), zero };
  };
}

export function marketTable(rows: Market[], ccy: DisplayCcy, selected: string | null, sort: SortKey): string {
  const sym = ccy === 'EUR' ? '€' : '$';
  const conv = (eur: number | null) =>
    eur === null ? null : ccy === 'EUR' ? eur : eur * USD_PER_EUR;
  const scale = barScale(rows);
  const th = (key: SortKey | null, label: string, cls = '') =>
    key
      ? `<th scope="col" class="${cls}" aria-sort="${sort === key ? 'descending' : 'none'}"><button type="button" class="th-sort${sort === key ? ' on' : ''}" data-sort="${key}">${label}</button></th>`
      : `<th scope="col" class="${cls}">${label}</th>`;
  return `<table class="rank"><thead><tr>
    ${th('label', 'Market')}${th('avgEur', `Price (${ccy})`, 'r')}${th('overUnderPct', 'Against Naples', 'val-h')}${th('nCertified', 'Certified', 'r opt')}${th(null, 'Priced', 'r opt')}
  </tr></thead><tbody>${rows.length ? rows.map((x) => {
    const v = conv(x.avgEur);
    const p = x.overUnderPct ?? 0;
    const g = scale(p);
    const tone = x.key === BASE_KEY ? 'base' : p >= 0 ? 'over' : 'under';
    return `<tr data-key="${x.key}" tabindex="0" class="${selected === x.key ? 'sel' : ''}"${selected === x.key ? ' aria-selected="true"' : ''}>
      <td class="mkt">${esc(x.label)}${x.kind === 'city' ? ' <span class="kind">Italy</span>' : ''}</td>
      <td class="num r">${v !== null ? sym + fmtNum(v) : '<em>pending</em>'}</td>
      <td class="val"><span class="track" style="--zero:${g.zero.toFixed(2)}%"><span class="bar ${tone}" style="left:${g.left.toFixed(2)}%;width:${g.width.toFixed(2)}%"></span></span><span class="pct ${tone}">${fmtSignedPct(x.overUnderPct)}</span></td>
      <td class="num r opt">${x.nCertified}</td><td class="num r opt">${x.nPriced}</td></tr>`;
  }).join('') : '<tr class="none"><td colspan="5">No market matches that search.</td></tr>'}</tbody></table>`;
}
