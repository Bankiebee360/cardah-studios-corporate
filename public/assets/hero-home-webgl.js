/* V6 performance wrapper: defer the Three.js scene until it is actually needed. */
(() => {
'use strict';
const target=document.getElementById('cardah-pool-home');
if(!target)return;
let started=false;
function load3D(){
 if(started)return;
 started=true;
(async()=>{
const root=document.querySelector('#cardah-pool-home'),host=root?.querySelector('.cb-shell');if(!host)return;
const fallback=()=>{const s=document.createElement('script');s.src='assets/hero-home-animation.js';document.body.append(s)};
let T,renderer;try{T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');renderer=new T.WebGLRenderer({antialias:true,alpha:true});}catch(e){console.warn('WebGL unavailable; restoring original animation',e);fallback();return}
host.querySelector('canvas')?.remove();renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','Interactive 3D house and pool. Drag to rotate, scroll to zoom.');host.prepend(renderer.domElement);
const compact3D=window.matchMedia('(max-width: 767px)').matches;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,compact3D?1.25:1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
const scene=new T.Scene();scene.background=new T.Color('#e4e9e9');const camera=new T.PerspectiveCamera(38,1,.1,100),target=new T.Vector3(.7,2.45,0);
const material=(c,r=.7,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});const white=material('#e6e4dc'),sand=material('#c9b9a4'),dark=material('#343a38',.35,.65),wood=material('#ac805e'),stone=material('#d7d1c6'),green=material('#6b8765');const glass=new T.MeshPhysicalMaterial({color:'#8eaab0',transparent:true,opacity:.66,roughness:.08,metalness:.14,clearcoat:1,side:T.DoubleSide}),water=new T.MeshPhysicalMaterial({color:'#438f9d',roughness:.12,metalness:.14,transparent:true,opacity:.89,clearcoat:1});
const pieces=[];function box(x,y,z,w,h,d,mat,stage=0){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);pieces.push({mesh,stage});return mesh}
box(1,-.25,0,17,.35,12,stone);box(0,0,0,8.6,.3,6.5,white,.03);
for(const x of [-3.8,0,3.8])for(const z of [-2.9,2.9]){box(x,1.7,z,.27,3.3,.27,white,.17);box(x,4.8,z,.27,3.1,.27,white,.55)}
box(0,3.28,0,8.6,.27,6.5,white,.48);box(0,6.48,0,8.8,.26,6.6,white,.79);
for(const [y,stage] of [[.25,.28],[3.48,.62]]){for(const z of [-3.05,3.05]){box(0,y+.15,z,8.4,.3,.22,sand,stage);box(0,y+2.63,z,8.4,.3,.22,white,stage);for(const x of [-4.05,-1.25,1.35,4.05])box(x,y+1.4,z,.35,2.3,.2,white,stage);for(const [x,w] of [[-2.7,2.3],[.05,2.15],[2.75,2.2]]){box(x,y+1.4,z,w,2.3,.065,glass,stage+.06);box(x,y+1.4,z,.05,2.3,.12,dark,stage+.07)}}for(const x of [-4.15,4.15]){box(x,y+1.4,0,.22,2.9,6.1,white,stage);for(const z of [-1.6,1.45])box(x,y+1.4,z,.06,2.2,1.5,glass,stage+.07)}}
for(const z of [-3.3,3.3])box(0,6.75,z,8.8,.42,.2,white,.85);for(const x of [-4.4,4.4])box(x,6.75,0,.2,.42,6.6,white,.85);
box(-.2,1.4,-3.32,1.4,2.45,.14,wood,.78);for(let i=0;i<3;i++)box(-.2,.07+i*.11,-4.12+i*.25,2.1,.12,.7,stone,.9);
for(let x=-3.8;x<-1.55;x+=.18)box(x,1.55,-3.3,.06,2.4,.11,wood,.87);
box(5.9,-.09,0,3.3,.24,7.3,white,.87);box(5.9,.06,0,2.9,.04,6.85,water,.94);for(const x of [4.25,7.55])box(x,.14,0,.2,.25,7.35,stone,.91);for(const z of [-3.65,3.65])box(5.9,.14,z,3.5,.25,.2,stone,.91);for(let z=-2.9;z<3;z+=.33)box(3.97,.18,z,.58,.04,.27,wood,.95);
for(const x of [-5.2,8.25])for(const z of [-3.5,-2,0,2,3.5]){box(x,.27,z,.13,.55,.13,green,.97);const bush=new T.Mesh(new T.IcosahedronGeometry(.42,0),green);bush.position.set(x,.8,z);bush.castShadow=true;scene.add(bush);pieces.push({mesh:bush,stage:.97})}

// Contemporary architectural detailing: cantilevers, layered facades, shading and curated site design.
const charcoal=material('#242b2d',.38,.48),bronze=material('#91765c',.35,.55),travertine=material('#b8afa0',.92),plaster=material('#f2eee6',.84),grass=material('#58734f',.98),lightStone=material('#e5dfd3',.88);
const warmGlass=new T.MeshPhysicalMaterial({color:'#b4c7c5',roughness:.055,metalness:.2,transparent:true,opacity:.48,clearcoat:1,side:T.DoubleSide});
const emit=new T.MeshStandardMaterial({color:'#e8c59b',emissive:'#ffc982',emissiveIntensity:1.15,roughness:.55});
// Double-height arrival volume and dramatic off-axis cantilevered upper suite.
box(-2.75,4.9,-3.53,3.6,2.65,.22,charcoal,.68);
box(-2.75,4.9,-3.68,3.15,2.28,.08,warmGlass,.71);
box(-2.75,6.38,-3.76,4.05,.23,1.05,plaster,.82);
box(-2.75,3.57,-3.74,4.05,.19,1.05,travertine,.72);
box(-2.75,4.88,-4.15,.12,2.55,.11,bronze,.75);
for(let x=-4.35;x<-1.05;x+=.52)box(x,4.88,-4.28,.065,2.55,.16,bronze,.82);
// Crisp horizontal shadow gaps and strong roof profiles.
for(const y of [3.33,6.54])for(const z of [-3.41,3.41])box(.05,y,z,9.2,.085,.28,charcoal,y>5?.9:.56);
box(0,6.94,-.1,9.35,.14,7.1,charcoal,.88);
box(0,7.09,-.1,9.1,.14,6.95,plaster,.91);
// Deep contemporary side fins and narrow vertical feature glazing.
for(const x of [-4.55,4.55]){box(x,4.83,0,.15,3.15,6.85,charcoal,.73);for(const z of [-2.55,-1.5,-.45,.6,1.65,2.7])box(x+(x<0?-.1:.1),4.83,z,.17,2.5,.09,bronze,.83)}
// Ground floor entrance canopy, slim steel columns and recessed entry lighting.
box(-.2,2.95,-4.15,3.25,.18,2.2,charcoal,.61);
for(const x of [-1.65,1.25])box(x,1.47,-5.05,.11,2.85,.11,bronze,.64);
for(const x of [-1.2,-.4,.4,.95])box(x,2.84,-5.03,.32,.035,.13,emit,.9);
// Frameless glass balcony with dark rail cap.
for(const z of [-3.95,3.95]){box(1.9,3.99,z,4.35,1.05,.07,warmGlass,.84);box(1.9,4.51,z,4.4,.055,.1,charcoal,.87)}
for(const x of [-.4,4.15]){box(x,3.99,-3.63,.07,1.05,.6,warmGlass,.85)}
// Warm interior illumination and architectural furnishings visible through glazing.
const inside=material('#c2ad91',.76),sofa=material('#ded6c8',.94),accent=material('#4a514d',.86);
for(const y of [.65,3.86]){
 box(1.1,y+.2,-1.25,2.15,.45,.8,sofa,y>2?.79:.48);
 box(1.1,y+.52,-.93,2.15,.52,.18,sofa,y>2?.8:.5);
 box(1.1,y+.14,-2.08,1.15,.24,.64,accent,y>2?.8:.51);
 box(2.65,y+.85,1.6,1.65,1.7,.16,inside,y>2?.81:.53);
 box(-2.4,y+.15,1.2,1.5,.3,1.5,wood,y>2?.8:.5);
 for(const x of [-1.3,1.8])box(x,y+2.65,.3,.35,.07,.35,emit,y>2?.8:.5);
}
// Poolside timber terrace, furniture, steps and planted raised beds.
box(5.95,-.045,-4.48,4.3,.18,1.15,wood,.91);
for(const x of [5.1,6.65]){
 box(x,.18,-4.6,.68,.13,1.25,lightStone,.98);
 box(x,.43,-4.18,.68,.45,.12,lightStone,.98);
 box(x,.19,-4.65,.055,.35,.08,charcoal,.98);
}
for(const x of [-6.1,8.9]){
 box(x,.08,0,1.05,.44,9.3,travertine,.95);
 for(const z of [-3.6,-2.2,-.8,.6,2,3.4]){
  const plant=new T.Mesh(new T.ConeGeometry(.39,.95,7),grass);plant.position.set(x,.8,z);plant.castShadow=true;scene.add(plant);pieces.push({mesh:plant,stage:.98});
 }
}
// Floating path slabs and low-profile landscape illumination.
for(let z=-5.5;z>-8.5;z-=.68)box(-.2,-.05,z,2.3,.12,.47,lightStone,.93);
for(const x of [-5.4,8.15])for(const z of [-3,0,3]){
 box(x,.2,z,.18,.38,.18,charcoal,.97);box(x,.42,z,.2,.06,.2,emit,.98);
}
// Delicate water lines and submerged steps to make the pool read as an actual volume.
for(let z=-2.9;z<3;z+=.56)box(5.92,.085,z,2.3,.012,.025,lightStone,.97);
for(let i=0;i<4;i++)box(4.8+i*.3,-.025+i*.017,2.45,.29,.045,1.05,travertine,.97);


// Premium finishing pass: physically modeled facade detailing, water, and curated planting.
const brass=material('#ad926f',.28,.7),black=material('#151c20',.35,.62),warmWhite=material('#f7f0e2',.88),soil=material('#514a3e',1);
const makeCanvasTexture=(draw)=>{const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');draw(ctx,512);const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tx};
const vein=makeCanvasTexture((c,n)=>{c.fillStyle='#c9c0b0';c.fillRect(0,0,n,n);for(let i=0;i<135;i++){const x=(i*83)%n,y=(i*149)%n;c.strokeStyle=i%3?'rgba(255,255,255,.12)':'rgba(85,77,65,.09)';c.lineWidth=i%5===0?3:1;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+28,y-12,x+42,y+17,x+140,y+5);c.stroke()}});
const grain=makeCanvasTexture((c,n)=>{c.fillStyle='#9c7453';c.fillRect(0,0,n,n);for(let i=0;i<230;i++){c.strokeStyle=i%3?'rgba(59,36,22,.10)':'rgba(245,214,165,.13)';c.lineWidth=.5+i%3;c.beginPath();const x=i*37%n;c.moveTo(x,0);c.bezierCurveTo(x+8,120,x-9,310,x+4,n);c.stroke()}});
travertine.map=vein;travertine.needsUpdate=true;wood.map=grain;wood.needsUpdate=true;
// Recessed facade banding, balcony edges and real architectural mullions.
for(const y of [1.05,2.25,4.35,5.62]){
 for(const z of [-3.19,3.19])box(1.6,y,z,4.4,.035,.065,black,.89);
}
for(const x of [-1.8,-.4,.95,2.3,3.65]){
 box(x,4.93,-3.79,.045,2.35,.08,brass,.91);
 box(x,1.62,3.22,.045,2.25,.08,black,.9);
}
for(const z of [-3.2,3.2])for(let x=-3.5;x<4;x+=.88)box(x,6.58,z,.07,.11,.21,black,.93);
// Architectural downlights: small luminous discs and actual warm light pools.
const glowMat=new T.MeshBasicMaterial({color:'#ffe4b5'});
for(const x of [-3,-1,1,3])for(const z of [-3.7,3.7]){
 const lamp=new T.Mesh(new T.CylinderGeometry(.105,.105,.018,20),glowMat);lamp.rotation.x=Math.PI/2;lamp.position.set(x,2.99,z);scene.add(lamp);pieces.push({mesh:lamp,stage:.92});
}
for(const x of [-2.7,2.7]){const l=new T.PointLight('#ffd8a1',1.4,5,2);l.position.set(x,2.65,-3.4);scene.add(l)}
// Slender handrail supports and perimeter glazing details.
for(let x=-.15;x<4.05;x+=.72)box(x,4.04,-4.02,.045,1.05,.045,black,.92);
for(let z=-2.5;z<=2.6;z+=.7)box(4.18,4.02,z,.045,1.03,.045,black,.93);
// Procedural landscaping: multi-layer trees, raised planters and ornamental grasses.
function tree(x,z,r=1){box(x,.45,z,.14,.88,.14,wood,.96);for(let i=0;i<3;i++){const crown=new T.Mesh(new T.IcosahedronGeometry(r*(.56-i*.11),1),i===1?green:grass);crown.position.set(x+Math.sin(i*2)*.16,1.15+i*.36,z+Math.cos(i*2)*.15);crown.castShadow=true;scene.add(crown);pieces.push({mesh:crown,stage:.97})}}
for(const [x,z,r] of [[-7.2,-3.8,.95],[-7.5,2.9,1.15],[9.35,3.5,.85]])tree(x,z,r);
for(const x of [-5.8,8.65])for(const z of [-2.6,1.5]){box(x,.24,z,.8,.45,1.2,travertine,.95);box(x,.49,z,.69,.1,1.07,soil,.96);for(let k=0;k<5;k++){const blade=new T.Mesh(new T.ConeGeometry(.075,.65+(k%3)*.13,5),green);blade.position.set(x+(k-2)*.11,.87,z+Math.sin(k*2)*.3);scene.add(blade);pieces.push({mesh:blade,stage:.97})}}
// Pool lane lighting and luminous underwater accent strips.
const aqua=new T.MeshBasicMaterial({color:'#8ce4e6',transparent:true,opacity:.54});
for(const x of [4.55,7.22])box(x,.087,0,.025,.018,6.2,aqua,.97);
// A subtle exterior seating pavilion.
box(-6.1,.12,-4.8,2.3,.18,1.5,wood,.94);
for(const x of [-6.9,-5.3]){box(x,.45,-4.8,.45,.55,.45,lightStone,.96);box(x,.65,-4.8,.46,.12,.46,sofa,.97)}
// Distant ground plane catches the directional light and shadows.
const ground=new T.Mesh(new T.PlaneGeometry(120,120),material('#d5d9d2',1));ground.rotation.x=-Math.PI/2;ground.position.y=-.48;ground.receiveShadow=true;scene.add(ground);
// Water surface micro-waves use vertex displacement, without texture downloads.
const rippleGeometry=new T.PlaneGeometry(2.85,6.78,36,72);rippleGeometry.rotateX(-Math.PI/2);
const ripple=new T.Mesh(rippleGeometry,new T.MeshPhysicalMaterial({color:'#57b3bc',transparent:true,opacity:.24,roughness:.06,metalness:.24,clearcoat:1,depthWrite:false,side:T.DoubleSide}));ripple.position.set(5.9,.103,0);scene.add(ripple);pieces.push({mesh:ripple,stage:.96});
const rippleBase=Float32Array.from(rippleGeometry.attributes.position.array);

const sun=new T.DirectionalLight('#fff2df',3.2);sun.position.set(-7,13,9);sun.castShadow=true;sun.shadow.mapSize.set(compact3D?1024:2048,compact3D?1024:2048);sun.shadow.camera.left=-16;sun.shadow.camera.right=16;sun.shadow.camera.top=16;sun.shadow.camera.bottom=-16;scene.add(sun,new T.HemisphereLight('#e7f2ff','#aaa08b',2.1));const poolLight=new T.PointLight('#80d4e5',1,9);poolLight.position.set(5.9,.8,0);scene.add(poolLight);
let az=-.72,el=.45,dist=25,drag=false,px=0,py=0,progress=matchMedia('(prefers-reduced-motion: reduce)').matches?1:0,paused=false,clock=0,last=0;const pause=root.querySelector('[data-pause]'),replay=root.querySelector('[data-replay]'),hint=root.querySelector('.cb-orbit-hint');if(hint){hint.hidden=false;hint.textContent='DRAG TO ROTATE · SCROLL TO ZOOM'}
function resize(){const r=renderer.domElement.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=Math.max(1,r.width)/Math.max(1,r.height);camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(host);resize();
const elCanvas=renderer.domElement;elCanvas.style.touchAction='none';elCanvas.addEventListener('pointerdown',e=>{drag=true;px=e.clientX;py=e.clientY;elCanvas.setPointerCapture(e.pointerId)});elCanvas.addEventListener('pointermove',e=>{if(!drag)return;az-=(e.clientX-px)*.006;el=Math.max(.1,Math.min(1.25,el+(e.clientY-py)*.004));px=e.clientX;py=e.clientY});elCanvas.addEventListener('pointerup',()=>drag=false);elCanvas.addEventListener('pointercancel',()=>drag=false);elCanvas.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(13,Math.min(32,dist+e.deltaY*.015))},{passive:false});elCanvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')az-=.12;if(e.key==='ArrowRight')az+=.12;if(e.key==='ArrowUp')el=Math.min(1.25,el+.1);if(e.key==='ArrowDown')el=Math.max(.1,el-.1)});pause?.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'Resume':'Pause'});replay?.addEventListener('click',()=>{progress=0;paused=false;if(pause)pause.textContent='Pause'});
let frameId=0, sceneVisible=true, lastPaint=0;
function schedule(){if(!frameId&&!document.hidden&&sceneVisible)frameId=requestAnimationFrame(tick)}
const observeScene=(typeof IntersectionObserver==='function')?new IntersectionObserver(entries=>{sceneVisible=entries[0]?.isIntersecting??true;
  if(sceneVisible){last=0;schedule()}else if(frameId){cancelAnimationFrame(frameId);frameId=0}
},{rootMargin:'100px'}):null;
observeScene?.observe(host);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frameId)cancelAnimationFrame(frameId);frameId=0}else{last=0;schedule()}});
function tick(t){frameId=0;if(document.hidden||!sceneVisible)return;
  // Limit the mobile render to ~30fps while maintaining responsive controls.
  if(compact3D&&t-lastPaint<32){schedule();return}lastPaint=t;
  const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!paused){progress=Math.min(1,progress+dt/13);clock+=dt}for(const {mesh,stage} of pieces){mesh.visible=progress>=stage;mesh.scale.y=progress>=stage&&stage>0?Math.max(.01,Math.min(1,(progress-stage)/.035)):1}water.color.setHSL(.52+.008*Math.sin(clock),.42,.39+.018*Math.sin(clock*1.4));if(ripple.visible){const a=rippleGeometry.attributes.position;for(let i=0;i<a.count;i++){const j=i*3;a.setY(i,rippleBase[j+1]+.019*Math.sin(rippleBase[j]*8+clock*1.2)*Math.cos(rippleBase[j+2]*5-clock*.9))}a.needsUpdate=true;rippleGeometry.computeVertexNormals()}camera.position.set(target.x+dist*Math.sin(az)*Math.cos(el),target.y+dist*Math.sin(el),target.z+dist*Math.cos(az)*Math.cos(el));if(!drag&&progress>=1&&!paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches)az+=dt*.014;camera.lookAt(target); renderer.render(scene,camera);schedule()}schedule();
})();

}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver((entries)=>{
  if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load3D()}
 },{rootMargin:'320px 0px'});
 observer.observe(target);
}else{load3D()}
})();
