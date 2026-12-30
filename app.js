{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const svg=(k,c)=>`<svg viewBox="0 0 24 24" aria-hidden="true"${c?` fill="${c}"`:''}><path d="${ICONS[k]}"/></svg>`;
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- copy buttons ---------- */
for(const b of $$('[data-copy]'))b.onclick=async()=>{
  const was=b.textContent;
  try{await navigator.clipboard.writeText($('#'+b.dataset.copy).textContent);b.textContent='Copied'}
  catch{const r=document.createRange();r.selectNodeContents($('#'+b.dataset.copy));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Selected, now press copy'}
  setTimeout(()=>b.textContent=was,1800)};


/* ---------- time in both countries ---------- */
const time=z=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:z}).format(new Date());
const clock=()=>$('#now').textContent=`It’s ${time('Asia/Dubai')} in Dubai and ${time('Asia/Kolkata')} in India.`;
clock();setInterval(clock,20000);

/* ---------- skills ---------- */
const SK=[
 ['Languages',['TypeScript','ts','#3178c6'],['JavaScript','js','#c9ae00'],['Go','go','#00a1c9'],['Java','java','#241f18'],['Python','python','#3776ab'],['SQL']],
 ['Backend',['Node.js','node','#5fa04e'],['NestJS','nest','#e0234e'],['Express','express','#241f18'],['Spring Boot','spring','#6db33f'],['Play Framework'],['Django and DRF','django','#0c4b33'],['REST'],['GraphQL','graphql','#e10098'],['gRPC'],['WebSockets']],
 ['Architecture and messaging',['Microservices'],['Event-driven systems'],['Distributed systems'],['Serverless'],['SQS'],['EventBridge'],['RabbitMQ','rabbit','#ff6600'],['Kafka (side project)','kafka','#241f18']],
 ['Cloud and data',['AWS: ECS, Lambda, S3, EC2, Batch, CloudWatch'],['SST'],['Docker','docker','#2496ed'],['PostgreSQL','pg','#4169e1'],['Elasticsearch','elastic','#005571'],['GitLab CI','gitlab','#fc6d26'],['CodePipeline']],
 ['Payments',['Open Banking (PSD2)'],['Account data (AIS)'],['Payment initiation (PIS)'],['Customer due diligence']],
 ['AI and LLMs',['Claude Code','claude','#d97757'],['Copilot'],['Ollama','ollama','#241f18'],['Qwen3-VL'],['Structured output'],['Learning now: RAG, evals and agents']],
 ['Frontend',['React','react','#149eca'],['Redux','redux','#764abc'],['Reactflow'],['AG-Grid']],
 ['Degree',['B.E. in Computer Science Engineering, Dr. Ambedkar Institute of Technology, Bengaluru, 2018 to 2022']]];
$('#sk').innerHTML=SK.map(([g,...s])=>`<div data-in><dt>${g}</dt><dd>${s.map(([n,k,c])=>`<span>${k?svg(k,c):''}${n}</span>`).join('')}</dd></div>`).join('');


/* ---------- seam carving: forward energy with dynamic programming ---------- */
let carveTo=()=>{};
{
const W=560,H=280,MAX=W/2,src=document.createElement('canvas');src.width=W;src.height=H;
const c=src.getContext('2d',{willReadFrequently:true});
const shape=(f,...p)=>{c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
const disc=(f,x,y,r)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
c.fillStyle='#fbf7ee';c.fillRect(0,0,W,H);
disc('#ead3a0',300,70,30);
c.fillStyle='#b9cdf0';c.fillRect(0,170,W,60);c.fillStyle='#ece2d0';c.fillRect(0,228,W,52);
/* boat */
shape('#1f3468',112,52,112,160,46,160);shape('#f2a81d',120,72,120,160,162,160);c.fillStyle='#241f18';c.fillRect(113,44,5,128);shape('#241f18',40,170,178,170,158,196,60,196);
/* palm */
c.strokeStyle='#8a6f49';c.lineWidth=11;c.beginPath();c.moveTo(452,250);c.quadraticCurveTo(470,170,452,104);c.stroke();
c.strokeStyle='#3f7d4e';c.lineWidth=10;c.lineCap='round';for(const[x,y]of[[392,96],[398,132],[430,62],[482,60],[512,94],[508,132]]){c.beginPath();c.moveTo(452,104);c.quadraticCurveTo((452+x)/2,Math.min(y,104)-22,x,y);c.stroke()}
/* ball */
disc('#fff',372,246,17);c.fillStyle='#bf3326';c.beginPath();c.moveTo(372,246);c.arc(372,246,17,-.4,.75);c.fill();c.beginPath();c.moveTo(372,246);c.arc(372,246,17,2.7,3.9);c.fill();
const img=c.getImageData(0,0,W,H),px=img.data,rank=new Uint16Array(W*H).fill(9999);
const lum=new Float32Array(W*H);for(let i=0;i<W*H;i++)lum[i]=px[i*4]*.3+px[i*4+1]*.59+px[i*4+2]*.11;
const cols=new Int32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)cols[y*W+x]=x; // original column of each remaining pixel
const g=lum.slice(),M=new Float32Array(W*H),P=new Int8Array(W*H);let w=W,n=0;
const seam=()=>{
  for(let x=0;x<w;x++)M[x]=0;
  for(let y=1;y<H;y++){const r=y*W,q=r-W;for(let x=0;x<w;x++){
    const l=g[r+(x?x-1:x)],rt=g[r+(x<w-1?x+1:x)],u=g[q+x],cu=Math.abs(rt-l)+(x==0||x==w-1?.6:0);
    let b=M[q+x]+cu,p=0;
    if(x){const v=M[q+x-1]+cu+Math.abs(u-l)+.01;if(v<b){b=v;p=-1}}
    if(x<w-1){const v=M[q+x+1]+cu+Math.abs(u-rt)+.01;if(v<b){b=v;p=1}}
    M[r+x]=b;P[r+x]=p}}
  let x=0,b=1e18;const r=(H-1)*W;for(let i=0;i<w;i++)if(M[r+i]<b){b=M[r+i];x=i}
  for(let y=H-1;y>=0;y--){const o=y*W;rank[o+cols[o+x]]=n;const p=P[o+x];
    g.copyWithin(o+x,o+x+1,o+w);cols.copyWithin(o+x,o+x+1,o+w);x+=p}
  w--;n++};
const cv=$('#cv'),sq=$('#sq'),R=$('#w'),S=$('#sm');sq.width=W;sq.height=H;sq.getContext('2d').drawImage(src,0,0);
const draw=()=>{
  const k=Math.min(n,Math.round(W*(1-R.value/100))),tw=W-k;cv.width=tw;cv.height=H;
  const o=new ImageData(tw,H),d=o.data;let j=0;
  for(let i=0;i<W*H;i++)if(rank[i]>=k){const s=S.checked&&rank[i]<k+36&&rank[i]%3==0;d[j]=s?31:px[i*4];d[j+1]=s?52:px[i*4+1];d[j+2]=s?104:px[i*4+2];d[j+3]=255;j+=4}
  cv.getContext('2d').putImageData(o,0,0);cv.style.width=tw/W*100+'%';
  sq.style.width=tw/W*100+'%';sq.style.aspectRatio=tw+'/'+H;R.setAttribute('aria-valuetext',Math.round(tw/W*100)+'% of the original width')};
R.oninput=()=>{draw()};S.onchange=draw;draw();
let ready=false,want=100;
const work=()=>{const t=performance.now();while(n<MAX&&performance.now()-t<9)seam();if(n<MAX)setTimeout(work,6);else{ready=true;R.value=want;draw()}};
setTimeout(work,calm?0:2500);
carveTo=v=>{v=Math.round(v*2)/2;if(v==want)return;want=v;if(ready){R.value=v;draw()}};
}

/* ---------- Auto PR Reviewer: cards move as you scroll ---------- */
const cols=$$('#board .col'),CHECKS=['Business logic','Leakage','Coding standards','Security','Error tolerance','Auditing'];
// each card: when its review starts, when it is ready, when it is done
const cards=[['!482','Retry failed consents',-1,-1,.9],['!487','Batch account import',-1,1.9,3.1],['!490','Payment status job',2.05,3.3,9],['!493','Notify on lost link',3.45,9,9],['!495','Tidy webhook types',9,9,9]].map(([id,t,...at])=>{
  const e=document.createElement('div');e.className=id=='!495'?'mr x':'mr';e.innerHTML=`<b>${t}</b><span>${id}</span><span class="live"></span>`;return{e,at,c:-1}});
const board=s=>{for(const k of cards){
  const c=k.at.filter(t=>s>=t).length;
  if(c!=k.c){const a=k.c<0?null:k.e.getBoundingClientRect();if(c==0)cols[0].append(k.e);else $('h4',cols[c]).after(k.e);
    if(a&&!calm){const b=k.e.getBoundingClientRect();k.e.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(1.04)`},{transform:'none'}],{duration:650,easing:'cubic-bezier(.5,0,.1,1)'})}k.c=c}
  const f=Math.max(0,k.at[0]),l=c==1?CHECKS[Math.min(5,(s-f)/(Math.min(k.at[1],f+1.9)-f)*6|0)]:c==2?'2 findings':'';
  const v=$('.live',k.e);if(v.textContent!=l)v.textContent=l}};

/* ---------- receipt: a scan line reads it top to bottom ---------- */
const rx=$('#rx'),ORDER='mdixt';
const receipt=s=>{const u=clamp((s-.25)/2.3),paper=$('.paper',rx);$('.scan',rx).style.top=u*100+'%';$('.scan',rx).style.opacity=u>0&&u<1?1:0;
  const box=paper.offsetHeight*u;for(const e of $$('.paper [data-k]'))e.classList.toggle('hi',box>e.offsetTop+e.offsetHeight*.6);
  for(const k of ORDER){const last=$$('.paper [data-k='+k+']').pop();$('.json [data-k='+k+']').classList.toggle('in',box>last.offsetTop+last.offsetHeight*.6)}};

/* ---------- falling logos ---------- */
const T=[ // key or text, shape, colour, glyph colour, name, where I used it
 ['js','sq full','#241f18','#f7df1e','JavaScript','Where I started. It still runs through every Node.js service and React screen I write.'],
 ['node','hex','#5fa04e','#fff','Node.js','The Rabobank payments service at Bizcuit, workflow APIs at Ivoyant, and Auto PR Reviewer.'],
 ['go','pill','#00a1c9','#fff','Go','Lambdas behind Revo Video. Moving to them cut infrastructure costs by 75%.'],
 ['ts','sq full','#fff','#3178c6','TypeScript','My daily language, at Bizcuit now and at Ivoyant before.'],
 ['€','c','#d5c6ab','#241f18','Payments','Payment initiation and account data under PSD2, across EU banks at Bizcuit.'],
 ['java','c','#c94f36','#fff','Java','A notification engine in Play at Bizcuit, and Spring Boot services at Ivoyant.'],
 ['react','c','#20313f','#61dafb','React','The foundation of Koodisi’s workflow editor at Ivoyant, with AG-Grid for deep data.'],
 ['python','sq','#3776ab','#ffd94a','Python','Seam carving and Receipt Extractor, both on Django.'],
 ['docker','pill','#2496ed','#fff','Docker','Packaged Revo Video’s MP4 to HLS conversion to run on AWS Batch.'],
 ['AWS','pill','#ff9900','#241f18','AWS','ECS, Lambda, S3, SQS and EventBridge at Bizcuit; Lambda and Batch at Revo Video.'],
 ['pg','c','#4169e1','#fff','PostgreSQL','My default database, and the store behind my KYC System project.'],
 ['spring','hex','#6db33f','#fff','Spring Boot','REST APIs for workflows, schemas and workspaces at Ivoyant.'],
 ['claude','c','#d97757','#fff','Claude Code','Part of my working day, and the reviewer inside Auto PR Reviewer.'],
 ['nest','sq','#e0234e','#fff','NestJS','One of my backend frameworks, alongside Express.'],
 ['gitlab','sq','#fff1e8','#fc6d26','GitLab','CI pipelines, and the API that Auto PR Reviewer is built on.'],
 ['django','sq','#0c4b33','#fff','Django','The dashboard for seam carving and the API for Receipt Extractor.'],
 ['kafka','c','#241f18','#fff','Kafka','Explored in a side project. At work my queues are mostly SQS.'],
 ['graphql','hex','#e10098','#fff','GraphQL','In my API kit with REST, gRPC and WebSockets.'],
 ['ollama','c','#fff','#241f18','Ollama','Runs the vision model in Receipt Extractor on my own machine.'],
 ['rabbit','sq','#ff6600','#fff','RabbitMQ','One of the brokers I use for event-driven work.'],
 ['elastic','c','#005571','#fff','Elasticsearch','For search, next to PostgreSQL.'],
 ['npm','pill','#cb3837','#fff','npm','Where Auto PR Reviewer is published. Run npx auto-pr-reviewer to try it.'],
 ['sst','sq','#e27152','#fff','SST','Defines our AWS setup at Bizcuit as code.'],
 ['λ','sq','#ff9900','#fff','Lambda','Serverless functions at Bizcuit, and all of Revo Video’s APIs in Go.'],
 ['express','c','#fff','#241f18','Express','The API of my KYC System project.'],
 ['jira','sq','#0052cc','#fff','Jira','Auto PR Reviewer summarises its tickets.'],
 ['AG-Grid','pill','#fff','#241f18','AG-Grid','Large, deeply nested data in the Ivoyant editor.']];

const{Engine,Bodies,Body,Composite,Constraint,Sleeping}=Matter,BY=Object.fromEntries(T.map(t=>[t[0],t])),lastX={};
const STEP=1000/60;
/* The logos inside one section. solids() is what they bounce off, homes() where each one hovers, as fractions of the section. */
const pile=(stage,solids,homes,say,tight)=>{
  const eng=Engine.create({enableSleeping:true}),me={toks:[],box:{width:0,height:0}};eng.gravity.y=0;
  let fixed=[],drag=null,acc=0;
  me.ground=()=>{Composite.remove(eng.world,fixed);const b=stage.getBoundingClientRect();me.box={width:b.width,height:b.height};const W=b.width,H=b.height,o={isStatic:true,friction:.7,restitution:.25};
    fixed=[...solids(W,H,o,b),Bodies.rectangle(-100,H/2-2000,200,H+6000,o),Bodies.rectangle(W+100,H/2-2000,200,H+6000,o)];Composite.add(eng.world,fixed);me.homes=homes(W,H,b);me.toks.forEach(t=>t.home=me.homes[t.i%me.homes.length])};
  me.wake=()=>me.toks.forEach(t=>Sleeping.set(t.b,false));
  me.add=(key,i,{delay=0,ghost=false}={})=>{
    const[k,sh,c,g,nm,tx]=BY[key],W=me.box.width,s=Math.max(say||W>560?44:tight?30:38,Math.min(82,W*.056)),pill=sh=='pill',hex=sh=='hex',long=k.length>4&&!ICONS[k];
    const w=long?s*2:pill?s*1.6:hex?s*1.02:s,h=hex?w*2/Math.sqrt(3):pill?s*.86:s;
    const e=document.createElement(say?'button':'span');e.className='tok '+sh+(c=='#fff'?' pale':'');if(say){e.type='button';e.setAttribute('aria-label',nm)}else e.title=nm;
    e.style.cssText=`width:${w}px;height:${h}px;--c:${c};--g:${g};font-size:${k.length==1?s*.62:s*.42}px`;
    e.innerHTML=ICONS[k]?svg(k):k;if(pill&&ICONS[k])$('svg',e).style.cssText='width:78%;height:78%';
    const px=clamp(lastX[key]??me.homes[i%me.homes.length][0],.06,.94)*W,py=-s-10-Math.random()*20,o={restitution:.38,friction:.35,frictionAir:.008,density:.002,angle:((i*37)%60-30)/(say?50:260),sleepThreshold:50};
    const b=sh.startsWith('sq')?Bodies.rectangle(px,py,w,h,{...o,chamfer:{radius:s*.15}}):pill?Bodies.rectangle(px,py,w,h,{...o,chamfer:{radius:h*.49}}):hex?Bodies.polygon(px,py,6,h/2,o):Bodies.circle(px,py,w/2,o);
    if(ghost)b.collisionFilter.mask=0;
    const t={key,i,home:me.homes[i%me.homes.length],ph:i*1.7,e,b,w,h,wait:delay,in:false,gone:ghost};me.toks.push(t);stage.append(e);
    let moved=0;
    e.onpointerdown=v=>{moved=0;if(v.pointerType!='mouse'||calm)return;v.preventDefault();if(say)e.focus({preventScroll:true});e.setPointerCapture(v.pointerId);
      const q=stage.getBoundingClientRect(),p={x:v.clientX-q.left,y:v.clientY-q.top};Sleeping.set(b,false);
      const cn=Constraint.create({pointA:p,bodyB:b,pointB:{x:p.x-b.position.x,y:p.y-b.position.y},stiffness:.12,damping:.12,length:0});Composite.add(eng.world,cn);drag={cn,b}};
    e.onpointermove=v=>{if(!drag||drag.b!=b)return;const q=stage.getBoundingClientRect();moved+=Math.abs(v.movementX)+Math.abs(v.movementY);drag.cn.pointA={x:v.clientX-q.left,y:v.clientY-q.top};Sleeping.set(b,false)};
    e.onpointerup=e.onpointercancel=()=>{if(drag&&drag.b==b){Composite.remove(eng.world,drag.cn);drag=null;const v=b.velocity,m=Math.hypot(v.x,v.y);if(m>32)Body.setVelocity(b,{x:v.x*32/m,y:v.y*32/m})}};
    e.onclick=()=>{if(moved<8){say&&say(nm,tx);Sleeping.set(b,false);if(!calm){Body.setVelocity(b,{x:(Math.random()-.5)*4,y:-9});Body.setAngularVelocity(b,(Math.random()-.5)*.16)}}moved=0}};
  me.drop=keys=>{for(const t of me.toks)if(keys.includes(t.key)&&!t.gone){t.gone=true;t.b.collisionFilter.mask=0;lastX[t.key]=t.b.position.x/me.box.width}me.wake()};
  me.clear=()=>{me.toks.forEach(t=>{Composite.remove(eng.world,t.b);t.e.remove()});me.toks=[]};
  const step=()=>{const W=me.box.width,H=me.box.height;me.toks=me.toks.filter(t=>{
      if(!t.in&&(t.wait-=STEP)<=0){t.in=true;Composite.add(eng.world,t.b);t.e.style.visibility='visible'}
      const p=t.b.position;if(t.in&&t.gone&&p.y>H+120){Composite.remove(eng.world,t.b);t.e.remove();return false}
      if(t.in&&(p.y>H+200||p.x<-200||p.x>W+200)){Body.setPosition(t.b,{x:W/2,y:-80});Body.setVelocity(t.b,{x:0,y:0})}return true});
    const now=performance.now()/1000;
    for(const t of me.toks){if(!t.in)continue;const b=t.b;Sleeping.set(b,false);
      if(t.gone){Body.setVelocity(b,{x:b.velocity.x*.96,y:Math.min(11,b.velocity.y+.5)});continue} // on its way to the next section
      if(drag&&drag.b==b)continue;
      const hx=t.home[0]*W+Math.sin(now*.5+t.ph)*Math.min(24,W*.018),hy=t.home[1]*H+Math.cos(now*.65+t.ph*1.3)*Math.min(18,H*.022);
      Body.setVelocity(b,{x:b.velocity.x*.93+(hx-b.position.x)*.0022,y:b.velocity.y*.93+(hy-b.position.y)*.0022});
      Body.setAngularVelocity(b,b.angularVelocity*.95-Math.sin(b.angle-Math.sin(now*.4+t.ph)*.16)*.002)}
    Engine.update(eng,STEP)};
  me.paint=()=>{for(const t of me.toks)if(t.in)t.e.style.transform=`translate(${t.b.position.x-t.w/2}px,${t.b.position.y-t.h/2}px) rotate(${t.b.angle}rad)`};
  me.tick=dt=>{acc+=Math.min(60,dt);while(acc>=STEP){step();acc-=STEP}me.paint()};
  me.settle=()=>{for(let i=0;i<700;i++)step();me.paint()};
  return me};

/* hero: the letters of the name are solid, one column every few pixels, so a thrown logo bounces off them */
const hero=$('#hero'),name=$('#name'),tip=$('#tip');
if(matchMedia('(hover:none)').matches)tip.textContent='These are the tools I’ve used over nearly five years. Tap one to see where.';
const letters=(W,H,o,b)=>{
  const fl=$('#floor').getBoundingClientRect().top-b.top,cs=getComputedStyle(name),k=document.createElement('canvas');k.width=W;k.height=Math.ceil(fl);
  const x=k.getContext('2d',{willReadFrequently:true}),out=[],st=5;x.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  for(const s of $$('span',name))x.fillText(s.textContent,s.getBoundingClientRect().left-b.left,$('i',s).getBoundingClientRect().bottom-b.top);
  const d=x.getImageData(0,0,k.width,k.height).data;
  for(let cx=2;cx<k.width;cx+=st){let y=0;while(y<k.height&&d[(y*k.width+cx)*4+3]<128)y+=2;if(y<k.height)out.push(Bodies.rectangle(cx+.5,(y+fl)/2,st+1,Math.max(2,fl-y),o))}
  out.push(Bodies.rectangle(W/2,fl+100,W+800,200,o));
  return out};

const heroHomes=(W,H,b)=>{
  const f=$('#face').getBoundingClientRect(),s=clamp(W*.056,44,82),cs=getComputedStyle(name),out=[],
    bot=$('i',name).getBoundingClientRect().bottom-b.top-parseFloat(cs.fontSize)*.76,phone=f.left-b.left<W/2,
    top=Math.max(tip.getBoundingClientRect().bottom,phone?0:f.bottom)-b.top;
  const row=(n,x1,x2,y)=>{for(let i=0;i<n;i++)out.push([(x1+(x2-x1)*(i+.5)/n)/W,(y+Math.sin(i*2.3)*s*.12)/H])};
  if(phone){const x=f.right-b.left+14;row(3,x,W-8,f.top-b.top+24);row(3,x,W-8,f.bottom-b.top-18);row(5,6,W-30,top+(bot-top)*.24);row(4,40,W-6,top+(bot-top)*.74)}
  else{const side=W>820?4:0,n=(22-side)/2;if(side)out.push([.62,.17],[.645,.33],[.955,.2],[.96,.41]);row(n,W*.02,W*.94,top+(bot-top)*.27);row(n,W*.06,W*.98,top+(bot-top)*.74)}
  return out};

/* Where each logo is used. A logo drops out of a section when a later one in the same group uses it too,
   and stays in the last one. AWS skips Ivoyant, so there it only passes through. */
const WORK=[['node','ts','java','AWS','λ','sst','€'],['AG-Grid','react','ts','node','spring','java'],['go','node','AWS','λ','docker']];
const OWN=[['node','gitlab','claude','npm','jira'],['python','django'],['python','django','react','ollama'],['react','ts','node','express','pg','docker']];
const line=(n,y1,y2)=>[...Array(n)].map((_,i)=>[(i+.5)/n,i%2?y1:y2]);
const atWork=W=>W<=820?line(7,.825,.88):[[.09,.79],[.28,.82],[.458,.75],[.68,.85],[.95,.8],[.458,.34],[.9,.17]];
const atOwn=(W,H)=>W<=820?(W<560?[[.7,90],[.82,86],[.94,92],[.79,130],[.93,132]]:[[.58,96],[.68,90],[.78,98],[.88,90],[.96,100]]).map(([x,y])=>[x,y/H]):[[.56,.145],[.7,.125],[.83,.15],[.945,.125],[.97,.47]];
const atMore=()=>[[.1,.1],[.42,.075],[.75,.11],[.26,.91],[.6,.925],[.92,.9]];
const levels=[{sec:hero,p:pile($('#stage'),letters,heroHomes,(n,t)=>{tip.innerHTML=`<b>${n}.</b> ${t}`}),keys:T.slice(0,innerWidth<560?15:22).map(t=>t[0]),i:-1,g:WORK}];
const add=(sec,i,g,homes)=>levels.push({sec,i,g,keys:g[i],p:pile($('.stage',sec),()=>[],homes,null,homes==atOwn)});
$$('.job').forEach((e,i)=>add(e,i,WORK,atWork));$$('.proj').forEach((e,i)=>add(e,i,OWN,atOwn));add($('#more'),3,OWN,atMore);
const later=(k,l)=>l.g.slice(l.i+1).some(j=>j.includes(k)),seenBefore=(k,l)=>l.g==WORK&&l.i==0||l.g.slice(0,l.i).some(j=>j.includes(k));
const falls=l=>l.keys.filter(k=>l.i<0?l.g[0].includes(k):later(k,l));
const passing=l=>l.i<1?[]:[...new Set(l.g.slice(0,l.i).flat())].filter(k=>!l.keys.includes(k)&&later(k,l));

/* ---------- scenes that stay on screen while you scroll through them ---------- */
for(const h of $$('[data-scene]')){const S=SCENES[h.dataset.scene];h.innerHTML=`<svg viewBox="${S.box}" role="img" aria-label="${S.label}">${S.svg()}</svg>`;S.init(h.firstChild)}
const DRAW={bizcuit:s=>SCENES.bizcuit.draw(s),ivoyant:s=>SCENES.ivoyant.draw(s),revo:s=>SCENES.revo.draw(s),
  board,seam:s=>carveTo(100-50*ease((s-.35)/2.2)),receipt};
const scenes=$$('.scene').map(e=>({e,steps:$$('.steps>li',e),draw:DRAW[e.dataset.draw],s:-1,big:$('.big-in',e)}));
scenes.forEach(c=>c.e.style.setProperty('--n',c.steps.length));
const words=c=>c.steps.forEach((li,i)=>{const n=c.steps.length,a=i?seg(c.s,i-.02,i+.2):1,b=i<n-1?seg(c.s,i+.8,i+.98):0,o=a*(1-b);
  li.style.opacity=o;li.style.visibility=o<.02?'hidden':'visible';li.style.transform=`translateY(${(1-a)*56-b*56}px)`});
const tones=$$('main [data-tone]'),scrub=$$('[data-in]'),links=$$('nav a[href^="#"]').map(a=>[a,$(a.getAttribute('href'))]).filter(x=>x[1]&&x[1].id!='top');

const measure=vh=>{
  for(const c of scenes){const r=c.e.getBoundingClientRect();if(r.bottom<-vh||r.top>vh*2)continue;
    const n=c.steps.length,to=clamp(-r.top/(r.height-vh))*n;
    const nx=c.s<0||Math.abs(to-c.s)>2.5?to:Math.abs(to-c.s)<.0015?to:c.s+(to-c.s)*.16; // glide towards the scroll position
    if(nx!=c.s){c.s=nx;words(c);c.draw(nx)}
    if(c.big){const k=seg(r.top/vh,1,.1);c.big.style.transform=`scale(${.82+.18*k})`}}
  for(const e of scrub){const r=e.getBoundingClientRect();if(r.bottom<-50||r.top>vh+50)continue;
    const u=seg((vh-r.top)/vh,.02,.3),v=e.dataset.in=='stay'?1:seg(r.bottom/vh,.06,.24);e.style.opacity=.08+.92*Math.min(u,v);e.style.transform=`translateY(${(1-u)*60-(1-v)*40}px)`}
  let on=null;for(const[a,t]of links){if(t.getBoundingClientRect().top<vh*.5)on=a}links.forEach(([a])=>a.toggleAttribute('aria-current',a==on));
  $('nav').classList.toggle('past',hero.getBoundingClientRect().bottom<90);
  const here=tones.find(e=>{const r=e.getBoundingClientRect();return r.top<40&&r.bottom>40});$('nav').dataset.tone=here?here.dataset.tone:''};

const fallThrough=vh=>levels.forEach(l=>{
  const r=l.sec.getBoundingClientRect(),end=r.bottom,near=r.top<vh*.62&&end>0,goes=falls(l);
  if(!l.up&&near){l.up=true;l.out=end<vh*.62;l.p.ground();const ks=l.out?l.keys.filter(k=>!goes.includes(k)):l.keys;
    ks.forEach((k,i)=>l.p.add(k,l.keys.indexOf(k),{delay:l.i<0?250+i*150:seenBefore(k,l)?180+i*60:500+i*140}))}
  if(l.up&&!l.out&&end<vh*.62){l.out=true;l.p.drop(goes)}
  if(l.up&&l.out&&end>vh*.72){l.out=false;goes.forEach((k,i)=>l.p.add(k,l.keys.indexOf(k),{delay:i*110}))}
  if(l.up&&!l.passed&&r.top<=0&&end>vh){l.passed=true;passing(l).forEach((k,i)=>l.p.add(k,i,{delay:i*220,ghost:true}))}
  if(l.i>=0&&l.up&&r.top>vh*1.05){l.p.clear();l.up=l.passed=l.out=false}
  l.live=r.top<vh&&end>0});

if(calm){
  document.documentElement.classList.add('calm');
  const END={bizcuit:1.45,ivoyant:1.7,revo:.7,board:2.6,seam:3,receipt:3};
  scenes.forEach(c=>c.draw(END[c.e.dataset.draw]));
  document.fonts.load('800 100px Gabarito','Shivam').finally(()=>levels.forEach(l=>{l.p.ground();l.keys.forEach((k,i)=>l.p.add(k,i));l.p.settle()}));
}else{
  let last=performance.now(),ready=false,rw=innerWidth,rt;
  const frame=t=>{const vh=innerHeight,dt=t-last;last=t;measure(vh);if(ready){fallThrough(vh);for(const l of levels)if(l.live)l.p.tick(dt)}requestAnimationFrame(frame)};
  requestAnimationFrame(frame);
  Promise.race([document.fonts.load('800 100px Gabarito','Shivam'),wait(1500)]).finally(()=>ready=true);
  addEventListener('resize',()=>{if(innerWidth==rw)return;rw=innerWidth;clearTimeout(rt);rt=setTimeout(()=>levels.forEach(l=>{l.p.clear();l.up=l.passed=l.out=false}),200)});
}
}
