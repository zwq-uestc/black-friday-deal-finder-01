// One deal card: the brand plate, the cut badge, the title, both prices, the
// saving, the verdict and the minute the store showed that price.

import { checkedClock, escapeHtml, percentOff, usd, savings } from './format.js';
import { glyphFor } from './icons.js';
import { verdictBadge } from './verdicts.js';

const TINTS = {
  'TV & Audio': 'var(--tint-audio)',
  Computing: 'var(--tint-computing)',
  Gaming: 'var(--tint-gaming)',
  'Home & Kitchen': 'var(--tint-kitchen)',
  'Smart Home': 'var(--tint-home)',
  'Toys & Kids': 'var(--tint-toys)',
  Beauty: 'var(--tint-beauty)',
  Fashion: 'var(--tint-fashion)',
  Shoes: 'var(--tint-shoes)',
};

export function dealCard(deal) {
  const cut = percentOff(deal);
  const tone = TINTS[deal.category] ?? 'var(--tint-default)';
  return `<li class="card" style="--tint:${tone}">
  <div class="card__art">
    <span class="card__brand">${escapeHtml(deal.brand)}</span>
    <span class="card__glyph" aria-hidden="true">${glyphFor(deal.category)}</span>
    <span class="card__cut">&minus;${cut}%</span>
  </div>
  <div class="card__body">
    <p class="card__tag"><span>${escapeHtml(deal.category)}</span><span>${escapeHtml(deal.store)}</span></p>
    <h3 class="card__title"><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
    <p class="card__prices">
      <span class="card__now">${usd(deal.price)}</span>
      <s class="card__was">${usd(deal.was)}</s>
      <span class="card__save">save ${usd(savings(deal))}</span>
    </p>
  </div>
  <div class="card__foot">
    ${verdictBadge(deal)}
    <a class="card__out" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(deal.store)} &nearr;</a>
    <span class="card__when">${checkedClock(deal.checked)}</span>
  </div>
</li>`;
}

export function cardGrid(deals) {
  return `<ul class="grid">${deals.map(dealCard).join('')}</ul>`;
}
