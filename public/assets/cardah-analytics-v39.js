/* V39: opt-in analytics. Never send form contents, contact destinations or query strings. */
(()=>{'use strict';
const ID='G-E1PJ9Y11KY', KEY='cardah.analytics.v39', PROD='cardah-studios-corporate.boluafolabi360.workers.dev';
if(location.hostname!==PROD)return;
let allowed=false, loaded=false, observer;
const seen=new Set();
const path=location.pathname.replace(/\/index\.html$/,'/');
const page=location.origin+path;
const services=['Architectural Design','Interior Design','3D Visualization','Branding & Visual Design','Construction & Project Delivery','Project Supervision & Renovation','Website & Application Development'];
function event(name,params={}){if(allowed&&loaded)window.gtag('event',name,{...params,page_location:page,page_referrer:''});}
function enable(){allowed=true;window['ga-disable-'+ID]=false;if(!loaded){loaded=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});window.gtag('js',new Date());window.gtag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:page,page_referrer:''});const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(tag);}else{window.gtag('consent','update',{analytics_storage:'granted'});}
 event('page_view');if(/^\/projects\/[^/]+/.test(path))event('project_view',{project_slug:path.split('/').pop().replace(/\.html$/,'')});
 if('IntersectionObserver'in window){observer?.disconnect();observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting&&allowed&&!seen.has(e.target)){seen.add(e.target);event('service_view',{service_name:e.target.querySelector('h3').textContent.trim()});observer.unobserve(e.target);}}},{threshold:0.5});if(/^\/services(?:\.html|\/)?$/.test(path))document.querySelectorAll('.cards .card').forEach(c=>{if(c.querySelector('h3'))observer.observe(c);});}}
function disable(){allowed=false;observer?.disconnect();if(loaded){window.gtag('consent','update',{analytics_storage:'denied'});window['ga-disable-'+ID]=true;}for(const c of document.cookie.split(';')){const n=c.split('=')[0].trim();if(/^_ga(?:_|$)/.test(n)){document.cookie=n+'=; Max-Age=0; path=/';document.cookie=n+'=; Max-Age=0; path=/; domain='+location.hostname;}}}
function save(v){try{localStorage.setItem(KEY,v);}catch{}if(v==='yes')enable();else disable();}
window.cardahAnalytics={enquiry(service,appointment){const name=services.includes(service)?service:'Other';event('generate_lead',{service_name:name});if(appointment)event('consultation_request',{service_name:name});}};
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;let u;try{u=new URL(a.href,location.href);}catch{return;}if(u.protocol==='mailto:')event('contact_click',{contact_method:'email'});else if(u.protocol==='tel:')event('contact_click',{contact_method:'phone'});else if(['wa.me','api.whatsapp.com','web.whatsapp.com','whatsapp.com'].includes(u.hostname))event('contact_click',{contact_method:'whatsapp'});else if(u.origin===location.origin&&/\/start-project(?:\.html|\/)?$/.test(u.pathname))event('start_project_click');});
document.addEventListener('change',e=>{if(e.target.matches?.('#start-form input[name="service"]')&&services.includes(e.target.value))event('service_select',{service_name:e.target.value});});
const panel=document.createElement('section');panel.className='ca39-panel';panel.setAttribute('aria-label','Analytics preferences');panel.hidden=true;panel.innerHTML='<strong>Privacy preferences</strong><p>Optional analytics help us improve this website. We do not send your enquiry details to analytics.</p><div><button type="button" data-choice="yes">Allow analytics</button><button type="button" data-choice="no">Decline</button></div>';
const toggle=document.createElement('button');toggle.type='button';toggle.className='ca39-toggle';toggle.textContent='Privacy preferences';toggle.setAttribute('aria-expanded','false');
function show(v){panel.hidden=!v;toggle.setAttribute('aria-expanded',String(v));}
toggle.addEventListener('click',()=>show(panel.hidden));panel.addEventListener('click',e=>{const v=e.target.dataset.choice;if(!v)return;save(v);show(false);toggle.focus();});document.body.append(panel,toggle);
let choice;try{choice=localStorage.getItem(KEY);}catch{}if(choice==='yes')enable();else if(choice!=='no')show(true);
})();
