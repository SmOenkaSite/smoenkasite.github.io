// Вставьте полный адрес с https:// между кавычками. Сохраните запятые.
// Пустая строка оставляет плашку видимой с пометкой «Скоро».
window.SMOLENKA = {
  vk:        "https://vk.ru/vremy.art2311",
  telegram:  "https://t.me/EpoxyArt2311",
  max:       "",
  instagram: "https://www.instagram.com/smolen.ka.2311",
  gallery:   "https://smoenkasite.github.io/gallery/"
};

(() => {
  if (window.__smolenkaInteractionGuard) return;
  window.__smolenkaInteractionGuard = true;
  if (!document.getElementById('interaction-guard')) {
    const style = document.createElement('style');
    style.id = 'interaction-guard';
    style.textContent = "html, body, body * {\n  -webkit-user-select: none !important;\n  user-select: none !important;\n  -webkit-touch-callout: none !important;\n}\nimg, svg, a { -webkit-user-drag: none; }\n::selection { background: transparent !important; color: inherit !important; }\ninput, textarea, [contenteditable]:not([contenteditable=\"false\"]),\n[contenteditable]:not([contenteditable=\"false\"]) * {\n  -webkit-user-select: text !important;\n  user-select: text !important;\n  -webkit-touch-callout: default !important;\n}";
    document.head.append(style);
  }
  const editable = target => {
    const element = target instanceof Element ? target : target?.parentElement;
    return Boolean(element && (element.isContentEditable || element.closest('input, textarea')));
  };
  const cancel = event => {
    if (!editable(event.target)) event.preventDefault();
  };
  for (const type of ['selectstart','copy','cut','dragstart','contextmenu']) {
    document.addEventListener(type, cancel, true);
  }
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !editable(event.target)
        && (['KeyA','KeyC','KeyX'].includes(event.code) || /^[acx]$/i.test(event.key))) {
      event.preventDefault();
    }
  }, true);
  document.addEventListener('selectionchange', () => {
    const selection = document.getSelection();
    if (selection && !selection.isCollapsed && !editable(selection.anchorNode)) selection.removeAllRanges();
  });
})();
