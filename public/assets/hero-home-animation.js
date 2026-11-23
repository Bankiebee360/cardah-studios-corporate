
(()=>{
const root=document.getElementById('cardah-pool-home'),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d'),pause=root.querySelector('[data-pause]'),replay=root.querySelector('[data-replay]'),unused=null;
const duration=.95,end=15,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let time=reduced?end:0,playing=!reduced,last=0,w=600,h=370,phase=-1,az=-.6,tilt=.52,objects=[],faces=[];
let orbitOffset=0, tiltOffset=0, dragging=false, dragX=0, dragY=0, pointerStart=0;
let ambientTime=0, ambientLast=0;
const orbitHint=root.querySelector('.cb-orbit-hint');
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const add=(x,y,z,dx,dy,dz,s,mat='concrete',opt={})=>objects.push({x,y,z,dx,dy,dz,s,mat,...opt});
const xs=[-3.6,0,3.6],ys=[-2.5,2.5];
for(const x of xs)for(const y of ys){add(x-.65,y-.65,-.7,1.3,1.3,.1,0,'earth',{until:3});add(x-.5,y-.5,-.65,1,1,.35,1);add(x-.13,y-.13,-.3,.26,.26,.6,1);}
for(const y of ys)add(-3.8,y-.15,-.05,7.6,.3,.35,2);
for(const x of xs)add(x-.15,-2.5,-.05,.3,5,.35,2);
add(-3.65,-2.55,-.25,7.3,5.1,.5,2,'earth');
add(-3.85,-2.75,.27,7.7,5.5,.18,3);
for(const x of xs)for(const y of ys){add(x-.12,y-.12,.45,.24,.24,2.55,4);add(x-.12,y-.12,3.22,.24,.24,2.55,6);}
// Masonry surrounds actual door and window openings; frames arrive later.
const openings=[];
function facade(y,z,s){
add(-3.6,y,z,7.2,.18,.12,s,'block');add(-3.6,y,z+2.3,7.2,.18,.25,s,'block');
for(const [x,dx] of [[-3.6,.4],[-1.4,.5],[1.2,.5],[3.2,.4]])add(x,y,z+.12,dx,.18,2.18,s,'block');
for(const [x,dx] of [[-3.2,1.8],[-.9,2.1],[1.7,1.5]])openings.push({x,y:y-.025,z:z+.12,dx,dy:.23,dz:2.18});
}
facade(-2.55,.45,4);facade(2.37,.45,4);facade(-2.55,3.22,6);facade(2.37,3.22,6);
for(const z of [.45,3.22])for(const x of [-3.6,3.42]){
const s=z<1?4:6;add(x,-2.37,z,.18,4.74,.65,s,'block');add(x,-2.37,z+2.1,.18,4.74,.45,s,'block');
for(const [y,dy] of [[-2.37,.5],[-.55,1.1],[1.87,.5]])add(x,y,z+.65,.18,dy,1.45,s,'block');
for(const y of [-1.87,.55])openings.push({x:x-.025,y,z:z+.65,dx:.23,dy:1.32,dz:1.45});}
// Entrance replaces a section of the ground floor front with a distinct porch.
add(-.75,-2.8,.45,1.5,.12,2.1,9,'door');add(-1.15,-3.05,2.7,2.3,.75,.16,7);
for(let i=0;i<3;i++)add(-1.1,-3.8+i*.25,.02+i*.12,2.2,.75-i*.25,.12,11,'finish');
for(const y of ys)add(-3.85,y-.16,2.82,7.7,.32,.4,5);
add(-3.9,-3.05,3.02,7.8,5.85,.2,5);
for(const y of ys)add(-3.85,y-.16,5.57,7.7,.32,.4,7);
add(-3.95,-2.9,5.77,7.9,5.8,.22,7);
add(-3.83,-2.78,5.99,7.66,5.56,.035,7,'roof');
for(const y of [-2.88,2.68])add(-3.95,y,5.99,7.9,.2,.25,7,'finish');
for(const x of [-3.95,3.75])add(x,-2.68,5.99,.2,5.36,.25,7,'finish');
for(const o of openings){add(o.x,o.y,o.z,o.dx,o.dy,o.dz,9,'glass');const side=o.dx<o.dy;if(side){add(o.x-.01,o.y+o.dy/2-.025,o.z,o.dx+.02,.05,o.dz,9,'metal');}else add(o.x+o.dx/2-.025,o.y-.01,o.z,.05,o.dy+.02,o.dz,9,'metal');}
add(-3.8,-3.02,3.25,7.6,.05,.8,9,'glass');add(-3.8,-3.05,4.05,7.6,.08,.045,9,'metal');
for(const x of [-3.8,0,3.8])add(x,-3.05,3.22,.045,.08,.85,9,'metal');
for(let x=-3.53;x<-1.55;x+=.17)add(x,-2.59,.45,.06,.06,2.55,10,'wood');

for(const x of [-4.6,4.25])for(const y of [-2.5,1.8]){add(x,y,0,.45,.8,.3,11,'finish');add(x+.04,y+.04,.3,.37,.72,.42,11,'plant');}
// Shift and narrow the upper volume, leaving an open terrace to the pool side.
for(const o of objects){if(o.z>=3.22&&o.y>-2.9){o.x=-3.6+(o.x+3.6)*.78;o.dx*=.78;}if(o.z>=5.5){o.x-=.08;}}
// Pool excavation, shell, coping and water arrive in construction order.
add(4.65,-3.25,-.7,2.8,6.3,.12,0,'earth',{until:3});
add(4.65,-3.25,-.65,2.8,6.3,.18,2,'concrete');
for(const x of [4.5,7.45])add(x,-3.4,-.65,.15,6.6,.8,3,'concrete');
for(const y of [-3.4,3.05])add(4.5,y,-.65,3.1,.15,.8,3,'concrete');
// Paving is split around the pool so its water remains recessed.
add(-5.2,-4.5,-.08,9.7,9,.12,11,'paving');
add(7.6,-4.5,-.08,1.5,9,.12,11,'paving');
add(4.5,-4.5,-.08,3.1,1.1,.12,11,'paving');
add(4.5,3.2,-.08,3.1,1.3,.12,11,'paving');
for(const x of [4.4,7.45])add(x,-3.5,.04,.25,6.8,.08,10,'finish');
for(const y of [-3.5,3.05])add(4.4,y,.04,3.3,.25,.08,10,'finish');
add(4.66,-3.24,-.34,2.78,6.28,.35,11,'water');
// Wood terrace, sun loungers and a slender pergola.
for(let y=-2.9;y<2.9;y+=.24)add(3.75,y,.05,.6,.21,.04,10,'wood');
for(const y of [-2.5,.1]){add(7.95,y,.12,.65,1.8,.16,11,'finish');add(7.95,y+1.35,.28,.65,.45,.22,11,'finish');}
for(const x of [-3.8,-1.2])add(x,2.9,.05,.1,.1,2.7,10,'metal');
for(let x=-3.8;x<=-1.2;x+=.25)add(x,1.5,2.75,.075,1.5,.1,10,'wood');
// Low planting beds, fine grass tufts and architectural uplights surround the terrace.
for(const x of [-5.05,-4.72,-4.39,8.15,8.48])for(const y of [-3.65,-2.85,-1.9,1.65,2.45]){
  add(x,y,.04,.23,.24,.16,11,'plant');
  add(x+.045,y+.04,.18,.13,.14,.16,11,'leaf');
}
for(const x of [-4.5,-2.2,1.4,3.2]){
  add(x,-4.18,.04,.32,.24,.07,11,'metal');
  add(x+.08,-4.12,.11,.15,.11,.035,11,'light');
}
// A tall charcoal accent and timber screen give the façade an asymmetric rhythm.
add(-3.73,-2.67,.45,.35,.2,5.25,10,'metal');
const palette={water:['#5dafa9','#418e91','#88c9c3'],concrete:['#dfdcd2','#c9c6bc','#ece9e1'],block:['#c7b7a4','#ab9b89','#d8cabb'],earth:['#c8bba8','#aa9880','#d4c8b6'],finish:['#eeeae0','#d6d2c7','#faf7ef'],glass:['#7d9395','#657d80','#acbbba'],metal:['#363e3b','#252d2a','#555e58'],wood:['#b98968','#916647','#c9a082'],door:['#9a785d','#75583f','#ac8e72'],roof:['#a8aaa3','#92968d','#bbbdb6'],paving:['#d9d4c8','#c2bbad','#e0dbd0'],plant:['#657f61','#425f4a','#a3b694'],leaf:['#819c6b','#58734f','#afc28d'],light:['#f8dfae','#d6ad70','#fff0c9']};
function coord(p){const px=p[0]-1.6;let a=px*Math.cos(az)-p[1]*Math.sin(az),b=px*Math.sin(az)+p[1]*Math.cos(az);return [a,b*Math.sin(tilt)-p[2]*Math.cos(tilt),b*Math.cos(tilt)+p[2]*Math.sin(tilt)];}
function project(p){let v=coord(p),s=Math.min(w/19.5,h/13.5);return [w/2+v[0]*s,h*.66+v[1]*s,v[2]];}
function boxFaces(o,q){let z=o.z,dz=o.dz*smooth(q),v=[[o.x,o.y,z],[o.x+o.dx,o.y,z],[o.x+o.dx,o.y+o.dy,z],[o.x,o.y+o.dy,z],[o.x,o.y,z+dz],[o.x+o.dx,o.y,z+dz],[o.x+o.dx,o.y+o.dy,z+dz],[o.x,o.y+o.dy,z+dz]];
let mat=o.mat==='block'&&time>10*duration?'finish':o.mat;
[[[0,1,5,4],0],[[1,2,6,5],1],[[2,3,7,6],1],[[3,0,4,7],0],[[4,5,6,7],2]].forEach(([ids,shade])=>{const pts=ids.map(i=>project(v[i]));faces.push({pts,depth:pts.reduce((a,p)=>a+p[2],0)/4,color:palette[mat][shade],active:q<.98,mat});});}
function line(a,b,color,width=1){let p=project(a),q=project(b);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function draw(){ctx.clearRect(0,0,w,h);
const backdrop=ctx.createLinearGradient(0,0,w,h);backdrop.addColorStop(0,'#f8f5ed');backdrop.addColorStop(.58,'#e9e5da');backdrop.addColorStop(1,'#d4d9d0');ctx.fillStyle=backdrop;ctx.fillRect(0,0,w,h);
const glow=ctx.createRadialGradient(w*.75,h*.18,5,w*.75,h*.18,w*.8);glow.addColorStop(0,'rgba(255,255,255,.76)');glow.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
const u=time/duration;
const shimmer=ambientTime;
// Each construction transition gently changes both azimuth and elevation.
const angles=[.3,.55,.8,1,1.3,1.7,2.2,2.65,3.15,3.6,3.9,3.4,2.65];const k=Math.min(11,Math.floor(u)),f=smooth((u-k-.45)/.55);az=angles[k]+(angles[k+1]-angles[k])*f;tilt=.50+(k<4?.18:.05)+Math.sin(f*Math.PI)*.06;if(time>11.4){az=2.65-.25*smooth((time-11.4)/3.6);tilt=.58;}
if(time>=end){az+=orbitOffset;tilt=Math.max(.27,Math.min(.92,tilt+tiltOffset));}
for(let i=-6;i<=6;i+=2){line([i,-5,-.75],[i,5,-.75],'#d9d5cb',.5);line([-6,i,-.75],[6,i,-.75],'#d9d5cb',.5);}
if(u>10){ctx.save();ctx.translate(w*.53,h*.81);ctx.scale(1,.22);const shadow=ctx.createRadialGradient(0,0,5,0,0,w*.4);shadow.addColorStop(0,'rgba(43,48,40,.22)');shadow.addColorStop(1,'rgba(43,48,40,0)');ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(0,0,w*.4,0,Math.PI*2);ctx.fill();ctx.restore();}
if(u<3){ctx.setLineDash([4,4]);for(const y of ys)line([-4.8,y,-.65],[4.8,y,-.65],'#b98968',1);for(const x of xs)line([x,-3.8,-.65],[x,3.8,-.65],'#b98968',1);ctx.setLineDash([]);}
faces=[];for(const o of objects){const q=clamp((u-o.s)/.75);if(q>0&&!(o.until!==undefined&&u>=o.until))boxFaces(o,q);}if(u>11.75){for(let j=0;j<11;j++){const y=-2.95+j*.54;const drift=Math.sin(shimmer*1.65+j)*.085;const pts=[[4.85,y+drift,.022],[7.2,y+drift+.08,.022],[7.2,y+drift+.095,.022],[4.85,y+drift+.015,.022]].map(project);faces.push({pts,depth:pts.reduce((a,p)=>a+p[2],0)/4,color:j%3===0?'rgba(232,255,249,.64)':'rgba(179,224,221,.36)',active:false,mat:'ripple'});}}faces.sort((a,b)=>a.depth-b.depth);
for(const face of faces){ctx.beginPath();face.pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=face.color;ctx.fill();ctx.strokeStyle=face.active?'#b98968':'#64665d';ctx.lineWidth=face.active?1:.35;if(face.mat!=='ripple')ctx.stroke();
// Fine diagonal glazing reflections and warm interior light, clipped to the pane.
if(face.mat==='glass'&&!face.active&&u>10){
  ctx.save();ctx.clip();const pp=face.pts;
  const minx=Math.min(...pp.map(p=>p[0])),maxx=Math.max(...pp.map(p=>p[0]));
  const miny=Math.min(...pp.map(p=>p[1])),maxy=Math.max(...pp.map(p=>p[1]));
  if(maxx-minx>4&&maxy-miny>4){
    const reflection=ctx.createLinearGradient(minx,miny,maxx,maxy);
    reflection.addColorStop(0,'rgba(255,255,255,.05)');reflection.addColorStop(.36,'rgba(250,255,252,.42)');reflection.addColorStop(.47,'rgba(255,255,255,.06)');reflection.addColorStop(1,'rgba(226,195,146,.16)');
    ctx.fillStyle=reflection;ctx.fillRect(minx,miny,maxx-minx,maxy-miny);
  }ctx.restore();
}
}
if(u>=8&&u<9.7){for(const x of [-3.67,3.67]){line([x,-2.65,.6],[x,-2.65,5.5],'#b98968',2);line([x,-2.65,3.4],[0,-2.65,3.4],'#b98968',1.8);}}
}
function resize(){w=canvas.clientWidth;h=canvas.clientHeight;const d=Math.min(devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw();}
let frameId=0,visible=true;
function schedule(){if(!frameId&&playing&&visible&&!document.hidden)frameId=requestAnimationFrame(tick);}
function tick(now){frameId=0;if(!playing||!visible||document.hidden){last=0;return;}if(last){time=Math.min(end,time+Math.min((now-last)/1000,.06));}last=now;draw();if(time>=end){playing=false;pause.textContent='Play';startAmbient();}schedule();}
function startAmbient(){if(reduced||ambientLast||!visible||document.hidden)return;ambientLast=performance.now();requestAnimationFrame(ambientTick);}
function ambientTick(now){if(playing||time<end||!visible||document.hidden){ambientLast=0;return;}if(now-ambientLast>=45){ambientTime+=(now-ambientLast)/1000;ambientLast=now;draw();}requestAnimationFrame(ambientTick);}
function refreshPlayback(){last=0;if(frameId){cancelAnimationFrame(frameId);frameId=0;}schedule();if(!playing&&time>=end)startAmbient();}
pause.textContent=playing?'Pause':'Play';
pause.addEventListener('click',()=>{if(time>=end){time=0;ambientLast=0;}playing=!playing;pause.textContent=playing?'Pause':'Play';draw();refreshPlayback();});
replay.addEventListener('click',()=>{time=0;ambientLast=0;playing=true;phase=-1;pause.textContent='Pause';draw();refreshPlayback();});
// The finished architectural model can be inspected with mouse, touch, or keyboard.
canvas.tabIndex=0;
canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' When complete, drag to rotate or use left and right arrow keys.');
canvas.addEventListener('pointerdown',e=>{if(time<end)return;dragging=true;dragX=e.clientX;dragY=e.clientY;pointerStart=Date.now();canvas.setPointerCapture(e.pointerId);canvas.classList.add('is-orbiting');});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;orbitOffset+=(e.clientX-dragX)*.009;tiltOffset=Math.max(-.28,Math.min(.34,tiltOffset+(e.clientY-dragY)*.003));dragX=e.clientX;dragY=e.clientY;draw();});
const finishDrag=()=>{dragging=false;canvas.classList.remove('is-orbiting');};
canvas.addEventListener('pointerup',finishDrag);canvas.addEventListener('pointercancel',finishDrag);
canvas.addEventListener('keydown',e=>{if(time<end)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();orbitOffset+=e.key==='ArrowLeft'?.13:-.13;draw();}if(e.key==='Home'){orbitOffset=0;tiltOffset=0;draw();}});
if(orbitHint){const updateHint=()=>{orbitHint.hidden=time<end;};updateHint();const hintTimer=setInterval(()=>{updateHint();if(time>=end)clearInterval(hintTimer);},400);document.addEventListener('visibilitychange',()=>{if(time>=end)updateHint();});}
new ResizeObserver(resize).observe(canvas);
if('IntersectionObserver' in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refreshPlayback();},{threshold:.05}).observe(root);}
document.addEventListener('visibilitychange',refreshPlayback);
resize();schedule();if(time>=end)startAmbient();
})();
