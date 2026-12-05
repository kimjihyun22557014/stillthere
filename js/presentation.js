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
 document.querySelectorAll('.compare-controls button').forEach(button => button.addEventListener('click', () => {
   document.getElementById('uiCompare').dataset.mode = button.dataset.mode;
   document.querySelectorAll('.compare-controls button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
 }));
})();
