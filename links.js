// Вставьте полный адрес с https:// между кавычками. Сохраните запятые.
// Пустая строка оставляет плашку видимой с пометкой «Скоро».
window.SMOLENKA = {
  vk:        "https://vk.ru/vremy.art2311",
  telegram:  "https://t.me/EpoxyArt2311",
  max:       "",
  instagram: "https://www.instagram.com/smolen.ka.2311",
  gallery:   "https://smoenkasite.github.io/gallery/"
};

 
// Keep page content non-selectable without intercepting link clicks or touch gestures.
(() => {
  const style = document.createElement('style');
  style.id = 'interaction-guard';
  style.textContent = `
    html, body, body * {
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
    }
    img, svg, a { -webkit-user-drag: none; }
    input, textarea, [contenteditable="true"], [contenteditable="true"] * {
      -webkit-user-select: text;
      user-select: text;
      -webkit-touch-callout: default;
    }
  `;
  document.head.append(style);
  const allowEditing = (target) => {
    const element = target instanceof Element ? target : target?.parentElement;
    return Boolean(element?.closest('input, textarea, [contenteditable="true"]'));
  };
  for (const type of ['selectstart', 'copy', 'cut', 'dragstart', 'contextmenu']) {
    document.addEventListener(type, (event) => {
      if (!allowEditing(event.target)) event.preventDefault();
    }, true);
  }
})();
