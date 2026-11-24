(()=>{'use strict';
// Make externally hosted links safe without altering navigation.
for(const link of document.querySelectorAll('a[target="_blank"]')){const rel=new Set((link.getAttribute('rel')||'').split(/\s+/).filter(Boolean));rel.add('noopener');rel.add('noreferrer');link.setAttribute('rel',[...rel].join(' '));}
// Avoid eagerly decoding offscreen content. Keep the logo and first project image prioritized.
let index=0;for(const img of document.querySelectorAll('img')){if(!img.hasAttribute('decoding'))img.setAttribute('decoding','async');if(!img.hasAttribute('loading')&&index++>1)img.setAttribute('loading','lazy');}
})();