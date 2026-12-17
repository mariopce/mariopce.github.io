// Orthographic toy built from layered, shaded rounded forms.
function drawRobot(c,w,h,t,angle){
 const {sin,cos,PI}=Math;
 const scale=Math.min(w/570,h/535);
 const turn=angle-.23+.18*sin(t*1.1), yaw=sin(turn), face=cos(turn);
 const mint=['#caffaa','#5bf78c','#22d675','#079454','#01472e'];
 const dark=['#566967','#263a36','#112621','#06130f','#020a07'];
 function paint(stops,g){
   stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
   return g;
 }
 function grad(x,y,a,b,...colors){return paint(colors,c.createLinearGradient(x,y,a,b))}
 function oval(x,y,a,b,color){
   c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fillStyle=color;c.fill();
 }
 function box(x,y,a,b,r,color){
   c.beginPath();c.roundRect(x-a/2,y-b/2,a,b,r);c.fillStyle=color;c.fill();
 }
 function group(x,y,rotation,fn){
   c.save();c.translate(x,y);c.rotate(rotation);fn();c.restore();
 }
 function shell(x,y,a,b,r,palette=mint){
   const shine=paint(palette,c.createRadialGradient(x-a*.28,y-b*.38,0,x-a*.18,y-b*.32,Math.max(a*.8,b*.98)));
   box(x,y,a,b,r,shine);
   c.save();c.clip();
   box(x,y,a,b,r,grad(x,y-b*.5,x,y+b*.5,'#ffffff8a','#ffffff00','#ffffff00','#001d100a','#00281b86'));
   box(x,y,a,b,r,grad(x-a*.5,y,x+a*.5,y,'#ffffff52','#ffffff00','#ffffff00','#00291d00','#00291d56'));
   c.strokeStyle='#cfffe057';c.lineWidth=3;c.stroke();
   c.restore();
 }
 function ball(x,y,r){
   oval(x,y,r,r,paint(mint,c.createRadialGradient(x-r*.42,y-r*.56,0,x,y,r*1.16)));
 }
 function limb(side){
   const wave=side===1 ? 1.94+.28*cos(t*3) : .33+.08*sin(t*2);
   group(side*88*face+12*yaw,45,-side*wave,()=>{
     shell(0,0,42,45,21,dark);
     shell(0,48,53,92,26);
     box(0,89,34,13,6,'#153428');
     ball(0,105,24);
     ball(-side*20,101,10);
   });
 }
 c.save();
 c.setTransform(scale,0,0,scale,w/2,h*.505);
 c.translate(0,7*sin(t*1.8));
 c.rotate(-.08+.035*sin(t*1.2));
 // Far shoulder and feet pass behind the torso during rotation.
 const near=yaw<0?1:-1;
 limb(-near);
 for(const side of [-near,near]){
   group(47*side*face+5*yaw,149+side*(8+5*sin(t*1.7)),side*.17+.16,()=>{
     shell(0,-4,40,55,18,dark);
     shell(yaw*11,24,66,79,31);
     box(yaw*11,54,49,10,5,'#07583b');
   });
 }
 shell(0,81,180,146,58);
 box(0,32,144,36,18,'#023a2790');
 if(face>0){
   group(yaw*71,85,0,()=>{
     c.scale(face,1);
     box(0,1,66,36,18,'#a4ffc783');
     box(0,0,66,35,18,'#093829');
     c.strokeStyle='#8effba';c.lineWidth=3;c.lineCap='round';c.lineJoin='round';
     c.beginPath();
     c.moveTo(-10,-5);c.lineTo(-16,0);c.lineTo(-10,5);
     c.moveTo(3,-8);c.lineTo(-3,8);
     c.moveTo(10,-5);c.lineTo(16,0);c.lineTo(10,5);c.stroke();
   });
 }
 if(Math.abs(yaw)>.63)limb(near);
 group(-4,-69,-.04+.045*sin(t*1.6),()=>{
   group(0,-89,.2*face+.08*sin(t*2),()=>{
     box(0,-24,11,62,5,grad(-6,0,6,0,'#1c4132','#587866','#0a271d'));
     ball(0,-59,18);
   });
   function ear(side){
     group(side*139*face,5,0,()=>{
       shell(0,0,48+28*Math.abs(yaw),99,24,dark);
       shell(side*8,0,42+24*Math.abs(yaw),87,21);
       if(side===near)box(side*19,0,6+10*Math.abs(yaw),38,8,'#025934');
     });
   }
   ear(-near);
   if(Math.abs(yaw)<=.4)ear(near);
   shell(0,0,292-54*yaw*yaw,205,83);
   if(face>0){
     group(78*yaw,7,0,()=>{
       c.scale(Math.pow(face,.84),1);
       box(0,2,248,147,65,'#aeffbf91');
       box(0,-1,248,146,66,'#006339');
       box(0,0,240,138,63,grad(-48,-65,30,72,'#3b5453','#142622','#061410','#081611','#223731'));
       c.save();c.clip();
       oval(-32,-82,163,72,grad(0,-70,0,-12,'#ffffff44','#ffffff01'));
       const blink=Math.max(.075,Math.min(1,Math.abs((t+1.6)%4.4-2.2)*10));
       c.shadowColor='#50ffab';c.shadowBlur=14*scale;
       for(const side of [-1,1]){
         box(side*51+4*sin(t),-1,22,44*blink,11,'#94ffd0');
       }
       c.restore();
     });
   }
   if(Math.abs(yaw)>.4)ear(near);
 });
 if(Math.abs(yaw)<=.63)limb(near);
 c.restore();
}
