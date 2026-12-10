// Shared visual identity only. Player input, simulation and audio are untouched.
const BRAND = '红白机脑洞游戏厅';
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
    brand.setAttribute('aria-label', `返回${BRAND}`);
    const mark = doc.createElement('span');
    mark.className = 'brand-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.innerHTML = '<svg width="28" height="24" viewBox="0 0 28 24" fill="currentColor"><path d="M4 4h20v3h3v14h-6v-4H7v4H1V7h3zm3 4v3H4v3h3v3h3v-3h3v-3h-3V8zm12 2v3h3v-3zm4 4v3h3v-3z"/></svg>';
    const name = doc.createElement('span');
    name.className = 'site-brand-name';
    name.textContent = BRAND;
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
  if (back) {
    back.href = homeURL;
    back.textContent = '← 返回游戏厅';
  }
  const eyebrow = doc.querySelector('header .eyebrow');
  if (eyebrow) eyebrow.textContent = '经典重混 · 开机即玩';

  const title = doc.getElementById('title');
  const updateTitle = () => {
    const text = title?.textContent.trim();
    if (!text || text.startsWith('正在')) {
      doc.title = BRAND;
      return;
    }
    doc.title = `${text} · ${BRAND}`;
    doc.getElementById('game')?.setAttribute('aria-label', `${text}游戏画面`);
  };
  const observer = new MutationObserver(updateTitle);
  if (title) observer.observe(title, {childList: true, characterData: true, subtree: true});
  updateTitle();
  return Object.freeze({destroy() { observer.disconnect(); }});
}

if (typeof document !== 'undefined') initPixelBrand();
