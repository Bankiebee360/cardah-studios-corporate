/* CARDAH V36: lightweight motion enhancement, no dependencies */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const progress = document.createElement('div');
  progress.id = 'v36-scroll-progress';
  progress.setAttribute('aria-hidden','true');
  document.body.appendChild(progress);
  const header = document.querySelector('#site-header');
  let queued = false;
  const update = () => {
    const max = Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
    progress.style.transform = `scaleX(${Math.min(1,Math.max(0,window.scrollY/max))})`;
    if(header) header.classList.toggle('v36-scrolled',window.scrollY>24);
    queued=false;
  };
  const onScroll = () => {if(!queued){queued=true;requestAnimationFrame(update)}};
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll,{passive:true});
  update();
  if (!('IntersectionObserver' in window)) return;
  // Avoid elements already controlled by the existing .fade and hero animation systems.
  const targets = document.querySelectorAll('.section-head:not(.fade), .project-feature:not(.fade), .services .service-row:not(.fade), main > section > h1, main > section > h2');
  const observer = new IntersectionObserver((entries) => {
    for(const entry of entries){
      if(entry.isIntersecting){entry.target.classList.add('v36-visible');observer.unobserve(entry.target);}
    }
  },{threshold:0.06,rootMargin:'0px 0px -24px 0px'});
  targets.forEach((el,i) => {
    el.style.setProperty('--v36-delay',`${Math.min(i%3,2)*75}ms`);
    el.classList.add('v36-enter');
    observer.observe(el);
  });
})();
