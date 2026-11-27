// Boot: loads the deal data, paints the price tape under the masthead, keeps the
// nav and the "last checked" pill in step with the current route, and hands the
// page to the router.

import { checkedClock, checkedDate, escapeHtml, percentOff, usd } from './format.js';
import { startRouter } from './router.js';
import { loadBoard } from './store.js';

const root = document.getElementById('view');
const pill = document.getElementById('checked-pill');
const tapeTrack = document.getElementById('tape-track');

function paintTape(board) {
  const items = board.ranked.slice(0, 12).map(
    (deal) =>
      `<a class="tape__item" href="#/deal/${encodeURIComponent(deal.id)}"><b>&minus;${percentOff(deal)}%</b> ${escapeHtml(deal.brand)} ${usd(deal.price)} <span style="opacity:.55">was ${usd(deal.was)}</span></a><span class="tape__sep" aria-hidden="true">/</span>`,
  );
  const run = `<div class="tape__run">${items.join('')}${items.join('')}</div>`;
  tapeTrack.innerHTML = run;
}

function markRoute(id) {
  for (const link of document.querySelectorAll('[data-nav]')) {
    if (link.dataset.nav === id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

loadBoard()
  .then((board) => {
    paintTape(board);
    pill.innerHTML = `checked ${checkedDate(board.newest)} &middot; ${checkedClock(board.newest)}`;
    pill.title = `${board.deals.length} deals read at ${board.stats.storeCount} stores; newest check ${board.newest}`;
    return startRouter(root, board, markRoute);
  })
  .catch((error) => {
    root.innerHTML = `<section class="wrap prose"><h1>The board did not load</h1><p>${escapeHtml(error.message)}</p></section>`;
    window.__shotReady = true;
  });
