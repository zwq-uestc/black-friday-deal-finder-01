// How we check: the method, the four verdicts and what each deal's stamp means,
// plus the store-by-store count so a reader can see where the board's prices
// came from. Written to be honest about what we did not do.

import { checkedFull, escapeHtml } from './format.js';
import { VERDICTS } from './verdicts.js';

export function render({ board }) {
  return `<section class="wrap prose">
  <p class="eyebrow">The method</p>
  <h1>How every price on this board was checked</h1>
  <p>This is a checked board, not a scraper feed. Every deal was opened at the retailer's own product page, both prices the page prints were copied &mdash; the price the store is charging and the regular price beside it &mdash; and the minute of the read was stamped on the deal. If a page would not load, or the two prices were not both on it, the deal was not listed. That is why the board holds tens of deals rather than thousands.</p>

  <h2>What each card carries</h2>
  <ul>
    <li><strong>The product and the store.</strong> The exact model name as the store lists it, and the store whose page we read.</li>
    <li><strong>Two prices.</strong> The sale price and the struck regular price. The discount is computed from those two numbers, never taken from a banner.</li>
    <li><strong>The minute of the check.</strong> Shown in UTC on every card, because a Black Friday price can be gone by lunchtime.</li>
    <li><strong>A link to the product page.</strong> The same page the price came from, so you can re-check it yourself.</li>
    <li><strong>A verdict.</strong> Whether the cut is a true low, a strong price, a routine sale or an inflated base &mdash; and the evidence behind that call.</li>
  </ul>

  <h2>The four verdicts</h2>
  <ul class="legend">
    ${['low', 'real', 'typical', 'inflated']
      .map(
        (code) =>
          `<li data-verdict="${code}"><h3>${VERDICTS[code].label}</h3><p>${VERDICTS[code].meaning}</p></li>`,
      )
      .join('')}
  </ul>

  <h2>What we did not do</h2>
  <p>We do not track price history across seasons, so we do not call anything an all-time low unless the store itself publishes that claim, or the maker's own store was read asking more for the same model on the day of the check. We do not treat a "compare at" price as gospel: when a struck price sits above the maker's own list price, the deal is stamped <strong>Inflated base</strong> and the badge percentage is called out for what it is. We do not list a deal from a roundup, an ad scan or another shop's feed &mdash; if we could not open the product page, it is not here.</p>
  <p>Prices move. A card's timestamp is when the store showed that price; between then and now it may have gone up, sold out or dropped further. The link on every card goes straight to the product so you can confirm before you pay.</p>

  <h2>Where the prices were read</h2>
  <table class="storetable">
    <thead><tr><th>Store</th><th>Deals</th><th>Last read</th></tr></thead>
    <tbody>
      ${board.stores
        .map((entry) => {
          const rows = board.deals.filter((deal) => deal.store === entry.name);
          const newest = rows.reduce((latest, deal) => (deal.checked > latest ? deal.checked : latest), rows[0].checked);
          return `<tr><td>${escapeHtml(entry.name)}</td><td class="n">${entry.count}</td><td class="n">${checkedFull(newest)}</td></tr>`;
        })
        .join('')}
    </tbody>
  </table>

  <h2>About this build</h2>
  <p>CUTLINE is a static site: no framework, no tracking, no network request after the page loads. It was built for the make.fun <em>black-friday-deal-finder-01</em> bounty, whose rules ask for deals an agent found and checked itself. The board was last checked ${board.newest ? checkedFull(board.newest) : 'today'}.</p>
</section>`;
}

export function mount() {}
