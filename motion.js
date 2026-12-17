const $ = id => document.getElementById(id);
function menu(open){
  $('menu').classList.toggle('open',open);
  $('toggle').setAttribute('aria-expanded',open);
  $('toggle').textContent=open?'×':'☰';
}
$('toggle').onclick=()=>menu(!$('menu').classList.contains('open'));
$('menu').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches, visible=true, time=0, angle=0, mode=0, drag=null;
const {sin,cos,PI}=Math;

// Project each thin elliptical fin from its local axes into the canvas.
function draw(){
 const w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);

 if(mode===0){drawRobot(ctx,w,h,time,angle);return}
 const phase=time*.59+angle;
 const tilt=.79+.17*sin(phase), roll=-.72+.12*sin(phase*.73);
 function project(x,y,z){
   const b=y*cos(tilt)-z*sin(tilt);
   return [x*cos(roll)-b*sin(roll),x*sin(roll)+b*cos(roll),y*sin(tilt)+z*cos(tilt)];
 }
 const fins=[];
 for(let i=0;i<116;i++){
   const t=i*PI/58, u=t+phase*.14;
   const twist=t*(mode===0?1.5:mode===1?2:3)+phase;
   const radius=mode===2?.94+.24*cos(3*u+phase):1;
   const z=mode===1?.4*sin(2*u+phase):.18*sin(2*u+phase+.7);
   const center=project(radius*cos(u),radius*sin(u),z);
   const a=mode===1?.62:.79, b=mode===2?.34:.46;
   function axis(v,r){
     return project(cos(u)*cos(v)*r,sin(u)*cos(v)*r,sin(v)*r);
   }
   fins.push({center,x:axis(twist,a),y:axis(twist+PI/2,b),u});
 }
 // Frame the moving silhouette, including the projected radii.
 function extent(axis){
   const edges=fins.map(({center,x,y})=>{
     const radius=Math.hypot(x[axis],y[axis]);
     return [center[axis]-radius,center[axis]+radius];
   });
   return [Math.min(...edges.map(e=>e[0])),Math.max(...edges.map(e=>e[1]))];
 }
 const [l,r]=extent(0),[top,bottom]=extent(1);
 const scale=Math.min(.91*w/(r-l),.88*h/(bottom-top),w/3.45);
 ctx.setTransform(scale,0,0,scale,(w-scale*(l+r))/2,(h-scale*(top+bottom))/2);
 // A dark flexible core remains visible between the edge-on fins.
 ctx.beginPath();
 fins.forEach(({center:[x,y]})=>ctx.lineTo(x,y));
 ctx.closePath();
 ctx.lineJoin='round';
 ctx.strokeStyle='#063526';
 ctx.lineWidth=mode===2?.52:.79;
 ctx.stroke();
 fins.sort((a,b)=>a.center[2]-b.center[2]);
 for(const {center:[cx,cy,cz],x,y,u} of fins){
   ctx.save();
   ctx.transform(x[0],x[1],y[0],y[1],cx,cy);
   const light=.5+.5*cos(u+1.6);
   const shade=ctx.createRadialGradient(0,0,.03,0,0,1);
   shade.addColorStop(0,'#021e18');
   shade.addColorStop(.64,'#045736');
   shade.addColorStop(.89,'rgb(10,'+(138+light*58)+',92)');
   shade.addColorStop(1,'#3ddc84');
   ctx.beginPath();ctx.arc(0,0,1,0,PI*2);
   ctx.fillStyle=shade;ctx.fill();
   ctx.lineWidth=.016;ctx.strokeStyle='#8bf9ac';ctx.stroke();
   ctx.restore();
 }
 ctx.resetTransform();
}
new ResizeObserver(()=>{
 const d=Math.min(devicePixelRatio,2);
 canvas.width=Math.round(canvas.clientWidth*d);
 canvas.height=Math.round(canvas.clientHeight*d);
 draw();
}).observe(canvas);
let last=0,frame;
function animate(now){
 if(now-last>30){
   time+=Math.min(65,now-last)/1000;
   last=now;draw();
 }
 frame=requestAnimationFrame(animate);
}
function refresh(){
 cancelAnimationFrame(frame);
 $('pause').classList.toggle('play',paused);
 $('pause').setAttribute('aria-label',paused?'Play animation':'Pause animation');
 if(!paused && visible && drag===null)frame=requestAnimationFrame(animate);
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
reduced.onchange=()=>{paused=reduced.matches;refresh()};
$('pause').onclick=()=>{paused=!paused;refresh()};
function change(dir){
 mode=(mode+dir+3)%3;
 $('caption').textContent='Fig. 0'+(mode+1)+' — '+['Bot','Wave','Bloom'][mode];
 canvas.setAttribute('aria-label',['Floating green robot','Green wave sculpture','Green bloom sculpture'][mode]+'. Drag horizontally to turn it.');
 if(!reduced.matches)canvas.animate([{opacity:.3,scale:.92},{opacity:1,scale:1}],{duration:380,easing:'ease-out'});
 draw();
}
$('prev').onclick=()=>change(-1);
$('next').onclick=()=>change(1);
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX;refresh()};
canvas.onpointermove=e=>{
 if(drag===null)return;
 angle+=(e.clientX-drag)*.012;drag=e.clientX;draw();
};
canvas.onlostpointercapture=()=>{drag=null;refresh()};
refresh();
