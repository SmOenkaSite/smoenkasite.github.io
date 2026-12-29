// Вставьте полный адрес с https:// между кавычками. Сохраните запятые.
// Пустая строка оставляет плашку видимой с пометкой «Скоро».
window.SMOLENKA = {
  "gallery": "https://smoenkasite.github.io/gallery/",
  "vk": "https://vk.ru/smolenka.art2311",
  "max": "https://max.ru/u/f9LHodD0cOIPcsUTIoBRPW59T2A7QlNnQYbj5jPFVEwqyEn6qC7yST8PILo",
  "instagram": "https://www.instagram.com/smolen.ka.2311",
  "telegram": "https://t.me/EpoxyArt2311"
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
 const name=String(value||'СмОленька.art').trim()||'СмОленька.art';
 if(!target)return;
 target.setAttribute('aria-label',gallery?name+' — визитка':name);
 const previous=target.querySelector('.editable-wordmark,.editable-gallery-wordmark');
 if(previous&&previous.textContent===name){
   // Static text is already present; still fit it below after the font is ready.
 }else if(previous){previous.textContent=name}
 else{
  const label=document.createElement('span');
  label.className=gallery?'editable-gallery-wordmark':'editable-wordmark';label.textContent=name;
  if(gallery){const image=target.querySelector('img+img');if(image)image.replaceWith(label);else target.append(label)}
  else target.replaceChildren(label);
 }
 const label=target.querySelector('.editable-wordmark,.editable-gallery-wordmark');
 if(!label)return;
 if(target.__smolenkaFit){window.removeEventListener('resize',target.__smolenkaFit);target.__smolenkaFit=null}
 // The ordinary public brand is rendered as the same static text from first paint.
 // Use responsive CSS sizing for it; do not resize it when content.json arrives.
 if(name==='СмОленька.art'){delete label.dataset.brandCustom;label.style.fontSize='';return}
 label.dataset.brandCustom='1';
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!label||!ctx)return;
 let scheduled=false;
 const fit=()=>{
  if(!label.isConnected||scheduled)return;
  scheduled=true;requestAnimationFrame(()=>{
    scheduled=false;if(!label.isConnected)return;
    const max=gallery?39:60,min=gallery?20:27;
    const css=getComputedStyle(label);ctx.font='400 '+max+'px '+css.fontFamily;
    const width=ctx.measureText(name).width,available=label.clientWidth;
    if(available>0&&width>0){
      const size=Math.round(Math.max(min,Math.min(max,max*(available-2)/width))*10)/10;
      if(label.style.fontSize!==size+'px')label.style.fontSize=size+'px';
    }
  })
 };
 // Fit on viewport changes, not element-height changes from our own font update.
 if(target.__smolenkaFit)window.removeEventListener('resize',target.__smolenkaFit);
 target.__smolenkaFit=fit;window.addEventListener('resize',fit,{passive:true});
 fit();if(document.fonts)document.fonts.ready.then(fit);
};

window.smolenkaPhone = value => {
 const s=typeof value==='string'?value.trim():'';
 if(!/^[+0-9 ()-]+$/.test(s))return '';
 const p=s.replace(/[^+0-9]/g,'');
 return /^\+?[0-9]{7,15}$/.test(p)?'tel:'+p:'';
};
// A draft may be supplied by the isolated workshop preview iframe, never on a top-level page.
const query=new URLSearchParams(location.search),previewRev=query.get('rev')||'';
const previewMode=window.parent!==window&&query.get('workshop-preview')==='1'&&/^[A-Za-z0-9_-]{8,128}$/.test(previewRev);
let previewAssets=new Map(),previewScroll=0,previewSent=false,previewHead='';
function previewPost(type,details={}){
 if(previewMode)window.parent.postMessage({type,rev:previewRev,...details},location.origin);
}
window.smolenkaPreviewApplied=()=>{if(previewMode&&!previewSent){
 previewSent=true;requestAnimationFrame(()=>{
  if(previewScroll)window.scrollTo(0,previewScroll);
  previewPost('smolenka-preview-applied');
 })
}};
window.smolenkaPreviewError=()=>previewPost('smolenka-preview-error');
function catalogSource(){
 if(!previewMode)return fetch('/content.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json()});
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>{window.removeEventListener('message',receive);reject(Error('preview timeout'))},10000);
  function receive(e){
   if(e.source!==window.parent||e.origin!==location.origin||e.data?.type!=='smolenka-preview-data'||e.data.rev!==previewRev)return;
   window.removeEventListener('message',receive);clearTimeout(timeout);
   try{
    if(!e.data.data||!Array.isArray(e.data.assets||[]))throw Error('draft');
    const assets=e.data.assets||[];
    if(assets.length>300)throw Error('assets');
    let bytes=0;
    for(const a of assets){
      if(!a||!(/^(photos|studio)\/[a-zA-Z0-9_-]+\.webp$/).test(a.src)||!(a.blob instanceof Blob)||a.blob.type!=='image/webp'||a.blob.size>15000000)throw Error('asset');
      bytes+=a.blob.size;if(bytes>120000000)throw Error('assets');
      previewAssets.set(a.src,a.blob);
    }
    previewScroll=Math.max(0,Math.min(10000000,Number(e.data.scrollY)||0));
    previewHead=/^[a-f0-9]{40}$/i.test(e.data.head||'')?e.data.head:'';
    window.smolenkaPreviewFocus=typeof e.data.focusId==='string'?e.data.focusId:'';
    resolve(e.data.data);
   }catch(error){reject(error)}
  }
  window.addEventListener('message',receive);previewPost('smolenka-preview-ready')
 })
}
if(previewMode){
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('a[href]');if(!a)return;
  e.preventDefault();e.stopPropagation();previewPost('smolenka-preview-link',{label:a.getAttribute('aria-label')||a.textContent.trim()})
 },true);
 document.addEventListener('auxclick',e=>{if(e.target.closest?.('a[href]')){e.preventDefault();e.stopPropagation()}},true);
 let pending=false;window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;previewPost('smolenka-preview-scroll',{scrollY:window.scrollY})})}},{passive:true});
}
window.smolenkaPhotoPath=src=>previewMode?(previewAssets.get(src)||(previewHead?'https://raw.githubusercontent.com/SmOenkaSite/smoenkasite.github.io/'+previewHead+'/gallery/'+src:src)):src;
window.applySmolenkaTheme=theme=>{
 if(!theme||typeof theme!=='object')return;
 const root=document.documentElement;
 const colors={accent:'--smol-accent',title:'--smol-title',detail:'--smol-detail'};
 const contrast=hex=>{
  const rgb=hex.match(/.{2}/g).slice(0,3).map(v=>parseInt(v,16)/255);
  const lum=rgb.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  return lum>.179?'#172b27':'#fff';
 };
 for(const [field,prop] of Object.entries(colors)){
  const value=theme[field];if(typeof value!=='string'||!/^#[0-9a-f]{6}$/i.test(value))continue;
  root.style.setProperty(prop,value);root.dataset['smol'+field[0].toUpperCase()+field.slice(1)]='1';
  if(field==='accent')root.style.setProperty('--smol-accent-ink',contrast(value.slice(1)))
 }
 if(Number.isFinite(theme.radius)&&theme.radius>=0&&theme.radius<=28){root.style.setProperty('--smol-radius',Math.round(theme.radius)+'px');root.dataset.smolRadius='1'}
 if(['default','compact','wide'].includes(theme.grid))root.dataset.smolGrid=theme.grid;
 if(theme.motion===false){root.dataset.smolMotion='off';window.dispatchEvent(new Event('smolenka-theme'))}
};
window.catalogReady=catalogSource().then(c=>{
 const url=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 if(!c||!Array.isArray(c.links)||!Array.isArray(c.works))throw Error('catalog');
 if(previewMode){c.brand=String(c.brand||'СмОленька.art');c.heading=String(c.heading||'Галерея работ')}
 if(typeof c.brand!=='string'||!c.brand.trim()||typeof c.heading!=='string'||!c.heading.trim())throw Error('catalog');
 for(const l of c.links){
  if(!l||typeof l.id!=='string'||typeof l.title!=='string')throw Error('catalog');
  l.url=url(l.url);
 }
 const path=/^(photos|studio)\/[a-zA-Z0-9_-]+\.webp$/;
 for(const w of c.works){
  if(!w||typeof w.id!=='string'||typeof w.title!=='string'||typeof w.category!=='string'||!Array.isArray(w.media)||
     w.media.some(f=>!f||typeof f.src!=='string'||!path.test(f.src))||
     (w.media.length&&!w.media.some(f=>f.src===w.cover)))throw Error('catalog');
 }
 if(previewMode){
  for(const [src,blob] of previewAssets)previewAssets.set(src,URL.createObjectURL(blob));
  window.addEventListener('pagehide',()=>{for(const u of previewAssets.values())if(typeof u==='string')URL.revokeObjectURL(u)},{once:true});
 }
 window.applySmolenkaTheme(c.theme);
 const nav=document.querySelector('.links');
 if(!nav)return c;
 const originals=[...nav.querySelectorAll('[data-contact]')];
 const buttons=c.links.filter(l=>l.enabled===true).map(l=>{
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
 const phone=document.querySelector('#contact-phone'),tel=window.smolenkaPhone(c.phone);
 if(phone){phone.hidden=!(c.showPhone&&tel);if(!phone.hidden){phone.href=tel;phone.querySelector('span').textContent=c.phone}else phone.removeAttribute('href')}
 window.dispatchEvent(new Event('resize'));window.smolenkaPreviewApplied();return c
});
// Keep fallback links functional when the live catalogue is unavailable, and indicate their status.
window.catalogReady.catch(()=>{
 window.smolenkaPreviewError();
 const n=document.querySelector('#catalog-note');
 if(n){n.hidden=false;n.textContent='Не удалось обновить контакты. Показаны резервные ссылки, они могут быть неактуальны.'}
 const h=document.querySelector('h1 .editable-wordmark');
 if(h)window.renderSmolenkaBrand(h.parentElement,h.textContent);
});
