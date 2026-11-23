/* No dependencies, navigation interception, or continuous render loop. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;
  let optedOut = false;
  try { optedOut = localStorage.getItem('cardah-depth-motion') === 'off'; } catch (_) {}
  const enabled = () => !reduced.matches && !optedOut;
  const bound = new WeakSet();
  const surfaces = new Set();
  const animations = new Set();
  function reset(el) {
    el.style.removeProperty('--depth-x'); el.style.removeProperty('--depth-y');
    el.style.removeProperty('--depth-lift'); el.classList.remove('depth-active');
  }
  function attach(host, surface) {
    if (!surface || bound.has(host)) return;
    bound.add(host); surface.classList.add('depth-surface'); surfaces.add(surface);
    let frame = 0, latest;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; reset(surface); host.classList.remove('depth-active'); };
    host.addEventListener('pointermove', e => {
      if (!enabled() || !pointer.matches || e.pointerType === 'touch') return;
      latest = {x:e.clientX,y:e.clientY};
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!enabled() || !pointer.matches) return stop();
        const r = host.getBoundingClientRect();
        const x = Math.max(0,Math.min(1,(latest.x-r.left)/r.width));
        const y = Math.max(0,Math.min(1,(latest.y-r.top)/r.height));
        surface.style.setProperty('--depth-x', `${(0.5-y)*5}deg`);
        surface.style.setProperty('--depth-y', `${(x-0.5)*7}deg`);
        surface.style.setProperty('--depth-lift','-4px');
        surface.style.setProperty('--light-x',`${x*100}%`);
        surface.style.setProperty('--light-y',`${y*100}%`);
        host.classList.add('depth-active');
      });
    });
    host.addEventListener('pointerleave',stop);
    host.addEventListener('pointercancel',stop);
    host.addEventListener('focusout',stop);
  }
  function bind() {
    document.querySelectorAll('.project-card').forEach(el=>attach(el,el.querySelector('.project-image-wrap')));
    document.querySelectorAll('.frame').forEach(el=>attach(el,el.querySelector('img')));
    document.querySelectorAll('.tool-card').forEach(el=>attach(el,el.querySelector('.tool-mark')));
    const hero=document.querySelector('.hero-art');
    if(hero) attach(hero,hero.querySelector('.cb-shell'));
  }
  bind();
  const grid=document.querySelector('.projects-grid');
  if(grid)new MutationObserver(bind).observe(grid,{childList:true});
  // Case-study pages do not have the original site's reveal observer.
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        observer.unobserve(entry.target);
        if(!enabled() || !entry.target.animate)return;
        const a=entry.target.animate([{opacity:.25,transform:'perspective(1200px) translateY(24px) rotateX(3deg)'},{opacity:1,transform:'none'}],{duration:850,easing:'cubic-bezier(.22,.8,.24,1)'});
        animations.add(a); a.finished.then(()=>animations.delete(a),()=>animations.delete(a));
      });
    },{threshold:.08});
    document.querySelectorAll('.gallery .frame,.summary,.gallery-head').forEach(el=>observer.observe(el));
  }
  const footer=document.querySelector('.site-footer') || document.querySelector('body > footer');
  const control=document.createElement('button');
  control.type='button';control.className='depth-motion-control';
  function sync(){
    root.classList.toggle('cardah-motion-off',!enabled());
    control.textContent=enabled()?'DEPTH EFFECTS: ON':'DEPTH EFFECTS: OFF';
    control.setAttribute('aria-pressed',String(enabled()));
    control.setAttribute('aria-label','Enable depth motion effects');
    control.disabled=reduced.matches;
    if(!enabled()){surfaces.forEach(reset);document.querySelectorAll('.depth-active').forEach(el=>el.classList.remove('depth-active'));animations.forEach(a=>a.cancel());}
  }
  control.addEventListener('click',()=>{optedOut=!optedOut;try{localStorage.setItem('cardah-depth-motion',optedOut?'off':'on');}catch(_){}sync();});
  if(footer)footer.append(control);
  reduced.addEventListener('change',sync);
  pointer.addEventListener('change',()=>surfaces.forEach(reset));
  sync();
})();
