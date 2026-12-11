import * as T from 'three';
export const CITY=[{ad:'Şanlıurfa',s:0},{ad:'Gaziantep',s:2200},{ad:'Osmaniye',s:4600}];
const sm=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
const flat=s=>{let m=1e9;for(const c of CITY)m=Math.min(m,Math.abs(s-c.s));return m};
/* yol ekseni: x(s), yükseklik y(s); s=-z */
export const roadX=s=>sm(190,500,flat(s))*(Math.sin(s/230)*34+Math.sin(s/97)*9);
const H=[[-900,0],[250,0],[600,12],[780,4],[1150,4],[1500,16],[1900,0],[2500,0],[3250,34],[3600,34],[4250,0],[6000,0]];
export const roadY=s=>{for(let i=1;i<H.length;i++)if(s<=H[i][0]){const[a,p]=H[i-1],[b,q]=H[i];return p+(q-p)*sm(a,b,s)}return 0};
export const BRIDGE=[860,1060], TUNNEL=[3300,3540];
/* Gaziantep çevre yolu: şehrin batısından geçer */
export const BYP=[CITY[1].s-430,CITY[1].s+430];
export const bypX=s=>roadX(s)-92*sm(BYP[0],BYP[0]+170,s)*(1-sm(BYP[1]-170,BYP[1],s));
const nearByp=(s,m=0)=>s>BYP[0]-m&&s<BYP[1]+m;
export const center=c=>({x:roadX(c.s),z:-c.s,y:roadY(c.s)});

const L=(c,o={})=>new T.MeshLambertMaterial({color:c,...o});
const B=(c,o={})=>new T.MeshBasicMaterial({color:c,...o});
export const mats={window:[],lamp:[]};
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function box(g,w,h,d,m,x,y,z,ry=0){const o=new T.Mesh(new T.BoxGeometry(w,h,d),typeof m==='number'?L(m):m);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o}

/* tek yüzlü yazı + düz gri arka: ters yazı olmaz */
export function sign(g,lines,w,h,x,y,z,ry=0,bg='#00693c',posts=true){
  const t=canvasTex(512,Math.round(512*h/w),(c,W,Hh)=>{c.fillStyle=bg;c.fillRect(0,0,W,Hh);c.strokeStyle='#fff';c.lineWidth=8;c.strokeRect(8,8,W-16,Hh-16);
    c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
    lines.forEach((s,i)=>{let f=Math.min(Hh/lines.length*.62,90);c.font=`bold ${f}px Arial`;const m=c.measureText(s).width;if(m>W-44){f*=(W-44)/m;c.font=`bold ${f}px Arial`}c.fillText(s,W/2,Hh*(i+.5)/lines.length+3)})});
  const grp=new T.Group();grp.position.set(x,y,z);grp.rotation.y=ry;
  const a=new T.Mesh(new T.PlaneGeometry(w,h),B(0xffffff,{map:t}));a.position.z=.06;
  const b=new T.Mesh(new T.PlaneGeometry(w,h),L(0x7d848a));b.rotation.y=Math.PI;grp.add(a,b);
  if(posts)for(const px of[-w*.4,w*.4])box(grp,.2,y-h/2-(posts===true?0:posts),.2,0x8a9096,px,-(y-(posts===true?0:posts))/2-h/4,-.15);
  g.add(grp);return grp}

function ribbon(g,s0,s1,off,w,lift,mat,step=5){const v=[],idx=[];let n=0;
  for(let s=s0;;s+=step){const e=Math.min(s,s1),x=roadX(e)+off,y=roadY(e)+lift;v.push(x-w/2,y,-e,x+w/2,y,-e);
    if(n)idx.push(2*n-2,2*n-1,2*n,2*n-1,2*n+1,2*n);n++;if(e>=s1)break}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setIndex(idx);q.computeVertexNormals();
  const m=new T.Mesh(q,mat);g.add(m);return m}
function flatPoly(g,pts,y,mat){const sh=new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])));const m=new T.Mesh(new T.ShapeGeometry(sh),mat);m.rotation.x=-Math.PI/2;m.position.y=y;g.add(m);return m}
function strip(g,pts,w,y,mat){const v=[],idx=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  v.push(p[0]-dz*w/2,y,p[1]+dx*w/2,p[0]+dz*w/2,y,p[1]-dx*w/2);if(i)idx.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1)});
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setIndex(idx);const m=new T.Mesh(q,mat);m.material.side=T.DoubleSide;g.add(m)}

const asphalt=L(0x43464c),white=B(0xe9e9e4),yellow=B(0xe8b923);

/* ---- dönel kavşak: R dış 28, ada 14, kollar 14 m, yuvarlak köşeler ---- */
const R=28,W=7,FR=14,V=Math.sqrt((R+FR)**2-(W+FR)**2);
function roundabout(g,c,arms){
  const{x,z,y}=c;const G=new T.Group();G.position.set(x,y,z);g.add(G);
  const disc=new T.Mesh(new T.RingGeometry(14,R,72),asphalt);disc.rotation.x=-Math.PI/2;disc.position.y=.07;G.add(disc);
  const DIR={s:0,e:Math.PI/2,n:Math.PI,w:-Math.PI/2};
  for(const k of arms){const a=DIR[k],rot=([px,pz])=>[px*Math.cos(a)+pz*Math.sin(a),-px*Math.sin(a)+pz*Math.cos(a)];
    flatPoly(G,[[-W,24],[W,24],[W,62],[-W,62]].map(rot),.08,asphalt);
    for(const sg of[1,-1]){const fc=[W+FR,V],pts=[],edge=[];
      const a1=Math.PI,a2=Math.atan2(-V,-(W+FR))+2*Math.PI;
      for(let i=0;i<=14;i++){const t=a1+(a2-a1)*i/14;edge.push([sg*(fc[0]+FR*Math.cos(t)),fc[1]+FR*Math.sin(t)])}
      pts.push(...edge);const t0=Math.atan2(V,W+FR),t1=Math.acos(W/R);
      for(let i=0;i<=6;i++){const t=t0+(t1-t0)*i/6;pts.push([sg*R*Math.cos(t),R*Math.sin(t)])}
      flatPoly(G,pts.map(rot),.09,asphalt).material.side=T.DoubleSide;
      strip(G,[[sg*(W-.3),62],...edge.map(([px,pz])=>[px-sg*.3,pz])].map(rot),.3,.11,white)}
    /* damla refüj, yaya geçidi, yol verme çizgisi, ok */
    flatPoly(G,[[0,52],[-1.2,36],[-1.5,33],[0,31.5],[1.5,33],[1.2,36]].map(rot),.13,L(0x8f9a86,{side:T.DoubleSide}));
    for(let i=-6;i<=6;i+=2)flatPoly(G,[[i-.5,55],[i+.5,55],[i+.5,59],[i-.5,59]].map(rot),.12,white);
    for(let i=1.8;i<6.6;i+=1.5)flatPoly(G,[[i,31],[i+1,31],[i+.5,29.4]].map(rot),.12,white);
    flatPoly(G,[[3.3,46],[3.7,46],[3.7,41],[4.6,41],[3.5,38],[2.4,41],[3.3,41]].map(rot),.12,white);
  }
  for(let i=0;i<48;i+=2){const t=i/48*Math.PI*2,p=[];for(let j=0;j<=3;j++){const u=t+j/3*Math.PI*2/48;p.push([21*Math.cos(u),21*Math.sin(u)])}strip(G,p,.2,.11,white)}
  for(let i=0;i<56;i++){const t=i/56*Math.PI*2;box(G,.8,.4,1.6,i%2?0xc8352c:0xeeeeee,14*Math.cos(t),.2,14*Math.sin(t),-t)}
  const isl=new T.Mesh(new T.CylinderGeometry(13.6,13.6,.3,40),L(0x4c8c3f));isl.position.y=.15;G.add(isl);
  const mon=new T.Mesh(new T.CylinderGeometry(.6,1.1,7,8),L(0xd9c9a3));mon.position.y=3.5;G.add(mon);
  sign(G,[c.ad.toUpperCase()],9,2,0,3.2,6,0,'#14467a');
}

function otogar(g,c,name){
  const{x,z,y}=c;const G=new T.Group();G.position.set(x,y,z);g.add(G);
  flatPoly(G,[[26,-7],[62,-7],[62,7],[26,7]],.075,asphalt);
  flatPoly(G,[[60,-42],[184,-42],[184,42],[60,42]],.06,L(0x55585e));
  for(let i=0;i<7;i++)box(G,.2,.05,12,white,92+i*10,.1,-30);
  /* terminal */
  box(G,92,9,12,0xe6dccb,124,4.5,-52);box(G,96,.8,16,0xa8432f,124,9.4,-51);
  const wm=L(0x35566e,{emissive:0x000000});mats.window.push(wm);for(let i=0;i<14;i++)box(G,4,3,.2,wm,83+i*6.3,5,-45.9);
  box(G,92,.35,7,0x2e6f9e,124,4.2,-42);for(let i=0;i<8;i++)box(G,.3,4.2,.3,0xcccccc,80+i*12.6,2.1,-39);
  sign(G,[name.toUpperCase()+' OTOGARI'],34,3.4,124,12,-44,0,'#14467a',false);
  ['F.ÖZTÜRK TUR','BERDELEN TUR','LÜX ASLANLI'].forEach((f,i)=>sign(G,[f,'PERON '+(i+1)],9,2.4,100+i*24,3.2,-41,0,['#1c2f66','#7a1e2c','#161616'][i],false));
  sign(G,[name+'  →'],12,3,70,5,-11,Math.PI/2);
  /* park otobüsleri, simit arabası, banklar */
  [[78,0x1c2f66,'F.ÖZTÜRK TUR'],[96,0x7a1e2c,'BERDELEN TUR'],[150,0x161616,'LÜX ASLANLI']].forEach(([px,cc,f])=>{box(G,2.7,2.7,11,0xe9e4d6,px,1.9,33.5);box(G,2.74,.9,11.05,0x1d2f3d,px,2.55,33.5);box(G,2.76,.55,11.1,cc,px,.9,33.5);
    for(const wz of[29.5,37])box(G,2.9,1,1,0x151515,px,.5,wz);sign(G,[f],6,1.3,px,4,27.9,Math.PI,cc,false)});
  for(const px of[70,176]){box(G,2,1,1.2,0xc8352c,px,1,-35);box(G,2.4,.15,1.6,0xffffff,px,2.5,-35);for(const o of[-.9,.9])box(G,.1,1.5,.1,0x777777,px+o,1.7,-35);sign(G,['SİMİT • ÇAY'],3,.7,px,3,-34.9,0,'#7a1e2c',false)}
  for(let i=0;i<8;i++)box(G,3,.5,.8,0x7a5230,84+i*11,.5,-43);
  /* yeşil durma alanı */
  const mk=B(0x37e06a,{transparent:true,opacity:.35,depthWrite:false});const m=new T.Mesh(new T.PlaneGeometry(18,7),mk);m.rotation.x=-Math.PI/2;m.position.set(122,.16,-24);G.add(m);
  return{marker:m,x:x+122,z:z-24,y}
}

export function buildWorld(scene){
  const g=new T.Group();scene.add(g);
  /* arazi: yol boyunca satır satır; yol hiçbir zaman toprağın altında kalmaz */
  const D=[-420,-260,-190,-130,-80,-45,-24,-12,-8,0,8,12,24,45,80,130,190,260,420],S0=-300,ST=12,N=440,v=[],col=[],idx=[];
  const cl=new T.Color();
  for(let i=0;i<=N;i++){const s=S0+i*ST,f=flat(s),y=roadY(s),br=s>BRIDGE[0]&&s<BRIDGE[1],nur=sm(2900,3300,s)*(1-sm(3600,4000,s));
    D.forEach((d,j)=>{const a=Math.abs(d),city=1-sm(220,420,f);
      let h=y-.12+Math.max(0,a-(city>0?12+city*230:12))*(.06+nur*.55)*(1+.5*Math.sin(s/61+d/37))+(a>40?Math.sin(s/83+d/29)*3*(1-city):0);
      h=Math.min(h,y+75);if(s>BYP[0]-24&&s<BYP[1]+24&&d<=0&&d>=-130)h=y-.14;if(br)h=y-16;
      v.push(roadX(s)+d,h,-s);
      if(br)cl.set(0x9c8a62);else if(nur>.3&&a>20)cl.set(h-y>45?0x9a958c:0x3f6b38);else cl.set(s<1100?0xc2a96a:s<2900?0x93a052:0x5c9446);
      cl.offsetHSL(0,0,(Math.sin(i*7.3+j*3.1)*.5)*.05);col.push(cl.r,cl.g,cl.b);
      if(i&&j){const k=i*D.length+j,p=k-D.length;idx.push(p-1,p,k-1,p,k,k-1)}})}
  const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(v,3));tg.setAttribute('color',new T.Float32BufferAttribute(col,3));tg.setIndex(idx);tg.computeVertexNormals();
  g.add(new T.Mesh(tg,L(0xffffff,{vertexColors:true,side:T.DoubleSide})));
  /* anayol */
  ribbon(g,0,CITY[2].s,0,14,.04,asphalt);
  for(let i=0;i<2;i++){const a=CITY[i].s+58,b=CITY[i+1].s-58;ribbon(g,a,b,6.6,.22,.1,white);
    for(const[p,q]of i==0?[[a,BYP[0]+10],[BYP[0]+95,b]]:[[a,BYP[1]-95],[BYP[1]-10,b]])ribbon(g,p,q,-6.6,.22,.1,white);ribbon(g,a,b,0,.25,.1,yellow);
    for(let s=a;s<b;s+=12){if(roadY(s)>-1)for(const o of nearByp(s,10)?[8.6]:[-8.6,8.6])box(g,.2,.9,.2,0xbfc4c8,roadX(s)+o,roadY(s)+.45,-s)}
    const rail=(o,p,q)=>{if(q-p>12)ribbon(g,p,q,o,.35,.85,L(0xc9ced3),12)};rail(8.6,a+10,b-10);
    for(const[p,q]of[[a+10,Math.min(b-10,BYP[0]-10)],[Math.max(a+10,BYP[1]+10),b-10]])rail(-8.6,p,q)}
  {const part=(w,off,lift,mat)=>{const v=[],ix=[];let n=0;for(let s=BYP[0];s<=BYP[1];s+=5){const x=bypX(s)+off,y=roadY(s)+lift;v.push(x-w/2,y,-s,x+w/2,y,-s);if(n)ix.push(2*n-2,2*n-1,2*n,2*n-1,2*n+1,2*n);n++}
      const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setIndex(ix);q.computeVertexNormals();g.add(new T.Mesh(q,mat))};
    part(13,0,.055,asphalt);for(const o of[-6.1,6.1]){const pts=[];for(let s=BYP[0]+95;s<=BYP[1]-95;s+=5)pts.push([bypX(s)+o,-s,roadY(s)+.12]);
      for(let k=1;k<pts.length;k++){const[x1,z1,y1]=pts[k-1],[x2,z2,y2]=pts[k];const l=Math.hypot(x2-x1,y2-y1,z2-z1),m=box(g,.22,.02,l+.05,white,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);m.lookAt(x2,y2,z2)}}part(.25,0,.12,yellow);
    const s0=BYP[0]-70,x=roadX(s0),y=roadY(s0);sign(g,['← ÇEVRE YOLU (Osmaniye)','Gaziantep Otogarı ↑'],16,3.6,x,y+9,-s0,0,'#00693c',y);
    for(const o of[-9,9])box(g,.4,11,.4,0x8a9096,x+o,y+5.5,-s0-.2);
    sign(g,['ÇEVRE YOLU','Osmaniye ↑'],10,2.6,bypX(2200)+13,roadY(2200)+4,-2200,0,'#00693c',roadY(2200))}
  /* Fırat köprüsü */
  const mid=(BRIDGE[0]+BRIDGE[1])/2;const water=new T.Mesh(new T.PlaneGeometry(900,190),L(0x2f7fae));water.rotation.x=-Math.PI/2;water.position.set(roadX(mid),roadY(mid)-12,-mid);g.add(water);
  for(let s=BRIDGE[0];s<=BRIDGE[1];s+=10){box(g,17,1,10.4,0x8e8a84,roadX(s),roadY(s)-.65,-s,Math.atan(-(roadX(s+5)-roadX(s-5))/10));if(s%40==20)box(g,6,16,3,0x9d978c,roadX(s),roadY(s)-9,-s)}
  for(const o of[-1,1])for(const s of[BRIDGE[0]+35,BRIDGE[1]-35]){box(g,1.2,22,1.2,0xc8453a,roadX(s)+o*9.4,roadY(s)+9,-s)}
  sign(g,['FIRAT NEHRİ','Birecik Köprüsü'],9,3,roadX(780)+13,roadY(780)+4,-780,0,'#14467a',roadY(780));
  /* Nur Dağları tüneli */
  const arch=(r,color,s0,s1)=>{for(let s=s0;s<s1;s+=12){const o=new T.Mesh(new T.CylinderGeometry(r,r,12.4,18,1,true,Math.PI/2,Math.PI),L(color,{side:T.DoubleSide}));
      o.rotation.x=Math.PI/2;o.position.set(roadX(s+6),roadY(s+6)-.3,-(s+6));g.add(o)}};
  arch(10.5,0x77736c,TUNNEL[0],TUNNEL[1]);arch(24,0x4d6b3e,TUNNEL[0],TUNNEL[1]);
  for(const[s,ry]of[[TUNNEL[0],0],[TUNNEL[1],Math.PI]]){const r=new T.Mesh(new T.RingGeometry(10.5,24.2,24,1,0,Math.PI),L(0x8b8479,{side:T.DoubleSide}));r.position.set(roadX(s),roadY(s)-.3,-s);r.rotation.y=ry;g.add(r)}
  for(let s=TUNNEL[0]+8;s<TUNNEL[1];s+=14)box(g,.6,.15,3,B(0xffe7a8),roadX(s),roadY(s)+9.8,-s);
  sign(g,['NUR DAĞI TÜNELİ','240 m  •  Farları yak'],9,3,roadX(3210)+13,roadY(3210)+4,-3210,0,'#14467a',roadY(3210));
  /* kavşaklar, otogarlar */
  const stops=[];CITY.forEach((c,i)=>{const p={...center(c),ad:c.ad};
    roundabout(g,p,i==0?['n','e']:i==2?['s','e']:['s','n','e']);stops.push(otogar(g,p,c.ad));
    if(i>0){const s=c.s-130;sign(g,[`Otogar →     ${i<2?CITY[i+1].ad+' ↑':''}`.trim()],16,3,p.x,roadY(s)+8,-s,0,'#00693c',roadY(s));
      box(g,.4,10,.4,0x8a9096,p.x-9,p.y+5,-s-.2);box(g,.4,10,.4,0x8a9096,p.x+9,p.y+5,-s-.2)}
    if(i<2){const s=c.s+120;sign(g,[CITY[i+1].ad+'  '+Math.round((CITY[i+1].s-s)/12)+' km'],10,2.2,p.x+13,p.y+4,-s,0,'#00693c',p.y)}});
  [[420,'Göbeklitepe'],[95,'Balıklıgöl'],[1900,'Zeugma Müzesi'],[4200,'Karatepe-Aslantaş']].forEach(([s,t])=>sign(g,[t],9,2.2,roadX(s)+13,roadY(s)+3.6,-s,0,'#7b4a22',roadY(s)));
  decorate(g);return stops
}

function inst(g,geo,mat,list){const m=new T.InstancedMesh(geo,mat,list.length),d=new T.Object3D(),c=new T.Color();
  list.forEach((p,i)=>{d.position.set(p[0],p[1],p[2]);d.scale.set(p[3],p[4],p[5]);d.updateMatrix();m.setMatrixAt(i,d.matrix);if(p[6]!=null)m.setColorAt(i,c.set(p[6]))});g.add(m);return m}

function mountains(g){
  let seed=11;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const geo=new T.ConeGeometry(1,1,11,6),p=geo.attributes.position,col=[],c=new T.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=y+.5,n=Math.sin(x*9+y*13)*Math.cos(z*11-y*7);
    if(h<.98)p.setXYZ(i,x*(1+n*.28),y+n*.05,z*(1+n*.28));
    c.set(h>.72+n*.07?0xeef1f4:h>.4+n*.12?0x8d8377:0x587a45);col.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));const flatGeo=geo.toNonIndexed();flatGeo.computeVertexNormals();
  const list=[];for(let s=250;s<4400;s+=85){if(flat(s)<300)continue;const nur=s>2700&&s<4100;
    for(const sg of[-1,1]){const d=(nur?210:300)+r()*100,rad=Math.min(d-60,90+r()*70),h=(nur?90:38)+r()*(nur?70:32);
      list.push([roadX(s)+sg*d,roadY(s)+h/2-4+(nur?18:0),-s+r()*50,rad,h,rad])}}
  const m=inst(g,flatGeo,L(0xffffff,{vertexColors:true}),list);m.frustumCulled=false}
function decorate(g){
  mountains(g);
  let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const trunk=[],crown=[],pine=[],house=[],roof=[];
  for(let s=-100;s<4900;s+=7){const f=flat(s);if(f<230||(s>BRIDGE[0]-20&&s<BRIDGE[1]+20)||(s>TUNNEL[0]-20&&s<TUNNEL[1]+20))continue;
    for(const sg of[-1,1]){if(r()<.35)continue;const d=sg*(13+r()*(s>2900&&s<4000?9:45)),x=roadX(s)+d;if(nearByp(s,20)&&Math.abs(x-bypX(s))<12)continue;const y=roadY(s)-.2,k=.8+r()*.7;
      trunk.push([x,y+k,-s,k,k,k]);if(s>2700)pine.push([x,y+4*k,-s,k,k,k]);else crown.push([x,y+3*k,-s,k*(s<1900?.8:1),k*.75,k,s<1900?0x7f9440:0x4e8a38])}}
  const pal=[[0xd9b77e,0xc9a36a,0xe8d3a8],[0xe9e2d0,0xc7d0d6,0xd68f6c],[0xf0e6cc,0xb9cf9c,0xe3a46f]];
  CITY.forEach((c,i)=>{const p=center(c);for(let a=-190;a<=190;a+=19)for(let b=-190;b<=300;b+=23){
      if(Math.abs(b)<44||(b>0&&b<205&&a>-80&&a<65)||(b<0&&b>-150&&Math.abs(a)<55)||r()<.3)continue;
      const x=p.x+b,z=p.z+a;if(nearByp(-z,20)&&Math.abs(x-bypX(-z))<18)continue;const h=5+r()*(i==1?22:13),w=9+r()*5;house.push([x,p.y+h/2,z,w,h,w,pal[i][r()*3|0]]);roof.push([x,p.y+h+.3,z,w+.6,.6,w+.6])}});
  const wt=canvasTex(64,64,c=>{c.fillStyle='#fff';c.fillRect(0,0,64,64);c.fillStyle='#4a6478';for(let y=8;y<64;y+=20)for(let x=7;x<64;x+=19)c.fillRect(x,y,11,12)});
  const wl=canvasTex(64,64,c=>{c.fillStyle='#000';c.fillRect(0,0,64,64);c.fillStyle='#ffd36b';for(let y=8;y<64;y+=20)for(let x=7;x<64;x+=19)if((x+y)%3)c.fillRect(x,y,11,12)});
  const side=L(0xffffff,{map:wt,emissive:0x000000,emissiveMap:wl});mats.window.push(side);
  inst(g,new T.BoxGeometry(1,1,1),side,house);inst(g,new T.BoxGeometry(1,1,1),L(0x9a4a34),roof);
  inst(g,new T.CylinderGeometry(.22,.3,2,5),L(0x6b4a2f),trunk);
  inst(g,new T.IcosahedronGeometry(2.2,1),L(0xffffff,{flatShading:true}),crown);
  inst(g,new T.ConeGeometry(2.1,6,8),L(0x2f6338),pine);
  /* Urfa: Balıklıgöl */
  {const p=center(CITY[0]),G=new T.Group();G.position.set(p.x-85,p.y,p.z-10);g.add(G);
   box(G,30,.5,56,0xd8c49a,0,.1,0);box(G,22,.2,46,0x2c8fa6,0,.42,0);
   for(let z=-24;z<=24;z+=6){box(G,1,6,1,0xe3cf9f,-15,3,z);box(G,1.6,1,6.2,0xe3cf9f,-15,6.2,z+3)}
   for(const z of[-31,31]){box(G,2,18,2,0xe3cf9f,-12,9,z);const c=new T.Mesh(new T.ConeGeometry(1.6,4,8),L(0x5b7f8a));c.position.set(-12,20,z);G.add(c)}
   for(let i=0;i<24;i++)box(G,.9,.05,.3,0x3b3b30,-9+r()*18,.55,-20+r()*40,r()*6);
   sign(G,['BALIKLIGÖL'],12,2.4,16,3,0,Math.PI/2,'#7b4a22')}
  /* Antep: kale */
  {const p=center(CITY[1]),G=new T.Group();G.position.set(p.x-185,p.y,p.z);g.add(G);
   const hill=new T.Mesh(new T.CylinderGeometry(26,40,12,24),L(0xa8955f));hill.position.y=6;G.add(hill);
   const wall=new T.Mesh(new T.CylinderGeometry(23,24,9,20,1,true),L(0xb9a27a,{side:T.DoubleSide,flatShading:true}));wall.position.y=16;G.add(wall);
   for(let i=0;i<10;i++){const a=i/10*6.283;box(G,6,13,6,0xc4ae86,24*Math.cos(a),17,24*Math.sin(a),-a)}
   sign(G,['GAZİANTEP KALESİ'],18,3,42,3,0,Math.PI/2,'#7b4a22')}
  /* Osmaniye: yer fıstığı tezgâhları */
  {const p=center(CITY[2]);for(let i=0;i<5;i++){const x=p.x-13,z=p.z+75+i*9;box(g,3,1,5,0x8a5a2b,x,p.y+.5,z);box(g,2.6,.5,4.4,0xd9a85c,x,p.y+1.2,z);box(g,4,.2,6,i%2?0xc8352c:0xeeeeee,x,p.y+3.2,z)}
   sign(g,['OSMANİYE YER FISTIĞI'],11,2,p.x-13,p.y+5,p.z+68,0,'#7a1e2c',p.y)}
}

/* sürülebilir alan: dışarı çıkanı en yakın noktaya geri koy (takılma olmaz) */
export function clampPos(x,z){
  const c=[];const s=-z;
  if(s>=0&&s<=4600){if(s>=BYP[0]&&s<=BYP[1]){const bx=bypX(s);c.push([Math.min(bx+6.4,Math.max(bx-6.4,x)),z])}
    const w=s>TUNNEL[0]-15&&s<TUNNEL[1]+15?6.4:s>BRIDGE[0]&&s<BRIDGE[1]?5.8:6.9,rx=roadX(s);c.push([Math.min(rx+w,Math.max(rx-w,x)),z])}
  for(const ct of CITY){const p=center(ct),dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)||1;if(Math.abs(dz)>70&&d>200)continue;
    const k=Math.min(d,39)/d;c.push([p.x+dx*k,p.z+dz*k]);
    c.push([Math.min(p.x+64,Math.max(p.x+24,x)),Math.min(p.z+5.8,Math.max(p.z-5.8,z))]);
    c.push([Math.min(p.x+182,Math.max(p.x+60,x)),Math.min(p.z+20,Math.max(p.z-31,z))]);}
  let best=null,bd=1e9;for(const[a,b]of c){const d=(a-x)**2+(b-z)**2;if(d<bd){bd=d;best=[a,b]}}
  for(const ct of CITY){const p=center(ct),dx=best[0]-p.x,dz=best[1]-p.z,d=Math.hypot(dx,dz);if(d<15.8){const k=15.8/(d||1);best=[p.x+dx*k,p.z+dz*k]}}
  return[best[0],best[1],bd>.01]
}
