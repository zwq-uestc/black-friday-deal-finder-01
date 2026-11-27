// The full ranking: every deal on the board ordered by how far below its struck
// price it sits, with the store, both prices and the minute of the check.

import { checkedClock, escapeHtml, percentOff, usd } from './format.js';
import { VERDICTS } from './verdicts.js';

export function render({ board }) {
  const topCut = Math.max(...board.ranked.map((deal) => percentOff(deal)), 1);
  const rows = board.ranked
    .map((deal, index) => {
      const cut = percentOff(deal);
      return `<li>
  <span class="rank__no">${String(index + 1).padStart(2, '0')}</span>
  <span class="rank__name"><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a><span>${escapeHtml(deal.store)} &middot; ${escapeHtml(deal.category)} &middot; ${VERDICTS[deal.verdict]?.label ?? 'Sale'} &middot; checked ${checkedClock(deal.checked)}</span></span>
  <span class="rank__bar"><i style="width:${Math.round((cut / topCut) * 100)}%"></i></span>
  <span class="rank__cut">&minus;${cut}%</span>
  <span class="rank__price">${usd(deal.price)}<s>${usd(deal.was)}</s></span>
</li>`;
    })
    .join('');

  return `<section class="wrap">
  <div class="section__head" style="padding-top:26px">
    <div>
      <p class="eyebrow">Ranked by the cut &middot; highest first</p>
      <h2>Biggest drops</h2>
    </div>
    <p>All ${board.deals.length} deals on the board by percentage off the struck regular price. Ties fall to the cheaper item, because a cut on a $69 gadget is easier to act on than the same cut on a $2,000 one.</p>
  </div>
  <ol class="rank">${rows}</ol>
  <p class="eyebrow" style="margin-top:18px">Prices are the ones each store showed at the minute on the row. Re-check before you buy: retailers move prices hourly through Cyber Monday.</p>
</section>

<section class="section wrap">
  <div class="section__head">
    <div>
      <p class="eyebrow">Where the cuts are</p>
      <h2>The board by store</h2>
    </div>
    <p>A store only appears here once we have read a live price from its own product pages.</p>
  </div>
  <table class="storetable">
    <thead><tr><th>Store</th><th>Deals</th><th>Deepest cut</th></tr></thead>
    <tbody>
      ${board.stores
        .map((entry) => {
          const deepest = board.deals
            .filter((deal) => deal.store === entry.name)
            .sort((a, b) => percentOff(b) - percentOff(a))[0];
          return `<tr><td>${escapeHtml(entry.name)}</td><td class="n">${entry.count}</td><td class="n">&minus;${percentOff(deepest)}% &middot; ${usd(deepest.price)}</td></tr>`;
        })
        .join('')}
    </tbody>
  </table>
</section>`;
}

export function mount() {}
