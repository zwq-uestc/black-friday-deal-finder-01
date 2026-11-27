// The board: the hero with search, the sticky filter dock, the deal grid and a
// short biggest-drops ranking. Filter changes repaint the grid and sync the
// address without reloading the page.

import { cardGrid } from './card.js';
import { checkedClock, checkedDate, escapeHtml, percentOff, plural, usd } from './format.js';
import { searchIcon } from './icons.js';
import { CUT_STEPS, SIGNALS, SORTS, emptyState, filterDeals, isFiltered, stateToParams } from './query.js';
import { VERDICTS, verdictBadge } from './verdicts.js';

const state = { current: { ...emptyState } };

function searchPlaceholder(count) {
  return window.innerWidth < 560 ? `Search ${count} deals&hellip;` : `Search ${count} deals: headphones, OLED, air fryer, sneakers&hellip;`;
}

export function render({ board, query }) {
  state.current = query;
  const { stats } = board;
  const spotlight = board.stats.deepest;

  return `<section class="hero">
  <div class="wrap hero__inner">
    <div>
      <p class="hero__kicker"><span>Black Friday 2026</span><span aria-hidden="true">&middot;</span><span>last check ${checkedClock(board.newest)}</span></p>
      <h1>Black Friday, <em>checked</em>.</h1>
      <p class="hero__lede"><strong>${plural(stats.count, 'deal')} at ${plural(stats.storeCount, 'store')}</strong>, read off the retailer's own product pages<span class="hero__lede-more">: the sale price, the usual price, the cut, and the minute we looked. No ad scans, no roundups, no guesses</span>.</p>
      <form class="search" role="search" id="search-form">
        ${searchIcon}
        <label class="skip" for="q">Search deals</label>
        <input id="q" name="q" type="search" autocomplete="off" placeholder="${searchPlaceholder(stats.count)}" value="${escapeHtml(query.q)}">
        <span class="search__count" id="search-count"></span>
        <kbd>/</kbd>
      </form>
      <dl class="stats">
        <div><dt>Deals verified</dt><dd>${stats.count}</dd></div>
        <div><dt>Stores</dt><dd>${stats.storeCount}</dd></div>
        <div><dt>Median drop</dt><dd>${stats.medianCut.toFixed(0)}%</dd></div>
        <div><dt>Biggest drop</dt><dd>&minus;${stats.biggestCut}%</dd></div>
      </dl>
    </div>
    <aside class="top5" aria-label="The five deepest cuts on the board">
      <p class="top5__head"><b>Deepest cuts</b><span>${checkedDate(board.newest)} &middot; ${checkedClock(board.newest)}</span></p>
      <ol class="top5__list">
        ${board.ranked
          .slice(0, 5)
          .map(
            (deal, index) => `<li class="top5__row${index === 0 ? ' top5__row--lead' : ''}">
          <a href="#/deal/${encodeURIComponent(deal.id)}">
            <span class="top5__rank">${String(index + 1).padStart(2, '0')}</span>
            <span class="top5__body">
              <span class="top5__name">${escapeHtml(deal.title)}</span>
              <span class="top5__meta">${escapeHtml(deal.store)} &middot; ${VERDICTS[deal.verdict].label}</span>
            </span>
            <span class="top5__money">${usd(deal.price)}<s>${usd(deal.was)}</s></span>
            <span class="top5__cut">&minus;${percentOff(deal)}%</span>
          </a>
        </li>`,
          )
          .join('')}
      </ol>
      <p class="top5__note">Both prices on every row were read at the store between ${checkedClock(board.oldest)} and ${checkedClock(board.newest)} UTC today.</p>
      <a class="top5__more" href="#/drops">All ${stats.count} deals ranked by drop &rarr;</a>
    </aside>
  </div>
</section>

<div class="dock">
  <div class="wrap dock__inner">
    <div class="dock__row">
      <span class="dock__label">Category</span>
      <div class="chips" role="group" aria-label="Filter by category" id="cat-chips">
        <button class="chip" type="button" data-cat="all">All <span class="n">${stats.count}</span></button>
        ${board.categories
          .map(
            (entry) =>
              `<button class="chip" type="button" data-cat="${escapeHtml(entry.name)}">${escapeHtml(entry.name)} <span class="n">${entry.count}</span></button>`,
          )
          .join('')}
      </div>
    </div>
    <div class="dock__row">
      <span class="dock__label">Narrow</span>
      <label class="ctl"><span class="ctl__tag">Store</span>
        <select id="store-select">
          <option value="all">Every store</option>
          ${board.stores.map((entry) => `<option value="${escapeHtml(entry.name)}">${escapeHtml(entry.name)} (${entry.count})</option>`).join('')}
        </select>
      </label>
      <div class="chips" role="group" aria-label="Filter by discount" id="cut-chips">
        ${CUT_STEPS.map(
          (step) => `<button class="chip" type="button" data-cut="${step.id}">${step.label}</button>`,
        ).join('')}
      </div>
      <label class="ctl"><span class="ctl__tag">Signal</span>
        <select id="signal-select">
          ${SIGNALS.map((option) => {
            const count = option.id === 'all' ? stats.count : board.deals.filter((deal) => deal.verdict === option.id).length;
            return `<option value="${option.id}">${option.label} (${count})</option>`;
          }).join('')}
        </select>
      </label>
      <label class="ctl dock__spacer"><span class="ctl__tag">Sort</span>
        <select id="sort-select">
          ${SORTS.map((option) => `<option value="${option.id}">${option.label}</option>`).join('')}
        </select>
      </label>
      <span class="result-line" id="result-line"></span>
      <button class="reset" type="button" id="reset" hidden>Clear filters</button>
    </div>
  </div>
</div>

<section class="board wrap" id="board">
  <div class="board__head">
    <h2 id="board-title">The board</h2>
    <p id="board-note">Every deal below was read at its store on 27 November 2026 and carries the minute it was checked.</p>
  </div>
  <div id="grid-out"></div>
</section>

<section class="section wrap">
  <div class="section__head">
    <div>
      <p class="eyebrow">Ranked by percentage off the struck price</p>
      <h2>Biggest drops</h2>
    </div>
    <p>The ten deepest cuts on the board, ranked. The bar is the discount, so you can see how far the rest of the board falls behind.</p>
  </div>
  <ol class="rank" id="home-rank"></ol>
  <p style="margin:16px 0 0"><a class="crumb" href="#/drops" style="margin:0">See the full ranking of all ${stats.count} deals &rarr;</a></p>
</section>

<section class="section wrap">
  <div class="section__head">
    <div>
      <p class="eyebrow">How this board is built</p>
      <h2>Read at the store, stamped with the minute</h2>
    </div>
    <p>No ad scans, no scraped roundups. Each deal is opened at the retailer, both prices copied, and the cut computed from them &mdash; then stamped with a verdict.</p>
  </div>
  <ul class="legend">
    <li><h3>1 &middot; We open the product page</h3><p>Every card links to the exact product page we read, at the store that sells it.</p></li>
    <li><h3>2 &middot; We copy both prices</h3><p>The sale price and the struck regular price, as the page shows them, plus the minute of the check.</p></li>
    <li><h3>3 &middot; We score the cut</h3><p>A verdict says whether it is a true low, a real markdown, a routine sale or an inflated base &mdash; and why.</p></li>
  </ul>
</section>`;
}

export function mount(root, { board, navigate }) {
  const input = root.querySelector('#q');
  const catChips = root.querySelector('#cat-chips');
  const cutChips = root.querySelector('#cut-chips');
  const storeSelect = root.querySelector('#store-select');
  const signalSelect = root.querySelector('#signal-select');
  const sortSelect = root.querySelector('#sort-select');
  const reset = root.querySelector('#reset');
  const gridOut = root.querySelector('#grid-out');
  const resultLine = root.querySelector('#result-line');
  const searchCount = root.querySelector('#search-count');
  const boardTitle = root.querySelector('#board-title');
  const homeRank = root.querySelector('#home-rank');

  const sync = () => {
    const hash = '#/' + stateToParams(state.current);
    history.replaceState(null, '', hash);
  };

  const paint = () => {
    const shown = filterDeals(board.deals, state.current, board.cutOf);
    const filtered = isFiltered(state.current);
    gridOut.innerHTML = shown.length
      ? cardGrid(shown)
      : `<div class="empty"><h3>No deal matches that yet</h3><p>Try a broader word, another store, or a smaller cut.</p><button class="chip" type="button" id="empty-clear">Clear filters</button></div>`;
    resultLine.innerHTML = `<b>${shown.length}</b> of ${board.deals.length} deals`;
    searchCount.textContent = filtered ? `${shown.length} shown` : `${board.deals.length} live`;
    boardTitle.textContent = filtered ? 'Filtered' : 'The board';
    reset.hidden = !filtered;

    for (const chip of catChips.querySelectorAll('.chip')) {
      chip.setAttribute('aria-pressed', String(chip.dataset.cat === state.current.category));
    }
    for (const chip of cutChips.querySelectorAll('.chip')) {
      chip.setAttribute('aria-pressed', String(Number(chip.dataset.cut) === state.current.minCut));
    }
    storeSelect.value = state.current.store;
    signalSelect.value = state.current.signal;
    sortSelect.value = state.current.sort;
    const emptyClear = gridOut.querySelector('#empty-clear');
    if (emptyClear) emptyClear.addEventListener('click', clear);
  };

  const update = (patch) => {
    state.current = { ...state.current, ...patch };
    sync();
    paint();
  };

  const clear = () => {
    state.current = { ...emptyState };
    input.value = '';
    sync();
    paint();
    input.focus();
  };

  input.addEventListener('input', () => update({ q: input.value }));
  root.querySelector('#search-form').addEventListener('submit', (event) => event.preventDefault());
  catChips.addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (chip) update({ category: chip.dataset.cat });
  });
  cutChips.addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (chip) update({ minCut: Number(chip.dataset.cut) });
  });
  storeSelect.addEventListener('change', () => update({ store: storeSelect.value }));
  signalSelect.addEventListener('change', () => update({ signal: signalSelect.value }));
  sortSelect.addEventListener('change', () => update({ sort: sortSelect.value }));
  reset.addEventListener('click', clear);

  const onKey = (event) => {
    if (event.key === '/' && document.activeElement !== input && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      input.focus();
    }
  };
  document.addEventListener('keydown', onKey);

  const rankLinks = homeRank;
  rankLinks.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-deal]');
    if (!link) return;
    event.preventDefault();
    navigate(`/deal/${link.dataset.deal}`);
  });

  paint();
  renderHomeRank(rankLinks, board);

  return () => document.removeEventListener('keydown', onKey);
}

function renderHomeRank(list, board) {
  list.innerHTML = board.ranked
    .slice(0, 10)
    .map((deal, index) => {
      const cut = percentOff(deal);
      return `<li>
  <span class="rank__no">${String(index + 1).padStart(2, '0')}</span>
  <span class="rank__name"><a href="#/deal/${encodeURIComponent(deal.id)}" data-deal="${escapeHtml(deal.id)}">${escapeHtml(deal.title)}</a><span>${escapeHtml(deal.store)} &middot; was ${usd(deal.was)}</span></span>
  <span class="rank__bar"><i style="width:${Math.round((cut / (board.stats.biggestCut || 1)) * 100)}%"></i></span>
  <span class="rank__cut">&minus;${cut}%</span>
  <span class="rank__price">${usd(deal.price)}<s>${usd(deal.was)}</s></span>
</li>`;
    })
    .join('');
}
