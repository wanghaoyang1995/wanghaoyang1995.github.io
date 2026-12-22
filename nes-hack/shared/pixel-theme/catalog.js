// The catalogue reads its fixed, same-site game list. It never loads game assets.
const list = document.querySelector('#game-list');
const search = document.querySelector('#game-search');
const filters = document.querySelector('#family-filters');
const empty = document.querySelector('#empty-state');
const total = document.querySelector('#game-total');
const visible = document.querySelector('#visible-count');
const pageURL = new URL(document.baseURI);
let games = [], family = '';
const english = () => document.documentElement.lang === 'en';
const display = game => english() && game.en ? game.en : game;
const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[\s·’'\-–—]+/g,'');

function familyOf(game) {
  const explicit = game.family || game.group;
  return typeof explicit === 'string' && explicit.trim()
    ? explicit.trim() : game.title.split(/[·•｜|]/)[0].trim();
}

function gameURL(id) {
  const url = new URL(`projects/${encodeURIComponent(id)}/index.html`, pageURL);
  return window.arcadeLanguage?.link(url) ?? url.href;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function render() {
  const query = normalize(search.value);
  const selected = games.filter(game => (!family || familyOf(game) === family)
    && game.searchTerms.some(text => text.includes(query)));
  list.replaceChildren();
  for (const game of selected) {
    const row = el('a', 'game-card');
    row.href = gameURL(game.id);
    row.dataset.game = game.id;
    const tile = el('span', `game-tile tone-${game.index % 4}`);
    tile.setAttribute('aria-hidden', 'true');
    tile.append(el('span', 'tile-spark'), el('span', 'tile-number', String(game.index + 1).padStart(2, '0')), el('span', 'tile-ground'));
    const copy = el('span', 'game-copy');
    const top = el('span', 'game-card-top');
    const copyText = display(game);
    top.append(el('span', 'game-family', familyOf(copyText)));
    if (game.version) top.append(el('span', 'game-version', `v${String(game.version).replace(/^v/, '')}`));
    copy.append(top, el('h3', '', copyText.title), el('p', '', copyText.description || copyText.subtitle));
    const arrow = el('span', 'card-arrow', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    row.append(tile, copy, arrow);
    const item = el('div', 'game-item');
    item.setAttribute('role', 'listitem');
    item.append(row);
    list.append(item);
  }
  empty.hidden = selected.length !== 0;
  visible.textContent = english()
    ? `${selected.length} ${selected.length === 1 ? 'game' : 'games'}${query || family ? ' found' : ' to play'}`
    : query || family ? `找到 ${selected.length} 款游戏` : `${games.length} 款小冒险，随时出发`;
}

search.addEventListener('input', render);
filters.addEventListener('click', event => {
  const button = event.target.closest('button[data-family]');
  if (!button) return;
  family = button.dataset.family;
  for (const chip of filters.querySelectorAll('button')) {
    const current = chip === button;
    chip.classList.toggle('is-active', current);
    chip.setAttribute('aria-pressed', String(current));
  }
  render();
});

const randomButtons = Array.from(document.querySelectorAll('.random-game'));
for (const button of randomButtons) {
  button.disabled = true;
  button.addEventListener('click', () => {
    if (games.length) location.href = gameURL(games[Math.floor(Math.random() * games.length)].id);
  });
}

document.addEventListener('keydown', event => {
  const editing = event.target instanceof Element
    && (event.target.matches('input, textarea, select') || event.target.isContentEditable);
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !editing) {
    event.preventDefault();
    search.focus();
  }
});

try {
  const catalogURL = new URL('games.json', pageURL);
  catalogURL.search = new URL(import.meta.url).search;
  const response = await fetch(catalogURL, {redirect: 'error'});
  if (!response.ok) throw new Error('Game list unavailable');
  const data = await response.json();
  const rows = Array.isArray(data) ? data : data?.games;
  if (!Array.isArray(rows)) throw new Error('Invalid game list');
  const known = new Set();
  games = rows.filter(game => {
    if (!game || typeof game.id !== 'string' || !/^[a-z][a-z0-9-]{0,63}$/.test(game.id)
      || typeof game.title !== 'string' || !game.title.trim() || known.has(game.id)) return false;
    known.add(game.id);
    return true;
  }).map((game, index) => ({...game, index, searchTerms:
    [game,game.en].filter(Boolean).flatMap(row => [row.title,row.family,row.subtitle,row.description]).filter(Boolean).map(normalize)
  }));

  // A direct entry can select an existing fixed game, never an arbitrary URL.
  const requested = new URL(location.href).searchParams.get('game');
  if (requested && known.has(requested)) location.replace(gameURL(requested));

  total.textContent = games.length;
  for (const name of [...new Set(games.map(familyOf))]) {
    const sample = games.find(game => familyOf(game) === name);
    const chip = el('button', 'filter-chip', familyOf(display(sample)));
    chip.type = 'button';
    chip.dataset.family = name;
    chip.setAttribute('aria-pressed', 'false');
    filters.append(chip);
  }
  filters.querySelector('button').setAttribute('aria-pressed', 'true');
  for (const button of randomButtons) button.disabled = games.length === 0;
  window.addEventListener('arcade-language', () => {
    for (const chip of filters.children) {
      const sample = games.find(game => familyOf(game) === chip.dataset.family);
      if (sample) chip.textContent = familyOf(display(sample));
    }
    render();
  });
  render();
} catch {
  list.replaceChildren();
  document.querySelector('#load-error').hidden = false;
  total.textContent = '—';
}
