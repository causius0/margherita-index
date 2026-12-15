import type { Market } from '../data/markets.ts';
import { SALARIES, hoursToBuy, WORK_HOURS_PER_MONTH, type Salary } from '../data/salaries.ts';
import { fmtNum, esc } from '../lib/format.ts';

function salaryFor(m: Market): Salary | undefined {
  return SALARIES.find((s) => s.iso === (m.kind === 'city' ? 'IT' : m.iso));
}

function fmtTime(hours: number): string {
  const min = Math.round(hours * 60);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const r = min % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

/** Time at mean pay needed for one Margherita, per priced market. */
export function wageSection(markets: Market[]): string {
  const rows = markets
    .filter((m) => m.avgLocal !== null)
    .map((m) => ({ m, s: salaryFor(m)! }))
    .filter((x) => x.s && x.m.currency === x.s.currency)
    .map(({ m, s }) => ({ m, s, hours: hoursToBuy(m.avgLocal!, s) }))
    .sort((a, b) => a.hours - b.hours);
  const max = Math.max(...rows.map((r) => r.hours), 1);
  const sources = [...new Set(rows.flatMap((r) => (r.s.medianSource ? [r.s.source, r.s.medianSource] : [r.s.source])))];
  const fastest = rows[0];
  const slowest = rows[rows.length - 1];
  return `<section class="section" id="wages"><div class="wrap grid">
    <div class="section-head"><h2>Minutes of work for one Margherita</h2>
      <p class="lede">Mean monthly pay over a ${WORK_HOURS_PER_MONTH}-hour month, against the market’s average Margherita.
      ${fastest && slowest ? `It takes ${fmtTime(fastest.hours)} in ${esc(fastest.m.label)} and ${fmtTime(slowest.hours)} in ${esc(slowest.m.label)}.` : ''}
      Each pay figure says whether it is gross or net.</p></div>
    <div class="table-scroll wage-wrap"><table class="wagetable"><thead><tr>
      <th scope="col">Market</th><th scope="col" class="r opt">Margherita</th><th scope="col" class="r">Mean pay a month</th><th scope="col" class="r opt">Median a month</th><th scope="col" class="time-h">Time<span class="wide-only"> at mean pay</span></th>
    </tr></thead><tbody>${rows.map(({ m, s, hours }) => `<tr>
      <td class="mkt">${esc(m.label)}<span class="mob-sub num">${fmtNum(m.avgLocal)} ${m.currency} a Margherita</span></td>
      <td class="num r opt">${fmtNum(m.avgLocal)} ${m.currency}</td>
      <td class="num r">${fmtNum(s.meanMonthly, 0)} ${s.currency} <span class="basis">${s.basis}</span></td>
      <td class="num r opt">${s.medianMonthly !== undefined ? `${fmtNum(s.medianMonthly, 0)} ${s.currency} <span class="basis">${s.medianBasis ?? s.basis}</span>` : '—'}</td>
      <td class="time"><span class="ttrack" aria-hidden="true"><span class="tbar" style="width:${((hours / max) * 100).toFixed(1)}%"></span></span><span class="num">${fmtTime(hours)}</span></td>
    </tr>`).join('')}</tbody></table></div>
    <details class="sources"><summary>Wage sources (${sources.length})</summary>
      <ul>${sources.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </details>
  </div></section>`;
}
