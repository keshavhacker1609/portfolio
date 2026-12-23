/*
 * The opening: a wall of pins, like the pin-art toy, that takes any shape pushed
 * into it. It spells the name (or whatever a visitor types), follows the cursor,
 * and takes one shape for each of the six projects.
 *
 * Each frame a tiny picture is drawn, one pixel per pin. White means "pushed out".
 * Every pin is a small spring chasing its pixel. Plain WebGL2 draws the result.
 * Without WebGL2, or with reduced motion, the page keeps its plain HTML version.
 */
(function(){
'use strict';
var root=document.documentElement,story=document.getElementById('story'),track=document.getElementById('track'),cv=document.getElementById('wall');
function plain(){root.classList.add('nogl')}
if(!story||!cv||matchMedia('(prefers-reduced-motion: reduce)').matches)return plain();
var gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
if(!gl)return plain();

var VS=`#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec4 aP;  // x, y on the unit circle, 1 at the head, 1 for the cap
uniform sampler2D uH; uniform mat4 uProj; uniform mat3 uR; uniform ivec2 uN; uniform float uD; uniform vec3 uHand; uniform vec2 uLight; uniform float uGain;
out vec3 vC; out vec2 vL; out float vCap,vUp;
const vec3 EMBER=vec3(1.,.36,.17);
float at(ivec2 p){return texelFetch(uH,clamp(p,ivec2(0),uN-1),0).r;}
void main(){
  ivec2 g=ivec2(gl_InstanceID%uN.x,gl_InstanceID/uN.x); float h=at(g);
  vec2 c=vec2(g)-vec2(uN-1)*.5;
  vec3 p=vec3(c+aP.xy*.45,mix(-1.4,h,aP.z));
  // taller neighbours on the lit side throw a shadow
  float sh=0.; for(int i=1;i<4;i++){sh=max(sh,at(g+ivec2(-i,i))-h-float(i)*.75*uGain);}
  sh=clamp(sh*.55/uGain,0.,1.);
  float up=smoothstep(.5,2.5,h/uGain);
  // a slow cool light drifts over navy pins; raised ones are porcelain, lit from below by an ember glow
  vec2 q=(c-uLight)/float(uN.y); float cool=exp(-dot(q,q)*7.);
  vec2 k=c-uHand.xy; float warm=exp(-dot(k,k)/170.)*uHand.z;
  vec2 z=(c-vec2(.42,-.40)*vec2(uN))/float(uN.y); float dusk=exp(-dot(z,z)*4.5);
  vec3 low=mix(vec3(.060,.088,.185),vec3(.165,.225,.43),cool)+EMBER*(warm*.38+dusk*.13);
  vec3 high=mix(vec3(.80,.845,.93),vec3(1.),cool)+EMBER*vec3(.0,-.12,-.35)*warm;
  vec3 col=mix(low,high,up);
  vec3 n=uR*vec3(aP.xy,0.);
  float a=max(0.,dot(n,normalize(vec3(-.6,.7,.4)))), b=max(0.,dot(n,normalize(vec3(.55,-.8,.2))));
  vec3 side=(col*(.16+.42*a)+EMBER*b*up*.95)*mix(.12,1.,aP.z);
  vC=mix(side,col*(1.-.66*sh),aP.w);
  vec2 e=abs(c)/(vec2(uN)*.5); vC=mix(vC,vec3(.047,.078,.169),smoothstep(.72,1.,max(e.x,e.y)));
  vL=aP.xy; vCap=aP.w; vUp=up;
  gl_Position=uProj*vec4(uR*p-vec3(0.,0.,uD),1.);
}`;
var FS=`#version 300 es
precision highp float; in vec3 vC; in vec2 vL; in float vCap,vUp; out vec4 o;
void main(){ vec3 c=vC; if(vCap>.5){float r=length(vL); c*=1.-.28*smoothstep(.55,1.,r); c+=vC*.18*max(0.,dot(vL,vec2(-.7,.7)))*r; c=mix(c,vec3(1.,.52,.34),vUp*.55*smoothstep(.45,1.,dot(vL,vec2(.55,-.8))));} o=vec4(c,1.); }`;
var prog=gl.createProgram(),U={};
try{
  [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]].forEach(function(x){var s=gl.createShader(x[0]);gl.shaderSource(s,x[1]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)});
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));
}catch(e){console.warn('Pin wall is off:',e.message);return plain()}
['uH','uProj','uR','uN','uD','uHand','uLight','uGain'].forEach(function(n){U[n]=gl.getUniformLocation(prog,n)});

/* One pin: eight sides and a cap */
var geo=[],S=8;
for(var i=0;i<S;i++){
  var a=(i+.5)/S*Math.PI*2,b=(i+1.5)/S*Math.PI*2,ax=Math.cos(a),ay=Math.sin(a),bx=Math.cos(b),by=Math.sin(b);
  geo.push(ax,ay,0,0,bx,by,0,0,bx,by,1,0,ax,ay,0,0,bx,by,1,0,ax,ay,1,0,0,0,1,1,ax,ay,1,1,bx,by,1,1);
}
var vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geo),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
var tex=gl.createTexture();

/* ---- Shapes. Each is drawn in a box from -1 to 1; grey is half height ---- */
var FULL='#fff',HALF='#8c8c8c',NONE='#000';
function dot(x,cx,cy,r){x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}
function line(x,w,pts){x.lineWidth=w;x.beginPath();pts.forEach(function(p,i){x[i?'lineTo':'moveTo'](p[0],p[1])});x.stroke()}
var shapes=[null,
  function scales(x,t){
    var a=Math.sin(t*1.1)*.2,c=Math.cos(a)*.74,s=Math.sin(a)*.74;
    line(x,.13,[[0,-.72],[0,.8]]);line(x,.15,[[-.42,.86],[.42,.86]]);line(x,.13,[[-c,-.56-s],[c,-.56+s]]);dot(x,0,-.78,.13);
    [[-c,-.56-s],[c,-.56+s]].forEach(function(p){
      x.strokeStyle=HALF;line(x,.05,[[p[0]-.27,p[1]+.66],p,[p[0]+.27,p[1]+.66]]);x.strokeStyle=FULL;
      x.beginPath();x.arc(p[0],p[1]+.64,.33,0,Math.PI);x.fill();
    });
  },
  function face(x,t){
    /* a portrait inside the frame a face detector draws */
    x.fillStyle=HALF;x.beginPath();x.moveTo(-.74,.8);x.quadraticCurveTo(-.7,.44,-.2,.4);x.lineTo(.2,.4);x.quadraticCurveTo(.7,.44,.74,.8);x.fill();
    x.fillStyle=FULL;x.fillRect(-.16,.2,.32,.3);x.beginPath();x.ellipse(0,-.2,.38,.5,0,0,7);x.fill();
    x.strokeStyle=NONE;line(x,.075,[[-.25,-.27],[-.1,-.27]]);line(x,.075,[[.1,-.27],[.25,-.27]]);line(x,.06,[[.02,-.24],[-.05,-.04],[.04,-.04]]);line(x,.07,[[-.12,.11],[.12,.11]]);
    /* it is taken away block by block, and comes back */
    var k=.5-.5*Math.cos(t*.55),n=9;x.fillStyle=NONE;
    for(var i=0;i<n;i++)for(var j=0;j<n;j++){var r=Math.abs(Math.sin(i*12.98+j*78.23)*43758.5)%1;if(r*.75+(1-i/n)*.45<k*.95)x.fillRect(-.82+i*.183,-.84+j*.183,.19,.19)}
    x.strokeStyle=FULL;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(c){line(x,.09,[[c[0]*.92,c[1]*.92-c[1]*.3],[c[0]*.92,c[1]*.92],[c[0]*.92-c[0]*.3,c[1]*.92]])});
  },
  function cap(x,t){
    x.fillStyle=HALF;x.beginPath();x.moveTo(-.5,-.1);x.lineTo(-.5,.42);x.quadraticCurveTo(0,.74,.5,.42);x.lineTo(.5,-.1);x.fill();
    x.fillStyle=FULL;x.beginPath();x.moveTo(0,-.72);x.lineTo(1,-.24);x.lineTo(0,.24);x.lineTo(-1,-.24);x.fill();
    var w=Math.sin(t*1.8)*.12;line(x,.07,[[.8,-.22],[.8,.2],[.8+w,.5]]);dot(x,.8+w,.58,.13);
  },
  function lens(x,t){
    var cx=Math.sin(t*.9)*.3-.06,cy=Math.sin(t*1.3)*.24-.14;
    function slip(c){x.fillStyle=c;x.beginPath();x.moveTo(-.6,-.92);x.lineTo(.6,-.92);x.lineTo(.6,.82);for(var i=1;i<=6;i++)x.lineTo(.6-i*.2,i%2?.94:.82);x.fill();x.fillStyle=NONE;[-.62,-.32,-.02,.28].forEach(function(y,i){x.fillRect(-.4,y,i%2?.5:.8,.1)});x.fillRect(.08,.54,.32,.12)}
    slip('#6e6e6e');
    x.save();x.beginPath();x.arc(cx,cy,.42,0,7);x.fillStyle=NONE;x.fill();x.clip();slip(FULL);x.restore();
    x.strokeStyle=NONE;x.lineWidth=.3;x.beginPath();x.arc(cx,cy,.46,0,7);x.stroke();
    x.strokeStyle=FULL;x.lineWidth=.12;x.beginPath();x.arc(cx,cy,.46,0,7);x.stroke();line(x,.17,[[cx+.35,cy+.35],[cx+.74,cy+.74]]);
  },
  function ghost(x,t){
    /* a sheet with nobody under it, trailing off to one side */
    function sway(y){return .16*Math.sin(t*1.2-y*1.7)*(y+.9)*.6}
    x.translate(0,Math.sin(t*1.5)*.05);x.beginPath();
    for(var i=0;i<=20;i++){var y=-.2+i*.052,w=.4+.24*Math.pow(i/20,1.6);x.lineTo(-w+sway(y),y)}
    for(i=0;i<=30;i++){var u=i/30;x.lineTo(-.64+u*1.28+sway(.84),.84+.09*Math.sin(u*9.4+t*2)-.22*u*(1-u))}
    for(i=20;i>=0;i--){y=-.2+i*.052;w=.4+.24*Math.pow(i/20,1.6);x.lineTo(w+sway(y),y)}
    x.bezierCurveTo(.44+sway(-.6),-1.12,-.44+sway(-.6),-1.12,-.4+sway(-.2),-.2);x.fill();
    x.strokeStyle=HALF;line(x,.05,[[-.2+sway(.2),.2],[-.28+sway(.8),.78]]);line(x,.05,[[.14+sway(.1),.1],[.2+sway(.8),.76]]);
    var l=sway(-.4);x.fillStyle=NONE;x.beginPath();x.ellipse(-.15+l,-.42,.075,.13,.1,0,7);x.fill();x.beginPath();x.ellipse(.15+l,-.42,.075,.13,-.1,0,7);x.fill();x.beginPath();x.ellipse(l,-.1,.07,.1,0,0,7);x.fill();
  },
  function radar(x,t){
    var a=t*1.3;for(var i=0;i<14;i++){var g=Math.round(150*(1-i/14));x.fillStyle='rgb('+g+','+g+','+g+')';x.beginPath();x.moveTo(0,0);x.arc(0,0,.88,a-(i+1)*.075,a-i*.075+.01);x.fill()}
    [.9,.58,.26].forEach(function(r){x.lineWidth=.07;x.beginPath();x.arc(0,0,r,0,7);x.stroke()});
    line(x,.09,[[0,0],[Math.cos(a)*.88,Math.sin(a)*.88]]);
    [[.4,-.52],[-.64,-.3],[-.28,.38],[.66,.3]].forEach(function(p){var d=(a-Math.atan2(p[1],p[0]))%6.283,v=Math.round(255*Math.max(.25,1-d/5));x.fillStyle='rgb('+v+','+v+','+v+')';dot(x,p[0],p[1],.11)});
  }
];

/* ---- Size ---- */
var VW=150,VH=94,NX=0,NY=0,H,V,K,pic,px,quality=1,D=1,halfH=1,asp=1,wide=true,proj=new Float32Array(16),FOV=34*Math.PI/180,cssW=1,cssH=1;
function size(){
  var r=cv.getBoundingClientRect();if(!r.width)return;
  cssW=r.width;cssH=r.height;asp=cssW/cssH;wide=cssW>900||asp>1.6;
  var dpr=Math.min(devicePixelRatio||1,1.6)*quality;cv.width=Math.round(cssW*dpr);cv.height=Math.round(cssH*dpr);
  var vw=Math.round((wide?Math.min(210,cssW/7.2):Math.max(64,cssW/5.4))*Math.max(.72,quality)),vh=Math.round(vw/asp),nx=Math.round(vw*1.3)+4,ny=Math.round(vh*1.36)+4;
  VW=vw;VH=vh;halfH=vh/2;D=halfH/Math.tan(FOV/2);
  var f=1/Math.tan(FOV/2),n=D*.3,fa=D*2.2;proj.set([f/asp,0,0,0,0,f,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]);
  if(nx!==NX||ny!==NY){
    NX=nx;NY=ny;H=new Float32Array(nx*ny);V=new Float32Array(nx*ny);K=new Float32Array(nx*ny);for(var i=0;i<K.length;i++)K[i]=.75+.5*Math.random();
    gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,nx,ny,0,gl.RED,gl.FLOAT,H);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  }
  pic=[0,1].map(function(){var c=document.createElement('canvas');c.width=vw;c.height=vh;return c.getContext('2d',{willReadFrequently:true})});
}

/* ---- What to draw ---- */
var words='Keshav Singla',load=window.KSLoad||{p:1,done:true},zoom=1,pull=load.done?1:0,DZ=1,gain=1,from=1,struck=false,spin=0;
function region(){ /* the part of the wall no caption covers, in pins */
  var u=VW/cssW,top=84,bar=document.getElementById('wallBar'),b=bar?bar.offsetHeight:0,c=caps[0]?caps[0].offsetHeight:0;
  return{top:top*u,name:(cssH-b-c-44)*u,shape:(cssH-b-(wide?24:(caps[1]?caps[1].offsetHeight:0)+36))*u};
}
function drawWords(x){
  var g=region(),m=VW*(wide?.045:.055),w=VW-2*m,h=g.name-g.top,s=words.trim(),L=s.indexOf(' ')>0?[s.slice(0,s.indexOf(' ')),s.slice(s.indexOf(' ')+1)]:[s];
  x.font='900 100px Anybody, Arial, sans-serif';x.textBaseline='alphabetic';
  var lw=L.map(function(l){return x.measureText(l).width/100||1}),lh=L.length>1?.9:.8,tail=/[gjpqy]/.test(L[L.length-1])?.2:0,fs=Math.min(h/(lh*L.length+tail),w/Math.max.apply(null,lw)*1.06);
  L.forEach(function(l,i){
    var sx=Math.min(1.1,w/(lw[i]*fs));x.save();x.translate(m,g.top+(h-fs*(lh*L.length+tail))*.5+fs*(.76+i*lh));x.scale(sx,1);x.font='900 '+fs+'px Anybody, Arial, sans-serif';x.fillText(l,0,0);x.restore();
  });
}
/* The loader: a galaxy of pins winds tighter as the page arrives, until only one point is left */
function galaxy(d){
  var k=1-ease(load.p),R=.1+1.35*k,u=1/(wide?VH*.62:VW*.66),amp=Math.min(1,.25+load.p*2.2);
  for(var y=0,i=0;y<VH;y++)for(var x=0;x<VW;x++,i+=4){
    var a=(x-VW/2)*u,b=(y-VH/2)*u,r=Math.sqrt(a*a+b*b),q=r/R,e=Math.exp(-q*q*q),v=0;
    if(e>.01){var c=.5+.5*Math.cos(2*Math.atan2(b,a)+6.5*Math.log(r+.12)+spin);v=c*c*e*amp*(.45+.55*Math.min(1,r*3))}
    d[i]=255*Math.min(1,v+Math.exp(-r*r*70)*(.35+.65*load.p));
  }
}
function drawMark(x){
  var z=.5,fs=Math.min(VW*z*.86/1.5,VH*z*.9),w,y=VH*.5+fs*.36,l=load.p;
  x.font='900 '+fs+'px Anybody, Arial, sans-serif';x.textAlign='center';x.textBaseline='alphabetic';
  x.fillStyle='#262626';x.fillText('KS',VW/2,y);
  x.save();x.beginPath();x.rect(0,y+fs*.03-fs*.8*l,VW,VH);x.clip();x.fillStyle=FULL;x.fillText('KS',VW/2,y);x.restore();x.textAlign='left';
}
function draw(x,id,t){
  x.setTransform(1,0,0,1,0,0);x.fillStyle=NONE;x.fillRect(0,0,VW,VH);x.fillStyle=x.strokeStyle=FULL;x.lineCap=x.lineJoin='round';
  if(id===7);else if(id===8)drawMark(x);else if(!id)drawWords(x);else{
    var g=region(),h=(capOn?g.shape:g.name)-g.top,r=Math.min(h*.47,VW*(wide?.24:.43));
    x.translate(wide?VW*.68:VW*.5,g.top+h*.5);x.scale(r,r);shapes[id](x,t);
  }
  var d=x.getImageData(0,0,VW,VH).data;
  if(id===7)galaxy(d);
  return d;
}

/* ---- Input ---- */
var caps=[].slice.call(story.querySelectorAll('.cap')),bar=[].slice.call(story.querySelectorAll('#wallBar a'));
var hand={x:0,y:0,on:0,aim:0},ptr=[0,0],rings=[],peek=0,scene=load.done?0:7,prev=scene,sweep=1,capOn=-1,p=0,look=[0,0],R=new Float32Array(9);
function toWall(nx,ny){ /* cursor to pin, through the tilted wall */
  var d=[nx*halfH*asp,ny*halfH,-DZ],n=[R[6],R[7],R[8]],q=(-DZ*n[2])/(d[0]*n[0]+d[1]*n[1]+d[2]*n[2]),v=[d[0]*q,d[1]*q,d[2]*q+DZ];
  return[v[0]*R[0]+v[1]*R[1]+v[2]*R[2],v[0]*R[3]+v[1]*R[4]+v[2]*R[5]];
}
story.addEventListener('pointermove',function(e){ptr=[e.clientX/cssW*2-1,1-e.clientY/cssH*2];hand.aim=e.target===cv?1:0});
story.addEventListener('pointerleave',function(){hand.aim=0});
cv.addEventListener('pointerdown',function(e){ptr=[e.clientX/cssW*2-1,1-e.clientY/cssH*2];var w=toWall(ptr[0],ptr[1]);rings.push({x:w[0],y:w[1],t:0});if(rings.length>4)rings.shift()});
bar.forEach(function(a,i){
  function on(){peek=i+1}function off(){if(peek===i+1)peek=0}
  a.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')on()});a.addEventListener('pointerleave',off);a.addEventListener('focus',function(){if(a.matches(':focus-visible'))on()});a.addEventListener('blur',off);
});
var box=document.getElementById('wallText');
if(box)box.addEventListener('input',function(){words=box.value.trim()||'Keshav Singla';rings.push({x:0,y:0,t:.15});if(rings.length>4)rings.shift()});
function progress(){var r=track.getBoundingClientRect();return Math.max(0,Math.min(1,-r.top/(r.height-innerHeight)))}

/* ---- Every frame ---- */
function ease(v){return v*v*(3-2*v)}
var last=0,t=0,born=0,bornPrev=0,on=true,raf=0,slow=16,seen=0;
function step(dt){
  var A=draw(pic[0],scene,t-born),B=sweep<1?draw(pic[1],prev,t-bornPrev):A,ox=(NX-VW)>>1,oy=(NY-VH)>>1,cx=(NX-1)/2,cy=(NY-1)/2,edge=sweep*1.35;
  var hx=hand.x,hy=hand.y,ho=hand.on,rad=wide?46:26,damp=Math.exp(-9*dt);
  for(var y=0,i=0;y<NY;y++){
    var wy=y-cy,row=NY-1-y-oy,inY=row>=0&&row<VH;
    for(var x=0;x<NX;x++,i++){
      var wx=x-cx,c=x-ox,v=0;
      if(inY&&c>=0&&c<VW){var k=(row*VW+c)*4;v=(edge-c/VW)*4>K[i]*1.2?A[k]:B[k]}
      var aim=v*.0141*gain+.16+.16*Math.sin(wx*.11+t*1.1)*Math.sin(wy*.13-t*.8);
      if(ho>.01){var dx=wx-hx,dy=wy-hy,d=dx*dx+dy*dy;if(d<rad*8)aim+=ho*2.3*Math.exp(-d/rad)}
      for(var j=0;j<rings.length;j++){var q=rings[j],ex=wx-q.x,ey=wy-q.y,g=Math.sqrt(ex*ex+ey*ey)-q.t*62;if(g>-9&&g<9)aim+=2.4*Math.exp(-g*g*.09)*Math.max(0,1-q.t/1.9)}
      V[i]=(V[i]+(aim-H[i])*190*K[i]*dt)*damp;H[i]+=V[i]*dt;
    }
  }
}
function frame(now){
  raf=0;if(!pic){size();if(!pic){if(on)raf=requestAnimationFrame(frame);return}}
  var ms=now-last,dt=Math.min(.033,ms/1000||.016);
  /* A slow machine gets fewer pins, not fewer frames */
  if(last&&ms<200&&++seen>40&&quality>.5){slow=slow*.95+ms*.05;if(slow>26){quality*=.8;slow=16;seen=0;size()}}
  last=now;t+=dt;p+=(progress()-p)*Math.min(1,dt*8);
  var at=p<.09?0:Math.min(6,1+Math.floor((p-.09)/.91*6)),want=load.done?peek||at:load.stage===2?8:7;
  var winding=!load.done&&load.stage===1,ez=1;spin+=dt*(1.5+7*load.p);
  if(load.stage===2&&!struck){struck=true;rings.push({x:0,y:0,t:0})}
  if(!load.done){ez=0;zoom+=((winding?1-.3*ease(load.p):.5)-zoom)*Math.min(1,dt*(winding?6:4.5));from=zoom}
  else if(pull<1){if(!pull)rings.push({x:0,y:0,t:0});pull=Math.min(1,pull+dt/1.8);ez=pull<.5?4*pull*pull*pull:1-Math.pow(2-2*pull,3)/2;zoom=from+(1-from)*ez}
  gain+=((winding?1.9:1)-gain)*Math.min(1,dt*(winding?20:5));
  var near=1-ez;DZ=D*zoom;
  if(at!==capOn){capOn=at;caps.forEach(function(e,i){e.classList.toggle('on',i===at);e.inert=i!==at})}
  if(want!==scene){prev=scene;bornPrev=born;born=t;scene=want;sweep=0;bar.forEach(function(a,i){a.classList.toggle('on',i+1===want)})}
  sweep=Math.min(1,sweep+dt*1.15);
  look[0]+=(ptr[0]-look[0])*Math.min(1,dt*3);look[1]+=(ptr[1]-look[1])*Math.min(1,dt*3);
  bar.forEach(function(a,i){a.style.setProperty('--f',Math.max(0,Math.min(1,(p-.09)/.91*6-i)).toFixed(3))});
  var turn=(scene&&scene<7?(scene%2?-.2:.14)*(wide?1:.7):0);frame.yaw=(frame.yaw||0)+(turn-(frame.yaw||0))*Math.min(1,dt*2.2);
  if(winding)frame.yaw=-.62*(1-ease(load.p)); /* the camera comes round from the side */
  var yw=frame.yaw+look[0]*.09+Math.sin(t*.35)*.025,pt=(-.2+look[1]*-.07)*(1-near)+Math.sin(t*.7)*.05*near-.04*near,cy=Math.cos(yw),sy=Math.sin(yw),cp=Math.cos(pt),sp=Math.sin(pt);
  R.set([cy,sp*sy,-cp*sy, 0,cp,sp, sy,-sp*cy,cp*cy]);
  hand.on+=(hand.aim-hand.on)*Math.min(1,dt*6);var w=toWall(ptr[0],ptr[1]);hand.x+=(w[0]-hand.x)*Math.min(1,dt*14);hand.y+=(w[1]-hand.y)*Math.min(1,dt*14);
  rings=rings.filter(function(q){q.t+=dt;return q.t<1.9});
  step(dt);
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.047,.078,.169,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  gl.useProgram(prog);gl.bindVertexArray(vao);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NX,NY,gl.RED,gl.FLOAT,H);
  gl.uniform1i(U.uH,0);gl.uniformMatrix4fv(U.uProj,false,proj);gl.uniformMatrix3fv(U.uR,false,R);gl.uniform2i(U.uN,NX,NY);gl.uniform1f(U.uD,DZ);gl.uniform1f(U.uGain,gain);gl.uniform3f(U.uHand,hand.x,hand.y,hand.on);gl.uniform2f(U.uLight,Math.sin(t*.23)*VW*.38*zoom,Math.sin(t*.31+1)*VH*.3*zoom);
  gl.drawArraysInstanced(gl.TRIANGLES,0,geo.length/4,NX*NY);
  if(on)raf=requestAnimationFrame(frame);
}
function wake(){if(on&&!raf){last=0;raf=requestAnimationFrame(frame)}}
new IntersectionObserver(function(es){on=es[es.length-1].isIntersecting;wake()}).observe(story);
addEventListener('resize',function(){size()});
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();on=false;root.classList.remove('gl');caps.forEach(function(el){el.inert=false})});
var ready=document.fonts&&document.fonts.load?document.fonts.load('900 100px Anybody','Keshav Singla'):Promise.resolve();
load.wall=true;
Promise.race([ready,new Promise(function(r){setTimeout(r,3000)})]).catch(function(){}).then(function(){root.classList.add('gl');size();p=progress();wake()});
})();
