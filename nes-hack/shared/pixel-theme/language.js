// Set the language before painting. A link may override the saved preference.
(() => {
  const storageKey = 'fc-remix.language';
  const requested = () => new URL(location.href).searchParams.get('lang');
  const valid = code => code === 'zh' || code === 'en';
  function saved() {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  }
  function set(code, persist) {
    document.documentElement.lang = code === 'en' ? 'en' : 'zh-CN';
    if (persist) {
      try { localStorage.setItem(storageKey, code); } catch { /* URL still carries the preference. */ }
    }
  }
  const first = requested();
  set(valid(first) ? first : saved(), valid(first));
  function link(href) {
    const url = new URL(href, document.baseURI);
    if (document.documentElement.lang === 'en') url.searchParams.set('lang','en');
    else if (requested() === 'zh') url.searchParams.set('lang','zh');
    return url.href;
  }
  window.arcadeLanguage = {link};

  const originals = new WeakMap();
  function render() {
    const english = document.documentElement.lang === 'en';
    for (const [key, attribute] of [['en',null],['enLabel','aria-label'],['enPlaceholder','placeholder']]) {
      const selector = '[data-' + key.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + ']';
      for (const node of document.querySelectorAll(selector)) {
        if (!originals.has(node)) originals.set(node,{});
        const zh = originals.get(node);
        zh[key] ??= attribute ? node.getAttribute(attribute) : node.textContent;
        const value = english ? node.dataset[key] : zh[key];
        if (attribute) node.setAttribute(attribute, value);
        else node.textContent = value;
      }
    }
    for (const option of document.querySelectorAll('.language-switch button')) {
      option.setAttribute('aria-pressed',String(option.dataset.lang === (english ? 'en' : 'zh')));
    }
  }
  function init() {
    render();
    document.querySelector('.language-switch')?.addEventListener('click', event => {
      const option = event.target.closest('button[data-lang]');
      if (!option) return;
      const code = option.dataset.lang;
      if (!valid(code)) return;
      set(code,true);
      const url = new URL(location.href);
      url.searchParams.set('lang',code);
      history.replaceState(history.state,'',url);
      render();
      window.dispatchEvent(new CustomEvent('arcade-language',{detail:{pointer:event.detail>0}}));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init);
  else init();
  window.addEventListener('pageshow', event => {
    const code = saved();
    if (!event.persisted || !valid(code) || code === document.documentElement.lang.slice(0,2)) return;
    set(code,false);
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang',code);
      history.replaceState(history.state,'',url);
    }
    render();
    window.dispatchEvent(new Event('arcade-language'));
  });
})();
