import * as THREE from 'three';
import { gsap } from 'gsap';

// Shared by the workspace and the offline desktop pet. SVG remains the fallback.
function mountCharacter(host, isPet=false) {
  if (host.querySelector('.character-canvas')) return;
  let renderer;
  try {
    renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  } catch { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  const canvas=renderer.domElement;canvas.className='character-canvas';canvas.setAttribute('aria-hidden','true');
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,30);
  camera.position.set(0,0,4.7);
  scene.add(new THREE.HemisphereLight(0xffffff,0x7e8ea8,1.65));
  const key=new THREE.DirectionalLight(0xffffff,2.8);key.position.set(-3,5,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0xaacaff,2.4);rim.position.set(4,1,-3);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xffffff,.8);fill.position.set(1,-3,4);scene.add(fill);
  const rig=new THREE.Group(),shell=new THREE.Group();scene.add(rig);rig.add(shell);
  const pearl=new THREE.MeshPhysicalMaterial({color:0xf0f3fa,metalness:.25,roughness:.25,clearcoat:1,clearcoatRoughness:.18});
  const coreMat=new THREE.MeshPhysicalMaterial({color:0xe1e7f1,metalness:.18,roughness:.3,clearcoat:.8});
  const core=new THREE.Mesh(new THREE.SphereGeometry(.69,48,32),coreMat);rig.add(core);
  for(let p=0;p<5;p++){
    const positions=[],indices=[],n=28,m=16;
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const v=j/n,u=i/m,theta=.56+v*2.22;
      const width=(2*Math.PI/5-.075)*(.77+.23*Math.sin(Math.PI*v));
      const phi=p*2*Math.PI/5+(u-.5)*width+.66*v;
      const r=.94+.035*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
      positions.push(r*Math.sin(theta)*Math.cos(phi),r*Math.sin(theta)*Math.sin(phi),r*Math.cos(theta));
      if(j<n&&i<m){const a=j*(m+1)+i;indices.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1);}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
    const mat=pearl.clone();mat.side=THREE.DoubleSide;shell.add(new THREE.Mesh(geo,mat));
  }
  const eyeMat=new THREE.MeshStandardMaterial({color:0x344054,roughness:.32,metalness:.2});
  const eyes=new THREE.Group();rig.add(eyes);
  for(const x of [-.22,.22]){
    const eye=new THREE.Mesh(new THREE.SphereGeometry(1,24,20),eyeMat);
    eye.scale.set(.063,.145,.045);eye.position.set(x,.035,.655);eyes.add(eye);
  }
  host.append(canvas);host.classList.add('three-ready');
  const resize=()=>{const rect=host.getBoundingClientRect();const w=Math.max(1,rect.width),h=Math.max(1,rect.height);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)'), target={x:0,y:0}, pose={x:0,y:0,z:0,scale:1};
  let idle=null;
  const state=s=>{
    if(idle)idle.kill();gsap.killTweensOf([pose,shell.rotation,eyes.scale]);
    const active=!motion.matches;
    gsap.to(pose,{scale:s==='speaking'?1.04:1,duration:.3,overwrite:true});
    gsap.to(shell.rotation,{z:s==='thinking'&&active?.25:0,duration:.6,ease:'sine.inOut'});
    gsap.to(eyes.scale,{y:s==='listening'?1.12:1,duration:.3});
    if(active)idle=gsap.to(pose,{scale:s==='speaking'?1.075:s==='listening'?1.035:1.015,duration:s==='speaking'?.38:1.9,repeat:-1,yoyo:true,ease:'sine.inOut',delay:.3});
  };
  const stage=host.closest('.stage');
  if(stage){new MutationObserver(()=>state(stage.dataset.state||'ready')).observe(stage,{attributes:true,attributeFilter:['data-state']});}
  if(isPet)new MutationObserver(()=>state(document.body.dataset.state||'ready')).observe(document.body,{attributes:true,attributeFilter:['data-state']});
  motion.addEventListener('change',()=>state(stage?.dataset.state||document.body.dataset.state||'ready'));
  const area=isPet?host:stage||host;
  area.addEventListener('pointermove',e=>{if(motion.matches)return;const r=area.getBoundingClientRect();target.x=((e.clientY-r.top)/r.height-.5)*.25;target.y=((e.clientX-r.left)/r.width-.5)*.35;});
  area.addEventListener('pointerleave',()=>{target.x=target.y=0;});
  state(stage?.dataset.state||document.body.dataset.state||'ready');
  renderer.setAnimationLoop(()=>{
    if(document.hidden||!host.getClientRects().length)return;
    rig.rotation.x+=(target.x-rig.rotation.x)*.08;rig.rotation.y+=(target.y-rig.rotation.y)*.08;
    rig.scale.setScalar(pose.scale);renderer.render(scene,camera);
  });
  window.addEventListener('pagehide',()=>{renderer.setAnimationLoop(null);observer.disconnect();renderer.dispose();},{once:true});
}
function initCharacters(){
  document.querySelectorAll('.stage .orb-area,.stage .visual').forEach(el=>mountCharacter(el));
  const pet=document.querySelector('#mini #open');if(pet)mountCharacter(pet,true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initCharacters);else initCharacters();
