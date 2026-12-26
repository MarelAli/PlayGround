import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host=document.querySelector('#game'), scene=new THREE.Scene();
scene.background=new THREE.Color(0x88969a); scene.fog=new THREE.FogExp2(0x88969a,.0105);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.08,240); camera.rotation.order='YXZ';
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;host.appendChild(renderer.domElement);
const hemi=new THREE.HemisphereLight(0xd6e1df,0x39382f,1.05);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd9ad,2.1);sun.position.set(-45,70,28);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;sun.shadow.bias=-.00035;scene.add(sun);
const flashlight=new THREE.SpotLight(0xe1e8d8,0,34,Math.PI/6,.42,1.4);flashlight.position.set(0,0,0);flashlight.target.position.set(0,0,-1);camera.add(flashlight,flashlight.target);scene.add(camera);
const mats={};const mat=(name,color,rough=1,metal=0)=>mats[name]??(mats[name]=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal}));
const boxGeo=new THREE.BoxGeometry(1,1,1), sphereGeo=new THREE.SphereGeometry(1,12,9), cylGeo=new THREE.CylinderGeometry(1,1,1,12);
function box(parent,x,y,z,sx,sy,sz,material,opts={}){const m=new THREE.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=opts.cast!==false;m.receiveShadow=opts.receive!==false;parent.add(m);return m}
function sphere(parent,x,y,z,sx,sy,sz,material){const m=new THREE.Mesh(sphereGeo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
function cylinder(parent,x,y,z,r1,r2,h,material,segments=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function tex(color1,color2,scale=256){const c=document.createElement('canvas');c.width=c.height=scale;const ctx=c.getContext('2d');ctx.fillStyle=color1;ctx.fillRect(0,0,scale,scale);for(let i=0;i<6500;i++){ctx.globalAlpha=Math.random()*.2;ctx.fillStyle=Math.random()>.5?color2:'#080b0b';let s=Math.random()*3+1;ctx.fillRect(Math.random()*scale,Math.random()*scale,s,s)}ctx.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);t.colorSpace=THREE.SRGBColorSpace;return t}
const asphalt=mat('road',0xffffff);asphalt.map=tex('#41433f','#77766e');asphalt.roughness=.96;
const concrete=mat('concrete',0xffffff);concrete.map=tex('#77776c','#b5aa91');
const grass=mat('grass',0xffffff);grass.map=tex('#3a4334','#677452');
const wood=mat('wood',0xffffff);wood.map=tex('#493a2b','#8c6945');
const storeWall=mat('storeWall',0xffffff);storeWall.map=tex('#aaa797','#ded5c2');
const darkGlass=mat('glass',0x354b4d,.24,.2);const blackGlass=mat('blackglass',0x101b1d,.28,.3);const rust=mat('rust',0x684638,.84);const metal=mat('metal',0x59605d,.38,.75);const leaf=mat('leaf',0x324233);const dinoSkin=mat('dinoSkin',0x505d49,.78);const dinoUnder=mat('dinoUnder',0x83745b);const dinoEye=new THREE.MeshStandardMaterial({color:0xffaa4c,emissive:0xc95112,emissiveIntensity:1.4});
// Island ground, flooded edge and broken street grid
box(scene,0,-.55,0,180,1.1,180,grass,{cast:false});
const water=new THREE.Mesh(new THREE.PlaneGeometry(260,260),new THREE.MeshStandardMaterial({color:0x263f43,roughness:.25,metalness:.2,transparent:true,opacity:.9}));water.rotation.x=-Math.PI/2;water.position.set(0,-.87,0);scene.add(water);
box(scene,0,-.08,0,9,.16,118,asphalt,{cast:false});box(scene,0,-.07,-20,105,.14,8,asphalt,{cast:false});box(scene,-28,-.06,17,60,.12,7,asphalt,{cast:false});
const lineMat=new THREE.MeshStandardMaterial({color:0xc1b891,roughness:.9});for(let z=-54;z<50;z+=9)box(scene,0,.012,z,.13,.025,3,lineMat,{cast:false});
// pavement strips and sewer covers
for(const z of [-43,-30,-8,9,37]){box(scene,-6,.02,z,3,.08,118,mat('curb',0x817f72),{cast:false});box(scene,6,.02,z,3,.08,118,mat('curb',0x817f72),{cast:false})}
for(const [x,z] of [[-3,-13],[3,11],[-4,32],[4,-39]]){const cover=cylinder(scene,x,.025,z,.68,.68,.04,metal,16);cover.rotation.x=Math.PI/2;for(let k=0;k<5;k++)box(scene,x-.38+k*.19,.052,z,.035,.015,.65,mat('slit',0x272d2b),{cast:false})}
// distant overgrown tropical treeline and rocky island rim
for(let i=0;i<54;i++){const a=i/54*Math.PI*2,r=68+Math.random()*10,x=Math.cos(a)*r,z=Math.sin(a)*r;tree(x,z,.8+Math.random()*.8)}
function tree(x,z,s=1){cylinder(scene,x,.9*s,z,.28*s,.42*s,1.8*s,mat('bark',0x403a2b),8);for(let j=0;j<4;j++){const cl=sphere(scene,x+(Math.random()-.5)*1.5*s,(2.0+j*.45)*s,z+(Math.random()-.5)*1.3*s,1.1*s,1.35*s,1.1*s,leaf);cl.material=leaf}}
// ruined low-rise blocks
function ruin(x,z,w,d,h,seed){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const wall=mat('ruin'+seed,seed%2?0x77766c:0x8c8576);box(g,0,h/2,0,w,h,d,wall);box(g,0,h+.08,0,w+.6,.18,d+.5,mat('roof'+seed,0x343936));for(let i=0;i<Math.floor(w/2);i++){const wx=-w/2+.8+i*2.1,wy=h*.54+(Math.random()-.5)*.3;const win=box(g,wx,wy,d/2+.011, .9,1.25,.035,blackGlass,{cast:false});if(Math.random()<.28){const pane=box(g,wx,wy-.4,d/2+.05,.95,.07,.06,rust);pane.rotation.z=(Math.random()-.5)*.6}}
// ragged breach and rubble
if(Math.random()>.35){box(g,w*.22,.35,d/2+.06,w*.28,.7,.18,mat('rubble'+seed,0x5e5b51));for(let n=0;n<7;n++){const r=box(g,(Math.random()-.5)*w,.15+Math.random()*.2,(Math.random()-.5)*d,w*.12,.25+Math.random()*.3,.3,mat('r'+n,0x69665c));r.rotation.y=Math.random()*2}}
}
ruin(-36,-30,14,13,8,1);ruin(34,-12,14,15,9,2);ruin(-39,14,13,14,7,3);ruin(39,22,16,13,8,4);ruin(1,-53,18,12,9,5);ruin(-20,37,12,11,7,6);ruin(19,38,11,14,8,7);
// Abandoned cars along the roads
function car(x,z,rot=0,color=0x52615f,broken=false){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);const body=mat('car'+color,color,.52,.3),rubber=mat('rubber',0x171b1b,.94);box(g,0,.67,0,2.1,.65,4.2,body);box(g,0,1.22,-.25,1.77,.72,2.05,broken?rust:darkGlass);box(g,0,1.59,1.36,1.9,.08,.85,body);box(g,0,1.59,-1.46,1.9,.08,.65,body);for(const xx of [-1.05,1.05])for(const zz of [-1.32,1.32]){const w=cylinder(g,xx,.44,zz,.4,.4,.21,rubber,12);w.rotation.z=Math.PI/2}for(const xx of [-.72,.72])box(g,xx,.72,2.13,.34,.19,.03,mat('lamp',broken?0x483a2f:0xaaa28a),{cast:false});if(broken)box(g,.25,1.57,-.3,.6,.04,.65,mat('windshield',0x272a27));}
car(-4,-1,.18,0x586662,true);car(8,-26,1.52,0x706454,true);car(-11,24,-.1,0x4b5552,false);car(19,1,.1,0x574c42,true);car(-28,-6,.3,0x5b665e,true);
// Utility poles and sagging power wires
for(const [x,z] of [[-8,-43],[8,-43],[-8,-3],[8,-3],[-8,38],[8,38]]){cylinder(scene,x,4,z,.12,.19,8,mat('pole',0x493e30),8);for(const dx of [-.7,.7])box(scene,x+dx,7.5,z,.08,.08,.12,metal);}
for(const zz of [-43,-3,38]){const wire=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,16,5),mat('wire',0x232826));wire.rotation.z=Math.PI/2;wire.position.set(0,7.25,zz);scene.add(wire)}
// The abandoned Harbor Mart — open storefront, shelves, cold storage and a dark back office
const store=new THREE.Group();store.position.set(-19,0,-15);scene.add(store);
box(store,0,.06,0,23,.18,21,concrete);box(store,0,6,-10.35,23,12,.55,storeWall);box(store,-11.25,6,0,.5,12,21,storeWall);box(store,11.25,6,0,.5,12,21,storeWall);box(store,0,11.85,0,23,.3,21,mat('ceiling',0x4b4b42));
box(store,-8,5,10.38,6,10,.45,storeWall);box(store,8,5,10.38,6,10,.45,storeWall);box(store,0,10.6,10.4,10,2.4,.65,mat('facade',0x58594f));
const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=220;const sx=signCanvas.getContext('2d');sx.fillStyle='#26332f';sx.fillRect(0,0,1024,220);sx.fillStyle='#ccb184';sx.font='bold 106px sans-serif';sx.textAlign='center';sx.fillText('HARBOR  MART',512,148);const signTex=new THREE.CanvasTexture(signCanvas);signTex.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(9.4,2),new THREE.MeshBasicMaterial({map:signTex}));sign.position.set(0,10.6,10.75);store.add(sign);
for(const side of [-1,1])for(const zz of [3,6]){box(store,side*8.1,5.2,zz,3.5,4.6,.09,blackGlass,{cast:false});const crack=box(store,side*8.1+.5,5.1,zz+.08,1.4,.07,.06,mat('glassCrack',0x83908a),{cast:false});crack.rotation.z=.8}
for(const x of [-7,-2,3,8])box(store,x,10.3,0,.08,.06,18,mat('tube',0xb8c2a6));
const shelfMat=mat('shelf',0x424945,.52,.57),canMat=[mat('can1',0x6a4b37,.35,.2),mat('can2',0x75694f,.42,.2),mat('can3',0x314b48,.38,.2)];
for(const x of [-7,-2,3,8]){box(store,x,1.8,-.3,.18,3.5,13,shelfMat);for(const y of [.45,1.4,2.35,3.25])box(store,x,y,-.3,2.8,.09,13,shelfMat);for(let row=0;row<4;row++)for(let k=0;k<9;k++){const can=cylinder(store,x-1.05+(k%3)*.35,.62+row*.91,-5.8+Math.floor(k/3)*1.7,.14,.14,.36,canMat[(k+row)%3],8);can.rotation.x=Math.PI/2}}
for(let i=0;i<3;i++){box(store,-8+i*2,.72,7,1.5,1.1,3,mat('checkout',0x605849));box(store,-8+i*2,1.29,7,.18,.05,2.8,metal)}
box(store,0,3.2,-7,9,.15,.25,rust);box(store,-4.8,2,-7,.15,4,.25,rust);box(store,4.8,2,-7,.15,4,.25,rust);box(store,0,4.1,-7,9,.15,.25,rust);
box(store,0,2.05,-8.3,9,.1,2,mat('officeDark',0x252b27));box(store,0,3.7,-8.3,9,3.3,.12,blackGlass,{cast:false});
for(const x of [-9.2,9.2]){box(store,x,1.65,-8,2.7,3,2.2,mat('freezer',0x56605b,.37,.24));box(store,x,1.7,-6.87,2.1,2.6,.08,darkGlass,{cast:false});for(let y=.65;y<2.6;y+=.25)box(store,x,y,-6.8,1.8,.025,.04,mat('frost',0x99a59e),{cast:false})}
for(let i=0;i<7;i++){const aw=box(store,-11+i*3.6,7.8,12,3.5,.18,4.3,mat('awning',i%2?0x45534d:0x7b624a));aw.rotation.x=-.13;if(i===4)aw.rotation.z=.17}
// Marina, the northern evacuation route and a battered speedboat
const dock=new THREE.Group();dock.position.set(28,0,-49);scene.add(dock);
for(let i=0;i<8;i++)box(dock,0,.16,i*2.2,7,.32,2.05,wood);
for(const x of [-3.25,3.25])for(let z=-1;z<18;z+=4)cylinder(dock,x,-.35,z,.14,.18,1.1,wood,8);
for(const side of [-1,1]){const boatBody=new THREE.Mesh(new THREE.CylinderGeometry(0,.9,5.8,5),mat('boat',0x8f6c4b));boatBody.rotation.x=Math.PI/2;boatBody.rotation.z=Math.PI/2;boatBody.scale.set(1,1.3,1);boatBody.position.set(side*6,.05,9);dock.add(boatBody);box(dock,side*6,.75,8,.8,1.4,2,mat('boatSeat',0x4a4840))}
box(dock,0,1.5,-4,5,3,4,mat('pierOffice',0x5a594d));box(dock,0,3.1,-4,5,.3,4,rust);box(dock,0,1.1,-1.92,1.2,2,.1,blackGlass,{cast:false});cylinder(dock,0,9,-4,.12,.12,11,metal,8);const beacon=new THREE.PointLight(0xdba66f,2,28);beacon.position.set(0,8,-4);dock.add(beacon);sphere(dock,0,8,-4,.23,.23,.23,new THREE.MeshBasicMaterial({color:0xffbb73}));
for(const [x,z,c] of [[-42,-4,0x505853],[44,-39,0x584d40],[45,4,0x4d5a56]]){box(scene,x,1.5,z,8,3,3,mat('container'+x,c,.66,.25));for(let i=0;i<9;i++)box(scene,x-3.6+i*.9,1.55,z+1.53,.07,2.8,.06,metal)}
for(let i=0;i<45;i++){let x=(Math.random()-.5)*96,z=(Math.random()-.5)*100;if(Math.abs(x)<7||Math.abs(z+15)<5)continue;const rock=box(scene,x,.12,z,.25+Math.random()*.7,.2+Math.random()*.5,.25+Math.random()*.7,mat('stone'+i,0x55584f));rock.rotation.set(Math.random(),Math.random(),Math.random())}
// Collectibles
const items=[];
function pickup(id,label,x,y,z,color){const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);const glow=new THREE.PointLight(color,.6,4);glow.position.y=.5;g.add(glow);const orb=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.35}));orb.scale.set(1,1,.35);g.add(orb);let obj;if(id==='key'){obj=new THREE.Group();cylinder(obj,0,.32,0,.09,.09,.12,mat('keyMetal',0xd4b274,.25,.8),10).rotation.x=Math.PI/2;cylinder(obj,.27,.32,0,.035,.035,.53,mat('keyMetal2',0xd4b274,.25,.8),8).rotation.z=Math.PI/2}else if(id==='food'){obj=box(g,0,.22,0,.48,.38,.32,mat('ration'+items.length,0x9f633d,.5));box(g,0,.22,.17,.3,.16,.015,mat('label'+items.length,0xd1bd87))}else{obj=cylinder(g,0,.23,0,.13,.13,.44,mat('battery',0xc4a450,.32,.5),12);obj.rotation.x=Math.PI/2}if(id!=='food')g.add(obj);g.userData={id,label};items.push(g);return g}
pickup('food','Emergency rations',-25,.05,-13,0xe3a46a);pickup('food','Emergency rations',-12,.05,-9,0xe3a46a);pickup('battery','Flashlight batteries',-22,.05,-22,0xbed17a);pickup('key','Boat ignition key',-19,.05,-21,0xffc978);
// Player and threat
const player={pos:new THREE.Vector3(0,0,17),yaw:0,pitch:0,velocity:new THREE.Vector3(),speed:0,crouch:false,run:false,health:5,hidden:false};camera.position.set(player.pos.x,1.72,player.pos.z);
const dino=new THREE.Group();scene.add(dino);dino.position.set(34,0,-30);
sphere(dino,0,1.45,0,.85,.87,1.5,dinoSkin);sphere(dino,0,1.08,.5,.7,.5,.98,dinoUnder);sphere(dino,0,2.12,-.87,.43,.85,.42,dinoSkin).rotation.x=-.33;const head=sphere(dino,0,2.79,-1.12,.58,.38,.72,dinoSkin);head.rotation.x=-.12;sphere(dino,0,2.58,-1.62,.49,.2,.55,dinoUnder);
for(const side of [-1,1]){sphere(dino,side*.48,2.86,-1.35,.09,.09,.09,dinoEye);sphere(dino,side*.73,1.88,-.7,.2,.48,.22,dinoSkin).rotation.x=-.8;const leg=sphere(dino,side*.46,.65,.35,.31,.68,.36,dinoSkin);leg.userData.side=side;box(dino,side*.46,.15,-.02,.2,.13,.42,mat('claw',0x262a25))}
const tail=sphere(dino,0,1.5,1.62,.39,.4,1.3,dinoSkin);tail.rotation.x=.12;
for(let i=0;i<6;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.16,.42,5),mat('spike'+i,0x39453c));spike.position.set(0,2.17,1.5+i*.34);spike.rotation.x=-Math.PI/2;dino.add(spike)}
const state={started:false,ended:false,time:0,night:0,food:0,battery:false,key:false,flash:false,toastTimer:0,threat:0,damageCooldown:0,nearItem:null,inStore:false};

const keys={};let pointerLocked=false;
function addToast(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('visible');clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.classList.remove('visible'),1800)}
function updateTasks(){document.querySelector('#foodCount').textContent=state.food+' / 2';document.querySelector('#taskFood').classList.toggle('done',state.food>=2);document.querySelector('#taskBattery').classList.toggle('done',state.battery);document.querySelector('#taskKey').classList.toggle('done',state.key);if(state.key&&state.food>=2&&state.battery)document.querySelector('#objectiveText').textContent='Reach the marina and escape'}
renderer.domElement.addEventListener('click',()=>{if(state.started&&!state.ended)renderer.domElement.requestPointerLock()});
document.addEventListener('pointerlockchange',()=>pointerLocked=!!document.pointerLockElement);
document.addEventListener('mousemove',e=>{if(!pointerLocked)return;player.yaw-=e.movementX*.0022;player.pitch-=e.movementY*.0020;player.pitch=Math.max(-1.25,Math.min(1.18,player.pitch))});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyF')toggleFlash();if(e.code==='KeyC')player.crouch=!player.crouch;if(e.code==='KeyE')interact()});document.addEventListener('keyup',e=>keys[e.code]=false);
function toggleFlash(){if(!state.battery){addToast('YOU NEED BATTERIES');return}state.flash=!state.flash;flashlight.intensity=state.flash?34:0}
function interact(){if(!state.nearItem)return;const it=state.nearItem,g=it.userData;if(g.id==='food')state.food++;if(g.id==='battery')state.battery=true;if(g.id==='key')state.key=true;addToast(g.label.toUpperCase()+' ACQUIRED');it.visible=false;updateTasks();state.nearItem=null}
// Mobile controls
const isTouch=matchMedia('(pointer: coarse)').matches;if(isTouch){document.querySelector('#mobileControls').classList.remove('hidden');let tx=0,tz=0;const stick=document.querySelector('#stick'),dot=stick.querySelector('i');stick.addEventListener('pointermove',e=>{const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy)||1,n=Math.min(1,65/len);tx=dx/65*n;tz=dy/65*n;dot.style.transform=`translate(${tx*28}px,${tz*28}px)`});stick.addEventListener('pointerup',()=>{tx=tz=0;dot.style.transform=''});document.querySelector('#interactTouch').addEventListener('click',interact);document.querySelector('#runTouch').addEventListener('pointerdown',()=>player.run=true);document.querySelector('#runTouch').addEventListener('pointerup',()=>player.run=false);window.touchMove={getX:()=>tx,getZ:()=>tz}}else{document.querySelector('#mobileControls').classList.add('hidden')}

function inStoreBounds(p){return p.x>-30&&p.x<-8&&p.z>-26&&p.z<-4}
let last=performance.now();function render(dt,t){flashlight.position.set(0,0,0);flashlight.target.position.set(0,0,-1)}
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.033,(now-last)/1000);last=now;if(state.started&&!state.ended)update(dt,now/1000);render(dt,now/1000)}requestAnimationFrame(animate);

document.querySelector('#startButton').addEventListener('click',()=>{state.started=true;document.querySelector('#intro').classList.add('hidden');document.querySelector('#hud').classList.remove('hidden');if(!isTouch)renderer.domElement.requestPointerLock();addToast('FIND THE SUPPLY KEY')});
document.querySelector('#restartButton').addEventListener('click',()=>location.reload());

function update(dt,t){state.time+=dt;const progress=Math.min(state.time/95,1);state.night=progress;scene.background.setHSL(.54,.08,.42-.22*progress);scene.fog.color.copy(scene.background);scene.fog.density=.0105+.006*progress;hemi.intensity=1.05-.55*progress;sun.intensity=2.1-.95*progress;document.querySelector('#timeText').textContent=progress>.72?'NIGHTFALL':progress>.38?'DUSK':'DAYLIGHT';
// Movement
let mx=0,mz=0;if(keys.KeyW)mz-=1;if(keys.KeyS)mz+=1;if(keys.KeyA)mx-=1;if(keys.KeyD)mx+=1;if(window.touchMove){mx+=window.touchMove.getX();mz+=window.touchMove.getZ()}const ml=Math.hypot(mx,mz);if(ml>.1){mx/=Math.max(1,ml);mz/=Math.max(1,ml);const speed=(keys.ShiftLeft||keys.ShiftRight||player.run)?(player.crouch?2.1:6.2):(player.crouch?1.7:3.6);const forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));const right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));player.velocity.addScaledVector(forward,mz*speed*dt);player.velocity.addScaledVector(right,mx*speed*dt)}player.velocity.multiplyScalar(Math.pow(.001,dt));const nx=player.pos.x+player.velocity.x*dt,nz=player.pos.z+player.velocity.z*dt;if(nx>-69&&nx<69)player.pos.x=nx;if(nz>-68&&nz<68)player.pos.z=nz;player.pos.y=player.crouch?1.05:0;
state.inStore=inStoreBounds(player.pos);camera.position.set(player.pos.x,player.crouch?1.05:1.72,player.pos.z);camera.rotation.set(player.pitch,player.yaw,0);player.speed=player.velocity.length();
// Dino roaming or pursuit
const dist=dino.position.distanceTo(player.pos);const running=player.speed>4.7;const heard=running&&dist<33&&!state.inStore;const sees=dist<25&&!state.inStore&&state.night>.1||dist<15;if(heard||sees||dist<9)state.threat=2;else state.threat=Math.max(0,state.threat-dt);const chase=state.threat>0;const chaseSpeed=8.2+state.night*2.2;const target=new THREE.Vector3(player.pos.x,dino.position.y,player.pos.z);if(chase){const dir=target.clone().sub(dino.position).setY(0);if(dir.length()>1.5){dir.normalize();dino.position.addScaledVector(dir,chaseSpeed*dt);dino.rotation.y=Math.atan2(dir.x,dir.z)}}else{state.roam+=dt*.16;dino.position.x=34+Math.sin(state.roam*1.7)*17;dino.position.z=-30+Math.cos(state.roam)*24;dino.rotation.y=-state.roam}
// animated legs and tail
dino.children.forEach((c,i)=>{if(c.geometry&&c.geometry.type==='SphereGeometry'&&Math.abs(c.position.x)>.4&&c.position.y<.8)c.position.y=.65+Math.sin(t*(chase?13:3)+i)*.08});dino.rotation.z=Math.sin(t*(chase?7:2))* (chase?.025:.008);
// Noise and threat UI
const noise=Math.min(100,player.speed*14+(player.run?25:0));document.querySelector('#noiseBar').style.width=noise+'%';document.querySelector('#noiseText').textContent=player.crouch?'MUFFLED':running?'LOUD':'QUIET';document.querySelector('#threat').classList.toggle('hidden',state.threat<=0);
// Heading compass
let deg=((player.yaw*180/Math.PI)%360+360)%360;const dirs=['S','SW','W','NW','N','NE','E','SE'];document.querySelector('#direction').textContent=dirs[Math.round(deg/45)%8];
// Nearby collectible
state.nearItem=null;let nearest=2.1;for(const it of items){if(!it.visible)continue;it.rotation.y+=dt*.8;it.position.y+=Math.sin(t*2+it.position.x)*.001;const d=it.position.distanceTo(player.pos);if(d<nearest){nearest=d;state.nearItem=it}}const prompt=document.querySelector('#interaction');prompt.classList.toggle('hidden',!state.nearItem);if(state.nearItem)document.querySelector('#interactionText').textContent='PICK UP '+state.nearItem.userData.label.toUpperCase();
// Attack damage and reset
if(dist<2.2){state.damageCooldown-=dt;if(state.damageCooldown<=0){player.health--;state.damageCooldown=1.2;document.querySelector('#damage').style.background='rgba(153,20,9,.38)';setTimeout(()=>document.querySelector('#damage').style.background='rgba(153,20,9,0)',170);if(player.health<=0){addToast('YOU WERE HUNTED');setTimeout(()=>location.reload(),1000)}}}else state.damageCooldown=Math.min(1.2,state.damageCooldown+dt*.2);
// Marina escape
if(player.pos.z<-43&&player.pos.x>20&&player.pos.x<40){if(state.key&&state.food>=2&&state.battery){state.ended=true;document.exitPointerLock?.();document.querySelector('#hud').classList.add('hidden');document.querySelector('#ending').classList.remove('hidden')}else if(state.time%3<.05)addToast('THE BOAT NEEDS SUPPLIES AND A KEY')}
}

