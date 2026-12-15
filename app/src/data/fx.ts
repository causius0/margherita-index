// FX reference: ECB euro reference rates, 2026-12-14 (EUR base) + official non-ECB rates and labeled crosses.
// Units: foreign currency per 1 EUR (e.g. GBP 0.84 = 0.84 pounds buy one euro).
// Non-ECB sources: RUB from the Central Bank of Russia, RSD from the National Bank of Serbia,
// ARS from BCRA, COP via Banco de la Republica TRM x ECB EURUSD; pegs/indicatives are labeled.

export interface FxEntry {
  perEur: number;
  src: string;
}

export const FX_DATE = '2026-12-14';

export const FX: Record<string, FxEntry> = {
  EUR: { perEur: 1, src: 'base' },
  GBP: { perEur: 0.83538, src: 'ECB 2026-12-14' },
  USD: { perEur: 1.0754, src: 'ECB 2026-12-14' },
  CAD: { perEur: 1.5507, src: 'ECB 2026-12-14' },
  BRL: { perEur: 6.2002, src: 'ECB 2026-12-14' },
  CNY: { perEur: 7.1966, src: 'ECB 2026-12-14' },
  SEK: { perEur: 11.2915, src: 'ECB 2026-12-14' },
  DKK: { perEur: 7.4754, src: 'ECB 2026-12-14' },
  PLN: { perEur: 4.4663, src: 'ECB 2026-12-14' },
  CZK: { perEur: 24.515, src: 'ECB 2026-12-14' },
  HUF: { perEur: 368.15, src: 'ECB 2026-12-14' },
  RON: { perEur: 5.3487, src: 'ECB 2026-12-14' },
  AUD: { perEur: 1.6583, src: 'ECB 2026-12-14' },
  NZD: { perEur: 2.0043, src: 'ECB 2026-12-14' },
  NOK: { perEur: 10.7695, src: 'ECB 2026-12-14' },
  CHF: { perEur: 0.9306, src: 'ECB 2026-12-14' },
  RSD: { perEur: 117.7475, src: 'NBS middle rate 2026-12-14 (list #238)' },
  TRY: { perEur: 55.0944, src: 'ECB 2026-12-14' },
  JPY: { perEur: 174.07, src: 'ECB 2026-12-14' },
  KWD: { perEur: 0.3370, src: 'indicative (open.er-api cross 2026-12-15; KWD basket peg ~3.19 USD)' },
  THB: { perEur: 36.628, src: 'ECB 2026-12-14' },
  SGD: { perEur: 1.3968, src: 'ECB 2026-12-14' },
  MYR: { perEur: 4.4887, src: 'ECB 2026-12-14' },
  COP: { perEur: 3772, src: 'cross (ECB EURUSD 1.0754 x BanRep TRM 3507.07, 2026-12-14)' },
  CLP: { perEur: 1101, src: 'indicative (open.er-api cross 2026-12-15; BCCh/mindicador unreachable)' },
  ARS: { perEur: 1750.20, src: 'BCRA reference 2026-12-14 (EUR 1750.1976)' },
  AED: { perEur: 3.9494, src: 'cross (ECB EURUSD 1.0754 x 3.6725 peg)' },
  QAR: { perEur: 3.9145, src: 'cross (ECB EURUSD 1.0754 x 3.64 peg)' },
  RUB: { perEur: 89.8726, src: 'CBR official, in force 14 Dec 2026 (ECB suspended RUB)' },
};

export const USD_PER_EUR = FX['USD'].perEur;
