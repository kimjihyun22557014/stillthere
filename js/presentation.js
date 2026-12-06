(() => {
 'use strict';
 const slides = [...document.querySelectorAll('main > .slide')];
 const counter = document.getElementById('pageCounter');
 const title = document.getElementById('currentChapter');
 const prev = document.getElementById('previousSlide');
 const next = document.getElementById('nextSlide');
 const desktop = matchMedia('(min-width:801px)');
 let current = 0;
 const indexFromHash = () => slides.findIndex(s => '#' + s.id === location.hash);
 function paint() {
   counter.textContent = `${current + 1} / ${slides.length}`;
   title.textContent = slides[current].dataset.title;
   document.body.classList.toggle('paper-slide', slides[current].classList.contains('paper'));
   prev.disabled = current === 0; next.disabled = current === slides.length - 1;
   document.dispatchEvent(new CustomEvent('presentationchange',{detail:{id:slides[current].id}}));
   try { sessionStorage.setItem('presentation-position', slides[current].id); } catch (_) {}
 }
 function display(index, changeHash = true) {
   current = Math.max(0, Math.min(slides.length - 1, index));
   if (desktop.matches) {
     slides.forEach((s, i) => { s.hidden = i !== current; });
     slides[current].scrollTop = 0;
   } else {
     slides.forEach(s => { s.hidden = false; });
     slides[current].scrollIntoView({block:'start'});
   }
   if (changeHash) history.replaceState(null, '', '#' + slides[current].id);
   paint();
 }
 function mode() {
   document.body.classList.toggle('deck-mode', desktop.matches);
   display(current, false);
 }
 let initial = indexFromHash();
 if (initial < 0 && !location.hash) {
   try { initial = slides.findIndex(s => s.id === sessionStorage.getItem('presentation-position')); } catch (_) {}
 }
 current = Math.max(0, initial);
 mode();
 desktop.addEventListener('change', mode);
 document.addEventListener('presentationnext',()=>display(current+1));
 prev.addEventListener('click', () => display(current - 1));
 next.addEventListener('click', () => display(current + 1));
 document.addEventListener('keydown', e => {
   if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
   if (['ArrowRight','PageDown'].includes(e.key)) { e.preventDefault(); display(current + 1); }
   if (['ArrowLeft','PageUp'].includes(e.key)) { e.preventDefault(); display(current - 1); }
 });
 document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
   const index = slides.findIndex(s => '#' + s.id === a.getAttribute('href'));
   if (index >= 0) { e.preventDefault(); display(index); }
 }));
 addEventListener('hashchange', () => { const index = indexFromHash(); if (index >= 0) display(index, false); });
 let pending = false;
 addEventListener('scroll', () => {
   if (desktop.matches || pending) return;
   pending = true;
   requestAnimationFrame(() => {
     slides.forEach((s, i) => { if (s.getBoundingClientRect().top <= Math.min(innerHeight * .38,300)) current = i; });
     paint(); pending = false;
   });
 }, {passive:true});
})();

(() => {
 const modal=document.getElementById('interfaceDemo'),gallery=document.getElementById('interfaceGallery');
 const before=document.getElementById('demoImageBefore'),after=document.getElementById('demoImageAfter'),title=document.getElementById('demoTitle');
 const scenes={
 corridor:{title:'복도',before:'ui-corridor-before.jpg',after:'ui-corridor-after.jpg'},
 room:{title:'방 상·하단 글자와 버튼',before:'ui-room-before.jpg',after:'ui-room-after.jpg'},
 light:{title:'문 주변의 빛',after:'ui-door-light.jpg'},
 scroll:{title:'인터뷰 스크롤 안내',after:'ui-scroll-after.jpg'},
 ending:{title:'눈에 띄는 엔딩 버튼',after:'ui-ending-after.jpg'}
 };
 let scene='corridor',mode='before',previousSlide='',returnFocus=null,closingTimer,compared=false;
 function alignDemoTitle(){
  const image=mode==='before'?before:after,stage=image.parentElement;
  if(modal.hidden||!image.naturalWidth)return;
  const width=Math.min(stage.clientWidth,stage.clientHeight*image.naturalWidth/image.naturalHeight);
  title.parentElement.style.width=width+'px';
 }
 before.addEventListener('load',alignDemoTitle);after.addEventListener('load',alignDemoTitle);
 window.addEventListener('resize',alignDemoTitle);
 function setMode(value){
  const data=scenes[scene];mode=data.before?value:'after';
  before.hidden=mode!=='before';after.hidden=mode!=='after';
  title.textContent=data.before?(mode==='before'?'수정 전':'수정 후'):data.title;
  requestAnimationFrame(alignDemoTitle);
 }
 function open(name){
  clearTimeout(closingTimer);scene=name;const data=scenes[name];returnFocus=document.activeElement;
  before.src='presentation-assets/'+(data.before||data.after);after.src='presentation-assets/'+data.after;
  before.alt=data.title+' 수정 전 UI 재현 전체 화면';after.alt=data.title+' 실제 수정 후 화면';
  modal.hidden=false;modal.classList.remove('leaving');modal.classList.add('entering');
  document.body.classList.add('interface-demo-open');document.querySelector('main').inert=true;
  setMode('before');title.focus();
 }
 function dismiss(animated=true,advance=false){
  if(scene==='corridor'&&animated)compared=true;
  document.body.classList.remove('interface-demo-open');document.querySelector('main').inert=false;
  if(!animated){clearTimeout(closingTimer);modal.hidden=true;modal.classList.remove('leaving');return}
  modal.classList.remove('entering');modal.classList.add('leaving');
  closingTimer=setTimeout(()=>{modal.hidden=true;modal.classList.remove('leaving');if(advance){document.dispatchEvent(new Event('presentationnext'));return}gallery.classList.remove('revealed');void gallery.offsetWidth;gallery.classList.add('revealed');if(returnFocus&&returnFocus.isConnected&&!returnFocus.closest('[hidden]'))returnFocus.focus();else document.querySelector('[data-demo="room"]').focus()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:450);
 }
 document.querySelectorAll('[data-demo]').forEach(button=>button.addEventListener('click',()=>open(button.dataset.demo)));
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  const forwards=['ArrowRight','PageDown',' ','Enter'].includes(e.key),backwards=['ArrowLeft','PageUp'].includes(e.key);
  if(!modal.hidden){
   if(forwards||backwards||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();
    if(e.key==='Escape')dismiss();else if(backwards){if(mode==='after'&&scenes[scene].before)setMode('before');else dismiss()}else if(scenes[scene].before&&mode==='before')setMode('after');else dismiss(true,scene==='corridor');
   }else if(e.key==='Tab'){e.preventDefault();title.focus()}
   return;
  }
  if(previousSlide!=='interface')return;
  const shortcuts={'1':'room','2':'light','3':'scroll','4':'ending','r':'corridor','R':'corridor'};
  if(shortcuts[e.key]){e.preventDefault();e.stopImmediatePropagation();open(shortcuts[e.key]);return}
  if(forwards&&!compared){e.preventDefault();e.stopImmediatePropagation();open('corridor')}
 },true);
 function sync(id){if(id===previousSlide)return;previousSlide=id;compared=false;dismiss(false)}
 document.addEventListener('presentationchange',e=>sync(e.detail.id));
 const current=document.querySelector('main>.slide:not([hidden])');sync(document.body.classList.contains('deck-mode')?current?.id:'');
})();
