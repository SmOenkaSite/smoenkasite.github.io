'use strict';
const byId=id=>document.getElementById(id);
const grid=byId('grid'),filters=byId('filters'),viewer=document.querySelector('dialog'),stage=byId('stage');
for(const a of document.querySelectorAll('[data-social]')){
 const url=window.SMOLENKA?.[a.dataset.social];
 if(url?.startsWith('https://'))a.href=url;
}
const works=window.works || [];
const categories=[...new Set(works.map(w=>w.category).filter(Boolean))];
let list=[],index=0;
function node(tag,cls,txt){
 const el=document.createElement(tag);el.className=cls;
 if(txt)el.textContent=txt;
 return el;
}
function render(category){
 grid.replaceChildren();
 for(const button of filters.children)button.setAttribute('aria-pressed',String(button.textContent===category));
 list=[];
 for(const work of works){
  if(category!=='Все'&&category!==work.category)continue;
  const start=list.length;
  work.media.forEach(file=>list.push({file,work}));
  const card=node('button','tile'),frame=node('span','frame'),img=node('img','');
  img.alt='';img.src=work.cover;img.decoding='async';if(grid.childElementCount>3)img.loading='lazy';
  if(work.focus)img.style.objectPosition=work.focus;
  frame.append(img);
  const video=work.media.some(isVideo);
  if(video||work.media.length>1)frame.append(node('span','tag',video?'▶ Видео':'1 / '+work.media.length));
  card.append(frame,node('span','caption',work.title));
  card.onclick=()=>{viewer.showModal();show(start)};
  grid.append(card);
 }
}
function isVideo(file){return /\.(mp4|webm)$/i.test(file)}
function clearStage(){
 const old=stage.querySelector('video');
 if(old){old.pause();old.removeAttribute('src');old.load()}
 stage.replaceChildren();
}
function show(i){
 clearStage();index=(i+list.length)%list.length;
 const {file,work}=list[index],video=isVideo(file);
 const el=document.createElement(video?'video':'img');
 if(video){el.controls=true;el.playsInline=true;el.preload='metadata';el.poster=work.cover;el.setAttribute('aria-label',work.title)}
 else el.alt=work.title;
 el.onerror=()=>{if(stage.contains(el))stage.replaceChildren(node('p','','Не удалось открыть файл'))};
 el.src=file;stage.append(el);
 byId('name').textContent=work.title;
 byId('position').textContent=(index+1)+' / '+list.length;
 byId('prev').disabled=byId('next').disabled=list.length===1;
}
byId('prev').onclick=()=>show(index-1);
byId('next').onclick=()=>show(index+1);
byId('close').onclick=()=>viewer.close();
viewer.onclose=clearStage;
viewer.onkeydown=e=>{
 if(e.target.tagName==='VIDEO')return;
 if(e.key==='ArrowRight')show(index+1);
 if(e.key==='ArrowLeft')show(index-1);
};
let touch;
stage.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
stage.ontouchend=e=>{
 if(!touch||e.target.tagName==='VIDEO'||window.visualViewport?.scale>1)return;
 const t=e.changedTouches[0],x=t.clientX-touch.clientX,y=t.clientY-touch.clientY;
 if(Math.abs(x)>Math.max(52,1.5*Math.abs(y)))show(index+(x<0?1:-1));
 touch=null;
};
if(categories.length>1)for(const category of ['Все',...categories]){
 const b=node('button','',category);b.onclick=()=>render(category);filters.append(b);
}
byId('empty').hidden=works.length>0;
render('Все');
