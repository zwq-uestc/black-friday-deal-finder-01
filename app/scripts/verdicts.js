// The honesty signal: four verdicts a deal can carry, what each one means, the
// evidence sentence shown next to it, and the fact rows the deal page prints.
// A deal is only called a true low when the check found proof for it; anything
// unproven is called routine.

import { usd } from './format.js';

export const VERDICTS = {
  low: {
    code: 'low',
    label: 'Lowest seen',
    tone: 'good',
    meaning:
      'The store\u2019s own page makes the claim (Dell prints "Lowest Price of the Year"), or the maker\u2019s own store was read asking more for the same model today.',
  },
  real: {
    code: 'real',
    label: 'Strong price',
    tone: 'good',
    meaning:
      'The page charges far below the price it strikes: 50% or more off, or 40% or more where the struck price is the maker\u2019s MSRP or the store\u2019s own estimated value. The cut is computed from the two prices the page shows.',
  },
  typical: {
    code: 'typical',
    label: 'Routine sale',
    tone: 'warn',
    meaning:
      'A genuine markdown, but a modest one next to the deepest cuts on the board: worth having if you need the model now, not a once-a-year low.',
  },
  inflated: {
    code: 'inflated',
    label: 'Inflated base',
    tone: 'bad',
    meaning:
      'The struck price is above what the maker\u2019s own store asks for the same model today, so the badge percentage rests on a base nobody is charging.',
  },
};

export const VERDICT_ORDER = ['low', 'real', 'typical', 'inflated'];

export function verdictOf(deal) {
  return VERDICTS[deal.verdict] ?? VERDICTS.typical;
}

export function verdictBadge(deal) {
  const verdict = verdictOf(deal);
  return `<span class="verdict" data-verdict="${verdict.code}">${verdict.label}</span>`;
}

export function factRows(deal) {
  const rows = [
    { label: 'Sale price on the page', value: usd(deal.price) },
    { label: 'Struck regular price', value: usd(deal.was) },
    { label: 'What the struck price is', value: deal.wasLabel ?? 'the struck price the page shows' },
    { label: 'Stock when read', value: deal.inStock === false ? 'Check the page' : 'In stock' },
  ];
  if (deal.promo) rows.push({ label: 'Badge on the page', value: deal.promo });
  if (deal.savings) rows.push({ label: 'Saving the page prints', value: deal.savings });
  return rows;
}

export function verdictCard(deal) {
  const verdict = verdictOf(deal);
  const rows = factRows(deal)
    .map((check) => `<dt>${check.label}</dt><dd>${check.value}</dd>`)
    .join('');
  return `<section class="vcard" data-verdict="${verdict.code}" aria-label="Is it really a deal?">
  <h2>Is it really a deal? &middot; ${verdict.label}</h2>
  <p>${deal.verdictNote}</p>
  ${rows ? `<dl>${rows}</dl>` : ''}
</section>`;
}
