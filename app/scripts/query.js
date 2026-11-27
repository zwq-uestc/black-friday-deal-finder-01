// Search, filter and sort: takes the full deal list plus the board's state and
// returns the deals to show, in the order to show them. Pure functions, so the
// same board renders for any combination of query, category, store, discount
// and verdict.

export const SORTS = [
  { id: 'cut', label: 'Biggest drop' },
  { id: 'saving', label: 'Biggest saving ($)' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'recent', label: 'Recently checked' },
  { id: 'alpha', label: 'A to Z' },
];

export const CUT_STEPS = [
  { id: 0, label: 'Any drop' },
  { id: 20, label: '20%+' },
  { id: 30, label: '30%+' },
  { id: 40, label: '40%+' },
  { id: 50, label: '50%+' },
];

export const SIGNALS = [
  { id: 'all', label: 'Any signal' },
  { id: 'low', label: 'Lowest seen' },
  { id: 'real', label: 'Strong price' },
  { id: 'typical', label: 'Routine sale' },
  { id: 'inflated', label: 'Inflated base' },
];

export const emptyState = { q: '', category: 'all', store: 'all', minCut: 0, signal: 'all', sort: 'cut' };

export function readState(params) {
  const state = { ...emptyState };
  const get = (key) => params.get(key) ?? '';
  state.q = get('q').slice(0, 80);
  state.category = get('cat') || 'all';
  state.store = get('store') || 'all';
  const cut = Number(get('cut'));
  state.minCut = CUT_STEPS.some((step) => step.id === cut) ? cut : 0;
  const sort = get('sort');
  state.sort = SORTS.some((option) => option.id === sort) ? sort : 'cut';
  const signal = get('signal');
  state.signal = SIGNALS.some((option) => option.id === signal) ? signal : 'all';
  return state;
}

export function stateToParams(state, base = '') {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category !== 'all') params.set('cat', state.category);
  if (state.store !== 'all') params.set('store', state.store);
  if (state.minCut) params.set('cut', String(state.minCut));
  if (state.signal !== 'all') params.set('signal', state.signal);
  if (state.sort !== 'cut') params.set('sort', state.sort);
  const query = params.toString();
  return base + (query ? `?${query}` : '');
}

export function isFiltered(state) {
  return Boolean(state.q) || state.category !== 'all' || state.store !== 'all' || state.minCut !== 0 || state.signal !== 'all';
}

function words(text) {
  return text.toLowerCase().split(/[^a-z0-9+]+/).filter(Boolean);
}

function haystack(deal) {
  return [deal.title, deal.brand, deal.store, deal.category, deal.model ?? ''].join(' ');
}

export function searchDeals(deals, query) {
  const terms = words(query);
  if (terms.length === 0) return deals;
  return deals.filter((deal) => {
    const text = haystack(deal).toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

export function filterDeals(deals, state, cutOf) {
  let shown = searchDeals(deals, state.q);
  if (state.category !== 'all') shown = shown.filter((deal) => deal.category === state.category);
  if (state.store !== 'all') shown = shown.filter((deal) => deal.store === state.store);
  if (state.minCut) shown = shown.filter((deal) => cutOf(deal) >= state.minCut);
  if (state.signal !== 'all') shown = shown.filter((deal) => deal.verdict === state.signal);
  return sortDeals(shown, state.sort, cutOf);
}

export function sortDeals(deals, sort, cutOf) {
  const list = [...deals];
  switch (sort) {
    case 'saving':
      return list.sort((a, b) => (b.was - b.price) - (a.was - a.price) || cutOf(b) - cutOf(a));
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price || cutOf(b) - cutOf(a));
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price || cutOf(b) - cutOf(a));
    case 'recent':
      return list.sort((a, b) => (a.checked < b.checked ? 1 : a.checked > b.checked ? -1 : cutOf(b) - cutOf(a)));
    case 'alpha':
      return list.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return list.sort((a, b) => cutOf(b) - cutOf(a) || a.price - b.price);
  }
}

export function countFor(deals, state, cutOf, patch) {
  return filterDeals(deals, { ...state, ...patch }, cutOf).length;
}
