'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const press=(group,on)=>{group.forEach(b=>b.setAttribute('aria-pressed',b===on));slide(on.parentElement)}
const pills=new Map(),slide=box=>{const p=pills.get(box),b=box.querySelector('[aria-pressed=true]');if(p&&b?.offsetWidth){p.style.width=b.offsetWidth+'px';p.style.height=b.offsetHeight+'px';p.style.transform=`translate(${b.offsetLeft}px,${b.offsetTop}px)`}}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches
/* New words arrive from the side you were heading to. */
const say=(el,text,from=14)=>{el.textContent=text;if(!still&&text)el.animate({opacity:[0,1],transform:[`translateY(${from}px)`,'none']},{duration:420,easing:'cubic-bezier(.2,.9,.25,1)'})}
const relabel=(b,text)=>{const w=b.offsetWidth;b.textContent=text;const n=b.offsetWidth;if(!still&&w&&w!==n)b.animate({width:[w+'px',n+'px'],whiteSpace:['nowrap','nowrap']},{duration:380,easing:'cubic-bezier(.2,.9,.25,1)'})}

/* The desk: loose files that really sort, regroup and go back to where they were. */
const files=[]
const add=(n,o)=>{for(let i=1;i<=n;i++)files.push({...o,pic:o.pic&&o.pic+i,month:o.months[i%o.months.length]})}
add(5,{topic:'Invoices',kind:'PDFs',ext:'PDF',c:'#c2412d',months:['October','November','December']})
add(5,{topic:'Physics',kind:'PDFs',ext:'PDF',c:'#c2412d',months:['November','December']})
add(5,{topic:'Goa trip',kind:'Photos',pic:'trip',months:['October']})
add(5,{topic:'Screenshots',kind:'Screenshots',pic:'shot',months:['December','November']})
for(const [ext,c,topic,kind,month] of [['DOC','#2458b8','Documents','Documents','December'],['TXT','#5b6470','Documents','Documents','November'],['PDF','#c2412d','Documents','PDFs','October'],['TXT','#5b6470','Documents','Documents','December'],['MP3','#8a3fb0',null,'Sound and video','November'],['PPT','#c9682a',null,'Documents','December'],['MP4','#8a3fb0',null,'Sound and video','October']])files.push({ext,c,topic,kind,month})
const desk=$('#desk'),sortButton=$('#sort'),status=$('#status'),by=$('#by')
if(matchMedia('(hover:none)').matches)status.textContent='27 loose files. Let Ivy put them away.'
let sorted=false,mode='topic',above=files.length
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
for(const [i,f] of files.entries()){
 const el=f.el=document.createElement('div');el.className='file '+(f.pic?'pic':'sheet');el.style.zIndex=i+1
 const face=document.createElement('i')
 if(f.pic)face.style.backgroundImage=`url(img/${f.pic}.webp)`;else{face.dataset.e=f.ext;el.style.setProperty('--c',f.c)}
 el.style.setProperty('--z',(.35+((i*7)%10)/10).toFixed(2));el.append(face);desk.append(el)
}
function place(f,x,y,r,delay=0){f.x=x;f.y=y;for(const [k,v] of [['--x',x+'px'],['--y',y+'px'],['--r',r+'deg'],['--d',delay+'ms']])f.el.style.setProperty(k,v)}
/* One size for each file, small enough for the fullest view (six rows), so nothing shrinks or grows when it is sorted. */
function size(){
 const w=desk.clientWidth,wide=w>940,row=(desk.clientHeight-(wide?132:12)-50)/6
 const k=Math.min(w<560?.62:w<941?.8:1.15,(row-42)/112)
 for(const f of files){f.w=(f.pic?136:88)*k;f.h=(f.pic?(f.pic.startsWith('trip')?104:90):112)*k;f.el.style.setProperty('--w',f.w+'px');f.el.style.setProperty('--h',f.h+'px')}
}
/* Scatter: for each file try many spots and keep the loneliest one that leaves the words readable. */
function scatter(){
 seed=11;const W=desk.clientWidth,H=desk.clientHeight,d=desk.getBoundingClientRect(),wide=W>940
 const no=wide?[...document.querySelectorAll('.pitch>*:not([hidden]),.top>*')].map(e=>{const r=e.getBoundingClientRect();return [r.left-d.left-34,r.top-d.top-26,r.right-d.left+34,r.bottom-d.top+26]}):[]
 const used=[]
 for(const f of files){
  let best=null,score=-1
  for(let t=0;t<90;t++){
   const x=-f.w*.25+rnd()*(W-f.w*.5),y=-f.h*.1+rnd()*(H-f.h*.75)
   if(no.some(n=>x<n[2]&&x+f.w>n[0]&&y<n[3]&&y+f.h>n[1]))continue
   const cx=x+f.w/2,cy=y+f.h/2,near=Math.min(999,...used.map(u=>Math.hypot(u[0]-cx,u[1]-cy)))
   if(near>score){score=near;best=[x,y]}
  }
  best??=[W-f.w-10,H-f.h-10]
  used.push([best[0]+f.w/2,best[1]+f.h/2]);f.home=[best[0],best[1],rnd()*44-22]
 }
}
const spread=()=>files.forEach((f,i)=>place(f,...f.home,still?0:i*12))
function tidy(){
 all('.tray').forEach(t=>t.remove())
 const groups=new Map();for(const f of files){const k=f[mode]||'Stays loose';groups.has(k)?groups.get(k).push(f):groups.set(k,[f])}
 let list=[...groups];if(mode==='month')list=['October','November','December'].map(m=>[m,groups.get(m)])
 const W=desk.clientWidth,H=desk.clientHeight,wide=W>940
 const left=wide?W*.53:16,width=(wide?W-Math.max(28,W*.046):W-16)-left,y0=wide?96:6,gap=10,h=Math.min(190,(H-y0-(wide?36:6)-gap*(list.length-1))/list.length)
 const start=y0+Math.max(0,(H-y0-(wide?36:6)-(h+gap)*list.length+gap)/2)
 let n=0
 list.forEach(([name,items],row)=>{
  const y=start+row*(h+gap),t=document.createElement('div');t.className='tray'
  t.innerHTML='<b></b><span></span>';t.firstChild.textContent=name;t.lastChild.textContent=items.length
  t.style.cssText=`width:${width}px;height:${h}px;transform:translate(${left}px,${y}px)`;desk.prepend(t);requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('on')))
  const step=Math.min(Math.max(...items.map(f=>f.w))+12,(width-28-items.at(-1).w)/Math.max(1,items.length-1))
  items.forEach((f,i)=>{f.el.style.zIndex=++above;place(f,left+14+i*step,y+32+(h-42-Math.max(...items.map(f=>f.h)))/2,0,still?0:n++*16)})
 })
 const loose=files.filter(f=>!f[mode]).length,folders=list.filter(([k])=>k!=='Stays loose').length
 say(status,`${files.length-loose} files are now in ${folders} folders.`+(loose?` ${loose} stay loose, because nothing matches them.`:' Nothing was deleted.'))
}
function toggle(){
 sorted=!sorted;by.hidden=!sorted;slide(by);relabel(sortButton,sorted?'Undo everything':'Sort these files')
 if(sorted)return tidy()
 all('.tray').forEach(t=>{t.classList.remove('on');setTimeout(()=>t.remove(),400)})
 size();spread();say(status,'Everything is back where it was.')
}
sortButton.onclick=toggle
by.onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.by;press(all('#by button'),b);tidy()}
let width=0
function layout(){if(desk.clientWidth===width)return;width=desk.clientWidth;size();scatter();sorted?tidy():spread()}
/* One entrance: the files land on the desk. */
size();scatter()
if(!still){for(const f of files){place(f,f.home[0]+(rnd()-.5)*300,-260-rnd()*300,f.home[2]*3);f.el.style.opacity=0}desk.getBoundingClientRect()
 requestAnimationFrame(()=>requestAnimationFrame(()=>{files.forEach((f,i)=>{place(f,...f.home,i*26);f.el.style.opacity=1})}))}else spread()
width=desk.clientWidth;addEventListener('resize',layout)
document.fonts?.ready.then(()=>{if(!sorted&&!files.some(f=>f.moved)){scatter();files.forEach((f,i)=>place(f,...f.home,still?0:i*26))}})
desk.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.file');if(!el||e.pointerType==='touch')return
 const f=files.find(x=>x.el===el),x0=e.clientX-f.x,y0=e.clientY-f.y;e.preventDefault()
 el.setPointerCapture(e.pointerId);el.classList.add('held');el.style.zIndex=++above
 let vx=0,vy=0,last=[e.clientX,e.clientY,e.timeStamp]
 const move=m=>{const dt=Math.max(1,m.timeStamp-last[2]);vx=vx*.4+(m.clientX-last[0])/dt*.6;vy=vy*.4+(m.clientY-last[1])/dt*.6;last=[m.clientX,m.clientY,m.timeStamp];f.moved=true;place(f,m.clientX-x0,m.clientY-y0,sorted?0:f.home[2]*.4)}
 const drop=u=>{el.classList.remove('held');el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',drop);el.removeEventListener('pointercancel',drop);if(sorted)return tidy()
  /* Let go while moving and the file keeps gliding. */
  const go=still||u.timeStamp-last[2]>70?0:Math.min(230,380/Math.max(.01,Math.hypot(vx,vy))),keep=(v,a,b)=>Math.max(a,Math.min(b,v)),x=keep(f.x+vx*go,-f.w*.2,desk.clientWidth-f.w*.8),y=keep(f.y+vy*go,0,desk.clientHeight-f.h*.9)
  f.home=[x,y,keep(f.home[2]*.4+vx*go*.05,-28,28)];place(f,...f.home)}
 el.addEventListener('pointermove',move);el.addEventListener('pointerup',drop);el.addEventListener('pointercancel',drop)
})

/* The wall: ivy leaves on springs. The pointer brushes them, sorting sends a gust through them. */
let growWall
{
 const wall=$('#wall'),ctx=wall.getContext('2d'),hero=$('.hero'),pitch=$('.pitch')
 const half='C13-80 30-60 33-36 52-42 76-42 96-33 90-12 78 6 60 16 70 32 72 52 66 70 40 74 16 70 0 52Z',L=new Path2D('M0-98C-13-80-30-60-33-36-52-42-76-42-96-33-90-12-78 6-60 16-70 32-72 52-66 70-40 74-16 70 0 52Z'),R=new Path2D('M0-98'+half),stalk=new Path2D('M0 44Q4 80 14 106'),veins=new Path2D('M0-52V46M-56-8L0 46L56-8M-40 60L0 46L40 60')
 let W=0,H=0,dpr=1,leaves=[],sprites=[],light='255,255,255',px=-999,py=-999,lx=0,ly=0,gust=null,shownNow=true,last=0,queued=false
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixed=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),css=a=>`rgb(${a})`
 growWall=()=>{
  const s=getComputedStyle(document.documentElement),deep=rgb(s.getPropertyValue('--deep').trim()),hue=rgb(s.getPropertyValue('--hue').trim()),black=[0,0,0]
  light=rgb(s.getPropertyValue('--bright').trim()).join()
  W=hero.clientWidth;H=hero.clientHeight;dpr=Math.min(2,devicePixelRatio||1);wall.width=W*dpr;wall.height=H*dpr
  sprites=[mixed(deep,black,.3),mixed(deep,black,.2),mixed(deep,black,.09),deep,mixed(deep,hue,.3),mixed(deep,hue,.55)].map(c=>{
   const k=document.createElement('canvas'),q=k.getContext('2d');k.width=k.height=240*dpr*.6;q.scale(dpr*.6,dpr*.6);q.translate(120,112);q.lineCap='round'
   q.strokeStyle=css(mixed(c,black,.15));q.lineWidth=9;q.stroke(stalk)
   q.save();q.shadowColor='rgba(0,0,0,.45)';q.shadowBlur=9*dpr;q.shadowOffsetY=4*dpr;q.fillStyle=css(c);q.fill(L);q.restore()
   q.fillStyle=css(c);q.fill(L);q.fillStyle=css(mixed(c,black,.13));q.fill(R);q.strokeStyle=css(mixed(c,black,.26));q.lineWidth=4;q.stroke(veins);return k})
  let n=5;const rand=()=>(n=(n*48271)%2147483647)/2147483647,cell=Math.max(58,Math.min(84,W/17)),p=pitch.getBoundingClientRect(),h=hero.getBoundingClientRect(),box=[p.left-h.left-60,p.top-h.top-50,p.right-h.left+30,p.bottom-h.top+50]
  leaves=[]
  for(let y=-cell;y<H+cell;y+=cell)for(let x=-cell;x<W+cell;x+=cell){
   const X=x+rand()*cell,Y=y+rand()*cell,quiet=X>box[0]&&X<box[2]&&Y>box[1]&&Y<box[3],d=rand()
   leaves.push({x:X,y:Y,s:cell*(1.15+rand()*.95),r:Math.PI+(rand()-.5)*2.1,k:quiet?d*2|0:Math.min(5,d*d*6.6|0),a:0,v:0,w:.6+rand()*.8})
  }
  leaves.sort((a,b)=>a.k-b.k);lx=W*.78;ly=H*.3;draw(0)
 }
 function draw(t){
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,wall.width,wall.height)
  for(const l of leaves){
   const a=l.r+l.a+(still?0:Math.sin(t*.0011*l.w+l.x*.007+l.y*.004)*.055),c=Math.cos(a)*dpr,s=Math.sin(a)*dpr;ctx.setTransform(c,s,-s,c,l.x*dpr,l.y*dpr);ctx.drawImage(sprites[l.k],-l.s*.55,-l.s*.98,l.s*1.1,l.s*1.1)
  }
  /* A pool of light follows the pointer and only touches the leaves. */
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalCompositeOperation='source-atop';const g=ctx.createRadialGradient(lx,ly,0,lx,ly,Math.max(360,W*.3));g.addColorStop(0,`rgba(${light},.2)`);g.addColorStop(1,`rgba(${light},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'
 }
 function frame(t){
  queued=false;if(!shownNow||document.hidden)return
  queued=true;requestAnimationFrame(frame);if(t-last<15)return
  const dt=Math.min(34,t-last)/16.7;last=t
  const tx=px>-900?px:W*.78,ty=px>-900?py:H*.3;lx+=(tx-lx)*.07*dt;ly+=(ty-ly)*.07*dt
  let front=-1;if(gust){front=(t-gust.t)*1.5;if(front>Math.hypot(W,H)+200)gust=null}
  for(const l of leaves){
   if(gust){const d=Math.hypot(l.x-gust.x,l.y-gust.y);if(Math.abs(d-front)<70)l.v+=.05*l.w*dt*(l.x<gust.x?-1:1)}
   l.v+=-l.a*.035*dt;l.v*=Math.pow(.93,dt);l.a=Math.max(-1.3,Math.min(1.3,l.a+l.v*dt))
  }
  draw(t)
 }
 const wake=()=>{if(!queued&&!still){queued=true;last=performance.now();requestAnimationFrame(frame)}}
 growWall();new ResizeObserver(()=>{if(hero.clientWidth!==W||Math.abs(hero.clientHeight-H)>2)growWall()}).observe(hero)
 document.fonts?.ready.then(growWall)
 if(!still){
  hero.addEventListener('pointermove',e=>{
   const r=hero.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,dx=px>-900?x-px:0,dy=px>-900?y-py:0;px=x;py=y
   for(const l of leaves){const d=Math.hypot(l.x-x,l.y-y);if(d<150)l.v+=Math.max(-.12,Math.min(.12,(dx*-Math.cos(l.r)-dy*Math.sin(l.r))*-.004))*(1-d/150)}
  })
  hero.addEventListener('pointerleave',()=>{px=py=-999})
  sortButton.addEventListener('click',()=>{const r=hero.getBoundingClientRect(),b=sortButton.getBoundingClientRect();gust={x:b.left+b.width/2-r.left,y:b.top-r.top,t:performance.now()}})
  new IntersectionObserver(e=>{shownNow=e[0].isIntersecting;if(shownNow)wake()}).observe(hero);document.addEventListener('visibilitychange',wake);wake()
 }
}

/* The disk */
const about={
 caches:['App caches','Temporary files apps keep so they load faster. Each app builds its own again. You stay signed in and keep your data.','var(--hue)'],
 downloads:['Developer downloads','Copies of packages that npm, pip or Homebrew have already installed. They download again when a project needs them.','var(--hue)'],
 projects:['Old project files','Installed libraries in projects you haven’t touched for a month. Your code stays. Run the install command before you next work on one.','var(--hue)'],
 ask:['Only you can say','App logs, AI models, device backups. They don’t come back by themselves, so Ivy never ticks them for you.','var(--amber)'],
 tools:['Developer tools','Homebrew, editors and their extensions. Shown for scale. Ivy leaves them alone.','#a3a3a3'],
 apps:['Apps','Everything in your Applications folder. Shown for scale. Ivy leaves it alone.','#b5b5b5'],
 system:['macOS and your files','The system, your documents, your photos. Shown for scale. Ivy leaves them alone.','#c4c4c4']}
const column=$('#column'),what=$('#what'),clear=$('#clear'),empty=$('#empty'),note=$('#diskNote'),free=$('#free'),layers=all('.layer')
let shown=0
function explain(k){const [t,d,c]=about[k],at=Object.keys(about).indexOf(k),from=at<shown?-14:14;shown=at;what.innerHTML='<b></b><span></span>';what.firstChild.textContent=t;say(what.lastChild,d,from);what.style.setProperty('--k',c);press(layers,layers.find(l=>l.dataset.k===k))}
column.onclick=e=>{const l=e.target.closest('.layer');if(l)explain(l.dataset.k)}
explain('caches')
let step=0
function count(a,b){if(still)return void(free.textContent=b+' GB free');const t0=performance.now(),tick=t=>{const k=Math.min(1,Math.max(0,(t-t0)/800));free.textContent=Math.round(a+(b-a)*(1-(1-k)**3))+' GB free';if(k<1&&step===2)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
const bin=$('#bin')
/* The green layers hop into the Trash, or back out of it. */
function hop(inward){
 if(still)return
 const b=bin.getBoundingClientRect(),bx=b.left+b.width/2,by=b.top+b.height*.35
 bin.classList.add('open');setTimeout(()=>bin.classList.remove('open'),1050)
 layers.filter(l=>l.classList.contains('safe')).forEach((l,i)=>{
  const r=l.getBoundingClientRect(),f=document.createElement('div');f.className='flying';f.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${Math.max(18,r.height)}px`;document.body.append(f)
  const dx=bx-r.left-r.width/2,dy=by-r.top-r.height/2,lift=Math.min(0,dy)-110,path=[{transform:'none',opacity:.95},{transform:`translate(${dx*.55}px,${lift}px) scale(.42) rotate(${10+i*7}deg)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.1) rotate(${24+i*9}deg)`,opacity:1}]
  f.animate(path,{duration:760,delay:i*120,easing:'cubic-bezier(.45,.05,.5,1)',fill:'both',direction:inward?'normal':'reverse'}).finished.then(()=>f.remove())
 })
}
function disk(n){
 if(n===1)hop(true);else if(n===0&&step===1)hop(false)
 if(n===2&&!still)bin.animate({rotate:['0deg','-9deg','8deg','-6deg','4deg','0deg'],scale:[1,1.08,1.08,1.04,1,1]},{duration:620})
 bin.classList.toggle('full',n===1);step=n;column.classList.toggle('trashed',n===1);column.classList.toggle('emptied',n===2);empty.hidden=n!==1
 relabel(clear,['Move 30 GB to the Trash','Put it back','Start again'][n])
 if(n===2){if(shown<3)explain('ask');count(5,35)}else if(shown===3&&n===0)explain('caches')
 say(note,['This is an example disk of 245 GB. Ivy draws yours.','It’s in the Trash and still takes up space. You can put it back, or empty the Trash to finish.','30 GB freed. Now it can’t be put back, which is why Ivy leaves this step to you.'][n])
}
clear.onclick=()=>disk(step===0?1:0)
empty.onclick=()=>{disk(2);clear.focus()}

/* Names: read the word they share, then slide into groups. Each one travels from where it was to where it belongs. */
const reads=$('#reads'),chipBox=$('#chips'),chips=all('.chip'),mixed=[...chips],mix=$('#mix'),springy=getComputedStyle(document.documentElement).getPropertyValue('--spring').trim()
function arrange(sort){
 const was=new Map(chips.map(c=>[c,[c.offsetLeft,c.offsetTop]])),seat=[0,0,0]
 if(sort)chips.forEach(c=>{const g=+c.dataset.g;c.style.gridArea=`${++seat[g]} / ${g+1}`})
 else{const order=[...mixed].sort(()=>Math.random()-.5);order.forEach((c,i)=>c.style.gridArea=`${(i/3|0)+1} / ${i%3+1}`)}
 reads.classList.toggle('sorted',sort);relabel(mix,sort?'Mix them up':'Sort the names')
 if(!still)chips.forEach((c,i)=>{const [x,y]=was.get(c),o={duration:1000,delay:i*35,fill:'backwards'},k={translate:[`${x-c.offsetLeft}px ${y-c.offsetTop}px`,'0px 0px']};try{c.animate(k,{...o,easing:springy})}catch{c.animate(k,{...o,easing:'cubic-bezier(.3,.9,.3,1)'})}})
}
mix.onclick=()=>arrange(!reads.classList.contains('sorted'))
if(still)arrange(true);else{mixed.forEach((c,i)=>c.style.gridArea=`${(i/3|0)+1} / ${i%3+1}`);mix.textContent='Sort the names';new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();setTimeout(()=>{if(!reads.classList.contains('sorted'))arrange(true)},700)}},{threshold:.7}).observe(chipBox)}

/* Themes: the same five as in the app */
let tone='ivy',dark=false
const shot=$('#shot'),modeButton=$('#mode'),toneMeta=$('meta[name=theme-color]')
function paint(){
 document.documentElement.dataset.tone=tone
 const src=`img/app-${tone}-${dark?'dark':'light'}.webp`;shot.src=src
 growWall?.();toneMeta.content=getComputedStyle(document.documentElement).getPropertyValue('--deep').trim()
}
/* A new colour spreads out from the button you pressed. */
async function spreadFrom(b,change){
 await Promise.race([new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=`img/app-${b.dataset.tone||tone}-${(b===modeButton?!dark:dark)?'dark':'light'}.webp`}),new Promise(r=>setTimeout(r,900))])
 if(still||!document.startViewTransition)return change()
 const r=b.getBoundingClientRect(),x=r.left+Math.min(20,r.width/2),y=r.top+r.height/2,far=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)),root=document.documentElement
 root.classList.add('swap');const t=document.startViewTransition(change)
 t.ready.then(()=>root.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${far}px at ${x}px ${y}px)`]},{duration:750,easing:'cubic-bezier(.5,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})
 t.finished.finally(()=>root.classList.remove('swap'))
}
$('#tones').onclick=e=>{const b=e.target.closest('button');if(b)spreadFrom(b,()=>{tone=b.dataset.tone;press(all('#tones button'),b);paint()})}
modeButton.onclick=()=>spreadFrom(modeButton,()=>{dark=!dark;modeButton.setAttribute('aria-pressed',dark);modeButton.textContent=dark?'Show it in light':'Show it in dark';paint()})

/* The vine grows one leaf for each question passed, and stops at the first no. */
const cases={
 npm:{a:['Yes, nothing has been swapped.','Yes, it’s a tool’s own download folder.','Yes, npm fetches it again when needed.','No, nothing has it open.'],end:'It moves to the Trash, and you can put it back.'},
 open:{a:['Yes, nothing has been swapped.','Yes, it’s a cache folder.','Yes, the app rebuilds it.','Yes, the app is still running.'],stop:4,end:'It stays. Ivy asks you to quit the app first.'},
 work:{a:['Yes, nothing has been swapped.','Yes, it’s a project folder.','Not for certain. You worked here last week.'],stop:3,end:'It stays. Ivy only offers projects left alone for a month.'},
 docs:{a:['Yes, nothing has been swapped.','No, Documents is protected.'],stop:2,end:'It stays. Ivy never clears a protected folder.'}}
const reach=[0,17,41,66,90],leaves=all('.leaf'),vine=$('#vine'),stem=$('#stem'),verdict=$('#verdict')
let timers=[]
function grow(k){
 const c=cases[k];timers.forEach(clearTimeout);timers=[];verdict.textContent=''
 stem.style.setProperty('--grow',0);leaves.forEach(l=>l.classList.remove('on'));all('#vine li').forEach(l=>{l.className='';l.lastChild.textContent=''})
 const wait=still?0:620
 c.a.forEach((text,i)=>timers.push(setTimeout(()=>{
  const n=i+1,stop=c.stop===n,li=$(`#vine li[data-n="${n}"]`)
  stem.style.setProperty('--grow',stop?reach[n]-9:reach[n])
  timers.push(setTimeout(()=>{li.className=stop?'no':'yes';li.lastChild.textContent=text;if(!stop)leaves[i].classList.add('on')},still?0:380))
 },still?0:200+i*wait)))
 timers.push(setTimeout(()=>{if(!c.stop)stem.style.setProperty('--grow',100);say(verdict,c.end)},still?0:300+c.a.length*wait))
}
$('#cases').onclick=e=>{const b=e.target.closest('button');if(!b)return;press(all('#cases button'),b);grow(b.dataset.case)}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();grow('npm')}},{threshold:.35}).observe(vine)

/* The tester letter: answers write the email, and pressing the button posts it. */
if($('#post')){
 const post=$('#post'),write=$('#write'),note2=$('#sentNote'),address=$('#address').textContent
 const compose=()=>{write.href=`mailto:${address}?subject=${encodeURIComponent('I’d like to test Ivy')}&body=${encodeURIComponent(['Hi,','','I’d like to be a tester for Ivy.',$('#macLine').textContent,$('#needLine').textContent,'',''].join('\r\n'))}`}
 for(const [box,line] of [['#mac','#macLine'],['#need','#needLine']])$(box).onclick=e=>{const b=e.target.closest('button');if(!b)return;press(all(box+' button'),b);say($(line),b.dataset.say);compose()}
 compose()
 let posting=false
 write.addEventListener('click',async()=>{
  say(note2,'Your mail app should open now. If it doesn’t, copy the address instead.')
  if(still||posting)return
  posting=true;post.classList.add('sent');await new Promise(r=>setTimeout(r,1050))
  const env=post.firstElementChild
  await env.animate([{translate:'0 0',rotate:'0deg',scale:1,opacity:1},{translate:'-18px 24px',rotate:'-3deg',scale:.97,opacity:1,offset:.25},{translate:'55vw -70vh',rotate:'16deg',scale:.5,opacity:0}],{duration:950,easing:'cubic-bezier(.5,0,.6,1)',fill:'forwards'}).finished
  await new Promise(r=>setTimeout(r,500));env.getAnimations().forEach(a=>a.effect.getTiming().fill==='forwards'&&a.cancel())
  env.animate([{translate:'0 60px',opacity:0},{translate:'0 0',opacity:1}],{duration:600,easing:'cubic-bezier(.2,.9,.25,1)'});post.classList.remove('sent');posting=false
 })
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(address);say(note2,`Copied ${address}`)}catch{const r=document.createRange();r.selectNodeContents($('#address'));getSelection().removeAllRanges();getSelection().addRange(r);say(note2,'The address is selected in the letter. Press Command C to copy it.')}}
}

/* Motion. Everything below is extra: with reduced motion the page simply shows its finished state. */
if(!still){
 const root=document.documentElement;root.classList.add('moves')
 /* Headlines rise word by word. */
 for(const h of all('h1,main h2')){
  const words=h.textContent.trim().split(/\s+/);h.textContent=''
  words.forEach((w,i)=>{const o=document.createElement('span'),n=document.createElement('span');o.className='word';n.textContent=w;n.style.setProperty('--i',i);o.append(n);h.append(o,i<words.length-1?' ':'')})
 }
 const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{threshold:.35})
 all('h1,main h2,.core').forEach(e=>seen.observe(e))
 for(const box of [by,$('#tones'),$('#cases'),$('#mac'),$('#need')].filter(Boolean)){const p=document.createElement('span');p.className='pill';box.classList.add('slides');box.prepend(p);pills.set(box,p);slide(box);new ResizeObserver(()=>slide(box)).observe(box)}
 document.fonts?.ready.then(()=>pills.forEach((p,box)=>slide(box)))
 all('.scene').forEach((e,i)=>{e.style.setProperty('--wait',i%2*110+'ms');seen.observe(e)})
 if($('#post'))seen.observe($('#post'))
 /* The app window and the letter turn a little towards the pointer. */
 if(matchMedia('(hover:hover)').matches)for(const tilt of [$('#tilt'),$('#post')].filter(Boolean)){tilt.addEventListener('pointermove',e=>{const r=tilt.getBoundingClientRect();tilt.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*5+'deg');tilt.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*4+'deg')});tilt.addEventListener('pointerleave',()=>{tilt.style.setProperty('--rx','0deg');tilt.style.setProperty('--ry','0deg')})}
 /* Looping scenes only run while you can see them. */
 const live=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('live',e.isIntersecting)),{threshold:.2})
 all('.scene').forEach(e=>live.observe(e))
 /* Files lean away from the pointer, nearer ones more. */
 const hero=$('.hero');let mx=0,my=0,cx=0,cy=0,busy=false
 const glide=()=>{cx+=(mx-cx)*.09;cy+=(my-cy)*.09;desk.style.setProperty('--mx',cx.toFixed(2)+'px');desk.style.setProperty('--my',cy.toFixed(2)+'px');if(Math.abs(mx-cx)+Math.abs(my-cy)>.1)requestAnimationFrame(glide);else busy=false}
 const lean=(x,y)=>{mx=x;my=y;if(!busy){busy=true;requestAnimationFrame(glide)}}
 if(matchMedia('(hover:hover)').matches){
  hero.addEventListener('pointermove',e=>{if(sorted||$('.held'))return lean(0,0);lean((.5-e.clientX/innerWidth)*46,(.5-e.clientY/innerHeight)*34)})
  hero.addEventListener('pointerleave',()=>lean(0,0));sortButton.addEventListener('click',()=>lean(0,0))
 }
 /* The scroll story. A ladybird walks the tip of a growing vine and ends on the footer leaf. One last loose file tumbles down the other side and ends in the folder. */
 const main=$('main'),NS='http://www.w3.org/2000/svg',folder=$('#folder'),footLeaf=$('.foot>svg');let trail=null
 const trip=document.createElement('div');trip.className='trip';trip.setAttribute('aria-hidden','true')
 trip.innerHTML=`<div class="last"><i data-e="PDF"></i></div><svg class="bug" viewBox="-30 -34 60 68"><g class="legs a"><path d="M-12-10L-25-17M12 2L26 2M-12 14L-24 23"/></g><g class="legs b"><path d="M12-10L25-17M-12 2L-26 2M12 14L24 23"/></g><g class="fly"><ellipse class="wl" cx="-15" cy="10" rx="9" ry="21"/><ellipse class="wr" cx="15" cy="10" rx="9" ry="21"/></g><path class="feel" d="M-4-24Q-8-32-13-32M4-24Q8-32 13-32"/><circle class="dark" cy="-17" r="9.5"/><ellipse class="dark" cy="4" rx="13" ry="18"/><g class="cl"><path class="red" d="M0-15C-20-15-22 22 0 25Z"/><circle cx="-8" cy="-4" r="3.2"/><circle cx="-9" cy="8" r="3.4"/><circle cx="-4" cy="17" r="2.6"/></g><g class="cr"><path class="red" d="M0-15C20-15 22 22 0 25Z"/><circle cx="8" cy="-4" r="3.2"/><circle cx="9" cy="8" r="3.4"/><circle cx="4" cy="17" r="2.6"/></g></svg>`
 document.body.append(trip)
 const bug=trip.querySelector('.bug'),last=trip.querySelector('.last'),legA=trip.querySelector('.a'),legB=trip.querySelector('.b')
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t),mid=(a,b,t)=>a+(b-a)*t
 let edge=0,W=0,cur=scrollY,heading=180,facing=1,moving=false
 function plant(){
  trail?.svg.remove();W=document.documentElement.clientWidth
  const H=main.offsetHeight;edge=parseFloat(getComputedStyle($('.more')).paddingLeft)
  const small=edge<40,l=small?4:Math.max(14,edge*.2),r=small?13:Math.min(edge-26,l+26),k=small?.5:1,svg=document.createElementNS(NS,'svg');svg.setAttribute('class','trail');svg.setAttribute('aria-hidden','true');svg.setAttribute('width',edge);svg.setAttribute('height',H)
  let d=`M${l} -40`,side=1,y=-40;const knots=[]
  while(y<H-260){const y2=Math.min(H-150,y+230),x1=side>0?l:r,x2=side>0?r:l;d+=`C${x1} ${y+90} ${x2} ${y2-90} ${x2} ${y2}`;knots.push([x2,y2,side]);y=y2;side=-side;if(y2>=H-150)break}
  const path=document.createElementNS(NS,'path');path.setAttribute('d',d);path.style.strokeWidth=small?2:3;svg.append(path)
  const leaves=knots.map(([x,y,s])=>{const g=document.createElementNS(NS,'g'),u=document.createElementNS(NS,'use');g.setAttribute('transform',`translate(${x} ${y}) rotate(${s*-64}) scale(${k})`);u.setAttribute('href','#leaf');for(const [n,v] of [['x',-17],['y',-36],['width',34],['height',37]])u.setAttribute(n,v);g.append(u);svg.append(g);return {g,y}})
  main.append(svg);const L=path.getTotalLength();path.style.strokeDasharray=L;trail={svg,path,leaves,L,H,k}
  trip.style.setProperty('--size',small?.62:Math.min(1.4,edge/46));go()
 }
 function scene(){
  if(!trail)return
  const vh=innerHeight,max=Math.max(1,document.documentElement.scrollHeight-vh),end=ease(clamp((cur-(max-170))/170)),top=main.offsetTop
  /* Vine and ladybird */
  const goal=trail.H-150,atEnd=max-170-top+vh*.62,at=cur-top+vh*.62,t=clamp((at+40)/(Math.min(goal,atEnd)+40)),len=trail.L*t,p=trail.path.getPointAtLength(len),q=trail.path.getPointAtLength(Math.max(0,len-6))
  trail.path.style.strokeDashoffset=trail.L-len;for(const l of trail.leaves)l.g.classList.toggle('on',l.y<p.y-2||t===1)
  const walk=Math.atan2(p.x-q.x,-(p.y-q.y||-1))*180/Math.PI,want=facing>0?walk:walk+180;let turn=((want-heading)%360+540)%360-180;heading+=turn*.2
  const lf=footLeaf.getBoundingClientRect(),lx=lf.left+lf.width*.62,ly=lf.top+scrollY+lf.height*.36,bx=mid(p.x,lx,end)+Math.sin(end*Math.PI)*90,by=mid(p.y+top,ly,end)-Math.sin(end*Math.PI)*70
  bug.classList.toggle('air',end>.02&&end<.97)
  bug.style.transform=`translate(${bx}px,${by}px) translate(-50%,-50%) rotate(${mid(heading,end>.5?390:heading,end)}deg) scale(calc(var(--size)*${1+Math.sin(end*Math.PI)*.5}))`
  bug.style.opacity=t>0.004?1:0
  const step=Math.sin(len*.22)*15;legA.style.transform=`rotate(${step}deg)`;legB.style.transform=`rotate(${-step}deg)`
  /* The last loose file */
  /* It drifts down the right margin like a falling sheet: each swing tips it the way it is going. It never leaves that side. */
  const fy=cur+vh*mid(1.12,.5,ease(clamp(cur/(vh*.6)))),swing=fy*.0075,sway=Math.sin(swing),room=edge<40?3:Math.max(4,edge/2-24)
  const x0=W-edge*(edge<40?.35:.5)+sway*room,y0=fy-Math.cos(swing*2)*7,f=folder.getBoundingClientRect(),X=f.left+f.width/2,Y=f.top+scrollY,over=ease(clamp(end/.62)),drop=ease(clamp((end-.62)/.38))
  const x=mid(x0,X,over),yy=mid(mid(y0,Y-62,over),Y+16,drop),calm=1-over
  last.style.transform=`translate(${x}px,${yy}px) translate(-50%,-50%) perspective(500px) rotateY(${Math.cos(swing)*26*calm}deg) rotateZ(${sway*-13*calm}deg) scale(calc(var(--size)*${mid(1,1/(edge<40?.62:Math.min(1.4,edge/46)),over)}))`
  folder.classList.toggle('has',end>.985)
 }
 function tick(){
  const gap=scrollY-cur;if(Math.abs(gap)>.4){facing=gap>0?1:-1;cur+=gap*.13;if(Math.abs(scrollY-cur)>innerHeight*1.5)cur=scrollY-Math.sign(gap)*innerHeight*1.5}else cur=scrollY
  scene();if(cur!==scrollY||settle-->0)requestAnimationFrame(tick);else moving=false
 }
 let settle=0;function go(){settle=30;if(!moving){moving=true;requestAnimationFrame(tick)}}
 addEventListener('scroll',go,{passive:true})
 let wait;new ResizeObserver(()=>{clearTimeout(wait);wait=setTimeout(plant,150)}).observe(main);addEventListener('resize',()=>{clearTimeout(wait);wait=setTimeout(plant,150)})
}
