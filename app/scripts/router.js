// Hash routes: the board, the full ranking, the method page and one page per
// deal. Each view module is loaded when its route is first visited, so a first
// load fetches only the shell.

import { readState } from './query.js';

const ROUTES = [
  { id: 'board', pattern: /^\/(?:\?.*)?$/, load: () => import('./view-board.js') },
  { id: 'drops', pattern: /^\/drops$/, load: () => import('./view-drops.js') },
  { id: 'method', pattern: /^\/method$/, load: () => import('./view-method.js') },
  { id: 'deal', pattern: /^\/deal\/([^/?]+)$/, load: () => import('./view-deal.js') },
];

const cache = new Map();

function viewFor(id) {
  if (!cache.has(id)) cache.set(id, ROUTES.find((route) => route.id === id).load());
  return cache.get(id);
}

export function parseHash(hash) {
  const raw = hash.replace(/^#/, '') || '/';
  const [path, query = ''] = raw.split('?');
  for (const route of ROUTES) {
    const match = path.match(route.pattern);
    if (match) {
      return { id: route.id, param: match[1] ? decodeURIComponent(match[1]) : '', params: new URLSearchParams(query) };
    }
  }
  return { id: 'board', param: '', params: new URLSearchParams() };
}

export function navigate(path) {
  const next = `#${path}`;
  if (location.hash === next) return;
  location.hash = next;
}

export function startRouter(root, board, onRoute) {
  let cleanup = null;

  const draw = async () => {
    window.__shotReady = false;
    const route = parseHash(location.hash);
    const module = await viewFor(route.id);
    const query = readState(route.params);
    const context = {
      board,
      query,
      params: route.params,
      deal: route.id === 'deal' ? board.byId.get(route.param) : null,
      navigate,
    };
    if (cleanup) cleanup();
    cleanup = null;
    root.innerHTML = module.render(context);
    cleanup = module.mount ? module.mount(root, context) : null;
    window.scrollTo(0, 0);
    onRoute(route.id);
    window.__shotReady = true;
  };

  window.addEventListener('hashchange', draw);
  return draw();
}
