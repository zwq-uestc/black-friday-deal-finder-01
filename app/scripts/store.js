// Loads the deal data once, then derives every number the board shows from it:
// category and store tallies, the biggest cuts, the median cut and the newest
// check time. Nothing here invents a figure; all of it is counting the deals.

let boardPromise = null;

const CUT = (deal) => Math.round((1 - deal.price / deal.was) * 100);

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

function tally(deals, key) {
  const counts = new Map();
  for (const deal of deals) counts.set(deal[key], (counts.get(deal[key]) ?? 0) + 1);
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function loadBoard() {
  if (!boardPromise) {
    boardPromise = import('../data/deals.js').then((module) => buildBoard(module.deals, module.meta ?? {}));
  }
  return boardPromise;
}

function buildBoard(deals, meta) {
  const cuts = deals.map(CUT);
  const byId = new Map(deals.map((deal) => [deal.id, deal]));
  const newest = deals.reduce((latest, deal) => (deal.checked > latest ? deal.checked : latest), deals[0]?.checked ?? '');
  const oldest = deals.reduce((earliest, deal) => (deal.checked < earliest ? deal.checked : earliest), deals[0]?.checked ?? '');
  return {
    deals,
    meta,
    byId,
    cutOf: (deal) => Math.round((1 - deal.price / deal.was) * 100),
    categories: tally(deals, 'category'),
    stores: tally(deals, 'store'),
    ranked: [...deals].sort((a, b) => CUT(b) - CUT(a) || a.price - b.price),
    newest,
    oldest,
    stats: {
      count: deals.length,
      storeCount: new Set(deals.map((deal) => deal.store)).size,
      medianCut: median(cuts),
      biggestCut: Math.max(...cuts, 0),
      totalSaved: Math.round(deals.reduce((sum, deal) => sum + (deal.was - deal.price), 0)),
      deepest: deals.reduce((best, deal) => (CUT(deal) > CUT(best) ? deal : best), deals[0]),
    },
  };
}

export function cutPercent(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}
