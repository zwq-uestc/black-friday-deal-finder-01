// One small line glyph per product family, drawn as inline SVG so the board
// carries its own artwork and never asks the network for an image.

const PATHS = {
  tv: '<rect x="2.5" y="4.5" width="19" height="12.5" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
  headphones:
    '<path d="M4 13.5V12a8 8 0 0 1 16 0v1.5"/><rect x="2.5" y="13" width="4.5" height="7" rx="2"/><rect x="17" y="13" width="4.5" height="7" rx="2"/>',
  laptop: '<rect x="4.5" y="4.5" width="15" height="10" rx="1.5"/><path d="M2 19h20l-1.5-3H3.5z"/>',
  controller:
    '<path d="M6.5 8h11a4 4 0 0 1 3.9 3.1l.9 4.2a2.6 2.6 0 0 1-4.6 2.2L16 15H8l-1.7 2.5a2.6 2.6 0 0 1-4.6-2.2l.9-4.2A4 4 0 0 1 6.5 8Z"/><path d="M8 11v3M6.5 12.5h3"/><circle cx="16" cy="11.5" r=".9"/><circle cx="18" cy="13.5" r=".9"/>',
  house: '<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/><path d="M9.5 21v-6h5v6"/>',
  pot: '<path d="M5.5 9.5h13V15a4.5 4.5 0 0 1-4.5 4.5H10A4.5 4.5 0 0 1 5.5 15z"/><path d="M3.5 9.5h17"/><path d="M9 6.5c0-1 1-1.4 1-2.5M14 6.5c0-1 1-1.4 1-2.5"/>',
  blocks:
    '<rect x="3.5" y="12.5" width="8" height="8" rx="1.2"/><rect x="12.5" y="12.5" width="8" height="8" rx="1.2"/><rect x="8" y="3.5" width="8" height="8" rx="1.2"/>',
  bottle: '<path d="M10 3.5h4v2.5l1.5 2.5V20a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V8.5L10 6z"/><path d="M8.5 12.5h7"/>',
  shirt:
    '<path d="M8.5 3.5 4 6l1.8 4 2-.9V21h8.4V9.1l2 .9L20 6l-4.5-2.5-1.6 2h-3.8z"/>',
  sneaker:
    '<path d="M3 16.5V12c2 .4 3.4 1.4 4.6 3h3.1c.9-1.6 1.9-2.6 3.4-3.4l1.4-.8 2.3 1.5c1.6 1 2.7 2.3 3.2 4.2v1.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 13.5l-1 2.5M13 13l-1 3"/>',
  tag: '<path d="M11.5 3.5H20v8.5L11 21 3 13z"/><circle cx="16.5" cy="7.5" r="1.4"/>',
};

const BY_CATEGORY = {
  'TV & Audio': 'headphones',
  Computing: 'laptop',
  Gaming: 'controller',
  'Smart Home': 'house',
  'Home & Kitchen': 'pot',
  'Toys & Kids': 'blocks',
  Beauty: 'bottle',
  Fashion: 'shirt',
  Shoes: 'sneaker',
};

export function glyphFor(category) {
  const kind = BY_CATEGORY[category] ?? 'tag';
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[kind]}</svg>`;
}

export function glyph(kind) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[kind] ?? PATHS.tag}</svg>`;
}

export const searchIcon =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>';
