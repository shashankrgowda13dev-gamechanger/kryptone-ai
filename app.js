const $=id=>document.getElementById(id);
// Meshes use Z as the up axis. Each face references zero based vertices.
function mesh(shape,scale){const v=[],f=[];const add=(x,y,z)=>{v.push([x*scale,y*scale,z*scale]);return v.length-1;};
  if(shape==='Box'){for(const p of [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]])add(...p);f.push([0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]);return {v,f};}
  const n=32,m=shape==='Sphere'||shape==='Torus'?20:1;
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){const u=2*Math.PI*i/n,t=j/m;let r,z;if(shape==='Sphere'){r=.5*Math.sin(Math.PI*t);z=.5*Math.cos(Math.PI*t);}else if(shape==='Torus'){r=.35+.15*Math.cos(2*Math.PI*t);z=.15*Math.sin(2*Math.PI*t);}else{r=shape==='Cone'?.5*(1-t):.5;z=t-.5;}add(r*Math.cos(u),r*Math.sin(u),z);}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;f.push([a,b,b+n,a+n]);}
  if(shape==='Cylinder'||shape==='Cone'){f.push(Array.from({length:n},(_,i)=>n-1-i));if(shape==='Cylinder')f.push(Array.from({length:n},(_,i)=>n+i));}return {v,f};
}
let angle=.3,dragging=false,lastX=0;const canvas=$('canvas'),ctx=canvas.getContext('2d');
canvas.onpointerdown=e=>{dragging=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId);};canvas.onpointermove=e=>{if(dragging){angle+=(e.clientX-lastX)*.012;lastX=e.clientX;}};canvas.onpointerup=canvas.onpointercancel=()=>dragging=false;
function currentMesh(){return mesh($('shape').value,Number($('size').value));}
function draw(){if(!$('studio').hidden){const {v,f}=currentMesh();const a=angle,c=Math.cos(a),s=Math.sin(a),tilt=.55,ct=Math.cos(tilt),st=Math.sin(tilt);const pts=v.map(([x,y,z])=>{const xx=x*c-y*s,yy=x*s+y*c;return [xx,yy*ct-z*st,yy*st+z*ct];});ctx.clearRect(0,0,canvas.width,canvas.height);const k=145/Number($('size').value),project=p=>[canvas.width/2+p[0]*k,canvas.height/2-p[1]*k];const faces=f.map(face=>({face,z:face.reduce((n,i)=>n+pts[i][2],0)/face.length})).sort((x,y)=>x.z-y.z);for(const {face,z} of faces){ctx.beginPath();face.forEach((i,j)=>{const [x,y]=project(pts[i]);j?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.closePath();const shade=Math.max(95,Math.min(230,165+z*45));ctx.fillStyle=`rgb(${shade},${shade+3},${shade+8})`;ctx.fill();ctx.strokeStyle='#69717c';ctx.lineWidth=.7;ctx.stroke();}}requestAnimationFrame(draw);}
function download(name,text,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('obj').onclick=()=>{const {v,f}=currentMesh();download($('shape').value.toLowerCase()+'.obj',v.map(p=>'v '+p.join(' ')).concat(f.map(p=>'f '+p.map(i=>i+1).join(' '))).join('\n'),'text/plain');};
$('blend').onclick=()=>{const shape=$('shape').value,size=Number($('size').value);const op={Box:'primitive_cube_add(size='+size+')',Sphere:'primitive_uv_sphere_add(radius='+size/2+')',Cylinder:'primitive_cylinder_add(radius='+size/2+', depth='+size+')',Cone:'primitive_cone_add(radius1='+size/2+', depth='+size+')',Torus:'primitive_torus_add(major_radius='+size*.35+', minor_radius='+size*.15+')'}[shape];download('kryptone_'+shape.toLowerCase()+'.py','import bpy\nbpy.ops.mesh.'+op+'\n','text/plain');};
requestAnimationFrame(draw);
