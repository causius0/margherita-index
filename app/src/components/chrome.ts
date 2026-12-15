import { FX_DATE } from '../data/fx.ts';
import { BASE_EUR } from '../data/markets.ts';
import { fmtDate } from '../lib/format.ts';
import pkg from '../../package.json';

// Static editorial chrome: header, hero, method, footer.
export function header(): string {
  return `<header class="top"><div class="wrap top-in">
    <a class="skip-link" href="#data">Skip to the ranking</a>
    <a class="brand" href="#top" aria-label="Margherita Index, back to top"><span class="brand-mark" aria-hidden="true"></span>Margherita Index</a>
    <nav aria-label="Sections"><a href="#data">Ranking</a><a href="#world">Map</a><a href="#wages">Wages</a><a href="#method">Method</a></nav>
    <span class="fxdate">ECB rates, ${fmtDate(FX_DATE)}</span>
  </div></header>`;
}

export function hero(pricedCount: number, result: string): string {
  return `<section class="hero" id="top"><div class="wrap grid">
    <h1>The price of a Margherita in ${pricedCount} markets, set against Naples</h1>
    <div class="hero-text">
      <p class="sub">The Big Mac index method, applied to one pizza. Each figure is the mean menu price of a
      Margherita at pizzerias certified by the Associazione Verace Pizza Napoletana, converted at market
      exchange rates and compared with the Naples average of €${BASE_EUR.toFixed(2)}.</p>
      <p class="result">${result}</p>
    </div>
  </div></section>`;
}

export function method(): string {
  return `<section class="section" id="method"><div class="wrap grid">
    <div class="section-head"><h2>Method</h2>
      <p class="lede">How the figures are made, and where they stop being comparable.</p></div>
    <dl class="method-list">
      <div><dt>One product</dt><dd>A Margherita: tomato, fior di latte, basil and extra-virgin olive oil, from a certified pizzeria. The same dish everywhere, as the Big Mac is for burgers.</dd></div>
      <div><dt>Who counts</dt><dd>Only pizzerias in the AVPN directory (886 members) enter an average. Eccellenze Italiane and Ospitalità Italiana listings are recorded but never averaged.</dd></div>
      <div><dt>The market figure</dt><dd>The mean of every certified observation in that market. Italy enters as three cities: Naples, the base, plus Rome and Milan.</dd></div>
      <div><dt>Implied rate</dt><dd>The exchange rate that would make a Margherita cost the same as in Naples: the local price divided by €${BASE_EUR.toFixed(2)}.</dd></div>
      <div><dt>Valuation</dt><dd>The implied rate against the market rate, in per cent. A positive figure means the local price converts to more euros than the Naples price, so the currency reads as overvalued on pizza; a negative figure reads as undervalued.</dd></div>
      <div><dt>Wages</dt><dd>Mean monthly pay, with the median where a source gives one, over a 176-hour month. Every figure states whether it is gross or net.</dd></div>
      <div><dt>Limits</dt><dd>One product, no GDP adjustment, and thin coverage where few pizzerias are certified. Rents and wages move menu prices. Stale or third-party prices carry a Med or Low badge, never High.</dd></div>
    </dl>
  </div></section>`;
}

export function footer(): string {
  return `<footer><div class="wrap grid">
    <p class="foot-main">Base: Naples €${BASE_EUR.toFixed(2)}, the mean of Starita, Di Matteo and Sorbillo. Exchange rates:
    ECB reference rates of ${fmtDate(FX_DATE)}; other sources and crosses are labelled per market. Menu prices observed
    September 2026, seven re-checked in December 2026. Wages: UNECE, OECD and national statistics.</p>
    <p class="foot-side">Certification register: <a href="https://www.pizzanapoletana.org/en/associati">pizzanapoletana.org</a><br>
    By <a href="https://causio.xyz">Andrea Causio</a> · version ${pkg.version}</p>
  </div></footer>`;
}
