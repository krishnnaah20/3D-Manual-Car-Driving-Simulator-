'use strict';
const T=THREE,R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.05,900);
scene.background=new T.Color(0x9cc7ea);scene.fog=new T.Fog(0xbcd5e8,150,600);
scene.add(new T.HemisphereLight(0xffffff,0x66705a,.85));
const sun=new T.DirectionalLight(0xfff1d6,.7);sun.position.set(40,80,20);scene.add(sun);
function resize(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.75},o));
const red=M(0xd8251c,{roughness:.3,metalness:.15}),black=M(0x17181a),dash=M(0x2c2d30),grey=M(0x77797d),
silver=M(0xc4c7ca,{metalness:.6,roughness:.35}),glass=M(0x35505e,{transparent:true,opacity:.55,roughness:.1}),
lamp=M(0xf4f6ee,{emissive:0x555548}),amber=M(0xff9416),skin=M(0xb9784f),white=M(0xeeeeee);
function mesh(g,m,x,y,z,p){const o=new T.Mesh(g,m);o.position.set(x,y,z);(p||scene).add(o);return o}
const box=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(r,h,m,x,y,z,p)=>mesh(new T.CylinderGeometry(r,r,h,20),m,x,y,z,p);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function noise(base,spread){const t=canvasTex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=Math.random()*255|0;g.fillStyle=`rgba(${v},${v},${v},${spread})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}

/* ---------- endless road ---------- */
const STEP=4,SEG=20,AHEAD=9,road={pts:[{x:0,z:0,h:0,k:0}],first:0},chunks=[];
let curve=0,target=0,made=0;
function addPoint(){const p=road.pts[road.pts.length-1],n=road.first+road.pts.length;
 if(n%30===0)target=n<30?0:(Math.random()-.5)/80-p.h*.004;
 curve+=(target-curve)*.08;const h=p.h+curve*STEP;
 road.pts.push({x:p.x+Math.sin(h)*STEP,z:p.z-Math.cos(h)*STEP,h,k:curve})}
function at(s){const f=s/STEP-road.first,i=Math.max(0,Math.min(road.pts.length-2,f|0)),t=f-i,a=road.pts[i],b=road.pts[i+1],l=(u,v)=>u+(v-u)*t;
 return{x:l(a.x,b.x),z:l(a.z,b.z),h:l(a.h,b.h),k:l(a.k,b.k)}}
const asphalt=M(0xffffff,{map:noise('#4a4b4d',.22),roughness:.95,side:2}),grass=M(0xffffff,{map:noise('#66823d',.18),side:2}),
dirt=M(0xffffff,{map:noise('#9b805b',.2),side:2}),paint=M(0xf1f1e8,{side:2}),yellow=M(0xf2bc22,{side:2}),
bark=M(0x684b31),leaf=M(0x376b2d,{flatShading:true}),stone=M(0x8b8a83,{flatShading:true}),
trunk=new T.CylinderGeometry(.18,.26,3,7),crown=new T.IcosahedronGeometry(1.8,1),rock=new T.DodecahedronGeometry(.4);
function strip(i0,o,a,b,y,m,g,dash){const v=[],uv=[],ix=[];
 for(let i=0;i<=SEG;i++){const p=road.pts[i0+i-road.first];for(const d of[a,b]){const x=p.x+Math.cos(p.h)*d,z=p.z+Math.sin(p.h)*d;v.push(x-o.x,y,z-o.z);uv.push(d/6,(i0%600+i)*STEP/6)}
  if(i<SEG&&(!dash||i%3===0)){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();mesh(geo,m,0,0,0,g)}
function addChunk(){const i0=made*SEG;while(road.first+road.pts.length<=i0+SEG)addPoint();
 const o=road.pts[i0-road.first],g=new T.Group();g.position.set(o.x,0,o.z);
 strip(i0,o,-75,75,-.06,grass,g);strip(i0,o,-6,6,-.02,dirt,g);strip(i0,o,-4.6,4.6,0,asphalt,g);
 for(const d of[-4.3,4.15])strip(i0,o,d,d+.15,.012,paint,g);
 strip(i0,o,-.08,.08,.012,yellow,g,true);
 for(let i=0;i<26;i++){const p=road.pts[i0-road.first+(Math.random()*SEG|0)],side=Math.random()<.5?-1:1,tree=i<14,d=side*(tree?8+Math.random()*28:5.3+Math.random()*3),
  x=p.x+Math.cos(p.h)*d-o.x,z=p.z+Math.sin(p.h)*d-o.z;
  if(tree){mesh(trunk,bark,x,1.5,z,g);mesh(crown,leaf,x,3.9,z,g).scale.setScalar(.7+Math.random()*.6)}else mesh(rock,stone,x,.12,z,g).scale.setScalar(.3+Math.random()*.7)}
 scene.add(g);chunks.push(g);made++}
function recycle(s){while(made*SEG*STEP<s+AHEAD*SEG*STEP){addChunk()}
 while(chunks.length>AHEAD+3){const g=chunks.shift();scene.remove(g);g.traverse(c=>{if(c.geometry&&![trunk,crown,rock].includes(c.geometry))c.geometry.dispose()});road.pts.splice(0,SEG);road.first+=SEG}}

/* ---------- car: original boxy 80s-style red hatch; front is -z ---------- */
const car=new T.Group(),body=new T.Group(),inside=new T.Group();scene.add(car);car.add(body,inside);
function side(pts,w,m,p){const s=new T.Shape();pts.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));
 const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(-w/2,0,0);return mesh(g,m,0,0,0,p)}
function bar(a,b,m,p,t){const s=new T.Vector3(...a),e=new T.Vector3(...b),o=box(t,t,s.distanceTo(e),m,0,0,0,p);o.position.copy(s).add(e).multiplyScalar(.5);p.updateWorldMatrix(true,false);o.lookAt(p.localToWorld(e.clone()));return o}
side([[-1.85,.35],[1.85,.35],[1.88,.82],[.75,.95],[-1.65,.98],[-1.85,.78]],1.64,red,body);
side([[.75,.95],[.18,1.45],[-1.25,1.47],[-1.76,.97]],1.48,glass,body);
side([[.22,1.44],[-1.25,1.46],[-1.3,1.53],[.12,1.53]],1.52,red,body);
for(const x of[-.75,.75]){bar([x,.95,-.75],[x,1.47,-.18],red,body,.07);bar([x,.97,.4],[x,1.47,.4],red,body,.09);bar([x,.97,1.72],[x,1.48,1.27],red,body,.14)}
box(1.5,.26,.04,black,0,.66,-1.89,body);box(1.5,.02,.02,red,0,.66,-1.915,body);
for(const x of[-.57,.57]){cyl(.14,.05,silver,x,.66,-1.92,body).rotation.x=Math.PI/2;cyl(.11,.06,lamp,x,.66,-1.925,body).rotation.x=Math.PI/2;
 box(.16,.07,.03,amber,x,.42,-2.01,body);box(.3,.18,.03,M(0xb01010),x,.7,1.87,body)}
for(const z of[-1.9,1.9])box(1.72,.18,.2,black,0,.42,z,body);
const plate=new T.MeshBasicMaterial({map:canvasTex(256,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,256,64);g.fillStyle='#000';g.font='bold 36px sans-serif';g.textAlign='center';g.fillText('MH 12 AB 1224',128,45)})});
mesh(new T.PlaneGeometry(.52,.13),plate,0,.42,-2.01,body).rotation.y=Math.PI;mesh(new T.PlaneGeometry(.52,.13),plate,0,.42,2.01,body);
const wheels=[];
for(const x of[-.78,.78])for(const z of[-1.2,1.2]){const w=new T.Group();w.position.set(x,.32,z);car.add(w);wheels.push(w);
 cyl(.32,.22,black,0,0,0,w).rotation.z=Math.PI/2;cyl(.2,.24,silver,0,0,0,w).rotation.z=Math.PI/2;cyl(.06,.27,black,0,0,0,w).rotation.z=Math.PI/2;
 for(let i=0;i<6;i++){const a=i*Math.PI/3;box(.25,.05,.05,dash,0,Math.sin(a)*.13,Math.cos(a)*.13,w)}
 const arch=mesh(new T.TorusGeometry(.38,.045,6,20,Math.PI),black,x*1.07,.32,z,body);arch.rotation.y=Math.PI/2}
for(const x of[-.83,.83]){box(.02,.09,2,black,x,.56,0,body);box(.02,.025,3.5,black,x,.83,0,body);box(.04,.04,.18,silver,x,.86,.25,body);
 box(.22,.13,.09,black,x*1.12,1.08,-.55,car)}
side([[.72,.93],[.72,.97],[1.86,.86],[1.86,.82]],1.58,red,car);

/* ---------- cockpit (right-hand drive) ---------- */
box(1.62,.34,.28,dash,0,.9,-.55,inside);box(1.6,.07,.03,silver,0,.83,-.4,inside);box(1.62,.3,.25,black,0,.6,-.5,inside);
for(const x of[-.66,-.14,.08,.72]){box(.19,.1,.02,black,x,.98,-.4,inside);for(let i=-1;i<2;i++)box(.17,.008,.012,grey,x,.98+i*.027,-.385,inside)}
mesh(new T.ConeGeometry(.022,.035,3),M(0xdd2222),-.03,.98,-.385,inside);
box(.36,.17,.02,black,-.03,.81,-.38,inside);box(.22,.025,.01,grey,-.03,.84,-.366,inside);for(const x of[-.16,.1])cyl(.025,.02,silver,x,.78,-.365,inside).rotation.x=Math.PI/2;
const dc=document.createElement('canvas');dc.width=512;dc.height=220;const dg=dc.getContext('2d'),dt=new T.CanvasTexture(dc);dt.encoding=T.sRGBEncoding;
mesh(new T.PlaneGeometry(.38,.163),new T.MeshBasicMaterial({map:dt}),.38,1.01,-.375,inside);
function dial(x,val,max,label){dg.strokeStyle=dg.fillStyle='#fff';dg.lineWidth=3;const ang=v=>2.35+v/max*4.7;dg.beginPath();dg.arc(x,110,92,0,7);dg.stroke();
 dg.font='18px sans-serif';dg.textAlign='center';for(let i=0;i<=max;i+=max/8){const a=ang(i);dg.fillText(Math.round(i),x+Math.cos(a)*70,116+Math.sin(a)*70)}
 dg.fillText(label,x,160);dg.strokeStyle='#ff5a1f';dg.lineWidth=5;dg.beginPath();dg.moveTo(x,110);dg.lineTo(x+Math.cos(ang(val))*80,110+Math.sin(ang(val))*80);dg.stroke()}
function cluster(v){dg.fillStyle='#101114';dg.fillRect(0,0,512,220);dial(128,v*3.6,160,'km/h');dial(384,.8+v%11/11*4,8,'rpm x1000');dt.needsUpdate=true}
const steerW=new T.Group(),tilt=new T.Group();tilt.position.set(.38,.95,-.27);tilt.rotation.x=-.3;tilt.add(steerW);inside.add(tilt);
mesh(new T.TorusGeometry(.19,.022,10,40),black,0,0,0,steerW);cyl(.065,.05,black,0,0,0,steerW).rotation.x=Math.PI/2;
box(.37,.04,.02,dash,0,-.01,0,steerW);box(.045,.18,.02,dash,0,-.1,0,steerW);
for(const s of[-1,1]){mesh(new T.SphereGeometry(.035,12,10),skin,s*.19,.01,.02,steerW).scale.set(1,1.4,.9);bar([s*.2,-.01,.04],[s*.27,-.3,.24],skin,steerW,.048)}
for(const x of[-.79,.79]){bar([x,1.05,-.68],[x*.86,1.47,-.2],dash,inside,.09);box(.06,.55,1.3,dash,x*.98,.72,.2,inside);box(.03,.03,.16,silver,x*.99,.92,-.1,inside);
 bar([x*.86,1.47,-.2],[x*.86,1.47,.9],dash,inside,.08)}
box(1.45,.1,.14,dash,0,1.47,-.2,inside);box(.25,.09,.03,black,-.12,1.39,-.36,inside);box(.02,.08,.02,black,-.12,1.45,-.33,inside);
for(const x of[-.45,.2])bar([x,1.0,-.77],[x+.45,1.04,-.74],black,inside,.012);

/* ---------- input, cameras, loop ---------- */
const key={},$=id=>document.getElementById(id);
for(const id of['l','r','a','b']){const e=$(id),set=v=>{key[id]=v;e.classList.toggle('on',v)};
 e.onpointerdown=ev=>{e.setPointerCapture(ev.pointerId);set(true)};e.onpointerup=e.onpointercancel=e.onlostpointercapture=()=>set(false)}
const keys={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'a',ArrowDown:'b'};
addEventListener('keydown',e=>key[keys[e.key]]=true);addEventListener('keyup',e=>key[keys[e.key]]=false);
const views=['Follow view','Cockpit view','Hood view','360° view'];let view=0,yaw=.8,pitch=.25,drag=null;
$('cam').onclick=()=>{view=(view+1)%4;$('cam').textContent=views[view]};
R.domElement.onpointerdown=e=>drag=e;
R.domElement.onpointermove=e=>{if(drag&&view===3){yaw-=(e.clientX-drag.clientX)*.008;pitch=Math.max(.05,Math.min(1.3,pitch+(e.clientY-drag.clientY)*.006));drag=e}};
addEventListener('pointerup',()=>drag=null);
let s=12,lat=-2.3,rel=0,v=0,steer=0,last=performance.now(),tick=0;
const local=(x,y,z)=>car.localToWorld(new T.Vector3(x,y,z));
function loop(now){const d=Math.min(.05,(now-last)/1000);last=now;
 v=Math.max(0,Math.min(40,v+((key.a?4.5:0)-(key.b?9:0)-.15-v*v*.002)*d));
 const want=(key.r?1:0)-(key.l?1:0);steer+=(want-steer)*Math.min(1,d*4);
 const p0=at(s),off=Math.abs(lat)>4.6;if(off)v*=1-d*.5;
 rel+=(steer*v/2.4*Math.tan(.5/(1+v*v*.01))-p0.k*v*Math.cos(rel))*d;rel=Math.max(-1,Math.min(1,rel));
 s=Math.max(12,s+v*Math.cos(rel)*d);lat=Math.max(-7,Math.min(7,lat+v*Math.sin(rel)*d));
 recycle(s);const p=at(s);
 car.position.set(p.x+Math.cos(p.h)*lat,off?Math.sin(s*3)*.015:0,p.z+Math.sin(p.h)*lat);car.rotation.y=-(p.h+rel);car.updateMatrixWorld();
 wheels.forEach(w=>w.rotation.x-=v*d/.32);steerW.rotation.z=-steer*1.7;
 body.visible=view===0||view===3;inside.visible=view!==2;
 let eye,look;
 if(view===0){eye=local(0,2.5,6);look=local(0,1,-4)}
 else if(view===1){eye=local(.2,1.3,.22);look=local(.12,1.15,-1.8)}
 else if(view===2){eye=local(0,1.3,-.65);look=local(0,1,-8)}
 else{const c=Math.cos(pitch)*6.5;eye=local(Math.sin(yaw)*c,.8+Math.sin(pitch)*6.5,Math.cos(yaw)*c);look=local(0,.8,0)}
 cam.position.copy(eye);cam.lookAt(look);
 if(tick++%4===0){if(view===1)cluster(v);$('kmh').textContent=Math.round(v*3.6)+' km/h'}
 R.render(scene,cam);requestAnimationFrame(loop)}
R.outputEncoding=T.sRGBEncoding;recycle(s);requestAnimationFrame(loop);
