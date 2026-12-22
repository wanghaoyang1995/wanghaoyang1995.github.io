// Shared visual identity only. Player input, simulation and audio are untouched.
const homeURL = new URL('../../index.html', import.meta.url).href;

export function initPixelBrand(doc = document) {
  if (!doc.documentElement.hasAttribute('data-pixel-theme') || !doc.body?.classList.contains('game-page')) return null;
  const main = doc.querySelector('main');
  if (!main) return null;

  let brand = Array.from(main.children).find(child => child.classList.contains('site-brand'));
  if (!brand) {
    brand = doc.createElement('a');
    brand.className = 'site-brand';
    brand.href = homeURL;
    const mark = doc.createElement('span');
    mark.className = 'brand-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.innerHTML = '<svg width="28" height="24" viewBox="0 0 28 24" fill="currentColor"><path d="M4 4h20v3h3v14h-6v-4H7v4H1V7h3zm3 4v3H4v3h3v3h3v-3h3v-3h-3V8zm12 2v3h3v-3zm4 4v3h3v-3z"/></svg>';
    const name = doc.createElement('span');
    name.className = 'site-brand-name';
    const wordmark = doc.createElement('span');
    wordmark.className = 'site-brand-wordmark';
    wordmark.textContent = 'fc-remix';
    const dot = doc.createElement('span');
    dot.textContent = '.';
    wordmark.append(dot);
    const tagline = doc.createElement('span');
    tagline.className = 'site-brand-tagline';
    tagline.textContent = '经典重混 · 随时开局';
    brand.append(mark, name, wordmark, tagline);
    main.prepend(brand);
  }

  const back = doc.querySelector('.back-link');
  const eyebrow = doc.querySelector('header .eyebrow');

  const title = doc.getElementById('title');
  const updateTitle = () => {
    const en = doc.documentElement.lang === 'en';
    const BRAND = en ? 'Famicom Arcade' : '红白机脑洞游戏厅';
    brand.setAttribute('aria-label', en ? 'Famicom Arcade home' : '返回游戏厅');
    brand.href = window.arcadeLanguage?.link(homeURL) ?? homeURL;
    brand.querySelector('.site-brand-name').textContent = BRAND;
    brand.querySelector('.site-brand-tagline').textContent = en ? 'Classic games, remixed' : '经典重混 · 随时开局';
    if (back) {
      back.href = brand.href;
      back.textContent = en ? '← Back to arcade' : '← 返回游戏厅';
    }
    if (eyebrow) eyebrow.textContent = en ? 'NES REMIX' : '经典重混 · 开机即玩';
    const text = title?.textContent.trim();
    if (!text || text.startsWith('正在') || text.startsWith('Loading')) {
      doc.title = BRAND;
      return;
    }
    doc.title = `${text} · ${BRAND}`;
    doc.getElementById('game')?.setAttribute('aria-label', text + (en ? ' game screen' : '游戏画面'));
  };
  const observer = new MutationObserver(updateTitle);
  if (title) observer.observe(title, {childList: true, characterData: true, subtree: true});
  window.addEventListener('arcade-language',updateTitle);
  updateTitle();
  return Object.freeze({destroy() { observer.disconnect(); window.removeEventListener('arcade-language',updateTitle); }});
}

if (typeof document !== 'undefined') initPixelBrand();
