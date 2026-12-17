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


/* Editable brand names use the same local serif typeface as the original design. */
window.renderSmolenkaBrand = (target, value, gallery = false) => {
 const name=String(value||'СмОленька').trim()||'СмОленька';
 const original='СмОленька';
 if(gallery)target.setAttribute('aria-label',name+' — визитка');
 else target.setAttribute('aria-label',name);
 if(name===original)return;
 if(!document.getElementById('editable-brand-style')){
  const style=document.createElement('style');style.id='editable-brand-style';
  style.textContent=`
   @font-face{font-family:SmolenkaTitle;src:url('/gallery/title.woff') format('woff');font-weight:400;font-style:normal;font-display:swap}
   .editable-wordmark{display:block;color:#68441f;font:400 60px/1 SmolenkaTitle,Georgia,serif;letter-spacing:-.025em;white-space:normal;overflow-wrap:anywhere;text-align:center;width:min(100%,300px);margin:0 auto}
   .brand .editable-gallery-wordmark{display:block;width:202px;max-width:calc(100vw - 85px);min-width:0;color:#69421d;font:400 39px/1 SmolenkaTitle,Georgia,serif;letter-spacing:-.025em;overflow-wrap:anywhere;text-align:left}
   @media(max-width:850px){.brand .editable-gallery-wordmark{width:158px}}
   @media(max-width:700px){.brand .editable-gallery-wordmark{width:175px}}
   @media(max-width:500px){.editable-wordmark{width:93%}}
  `;document.head.append(style);
 }
 const label=document.createElement('span');
 label.className=gallery?'editable-gallery-wordmark':'editable-wordmark';
 label.textContent=name;
 if(gallery){
  const image=target.querySelector('img+img');
  if(image)image.replaceWith(label);else target.append(label);
 }else target.replaceChildren(label);
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const fit=()=>{
  if(!label.isConnected||!ctx)return;
  const max=gallery?39:60,min=gallery?20:27;
  const css=getComputedStyle(label);
  ctx.font='400 '+max+'px '+css.fontFamily;
  const width=ctx.measureText(name).width;
  const available=label.clientWidth;
  if(available>0&&width>0)label.style.fontSize=Math.max(min,Math.min(max,max*(available-2)/width))+'px';
 };
 fit();if(document.fonts)document.fonts.ready.then(fit);
 if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(fit);observer.observe(label);}
 else window.addEventListener('resize',fit,{passive:true});
};

window.catalogReady=fetch('/content.json',{cache:'no-cache'}).then(r=>{
 if(!r.ok)throw Error('catalog');return r.json()
}).then(c=>{
 const url=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 for(const l of c.links)l.url=url(l.url);
 const nav=document.querySelector('.links');
 if(!nav)return c;
 const originals=[...nav.querySelectorAll('[data-contact]')];
 const buttons=c.links.filter(l=>l.enabled).map(l=>{
 const source=originals.find(a=>a.dataset.contact===l.id),a=(source||originals[1]).cloneNode(true);
 if(!source)a.querySelector('.iconbox').textContent='↗';
 a.dataset.contact=l.id;a.classList.toggle('primary',!!l.primary);
 a.querySelector('strong').textContent=l.title;a.querySelector('.hint').textContent=l.hint||'';
 if(l.url){a.href=l.url;a.removeAttribute('aria-disabled')}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true')}
 return a});
 nav.replaceChildren(...buttons);
 document.title=c.brand+' — '+c.slogan;
 window.renderSmolenkaBrand(document.querySelector('h1'),c.brand);
 document.querySelector('.subtitle').textContent=c.subtitle;
 document.querySelector('.slogan').textContent=c.slogan;
 const share=document.querySelector('#share');share.style.display=c.share?'':'none';
 share.lastChild.textContent=c.shareText;
 window.dispatchEvent(new Event('resize'));return c
});
