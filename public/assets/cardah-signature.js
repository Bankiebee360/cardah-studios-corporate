(()=>{'use strict';
// Ensure a floating back-to-top control never covers the contact shortcut.
const back=document.querySelector('.studio-top');const contact=document.querySelector('.cardah-wa-float');
if(back&&contact){back.style.bottom='calc(94px + env(safe-area-inset-bottom, 0px))';}
// Improve external-link security without changing navigation behavior.
document.querySelectorAll('a[target="_blank"]').forEach(a=>{const rel=new Set((a.getAttribute('rel')||'').split(/\s+/).filter(Boolean));rel.add('noopener');rel.add('noreferrer');a.setAttribute('rel',[...rel].join(' '));});
})();