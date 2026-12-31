// Cab fares for Scriptable (iPhone). Version 6.
// Opens your cab page and reads the fares Uber, Ola, Careem and Rapido show you, in web windows on this phone.
// You sign in on the cab websites themselves. This never sees passwords, never books, and sends fares nowhere.
const HOME='https://kushalmaheshwari7.github.io/compare-and-book/',V=6,q=encodeURIComponent,timers=new Set();
const wait=ms=>new Promise(r=>{const t=Timer.schedule(ms,false,()=>{timers.delete(t);r()});timers.add(t)});
const ub=p=>q(JSON.stringify({latitude:p.lat,longitude:p.lng,addressLine1:p.n,addressLine2:p.a||''}));
const SITES={
 uber:{n:'Uber',u:(a,b)=>`https://m.uber.com/go/product-selection?pickup=${ub(a)}&drop%5B0%5D=${ub(b)}`},
 ola:{n:'Ola',u:(a,b)=>`https://book.olacabs.com/?serviceType=p2p&lat=${a.lat}&lng=${a.lng}&pickup_name=${q(a.n)}&drop_lat=${b.lat}&drop_lng=${b.lng}&drop_name=${q(b.n)}`},
 careem:{n:'Careem',type:1,read:/^https:\/\/www\.careem\.com\/[^?#]*\/rides\/booking/,u:()=>'https://www.careem.com/en-ae/rides/'},
 rapido:{n:'Rapido',u:(a,b)=>`https://m.rapido.bike/unup-home/seo/${q(a.say||a.n)}/${q(b.say||b.n)}?version=v3`}};
// Grocery sites. Each is opened once per search, in your own session
const SHOPS={blinkit:['Blinkit','https://blinkit.com/','s/?q='],zepto:['Zepto','https://www.zepto.com/','search?query='],instamart:['Instamart','https://www.swiggy.com/instamart/','search?custom_back=true&query='],bigbasket:['BigBasket','https://www.bigbasket.com/','ps/?q='],dmart:['DMart','https://www.dmart.in/','search?searchTerm='],jiomart:['JioMart','https://www.jiomart.com/','search?q='],flipkart:['Flipkart Minutes','https://www.flipkart.com/','search?marketplace=HYPERLOCAL&q=']};
// Copies the text of each product card with a price. The page does the matching. Never clicks or buys
function readShop(){const rs=/(₹|\bRs\.?)\s?\d/,out=[],seen=new Set(),kids=e=>{const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),o=[];while(w.nextNode()&&o.length<18){const n=w.currentNode,x=n.textContent.replace(/\s+/g,' ').trim(),p=n.parentElement;if(!x||!p||/^(script|style|noscript)$/i.test(p.tagName))continue;let k=0;for(let y=p;y&&y!==e.parentElement;y=y.parentElement)if(/line-through/.test(getComputedStyle(y).textDecorationLine||getComputedStyle(y).textDecoration)){k=1;break}o.push([x.slice(0,120),k])}return o};
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(w.nextNode()&&out.length<30){const t=w.currentNode.textContent,p=w.currentNode.parentElement;if(!p||/^(script|style|noscript)$/i.test(p.tagName)||!/₹|\bRs\b|^\s*\d+\s*$/.test(t)||!rs.test((p.parentElement||p).textContent))continue;let e=p;for(let i=0;i<9&&e&&e!==document.body;i++,e=e.parentElement){if(!e.querySelector('img,picture,[style*="background-image"]'))continue;const l=e.textContent.replace(/(₹|Rs\.?)\s?[\d.,]+/g,'').replace(/[^a-zA-Z]/g,'');if(l.length<8)continue;if(!seen.has(e)&&e.textContent.length<700){seen.add(e);const a=e.closest('a[href]')||e.querySelector('a[href]');out.push({t:kids(e),h:a?a.href:''})}break}}
 const x=(document.body.innerText||'').slice(0,3000);return{cards:out,url:location.href,human:/verify (that )?you are (a )?human|are you a robot|captcha|access denied|unusual traffic|request blocked/i.test(x+document.title),place:/(select|set|enter|choose|detect|confirm|change).{0,24}(location|address|pin ?code|area)|deliver(y|ing)? (to|location)/i.test(x)}}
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
let job=null,run=0,kept={},given=null,finding=null;
try{const f=JSON.parse(args.queryParameters.pick||'null');if(f&&typeof f.q==='string')finding={w:'to',q:f.q,lat:f.lat,lng:f.lng}}catch(e){}
try{const g=JSON.parse(args.queryParameters.trip||'null');if(g&&ok(g.to)&&typeof g.city==='string')given={t:'trip',city:g.city,to:g.to,from:ok(g.from)?g.from:null}}catch(e){} // a trip handed over by the page's own icon
const look=async w=>{try{const r=JSON.parse(await w.evaluateJavaScript(readPage+';JSON.stringify(readPage())'));return r}catch(e){return null}};

// One hidden window for one site: load it once, wait for fares, stop at a sign-in or a human check
async function hidden(id,j,mine){const w=new WebView(),end=Date.now()+45000;let last='',login=0;w.loadURL(SITES[id].u(j.from,j.to)).catch(()=>{});
 while(Date.now()<end&&mine===run){await wait(1000);const r=await look(w);if(!r)continue;const k=JSON.stringify(r.fares);if(r.fares.length){if(k===last){let m;if(id==='rapido')try{m=JSON.parse(await w.evaluateJavaScript(`JSON.stringify([...document.querySelectorAll('input')].map(e=>e.value.trim()).filter(v=>v.length>5).slice(0,2))`))}catch(e){}return{f:r.fares,m}}last=k;continue}if(r.human)return{need:'check'};if(r.login){if(++login>3)return{need:'login'}}else login=0}
 return{need:'none'}}

// A strip with a Back button, shown over a website while it is open in this window. Returns what was tapped and the address
const strip=(w,text,use,top)=>w.evaluateJavaScript(`(()=>{let b=document.getElementById('cabBar');if(!b){b=document.createElement('div');b.id='cabBar';b.style.cssText='position:fixed;left:0;right:0;${top?'top:0;padding:10px 12px':'bottom:0;padding:10px 12px 30px'};z-index:2147483647;background:#ffcf12;color:#17160f;font:600 16px system-ui;display:flex;gap:10px;align-items:center;box-sizing:border-box';for(const n of['back','text','use']){const e=document.createElement(n==='text'?'div':'button');e.id='cab-'+n;if(n==='text')e.style.cssText='flex:1;min-width:0';else{e.style.cssText='min-height:44px;padding:0 14px;border:2px solid #17160f;border-radius:10px;font:inherit;color:'+(n==='use'?'#fff':'#17160f')+';background:'+(n==='use'?'#17160f':'#fff');e.onclick=()=>{window.__cabGo=n}}b.append(e)}document.documentElement.append(b);document.getElementById('cab-back').textContent='Back'}const t=document.getElementById('cab-text'),u=document.getElementById('cab-use');if(t.textContent!==${JSON.stringify(text)})t.textContent=${JSON.stringify(text)};u.textContent=${JSON.stringify(use||'')};u.style.display=${use?"''":"'none'"};const g=window.__cabGo||'';window.__cabGo='';return JSON.stringify({g,u:location.href})})()`).then(JSON.parse).catch(()=>null);

// Find a place on Apple Maps' own website. You search and tap; only the address of the place you confirm is read
async function find(w,f,up){const at=isFinite(f.lat)&&isFinite(f.lng)?`&center=${f.lat},${f.lng}`:'';w.loadURL(`https://maps.apple.com/search?query=${q(f.q)}${at}`).catch(()=>{});let name='',url='';
 while(up()){await wait(500);const r=await strip(w,name?name:'Tap the place you want',name?'Use this':'',true);if(!r)continue;if(r.g==='back')return'';if(r.g==='use'&&url)return expand(url);
  const p=/^https:\/\/maps\.apple\.com\/place\?/.test(r.u)&&/[?&](coordinate|place-id)=/.test(r.u);url=p?r.u:'';name=p?((/[?&]name=([^&]*)/.exec(r.u)||[])[1]||''):'';try{name=decodeURIComponent(name.replace(/\+/g,' '))}catch(e){}if(p&&!name)name='This place'}return''}

// Sign in, or type the trip where a site takes no link, in the same window
async function visit(w,id,up){if(SHOPS[id]){w.loadURL(SHOPS[id][1]).catch(()=>{});while(up()){await wait(600);const r=await strip(w,`Set your address on ${SHOPS[id][0]}`,'Done');if(r&&r.g)return}return}
 const S=SITES[id],trip=job,none={lat:0,lng:0,n:''};w.loadURL(S.u(trip?trip.from:none,trip?trip.to:none)).catch(()=>{});if(S.type&&trip)Pasteboard.copyString(trip.to.n);let last='',done=false;
 while(up()){await wait(700);const r=await strip(w,done?`${S.n} fares read`:S.type?'Enter your trip. The destination is copied':`Sign in to ${S.n}, then wait for fares`,done?'Show':'');if(!r)continue;if(r.g)return;if(done)continue;
  const x=await look(w);if(!x||!x.fares.length||S.read&&!S.read.test(x.url))continue;const k=JSON.stringify(x.fares);if(k!==last){last=k;continue}if(trip)kept[id]={k:trip.k,f:x.fares,at:Date.now()};done=true}}

// A place shared or pasted from Google Maps or Apple Maps. Short links are followed to the full link, which holds the position
const MAPS=/^https:\/\/(maps\.app\.goo\.gl\/|goo\.gl\/maps\/|maps\.apple(\.com)?[\/?]|(www|maps)\.google\.[a-z.]{2,6}[\/?])/i;
const linkIn=t=>(String(t||'').match(/https:\/\/[^\s"<>]+/g)||[]).find(u=>MAPS.test(u))||'';
const placed=u=>{let s=u;for(let i=0;i<3;i++)try{s=decodeURIComponent(s)}catch(e){}return/!3d-?\d+\.\d+!4d|[?&](q|query|ll|coordinate|destination)=(loc:)?-?\d+\.\d+,|\/place\/[^?]*@-?\d+\.\d+,/.test(s)};
async function expand(t){const u=linkIn(t);if(!u||placed(u))return u;let r=u;try{const g=new Request(u);g.timeoutInterval=12;const h=await g.loadString();r=g.response.url||u;const a=/^https:\/\/maps\.apple(\.com)?\//.test(r)&&/"placeInfo":\{"center":\{"lat":(-?\d+\.\d+),"lng":(-?\d+\.\d+)\}/.exec(h);if(a&&!placed(r)){const n=(/<title>([^<]*?)( in [^<]*)? - Apple Maps/.exec(h)||[])[1]||'Pinned place';return`https://maps.apple.com/place?coordinate=${a[1]},${a[2]}&name=${q(n.replace(/&amp;/g,'&').replace(/&#x27;|&#39;/g,"'"))}`}}catch(e){}const c=/^https:\/\/(consent\.|www\.)?google\.[^?]*(sorry|\/m|\/ml)[^?]*\?(?:.*&)?continue=(.+)/.exec(r);if(c)try{r=linkIn(decodeURIComponent(c[3]))||r}catch(e){}if(placed(r))return r;
 const w=new WebView();w.loadURL(r).catch(()=>{});for(let i=0;i<10;i++){await wait(1000);try{const h=await w.evaluateJavaScript('location.href');if(placed(h))return h}catch(e){}}return r}
let shared=[args.queryParameters.place,...(args.urls||[]),...(args.plainTexts||[])].map(linkIn).find(Boolean)||'';

const buy=args.queryParameters.shop;
async function main(){const w=new WebView();let page=buy?HOME+'groceries.html#'+q(buy):HOME;await w.loadURL(page);let open=true,at=null,away=false;const up=()=>open;
 const tell=m=>w.evaluateJavaScript(`window.postMessage({cabScript:${JSON.stringify(m)}},location.origin);0`).catch(()=>{});
 const follow=async(w,t)=>{await tell({t:'linking',w});await tell({t:'linked',w,url:await expand(t)})};
 const hello=async()=>{await w.evaluateJavaScript(BRIDGE);await tell({t:'ready',v:V});if(given){await tell(given);given=null}if(shared){const s=shared;shared='';follow('to',s)}if(at)await tell(at)};
 const home=async()=>{for(let i=0;i<3;i++)try{await w.loadURL(page);break}catch(e){await wait(1500)}await hello();away=false};
 const pick=async f=>{page=HOME;away=true;run++;const u=await find(w,f,up);if(!up())return;await home();if(u)await tell({t:'linked',w:f.w,url:u})};
 const go=async id=>{page=SHOPS[id]?HOME+'groceries.html':HOME;away=true;run++;await visit(w,id,up);if(up())await home()};
 await hello();const shut=w.present(true).then(()=>{open=false});if(finding){const f=finding;finding=null;pick(f)}
 Location.setAccuracyToHundredMeters();Location.current().then(l=>{at={t:'here',lat:l.latitude,lng:l.longitude};return away?0:tell(at)}).catch(()=>{});
 // Rapido searches by name, so give it a street and area when the start is a position
 const named=async(p,city)=>{let n=p.n;if(/^(my location|pinned place|this place)$/i.test(n))try{const x=(await Location.reverseGeocode(p.lat,p.lng))[0]||{};n=[x.name,x.subLocality].filter((v,i,a)=>v&&a.indexOf(v)===i).join(', ')||n}catch(e){}return n.toLowerCase().includes(city.toLowerCase())?n:n+', '+city};
 async function shop(m){const ids=(m.ids||[]).filter(i=>SHOPS[i]).slice(0,7),text=String(m.q||'').slice(0,80);if(!ids.length||!text)return;const mine=++run;await tell({t:'shopping',q:text,ids});
  const one=async id=>{const S=SHOPS[id],v=new WebView(),end=Date.now()+30000;let last=-1,need='none';v.loadURL(S[1]+S[2]+q(text)).catch(()=>{});while(Date.now()<end&&mine===run){await wait(1200);let x;try{x=JSON.parse(await v.evaluateJavaScript(readShop+';JSON.stringify(readShop())'))}catch(e){continue}if(x.human){need='check';break}if(x.cards.length){if(x.cards.length===last)return tell({t:'shop',q:text,id,cards:x.cards});last=x.cards.length}else need=x.place?'place':'none'}if(mine===run)await tell({t:'shop',q:text,id,need})};
  const L=[...ids];await Promise.all([0,1,2].map(async()=>{while(L.length&&mine===run)await one(L.shift())}));if(mine===run)await tell({t:'shopped',q:text})}
 async function start(m){const ids=(m.ids||[]).filter(i=>SITES[i]);if(!ids.length||!ok(m.from)||!ok(m.to))return;job={k:m.k,from:m.from,to:m.to};if(ids.includes('rapido')){const c=String(m.city||'');job.from.say=await named(m.from,c);job.to.say=await named(m.to,c)}const j=job,mine=++run,need={};await tell({t:'busy',k:j.k,ids:ids.filter(i=>!SITES[i].type)});
  await Promise.all(ids.map(async id=>{const old=kept[id];const r=old&&old.k===j.k&&(SITES[id].type||Date.now()-old.at<6e4)?{f:old.f}:SITES[id].type?{need:'type'}:await hidden(id,j,mine);if(mine!==run)return;if(r.need)need[id]=r.need;else{if(r.m)await tell({t:'matched',k:j.k,m:r.m});await tell({t:'fares',part:1,k:j.k,ids:[id],res:{[id]:{f:r.f}}})}}));
  if(mine===run)await tell({t:'done',k:j.k,need})}
 while(open){await wait(300);if(away)continue;let l;try{l=await w.evaluateJavaScript('window.__cab?JSON.stringify(window.__cab.splice(0)):""')}catch(e){continue}
  if(away)continue;if(!l){try{await hello()}catch(e){}continue}
  for(const m of JSON.parse(l)){if(m.t==='start')start(m);if(m.t==='link'&&(m.w==='to'||m.w==='from'))follow(m.w,m.url);if(m.t==='shop')shop(m);if(m.t==='want'&&(SITES[m.id]||SHOPS[m.id])){go(m.id);break}if(m.t==='pick'&&(m.w==='to'||m.w==='from')){pick({w:m.w,q:String(m.q||''),lat:+m.lat,lng:+m.lng});break}if(m.t==='open'&&/^[a-z][a-z0-9.+-]*:/i.test(m.url)&&!/^(javascript|file|data|scriptable|shortcuts):/i.test(m.url))Safari.open(m.url)}}
 await shut;run++}

await main();
Script.complete();
