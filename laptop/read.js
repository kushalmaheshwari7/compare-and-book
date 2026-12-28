// Runs inside a cab website's tab. It only reads what is on the screen: it never clicks, types or books.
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
