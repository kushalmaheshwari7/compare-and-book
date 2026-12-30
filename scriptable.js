// Cab fares for Scriptable (iPhone). Version 5.
// Opens your cab page and reads the fares Uber, Ola, Careem and Rapido show you, in web windows on this phone.
// You sign in on the cab websites themselves. This never sees passwords, never books, and sends fares nowhere.
const HOME='https://kushalmaheshwari7.github.io/compare-and-book/',V=5,q=encodeURIComponent,timers=new Set();
const wait=ms=>new Promise(r=>{const t=Timer.schedule(ms,false,()=>{timers.delete(t);r()});timers.add(t)});
const ub=p=>q(JSON.stringify({latitude:p.lat,longitude:p.lng,addressLine1:p.n,addressLine2:p.a||''}));
const SITES={
 uber:{n:'Uber',u:(a,b)=>`https://m.uber.com/go/product-selection?pickup=${ub(a)}&drop%5B0%5D=${ub(b)}`},
 ola:{n:'Ola',u:(a,b)=>`https://book.olacabs.com/?serviceType=p2p&lat=${a.lat}&lng=${a.lng}&pickup_name=${q(a.n)}&drop_lat=${b.lat}&drop_lng=${b.lng}&drop_name=${q(b.n)}`},
 careem:{n:'Careem',type:1,read:/^https:\/\/www\.careem\.com\/[^?#]*\/rides\/booking/,u:()=>'https://www.careem.com/en-ae/rides/'},
 rapido:{n:'Rapido',type:1,u:()=>'https://m.rapido.bike/'}};
function readPage(){
 const money=/(?:₹|\bRs\.?|\bINR|\bAED|\bDhs?\.?)\s*(\d{1,3}(?:,\d{2,3})+(?:\.\d{1,2})?|\d{1,5}(?:\.\d{1,2})?)(?:\s*[-–—]\s*(?:₹|Rs\.?|INR|AED|Dhs?\.?)?\s*(\d{1,3}(?:,\d{2,3})+(?:\.\d{1,2})?|\d{1,5}(?:\.\d{1,2})?))?/;
 const num=t=>parseFloat(t.replace(/,/g,'')),flat=innerWidth<50,seen=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return(flat?e.getClientRects().length>0:r.width>0&&r.height>0)&&c.visibility!=='hidden'&&+c.opacity>0};
 const struck=e=>{for(let i=0;e&&i<4;i++,e=e.parentElement)if(/line-through/.test(getComputedStyle(e).textDecorationLine)||/^(S|DEL|STRIKE)$/.test(e.tagName))return true;return false};
 const notFare=/\boff\b|\bsav(e|ing)|wallet|balance|credit|cashback|promo|coupon|discount|\btip\b|toll|minimum|\bper\b|\/\s?km|earn|cancel/i;
 const notName=/^\d|\bmins?\b|\baway\b|\bseats?\b|drop.?off|\b(am|pm)\b|^(fastest|cheapest|faster|popular|recommended|new|select|book|request|choose|confirm|continue|login|sign up)\b|₹|\bAED\b|\bRs\b/i;
 const lines=e=>{const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),o=[];while(w.nextNode()){const x=w.currentNode.data.trim(),q=w.currentNode.parentElement;if(x&&!/^(SCRIPT|STYLE|NOSCRIPT)$/.test(q.tagName)&&seen(q))o.push(x)}return o},txt=document.body?document.body.innerText:'';
 const out={},cur=/₹|\bRs\b|\bINR\b/.test(txt)?'INR':'AED';
 for(const e of document.body?document.body.querySelectorAll('*'):[]){
  const own=e.innerText||'';if(own.length>60||!money.test(own)||[...e.children].some(c=>money.test(c.innerText||''))||!seen(e)||struck(e)||notFare.test(own))continue;
  const m=own.match(money),lo=num(m[1]),hi=m[2]?num(m[2]):lo;if(!(lo>=5))continue;
  let p=e,name='',row=e;for(let i=0;i<9&&p&&!name;i++,p=p.parentElement){const L=lines(p);if(L.join(' ').length>400)break;row=p;name=L.find(x=>/[A-Za-z]{2}/.test(x)&&x.length<32&&!notName.test(x)&&!notFare.test(x))||''}
  if(!name)continue;const k=name.toLowerCase();if(!out[k]||lo<out[k].lo){const was=[...row.querySelectorAll('*')].filter(x=>!x.children.length&&money.test(x.textContent)&&struck(x)).map(x=>num(x.textContent.match(money)[1])).find(v=>v>lo),offer=lines(row).find(x=>x.length<48&&/\d+\s?% off|(₹|Rs\.?|AED)\s?\d+ off|(offer|promo|coupon|discount)s? (applied|added)/i.test(x));out[k]={name,lo,hi,cur,...(was?{was}:{}),...(offer?{offer}:{})}}}
 const low=txt.slice(0,6000);
 return{fares:Object.values(out),url:location.href,
  human:/captcha|just a moment|checking your browser|verify (that )?you('| a)re (a )?human|unusual (traffic|activity)|access denied|request(ed url)? was rejected|are you a robot/i.test(low),
  login:/auth\.uber\.com|\/login|verify-phone/i.test(location.href)||/enter (your )?(mobile|phone) number|what's your phone number|log ?in to (see|continue|book)/i.test(low)||/^\s*log ?in\s*$/im.test(low)||/\bLog ?in\b/i.test(low)&&/\bSign ?up\b/i.test(low)}}
const ok=p=>p&&isFinite(p.lat)&&isFinite(p.lng)&&typeof p.n==='string';
const BRIDGE=`if(!window.__cab){window.__cab=[];addEventListener('message',e=>{const m=e.source===window&&e.data&&e.data.cabPage;if(m)__cab.push(m)})};0`;
let job=null,run=0,want='',kept={},given=null;
try{const g=JSON.parse(args.queryParameters.trip||'null');if(g&&ok(g.to)&&typeof g.city==='string')given={t:'trip',city:g.city,to:g.to,from:ok(g.from)?g.from:null}}catch(e){} // a trip handed over by the page's own icon
const look=async w=>{try{const r=JSON.parse(await w.evaluateJavaScript(readPage+';JSON.stringify(readPage())'));return r}catch(e){return null}};

// One hidden window for one site: load it once, wait for fares, stop at a sign-in or a human check
async function hidden(id,j,mine){const w=new WebView(),end=Date.now()+45000;let last='',login=0;w.loadURL(SITES[id].u(j.from,j.to)).catch(()=>{});
 while(Date.now()<end&&mine===run){await wait(1000);const r=await look(w);if(!r)continue;const k=JSON.stringify(r.fares);if(r.fares.length){if(k===last)return{f:r.fares};last=k;continue}if(r.human)return{need:'check'};if(r.login){if(++login>3)return{need:'login'}}else login=0}
 return{need:'none'}}

// A visible window for signing in, or for typing the trip where a site takes no link
async function visible(id){const S=SITES[id],w=new WebView(),trip=job;let open=true,last='',done=false;await w.loadURL(trip?S.u(trip.from,trip.to):S.u({lat:0,lng:0,n:''},{lat:0,lng:0,n:''})).catch(()=>{});if(S.type&&trip)Pasteboard.copyString(trip.to.n);
 const shut=w.present(true).then(()=>{open=false});
 while(open){await wait(1000);if(done)continue;const r=await look(w);if(!r||!r.fares.length||S.read&&!S.read.test(r.url))continue;const k=JSON.stringify(r.fares);if(k!==last){last=k;continue}
  if(trip)kept[id]={k:trip.k,f:r.fares};done=true;try{await w.evaluateJavaScript(`{const d=document.createElement('div');d.textContent='Fares read. Close this window to compare.';d.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:#ffcf12;color:#17160f;font:600 17px system-ui;padding:16px 16px 34px;text-align:center';document.documentElement.append(d)};0`)}catch(e){}}
 await shut}

// A place shared or pasted from Google Maps or Apple Maps. Short links are followed to the full link, which holds the position
const MAPS=/^https:\/\/(maps\.app\.goo\.gl\/|goo\.gl\/maps\/|maps\.apple(\.com)?[\/?]|(www|maps)\.google\.[a-z.]{2,6}[\/?])/i;
const linkIn=t=>(String(t||'').match(/https:\/\/[^\s"<>]+/g)||[]).find(u=>MAPS.test(u))||'';
const placed=u=>{let s=u;for(let i=0;i<3;i++)try{s=decodeURIComponent(s)}catch(e){}return/!3d-?\d+\.\d+!4d|[?&](q|query|ll|coordinate|destination)=(loc:)?-?\d+\.\d+,|\/place\/[^?]*@-?\d+\.\d+,/.test(s)};
async function expand(t){const u=linkIn(t);if(!u||placed(u))return u;let r=u;try{const g=new Request(u);g.timeoutInterval=12;const h=await g.loadString();r=g.response.url||u;const a=/^https:\/\/maps\.apple(\.com)?\//.test(r)&&/"placeInfo":\{"center":\{"lat":(-?\d+\.\d+),"lng":(-?\d+\.\d+)\}/.exec(h);if(a&&!placed(r)){const n=(/<title>([^<]*?)( in [^<]*)? - Apple Maps/.exec(h)||[])[1]||'Pinned place';return`https://maps.apple.com/place?coordinate=${a[1]},${a[2]}&name=${q(n.replace(/&amp;/g,'&').replace(/&#x27;|&#39;/g,"'"))}`}}catch(e){}const c=/^https:\/\/(consent\.|www\.)?google\.[^?]*(sorry|\/m|\/ml)[^?]*\?(?:.*&)?continue=(.+)/.exec(r);if(c)try{r=linkIn(decodeURIComponent(c[3]))||r}catch(e){}if(placed(r))return r;
 const w=new WebView();w.loadURL(r).catch(()=>{});for(let i=0;i<10;i++){await wait(1000);try{const h=await w.evaluateJavaScript('location.href');if(placed(h))return h}catch(e){}}return r}
let shared=[args.queryParameters.place,...(args.urls||[]),...(args.plainTexts||[])].map(linkIn).find(Boolean)||'';

async function main(){const w=new WebView();await w.loadURL(HOME);let open=true,at=null;
 const tell=m=>w.evaluateJavaScript(`window.postMessage({cabScript:${JSON.stringify(m)}},location.origin);0`).catch(()=>{});
 const follow=async(w,t)=>{await tell({t:'linking',w});await tell({t:'linked',w,url:await expand(t)})};
 const hello=async()=>{await w.evaluateJavaScript(BRIDGE);await tell({t:'ready',v:V});if(given){await tell(given);given=null}if(shared){const s=shared;shared='';follow('to',s)}if(at)await tell(at)};
 await hello();const shut=w.present(true).then(()=>{open=false});
 Location.setAccuracyToHundredMeters();Location.current().then(l=>{at={t:'here',lat:l.latitude,lng:l.longitude};return tell(at)}).catch(()=>{});
 async function start(m){const ids=(m.ids||[]).filter(i=>SITES[i]);if(!ids.length||!ok(m.from)||!ok(m.to))return;job={k:m.k,from:m.from,to:m.to};const j=job,mine=++run,need={};await tell({t:'busy',k:j.k,ids:ids.filter(i=>!SITES[i].type)});
  await Promise.all(ids.map(async id=>{const old=kept[id];const r=SITES[id].type?(old&&old.k===j.k?{f:old.f}:{need:'type'}):await hidden(id,j,mine);if(mine!==run)return;if(r.need)need[id]=r.need;else await tell({t:'fares',part:1,k:j.k,ids:[id],res:{[id]:{f:r.f}}})}));
  if(mine===run)await tell({t:'done',k:j.k,need})}
 while(open){await wait(300);let l;try{l=await w.evaluateJavaScript('window.__cab?JSON.stringify(window.__cab.splice(0)):""')}catch(e){continue}
  if(!l){try{await hello()}catch(e){}continue}
  for(const m of JSON.parse(l)){if(m.t==='start')start(m);if(m.t==='link'&&(m.w==='to'||m.w==='from'))follow(m.w,m.url);if(m.t==='want'&&SITES[m.id])want=m.id;if(m.t==='open'&&/^[a-z][a-z0-9.+-]*:/i.test(m.url)&&!/^(javascript|file|data|scriptable|shortcuts):/i.test(m.url))Safari.open(m.url)}}
 await shut;run++}

for(;;){want='';await main();if(!want)break;await visible(want)}
Script.complete();
