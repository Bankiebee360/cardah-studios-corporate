const menu=document.querySelector('.menu');const nav=document.querySelector('.nav');menu?.addEventListener('click',()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});document.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>{nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false')}));if('IntersectionObserver' in window){let io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.fade').forEach(e=>io.observe(e))}else document.querySelectorAll('.fade').forEach(e=>e.classList.add('visible'));
/* V23: pointer-driven 3D cards and scroll depth, progressive enhancement only. */
(()=>{
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const fine=window.matchMedia('(hover: hover) and (pointer: fine)');
 if(reduce.matches)return;
 const hero=document.querySelector('.hero-content');
 let ticking=false;
 const scrollMotion=()=>{
   if(hero){const y=Math.min(window.scrollY||0,750);hero.style.setProperty('--hero-shift',`${Math.round(y*.12)}px`);}
   ticking=false;
 };
 window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(scrollMotion);ticking=true;}},{passive:true});
 if(!fine.matches)return;
 document.querySelectorAll('.cards .card').forEach(card=>{
   card.addEventListener('pointermove',e=>{
     const r=card.getBoundingClientRect();
     const x=(e.clientX-r.left)/r.width-.5;
     const y=(e.clientY-r.top)/r.height-.5;
     card.style.transform=`perspective(1000px) rotateY(${(x*8).toFixed(2)}deg) rotateX(${(-y*8).toFixed(2)}deg) translateY(-4px)`;
   });
   card.addEventListener('pointerleave',()=>{card.style.transform='';});
 });
})();

/* V25: same-origin page fade, excluding anchors, modified clicks and downloads. */
(()=>{
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const veil=document.createElement('div');
 veil.className='page-transition-overlay';
 veil.setAttribute('aria-hidden','true');
 document.body.appendChild(veil);
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');
   if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
   let u;try{u=new URL(a.href,location.href)}catch{return}
   if(u.origin!==location.origin||u.protocol!=='https:'&&u.protocol!=='http:')return;
   if(u.pathname===location.pathname && u.search===location.search)return;
   if(!/\.html$|\/$/.test(u.pathname))return;
   e.preventDefault();
   veil.classList.add('is-leaving');
   window.setTimeout(()=>location.assign(u.href),240);
 });
 window.addEventListener('pageshow',()=>veil.classList.remove('is-leaving'));
})();

/* V29: accessible menu dismissal and state synchronization */
(()=>{
 const menu=document.querySelector('.menu'),nav=document.querySelector('.nav');
 if(!menu||!nav)return;
 const close=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();menu.focus()}});
 document.addEventListener('pointerdown',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menu.contains(e.target))close()});
 window.addEventListener('resize',()=>{if(window.innerWidth>1050)close()},{passive:true});
})();

/* V30 unified menu semantics: close when focus leaves, correct accessible name. */
(()=>{
const btn=document.querySelector('.header .menu-button'), nav=document.getElementById('main-nav');
if(!btn||!nav)return;
const sync=()=>{btn.setAttribute('aria-label',btn.getAttribute('aria-expanded')==='true'?'Close navigation menu':'Open navigation menu')};
const close=()=>{nav.classList.remove('open');btn.setAttribute('aria-expanded','false');sync()};
btn.addEventListener('click',()=>requestAnimationFrame(sync));
nav.addEventListener('click',e=>{if(e.target.closest('a[href]'))close()});
document.addEventListener('focusin',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!btn.contains(e.target))close()});
sync();
})();
