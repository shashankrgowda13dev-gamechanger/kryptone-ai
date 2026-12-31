import * as THREE from 'three';
import { gsap } from 'gsap';

// A sculpted porcelain portrait, shared by the workspace and the offline pet.
function mountPortrait(host,isPet=false){
  if(host.querySelector('.character-canvas'))return;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const canvas=renderer.domElement;canvas.className='character-canvas';canvas.setAttribute('aria-hidden','true');
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,40);
  camera.position.set(0,isPet?.23:.02,isPet?3.65:5.05);camera.lookAt(0,isPet?.23:0,0);
  scene.add(new THREE.HemisphereLight(0xfffbf4,0x9baec8,2.1));
  const light=(color,intensity,x,y,z)=>{const l=new THREE.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);return l;};
  const keyLight=light(0xfff4e7,3.1,-3,4,5),rimLight=light(0xd5e6ff,2.7,3,2,-3),warmLight=light(0xffffff,.9,1,-2,4);
  const rig=new THREE.Group(),head=new THREE.Group();scene.add(rig);rig.add(head);head.position.y=.24;
  const skin=new THREE.MeshPhysicalMaterial({color:0xeadbd2,roughness:.48,metalness:.04,clearcoat:.25,clearcoatRoughness:.4});
  const hair=new THREE.MeshPhysicalMaterial({color:0xbac5d0,roughness:.32,metalness:.28,clearcoat:.45,iridescence:.28,iridescenceIOR:1.35,side:THREE.DoubleSide});
  const enamel=new THREE.MeshPhysicalMaterial({color:0x68c9c1,roughness:.26,metalness:.3,clearcoat:.7});
  function applyPalette(){
    const css=getComputedStyle(document.documentElement),color=(key,fallback)=>css.getPropertyValue(key).trim()||fallback;
    keyLight.color.set(color('--art-key','#fff4e7')).lerp(new THREE.Color(0xfff4e7),.58);
    rimLight.color.set(color('--art-rim','#d5e6ff'));
    warmLight.color.set(color('--art-warm','#ffffff'));
    enamel.color.set(color('--glow','#68c9c1'));
  }
  applyPalette();window.addEventListener('kryptone:palette',applyPalette);
  const lip=new THREE.MeshStandardMaterial({color:0xb77e79,roughness:.55});
  const brow=new THREE.MeshStandardMaterial({color:0x7d7777,roughness:.7});
  const sphere=new THREE.SphereGeometry(1,32,24);
  function oval(parent,material,x,y,z,a,b,c){const o=new THREE.Mesh(sphere,material);o.position.set(x,y,z);o.scale.set(a,b,c);parent.add(o);return o;}
  function curve(parent,points,r,material){const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(path,32,r,8,false),material);parent.add(mesh);return mesh;}
  const G=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2));
  const jaw=y=>1-.23*Math.max(0,Math.min(1,(-y-.18)/.58));
  function relief(x,y){
    let d=.12*G(x,y,0,.06,.085,.27)+.13*G(x,y,0,-.11,.12,.10)+.045*G(x,y,0,-.53,.23,.14);
    for(const s of [-1,1])d+=.045*G(x,y,s*.29,-.12,.18,.15)-.055*G(x,y,s*.23,.11,.17,.11)+.035*G(x,y,s*.22,.29,.19,.09);
    return d+.025*G(x,y,0,-.31,.22,.1);
  }
  const faceGeo=new THREE.SphereGeometry(1,128,96),pos=faceGeo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const ux=pos.getX(i),uy=pos.getY(i),uz=pos.getZ(i),y=uy*.79,x=ux*.59*jaw(y);
    const blend=Math.min(1,Math.max(0,uz/.3));
    pos.setXYZ(i,x,y,uz*.56+relief(x,y)*blend*blend*(3-2*blend));
  }
  faceGeo.computeVertexNormals();head.add(new THREE.Mesh(faceGeo,skin));
  function front(x,y){const v=Math.max(0,1-(x/(.59*jaw(y)))**2-(y/.79)**2);return .56*Math.sqrt(v)+relief(x,y);}
  for(const s of [-1,1]){
    oval(head,skin,s*.57,-.04,-.01,.105,.20,.095);
    oval(head,lip,s*.625,-.045,.043,.028,.10,.035);
  }
  const eyeWhite=new THREE.MeshPhysicalMaterial({color:0xf7eee5,roughness:.22,clearcoat:.85});
  const irisMat=new THREE.MeshPhysicalMaterial({color:0x526c72,roughness:.22,metalness:.12,clearcoat:1});
  const pupilMat=new THREE.MeshStandardMaterial({color:0x202a30,roughness:.2});
  const eyes=[],irises=[];
  for(const s of [-1,1]){
    const x=s*.235,y=.115,z=front(x,y)+.012,eye=new THREE.Group();eye.position.set(x,y,z);head.add(eye);eyes.push(eye);
    oval(eye,eyeWhite,0,0,0,.135,.063,.065);
    const iris=new THREE.Group();eye.add(iris);irises.push(iris);
    oval(iris,irisMat,0,0,.061,.043,.043,.012);oval(iris,pupilMat,0,0,.071,.020,.023,.009);
    oval(iris,eyeWhite,-.013,.018,.078,.009,.009,.005);
    for(const sign of [-1,1]){
      const pts=[];for(let k=0;k<=8;k++){const t=k/8,xx=x+(t-.5)*.28,yy=y+sign*.062*Math.sin(Math.PI*t);pts.push([xx,yy,front(xx,yy)+.028]);}
      curve(head,pts,.016,skin);
    }
    const pts=[];for(let k=0;k<=8;k++){const t=k/8,xx=x+(t-.5)*.30,yy=.29+.035*Math.sin(Math.PI*t);pts.push([xx,yy,front(xx,yy)+.013]);}
    curve(head,pts,.017,brow);
  }
  const mouth=new THREE.Group();head.add(mouth);
  for(const upper of [true,false]){
    const pts=[];for(let k=0;k<=12;k++){const t=k/12,x=(t-.5)*.29,y=-.315+(upper?1:-1)*.032*Math.sin(Math.PI*t);pts.push([x,y,front(x,y)+.015]);}
    curve(mouth,pts,upper?.015:.019,lip);
  }
  // A fitted silver scalp with flowing engraved strands.
  const scalpPos=[],scalpIdx=[],N=64,M=24;
  function scalp(phi,t){const limit=1.48-.49*Math.cos(phi),theta=t*limit;return [.606*Math.sin(theta)*Math.sin(phi),.809*Math.cos(theta),.579*Math.sin(theta)*Math.cos(phi)];}
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
    scalpPos.push(...scalp(i/N*Math.PI*2,j/M));
    if(j<M&&i<N){const a=j*(N+1)+i;scalpIdx.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2);}
  }
  const cap=new THREE.BufferGeometry();cap.setIndex(scalpIdx);cap.setAttribute('position',new THREE.Float32BufferAttribute(scalpPos,3));cap.computeVertexNormals();head.add(new THREE.Mesh(cap,hair));
  const strand=new THREE.MeshStandardMaterial({color:0xaab5c1,roughness:.38,metalness:.25});
  for(let i=0;i<34;i++){const pts=[];for(let k=1;k<=12;k++){const t=k/12,phi=i/34*Math.PI*2+.28*(1-t);pts.push(scalp(phi,t).map(v=>v*1.004));}curve(head,pts,.0045,strand);}
  if(!isPet){
    oval(rig,skin,0,-.57,-.04,.24,.42,.24);
    oval(rig,hair,0,-1.06,-.12,.92,.33,.38);
    const collar=new THREE.Mesh(new THREE.TorusGeometry(.26,.035,12,64),enamel);collar.rotation.x=Math.PI/2;collar.position.set(0,-.77,-.04);rig.add(collar);
  }
  host.append(canvas);host.classList.add('three-ready');
  const resize=()=>{const r=host.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),pose={x:0,y:0,z:0,scale:1},target={x:0,y:0};let idle,blink;
  function state(s){
    idle?.kill();gsap.killTweensOf([pose,head.rotation,mouth.position,...eyes.map(e=>e.scale)]);
    gsap.to(head.rotation,{x:s==='listening'?-.06:0,y:s==='thinking'?.16:0,z:s==='thinking'?-.07:0,duration:.65,ease:'sine.inOut'});
    if(s==='speaking'&&!reduced.matches)idle=gsap.to(mouth.position,{y:-.014,duration:.17,repeat:-1,yoyo:true,ease:'sine.inOut'});
    else gsap.to(mouth.position,{y:0,duration:.2});
  }
  const stage=host.closest('.stage');
  if(stage)new MutationObserver(()=>state(stage.dataset.state||'ready')).observe(stage,{attributes:true,attributeFilter:['data-state']});
  if(isPet)new MutationObserver(()=>state(document.body.dataset.state||'ready')).observe(document.body,{attributes:true,attributeFilter:['data-state']});
  const doBlink=()=>{if(reduced.matches)return;blink=gsap.timeline({onComplete:()=>gsap.delayedCall(4+Math.random()*4,doBlink)});blink.to(eyes.map(e=>e.scale),{y:.06,duration:.09}).to(eyes.map(e=>e.scale),{y:1,duration:.12});};
  gsap.delayedCall(4,doBlink);reduced.addEventListener('change',()=>state(stage?.dataset.state||document.body.dataset.state||'ready'));
  const area=stage||host;
  area.addEventListener('pointermove',e=>{if(reduced.matches)return;const r=area.getBoundingClientRect();target.x=((e.clientY-r.top)/r.height-.5)*.13;target.y=((e.clientX-r.left)/r.width-.5)*.23;});
  area.addEventListener('pointerleave',()=>{target.x=target.y=0;});state(stage?.dataset.state||document.body.dataset.state||'ready');
  renderer.setAnimationLoop(()=>{if(document.hidden||!host.getClientRects().length)return;rig.rotation.x+=(target.x-rig.rotation.x)*.08;rig.rotation.y+=(target.y-rig.rotation.y)*.08;renderer.render(scene,camera);});
  window.addEventListener('pagehide',()=>{window.removeEventListener('kryptone:palette',applyPalette);renderer.setAnimationLoop(null);observer.disconnect();idle?.kill();blink?.kill();renderer.dispose();},{once:true});
}
function init(){document.querySelectorAll('.stage .orb-area,.stage .visual,.portrait-hero').forEach(el=>mountPortrait(el));const pet=document.querySelector('#mini #open');if(pet)mountPortrait(pet,true);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
