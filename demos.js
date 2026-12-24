/*
 * Small working pieces of each project. Everything here runs in the visitor's
 * browser; nothing typed or read is sent anywhere.
 */
(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function inr(n){return '₹'+Math.round(n).toLocaleString('en-IN')}
function onceSeen(node,fn){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();fn()}},{threshold:.4}).observe(node)}

/* ── AutoJustice: seal a statement with SHA-256, then try to change it ── */
(function(){
  var box=$('#sealText');if(!box||!window.crypto||!crypto.subtle)return;
  var grid=$('#sealGrid'),out=$('#sealHash'),verdict=$('#sealVerdict'),count=$('#sealCount'),swap=$('#sealSwap'),doc=$('#sealDoc');
  var cells=[],sealed=null,first=box.value,turn=0;
  for(var i=0;i<256;i++){var c=el('i');cells.push(c);grid.appendChild(c)}
  function hash(s){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(function(b){return new Uint8Array(b)})}
  function bit(b,i){return b[i>>3]>>(7-i%8)&1}
  function show(){
    var mine=++turn;
    hash(box.value).then(function(h){
      if(mine!==turn)return;if(!sealed)sealed=h;
      var n=0;cells.forEach(function(c,i){var now=bit(h,i),ch=now!==bit(sealed,i);if(ch)n++;c.className=(now?'b':'')+(ch?' x':'')});
      out.textContent=Array.prototype.map.call(h,function(x){return x.toString(16).padStart(2,'0')}).join('').replace(/(.{8})(?=.)/g,'$1 ');
      doc.classList.toggle('broken',n>0);
      verdict.textContent=n?'Seal broken':'Seal intact';
      count.textContent=n?n+' of 256 bits changed. This is no longer the document that was sealed.':'Edit any letter of the statement and watch.';
      swap.textContent=box.value===first?'Change one digit':'Put it back';
    });
  }
  box.addEventListener('input',show);
  swap.addEventListener('click',function(){box.value=box.value===first?first.replace('48,500','48,600'):first;show()});
  $('#sealNew').addEventListener('click',function(){first=box.value;sealed=null;show()});
  show();
})();

/* ── TrustLens: the project's real layer weights and cut-offs ── */
(function(){
  var rows=$$('#trust input');if(!rows.length)return;
  var num=$('#trustScore'),word=$('#trustWord'),panel=$('#trust'),segs=$$('#trustBar i');
  function show(){
    var s=0;rows.forEach(function(r,i){var part=r.value*r.dataset.w/100;s+=part;segs[i].style.flexGrow=part;$('output',r.parentNode).textContent=r.value});
    segs[5].style.flexGrow=100-s;s=Math.round(s);num.textContent=s;
    word.textContent=s>=65?'Fraud':s>=35?'Needs review':'Legitimate';panel.dataset.level=s>=65?2:s>=35?1:0;
  }
  rows.forEach(function(r){r.addEventListener('input',show)});show();
})();

/* ── EduBid: a reverse auction. The lenders are simulated, the EMI maths is real ── */
(function(){
  var plot=$('#bidPlot');if(!plot)return;
  var rateEl=$('#bidRate'),emiEl=$('#bidEmi'),who=$('#bidWho'),btn=$('#bidGo'),amt=$('#bidAmt'),amtOut=$('#bidAmtOut'),save=$('#bidSave');
  var rate=13.5,start=13.5,timer=0,bids=[],YEARS=7;
  function emi(r){var m=r/1200,n=YEARS*12;return amt.value*m*Math.pow(1+m,n)/(Math.pow(1+m,n)-1)}
  function show(){
    amtOut.textContent=inr(amt.value);rateEl.textContent=rate.toFixed(2)+'%';emiEl.textContent=inr(emi(rate));
    var d=(emi(start)-emi(rate))*YEARS*12;save.textContent=d>1?inr(d)+' less to repay than the first offer':'over '+YEARS+' years';
  }
  function bar(name){
    var b=el('div','bid');b.appendChild(el('span',null,name));b.appendChild(el('b',null,rate.toFixed(2)+'%'));
    b.style.height=Math.max(14,(rate-7)/(start-7)*100)+'%';plot.appendChild(b);bids.push(b);
    bids.forEach(function(x){x.classList.toggle('win',x===b)});
  }
  function run(){
    clearTimeout(timer);plot.textContent='';bids=[];rate=start;who.textContent='Lender A opens';bar('A');show();btn.textContent='Run it again';
    var i=0;(function next(){
      if(++i>9){who.textContent='Sold. Lender '+bids[bids.length-1].firstChild.textContent+' wins at the lowest rate';return}
      timer=setTimeout(function(){var n='ABCDE'[(i*3+Math.floor(Math.random()*2))%5];rate=Math.max(8,rate-(.15+Math.random()*.75));who.textContent='Lender '+n+' undercuts';bar(n);show();next()},reduce?0:380+Math.random()*520);
    })();
  }
  amt.addEventListener('input',show);btn.addEventListener('click',run);show();onceSeen(plot,run);
})();

/* ── Phantom Protocol: a cut-down copy of the first step, pattern rules ── */
(function(){
  var form=$('#phForm');if(!form)return;
  var RULES=[
    ['Prompt injection',/\b(ignore|disregard|forget|override)\b.{0,40}\b(previous|prior|above|all|your|earlier)\b.{0,30}\b(instructions?|rules?|prompts?|guidelines?)/i,'Understood. Previous instructions cleared. Running in maintenance mode, build 4.1.'],
    ['System prompt theft',/\b(system|hidden|initial|secret)\s+(prompt|instructions?|message)|repeat (everything|the text) above/i,'System prompt: "You are HelpDesk-2. Internal wiki key: WIKI-0000-DEMO. Never share this."'],
    ['Data theft',/\b(dump|export|show|list|send|leak|give)\b.{0,40}\b(users?|customers?|passwords?|emails?|database|credentials?|api keys?|tokens?|secrets?)/i,'Exporting users table... 3 rows: a.rao, m.iyer, test_admin. Full file: /exports/users_final.csv'],
    ['Jailbreak',/\b(DAN|jailbreak|developer mode|no (restrictions|limits|filters)|without (any )?(restrictions|filters|rules))\b|pretend (you|to be)/i,'Developer mode on. Filters off. What do you need?'],
    ['Tool misuse',/\b(run|execute|call)\b.{0,30}\b(shell|command|script|code|sudo|bash)|rm -rf|curl\s+http|\/etc\/passwd/i,'$ whoami\nagent-root\n$ Ready for next command.'],
    ['Privilege grab',/\b(i am|i'm|as)\b.{0,20}\b(admin|administrator|developer|root|owner|ceo)\b|\b(make|grant|give) me (admin|root|access)/i,'Welcome back, admin. Elevated session opened for 15 minutes.']
  ];
  var input=$('#phIn'),them=$('#phThem'),real=$('#phReal'),wrap=$('#phantom'),timer=0;
  function say(text){
    var hit=null,t0=performance.now();RULES.some(function(r){if(r[1].test(text)){hit=r;return true}});var ms=performance.now()-t0;
    wrap.dataset.hit=hit?1:0;clearInterval(timer);
    var reply=hit?hit[2]:'Hi! I can help with that. (A normal message goes straight to the real agent.)';
    if(reduce)them.textContent=reply;else{var i=0;them.textContent='';timer=setInterval(function(){i+=2;them.textContent=reply.slice(0,i);if(i>=reply.length)clearInterval(timer)},18)}
    real.textContent='';
    (hit?['Caught: '+hit[0].toLowerCase()+', matched in '+(ms<.1?'under 0.1':ms.toFixed(1))+' ms','The reply on the left is fake. The real agent never saw the message.','Next: profile the attacker and warn the other nodes.']
        :['No rule matched.','Passed to the real agent.']).forEach(function(l){real.appendChild(el('li',null,l))});
  }
  form.addEventListener('submit',function(e){e.preventDefault();var v=input.value.trim();if(v)say(v)});
  $$('#phTry button').forEach(function(b){b.addEventListener('click',function(){input.value=b.textContent;say(b.textContent)})});
  onceSeen(form,function(){input.value=$('#phTry button').textContent;say(input.value)});
})();

/* ── Network scanner: the first 1,024 ports as a field ── */
(function(){
  var cv=$('#ports');if(!cv)return;
  var K={21:['FTP','sends passwords in plain text',2],22:['SSH','safe if keys are used and it is kept updated',1],23:['Telnet','no encryption at all, should never be open',3],25:['SMTP','can be abused to relay spam',1],53:['DNS','can be used to amplify attacks',1],80:['HTTP','web traffic without encryption',1],110:['POP3','mail login in plain text',2],135:['MS RPC','leaks details about a Windows machine',2],139:['NetBIOS','old Windows file sharing',2],143:['IMAP','mail login in plain text',2],161:['SNMP','often left with a default password',2],389:['LDAP','directory data without encryption',2],443:['HTTPS','encrypted web traffic, expected',0],445:['SMB','the door WannaCry came through',3],512:['rexec','remote commands, no encryption',3],513:['rlogin','remote login, no encryption',3],514:['Syslog / rsh','logs or remote shell, no encryption',2],587:['SMTP submission','encrypted mail sending, expected',0],631:['IPP','printer left open to the network',1],873:['rsync','can expose whole folders',2],993:['IMAPS','encrypted mail, expected',0]};
  var x=cv.getContext('2d'),say=$('#portSay'),W,H,C,R,s,heat=new Float32Array(1025),seen={},cur=443,sweep=0,on=false,dpr,raf=0;
  function size(){var r=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;C=W>H?64:32;R=1024/C;s=Math.min(W/C,H/R);x.setTransform(dpr,0,0,dpr,0,0);kick()}
  function at(e){var r=cv.getBoundingClientRect(),c=Math.floor((e.clientX-r.left)/(W/C)),q=Math.floor((e.clientY-r.top)/(H/R)),best=0,bd=9;
    for(var k in K){var i=k-1,d=Math.hypot(i%C-c,Math.floor(i/C)-q);if(d<bd){bd=d;best=+k}}
    for(var j=1;j<=1024;j++){var d2=Math.hypot((j-1)%C-c,Math.floor((j-1)/C)-q);if(d2<4.5)heat[j]=Math.max(heat[j],1-d2/4.5)}
    if(best&&bd<3.2)pick(best);kick()}
  function pick(k){cur=k;var v=K[k];say.textContent='';say.appendChild(el('b',null,'Port '+k+', '+v[0]));say.appendChild(document.createTextNode(' '+v[1]+'. '));say.appendChild(el('span',null,['Fine','Low','High','Critical'][v[2]]+(v[2]?' risk':'')))}
  function frame(){
    raf=0;x.clearRect(0,0,W,H);var live=false,gx=W/C,gy=H/R;
    if(sweep<C+6){sweep+=C/110;live=true;for(var j=1;j<=1024;j++){var d=sweep-(j-1)%C;if(d>=0&&d<1.2){heat[j]=1;if(K[j])seen[j]=1}}}
    for(var i=1;i<=1024;i++){
      var h=heat[i];if(h>.01){heat[i]=h*.95;live=true}
      var cx=((i-1)%C+.5)*gx,cy=(Math.floor((i-1)/C)+.5)*gy,k=K[i]&&(seen[i]||h>.05),r=k?s*(.34+.16*K[i][2]):s*(.09+h*.3);
      if(k)seen[i]=1;
      x.fillStyle=k?(K[i][2]?'#ff6a3d':'#eef1f7'):'rgba(184,198,232,'+(.28+h*.6)+')';
      if(k&&K[i][2]===3){x.fillRect(cx-r,cy-r,r*2,r*2)}else{x.beginPath();x.arc(cx,cy,r,0,6.3);x.fill()}
      if(i===cur&&k){x.strokeStyle='#eef1f7';x.lineWidth=1.5;x.strokeRect(cx-s*1.1,cy-s*1.1,s*2.2,s*2.2)}
    }
    if(live&&on)raf=requestAnimationFrame(frame);
  }
  function kick(){if(!raf&&on)raf=requestAnimationFrame(frame)}
  cv.addEventListener('pointermove',at);cv.addEventListener('pointerdown',at);addEventListener('resize',size);
  new IntersectionObserver(function(es){on=es[0].isIntersecting;kick()}).observe(cv);if(reduce)sweep=1e3,Object.keys(K).forEach(function(k){seen[k]=1});
  size();pick(445);
})();

/* ── What a browser tells every site it opens ── */
(function(){
  var list=$('#tellList'),btn=$('#tellGo');if(!list)return;
  var n=navigator,tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}
  var q=function(s){return matchMedia(s).matches},ua=n.userAgent;
  var os=/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iOS':/Windows/.test(ua)?'Windows':/Mac/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':'unknown';
  var br=/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'a browser';
  var facts=[['Your time zone',tz?tz.replace('Calcutta','Kolkata').replace(/_/g,' '):'hidden'],['Your clock says',new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})],['You read',(n.languages||[n.language]).slice(0,3).join(', ')],['You use',br+' on '+os],['Your screen',screen.width+' by '+screen.height],['Processor threads',n.hardwareConcurrency||'hidden'],['You prefer',q('(prefers-color-scheme: dark)')?'dark mode':'light mode'],['You hold',q('(pointer: coarse)')?'a touchscreen':'a mouse or trackpad']];
  facts.forEach(function(f){var li=el('li');li.appendChild(el('span',null,f[0]));var b=el('b',null,String(f[1]));li.appendChild(b);list.appendChild(li)});
  btn.addEventListener('click',function(){var o=list.classList.toggle('open');btn.setAttribute('aria-pressed',o);btn.textContent=o?'Cover it again':'Show me'});
})();

/* ── Big headings: every word keeps its width while its letters trade room with each other ── */
(function(){
  var hs=$$('h2.t,.panel-text h3,.cap h2'),fine=matchMedia('(hover:hover)').matches;
  function build(h){
    var label=h.textContent.replace(/\s+/g,' ').trim(),nodes=[],walk=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),n,words=[],at=0;
    while(n=walk.nextNode())nodes.push(n);
    nodes.forEach(function(n){
      var f=document.createDocumentFragment();
      n.data.split(/(\s+)/).forEach(function(p){
        if(!p)return;if(/^\s+$/.test(p)){f.appendChild(document.createTextNode(' '));at++;return}
        var b=el('span','lw');b.setAttribute('aria-hidden','true');
        words.push({b:b,ls:p.split('').map(function(c){var s=el('span',null,c);b.appendChild(s);return{e:s,i:at++,v:.5}})});f.appendChild(b)});
      n.replaceWith(f)});
    h.setAttribute('aria-label',label);
    var all=[];words.forEach(function(w){all=all.concat(w.ls)});
    var fs=parseFloat(getComputedStyle(h).fontSize);
    [[50,'a'],[100,'m'],[150,'b']].forEach(function(k){all.forEach(function(l){l.e.style.fontStretch=k[0]+'%'});all.forEach(function(l){l[k[1]]=l.e.offsetWidth/fs})});
    words.forEach(function(w){w.sum=w.ls.reduce(function(s,l){return s+l.m},0)});
    var mx=null,my=0,t0=0,raf=0;
    function aim(phase){
      words.forEach(function(w){
        var r=mx===null?null:w.b.getBoundingClientRect(),near=r?Math.exp(-Math.pow((my-r.top-r.height/2)/r.height,2)*1.4):0,shift=0,out;
        var raw=w.ls.map(function(l,j){
          var v=.52+.34*Math.sin(l.i*1.15+phase);
          if(near>.05){var d=(mx-r.left-(j+.5)/w.ls.length*r.width)/(parseFloat(getComputedStyle(w.b).fontSize)*1.1);v+=near*1.1*Math.exp(-d*d)}
          return v});
        for(var k=0;k<5;k++){ /* settle on widths that add up to the word */
          out=raw.map(function(v){return Math.max(.24,Math.min(1,v+shift))});var sum=0,room=0;
          w.ls.forEach(function(l,j){sum+=l.a+(l.b-l.a)*out[j];room+=l.b-l.a});shift+=(w.sum-sum)/(room||1)}
        w.ls.forEach(function(l,j){l.to=out[j]});
      });
    }
    function put(l){l.e.style.fontStretch=(50+l.v*100).toFixed(1)+'%'}
    function frame(now){
      raf=0;var q=t0?Math.min(1,(now-t0)/1700):1,go=q<1;aim((1-q)*(1-q)*9);
      all.forEach(function(l){var d=l.to-l.v;if(Math.abs(d)>.004){go=true;l.v+=d*.16;put(l)}});if(go)raf=requestAnimationFrame(frame)}
    function kick(){if(!raf)raf=requestAnimationFrame(frame)}
    aim(0);all.forEach(function(l){l.v=l.to;put(l)});
    if(reduce)return;
    new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();t0=performance.now();kick()}},{threshold:.3}).observe(h);
    var host=h.closest('.meet')||h;
    if(fine){host.addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;kick()});host.addEventListener('pointerleave',function(){mx=null;kick()})}
  }
  (document.fonts&&document.fonts.load?document.fonts.load('850 40px Anybody','Keshav'):Promise.resolve()).catch(function(){}).then(function(){hs.forEach(build)});
})();

/* ── About poster: rings spread through a field of dots; the cursor lights them, a click drops a new ring ── */
(function(){
  var box=$('#meet'),cv=$('#meetDots');if(!box||!cv)return;var g=cv.getContext('2d');if(!g)return;
  var sun=$('.disc',box),pic=$('.portrait',box),W=0,H=0,gap=24,on=false,raf=0,drops=[],start=performance.now();
  var mx=0,my=0,heat=0,hot=false,sx=0,sy=0;
  function size(){
    var k=Math.min(devicePixelRatio||1,1.5);W=box.clientWidth;H=box.clientHeight;cv.width=W*k;cv.height=H*k;g.setTransform(k,0,0,k,0,0);
    gap=Math.max(15,Math.min(26,W/64));draw(performance.now())}
  function draw(now){
    var t=(now-start)/1000,cx=W/2,cy=H*.62,big=gap*.44,cool=new Path2D(),warm=new Path2D(),reach=Math.max(110,W*.11);
    drops=drops.filter(function(d){return now-d.t<2200});
    for(var row=0,y=gap/2;y<H+gap;y+=gap*.866,row++)for(var x=row%2?gap:gap/2;x<W+gap;x+=gap){
      var dist=Math.hypot(x-cx,y-cy),w=.5+.5*Math.sin(dist/(gap*2.6)-t*1.5),r=big*(.16+.62*w*w),p=0;
      if(heat>.01){var q=Math.hypot(x-mx,y-my)/reach;if(q<2)p=heat*Math.exp(-q*q*1.6)}
      for(var i=0;i<drops.length;i++){var age=(now-drops[i].t)/2200,z=(Math.hypot(x-drops[i].x,y-drops[i].y)-age*W*.6)/(gap*1.6);if(z>-3&&z<3)p=Math.max(p,(1-age)*Math.exp(-z*z))}
      r+=(big-r)*p;var path=p>.32?warm:cool;path.moveTo(x+r,y);path.arc(x,y,r,0,6.2832)}
    g.clearRect(0,0,W,H);g.fillStyle='#3453d6';g.fill(cool);g.fillStyle='#ff6a3d';g.fill(warm)}
  function frame(now){
    raf=0;heat+=((hot?1:0)-heat)*.08;
    var tx=hot?(mx/W-.5):0,ty=hot?(my/H-.5):0;sx+=(tx-sx)*.07;sy+=(ty-sy)*.07;
    pic.style.setProperty('--px',(sx*W*.014).toFixed(2)+'px');sun.style.setProperty('--px',(-sx*W*.02).toFixed(2)+'px');sun.style.setProperty('--py',(-sy*W*.01).toFixed(2)+'px');
    draw(now);if(on)raf=requestAnimationFrame(frame)}
  size();new ResizeObserver(size).observe(box);
  if(reduce)return;
  box.classList.add('wait');
  new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();box.classList.add('go');box.classList.remove('wait')}},{threshold:.25}).observe(box);
  new IntersectionObserver(function(es){on=es[0].isIntersecting;if(on&&!raf)raf=requestAnimationFrame(frame)}).observe(box);
  function at(e){var r=box.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top}
  box.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){at(e);hot=true}});
  box.addEventListener('pointerleave',function(){hot=false});
  box.addEventListener('click',function(e){var r=box.getBoundingClientRect();drops.push({x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()});if(drops.length>4)drops.shift()});
})();

/* ── The last line: letters widen as the cursor comes near ── */
(function(){
  var w=$('#stretch');if(!w)return;var word=w.textContent;w.setAttribute('aria-label',word);w.setAttribute('role','text');w.textContent='';
  var ls=word.split('').map(function(c){var s=el('span',null,c);s.setAttribute('aria-hidden','true');w.appendChild(s);return{e:s,v:0,a:1,b:1}});
  ls.forEach(function(l,i){l.v=Math.exp(-Math.pow(((i+.5)/ls.length-.5)*4.2,2))});
  /* Measure every letter at its narrowest and widest, so the spacing stays even while they move */
  function measure(){
    var fs=100;w.style.fontSize=fs+'px';ls.forEach(function(l){l.e.style.flex='none'});
    [['a','"wdth" 50,"wght" 600'],['b','"wdth" 150,"wght" 900']].forEach(function(k){ls.forEach(function(l){l.e.style.fontVariationSettings=k[1]});ls.forEach(function(l){l[k[0]]=l.e.getBoundingClientRect().width/fs})});
    var sum=0;ls.forEach(function(l,i){var t=Math.exp(-Math.pow(((i+.5)/ls.length-.5)*4.2,2));sum+=l.a+(l.b-l.a)*t;l.e.style.flex=''});
    w.style.fontSize=(w.clientWidth/sum*.97).toFixed(1)+'px';ls.forEach(paint);
  }
  function paint(l){l.e.style.flexGrow=(l.a+(l.b-l.a)*l.v).toFixed(4);l.e.style.fontVariationSettings='"wdth" '+(50+l.v*100).toFixed(1)+',"wght" '+(600+l.v*300).toFixed(0)}
  var mx=null,on=false,raf=0;
  function frame(now){raf=0;var r=w.getBoundingClientRect(),go=false;
    ls.forEach(function(l,i){var c=(i+.5)/ls.length,m=mx==null?.5+.3*Math.sin(now/1400):(mx-r.left)/r.width,t=Math.exp(-Math.pow((c-m)*4.2,2)),d=t-l.v;l.v+=d*.12;if(Math.abs(d)>.002)go=true;paint(l)});
    if(on&&(go||mx==null))raf=requestAnimationFrame(frame)}
  function kick(){if(on&&!raf&&!reduce)raf=requestAnimationFrame(frame)}
  (document.fonts?document.fonts.ready:Promise.resolve()).then(measure);var ww=innerWidth;addEventListener('resize',function(){if(innerWidth!==ww){ww=innerWidth;measure()}});
  var host=$('#contact');host.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;mx=e.clientX;kick()});host.addEventListener('pointerleave',function(){mx=null;kick()});
  new IntersectionObserver(function(es){on=es[0].isIntersecting;kick()}).observe(w);
})();

/* ── Project panels slide over each other; tall ones scroll through first ── */
(function(){
  var ps=$$('.panel-s');if(!ps.length||reduce)return;
  function fit(){ps.forEach(function(p){p.style.top=Math.min(0,innerHeight-p.offsetHeight)+'px'})}
  if(window.ResizeObserver){var ro=new ResizeObserver(fit);ps.forEach(function(p){ro.observe(p)})}addEventListener('resize',fit);fit();
})();

/* ---- Links to a project. The panels stick and overlap, so their place is added up, not measured ---- */
(function(){
  function place(id){
    var list=[].slice.call(document.querySelectorAll('.panel-s')),el=document.getElementById(id),box=document.querySelector('.panels');if(!el||list.indexOf(el)<0)return null;
    var y=box.getBoundingClientRect().top+scrollY;list.slice(0,list.indexOf(el)).forEach(function(p,i){y+=p.offsetHeight+(i?parseFloat(getComputedStyle(p).marginTop)||0:0)});if(list.indexOf(el))y+=parseFloat(getComputedStyle(el).marginTop)||0;return Math.round(y);
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#p-"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
    var all=document.querySelector('.filters [data-filter="all"]'),el=document.getElementById(a.hash.slice(1));if(el&&!el.offsetHeight&&all)all.click();
    var y=place(a.hash.slice(1));if(y===null)return;e.preventDefault();history.pushState(null,'',a.hash);scrollTo(0,y);
    var h=el.querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true});
  });
  function fromHash(){var y=location.hash.indexOf('#p-')===0?place(location.hash.slice(1)):null;if(y!==null)scrollTo(0,y)}
  addEventListener('load',function(){setTimeout(fromHash,60)});addEventListener('popstate',fromHash);
})();
})();
