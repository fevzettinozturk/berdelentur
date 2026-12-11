import * as T from 'three';
import{CITY,roadX,roadY,TUNNEL,center,buildWorld,clampPos,canvasTex,box,mats,BYP,bypX}from'./world.js';
const $=id=>document.getElementById(id);
const ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.3,900),mcam=new T.PerspectiveCamera(32,4,1,350);
scene.background=new T.Color(0x9fd0ee);scene.fog=new T.Fog(0x9fd0ee,240,820);
const hemi=new T.HemisphereLight(0xdfefff,0x7a6a50,1.7),sun=new T.DirectionalLight(0xfff0d8,1.5);sun.position.set(60,100,40);scene.add(hemi,sun);
const stops=buildWorld(scene);
const mrt=new T.WebGLRenderTarget(384,96),mscene=new T.Scene(),ocam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const mq=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:mrt.texture,depthTest:false}));mq.material.side=T.DoubleSide;mscene.add(mq);

const FIRMS=[{ad:'F.ÖZTÜRK TUR',a:'#f4f5f7',b:'#1c2f66',t:'#1c2f66'},{ad:'BERDELEN TUR',a:'#efe3c4',b:'#7a1e2c',t:'#7a1e2c'},{ad:'LÜX ASLANLI',a:'#17171a',b:'#c9a227',t:'#e8c24a'}];
const L=(c,o={})=>new T.MeshLambertMaterial({color:c,...o});
function makeBus(f){
  const bus=new T.Group(),body=new T.Group();bus.add(body);
  const side=canvasTex(1024,256,(c,W,H)=>{c.fillStyle=f.a;c.fillRect(0,0,W,H);c.fillStyle='#1b2a36';c.fillRect(20,28,W-40,88);
    c.fillStyle='#6f93ad';for(let x=36;x<W-60;x+=96)c.fillRect(x,38,82,66);
    c.fillStyle=f.b;c.fillRect(0,218,W,38);c.beginPath();c.moveTo(0,218);c.quadraticCurveTo(300,215,420,128);c.lineTo(450,128);c.quadraticCurveTo(330,235,90,218);c.fill();
    c.fillStyle=f.t;c.font='bold 66px Arial';c.textAlign='center';c.fillText(f.ad,650,192)});
  const sm=L(0xffffff,{map:side}),pm=L(f.a);
  const shell=new T.Mesh(new T.BoxGeometry(2.7,2.75,11.8),[sm,sm,pm,pm,pm,pm]);shell.position.y=1.95;body.add(shell);
  box(body,2.5,1.5,.08,0x1d2f3d,0,2.35,-5.94);box(body,2.5,.38,.1,new T.MeshBasicMaterial({map:canvasTex(512,80,c=>{c.fillStyle='#111';c.fillRect(0,0,512,80);c.fillStyle='#ffb12b';c.font='bold 52px Arial';c.textAlign='center';c.fillText(f.ad,256,58)})}),0,3.1,-5.97);
  box(body,2.74,.5,.15,L(f.b),0,.85,-5.92);box(body,2.74,.5,.15,L(f.b),0,.85,5.92);box(body,2.4,1,.08,0x1d2f3d,0,2.6,5.94);
  box(body,2.2,.3,5,0xd8dade,0,3.47,1);
  const head=new T.MeshBasicMaterial({color:0xfff6cf}),tail=new T.MeshBasicMaterial({color:0x7a1410});
  for(const x of[-1,1]){box(body,.5,.22,.1,head,x*.85,1.1,-6);box(body,.4,.5,.1,tail,x*1,1.35,5.98);
    box(body,.08,.08,.7,0x222222,x*1.5,2.9,-5.7);box(body,.18,.6,.3,0x222222,x*1.68,2.65,-6)}
  const wheels=[],fronts=[];for(const z of[-4,3,4.3])for(const x of[-1.3,1.3]){const p=new T.Group();p.position.set(x,.55,z);
    const w=new T.Group();const t=new T.Mesh(new T.CylinderGeometry(.55,.55,.42,18),L(0x17181a));t.rotation.z=Math.PI/2;w.add(t);box(w,.46,.5,.14,0xc9ced3,0,0,0);box(w,.46,.14,.5,0xc9ced3,0,0,0);p.add(w);bus.add(p);wheels.push(w);if(z<0)fronts.push(p)}
  const shadow=new T.Mesh(new T.PlaneGeometry(3.4,12.6),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.28,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.14;bus.add(shadow);
  const spot=new T.SpotLight(0xfff2cc,0,70,.55,.7,.6);spot.position.set(0,1.4,-6);spot.target.position.set(0,0,-30);bus.add(spot,spot.target);
  return{bus,body,wheels,fronts,tail,spot}
}
function car(color,truck){const g=new T.Group();if(truck){box(g,2.4,2.4,2.2,color,0,1.7,-3);box(g,2.5,2.8,5.6,0xd9dde2,0,2.1,1.1);box(g,2.2,.9,.1,0x1d2f3d,0,2.2,-4.12)}
  else{box(g,1.9,.7,4.3,color,0,.75,0);box(g,1.75,.65,2.2,0x23343f,0,1.4,.2);box(g,1.78,.08,2,color,0,1.75,.2)}
  for(const x of[-.9,.9])for(const z of truck?[-3,.2,2.8]:[-1.4,1.4]){const w=new T.Mesh(new T.CylinderGeometry(.4,.4,.3,10),L(0x151515));w.rotation.z=Math.PI/2;w.position.set(x,.4,z);g.add(w)}
  for(const x of[-.6,.6]){box(g,.4,.18,.05,new T.MeshBasicMaterial({color:0xd81e14}),x,.9,truck?3.93:2.17);box(g,.4,.18,.05,new T.MeshBasicMaterial({color:0xfff6cf}),x,.9,truck?-4.12:-2.17)}return g}
const cars=[];[0xc0392b,0x2d6cdf,0xe8e8e8,0xf1c40f,0x555b63,0x1f8a58,0xe67e22,0x8e44ad].forEach((c,i)=>{const truck=i==3||i==6,m=car(c,truck);scene.add(m);cars.push({m,dir:i<4?1:-1,s:0,v:0,want:truck?11:14+i%3*2,len:truck?8.4:4.4,seg:0,wait:true})});

/* otogar kalabalığı: yalnız yakındaki otogarda hareket eder */
const NC=60,parts=[[new T.BoxGeometry(.45,.75,.28),1.05,0],[new T.SphereGeometry(.19,8,6),1.65,0],[new T.BoxGeometry(.16,.7,.2),.35,-.12],[new T.BoxGeometry(.16,.7,.2),.35,.12],[new T.BoxGeometry(.4,.5,.24),.3,.45]];
const crowd=parts.map(([g,y,x],k)=>{const m=new T.InstancedMesh(g,L(k==1?0xd8a47f:k==4?0x6b4a2f:k>1?0x20242b:0xffffff),NC);m.frustumCulled=false;scene.add(m);return{m,y,x,k}});
const CC=[0xc0392b,0x2d6cdf,0x2f8f4e,0x6c4a8e,0x333a44,0xd9a02c,0xe8e8e8,0x8a4b2a];
for(let i=0;i<NC;i++)crowd[0].m.setColorAt(i,new T.Color(CC[i%8]));
const folk=[...Array(NC)].map((_,i)=>({x:70+Math.random()*108,z:-43+Math.random()*9,ph:Math.random()*7,sp:i%3?.6+Math.random()*.7:0,range:3+Math.random()*9,bag:i%4==0}));
const dummy=new T.Object3D();
function updateCrowd(t){let best=0,bd=1e9;CITY.forEach((c,i)=>{const d=Math.abs(S.z+c.s);if(d<bd){bd=d;best=i}});const c=center(CITY[best]);
  crowd.forEach(p=>p.m.visible=bd<300);if(bd>=300)return;
  folk.forEach((f,i)=>{const a=t*f.sp/f.range+f.ph,x=c.x+f.x+Math.sin(a)*f.range*(f.sp?1:0),z=c.z+f.z,ry=f.sp?(Math.cos(a)>0?Math.PI/2:-Math.PI/2):f.ph,sw=f.sp?Math.sin(t*7*f.sp+f.ph)*.55:0;
    crowd.forEach(p=>{const show=p.k!=4||f.bag;dummy.position.set(x+Math.cos(ry)*p.x,c.y+p.y,z-Math.sin(ry)*p.x);dummy.rotation.set(p.k==2?sw:p.k==3?-sw:0,ry,0,'YXZ');dummy.scale.setScalar(show?1:0);dummy.updateMatrix();p.m.setMatrixAt(i,dummy.matrix)})});
  crowd.forEach(p=>p.m.instanceMatrix.needsUpdate=true)}
/* yolcular */
const people=[];for(let i=0;i<9;i++){const g=new T.Group(),c=[0xc0392b,0x2d6cdf,0x2f8f4e,0x6c4a8e,0x333a44][i%5];box(g,.45,.75,.28,c,0,1.05,0);const h=new T.Mesh(new T.SphereGeometry(.19,10,8),L(0xd8a47f));h.position.y=1.65;g.add(h);
  const legs=[-.12,.12].map(x=>box(g,.17,.7,.2,0x20242b,x,.35,0));if(i%2)box(g,.4,.5,.25,0x6b4a2f,.42,.4,0);g.visible=false;scene.add(g);people.push({g,legs})}

let firm=1,B=null;const S={x:0,z:0,h:Math.PI/2,v:0,steer:0,ret:0,rev:false,hb:false,score:0,goal:1,state:'menu',t:0,view:0,night:false,low:false,pax:0,crash:0};
function setFirm(i){firm=i;if(B)scene.remove(B.bus);B=makeBus(FIRMS[i]);scene.add(B.bus);document.querySelectorAll('.firm').forEach((b,k)=>b.classList.toggle('sel',k==i))}
function reset(){S.x=stops[0].x;S.z=stops[0].z;S.h=Math.PI/2;S.v=0;S.steer=0;S.score=0;S.goal=1;S.ret=0;S.rev=false;S.hb=false;S.pax=0;cars.forEach(c=>c.wait=true)}
setFirm(1);reset();

/* ses */
let buf={},idle,idleG,ac,eng,engG,retO,retG,hornG,master,muted=false;
function audio(){if(ac){ac.resume();return}ac=new AudioContext();master=ac.createGain();master.gain.value=.6;master.connect(ac.destination);
  const osc=(type,f,dest)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.connect(dest);o.start();return o};
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;engG=ac.createGain();engG.gain.value=0;lp.connect(engG).connect(master);eng=[osc('sawtooth',40,lp),osc('square',20,lp)];
  retG=ac.createGain();retG.gain.value=0;retG.connect(master);retO=[osc('triangle',500,retG),osc('sine',503,retG)];
  hornG=ac.createGain();hornG.gain.value=0;hornG.connect(master);osc('square',311,hornG);osc('square',370,hornG);
  for(const k in window.SESLER){const bin=atob(SESLER[k]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    ac.decodeAudioData(u.buffer).then(b=>{buf[k]=b;if(k=='rolanti'){idle=ac.createBufferSource();idle.buffer=b;idle.loop=true;idleG=ac.createGain();idleG.gain.value=0;idle.connect(idleG).connect(master);idle.start()}})}}
function play(k,v=1){if(!ac||!buf[k])return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[k];g.gain.value=v;s.connect(g).connect(master);s.start()}
function beep(f,d=.15,v=.15){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(master);o.start();o.stop(ac.currentTime+d)}

const K={};let msgT=0;function say(t,d=3){$('msg').textContent=t;$('msg').style.display='block';msgT=d}
addEventListener('keydown',e=>{const k=e.code;K[k]=true;if(k.startsWith('Arrow')||k=='Space')e.preventDefault();if(S.state=='menu'||e.repeat)return;
  if(/^Digit[0-3]$/.test(k)){S.ret=+k[5];beep(300+S.ret*120)}
  if(k=='KeyR'){S.ret=(S.ret+1)%4;beep(300+S.ret*120)}
  if(k=='KeyC')S.view=(S.view+1)%2;
  if(k=='KeyX'){if(Math.abs(S.v)<.6){S.rev=!S.rev;say(S.rev?'GERİ VİTES':'İLERİ VİTES',1.5)}else say('Vites için önce dur',1.5)}
  if(k=='Space'){S.hb=!S.hb;if(S.hb)play('hava_freni',.9);say(S.hb?'El freni çekildi':'El freni bırakıldı',1.2)}
  if(k=='KeyN')setNight(!S.night);
  if(k=='KeyK'){S.low=!S.low;resize();say(S.low?'Düşük kalite (hızlı)':'Normal kalite',2)}
  if(k=='KeyM'){muted=!muted;if(master)master.gain.value=muted?0:.6}
  if(k=='KeyP'||k=='Escape')S.state=S.state=='pause'?'drive':S.state=='drive'?(say('Duraklatıldı — P ile devam',999),'pause'):S.state;
  if(S.state=='drive'&&k=='KeyP')msgT=0;
  if(k=='Enter'&&S.state=='end')menu()});
addEventListener('keyup',e=>K[e.code]=false);addEventListener('blur',()=>{for(const k in K)K[k]=false});
function setNight(n){S.night=n;const c=n?0x0b1428:0x9fd0ee;scene.background.set(c);scene.fog.color.set(c);hemi.intensity=n?.45:1.7;sun.intensity=n?.12:1.5;mats.window.forEach(m=>m.emissive.set(n?0xffffff:0x000000));B.spot.intensity=n?60:0}
function resize(){ren.setPixelRatio(S.low?.65:Math.min(devicePixelRatio,1.25));ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();cam.far=S.low?500:900;scene.fog.far=S.low?480:820}
addEventListener('resize',resize);resize();
function menu(){S.state='menu';$('menu').style.display='flex';$('hud').style.display='none';reset();people.forEach(p=>p.g.visible=false)}
document.querySelectorAll('.firm').forEach((b,i)=>b.onclick=()=>{setFirm(i);setNight(S.night)});
$('go').onclick=()=>{audio();reset();setFirm(firm);setNight(S.night);$('menu').style.display='none';$('hud').style.display='block';startBoard(0);document.activeElement.blur()};
function startBoard(i){play('hava_freni');setTimeout(()=>play('kapi'),700);S.state='board';S.t=0;S.v=0;S.at=i;say(i==0?'Bismillah! Yolcular biniyor…':CITY[i].ad+' Otogarı: yolcular iniyor / biniyor…',5.5)}

function drive(dt){
  const gas=(K.ArrowUp||K.KeyW)?1:0,brk=(K.ArrowDown||K.KeyS)?1:0,turn=((K.ArrowLeft||K.KeyA)?1:0)-((K.ArrowRight||K.KeyD)?1:0);
  S.brake=brk?Math.min(1,(S.brake||0)+dt*1.4):0;
  const dir=S.rev?-1:1,slope=(roadY(-S.z+3)-roadY(-S.z-3))/6*Math.cos(S.h);
  let a=gas&&!S.hb?(S.rev?1.6:2.7*(1-Math.max(0,S.v)/31))*dir:0;
  a-=slope*7;
  let res=.12+.0006*S.v*S.v+(brk?1+S.brake*6:0)+(S.hb?7:0)+(!gas&&Math.abs(S.v)>4?S.ret*.75:0);
  const was=Math.abs(S.v);const nv=S.v+a*dt,d=res*dt;S.v=Math.abs(nv)<=d?0:nv-Math.sign(nv)*d;
  if(brk&&was>.3&&S.v==0)play('hava_freni',.7);
  if(S.rev)S.v=Math.max(S.v,-5);S.v=Math.min(S.v,30);
  /* direksiyon: hızda da çevik */
  const max=Math.min(.62,Math.atan(6.4*6/Math.max(1,S.v*S.v)));
  S.steer+=(turn*max-S.steer)*Math.min(1,dt*(turn?4.5:7));
  S.h+=S.v*Math.tan(S.steer)/6.4*dt;
  const nx=S.x-Math.sin(S.h)*S.v*dt,nz=S.z-Math.cos(S.h)*S.v*dt;
  const[cx,cz,hit]=clampPos(nx,nz);S.x=cx;S.z=cz;
  if(hit){S.v*=Math.pow(.35,dt);/* kenara sürtünce yola doğru hizala */
    const s=-S.z;if(s>60&&s<4540){const th=Math.atan(-(roadX(s+4)-roadX(s-4))/8);let diff=((th-S.h+Math.PI*3)%(Math.PI*2))-Math.PI;if(Math.abs(diff)<1.2)S.h+=diff*Math.min(1,dt*2)}}
  if(S.goal==1&&-S.z>BYP[1]){S.goal=2;say('Gaziantep çevre yolundan geçildi. Hedef: Osmaniye Otogarı',4)}
  /* otogar durağı */
  const t=stops[S.goal],close=Math.abs(S.x-t.x)<8&&Math.abs(S.z-t.z)<4.5;
  if(close&&Math.abs(S.v)<.3){S.score+=500;S.hb=false;S.rev=false;beep(880,.4);startBoard(S.goal)}
}

function traffic(dt){
  const s=-S.z;let seg=s<CITY[1].s?0:1;const a=CITY[seg].s+70,b=CITY[seg+1].s-70;
  const onRoad=Math.abs(S.x-roadX(s))<9;S.crash-=dt;
  cars.forEach((c,i)=>{const lane=roadX(c.s)+c.dir*3.6;
    if(c.wait||c.seg!=seg||(c.dir>0&&(c.s>b||c.s<s-90))||(c.dir<0&&(c.s<a||c.s<s-60))){
      /* yeniden doğuş: her zaman uzakta ve boş yerde */
      const ns=s+(c.dir>0?100+(i%4)*85:220+(i%4)*110)+Math.random()*40;
      if(ns<a||ns>b||cars.some(o=>o!==c&&!o.wait&&o.dir==c.dir&&Math.abs(o.s-ns)<30)){c.wait=true;c.m.visible=false;return}
      c.s=ns;c.seg=seg;c.v=c.want;c.wait=false;c.m.visible=true;return}
    let v=c.want;
    for(const o of cars)if(o!==c&&!o.wait&&o.dir==c.dir){const gap=(o.s-c.s)*c.dir;if(gap>0&&gap<26)v=Math.min(v,gap<12?o.v*.7:o.v)}
    const gap=(s-c.s)*c.dir,same=onRoad&&Math.abs(S.x-lane)<2.8;
    if(same&&gap>0&&gap<40){const free=gap-6-c.len/2-3,bv=Math.max(0,S.v*Math.cos(S.h)*c.dir);v=Math.min(v,Math.max(0,bv+free*.6));if(free<.5)v=Math.min(v,bv)}
    const rel=c.s-s;if(c.rel!=null&&S.state=='drive'&&Math.sign(rel)!=Math.sign(c.rel)&&Math.abs(rel)<20&&Math.abs(S.x-lane)<12&&Math.abs(S.v-c.v*c.dir)>4)play('gecen',.55);c.rel=rel;
    c.v+=Math.max(-14*dt,Math.min(3*dt,v-c.v));c.s+=c.v*c.dir*dt;
    /* önden çarpma: iki daire modeli */
    if(S.state=='drive'&&Math.abs(c.s-s)<16){const hx=-Math.sin(S.h),hz=-Math.cos(S.h),cx=roadX(c.s)+c.dir*3.6;let hit=false;
      for(const k of[-4.5,-2,.5,3,4.8])for(const q of[-c.len/3,0,c.len/3])if(Math.hypot(S.x+hx*k-cx,S.z+hz*k+c.s-q)<2.1)hit=true;
      if(hit){const ahead=(c.s-s)*(hz<0?1:-1);if(S.crash<=0&&(Math.abs(S.v)>1)){S.score-=100;S.crash=3;S.v*=.2;beep(90,.5,.4);say('Çarpışma! -100 puan',2)}
        else if(ahead>0&&S.v>c.v*c.dir)S.v=Math.max(0,S.v*.8);c.s+=(c.s>s?1:-1)*dt*6}}
    const x=roadX(c.s)+c.dir*3.6;c.m.position.set(x,roadY(c.s)+.05,-c.s);
    const yaw=Math.atan(-(roadX(c.s+3)-roadX(c.s-3))/6);c.m.rotation.set(0,c.dir>0?yaw:yaw+Math.PI,0);
    c.m.rotation.order='YXZ';c.m.rotation.x=Math.atan((roadY(c.s+3)-roadY(c.s-3))/6)*c.dir});
}

function boarding(dt){S.t+=dt;const t=stops[S.at];
  people.forEach((p,i)=>{const u=(S.t-i*.35)/2.2,off=S.at>0&&i<4;let w=u;if(off)w=1-u;
    const vis=u>0&&u<1;p.g.visible=vis;if(!vis)return;
    const sx=t.x-8+i*1.9,sz=t.z-15.5,dx=S.x-Math.sin(S.h)*4.2,dz=S.z-Math.cos(S.h)*4.2-1.6;
    p.g.position.set(sx+(dx-sx)*w,t.y,sz+(dz-sz)*w);p.g.rotation.y=Math.atan2(dx-sx,dz-sz);p.legs.forEach((l,k)=>l.rotation.x=Math.sin(S.t*9+k*3.14)*.5)});
  if(S.t>5.8){play('kapi',.8);people.forEach(p=>p.g.visible=false);
    if(S.at==2){S.state='end';say(`Osmaniye'ye hoş geldiniz!  Puan: ${S.score}  —  Enter: ana menü`,999);return}
    S.goal=S.at+1;S.pax=S.at==0?38:42;S.state='drive';beep(660,.2);say('Hayırlı yolculuklar! Hedef: '+CITY[S.goal].ad+' Otogarı',4)}}

function nav(){const s=-S.z;
  if(S.goal==1&&s>BYP[0]-260&&s<BYP[1]){if(Math.abs(S.x-bypX(s))<7&&s>BYP[0]+100)return['↑ Çevre yolu (Antep es geçiliyor)',BYP[1]-s];if(s<BYP[0]+40)return['↑ Otogar için düz · ← çevre yolu',2200-s]}const t=stops[S.goal],c=center(CITY[S.goal]),p=center(CITY[S.goal-1]),dr=Math.hypot(S.x-c.x,S.z-c.z),dp=Math.hypot(S.x-p.x,S.z-p.z);
  if(S.x>c.x+42&&Math.abs(S.z-c.z)<60)return['🅿 Yeşil alanda dur',Math.hypot(S.x-t.x,S.z-t.z)];
  if(dr<60)return['↱ Doğu kolu: OTOGAR',Math.hypot(S.x-t.x,S.z-t.z)];
  if(S.x>p.x+42&&Math.abs(S.z-p.z)<60)return['← Otogardan çık, kavşağa',dp];
  if(dp<60)return['↑ Kuzey kolu: '+CITY[S.goal].ad,dr];
  if(dr<220)return['Kavşakta ilk çıkış (sağ): otogar',dr];
  return['↑ '+CITY[S.goal].ad+' yönünde devam',dr]}

const mm=$('map').getContext('2d');
function minimap(){mm.clearRect(0,0,180,180);mm.save();mm.translate(90,115);mm.rotate(S.h);mm.scale(.62,.62);mm.translate(-S.x,-S.z);
  mm.strokeStyle='#aab';mm.lineCap='round';mm.lineWidth=14;mm.beginPath();for(let s=Math.max(0,-S.z-250);s<=Math.min(4600,-S.z+300);s+=10)mm.lineTo(roadX(s),-s);mm.stroke();
  mm.beginPath();for(let s=BYP[0];s<=BYP[1];s+=15)mm.lineTo(bypX(s),-s);mm.stroke();
  CITY.forEach((c,i)=>{const p=center(c);mm.beginPath();mm.arc(p.x,p.z,21,0,7);mm.stroke();mm.beginPath();mm.moveTo(p.x+25,p.z);mm.lineTo(p.x+60,p.z);mm.stroke();mm.fillStyle='#889';mm.fillRect(p.x+60,p.z-40,122,80);
    if(i==S.goal){mm.fillStyle='#37e06a';mm.fillRect(stops[i].x-10,stops[i].z-6,20,12)}});
  cars.forEach(c=>{if(!c.wait){mm.fillStyle='#fc4';mm.fillRect(c.m.position.x-3,c.m.position.z-4,6,8)}});
  mm.restore();mm.fillStyle='#ff5a3c';mm.beginPath();mm.moveTo(90,104);mm.lineTo(96,122);mm.lineTo(84,122);mm.fill()}

let last=performance.now(),orbit=0,frames=0,ft=0,hudT=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;
  if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.display='none'}
  if(S.state=='drive')drive(dt);if(S.state=='board'){boarding(dt)}
  if(S.state=='drive'||S.state=='board')traffic(S.state=='drive'?dt:0);
  updateCrowd(now/1000);
  const y=roadY(-S.z)+.05,pitch=Math.atan((roadY(-S.z+4)-roadY(-S.z-4))/8*Math.cos(S.h));
  B.bus.position.set(S.x,y,S.z);B.bus.rotation.set(pitch,S.h,0,'YXZ');
  B.wheels.forEach(w=>w.rotation.x-=S.v*dt/.55);B.fronts.forEach(f=>f.rotation.y=S.steer);
  B.tail.color.set(S.brake>0||S.hb?0xff2a1a:S.night?0xaa1c14:0x7a1410);
  stops.forEach((s,i)=>{s.marker.visible=i==S.goal&&S.state!='menu';s.marker.material.opacity=.3+.15*Math.sin(now/200)});
  const fx=-Math.sin(S.h),fz=-Math.cos(S.h),rx=-fz,rz=fx,cockpit=S.view==1&&S.state!='menu';
  B.body.visible=!cockpit;
  if(S.state=='menu'){orbit+=dt*.25;cam.position.set(S.x+Math.cos(orbit)*17,y+5,S.z+Math.sin(orbit)*17);cam.lookAt(S.x,y+1.8,S.z)}
  else if(cockpit){cam.position.set(S.x+fx*5.5-rx*.55,y+2.75+Math.sin(pitch)*5.5,S.z+fz*5.5-rz*.55);cam.lookAt(S.x+fx*30,y+1.6+Math.sin(pitch)*30,S.z+fz*30)}
  else{const tun=-S.z>TUNNEL[0]-20&&-S.z<TUNNEL[1]+30,d=tun?14:18,h=tun?5.2:7.5;
    const tx=S.x-fx*d,tz=S.z-fz*d,ty=Math.max(y+h,roadY(-tz)+h-1);
    cam.position.lerp(new T.Vector3(tx,ty,tz),1-Math.exp(-dt*7));if(cam.position.distanceTo(B.bus.position)>45)cam.position.set(tx,ty,tz);cam.lookAt(S.x+fx*6,y+2,S.z+fz*6)}
  $('cockpit').style.display=cockpit?'block':'none';
  if(cockpit){$('wheel').style.transform=`rotate(${-S.steer*260}deg)`;$('cspd').textContent=Math.round(Math.abs(S.v)*3.6)}
  const mir=S.state!='menu'&&!S.low;$('mframe').style.display=mir?'block':'none';
  if(mir&&frames%2==0){mcam.position.set(S.x-fx*6.3,y+3.1,S.z-fz*6.3);mcam.lookAt(S.x-fx*40,y+1.4,S.z-fz*40);ren.setRenderTarget(mrt);ren.render(scene,mcam);ren.setRenderTarget(null)}
  ren.setScissorTest(false);ren.setViewport(0,0,innerWidth,innerHeight);ren.render(scene,cam);
  if(mir){const w=Math.min(300,innerWidth*.26),h=w/4;ren.autoClear=false;ren.setViewport(innerWidth/2-w/2,innerHeight-h-12,w,h);ren.render(mscene,ocam);ren.autoClear=true;
    const f=$('mframe').style;f.width=w+'px';f.height=h+'px'}
  frames++;ft+=dt;if(ft>1){$('fps').textContent=Math.round(frames/ft)+' FPS';frames=0;ft=0}
  hudT-=dt;if(hudT<=0&&S.state!='menu'){hudT=.1;const[t,d]=nav();$('nav').innerHTML=`<b>${t}</b><br>${d>999?(d/1000).toFixed(1)+' km':Math.round(d)+' m'}`;
    $('spd').textContent=Math.round(Math.abs(S.v)*3.6);
    $('info').innerHTML=`${S.rev?'GERİ':'İLERİ'} · Retarder ${S.ret||'kapalı'}${S.hb?' · <em>EL FRENİ</em>':''}<br>Yolcu ${S.pax} · Puan ${S.score}`;minimap()}
  if(ac){const on=S.state=='drive'||S.state=='board',sp=Math.abs(S.v),t=ac.currentTime;
    const rpm=sp<.5?0:(sp%7.5)/7.5,f=34+rpm*30+sp*1.4;eng[0].frequency.setTargetAtTime(f,t,.05);eng[1].frequency.setTargetAtTime(f/2,t,.05);
    const gz=(K.ArrowUp||K.KeyW)?1:0;engG.gain.setTargetAtTime(on?Math.min(.12,sp*.008)+gz*.07:0,t,.1);
    if(idleG){idle.playbackRate.setTargetAtTime(.95+rpm*.5+sp*.008+gz*.12,t,.15);idleG.gain.setTargetAtTime(on?.55+gz*.2:0,t,.15)}
    const r=S.state=='drive'&&S.ret&&sp>4&&!(K.ArrowUp||K.KeyW);retO[0].frequency.setTargetAtTime(150+sp*22,t,.08);retO[1].frequency.setTargetAtTime(153+sp*22.4,t,.08);retG.gain.setTargetAtTime(r?.05*S.ret:0,t,.15);
    hornG.gain.setTargetAtTime(on&&K.KeyH?.15:0,t,.02)}
}
window.__oyun={clampPos,cam,scene,ren,S,stops,cars,startBoard,setNight};
requestAnimationFrame(frame);
