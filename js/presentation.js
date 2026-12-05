(() => {
 'use strict';
 const slides = [...document.querySelectorAll('main > .slide')];
 const counter = document.getElementById('pageCounter');
 const title = document.getElementById('currentChapter');
 const prev = document.getElementById('previousSlide');
 const next = document.getElementById('nextSlide');
 let current = 0;
 function update() {
   const line = Math.min(innerHeight * .38, 300);
   let index = 0;
   slides.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) index = i; });
   current = index;
   counter.textContent = `${index + 1} / ${slides.length}`;
   title.textContent = slides[index].dataset.title;
   prev.disabled = index === 0; next.disabled = index === slides.length - 1;
   const ranges = [[1,1],[2,3],[4,5],[6,9],[10,11]];
   document.querySelectorAll('.chapter-nav a').forEach((a, i) => {
     if (index >= ranges[i][0] && index <= ranges[i][1]) a.setAttribute('aria-current', 'step');
     else a.removeAttribute('aria-current');
   });
 }
 function go(delta) { slides[Math.max(0, Math.min(slides.length - 1, current + delta))].scrollIntoView({block:'start'}); }
 prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
 document.addEventListener('keydown', e => {
   if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
   if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(1); }
   if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
 });
 let pending = false;
 addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(() => { update(); pending = false; }); } }, {passive:true});
 addEventListener('resize', update);
 document.querySelectorAll('[data-mode][type=button]').forEach(button => button.addEventListener('click', () => {
   document.getElementById('uiCompare').dataset.mode = button.dataset.mode;
   document.querySelectorAll('.compare-controls button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
 }));
 update();
})();
