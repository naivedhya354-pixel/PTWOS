/* ===== 21-sahayak: "वेदा सहायक" in-app voice + text assistant =====
   Rule-based (no AI API, no Twilio/Exotel). Voice = browser Web Speech API (hi-IN / en-IN), text box is the fallback.
   Uses the app's own functions (brDocs, schSlots, schOk, put, addC, go) so every rule of the normal booking form still applies. */
(()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,TTS=window.speechSynthesis;
const _st=document.createElement('style');_st.textContent='.shBox>.shH,.shBox>.shC,.shBox>#shF{flex:0 0 auto}.shC button{flex:0 0 auto}#shBody{min-height:0;flex:1 1 auto}';document.head.appendChild(_st);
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
if(ask){const i=pickIdx(t,B.length);if(i>=0)return B[i]}
return B.find(x=>[...words(x.en).filter(w=>!['opd','branch'].includes(w)),...(ALIAS[x.id]||[]),...(String(x.id).length>=3&&!/^\d+$/.test(x.id)?[String(x.id).toLowerCase()]:[])].some(w=>t.includes(w)))||null};
const pickDoc=(L,t,ask)=>{if(!L.length)return null;if(L.length==1)return L[0];if(ask){const i=pickIdx(t,L.length);if(i>=0)return L[i]}
const sc=L.map(d=>words(d.en).filter(w=>w!='dr'&&t.includes(w)).length),mx=Math.max(...sc);return mx>0&&sc.filter(x=>x==mx).length==1?L[sc.indexOf(mx)]:null};
const dName=d=>fmtD(d);

/* ---- booking dialogue (step by step, every step has tappable options) ---- */
const pickIdx=(t,n)=>t.trim().split(' ').length<=2?ordIdx(t,n):-1;
const brList=()=>S.branches.map((b,i)=>(i+1)+') '+b.en+' ('+brDocs(b).length+' '+say('डॉक्टर','doctors')+')').join('\n');
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const freeSlots=c=>{const r=schSlots(c.br.id,c.doc.id,c.date);if(r.err)return{err:r.err};
 const T=S.appts.filter(a=>a.date==c.date&&a.branch==c.br.id&&a.doctor==c.doc.en&&apS(a)!='Rejected').map(a=>tmM(a.slot));
 let L=r.list.filter(x=>!T.some(m=>Math.abs(m-tmM(x.s))<r.dur));if(c.date==iso(new Date()))L=L.filter(x=>tmM(x.s)>nowMin());return{list:L}};
function bookStep(t,start){
if(!S.user){say_('पहले लॉगिन करें, फिर मैं अपॉइंटमेंट बुक कर दूँगा।','Please login first, then I can book your appointment.');close();need();return}
const c=ctx=ctx||{k:'book'},ask=c.ask;c.ask=null;c.opts=null;
if(!c.br){const b=pickBr(t,ask=='br');if(b)c.br=b}
if(c.br&&!brDocs(c.br).length){const n=c.br.en;c.br=null;c.doc=null;
 if(!S.branches.some(b=>brDocs(b).length)){ctx=null;return say_('अभी किसी ब्रांच में डॉक्टर नहीं जुड़ा है। कृपया व्हाट्सएप सपोर्ट से संपर्क करें।','No doctor is listed in any branch yet. Please contact WhatsApp support.')}
 c.ask='br';c.opts=S.branches.map((b,i)=>[b.en,String(i+1)]);
 return say_(n+' में अभी कोई डॉक्टर नहीं जुड़ा है। दूसरी ब्रांच चुनिए:\n'+brList(),n+' has no doctor listed yet. Please choose another branch:\n'+brList())}
if(c.br&&!c.doc){const d=pickDoc(brDocs(c.br),t,ask=='doc');if(d)c.doc=d}
if(!c.date){const d=pDate(t);if(d)c.date=d}
if(c.date&&c.date<iso(new Date())){c.date=null;c.ask='date';c.opts=[[say('आज','Today'),'आज'],[say('कल','Tomorrow'),'कल'],[say('परसों','Day after tomorrow'),'परसों']];return say_('पिछली तारीख नहीं चल सकती। कोई आगे की तारीख चुनिए।','That date is in the past. Please choose a future date.')}
if(c.br&&c.doc&&c.date&&!c.slot){const r=freeSlots(c);
 if(r.err){c.date=null;c.ask='date';c.opts=[[say('आज','Today'),'आज'],[say('कल','Tomorrow'),'कल'],[say('परसों','Day after tomorrow'),'परसों']];return say_(r.err+'। दूसरी तारीख चुनिए।',r.err+'. Please choose another date.')}
 c.slots=r.list;if(!c.slots.length){c.date=null;c.ask='date';c.opts=[[say('कल','Tomorrow'),'कल'],[say('परसों','Day after tomorrow'),'परसों']];return say_('इस दिन कोई समय खाली नहीं है। दूसरी तारीख चुनिए।','No free time that day. Please choose another date.')}
 let s=null;if(/[:.]\d\d|बजे|baje|\bam\b|\bpm\b/.test(t)){const p=pSlot(t,c.slots.map(x=>x.s));s=p&&c.slots.find(x=>x.s==p)}else if(ask=='slot'){const i=pickIdx(t,c.slots.length);if(i>=0)s=c.slots[i]}
 if(s){c.slot=s.s;c.slotE=s.e}}
if(c.slot&&ask=='conf'){if(has(t,YES))return submit(c);if(has(t,NO)){ctx=null;return say_('ठीक है, अपॉइंटमेंट बुक नहीं की।','Okay, booking cancelled.')}}
/* next question */
if(!c.br){c.ask='br';c.opts=S.branches.map((b,i)=>[b.en,String(i+1)]);return say_('कौन सी ब्रांच में अपॉइंटमेंट लेनी है?\n'+brList(),'Which branch would you like to book?\n'+brList())}
if(!c.doc){c.ask='doc';const L=brDocs(c.br);c.opts=L.map((d,i)=>[d.en,String(i+1)]);const s=L.map((d,i)=>(i+1)+') '+d.en+(d.sub?' — '+d.sub:'')+(+d.fee>0?' (₹'+d.fee+')':'')).join('\n');
 return say_(c.br.en+' के डॉक्टर:\n'+s+'\nकिन डॉक्टर से मिलना है?',c.br.en+' doctors:\n'+s+'\nWhich doctor would you like to see?')}
if(!c.date){c.ask='date';c.opts=[[say('आज','Today'),'आज'],[say('कल','Tomorrow'),'कल'],[say('परसों','Day after tomorrow'),'परसों']];return say_(c.doc.en+' के लिए कौन सी तारीख? ऊपर से चुनें या बोलिए (जैसे 15/12)।','Which date for '+c.doc.en+'? Tap below or say it (e.g. 15/12).')}
if(!c.slot){c.ask='slot';c.opts=c.slots.slice(0,16).map((x,i)=>[x.s+' – '+x.e,String(i+1)]);const s=c.slots.slice(0,16).map((x,i)=>(i+1)+') '+x.s+' – '+x.e).join('\n');
 return say_(dName(c.date)+' को खाली समय:\n'+s+'\nकौन सा समय चुनें?',dName(c.date)+' free times:\n'+s+'\nWhich time would you like?')}
c.ask='conf';c.opts=[['✅ '+say('हाँ, कन्फर्म करें','Yes, confirm'),say('हाँ','yes')],['❌ '+say('नहीं','No'),say('नहीं','no')]];const fee=+c.doc.fee>0?' · ₹'+c.doc.fee:'';
const sm=c.br.en+'\n'+c.doc.en+'\n'+dName(c.date)+', '+c.slot+(c.slotE?' – '+c.slotE:'')+fee;
say_('कृपया जाँच लें:\n'+sm+'\nक्या मैं यह अपॉइंटमेंट कन्फर्म करूँ?','Please check:\n'+sm+'\nShall I confirm this appointment?')}
function submit(c){if(coolChk('appt'))return;const m=schOk(c.br.id,c.doc.id,c.date,c.slot);if(m){ctx=null;return say_(m,m)}
const f=freeSlots(c);if(f.list&&!f.list.some(x=>x.s==c.slot)){c.slot=null;say_('माफ़ कीजिए, यह समय अभी बुक हो गया। कृपया दूसरा समय चुनें।','Sorry, that time was just booked. Please choose another time.');return bookStep(' ')}
coolSet('appt');put('appts',{mobile:S.user.mobile,patient:S.user.name,doctor:c.doc.en,docId:c.doc.id,type:'In-person',branch:c.br.id,loc:bn(c.br.id),date:c.date,slot:c.slot,concern:'(Veda Sahayak booking)',fee:+c.doc.fee||0,st:'Pending'});save();
const fee=+c.doc.fee>0?' · ₹'+c.doc.fee:'',sm=c.br.en+'\n'+c.doc.en+'\n'+dName(c.date)+', '+c.slot+(c.slotE?' – '+c.slotE:'')+fee;
ctx={k:'done',opts:[[say('मेरी अपॉइंटमेंट देखें','View my appointments'),say('मेरी अपॉइंटमेंट','my appointments')]]};
say_('✅ आपकी अपॉइंटमेंट रिक्वेस्ट डॉक्टर को भेज दी गई है।\n'+sm+'\nस्थिति: पेंडिंग। डॉक्टर के कन्फर्म करते ही यहाँ और "मेरी अपॉइंटमेंट" में "कन्फर्म्ड" दिखेगा।','✅ Your appointment request has been sent to the doctor.\n'+sm+'\nStatus: Pending. Once the doctor confirms, it will show "Confirmed" here and in "My appointments".')}

/* ---- Veda Sahayak knowledge base: answers customer questions about the app (static how-to + live data) ---- */
const nmx=x=>S.lang=='hi'?(x.hi||x.en):x.en,L2=(h,e)=>S.lang=='hi'?h:e;
const SUP_H=' कुछ और जानना हो या मदद चाहिए तो "व्हाट्सएप सपोर्ट" बोलिए।',SUP_E=' For anything else, say "WhatsApp support".';
const QW=['क्या','kya','कैसे','kaise','कितना','kitna','कितनी','kitni','कितने','kitne','कब ','kab ','क्यों','kyun','kyu ','कौन','kaun','कहाँ','kahan','how','what','why','when','which','where','can i','कर सकते','kar sakte','milta','milti','मिलता','मिलती','batao','बताओ','बताइए','batayein','bataiye','tell me','जानकारी','jankari','details','होता है','hota hai','hoga','होगा'];
const KB=[
{k:['इस ऐप','is app','ye app','यह ऐप','ये ऐप','about','veda panchtatva','वेदा पंचतत्व','panchtatva kya','आपके बारे','aapke bare','aap kaun','आप कौन','who are you','company','कंपनी','this app'],
 a:()=>[ 'वेदा पंचतत्व — न्यूट्रिशन, वेलनेस और ऑर्गेनिक सॉल्यूशंस। इस ऐप में आप अपनी स्वास्थ्य समस्या की जानकारी और डाइट गाइडेंस देख सकते हैं, ऑर्गेनिक प्रोडक्ट्स और वेलनेस किट ऑर्डर कर सकते हैं, और डॉक्टर से अपॉइंटमेंट व डाइट कंसल्टेशन ले सकते हैं।','Veda Panchtatva — Nutrition, Wellness & Organic Solutions. In this app you can read about your health concern with diet guidance, order organic products and wellness kits, and book doctor appointments and diet consultation.']},
{k:['क्या क्या','kya kya','kya-kya','features','सुविधा','suvidha','services','सेवाएं','sewa','what can','क्या कर सकते','kya kar sakte','sections','option'],
 a:()=>['ऐप में ये सब है: 1) डिजीज़ और वेलनेस — समस्या की जानकारी, डाइट गाइडेंस; 2) ऑर्गेनिक प्रोडक्ट्स; 3) वेलनेस किट; 4) डॉक्टर और अपॉइंटमेंट; 5) डाइट कंसल्टेशन; 6) मेरे ऑर्डर और अपॉइंटमेंट; 7) "आपके लिए" पेज और रेफरल छूट। मैं आवाज़ से बुकिंग, कार्ट और ऑर्डर की स्थिति में भी मदद करता हूँ।','The app has: 1) Disease & Wellness — information and diet guidance; 2) Organic Products; 3) Wellness Kits; 4) Doctors and appointments; 5) Diet consultation; 6) My orders and appointments; 7) the "For you" page and referral discount. I can also help by voice with booking, cart and order status.']},
{k:['प्रोडक्ट','product','सामान','samaan','categories','श्रेणी','कौन से','kaun se','kaunse','items','आटा','atta','दाल','dal','चावल','chawal','rice','तेल','tel ','oil','घी','ghee','गेहूं','gehu','wheat','शहद','honey','गुड़','gud','jaggery'],
 a:()=>{const c=Object.keys(PC).map(x=>({n:PC[x][S.lang=='hi'?1:0],l:S.products.filter(p=>p.on&&p.cat==x)})).filter(x=>x.l.length);return c.length?['ऑर्गेनिक फूड प्रोडक्ट्स: '+c.map(x=>x.n+' ('+x.l.slice(0,3).map(nmx).join(', ')+')').join('; ')+'। प्रोडक्ट का नाम बोलिए, मैं खोल दूँगा या कार्ट में जोड़ दूँगा।','Organic food products: '+c.map(x=>x.n+' ('+x.l.slice(0,3).map(nmx).join(', ')+')').join('; ')+'. Say a product name and I will open it or add it to your cart.']:['ऑर्गेनिक सेक्शन में प्रोडक्ट्स देखें।','Please see the Organic section for products.']}},
{k:['किट','kit','kits','वेलनेस किट','wellness kit'],
 a:()=>S.kits.length?['वेलनेस किट: '+S.kits.map(k=>nmx(k)+' ₹'+k.price).join('; ')+'। किट खोलकर उसमें शामिल प्रोडक्ट्स, सामग्री और उपयोग देख सकते हैं।','Wellness kits: '+S.kits.map(k=>nmx(k)+' ₹'+k.price).join('; ')+'. Open a kit to see what is included, ingredients and usage.']:['वेलनेस किट सेक्शन में किट देखें।','Please see the Wellness Kits section.']},
{k:['बीमारी','bimari','disease','स्वास्थ्य समस्या','health concern','समस्या','samasya','diabetes','sugar','शुगर','बीपी','bp ','thyroid','थायराइड','joint','जोड़','acidity','एसिडिटी','लक्षण','symptoms','कारण','causes'],
 a:()=>{const c=S.cats.map(nmx).join(', ');return ['होम पर "डिजीज़ और वेलनेस" खोलें और अपनी समस्या चुनें ('+c+')। हर समस्या में जानकारी, लक्षण, कारण, जीवनशैली, डाइट गाइडेंस, सवाल-जवाब और वीडियो मिलते हैं, साथ में डॉक्टर से परामर्श का बटन भी। यह जानकारी सामान्य है, इलाज का विकल्प नहीं।','Open "Disease & Wellness" on Home and pick your concern ('+c+'). Each one has information, symptoms, causes, lifestyle, diet guidance, FAQs and videos, plus a doctor consultation button. This is general information, not a substitute for treatment.']}},
{k:['आपके लिए','for you','personal','पर्सनल','मेरे लिए','mere liye','मेरी समस्या','meri samasya','condition','कंडीशन'],
 a:()=>['लॉगिन के बाद ऐप आपसे आपकी स्वास्थ्य समस्या पूछता है। उसके हिसाब से "आपके लिए" पेज पर आपकी समस्या की डाइट टिप्स, वेलनेस किट और ऑर्गेनिक प्रोडक्ट्स दिखते हैं। इसे अकाउंट या होम से कभी भी बदल सकते हैं।','After login the app asks about your health concern. The "For you" page then shows diet tips, wellness kits and organic products for it. You can change it any time from Account or Home.']},
{k:['डॉक्टर','doctor','dr ','फीस','fee','fees','शुल्क','ब्रांच','branch','पता','address','location','लोकेशन','कहाँ है','kahan hai','timing','टाइमिंग','samay','समय','clinic','क्लिनिक'],
 a:()=>{const d=S.branches.map(b=>b.en+(b.addr?' ('+b.addr+')':'')+': '+(brDocs(b).map(x=>x.en+(+x.fee>0?' ₹'+x.fee:'')).join(', ')||'-')).join(L2('। ','. '));return [d+'। डॉक्टर का समय बुकिंग के वक़्त खाली स्लॉट में दिखता है।',d+'. Doctor timings show as free slots while booking.']}},
{k:['अपॉइंटमेंट','appointment','बुकिंग','booking','बुक','book','परामर्श','consult','consultation','मिलना','milna','दिखाना'],
 a:()=>['लॉगिन करके डॉक्टर पेज से "परामर्श" दबाएं, या मुझसे बोलिए "अपॉइंटमेंट बुक करो"। ब्रांच, डॉक्टर, परामर्श का प्रकार (ऑनलाइन, वीडियो, ऑडियो, इन-पर्सन, डाइट, फॉलो-अप), तारीख और खाली समय चुनें। डॉक्टर कन्फर्म करेंगे तो स्थिति बदल जाएगी। "मेरी अपॉइंटमेंट" बोलकर देख सकते हैं।','Login, then tap "Consult" on the Doctors page, or tell me "book appointment". Choose branch, doctor, consultation type (Online, Video, Audio, In-person, Diet, Follow-up), date and a free time. The status changes once the doctor confirms. Say "my appointments" to view it.']},
{k:['वीडियो','video','meet','zoom','ऑनलाइन कंसल्ट','online consult','पर्ची','prescription','रिपोर्ट','report','फोटो अपलोड','upload'],
 a:()=>['कुछ डॉक्टर वीडियो या ऑडियो परामर्श भी देते हैं। बुकिंग में उसका प्रकार चुनें; कन्फर्म होने पर डॉक्टर आपको वीडियो लिंक (Google Meet/Zoom) व्हाट्सएप पर भेजते हैं। अपॉइंटमेंट फॉर्म में पर्ची या रिपोर्ट की 4 तक फोटो भी जोड़ सकते हैं।','Some doctors also offer video or audio consultation. Choose that type while booking; once confirmed the doctor sends you the video link (Google Meet/Zoom) on WhatsApp. You can also attach up to 4 photos of a prescription or report in the appointment form.']},
{k:['डाइट','diet','आहार','पोषण','nutrition','डाइट प्लान','diet plan'],
 a:()=>['होम से "डाइट कंसल्टेशन" खोलें, अपनी जानकारी और स्वास्थ्य स्थिति भरें, ब्रांच और डाइट प्रकार (शाकाहारी/मांसाहारी) चुनकर "अनुरोध भेजें" दबाएं। टीम आपके अनुरोध पर आगे बात करेगी। हर बीमारी के पेज पर भी डाइट गाइडेंस मिलती है।','Open "Diet consultation" from Home, fill in your details and health condition, choose the branch and diet type (vegetarian/non-vegetarian) and tap "Send request". The team follows up on your request. Each disease page also has diet guidance.']},
{k:['ऑर्डर कैसे','order kaise','order kar','ऑर्डर कर','kharid','खरीद','खरीदना','how to order','how to buy','place order','ऑर्डर करना','order karna','cart','कार्ट'],
 a:()=>['प्रोडक्ट या किट पर "+" दबाकर कार्ट में जोड़ें (या मुझसे बोलिए), फिर कार्ट खोलें, पता और PIN कोड भरें, भुगतान का तरीका चुनें और "ऑर्डर करें" दबाएं। ऑर्डर के लिए लॉगिन ज़रूरी है।','Tap "+" on a product or kit to add it to the cart (or tell me), open the cart, enter your address and PIN code, choose a payment method and tap "Place order". Login is required to order.']},
{k:['भुगतान','payment','pay','पेमेंट','upi','card','कार्ड','cod','cash on delivery','कैश','नकद','रेजरपे','razorpay'],
 a:()=>['भुगतान के दो तरीके हैं: ऑनलाइन (UPI / कार्ड) या कैश ऑन डिलीवरी। ऑर्डर करते समय चुनें।','There are two payment options: Online (UPI / Card) or Cash on Delivery. Choose at checkout.']},
{k:['डिलीवरी','delivery','शिपिंग','shipping','charge','चार्ज','पहुंच','pahunch','कितने दिन','kitne din','मुफ्त','free','फ्री','minimum','मिनिमम'],
 a:()=>['डिलीवरी चार्ज ₹60 है। छूट के बाद ऑर्डर ₹999 या उससे ज़्यादा का हो तो डिलीवरी फ्री है। डिलीवरी में कितने दिन लगेंगे, यह जानने के लिए सपोर्ट से पूछें।'+SUP_H,'Delivery charge is ₹60. It is free when the order is ₹999 or more after discounts. For the expected delivery time please ask support.'+SUP_E]},
{k:['ट्रैक','track','स्टेटस','status','ऑर्डर कहाँ','order kahan','मेरा ऑर्डर','mera order','my order'],
 a:()=>['अकाउंट में "मेरे ऑर्डर" खोलें। ऑर्डर की स्थिति Placed → Confirmed → Shipped → Delivered के क्रम में बदलती है, और बदलने पर अलर्ट भी मिल सकता है। मुझसे बोलिए "मेरे ऑर्डर कहाँ हैं"।','Open "My orders" in Account. The status moves Placed → Confirmed → Shipped → Delivered, and you may get alerts on changes. Or ask me "where is my order".']},
{p:1,k:['कैंसिल','cancel order','रिफंड','refund','वापस','return','वापसी','बदलना','exchange','एक्सचेंज','खराब','damaged','गलत सामान','wrong item'],
 a:()=>['ऑर्डर कैंसिल, रिफंड, वापसी या खराब सामान के लिए कृपया सीधे सपोर्ट से बात करें, वे आपके ऑर्डर के हिसाब से मदद करेंगे।'+SUP_H,'For order cancellation, refund, return or a damaged item, please talk to support directly; they will help based on your order.'+SUP_E]},
{k:['ऑफर','offer','कूपन','coupon','डिस्काउंट','discount','छूट','chhoot','जन्मदिन','birthday','बर्थडे','promo','प्रोमो','सस्ता','sasta'],
 a:()=>['कार्ट में कूपन कोड डालकर छूट ले सकते हैं। अकाउंट में अपनी जन्मतिथि भरी हो तो जन्मदिन पर ऑटोमैटिक खास छूट लगती है। दोस्त को रेफर करने पर भी छूट मिलती है।','You can enter a coupon code in the cart. If your date of birth is saved in Account, a special birthday discount is applied automatically. You also get a discount by referring a friend.']},
{k:['रेफर','refer','रेफरल','referral','दोस्त','dost','friend','invite','इनवाइट'],
 a:()=>{const v=typeof rfVal=='function'?rfVal():0;return v>0?['अकाउंट में आपका रेफरल कोड (आपका मोबाइल नंबर) है। दोस्त रजिस्टर करते समय आपका नंबर डाले तो उसे पहले ऑर्डर पर ₹'+v+' की छूट मिलती है, और उसका ऑर्डर डिलीवर होने पर आपको अगले ऑर्डर पर ₹'+v+' की छूट। अकाउंट से "शेयर करें" दबाएं।','Your referral code (your mobile number) is in Account. If a friend enters your number while registering, they get ₹'+v+' off their first order, and once their order is delivered you get ₹'+v+' off your next order. Tap "Share" in Account.']:['रेफरल अभी बंद है।','Referral is not active right now.']}},
{k:['लॉगिन','login','रजिस्टर','register','sign up','साइन','पासवर्ड','password','अकाउंट','account','खाता','पिन भूल','भूल गया','bhul','forgot'],
 a:()=>['मोबाइल नंबर ही आपका लॉगिन आईडी है। "Register" पर नाम, मोबाइल, शहर, PIN और पासवर्ड भरकर अकाउंट बनाएं। प्रोडक्ट देखने के लिए लॉगिन ज़रूरी नहीं, पर ऑर्डर और अपॉइंटमेंट के लिए है। पासवर्ड भूल गए हों तो सपोर्ट से संपर्क करें।'+SUP_H,'Your mobile number is your login ID. Tap "Register" and fill name, mobile, city, PIN and a password. You can browse without login, but ordering and booking need it. If you forgot your password please contact support.'+SUP_E]},
{k:['भाषा','language','हिंदी में','hindi mein','english mein','थीम','theme','रंग','colour','color','डार्क','dark'],
 a:()=>['ऊपर दाईं ओर "हिं/EN" बटन से हिंदी-अंग्रेज़ी बदलें और 🎨 बटन से रंग-थीम बदलें। मुझसे भी बोल सकते हैं "English" या "हिंदी"।','Use the "हिं/EN" button at the top right to switch Hindi/English and the 🎨 button to change the colour theme. You can also tell me "English" or "Hindi".']},
{k:['इंस्टॉल','install','होम स्क्रीन','home screen','ऐप डाउनलोड','download','प्ले स्टोर','play store','apk'],
 a:()=>['फोन के Chrome में ऐप खोलकर मेन्यू से "Add to Home screen / Install app" चुनें। इसके बाद यह होम स्क्रीन पर आम ऐप की तरह खुलेगा।','Open the app in Chrome on your phone and choose "Add to Home screen / Install app" from the menu. It then opens from your home screen like a normal app.']},
{p:1,k:['इलाज','ilaj','दवा','dawai','dawa','medicine','treatment','उपचार','upchar','ठीक हो','theek ho','cure'],
 a:()=>['मैं इलाज या दवा की सलाह नहीं दे सकता। जानकारी और डाइट गाइडेंस के लिए "डिजीज़ और वेलनेस" देखें, और सही सलाह के लिए डॉक्टर से अपॉइंटमेंट लें। मैं बुक करने में मदद कर दूँगा। आपातकाल में तुरंत नज़दीकी अस्पताल जाएं।','I cannot advise on treatment or medicines. See "Disease & Wellness" for information and diet guidance, and book a doctor for proper advice; I can help you book. In an emergency go to the nearest hospital immediately.']},
{k:['संपर्क','contact','नंबर','number','फोन','phone','call','कॉल','कस्टमर','customer'],
 a:()=>{const d=S.branches.flatMap(b=>brDocs(b).filter(x=>String(x.mob||'').replace(/\D/g,'').length>=10).map(x=>x.en+': '+x.mob)).join(', ');return ['आप व्हाट्सएप पर सपोर्ट से बात कर सकते हैं — "व्हाट्सएप सपोर्ट" बोलिए या नीचे का बटन दबाइए।'+(d?' डॉक्टर के नंबर: '+d+'।':''),'You can chat with support on WhatsApp — say "WhatsApp support" or tap the button below.'+(d?' Doctor numbers: '+d+'.':'')]}},
{k:['यूट्यूब','youtube','इंस्टाग्राम','instagram','insta','चैनल','channel','reel','रील','फॉलो','follow','social'],
 a:()=>{const ok=u=>/^https:\/\//i.test(u||''),y=ok(S.ytUrl),i=ok(S.igUrl);return y||i?['होम पेज के नीचे "हमसे जुड़ें" में '+[y?'YouTube':'',i?'Instagram':''].filter(Boolean).join(' और ')+' के बटन हैं। उन्हें दबाकर आप सीधे हमारे चैनल पर पहुँच जाएंगे, जहाँ घरेलू नुस्खे, ऑर्गेनिक डाइट और वेलनेस टिप्स मिलते हैं।','At the bottom of the Home page, under "Follow us", there are '+[y?'YouTube':'',i?'Instagram':''].filter(Boolean).join(' and ')+' buttons that take you straight to our channels for home remedies, organic diet and wellness tips.']:['हमारे YouTube और Instagram चैनल के लिंक जल्द जोड़े जाएंगे।'+SUP_H,'Our YouTube and Instagram channel links will be added soon.'+SUP_E]}},
{k:['सहायक','sahayak','तुम क्या','tum kya','aap kya kar','आप क्या कर','what can you','मदद क्या'],
 a:()=>['मैं वेदा सहायक हूँ। मैं अपॉइंटमेंट बुक करना, डॉक्टर की फीस और पता बताना, प्रोडक्ट कार्ट में जोड़ना, ऑर्डर की स्थिति बताना, ऐप के बारे में सवालों के जवाब देना और व्हाट्सएप सपोर्ट खोलना कर सकता हूँ।','I am Veda Sahayak. I can book appointments, tell doctor fees and addresses, add products to your cart, check order status, answer questions about the app and open WhatsApp support.']}
];
const kbFind=t=>{let b=null,sc=0;KB.forEach(e=>{let s=e.k.filter(w=>t.includes(w)).length;if(s&&e.p)s+=9;if(s>sc){sc=s;b=e}});return b};
const isQ=(t,raw)=>/[?？]/.test(raw)||QW.some(w=>t.includes(w));
const SUPW=['whatsapp','व्हाट्सएप','वाट्सएप','व्हाट्सऐप','support','सपोर्ट','help','मदद','सहायता','शिकायत','complaint','customer care','कस्टमर केयर','baat karni','बात करनी','human','इंसान'];
function kbAns(e){const[h,en]=e.a();say_(h,en)}

/* ---- other intents ---- */
function findP(t){const stop=['organic','natural','wellness','kit','and','the','pure'];let best=null,sc=0;
[...S.products.map(p=>['p',p]),...S.kits.map(p=>['k',p])].forEach(([k,p])=>{const s=[...words(p.en),...words(p.hi||'')].filter(w=>!stop.includes(w)&&t.includes(w)).length;if(s>sc){sc=s;best=[k,p]}});return best}
function handle(raw){const t=norm(raw);log('u',raw);if(ctx&&ctx.k=='done')ctx=null;
if(has(t,['रद्द','cancel','रहने दो','छोड़ो',' stop ',' band '])&&ctx){ctx=null;return say_('ठीक है, रद्द कर दिया।','Okay, cancelled.')}
if(EMER.some(w=>t.includes(w)))return say_(tr('emer'),tr('emer'));
if(ctx&&ctx.k=='book')return bookStep(t);
if(has(t,['english','अंग्रेज़ी','angrezi'])){S.lang='en';save();draw();return say_('','Switched to English.')}
if(has(t,['हिंदी','हिन्दी','hindi'])){S.lang='hi';save();draw();return say_('हिंदी चालू।','')}
{const my=has(t,['मेरे','मेरी','मेरा','mere','meri','mera','my ']);
const PG=[[['health record','हेल्थ रिकॉर्ड','स्वास्थ्य रिकॉर्ड','रिकॉर्ड','records'],['mine','records'],'आपके हेल्थ रिकॉर्ड खोल दिए।','Opened your health records.'],[['diet plan','डाइट प्लान','diet'],['mine','diets'],'आपके डाइट प्लान खोल दिए।','Opened your diet plans.'],[['prescription','प्रिस्क्रिप्शन','पर्ची'],['rx'],'आपके प्रिस्क्रिप्शन खोल दिए।','Opened your prescriptions.'],[['appointment','अपॉइंटमेंट'],['mine','appts'],'आपकी अपॉइंटमेंट खोल दी।','Opened your appointments.'],[['order','ऑर्डर'],['orders'],'आपके ऑर्डर खोल दिए।','Opened your orders.']];
if(my&&!has(t,['बुक','book','जोड़','add'])){for(const[k,r,h,e]of PG)if(has(t,k)){if(!S.user){close();need();return}go(...r);close();return say_(h,e)}}}
{const PO=[['refund',['refund','रिफंड','return','रिटर्न','वापसी','पैसे वापस','paise wapas','money back','replacement','रिप्लेसमेंट'],'रिफंड / रिटर्न पॉलिसी','Refund / Return Policy'],['shipping',['shipping','शिपिंग'],'शिपिंग पॉलिसी','Shipping Policy'],['privacy',['privacy','प्राइवेसी','गोपनीय','निजता'],'प्राइवेसी पॉलिसी','Privacy Policy'],['terms',['terms','टर्म्स','शर्त','शर्तें'],'नियम और शर्तें','Terms of Service']];
const pol=S.policies||{},wp=has(t,['policy','policies','पॉलिसी','नीति','नियम']),ost=has(t,['ऑर्डर','order'])&&has(t,['मेरा','mera','my ','track','status','स्टेटस','कहाँ','kahan']);
let hit=PO.find(x=>has(t,x[1]));
if(!hit&&!ost&&has(t,['delivery','डिलीवरी'])&&has(t,['din','दिन','time','समय','how long','kitne','कितने','policy','पॉलिसी'])&&!has(t,['charge','चार्ज','free','फ्री','मुफ्त']))hit=PO[1];
if(hit&&!(hit[0]=='refund'&&ost)){const x=String(pol[hit[0]]||'').trim();
if(x){const T=L2(hit[2],hit[3]);log('a',T+':\n'+x);speak(T+'. '+x.slice(0,450)+(x.length>450?L2(' … पूरी पॉलिसी स्क्रीन पर पढ़ें।',' … read the full policy on screen.'):''));return}
if(wp||hit[0]=='privacy'||hit[0]=='terms')return say_('यह पॉलिसी अभी ऐप में नहीं जोड़ी गई है।'+SUP_H,'This policy has not been added in the app yet.'+SUP_E)}
else if(wp&&!hit){const A=PO.filter(x=>String(pol[x[0]]||'').trim());return say_(A.length?'उपलब्ध पॉलिसी: '+A.map(x=>x[2]).join(', ')+'। जिसे पढ़ना हो उसका नाम बोलिए, जैसे "रिफंड पॉलिसी"।':'अभी कोई पॉलिसी ऐप में नहीं जोड़ी गई है।'+SUP_H,A.length?'Available policies: '+A.map(x=>x[3]).join(', ')+'. Say the name of the one you want, like "refund policy".':'No policy has been added in the app yet.'+SUP_E)}}
if(has(t,['बुक','book','अपॉइंटमेंट','appointment','मिलना','दिखाना','dikhana','परामर्श','consult'])&&!(isQ(t,raw)&&has(t,['कैसे','kaise','how ','तरीका','process','फीस','fee']))){ctx=null;return bookStep(t,1)}
const p=findP(t);
if(p&&has(t,['जोड़','jod','डाल','dal ','add','खरीद','kharid','buy','चाहिए','chahiye','मंगवा','mangwa','order'])){const[k,x]=p;let v=0;if(k=='p'&&x.vars.length>1){const j=x.vars.findIndex(q=>t.includes(String(q.s).toLowerCase()));if(j>=0)v=j}
addC(k,x.id,v);const pr=k=='p'?ep(x,x.vars[v]).price:x.price;return say_((x.hi||x.en)+' कार्ट में जोड़ दिया (₹'+pr+')। "कार्ट खोलो" बोलिए।',x.en+' added to cart (₹'+pr+'). Say "open cart".')}
if(has(t,['ऑर्डर','order'])&&has(t,['कहाँ','kahan','status','स्टेटस','मेरा','mera','my','track','कब','kab'])){if(!S.user){close();need();return}const L=[...mine('orders')].sort((a,b)=>(b.ts||0)-(a.ts||0));
return L.length?say_('आपके '+L.length+' ऑर्डर हैं। सबसे ताज़ा ऑर्डर की स्थिति: '+(L[0].st||'Placed')+'।','You have '+L.length+' orders. Latest order status: '+(L[0].st||'Placed')+'.'):say_('अभी कोई ऑर्डर नहीं मिला।','No orders found yet.')}
if(has(t,['कार्ट','cart'])&&!isQ(t,raw)){go('cart');close();return say_('कार्ट खोल दिया।','Opened cart.')}
if(has(t,SUPW)&&typeof gHelp=='function'){say_('व्हाट्सएप सपोर्ट खोल रहा हूँ…','Opening WhatsApp support…');gHelp();return}
if(isQ(t,raw)){const e=kbFind(t);if(e)return kbAns(e)}
if(has(t,['फीस','fee','डॉक्टर','doctor','पता','address','कहाँ','where','location','टाइमिंग','timing'])){
return say_(S.branches.map(b=>b.en+(b.addr?' ('+b.addr+')':'')+': '+(brDocs(b).map(d=>d.en+(+d.fee>0?' ₹'+d.fee:'')).join(', ')||'-')).join('। '),S.branches.map(b=>b.en+(b.addr?' ('+b.addr+')':'')+': '+(brDocs(b).map(d=>d.en+(+d.fee>0?' ₹'+d.fee:'')).join(', ')||'-')).join('. '))}
const NAV=[[['डाइट','diet'],['diet'],'डाइट परामर्श खोल दिया।','Opened diet consultation.'],[['किट','kit'],['kits'],'वेलनेस किट खोल दिए।','Opened wellness kits.'],[['ऑर्गेनिक','organic','दुकान','shop','प्रोडक्ट','product'],['shop'],'ऑर्गेनिक प्रोडक्ट खोल दिए।','Opened organic products.'],[['स्वास्थ्य','वेलनेस','wellness','बीमारी','health','disease'],['dis'],'वेलनेस सेक्शन खोल दिया।','Opened wellness section.'],[['अकाउंट','account','प्रोफाइल'],['acct'],'अकाउंट खोल दिया।','Opened account.'],[['होम','home'],['home'],'होम पर आ गए।','Back to home.']];
for(const[k,r,h,e]of NAV)if(has(t,k)){go(...r);close();return say_(h,e)}
if(p){const[k,x]=p;go(k=='k'?'kit':'prod',x.id);close();return say_((x.hi||x.en)+' खोल दिया।','Opened '+x.en+'.')}
{const e=kbFind(t);if(e)return kbAns(e)}
say_('मैं ऐप के बारे में आपके सवालों के जवाब दे सकता हूँ, अपॉइंटमेंट बुक कर सकता हूँ, डॉक्टर की फीस बता सकता हूँ, ऑर्डर की स्थिति देख सकता हूँ और कार्ट में सामान जोड़ सकता हूँ। बाकी के लिए "व्हाट्सएप सपोर्ट" बोलिए। बीमारी की सलाह के लिए कृपया डॉक्टर से अपॉइंटमेंट लें।','I can answer your questions about the app, book appointments, tell doctor fees, check order status and add items to the cart. For anything else say "WhatsApp support". For health advice please book a doctor.')}

/* ---- UI ---- */
function say_(h,e,noLog){const m=S.lang=='hi'?h:e;if(!m)return;log('a',m);if(!noLog)speak(m)}
function log(w,m){LOG.push({w,m});if(LOG.length>30)LOG.shift();paint()}
let VOICES=[];const loadV=()=>{try{VOICES=TTS?TTS.getVoices():[]}catch(e){}};if(TTS){loadV();try{TTS.onvoiceschanged=loadV}catch(e){}}
const muted=()=>{try{return localStorage.getItem('ptows_sh_mute')=='1'}catch(e){return false}};
function pickVoice(lang){const l=lang.toLowerCase(),L=VOICES.filter(v=>String(v.lang||'').toLowerCase().replace('_','-').slice(0,2)==l.slice(0,2));if(!L.length)return null;
 const sc=v=>(String(v.lang).toLowerCase().replace('_','-')==l?4:0)+(/google|neural|natural|online|wavenet|enhanced|premium/i.test(v.name)?5:0)+(v.localService?0:1);return L.slice().sort((a,b)=>sc(b)-sc(a))[0]}
function cleanSpeech(m){const hi=S.lang=='hi',MO=hi?['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर']:['January','February','March','April','May','June','July','August','September','October','November','December'];
 return String(m).replace(/https?:\/\/\S+/g,'')
 .replace(/(\d{1,2})\/(\d{1,2})\/(\d{4})/g,(_,d,mo,y)=>MO[+mo-1]?(+d)+' '+MO[+mo-1]+' '+y:_)
 .replace(/(\d{1,2}:\d{2})\s*[–—-]\s*(\d{1,2}:\d{2})/g,(_,a,b)=>a+(hi?' से ':' to ')+b)
 .replace(/\s*[·•]\s*₹\s?(\d[\d,]*)/g,(_,n)=>'. '+(hi?'फीस ':'Fee ')+n.replace(/,/g,'')+(hi?' रुपये':' rupees')+'. ')
 .replace(/\(\s*₹\s?(\d[\d,]*)\s*\)/g,(_,n)=>'. '+(hi?'फीस ':'Fee ')+n.replace(/,/g,'')+(hi?' रुपये':' rupees')+'. ')
 .replace(/₹\s?(\d[\d,]*)/g,(_,n)=>n.replace(/,/g,'')+(hi?' रुपये':' rupees'))
 .replace(/\bDr\.?\s/g,hi?'डॉक्टर ':'Doctor ')
 .replace(/डॉ\.?\s/g,'डॉक्टर ')
 .replace(/(\d+)\)\s*/g,(_,n)=>(hi?'विकल्प ':'Option ')+n+'. ')
 .replace(/[\u{1F000}-\u{1FAFF}\u{2300}-\u{27BF}\u{FE0F}\u{2B50}]/gu,'').replace(/[→·•|—–]/g,'. ').replace(/\n+/g,'. ')
 .replace(/(\d)\s*,\s*(?=\d)/g,'$1. ').replace(/\s+/g,' ').replace(/([.,।]\s*){2,}/g,'$1 ').trim()}
function speak(m){if(!TTS||!isOpen||muted())return;try{TTS.cancel();const lang=S.lang=='hi'?'hi-IN':'en-IN',txt=cleanSpeech(m);if(!txt)return;const parts=txt.match(/[^।.!?]+[।.!?]?/g)||[txt],v=pickVoice(lang);
 parts.forEach((x,i)=>{x=x.trim();if(!x)return;const u=new SpeechSynthesisUtterance(x);u.lang=lang;if(v)u.voice=v;u.rate=.94;u.pitch=1;if(i==parts.length-1)u.onend=()=>{if(auto&&ctx&&ctx.ask&&isOpen)listen()};TTS.speak(u)})}catch(e){}}
function listen(){if(!SR)return toast(say('इस ब्राउज़र में आवाज़ नहीं चलती, कृपया टाइप करें','Voice not supported here, please type'));try{TTS&&TTS.cancel();rec=new SR();rec.lang=S.lang=='hi'?'hi-IN':'en-IN';rec.interimResults=false;rec.onstart=()=>{live=1;paint()};rec.onend=()=>{live=0;paint()};rec.onerror=e=>{live=0;auto=0;paint();if(e.error=='not-allowed')toast(say('माइक की अनुमति दें','Allow microphone permission'))};rec.onresult=e=>{auto=1;handle(e.results[0][0].transcript)};rec.start()}catch(e){live=0}}
function paint(){const b=document.getElementById('shBody');if(!b)return;b.innerHTML=LOG.map(x=>`<div class="shm ${x.w}">${esc(x.m).replace(/\n/g,'<br>')}</div>`).join('');b.scrollTop=b.scrollHeight;const m=document.getElementById('shMic');if(m)m.classList.toggle('on',!!live);const C=document.querySelector('#shSheet .shC');if(C){const h=chips();if(C.dataset.h!==h){C.dataset.h=h;C.innerHTML=h;C.querySelectorAll('button').forEach(x=>x.onclick=()=>{auto=0;handle(x.dataset.q)})}}}
function polChip(){const p=S.policies||{},r=[];if(String(p.refund||'').trim())r.push([S.lang=='hi'?'रिफंड पॉलिसी':'Refund policy','refund policy']);if(String(p.shipping||'').trim())r.push([S.lang=='hi'?'शिपिंग पॉलिसी':'Shipping policy','shipping policy']);return r}
function chips(){const o=ctx&&ctx.opts;return(o||(S.lang=='hi'?[['ऐप में क्या-क्या है?'],['अपॉइंटमेंट बुक करो'],['डिलीवरी चार्ज कितना है?'],['मेरे ऑर्डर कहाँ हैं'],['व्हाट्सएप सपोर्ट']]:[['What is in the app?'],['Book appointment'],['Delivery charge?'],['Where is my order'],['WhatsApp support']])).concat(o?[]:polChip()).map(c=>`<button type="button" data-q="${esc(c[1]||c[0])}">${esc(c[0])}</button>`).join('')}
function openS(){if(isOpen)return;isOpen=1;let s=document.getElementById('shSheet');if(!s){s=document.createElement('div');s.id='shSheet';document.body.appendChild(s)}
s.innerHTML=`<div class="shBox"><div class="shH"><b>🎙 ${say('वेदा सहायक','Veda Sahayak')}</b><span><button type="button" id="shV" aria-label="voice">${muted()?'🔇':'🔊'}</button><button type="button" id="shX" aria-label="close">✕</button></span></div><div id="shBody"></div><div class="shC">${chips()}</div><form id="shF"><button type="button" id="shMic" aria-label="mic">${typeof DGI!='undefined'?DGI.mic:'🎙'}</button><input id="shI" autocomplete="off" placeholder="${say('बोलिए या यहाँ लिखिए…','Speak or type here…')}"><button class="btn sm">➤</button></form></div>`;
s.style.display='flex';if(!LOG.length)log('a',say('नमस्ते! मैं वेदा सहायक हूँ। माइक दबाकर बोलिए या लिखिए: ऐप के बारे में कोई भी सवाल, अपॉइंटमेंट बुक करना, डॉक्टर की फीस, ऑर्डर की स्थिति, कार्ट में सामान, या व्हाट्सएप सपोर्ट।','Namaste! I am Veda Sahayak. Tap the mic or type: any question about the app, book appointment, doctor fees, order status, add items to cart, or WhatsApp support.'));paint();
document.getElementById('shX').onclick=close;document.getElementById('shV').onclick=e=>{const m=!muted();try{localStorage.setItem('ptows_sh_mute',m?'1':'0')}catch(x){}e.currentTarget.textContent=m?'🔇':'🔊';if(m){try{TTS&&TTS.cancel()}catch(x){}}};s.onclick=e=>{if(e.target==s)close()};
document.getElementById('shMic').onclick=()=>{live&&rec?rec.stop():(auto=1,listen())};
document.getElementById('shF').onsubmit=e=>{e.preventDefault();const i=document.getElementById('shI');if(i.value.trim()){auto=0;handle(i.value);i.value=''}};
s.querySelectorAll('.shC button').forEach(b=>b.onclick=()=>{auto=0;handle(b.dataset.q)})}
function close(){isOpen=0;auto=0;try{TTS&&TTS.cancel();rec&&rec.abort()}catch(e){}const s=document.getElementById('shSheet');if(s)s.style.display='none'}
function fab(){let f=document.getElementById('shFab');const show=!S.staffUser&&(S.user||S.guest);
if(!f){f=document.createElement('button');f.id='shFab';f.type='button';f.onclick=openS;document.body.appendChild(f)}
f.innerHTML=(typeof DGI!='undefined'?DGI.mic:'🎙')+'<span>'+say('वेदा सहायक','Veda Sahayak')+'</span>';f.style.display=show&&!isOpen?'flex':'none'}
const _d=draw;draw=function(){_d.apply(this,arguments);try{fab()}catch(e){}};
OPT.sahayak=openS;
})();
