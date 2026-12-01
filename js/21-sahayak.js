/* ===== 21-sahayak: "पंचतत्व सहायक" in-app voice + text assistant =====
   Rule-based (no AI API, no Twilio/Exotel). Voice = browser Web Speech API (hi-IN / en-IN), text box is the fallback.
   Uses the app's own functions (brDocs, schSlots, schOk, put, addC, go) so every rule of the normal booking form still applies. */
(()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,TTS=window.speechSynthesis;
let isOpen=0,ctx=null,rec=null,live=0,auto=0;const LOG=[];
const say=(h,e)=>S.lang=='hi'?h:e,norm=s=>' '+String(s||'').toLowerCase().replace(/[.,!?।]/g,' ').replace(/\s+/g,' ').trim()+' ',has=(t,w)=>w.some(x=>t.includes(x));
const NUM={'एक':1,ek:1,'दो':2,do:2,'तीन':3,teen:3,'चार':4,char:4,chaar:4,'पांच':5,'पाँच':5,paanch:5,panch:5,'छह':6,'छः':6,chhe:6,'सात':7,saat:7,'आठ':8,aath:8,'नौ':9,nau:9,'दस':10,das:10,'ग्यारह':11,gyarah:11,'बारह':12,barah:12};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const YES=['हाँ','हां','haan',' han ',' yes ',' ok ','ठीक','theek','कर दो','kar do','confirm','सही','sahi'],NO=['नहीं','nahi',' no ','cancel','रद्द'];
const EMER=['सीने में दर्द','chest pain','सांस','saans','breathing','बेहोश','behosh','लकवा','paralysis'];
const WD=[['रविवार','ravivar','sunday','itwar'],['सोमवार','somvar','monday'],['मंगलवार','mangalvar','tuesday'],['बुधवार','budhvar','wednesday'],['गुरुवार','guruvar','thursday','veervar'],['शुक्रवार','shukravar','friday'],['शनिवार','shanivar','saturday']];
const ALIAS={gkp:['गोरखपुर','gorakhpur'],lko:['लखनऊ','lucknow']};
const words=s=>norm(s).trim().split(' ').filter(w=>w.length>2);
const ordIdx=(t,n)=>{for(const w of t.trim().split(' ')){const i=/^\d$/.test(w)?+w-1:['पहला','pehla','first'].includes(w)?0:['दूसरा','doosra','second'].includes(w)?1:['तीसरा','teesra','third'].includes(w)?2:NUM[w]!=null?NUM[w]-1:-1;if(i>=0&&i<n)return i}return-1};

/* ---- parsing helpers ---- */
function pDate(t){const d=new Date();let k=null;
if(has(t,['परसों','parso']))k=2;else if(has(t,[' कल ',' kal ','tomorrow']))k=1;else if(has(t,['आज','aaj','today']))k=0;
if(k!=null){d.setDate(d.getDate()+k);return iso(d)}
let m=t.match(/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);if(m){let y=m[3]?+m[3]:d.getFullYear();if(y<100)y+=2000;const x=new Date(y,+m[2]-1,+m[1]);if(!m[3]&&iso(x)<iso(d))x.setFullYear(y+1);return iso(x)}
m=t.match(/(\d{1,2}) ?(तारीख|tareekh|tarikh|date)/);if(m){const x=new Date(d.getFullYear(),d.getMonth(),+m[1]);if(iso(x)<iso(d))x.setMonth(x.getMonth()+1);return iso(x)}
for(let i=0;i<7;i++)if(WD[i].some(w=>t.includes(w))){const x=new Date();x.setDate(x.getDate()+((i-x.getDay()+7)%7||7));return iso(x)}return null}
function pSlot(t,list){let h=null,mi=0;const mm=t.match(/(\d{1,2})[:.](\d{2})/);if(mm){h=+mm[1];mi=+mm[2]}else{const w=t.trim().split(' ');for(let i=0;i<w.length;i++){const n=/^\d{1,2}$/.test(w[i])?+w[i]:NUM[w[i]];if(n!=null&&(/^(baje|बजे|am|pm)$/.test(w[i+1]||'')||w.length==1)){h=n;break}}}
if(h==null)return null;const eve=has(t,['शाम','sham','pm','dopahar','दोपहर']),mor=has(t,['सुबह','subah',' am ']);if(!mor&&h<12&&(eve||h<8))h+=12;
return list.find(s=>+s.slice(0,2)==h&&(!mi||+s.slice(3,5)==mi))||null}
const pickBr=(t,ask)=>{const B=S.branches;if(B.length==1)return B[0];
let b=B.find(x=>[x.id,...words(x.en).filter(w=>w!='opd'),...(ALIAS[x.id]||[])].some(w=>t.includes(w)));if(b)return b;
if(ask){const i=ordIdx(t,B.length);if(i>=0)return B[i]}return null};
const pickDoc=(L,t,ask)=>{if(L.length==1)return L[0];let d=L.find(x=>words(x.en).filter(w=>w!='dr').some(w=>t.includes(w)));if(d)return d;if(ask){const i=ordIdx(t,L.length);if(i>=0)return L[i]}return null};
const dName=d=>fmtD(d);

/* ---- booking dialogue ---- */
function bookStep(t,start){
if(!S.user){say_('पहले लॉगिन करें, फिर मैं अपॉइंटमेंट बुक कर दूँगा।','Please login first, then I can book your appointment.');close();need();return}
const c=ctx=ctx||{k:'book'},ask=c.ask;c.ask=null;
if(!c.br){const b=pickBr(t,ask=='br');if(b)c.br=b}
if(c.br&&!c.doc){const d=pickDoc(brDocs(c.br),t,ask=='doc');if(d)c.doc=d}
if(!c.date){const d=pDate(t);if(d)c.date=d}
if(c.date&&c.date<iso(new Date())){c.date=null;say_('पिछली तारीख नहीं चल सकती। कोई आगे की तारीख बताइए।','That date is in the past. Please give a future date.');c.ask='date';return}
if(c.br&&c.doc&&c.date&&!c.slot){const r=schSlots(c.br.id,c.doc.id,c.date);
 if(r.err){c.date=null;c.ask='date';return say_(r.err+'। दूसरी तारीख बताइए।',r.err+'. Please pick another date.')}
 const taken=S.appts.filter(a=>a.date==c.date&&a.branch==c.br.id&&a.doctor==c.doc.en&&apS(a)!='Rejected').map(a=>a.slot);c.free=r.list.map(x=>x.s).filter(s=>!taken.includes(s));
 if(!c.free.length){c.date=null;c.ask='date';return say_('इस दिन कोई स्लॉट खाली नहीं है। दूसरी तारीख बताइए।','No free slot that day. Please pick another date.')}
 const s=pSlot(t,c.free);if(s)c.slot=s}
if(c.slot&&ask=='conf'){if(has(t,YES)){return submit(c)}if(has(t,NO)){ctx=null;return say_('ठीक है, अपॉइंटमेंट रद्द।','Okay, booking cancelled.')}}
/* next question */
if(!c.br){c.ask='br';return say_('कौन सी ब्रांच? '+S.branches.map((b,i)=>(i+1)+') '+b.en).join(', '),'Which branch? '+S.branches.map((b,i)=>(i+1)+') '+b.en).join(', '))}
if(!c.doc){c.ask='doc';const L=brDocs(c.br).map((d,i)=>(i+1)+') '+d.en+(+d.fee>0?' (₹'+d.fee+')':'')).join(', ');return say_('कौन से डॉक्टर? '+L,'Which doctor? '+L)}
if(!c.date){c.ask='date';return say_(c.doc.en+' के लिए कौन सी तारीख? (आज, कल, या 15/12)','Which date for '+c.doc.en+'? (today, tomorrow, or 15/12)')}
if(!c.slot){c.ask='slot';const L=c.free.join(', ');return say_('खाली समय: '+L+'। कौन सा समय?','Free times: '+L+'. Which time?')}
c.ask='conf';const fee=+c.doc.fee>0?' · ₹'+c.doc.fee:'';
say_('कन्फर्म करूँ? '+c.br.en+', '+c.doc.en+', '+dName(c.date)+', '+c.slot+fee+'. बोलिए "हाँ" या "नहीं"।','Confirm? '+c.br.en+', '+c.doc.en+', '+dName(c.date)+', '+c.slot+fee+'. Say "yes" or "no".')}
function submit(c){if(coolChk('appt'))return;const m=schOk(c.br.id,c.doc.id,c.date,c.slot);if(m){ctx=null;return say_(m,m)}
coolSet('appt');put('appts',{mobile:S.user.mobile,patient:S.user.name,doctor:c.doc.en,docId:c.doc.id,type:'In-person',branch:c.br.id,loc:bn(c.br.id),date:c.date,slot:c.slot,concern:'(Sahayak voice booking)',fee:+c.doc.fee||0,st:'Pending'});save();ctx=null;
say_('अपॉइंटमेंट की रिक्वेस्ट डॉक्टर को भेज दी गई है। पुष्टि का इंतज़ार करें। "मेरी अपॉइंटमेंट" बोलकर देख सकते हैं।','Appointment request sent to the doctor. Waiting for confirmation. Say "my appointments" to view it.')}

/* ---- other intents ---- */
function findP(t){const stop=['organic','natural','wellness','kit','and','the','pure'];let best=null,sc=0;
[...S.products.map(p=>['p',p]),...S.kits.map(p=>['k',p])].forEach(([k,p])=>{const s=[...words(p.en),...words(p.hi||'')].filter(w=>!stop.includes(w)&&t.includes(w)).length;if(s>sc){sc=s;best=[k,p]}});return best}
function handle(raw){const t=norm(raw);log('u',raw);
if(has(t,['रद्द','cancel','रहने दो','छोड़ो',' stop ',' band '])&&ctx){ctx=null;return say_('ठीक है, रद्द कर दिया।','Okay, cancelled.')}
if(EMER.some(w=>t.includes(w)))return say_(tr('emer'),tr('emer'));
if(ctx&&ctx.k=='book')return bookStep(t);
if(has(t,['english','अंग्रेज़ी','angrezi'])){S.lang='en';save();draw();return say_('','Switched to English.')}
if(has(t,['हिंदी','हिन्दी','hindi'])){S.lang='hi';save();draw();return say_('हिंदी चालू।','')}
if(has(t,['मेरी अपॉइंटमेंट','meri appointment','my appointment','mere appointment'])){if(!S.user){close();need();return}go('mine','appts');close();return say_('आपकी अपॉइंटमेंट खोल दी।','Opened your appointments.')}
if(has(t,['बुक','book','अपॉइंटमेंट','appointment','मिलना','दिखाना','dikhana','परामर्श','consult'])){ctx=null;return bookStep(t,1)}
const p=findP(t);
if(p&&has(t,['जोड़','jod','डाल','dal ','add','खरीद','kharid','buy','चाहिए','chahiye','मंगवा','mangwa','order'])){const[k,x]=p;let v=0;if(k=='p'&&x.vars.length>1){const j=x.vars.findIndex(q=>t.includes(String(q.s).toLowerCase()));if(j>=0)v=j}
addC(k,x.id,v);const pr=k=='p'?ep(x,x.vars[v]).price:x.price;return say_((x.hi||x.en)+' कार्ट में जोड़ दिया (₹'+pr+')। "कार्ट खोलो" बोलिए।',x.en+' added to cart (₹'+pr+'). Say "open cart".')}
if(has(t,['ऑर्डर','order'])&&has(t,['कहाँ','kahan','status','स्टेटस','मेरा','mera','my','track','कब','kab'])){if(!S.user){close();need();return}const L=[...mine('orders')].sort((a,b)=>(b.ts||0)-(a.ts||0));
return L.length?say_('आपके '+L.length+' ऑर्डर हैं। सबसे ताज़ा ऑर्डर की स्थिति: '+(L[0].st||'Placed')+'।','You have '+L.length+' orders. Latest order status: '+(L[0].st||'Placed')+'.'):say_('अभी कोई ऑर्डर नहीं मिला।','No orders found yet.')}
if(has(t,['कार्ट','cart'])){go('cart');close();return say_('कार्ट खोल दिया।','Opened cart.')}
if(has(t,['फीस','fee','डॉक्टर','doctor','पता','address','कहाँ','where','location','टाइमिंग','timing'])){
return say_(S.branches.map(b=>b.en+(b.addr?' ('+b.addr+')':'')+': '+(brDocs(b).map(d=>d.en+(+d.fee>0?' ₹'+d.fee:'')).join(', ')||'-')).join('। '),S.branches.map(b=>b.en+(b.addr?' ('+b.addr+')':'')+': '+(brDocs(b).map(d=>d.en+(+d.fee>0?' ₹'+d.fee:'')).join(', ')||'-')).join('. '))}
const NAV=[[['डाइट','diet'],['diet'],'डाइट परामर्श खोल दिया।','Opened diet consultation.'],[['किट','kit'],['kits'],'वेलनेस किट खोल दिए।','Opened wellness kits.'],[['ऑर्गेनिक','organic','दुकान','shop','प्रोडक्ट','product'],['shop'],'ऑर्गेनिक प्रोडक्ट खोल दिए।','Opened organic products.'],[['स्वास्थ्य','वेलनेस','wellness','बीमारी','health','disease'],['dis'],'वेलनेस सेक्शन खोल दिया।','Opened wellness section.'],[['अकाउंट','account','प्रोफाइल'],['acct'],'अकाउंट खोल दिया।','Opened account.'],[['होम','home'],['home'],'होम पर आ गए।','Back to home.']];
for(const[k,r,h,e]of NAV)if(has(t,k)){go(...r);close();return say_(h,e)}
if(p){const[k,x]=p;go(k=='k'?'kit':'prod',x.id);close();return say_((x.hi||x.en)+' खोल दिया।','Opened '+x.en+'.')}
say_('मैं अपॉइंटमेंट बुक करना, डॉक्टर की फीस, ऑर्डर की स्थिति और कार्ट में सामान जोड़ना कर सकता हूँ। बीमारी की सलाह के लिए कृपया डॉक्टर से अपॉइंटमेंट लें। बोलिए: "कल शाम 5 बजे अपॉइंटमेंट बुक करो"।','I can book appointments, show doctor fees, check order status and add items to cart. For health advice please book a doctor. Try: "book appointment tomorrow 5 pm".')}

/* ---- UI ---- */
function say_(h,e,noLog){const m=S.lang=='hi'?h:e;if(!m)return;log('a',m);if(!noLog)speak(m)}
function log(w,m){LOG.push({w,m});if(LOG.length>30)LOG.shift();paint()}
function speak(m){if(!TTS||!isOpen)return;try{TTS.cancel();const u=new SpeechSynthesisUtterance(m);u.lang=S.lang=='hi'?'hi-IN':'en-IN';u.onend=()=>{if(auto&&ctx&&ctx.ask&&isOpen)listen()};TTS.speak(u)}catch(e){}}
function listen(){if(!SR)return toast(say('इस ब्राउज़र में आवाज़ नहीं चलती, कृपया टाइप करें','Voice not supported here, please type'));try{TTS&&TTS.cancel();rec=new SR();rec.lang=S.lang=='hi'?'hi-IN':'en-IN';rec.interimResults=false;rec.onstart=()=>{live=1;paint()};rec.onend=()=>{live=0;paint()};rec.onerror=e=>{live=0;auto=0;paint();if(e.error=='not-allowed')toast(say('माइक की अनुमति दें','Allow microphone permission'))};rec.onresult=e=>{auto=1;handle(e.results[0][0].transcript)};rec.start()}catch(e){live=0}}
function paint(){const b=document.getElementById('shBody');if(!b)return;b.innerHTML=LOG.map(x=>`<div class="shm ${x.w}">${esc(x.m).replace(/\n/g,'<br>')}</div>`).join('');b.scrollTop=b.scrollHeight;const m=document.getElementById('shMic');if(m)m.classList.toggle('on',!!live)}
function chips(){return(S.lang=='hi'?[['अपॉइंटमेंट बुक करो'],['डॉक्टर की फीस'],['मेरे ऑर्डर कहाँ हैं'],['कार्ट खोलो']]:[['Book appointment'],['Doctor fees'],['Where is my order'],['Open cart']]).map(c=>`<button type="button" data-q="${esc(c[0])}">${esc(c[0])}</button>`).join('')}
function openS(){if(isOpen)return;isOpen=1;let s=document.getElementById('shSheet');if(!s){s=document.createElement('div');s.id='shSheet';document.body.appendChild(s)}
s.innerHTML=`<div class="shBox"><div class="shH"><b>🎙 ${say('पंचतत्व सहायक','Panchtatva Sahayak')}</b><button type="button" id="shX" aria-label="close">✕</button></div><div id="shBody"></div><div class="shC">${chips()}</div><form id="shF"><button type="button" id="shMic" aria-label="mic">🎙</button><input id="shI" autocomplete="off" placeholder="${say('बोलिए या यहाँ लिखिए…','Speak or type here…')}"><button class="btn sm">➤</button></form></div>`;
s.style.display='flex';if(!LOG.length)log('a',say('नमस्ते! मैं पंचतत्व सहायक हूँ। माइक दबाकर बोलिए या लिखिए: अपॉइंटमेंट बुक करना, डॉक्टर की फीस, ऑर्डर की स्थिति, कार्ट में सामान।','Namaste! I am Panchtatva Sahayak. Tap the mic or type: book appointment, doctor fees, order status, add items to cart.'));paint();
document.getElementById('shX').onclick=close;s.onclick=e=>{if(e.target==s)close()};
document.getElementById('shMic').onclick=()=>{live&&rec?rec.stop():(auto=1,listen())};
document.getElementById('shF').onsubmit=e=>{e.preventDefault();const i=document.getElementById('shI');if(i.value.trim()){auto=0;handle(i.value);i.value=''}};
s.querySelectorAll('.shC button').forEach(b=>b.onclick=()=>{auto=0;handle(b.dataset.q)})}
function close(){isOpen=0;auto=0;try{TTS&&TTS.cancel();rec&&rec.abort()}catch(e){}const s=document.getElementById('shSheet');if(s)s.style.display='none'}
function fab(){let f=document.getElementById('shFab');const show=!S.staffUser&&(S.user||S.guest);
if(!f){f=document.createElement('button');f.id='shFab';f.type='button';f.onclick=openS;document.body.appendChild(f)}
f.innerHTML='🎙<span>'+say('सहायक','Sahayak')+'</span>';f.style.display=show&&!isOpen?'flex':'none'}
const _d=draw;draw=function(){_d.apply(this,arguments);try{fab()}catch(e){}};
OPT.sahayak=openS;
})();
