// ==UserScript==
// @name         Live cab fares
// @namespace    compare-and-book
// @version      1.2.0
// @description  Reads the fares Uber, Careem, Ola and Rapido show you and lists them on your cab page. It never clicks, books or sees passwords.
// @match        https://kushalmaheshwari7.github.io/compare-and-book/*
// @match        https://m.uber.com/*
// @match        https://auth.uber.com/*
// @match        https://www.careem.com/*
// @match        https://book.olacabs.com/*
// @match        https://m.rapido.bike/*
// @updateURL    https://kushalmaheshwari7.github.io/compare-and-book/live-fares.user.js
// @downloadURL  https://kushalmaheshwari7.github.io/compare-and-book/live-fares.user.js
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.deleteValue
// @inject-into  content
// @run-at       document-end
// @noframes
// ==/UserScript==
(async()=>{
'use strict';
const HOME='https://kushalmaheshwari7.github.io/compare-and-book/',q=encodeURIComponent,wait=ms=>new Promise(r=>setTimeout(r,ms));
const ub=p=>q(JSON.stringify({latitude:p.lat,longitude:p.lng,addressLine1:p.n,addressLine2:p.a||''}));
const SITES={
 uber:{n:'Uber',h:/^(m|auth)\.uber\.com$/,u:(a,b)=>`https://m.uber.com/go/product-selection?pickup=${ub(a)}&drop%5B0%5D=${ub(b)}`},
 // Careem: the trip is typed on its site, and only its booking screen is read, not advertised prices
 careem:{n:'Careem',h:/^www\.careem\.com$/,type:1,read:/\/rides\/booking/,u:()=>'https://www.careem.com/en-ae/rides/'},
 ola:{n:'Ola',h:/^book\.olacabs\.com$/,u:(a,b)=>`https://book.olacabs.com/?serviceType=p2p&lat=${a.lat}&lng=${a.lng}&pickup_name=${q(a.n)}&drop_lat=${b.lat}&drop_lng=${b.lng}&drop_name=${q(b.n)}`},
 rapido:{n:'Rapido',h:/^m\.rapido\.bike$/,type:1,u:()=>'https://m.rapido.bike/'}};
const load=async()=>{const j=await GM.getValue('job',null);return j&&Date.now()-j.at<9e5?j:null},save=j=>GM.setValue('job',j);
const ok=p=>p&&isFinite(p.lat)&&isFinite(p.lng)&&typeof p.n==='string';

if(location.href.startsWith(HOME)){
 const say=m=>window.postMessage({cabScript:m},location.origin);
 window.addEventListener('message',async e=>{const m=e.source===window&&e.origin===location.origin&&e.data&&e.data.cabPage;if(!m)return;
  if(m.t==='hi')say({t:'ready',v:2});
  if(m.t==='start'){const ids=(m.ids||[]).filter(i=>SITES[i]);if(!ids.length||!ok(m.from)||!ok(m.to))return;await save({at:Date.now(),k:m.k,from:m.from,to:m.to,ids,i:0,res:{},back:{}});location.href=SITES[ids[0]].u(m.from,m.to)}
  if(m.t==='got')await GM.deleteValue('job')});
 say({t:'ready',v:2});const j=await load();if(j&&(j.i>=j.ids.length||j.stop))say({t:'fares',k:j.k,res:j.res,ids:j.ids});return}

const job=await load(),id=job&&!job.stop&&job.ids[job.i];if(!id||!SITES[id].h.test(location.hostname))return; // no search running: leave the site alone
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
const S=SITES[id];let over=false;
const box=document.createElement('div'),sh=box.attachShadow({mode:'closed'});box.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:2147483647';
const bar=document.createElement('div'),txt=document.createElement('span'),btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='font:600 16px system-ui;min-height:44px;padding:0 14px;border-radius:8px;border:1.5px solid #17160f;background:#fff;color:#17160f';b.onclick=f;return b};
bar.style.cssText='display:flex;gap:8px;align-items:center;background:#ffcf12;color:#17160f;font:600 16px/1.3 system-ui;padding:12px 12px calc(12px + env(safe-area-inset-bottom))';txt.style.cssText='flex:1';txt.setAttribute('role','status');
const next=async f=>{if(over)return;over=true;if(f)job.res[id]={at:Date.now(),f};job.i++;await save(job);const n=job.ids[job.i];location.href=n?SITES[n].u(job.from,job.to):HOME};
if(S.type)bar.append(txt,btn('Copy place',()=>navigator.clipboard.writeText(job.to.n).catch(()=>{})));else bar.append(txt);bar.append(btn('Skip',()=>next()),btn('Stop',async()=>{if(over)return;over=true;job.stop=true;await save(job);location.href=HOME}));sh.append(bar);document.documentElement.append(box);
const tell=t=>{if(txt.textContent!==t)txt.textContent=t};tell(`Reading ${S.n} fares, ${job.i+1} of ${job.ids.length}`);
let last='',t0=Date.now(),idle=0;
while(!over&&Date.now()-t0<6e5){await wait(1200);const r=readPage();if(S.read&&!S.read.test(location.pathname))r.fares=[];const k=JSON.stringify(r.fares);
 if(r.fares.length){if(k===last)return next(r.fares);last=k;continue}
 if(r.human){tell(`${S.n} wants to check it is you. Finish that, or skip.`);continue}
 if(r.login&&!S.type){idle=0;tell(`Sign in to ${S.n}. Fares are read after that.`);continue}
 if(id==='uber'&&!/product-selection/.test(location.pathname)&&location.hostname==='m.uber.com'&&!job.back.uber&&++idle>3){job.back.uber=1;await save(job);location.href=S.u(job.from,job.to);return}
 tell(S.type?`Enter your trip to ${job.to.n}, and sign in if asked. Fares are read when they show.`:Date.now()-t0>25e3?`No ${S.n} fares yet. Wait, or skip.`:`Reading ${S.n} fares, ${job.i+1} of ${job.ids.length}`)}
})();
