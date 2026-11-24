(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduce&&'IntersectionObserver'in window){
 const items=[...document.querySelectorAll('.work-section .section-heading,.project-card,.expertise-section .section-heading,.service-row,.approach-section .section-heading,.about-section .about-left,.about-section .about-right,.final-cta .cta-top')];
 const obs=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('cardah-visible');obs.unobserve(entry.target);}}},{threshold:.07,rootMargin:'0px 0px 60px 0px'});
 for(const el of items){el.classList.add('cardah-reveal');obs.observe(el)}
 document.body.classList.add('cardah-reveal-ready');
 // Never trap content invisible when switching tabs or restoring a page.
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){for(const el of items){if(el.getBoundingClientRect().top<innerHeight+100)el.classList.add('cardah-visible')}}});
}
// Make images lazy outside the first viewport without touching the WebGL canvas.
for(const img of document.querySelectorAll('.project-image-wrap img,.about-section img,.tools-teaser img')){if(!img.hasAttribute('loading'))img.loading='lazy';if(!img.hasAttribute('decoding'))img.decoding='async'}
// Give in-page navigation a consistent offset without changing existing routes.
for(const link of document.querySelectorAll('a[href^="#"]')){link.addEventListener('click',()=>{const nav=document.querySelector('.main-nav');if(nav?.classList.contains('is-open')){const toggle=document.querySelector('.menu-toggle');toggle?.click()}})}
})();