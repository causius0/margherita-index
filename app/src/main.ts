import './style.css';
import { BASE_EUR, BASE_KEY, computeMarkets, type Market } from './data/markets.ts';
import { header, hero, method, footer } from './components/chrome.ts';
import { marketTable, type DisplayCcy, type SortKey } from './components/table.ts';
import { detailPanel } from './components/detail.ts';
import { wageSection } from './components/wages.ts';
import { mountGlobe } from './components/globe.ts';
import { fmtSignedPct } from './lib/format.ts';

interface State {
  query: string;
  sort: SortKey;
  ccy: DisplayCcy;
  selected: string | null;
}

const params = new URLSearchParams(location.search);
const initialSelected = params.get('market');

const state: State = { query: '', sort: 'overUnderPct', ccy: 'EUR', selected: initialSelected ?? 'US' };
const markets = computeMarkets();
if (initialSelected && !markets.some((m) => m.key === initialSelected)) state.selected = 'US';
let globeNode: HTMLElement | null = null;

function visible(): Market[] {
  const q = state.query.trim().toLowerCase();
  const rows = markets.filter(
    (m) =>
      m.overUnderPct !== null &&
      (!q || m.label.toLowerCase().includes(q) || m.key.toLowerCase() === q),
  );
  return [...rows].sort((a, b) => {
    if (state.sort === 'label') return a.label.localeCompare(b.label);
    if (state.sort === 'nCertified') return b.nCertified - a.nCertified;
    const av = state.sort === 'avgEur' ? a.avgEur : a.overUnderPct;
    const bv = state.sort === 'avgEur' ? b.avgEur : b.overUnderPct;
    return (bv ?? -Infinity) - (av ?? -Infinity);
  });
}

function resultLine(): string {
  const priced = markets.filter((m) => m.overUnderPct !== null && m.key !== BASE_KEY);
  if (!priced.length) return '';
  const sorted = [...priced].sort((a, b) => (b.overUnderPct ?? 0) - (a.overUnderPct ?? 0));
  const top = sorted[0];
  const below = sorted.filter((m) => Math.round(m.overUnderPct ?? 0) < 0);
  const first = `<strong>${top.label}</strong> is the dearest, ${Math.round(top.overUnderPct ?? 0)}% above Naples.`;
  if (!below.length) {
    const close = sorted[sorted.length - 1];
    return `${first} Every market is dearer than Naples; the closest is <strong>${close.label}</strong> at ${fmtSignedPct(close.overUnderPct)}.`;
  }
  const low = below[below.length - 1];
  return below.length === 1
    ? `${first} <strong>${low.label}</strong> is the only market below it, at ${fmtSignedPct(low.overUnderPct)}.`
    : `${first} ${below.length} markets are below it; the cheapest is <strong>${low.label}</strong> at ${fmtSignedPct(low.overUnderPct)}.`;
}

function pricedCount(): number {
  return markets.filter((m) => m.avgEur !== null).length;
}

function render(): void {
  const rows = visible();
  const sel = markets.find((m) => m.key === state.selected);
  const shown = markets.filter((m) => m.overUnderPct !== null).length;
  document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  ${header()}
  <main>
  ${hero(pricedCount(), resultLine())}
  <section class="section" id="data"><div class="wrap grid">
    <div class="section-head"><h2>Valuation against Naples</h2>
      <p class="lede">A positive figure means a Margherita there converts to more euros than one in Naples
      (€${BASE_EUR.toFixed(2)}), so the currency reads as overvalued on pizza. ${shown} priced markets of ${markets.length} tracked;
      Italy is split into Naples, Rome and Milan.</p></div>
    <div class="rank-col">
      <div class="controls">
        <label class="field search"><span class="sr">Search markets</span><input id="q" type="search" placeholder="Search markets" value="${state.query.replace(/"/g, '&quot;')}"></label>
        <label class="field"><span class="sr">Sort by</span><select id="sort">
          <option value="overUnderPct"${state.sort === 'overUnderPct' ? ' selected' : ''}>Sort by valuation</option>
          <option value="avgEur"${state.sort === 'avgEur' ? ' selected' : ''}>Sort by price</option>
          <option value="nCertified"${state.sort === 'nCertified' ? ' selected' : ''}>Sort by certified count</option>
          <option value="label"${state.sort === 'label' ? ' selected' : ''}>Sort by name</option>
        </select></label>
        <div class="seg" role="group" aria-label="Price currency">
          <button type="button" data-ccy="EUR" aria-pressed="${state.ccy === 'EUR'}" class="${state.ccy === 'EUR' ? 'on' : ''}">EUR</button>
          <button type="button" data-ccy="USD" aria-pressed="${state.ccy === 'USD'}" class="${state.ccy === 'USD' ? 'on' : ''}">USD</button>
        </div>
      </div>
      <div class="table-scroll">${marketTable(rows, state.ccy, state.selected, state.sort)}</div>
      ${rows.length !== shown ? `<p class="count">Showing ${rows.length} of ${shown} priced markets.</p>` : ''}
    </div>
    <aside class="detail" id="detail" aria-live="polite">${detailPanel(sel)}</aside>
  </div></section>
  <section class="section" id="world"><div class="wrap grid">
    <div class="section-head"><h2>Where the priced pizzerias are</h2>
      <p class="lede">Countries shaded by valuation against Naples; each dot is a priced pizzeria. Drag to turn the globe,
      then select a country or a dot to open its market.</p></div>
    <div class="globe-col">
      <div id="globemap" aria-label="Globe shaded by valuation against Naples"></div>
      <div class="globe-legend" aria-hidden="true">
        <span class="ramp-key">Cheaper <i class="ramp"></i> Dearer than Naples</span>
        <span class="dot-key"><i class="dot"></i>Priced pizzeria</span>
      </div>
    </div>
  </div></section>
  ${wageSection(markets)}
  ${method()}
  </main>
  ${footer()}`;

  const q = document.querySelector<HTMLInputElement>('#q')!;
  q.addEventListener('input', () => {
    state.query = q.value;
    const pos = q.selectionStart;
    render();
    const nq = document.querySelector<HTMLInputElement>('#q')!;
    nq.focus();
    nq.setSelectionRange(pos, pos);
  });
  document.querySelector('#sort')!.addEventListener('change', (e) => {
    state.sort = (e.target as HTMLSelectElement).value as SortKey;
    render();
  });
  document.querySelectorAll('.seg button').forEach((b) =>
    b.addEventListener('click', () => {
      state.ccy = (b as HTMLElement).dataset.ccy as DisplayCcy;
      render();
    }));
  const pick = (key: string, fromMap = false): void => {
    state.selected = key;
    const url = new URL(location.href);
    url.searchParams.set('market', key);
    history.replaceState(null, '', url);
    render();
    if (fromMap || window.matchMedia('(max-width: 1023px)').matches) {
      document.querySelector('#detail')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  };
  document.querySelectorAll('tbody tr[data-key]').forEach((tr) => {
    const key = (tr as HTMLTableRowElement).dataset.key!;
    tr.addEventListener('click', () => pick(key));
    tr.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') {
        e.preventDefault();
        pick(key);
      }
    });
  });
  const sortBy = (key: string): void => {
    state.sort = key as SortKey;
    render();
  };
  document.querySelectorAll<HTMLButtonElement>('.th-sort').forEach((b) =>
    b.addEventListener('click', () => sortBy(b.dataset.sort!)));
  document.querySelector('#dclose')?.addEventListener('click', () => {
    state.selected = null;
    render();
  });

  if (!globeNode) {
    const el = document.querySelector<HTMLElement>('#globemap');
    if (el) {
      globeNode = el;
      el.innerHTML = '<p class="globe-loading">Loading map…</p>';
      // Mount only when scrolled near: the 3D chunk + map tiles are heavy.
      const io = new IntersectionObserver((entries, obs) => {
        if (!entries[0].isIntersecting) return;
        obs.disconnect();
        void mountGlobe(el, markets, (k) => pick(k, true))
          .then(() => el.querySelector('.globe-loading')?.remove())
          .catch(() => {
            globeNode = null; // retry on next render
            el.innerHTML = '<p class="globe-fallback">Map tiles failed to load. Every figure is in the table below.</p>';
          });
      }, { rootMargin: '300px' });
      io.observe(el);
    }
  } else {
    // Re-attach the live globe (with its WebGL context) instead of remounting.
    document.querySelector('#globemap')?.replaceWith(globeNode);
  }
}

render();
// The hero enters once; later re-renders (sorting, search, selection) must not replay it.
window.setTimeout(() => document.documentElement.classList.add('entered'), 900);
