// The NES A button steers the gun in this game.
const labels = {'a': '调炮口', 'turbo-a': '连续转向'};
const update = () => {
  for (const [action, label] of Object.entries(labels)) {
    for (const button of document.querySelectorAll(`[data-action="${action}"]`)) {
      if (button.textContent !== label) button.textContent = label;
      button.setAttribute('aria-label', `${label}，1P`);
    }
  }
};
new MutationObserver(update).observe(document.body, {childList: true, subtree: true});
update();
