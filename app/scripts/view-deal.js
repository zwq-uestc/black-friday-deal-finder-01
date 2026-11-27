// One deal on its own page: both prices, the cut, the store link, the verdict
// with the evidence behind it, the facts of the check, and the same product at
// other stores when we have read one there too.

import { dealCard } from './card.js';
import { checkedFull, escapeHtml, percentOff, usd, savings } from './format.js';
import { glyphFor } from './icons.js';
import { verdictCard, verdictOf } from './verdicts.js';

export function render({ board, deal }) {
  if (!deal) return missing();
  const cut = percentOff(deal);
  const verdict = verdictOf(deal);
  const rank = board.ranked.findIndex((entry) => entry.id === deal.id) + 1;
  const deeperThan = Math.round(((board.deals.length - rank) / board.deals.length) * 100);
  const others = (deal.comparisons ?? []).filter((row) => row.store !== deal.store);
  const tagParts = [deal.category, deal.store, deal.brand].filter((value, index, all) => value && all.indexOf(value) === index);
  const related = board.deals
    .filter((entry) => entry.category === deal.category && entry.id !== deal.id)
    .sort((a, b) => percentOff(b) - percentOff(a))
    .slice(0, 4);

  return `<section class="wrap deallayout">
  <div>
    <a class="crumb" href="#/">&larr; The board</a>
    <header class="dealhead">
      <p class="dealhead__tag">${tagParts.map((part) => `<span>${escapeHtml(part)}</span>`).join('<span aria-hidden="true">&middot;</span>')}</p>
      <h1>${escapeHtml(deal.title)}</h1>
    </header>
    <p class="priceblock">
      <span class="now">${usd(deal.price)}</span>
      <s class="was">${usd(deal.was)}</s>
      <span class="cut">&minus;${cut}%</span>
      <span class="save">You save ${usd(savings(deal))} on the ${usd(deal.was)} price ${escapeHtml(deal.store)} showed at ${checkedFull(deal.checked)} &mdash; the ${ordinal(rank)} deepest cut on the board.</span>
    </p>
    <a class="cta" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer">Open the product page at ${escapeHtml(deal.store)} &nearr;</a>
    ${verdictCard(deal)}
    <dl class="facts" style="margin-top:18px">
      <div><dt>Store</dt><dd>${escapeHtml(deal.store)}</dd></div>
      <div><dt>Struck price</dt><dd>${usd(deal.was)}</dd></div>
      <div><dt>Sale price</dt><dd>${usd(deal.price)}</dd></div>
      <div><dt>Cut</dt><dd>&minus;${cut}%</dd></div>
      <div><dt>Checked</dt><dd>${checkedFull(deal.checked)}</dd></div>
      <div><dt>Read from</dt><dd>${escapeHtml(deal.source)}</dd></div>
      ${deal.model ? `<div><dt>Model</dt><dd>${escapeHtml(deal.model)}</dd></div>` : ''}
      <div><dt>Stock at check</dt><dd class="ok">${deal.inStock === false ? 'Sold out' : 'In stock'}</dd></div>
    </dl>
  </div>
  <aside class="side">
    <div class="compare">
      <h2>Read on the page</h2>
      <blockquote class="quote">${escapeHtml(deal.pageClaim ?? `${usd(deal.price)} — regular ${usd(deal.was)}`)}</blockquote>
      <p class="eyebrow" style="margin:8px 0 0">${escapeHtml(deal.source)} &middot; ${checkedFull(deal.checked)}</p>
      ${deal.evidence ? `<p class="quote-evidence">${escapeHtml(deal.evidence)}</p>` : ''}
      <p style="margin:8px 0 0;font-size:12px"><a href="${escapeHtml(deal.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--cut)">Open the page we read &nearr;</a></p>
    </div>
    ${
      others.length
        ? (() => {
            const rows = [deal, ...others].sort((a, b) => a.price - b.price);
            const cheaper = rows[0].price < deal.price ? rows[0] : null;
            return `<div class="compare">
      <h2>Same product, compared</h2>
      <ul>
        ${rows
          .map(
            (row) =>
              `<li class="${row.store === deal.store ? 'here' : ''}"><span>${escapeHtml(row.store)}${
                row.store === deal.store ? ' &middot; this deal' : ''
              }${row.price === rows[0].price && rows[1] && rows[1].price > rows[0].price ? ' &middot; cheapest' : ''}${
                row.price === rows[0].price && rows[1] && rows[1].price === rows[0].price ? ' &middot; same price' : ''
              }${
                row.listPrice ? `<br><small style="color:var(--ink-mute)">list ${usd(row.listPrice)}</small>` : ''
              }</span><b>${usd(row.price)}</b></li>`,
          )
          .join('')}
      </ul>
      ${cheaper ? `<p class="compare__warn">${escapeHtml(cheaper.store)} has it ${usd(deal.price - cheaper.price)} cheaper right now. <a href="${escapeHtml(cheaper.url)}" target="_blank" rel="noopener noreferrer">Check ${escapeHtml(cheaper.store)} &nearr;</a></p>` : ''}
      <p class="eyebrow" style="margin-top:10px">Read at each store's own page</p>
    </div>`;
          })()
        : ''
    }
    <div class="compare">
      <h2>Before you buy</h2>
      <ul>
        ${(deal.notes ? [deal.notes] : [])
          .concat(deal.promo ? [`Offer on the page: ${deal.promo}`] : [])
          .concat([
            `Price as ${deal.store} listed it; tax and shipping can add at checkout`,
            `Deeper than ${deeperThan}% of the deals on this board`,
          ])
          .map((line) => `<li><span>${escapeHtml(line)}</span></li>`)
          .join('')}
      </ul>
    </div>
    <div class="compare" style="display:flex;gap:12px;align-items:flex-start">
      <span class="card__glyph" style="position:static;transform:none;width:34px;height:34px;opacity:.45" aria-hidden="true">${glyphFor(deal.category)}</span>
      <div>
        <h2 style="margin-bottom:2px">What the stamp means</h2>
        <p style="margin:0;font-size:12.5px;line-height:1.5;color:var(--ink-soft)"><strong>${verdict.label}.</strong> ${verdict.meaning}</p>
        <p style="margin:6px 0 0;font-size:12.5px"><a href="#/method" style="color:var(--cut)">How we check prices &rarr;</a></p>
      </div>
    </div>
  </aside>
</section>

${
  related.length
    ? `<section class="section wrap">
  <div class="section__head">
    <div><p class="eyebrow">More ${escapeHtml(deal.category.toLowerCase())}</p><h2>Also cut today</h2></div>
    <p><a class="crumb" href="#/?cat=${encodeURIComponent(deal.category)}" style="margin:0">See the whole category &rarr;</a></p>
  </div>
  <ul class="grid">${related.map(dealCard).join('')}</ul>
</section>`
    : ''
}`;
}

function ordinal(n) {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
  return `${n}${suffix}`;
}

export function mount() {}

function missing() {
  return `<section class="wrap prose">
  <h1>That deal is not on the board</h1>
  <p>The address may be out of date, or the deal was taken off the board. <a href="#/">Go back to the board</a>.</p>
</section>`;
}
