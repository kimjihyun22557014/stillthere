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
 const before=document.getElementById('demoImageBefore'),after=document.getElementById('demoImageAfter');
 const title=document.getElementById('demoTitle'),first=document.getElementById('demoBefore'),second=document.getElementById('demoAfter'),close=document.getElementById('demoClose');
 const scenes={
 corridor:{title:'복도',before:'ui-corridor-before.jpg',after:'ui-corridor-after.jpg'},
 room:{title:'방 상·하단 글자와 버튼',before:'ui-room-before.jpg',after:'ui-room-after.jpg'},
 light:{title:'문 주변의 빛',after:'ui-door-light.jpg'},
 scroll:{title:'인터뷰 스크롤 안내',after:'ui-scroll-after.jpg'},
 ending:{title:'눈에 띄는 엔딩 버튼',after:'ui-ending-after.jpg'}
 };
 let scene='corridor',mode='before',previousSlide='',returnFocus=null,closingTimer;
 function setMode(value){
  const data=scenes[scene];mode=data.before?value:'after';
  before.hidden=mode!=='before';after.hidden=mode!=='after';
  first.setAttribute('aria-pressed',String(mode==='before'));second.setAttribute('aria-pressed',String(mode==='after'));
  title.textContent=data.title+(data.before?' · 수정 '+(mode==='before'?'전 · UI 재현':'후'):'');
 }
 function open(name){
  clearTimeout(closingTimer);scene=name;const data=scenes[name];returnFocus=document.activeElement;
  before.src='presentation-assets/'+(data.before||data.after);after.src='presentation-assets/'+data.after;
  before.alt=data.title+' 수정 전 UI 재현 전체 화면';after.alt=data.title+' 실제 수정 후 화면';
  first.parentElement.hidden=!data.before;close.textContent=name==='corridor'?'비교 마치기 →':'닫기 ×';
  modal.hidden=false;modal.classList.remove('leaving');modal.classList.add('entering');
  document.body.classList.add('interface-demo-open');document.querySelector('main').inert=true;
  setMode('before');(data.before?second:close).focus();
 }
 function dismiss(animated=true){
  document.body.classList.remove('interface-demo-open');document.querySelector('main').inert=false;
  if(!animated){clearTimeout(closingTimer);modal.hidden=true;modal.classList.remove('leaving');return}
  modal.classList.remove('entering');modal.classList.add('leaving');
  closingTimer=setTimeout(()=>{modal.hidden=true;modal.classList.remove('leaving');gallery.classList.remove('revealed');void gallery.offsetWidth;gallery.classList.add('revealed');if(returnFocus&&returnFocus.isConnected&&!returnFocus.closest('[hidden]'))returnFocus.focus();else document.querySelector('[data-demo="room"]').focus()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:450);
 }
 first.onclick=()=>setMode('before');second.onclick=()=>setMode('after');close.onclick=()=>dismiss();
 document.querySelectorAll('[data-demo]').forEach(button=>button.addEventListener('click',()=>open(button.dataset.demo)));
 document.addEventListener('keydown',e=>{
  if(modal.hidden)return;
  if(['ArrowRight','PageDown','ArrowLeft','PageUp','Escape'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();
   if(e.key==='Escape')dismiss();else if(e.key==='ArrowLeft'||e.key==='PageUp')setMode('before');else if(scenes[scene].before&&mode==='before')setMode('after');else dismiss();
  }
  if(e.key==='Tab'){const buttons=[...modal.querySelectorAll('button')].filter(b=>!b.closest('[hidden]'));const firstButton=buttons[0],lastButton=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===firstButton){e.preventDefault();lastButton.focus()}else if(!e.shiftKey&&document.activeElement===lastButton){e.preventDefault();firstButton.focus()}}
 },true);
 function sync(id){if(id===previousSlide)return;previousSlide=id;if(id==='interface'&&matchMedia('(min-width:801px)').matches)open('corridor');else dismiss(false)}
 document.addEventListener('presentationchange',e=>sync(e.detail.id));
 const current=document.querySelector('main>.slide:not([hidden])');sync(document.body.classList.contains('deck-mode')?current?.id:'');
})();
