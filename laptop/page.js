const $=i=>document.getElementById(i),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),wait=ms=>new Promise(r=>setTimeout(r,ms));
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f'’`.]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const MID={mumbai:[19.076,72.877],dubai:[25.2,55.27]};
const ub=p=>({latitude:p.lat,longitude:p.lng,addressLine1:p.n,addressLine2:p.a||''}),q=encodeURIComponent;
const SITES={
 uber:{n:'Uber',at:['mumbai','dubai'],u:(a,b)=>`https://m.uber.com/go/product-selection?pickup=${q(JSON.stringify(ub(a)))}&drop%5B0%5D=${q(JSON.stringify(ub(b)))}`},
 ola:{n:'Ola',at:['mumbai'],u:(a,b)=>`https://book.olacabs.com/?serviceType=p2p&lat=${a.lat}&lng=${a.lng}&pickup_name=${q(a.n)}&drop_lat=${b.lat}&drop_lng=${b.lng}&drop_name=${q(b.n)}`},
 careem:{n:'Careem',at:['dubai'],type:1,read:/\/rides\/booking/,u:()=>'https://www.careem.com/en-ae/rides/'},
 rapido:{n:'Rapido',at:['mumbai'],type:1,u:()=>'https://m.rapido.bike/'}};
let city='mumbai',LIST={},ends={},run=0,state={},fx=0;
chrome.storage.local.get(['city','mk']).then(o=>{if(MID[o.city])$('city').value=city=o.city;load()});
async function load(){if(!LIST[city]){const c=city,j=await(await fetch(`places-${c}.json`)).json();LIST[c]=[...j.p,...j.r].map(x=>({n:x[0],a:j.areas[x[1]]||'',lat:x[2],lng:x[3],c:x[4],k:x[5]||'r',t:' '+norm(x[0])+' ',f:' '+norm(x[0]+' '+(j.areas[x[1]]||'')+(x[5]==='m'||x[5]==='s'?' station':''))+' '}))}}
$('city').onchange=e=>{city=e.target.value;ends={};state={};$('from').value=$('to').value='';chrome.storage.local.set({city});draw();load()};
const KW={x:0,l:0,m:1,v:1,a:1,h:2,g:2,s:2,w:4,b:4},away=(a,b)=>Math.hypot(a.lat-b.lat,(a.lng-b.lng)*.93)*111;
function find(s){const Q=norm(s),w=Q.split(' '),m={lat:MID[city][0],lng:MID[city][1]},hit=[],got=[];if(Q.length<2)return[];
 for(const x of LIST[city]||[]){if(!w.every(y=>x.f.includes(' '+y))||!w.some(y=>x.t.includes(' '+y)))continue;hit.push([(x.t===' '+Q+' '?-2:x.t.startsWith(' '+Q)?0:x.t.includes(' '+Q)?2:4)+(x.k==='r'?3:KW[x.k]||0)+Math.min(2,away(m,x)/20)+(9-x.c)/5,x])}
 for(const[,x]of hit.sort((a,b)=>a[0]-b[0])){if(!got.some(o=>o.t===x.t&&away(o,x)<2))got.push(x);if(got.length>6)break}return got}
async function online(s){try{const m=MID[city],j=await(await fetch(`https://photon.komoot.io/api/?limit=5&lat=${m[0]}&lon=${m[1]}&q=${q(s)}`,{signal:AbortSignal.timeout(6000)})).json();return j.features.map(f=>({n:f.properties.name||f.properties.street||s,a:[f.properties.district,f.properties.city].filter(Boolean).join(', '),lng:f.geometry.coordinates[0],lat:f.geometry.coordinates[1]})).filter(p=>Math.hypot(p.lat-m[0],p.lng-m[1])<1)}catch{return[]}}
for(const id of['from','to']){let t,L=[];const show=l=>{L=l;$(id+'S').innerHTML=l.map((p,i)=>`<button type="button" data-i="${i}">${esc(p.n)}<small>${esc([p.a,p.k==='m'||p.k==='s'?'Station':''].filter(Boolean).join(', '))}</small></button>`).join('')};
 $(id).oninput=()=>{ends[id]=null;const v=$(id).value;show(find(v));clearTimeout(t);if(!L.length&&v.trim().length>3)t=setTimeout(async()=>{const l=await online(v);if($(id).value===v&&!ends[id])show(l)},600)};
 const pick=p=>{ends[id]=p;$(id).value=p.n+(p.a?', '+p.a:'');show([])};$(id+'S').onclick=e=>{const b=e.target.closest('button');if(b)pick(L[b.dataset.i])};
 $(id).onkeydown=e=>{if(e.key==='Enter'){if(L[0]&&!ends[id])pick(L[0]);if(ends.from&&ends.to)$('go').click()}if(e.key==='Escape')show([])}}
const TXT={load:'Opening the website',wait:'Waiting for fares',login:'Sign in on the website window, then choose Try again',type:'Enter the trip in the website window. Fares appear here when they show',human:'The website asked for a check that it is really you. Finish it in the window, or use the app',none:'No fares were shown. Look at the window to see why',done:'Fares read',gone:'The window was closed'};
async function site(id,mine){const S=SITES[id],a=ends.from,b=ends.to,st=state[id]={s:'load',f:[]};draw();
 try{const w=await chrome.windows.create({url:S.u(a,b),focused:false,width:1000,height:800}),tab=w.tabs[0].id;st.w=w.id;let last='',end=Date.now()+(S.type?240000:50000),hit=0;
  while(Date.now()<end&&mine===run&&state[id]===st){await wait(1500);let r;try{r=(await chrome.scripting.executeScript({target:{tabId:tab},func:readPage}))[0]?.result}catch{if(!await chrome.windows.get(w.id).catch(()=>0)){st.s='gone';draw();return}continue}
   if(!r)continue;if(S.read&&!S.read.test(new URL(r.url).pathname))r.fares=[];const k=JSON.stringify(r.fares);
   if(r.human&&!r.fares.length){st.s='human';draw();return}
   if(r.fares.length&&k===last){st.f=r.fares;st.at=Date.now();st.s='done';draw();return}last=k;
   if(r.login&&!r.fares.length){if(++hit>3&&!S.type){st.s='login';draw();return}if(S.type)st.s=S.read?'type':'login'}else{hit=0;st.s=S.type?'type':'wait'}draw()}
  if(mine===run&&state[id]===st){st.s='none';draw()}}catch(e){st.s='none';draw()}}
$('go').onclick=async()=>{if(!ends.from||!ends.to){$('msg').textContent='Choose both places from the list first.';return}$('msg').textContent='';for(const k in state)if(state[k].w)chrome.windows.remove(state[k].w).catch(()=>{});state={};const mine=++run,ids=Object.keys(SITES).filter(i=>SITES[i].at.includes(city));if(city==='dubai')rate();ids.forEach(i=>site(i,mine))};
async function rate(){try{fx=(await(await fetch('https://open.er-api.com/v6/latest/AED')).json()).rates.INR;draw()}catch{}}
function draw(){const ids=Object.keys(state),D=ids.flatMap(i=>state[i].f.map(f=>({...f,i}))).sort((a,b)=>(a.lo+a.hi)-(b.lo+b.hi)),fmt=(v,c)=>(c==='INR'?'₹':c+' ')+v.toLocaleString('en-IN',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}),inr=v=>'₹'+Math.round(v*fx*(1+.035*1.18)).toLocaleString('en-IN');
 $('sites').innerHTML=ids.map(i=>{const s=state[i];return`<div class="r"><div><b>${SITES[i].n}</b><div class="note">${TXT[s.s]}</div></div><div>${s.w&&s.s!=='gone'?`<button data-show="${i}">${s.s==='done'?'Book on '+SITES[i].n:'Show window'}</button> `:''}${['login','none','human','gone','done'].includes(s.s)?`<button data-again="${i}">${s.s==='done'?'Refresh':'Try again'}</button>`:''}</div></div>`}).join('')+(ids.length&&city==='dubai'?'<p class="note">Zed is not here because it has no booking website.</p>':'');
 $('out').innerHTML=D.length?`<h2>Cheapest first</h2>`+D.map((f,n)=>`<div class="r ${n?'':'best'}"><div><b>${esc(norm(f.name).includes(f.i)?f.name:SITES[f.i].n+' '+f.name)}</b><div class="note">${n?'':'<span class="tag">Cheapest</span>, '}read at ${new Date(state[f.i].at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</div></div><div class="p">${esc(fmt(f.lo,f.cur))}${f.hi>f.lo?'–'+f.hi.toLocaleString('en-IN'):''}${f.cur==='AED'&&fx?`<small>${inr(f.lo)} on a card with 3.5% markup</small>`:''}</div></div>`).join(''):''}
document.onclick=e=>{const d=e.target.dataset||{};if(d.show)chrome.windows.update(state[d.show].w,{focused:true}).catch(()=>{state[d.show].s='gone';draw()});if(d.again){const w=state[d.again].w;if(w)chrome.windows.remove(w).catch(()=>{});site(d.again,run)}};
