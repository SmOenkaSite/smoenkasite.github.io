'use strict';
const byId=id=>document.getElementById(id);
const grid=byId('grid'),filters=byId('filters'),viewer=document.querySelector('dialog'),stage=byId('stage'),thumbs=byId('thumbs');
for(const a of document.querySelectorAll('[data-social]')){
 const url=window.SMOLENKA?.[a.dataset.social];
 if(url?.startsWith('https://'))a.href=url;
}
const works=window.works||[];
const categoryList=['Все работы',...new Set(works.map(w=>w.category))];
let work=null,index=0,opener=null;
const bag=works.find(item=>item.id==='beaded-bag');
const featured=byId('featured-bag'),featuredOpen=byId('featured-open'),featuredOrder=byId('featured-order');
if(bag)featuredOpen.onclick=()=>open(bag,featuredOpen);
function node(tag,cls='',txt=''){const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e;}
function render(cat){
 grid.replaceChildren();
 featured.hidden=!bag||cat!==categoryList[0];
 for(const button of filters.children)button.setAttribute('aria-pressed',String(button.dataset.category===cat));
 for(const item of works.filter(w=>cat===categoryList[0]?w!==bag:w.category===cat)){
  const card=node('button','tile'),frame=node('span','frame'),im=node('img'),label=node('span','eyebrow',item.category);
  card.type='button';card.dataset.id=item.id;card.setAttribute('aria-haspopup','dialog');
  im.alt='';im.src=item.cover;im.decoding='async';if(grid.childElementCount>2)im.loading='lazy';
  frame.append(im,node('span','tag',item.media.length+' кадр'+(item.media.length<5?'а':'ов')));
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
 contact.href=item===bag?featuredOrder.href:window.SMOLENKA?.telegram||'https://t.me/EpoxyArt2311';
 contact.textContent=item===bag?'Заказать сумку':'Спросить об изделии';
 byId('styled').textContent=item.id==='wedding-vd'?'В квадрате':'Стилизация';byId("actual").onclick=()=>show(item.styled);byId("styled").onclick=()=>show(0);
 thumbs.replaceChildren();
 item.media.forEach((f,i)=>{
  const b=node('button','thumb'),im=node('img');b.type='button';im.alt='';im.src=f.src;im.loading='lazy';
  b.title=f.alt;b.setAttribute('aria-label',(i+1)+'. '+f.alt);
  b.append(im);b.onclick=()=>show(i);thumbs.append(b);
 });
 viewer.showModal();show(0);byId('close').focus({preventScroll:true});
}
function show(next){
 if(!work)return;
 index=(next+work.media.length)%work.media.length;
 const styled=index<work.styled;
 byId('styled').setAttribute('aria-pressed',String(styled));
 byId('actual').setAttribute('aria-pressed',String(!styled));
 for(const [i,t] of [...thumbs.children].entries())t.hidden=(i<work.styled)!==styled;
 const f=work.media[index],im=node('img');
 im.src=f.src;im.alt=f.alt;im.width=f.w;im.height=f.h;im.decoding='async';
 im.onerror=()=>{if(stage.contains(im))stage.replaceChildren(node('p','error-note','Не удалось открыть фото.'))};
 stage.replaceChildren(im);
 byId('photo-label').textContent=styled?(work.id==='wedding-vd'?'Фото мастерской · квадратный кадр':'ИИ-визуализация · детали могут отличаться'):f.alt;
 byId('position').textContent=(index+1)+' / '+work.media.length;
 byId('prev').disabled=byId('next').disabled=work.media.length<2;
 for(const [i,b] of [...thumbs.children].entries())b.setAttribute('aria-current',i===index?'true':'false');
 const t=thumbs.children[index];
 if(t)thumbs.scrollLeft=Math.max(0,t.offsetLeft-thumbs.offsetLeft-(thumbs.clientWidth-t.clientWidth)/2);
 const upcoming=work.media[(index+1)%work.media.length];if(upcoming!==f){const preload=new Image();preload.src=upcoming.src;}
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
