
(()=>{'use strict';
const gallery=document.querySelector('.gallery');if(!gallery)return;
const figures=[...gallery.querySelectorAll('figure.frame')].filter(f=>f.querySelector('img'));
if(!figures.length)return;
const title=document.querySelector('h1')?.textContent?.trim()||'Project';
const viewer=document.createElement('section');viewer.className='immersive-viewer';viewer.setAttribute('role','dialog');viewer.setAttribute('aria-modal','true');viewer.setAttribute('aria-label',title+' immersive image gallery');viewer.setAttribute('aria-hidden','true');
viewer.innerHTML='<div class="immersive-bar"><span class="immersive-project"></span><button type="button" class="immersive-close" aria-label="Close gallery">×</button></div><div class="immersive-stage"><button type="button" class="immersive-control immersive-prev" aria-label="Previous image">‹</button><img alt=""><button type="button" class="immersive-control immersive-next" aria-label="Next image">›</button></div><div class="immersive-footer"><span class="immersive-caption"></span><span class="immersive-count" aria-live="polite"></span></div>';
document.body.append(viewer);viewer.querySelector('.immersive-project').textContent=title;
const big=viewer.querySelector('.immersive-stage img'),caption=viewer.querySelector('.immersive-caption'),count=viewer.querySelector('.immersive-count');
let current=0,opener=null,touchX=null;
function render(){const fig=figures[current],img=fig.querySelector('img');big.src=img.currentSrc||img.src;big.alt=img.alt||title;caption.textContent=fig.querySelector('figcaption')?.textContent?.trim()||img.alt||title;count.textContent=String(current+1).padStart(2,'0')+' / '+String(figures.length).padStart(2,'0');const ahead=figures[(current+1)%figures.length].querySelector('img');if(ahead){const preload=new Image();preload.src=ahead.src;}}
function open(i,source){current=i;opener=source||document.activeElement;viewer.setAttribute('aria-hidden','false');document.body.classList.add('immersive-open');render();viewer.querySelector('.immersive-close').focus();}
function close(){viewer.setAttribute('aria-hidden','true');document.body.classList.remove('immersive-open');big.removeAttribute('src');opener?.focus?.();}
function move(delta){current=(current+delta+figures.length)%figures.length;render();}
figures.forEach((fig,i)=>{const img=fig.querySelector('img');img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','Open full-screen view '+(i+1)+' of '+figures.length);img.addEventListener('click',()=>open(i,img));img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i,img);}});});
const launch=document.createElement('button');launch.type='button';launch.className='immersive-trigger';launch.textContent=' View immersive gallery';launch.addEventListener('click',()=>open(0,launch));gallery.parentNode.insertBefore(launch,gallery);
viewer.querySelector('.immersive-close').addEventListener('click',close);viewer.querySelector('.immersive-prev').addEventListener('click',()=>move(-1));viewer.querySelector('.immersive-next').addEventListener('click',()=>move(1));
viewer.addEventListener('click',e=>{if(e.target===viewer||e.target===viewer.querySelector('.immersive-stage'))close();});
document.addEventListener('keydown',e=>{if(viewer.getAttribute('aria-hidden')==='true')return;if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='ArrowRight'){e.preventDefault();move(1);}else if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}else if(e.key==='Tab'){const nodes=[...viewer.querySelectorAll('button')];const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
viewer.querySelector('.immersive-stage').addEventListener('touchstart',e=>{touchX=e.changedTouches[0].screenX;},{passive:true});viewer.querySelector('.immersive-stage').addEventListener('touchend',e=>{if(touchX===null)return;const dx=e.changedTouches[0].screenX-touchX;if(Math.abs(dx)>55)move(dx<0?1:-1);touchX=null;},{passive:true});
})();
