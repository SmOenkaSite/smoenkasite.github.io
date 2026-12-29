'use strict';
window.catalogReady.then(c=>{
const byId=id=>document.getElementById(id);
const grid=byId('grid'),filters=byId('filters'),viewer=document.querySelector('dialog'),stage=byId('stage'),thumbs=byId('thumbs');
const works=c.works.filter(w=>!w.hidden&&w.media.length);
const categoryList=['Все работы',...new Set(works.map(w=>w.category))];
let work=null,index=0,opener=null;
const hero=works.find(w=>w.id===c.featured);
const featured=byId('featured-bag'),featuredOpen=byId('featured-open'),featuredOrder=byId('featured-order');
const q=s=>document.querySelector(s);
document.title=c.heading+' · '+c.brand;
window.renderSmolenkaBrand(q('a.brand'),c.brand,true);
const words=c.heading.trim().split(' '),end=words.pop();
q('h1').replaceChildren(words.join(' ')+' ',node('em','',end));q('.intro p').textContent=c.intro;
q('footer em').textContent=c.footer;q('footer a').textContent=c.back;filters.hidden=!c.filters;
const nav=q('nav'),phone=q('.phone'),socials=[...nav.querySelectorAll('[data-social]')];
nav.replaceChildren();
const tel=window.smolenkaPhone(c.phone);
if(c.showPhone&&tel){phone.hidden=false;phone.lastChild.textContent=c.phone;phone.href=tel;nav.append(phone)}
for(const l of c.links.filter(l=>l.enabled&&l.url&&l.header)){
 let a=socials.find(s=>s.dataset.social===l.id)||node('a','',l.id==='max'?'MAX':l.title.slice(0,2));
 a.href=l.url;a.title=l.title;a.setAttribute('aria-label',l.title);nav.append(a)
}
function order(a,w){
 const link=c.links.find(l=>l.id===c.channel&&l.enabled&&l.url);
 a.hidden=!link;if(!link){a.removeAttribute('href');return}
 let url=new URL(link.url);
 if(link.id==='telegram'&&url.hostname==='t.me'&&c.orderText)url.searchParams.set('text',c.orderText.replaceAll('{товар}',()=>w.title));
 a.href=url.href;a.textContent=w===hero?c.order:c.ask;
}
if(hero){
 featuredOpen.onclick=()=>open(hero,featuredOpen);
 featuredOpen.setAttribute('aria-label','Посмотреть фотографии · '+hero.title);
 const pic=featuredOpen.querySelector('img');pic.src=window.smolenkaPhotoPath(hero.cover);pic.alt=hero.title;
 q('.featured-view').textContent='Смотреть серию';
 byId('featured-title').textContent=hero.title;
 q('.featured-badge').textContent=c.badge;q('.featured-badge').hidden=!c.badge;
 q('.featured-copy p').textContent=hero.promo||hero.description;
 order(featuredOrder,hero);
 const l=c.links.find(l=>l.id===c.channel);
 q('.featured-channel').textContent=featuredOrder.hidden?'':l.title
}
function node(tag,cls='',txt=''){const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e;}
function render(cat){
 grid.replaceChildren();
 featured.hidden=!hero||cat!==categoryList[0];
 for(const button of filters.children)button.setAttribute('aria-pressed',String(button.dataset.category===cat));
 for(const item of works.filter(w=>cat===categoryList[0]?w!==hero:w.category===cat)){
  const card=node('button','tile'),frame=node('span','frame'),im=node('img'),label=node('span','eyebrow',item.category);
  card.type='button';card.dataset.id=item.id;card.setAttribute('aria-haspopup','dialog');
  im.alt='';im.src=window.smolenkaPhotoPath(item.cover);im.decoding='async';if(grid.childElementCount>2)im.loading='lazy';
  frame.append(im,node('span','tag',item.media.length+' кадр'+(new Intl.PluralRules('ru').select(item.media.length)==='one'?'':new Intl.PluralRules('ru').select(item.media.length)==='few'?'а':'ов')));
  card.append(frame,label,node('span','caption',item.title));
  card.onclick=()=>open(item,card);
  grid.append(card);
 }
}
function open(item,card){
 work=item;opener=card;
 byId('name').textContent=item.title;
 byId('work-desc').textContent=item.description;
 byId('work-category').textContent=item.category;
 const contact=byId('contact-work');
 order(contact,item);
 thumbs.replaceChildren();
 item.media.forEach((f,i)=>{
  const b=node('button','thumb'),im=node('img');b.type='button';im.alt='';im.src=window.smolenkaPhotoPath(f.src);im.loading='lazy';
  b.title=f.alt;b.setAttribute('aria-label',(i+1)+'. '+f.alt);
  b.append(im);b.onclick=()=>show(i);thumbs.append(b);
 });
 viewer.showModal();show(Math.max(0,item.media.findIndex(f=>f.src===item.cover)));byId('close').focus({preventScroll:true});
}
function show(next){
 if(!work)return;
 index=(next+work.media.length)%work.media.length;
 const f=work.media[index],im=node('img');
 im.src=window.smolenkaPhotoPath(f.src);im.alt=f.alt;im.width=f.w;im.height=f.h;im.decoding='async';
 im.onerror=()=>{if(stage.contains(im))stage.replaceChildren(node('p','error-note','Не удалось открыть фото.'))};
 stage.replaceChildren(im);
 byId("photo-label").textContent=f.visualization?f.alt+" · Детали уточняйте при заказе":f.alt;
 byId('position').textContent=(index+1)+' / '+work.media.length;
 byId('prev').disabled=byId('next').disabled=work.media.length<2;
 for(const [i,b] of [...thumbs.children].entries())b.setAttribute('aria-current',i===index?'true':'false');
 const t=thumbs.children[index];
 if(t)thumbs.scrollLeft=Math.max(0,t.offsetLeft-thumbs.offsetLeft-(thumbs.clientWidth-t.clientWidth)/2);
 const upcoming=work.media[(index+1)%work.media.length];if(upcoming!==f){const preload=new Image();preload.src=window.smolenkaPhotoPath(upcoming.src);}
}
byId('prev').onclick=()=>show(index-1);
byId('next').onclick=()=>show(index+1);
byId('close').onclick=()=>viewer.close();
viewer.onclose=()=>{stage.replaceChildren();thumbs.replaceChildren();work=null;opener?.focus({preventScroll:true});};
viewer.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));
};
let startPoint;
stage.ontouchstart=e=>{startPoint=e.touches.length===1?e.touches[0]:null};
stage.ontouchcancel=()=>{startPoint=null};
stage.ontouchend=e=>{
 if(!startPoint||window.visualViewport?.scale>1)return;
 const t=e.changedTouches[0],x=t.clientX-startPoint.clientX,y=t.clientY-startPoint.clientY;
 if(Math.abs(x)>Math.max(52,1.5*Math.abs(y)))show(index+(x<0?1:-1));
 startPoint=null;
};
for(const category of categoryList){
 const b=node('button','',category);b.type='button';b.dataset.category=category;b.onclick=()=>render(category);filters.append(b);
}
byId('empty').hidden=works.length>0;
render(categoryList[0]);
const focus=window.smolenkaPreviewFocus;
if(focus){
 const item=works.find(w=>w.id===focus);
 const card=item===hero?featuredOpen:[...grid.querySelectorAll('.tile')].find(t=>t.dataset.id===focus);
 if(item&&card)open(item,card)
}
window.smolenkaPreviewApplied();
}).catch(()=>{
 window.smolenkaPreviewError();
 const grid=document.getElementById('grid');
 const box=document.createElement('div');box.className='catalog-retry';box.setAttribute('role','status');
 const msg=document.createElement('p');msg.textContent='Не удалось загрузить галерею. Проверьте подключение и повторите.';
 const retry=document.createElement('button');retry.type='button';retry.textContent='Повторить';retry.onclick=()=>location.reload();
 box.append(msg,retry);grid.replaceChildren(box);
})
