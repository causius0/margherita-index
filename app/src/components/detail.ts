import type { Market } from '../data/markets.ts';
import { observationsFor, membersFor, BASE_EUR, BASE_KEY } from '../data/markets.ts';
import { FX } from '../data/fx.ts';
import { fmtNum, fmtSignedPct, fmtDate, esc } from '../lib/format.ts';

const CONF_LABEL: Record<string, string> = { HIGH: 'High', MED: 'Med', LOW: 'Low' };

function summary(m: Market): string {
  if (m.avgLocal === null) {
    return `No menu price observed yet. ${m.nCertified} certified ${m.nCertified === 1 ? 'pizzeria is' : 'pizzerias are'} listed here.`;
  }
  const n = `${m.nPriced} priced ${m.nPriced === 1 ? 'pizzeria' : 'pizzerias'}`;
  const price = m.currency === 'EUR' ? `€${fmtNum(m.avgLocal)}` : `${fmtNum(m.avgLocal)} ${m.currency}`;
  const eur = m.currency === 'EUR' ? '' : `, or €${fmtNum(m.avgEur)} at the market rate`;
  if (m.key === BASE_KEY) return `A Margherita averages ${price} across ${n}. This is the base every other market is measured against.`;
  const pct = m.overUnderPct ?? 0;
  const rel = Math.round(pct) === 0 ? 'level with Naples' : `${Math.abs(Math.round(pct))}% ${pct > 0 ? 'above' : 'below'} Naples`;
  return `A Margherita averages ${price} across ${n}${eur}: ${rel}.`;
}

export function detailPanel(m: Market | undefined): string {
  if (!m) return '<p class="empty">Select a market in the ranking or on the map to see its prices and sources.</p>';
  const obs = observationsFor(m.key);
  const members = membersFor(m);
  const fx = m.currency && FX[m.currency] ? FX[m.currency] : null;
  const tone = m.key === BASE_KEY ? 'base' : (m.overUnderPct ?? 0) >= 0 ? 'over' : 'under';
  const rates = fx && m.currency !== 'EUR'
    ? `<dl class="facts">
        ${m.avgLocal !== null ? `<div><dt>Implied rate</dt><dd class="num">€1 = ${fmtNum(m.avgLocal / BASE_EUR)} ${m.currency}</dd></div>` : ''}
        <div><dt>Market rate</dt><dd class="num">€1 = ${fmtNum(fx.perEur)} ${m.currency}</dd></div>
        <div><dt>Rate source</dt><dd>${esc(fx.src)}</dd></div>
      </dl>`
    : '';
  return `<div class="detail-head">
      <h2>${esc(m.label)} <span class="code">${m.key}</span></h2>
      <button id="dclose" type="button" aria-label="Close market panel">×</button>
    </div>
    ${m.overUnderPct !== null ? `<p class="detail-val ${tone}">${fmtSignedPct(m.overUnderPct)}</p>` : ''}
    <p class="summary">${summary(m)}</p>
    ${rates}
    <h3>Menu prices</h3>
    ${obs.length ? `<ul class="obs">${obs.map(({ p, o }) => `<li>
      <p class="obs-name">${esc(p.name)} <span class="conf ${o.confidence}" title="${o.confidence} confidence">${CONF_LABEL[o.confidence]}</span>${o.includeInAverage === false ? ' <em>not in average</em>' : ''}</p>
      <p class="obs-meta"><span class="num">${o.price.toLocaleString()} ${o.currency}</span> · ${esc(p.city)} · observed ${fmtDate(o.observedAt)}${o.note ? `<br>${esc(o.note)}` : ''}</p>
      <p class="obs-links">${o.sourceUrl ? `<a href="${o.sourceUrl}" target="_blank" rel="noreferrer">Menu source</a>` : `<span>${esc(o.source)}</span>`}${p.website ? ` · <a href="${p.website}" target="_blank" rel="noreferrer">Website</a>` : ''} · <a href="${p.certification.certUrl}" target="_blank" rel="noreferrer">${p.certification.source}${p.certification.memberNumber ? ' #' + p.certification.memberNumber : ''} listing</a></p>
    </li>`).join('')}</ul>` : '<p class="muted-p">No menu price observed yet.</p>'}
    <details class="census"><summary>Certified pizzerias (${members.length})</summary>
      <ul>${members.map((x) => `<li>${esc(x.name)}, ${esc(x.city)} <a href="${x.url}" target="_blank" rel="noreferrer">#${x.number}</a></li>`).join('')}</ul>
    </details>`;
}
