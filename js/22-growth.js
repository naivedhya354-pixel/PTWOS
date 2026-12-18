/* ===== Growth module: health-condition onboarding + "For you", referral, review prompt, help & support =====
   Plugs in through V / OPT wrappers — if this file fails to load, the rest of the app keeps working. */

/* Disease category index -> product category ids to suggest (edit freely). Category ids: r rice, p pulses, f flour, d dairy, s sweeteners, o oils */
const GR_MAP={0:['f','p','o'],1:['d','o','s'],2:['p','f','d'],3:['f','p','o'],4:['p','f','o'],5:['p','d','f'],6:['d','s','f','p']};
const gDig=s=>String(s||'').replace(/\D/g,''),gE=s=>encodeURIComponent(s);
const gCall=()=>{const n=gDig(S.callNo);return n.length==10?'91'+n:(n.length>=11&&n.length<=13?n:'')};
const gLink=()=>S.baseUrl||location.href.split('#')[0].split('?')[0];

/* ---------- Help & Support (WhatsApp) ---------- */
function gWa(){let n=gDig(S.waNo);if(!n){const d=(S.branches||[]).flatMap(b=>b.docs||[]).find(x=>gDig(x.mob).length>=10);n=d?gDig(d.mob):''}return n.length==10?'91'+n:n}
function gWaOpen(msg){const n=gWa();if(!n)return toast(H('सपोर्ट नंबर अभी सेट नहीं है','Support number is not set yet'));window.open('https://wa.me/'+n+'?text='+gE(msg),'_blank')}
function gHelp(){gWaOpen('Namaste Veda Panchtatva, mujhe help chahiye.'+(S.user?'\n'+S.user.name+' · '+S.user.mobile:''))}

/* ---------- Health-condition onboarding ---------- */
const gLsK=()=>'ptows_hc_'+(S.user&&S.user.mobile);
function gLoadLocal(){try{if(S.user&&!S.user.hcDone){const x=JSON.parse(localStorage.getItem(gLsK())||'null');if(x)Object.assign(S.user,x)}}catch(e){}}
function gSaveUser(up,done){Object.assign(S.user,up);const fin=()=>{done&&done()};
if(!FB){const u=S.users.find(x=>x.mobile==S.user.mobile);if(u)Object.assign(u,up);save();return fin()}
try{localStorage.setItem(gLsK(),JSON.stringify({...JSON.parse(localStorage.getItem(gLsK())||'{}'),...up}))}catch(e){}
db.collection('users').doc(S.user.uid).update(up).then(fin).catch(e=>{console.warn('users update:',e.code);fin()})}
function hcSave(f){const ids=[...f.querySelectorAll('input[name=hc]:checked')].map(x=>x.value),up={hc:ids,hcDone:1},r=f.rf?gDig(f.rf.value):'';
if(r){if(r.length!=10)return toast(H('दोस्त का मोबाइल 10 अंक का होना चाहिए','Friend\'s mobile must be 10 digits'));if(r==S.user.mobile)return toast(H('अपना ही नंबर नहीं डाल सकते','You cannot use your own number'));up.refBy=r}
gSaveUser(up,()=>{toast(H('सेव हो गया ✓','Saved ✓'));go(ids.length?'forme':'home')})}
function hcSkip(){gSaveUser({hcDone:1},()=>go('home'))}

V.onb=()=>{if(!S.user)return V.login('c');const sel=new Set(S.user.hc||[]),canRef=!S.user.refBy&&!myOrd().length&&rfVal()>0;
return (S.user.hcDone?back("'acct'"):'')+`<h1>${H('आपका स्वागत है 🙏','Welcome 🙏')}</h1><p class="mut">${H('अपनी स्वास्थ्य समस्या चुनें — हम आपके लिए सही ऑर्गेनिक प्रोडक्ट्स और डाइट टिप्स दिखाएंगे।','Choose your health concerns — we will show the organic products and diet tips that suit you.')}</p>
<form onsubmit="event.preventDefault();hcSave(this)">${S.cats.map((c,ci)=>{const L=S.diseases.filter(d=>d.cat==ci&&d.on);return L.length?`<div class="card"><b>${nm(c)}</b><div class="chips">${L.map(d=>`<label class="chip gck"><input type="checkbox" name="hc" value="${d.id}" ${sel.has(d.id)?'checked':''}> ${esc(nm(d))}</label>`).join('')}</div></div>`:''}).join('')}
${canRef?`<div class="card"><label>🎁 ${H('किसी दोस्त ने ऐप भेजा? उनका मोबाइल नंबर डालें — पहले ऑर्डर पर ₹'+rfVal()+' की छूट','Did a friend send you the app? Enter their mobile — get ₹'+rfVal()+' off your first order')}<input name="rf" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="${H('वैकल्पिक','Optional')}"></label></div>`:''}
<button class="btn">${H('आगे बढ़ें','Continue')}</button>${S.user.hcDone?'':`<button type="button" class="btn alt" onclick="hcSkip()">${H('अभी छोड़ें','Skip for now')}</button>`}</form><div class="note">${tr('disc')}</div>`};

V.forme=()=>{if(!S.user)return V.login('c');const ds=(S.user.hc||[]).map(dz).filter(Boolean);
if(!ds.length)return back("'home'")+`<h1>💚 ${H('आपके लिए','For you')}</h1><div class="card mut">${H('अभी कोई स्वास्थ्य समस्या नहीं चुनी।','No health concern selected yet.')}</div><button class="btn" onclick="go('onb')">${H('समस्या चुनें','Choose concerns')}</button>`;
const ks=[...new Set(ds.map(d=>d.kit).filter(Boolean))].map(kit).filter(Boolean),cats=[];
ds.forEach(d=>(GR_MAP[d.cat]||['f','p','o']).forEach(c=>{if(!cats.includes(c))cats.push(c)}));
let ps=[];cats.forEach(c=>ps.push(...S.products.filter(p=>p.cat==c&&p.on&&p.stock>0).slice(0,2)));ps=ps.slice(0,6);
return back("'home'")+`<h1>💚 ${H('आपके लिए','For you')}</h1><div class="chips">${ds.map(d=>`<span class="chip" onclick="go('d','${d.id}')">${esc(nm(d))}</span>`).join('')}</div><button class="btn sm alt" onclick="go('onb')">${H('बदलें','Change')}</button>
<h2>🥗 ${H('डाइट टिप्स','Diet tips')}</h2>${ds.map(d=>`<div class="card"><details ${ds.length==1?'open':''}><summary><b>${esc(nm(d))}</b></summary><p class="mut">${esc(d.i4||'')||H('डाइट गाइडेंस जल्द जोड़ी जाएगी। अपने लिए डाइट प्लान मंगवाएं।','Diet guidance will be added soon. You can request a personal diet plan.')}</p>${d.i3?`<p class="mut"><b>${H('जीवनशैली','Lifestyle')}:</b> ${esc(d.i3)}</p>`:''}</details></div>`).join('')}<button class="btn alt" onclick="go('diet')">${H('मेरा डाइट प्लान मंगवाएं','Request my diet plan')}</button>
${ks.length?`<h2>🌿 ${H('वेलनेस किट','Wellness kits')}</h2>`+ks.map(k=>`<div class="card row" onclick="go('kit','${k.id}')" style="cursor:pointer"><div><b>${esc(nm(k))}</b><div class="price">${inr(k.price)}</div></div>${stp('k',k.id)}</div>`).join(''):''}
${ps.length?`<h2>🛒 ${H('आपके लिए ऑर्गेनिक प्रोडक्ट्स','Organic products for you')}</h2>`+ps.map(p=>`<div class="card row" onclick="go('prod','${p.id}')" style="cursor:pointer;justify-content:flex-start">${p.imgs&&p.imgs[0]?`<img class="tn" src="${esc(p.imgs[0])}" alt="">`:''}<div style="flex:1"><b>${esc(nm(p))}</b><div class="mut">${p.vars.map(v=>esc(v.s)).join(' · ')}</div></div><div style="text-align:right"><div class="price">${inr(ep(p,p.vars[0]).price)}</div>${stp('p',p.id)}</div></div>`).join('')+`<button class="btn alt" onclick="go('shop')">${H('सभी प्रोडक्ट्स','All products')}</button>`:''}
<div class="note">${tr('disc')}</div><div id="cbox">${cBox()}</div>`};

function gHome(){if(!S.user)return '';const hc=(S.user.hc||[]).map(dz).filter(Boolean);
if(hc.length)return `<div class="card row" onclick="go('forme')" style="cursor:pointer"><div><b>💚 ${H('आपके लिए','For you')}</b><div class="mut">${hc.slice(0,3).map(d=>esc(nm(d))).join(' · ')}</div></div><span>→</span></div>`;
if(!S.user.hcDone)return `<div class="card"><b>${H('आपको क्या परेशानी है?','What health concern do you have?')}</b><div class="mut">${H('बताएं, हम सही प्रोडक्ट्स और डाइट टिप्स दिखाएंगे।','Tell us and we will show the right products and diet tips.')}</div><button class="btn sm" onclick="go('onb')">${H('चुनें','Choose')}</button></div>`;return ''}
function gSoc(){const ok=u=>/^https:\/\//i.test(u||'');if(!ok(S.ytUrl)&&!ok(S.igUrl)&&!ok(S.fbUrl))return '';
return `<div class="card"><b>🌿 ${H('हमसे जुड़ें','Follow us')}</b><div class="mut">${H('हमारे चैनल पर घरेलू नुस्खे, ऑर्गेनिक डाइट और वेलनेस टिप्स देखें।','Watch home remedies, organic diet and wellness tips on our channels.')}</div><div class="acts" style="flex-wrap:wrap;gap:8px;margin-top:8px">${ok(S.ytUrl)?`<a class="btn sm" target="_blank" rel="noopener" href="${esc(S.ytUrl)}">▶ YouTube</a>`:''}${ok(S.igUrl)?`<a class="btn sm alt" target="_blank" rel="noopener" href="${esc(S.igUrl)}">📷 Instagram</a>`:''}${ok(S.fbUrl)?`<a class="btn sm alt" target="_blank" rel="noopener" href="${esc(S.fbUrl)}">📘 Facebook</a>`:''}</div></div>`}
/* ---------- Public "scan & connect" page: QR -> #links (Google review, YouTube subscribe, Instagram follow) ---------- */
const gOk=u=>/^https:\/\//i.test(u||''),gSub=u=>u+(u.includes('?')?'&':'?')+'sub_confirmation=1';
V.links=()=>{const b=(u,ic,t,c)=>gOk(u)?`<a class="btn ${c}" target="_blank" rel="noopener" href="${esc(u)}" style="display:block;margin:12px 0;text-align:center;font-size:17px">${ic} ${t}</a>`:'';
const wn=(n=>n.length==10?'91'+n:(n.length>=11&&n.length<=13?n:''))(gDig(S.waNo)),cn=gCall(),bt=(h,ic,t,c)=>h?`<a class="btn ${c}" href="${esc(h)}" style="display:block;margin:12px 0;text-align:center;font-size:17px">${ic} ${t}</a>`:'';
const any=gOk(S.gmUrl)||gOk(S.ytUrl)||gOk(S.igUrl)||gOk(S.fbUrl)||gOk(S.mapUrl)||!!cn||!!wn;
return `<div style="text-align:center;padding-top:14px"><img src="icon-192.png" width="96" height="96" alt="" style="border-radius:22px"><h1>Veda Panchtatva</h1><p class="mut">${H('हमारे साथ जुड़ें और अपना अनुभव बताएं 🙏','Stay connected and share your experience 🙏')}</p></div>
${any?b(S.gmUrl,'⭐',H('Google पर रिव्यू दें','Write a Google review'),'')+b(S.ytUrl&&gOk(S.ytUrl)?gSub(S.ytUrl):'','▶',H('YouTube चैनल सब्सक्राइब करें','Subscribe on YouTube'),'alt')+b(S.igUrl,'📷',H('Instagram पर फॉलो करें','Follow on Instagram'),'alt')+b(S.fbUrl,'📘',H('Facebook पेज फॉलो करें','Follow on Facebook'),'alt')+bt(wn?'https://wa.me/'+wn+'?text='+gE(H('नमस्ते, मुझे जानकारी चाहिए','Hello, I need some information')):'','💬',H('WhatsApp पर मैसेज करें','Message on WhatsApp'),'alt')+b(S.mapUrl,'📍',H('मैप पर लोकेशन देखें','Open location on Maps'),'alt')+bt(cn?'tel:+'+cn:'','📞',H('हमें कॉल करें','Call us')+' ('+esc(cn.slice(-10))+')','alt'):`<div class="card mut">${H('लिंक जल्द जोड़े जाएंगे।','Links will be added soon.')}</div>`}
<button class="btn sm alt" style="margin-top:14px" onclick="try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}S.guest=1;go('home')">🌿 ${H('ऐप खोलें','Open the app')}</button>`};
{const lk=()=>location.hash==='#links';if(lk()){SCAN={done:0,r:['links']};S.guest=1;R=['links']}addEventListener('hashchange',()=>{if(lk()&&!S.staffUser){if(!S.user)S.guest=1;R=['links'];draw()}})}
function gQr(){if(typeof qrSvg!='function'||typeof bcOpen!='function')return toast('QR module load nahi hua');const u=baseU()+'#links';
bcOpen(`<div class="lbl"><b>Veda Panchtatva</b><div class="ln">${esc(H('रिव्यू · सब्सक्राइब · फॉलो · WhatsApp · मैप · कॉल','Review · Subscribe · Follow · WhatsApp · Map · Call'))}</div><div class="qr">${qrSvg(u)}</div><div class="lm">${esc(H('स्कैन करें','Scan to connect'))}</div></div>`,'Review / YouTube / Instagram / WhatsApp / Map / Call QR',1)}
{const _hm=V.home;V.home=(...a)=>gHome()+_hm(...a)+gSoc()}

/* ---------- Referral ---------- */
let RFL=[],rfUn=null,rfMode='';
const rfVal=()=>S.rfv!=null&&S.rfv!==''&&!isNaN(+S.rfv)?+S.rfv:100,rfMy=()=>FB?RFL:(S.referrals||[]);
function rfCred(){if(!S.user)return[];const used=new Set(myOrd().filter(o=>o.st!='Cancelled'&&o.rrId).map(o=>o.rrId));return rfMy().filter(r=>r.refBy==S.user.mobile&&r.st=='Delivered'&&!used.has(r.orderId))}
OPT.rfInfo=base=>{if(!S.user||!(base>0))return{d:0};const v=rfVal();if(v<=0)return{d:0};let d=0,fa=0,ra=0,rr=null;
if(S.user.refBy&&S.user.refBy!=S.user.mobile&&!myOrd().some(o=>o.st!='Cancelled')){fa=Math.min(base,v);d+=fa}
const cr=rfCred();if(cr.length&&base-d>0){ra=Math.min(base-d,v);d+=ra;rr=cr[0].orderId}
return{d,fa,ra,rr}};
OPT.rfPlaced=o=>{if(!(o&&o.rfF>0&&o.refBy))return;const r={refBy:o.refBy,friend:S.user.mobile,name:S.user.name,orderId:o.id,st:'Placed',ts:Date.now()};
if(!FB){(S.referrals=S.referrals||[]).push(r);save();return}db.collection('referrals').doc(o.id).set({...r,uid:auth.currentUser.uid}).catch(e=>console.warn('referral:',e.code))};
OPT.rfSt=(o,v)=>{if(!(o&&o.rfF>0&&o.refBy))return;
if(!FB){const r=(S.referrals||[]).find(x=>x.orderId==o.id);if(r)r.st=v;return}db.collection('referrals').doc(o.id).set({st:v},{merge:true}).catch(e=>console.warn('referral:',e.code))};
function rfWatch(){if(rfUn){try{rfUn()}catch(e){}rfUn=null}RFL=[];rfMode='cus';if(!FB||!S.user)return;
try{rfUn=db.collection('referrals').where('refBy','==',S.user.mobile).onSnapshot(sn=>{RFL=sn.docs.map(x=>x.data());rd()},e=>console.warn('referrals:',e.code))}catch(e){}}
function rfText(){return 'Namaste! Veda Panchtatva Wellness & Organic Solutions app par asli organic products aur health guidance milti hai.\nApp: '+gLink()+'\nRegister karte waqt referral me mera mobile number '+S.user.mobile+' daalein — aapko pehle order par ₹'+rfVal()+' ki chhoot milegi.'}
function rfShare(){const t=rfText();if(navigator.share){navigator.share({text:t}).catch(()=>{});return}window.open('https://wa.me/?text='+gE(t),'_blank')}
function rfCopy(){const t=rfText();try{navigator.clipboard.writeText(t).then(()=>toast(H('कॉपी हो गया ✓','Copied ✓')))}catch(e){toast(t)}}

/* ---------- Review prompt ---------- */
const rvKey='ptows_rv',rvGet=()=>{try{return JSON.parse(localStorage.getItem(rvKey)||'[]')}catch(e){return[]}};
const rvMark=id=>{try{const a=rvGet();if(!a.includes(id)){a.push(id);localStorage.setItem(rvKey,JSON.stringify(a.slice(-50)))}}catch(e){}};
const rvDel=o=>{const h=(o.hist||[]).slice().reverse().find(x=>x.st=='Delivered');return h?h.ts:(o.ts||0)};
function rvPend(){if(!S.user)return null;const done=rvGet();return myOrd().filter(o=>o.st=='Delivered'&&!done.includes(o.id)&&Date.now()-rvDel(o)<10*864e5).sort((a,b)=>rvDel(b)-rvDel(a))[0]||null}
let RVS=0,RV={oid:'',n:0};
const rvClose=()=>{const m=document.getElementById('gmod');if(m)m.remove()};
function rvHtml(){const n=RV.n,st=[1,2,3,4,5].map(i=>`<button type="button" class="gst ${i<=n?'on':''}" aria-label="${i}" onclick="rvStar(${i})">★</button>`).join('');
let b;if(!n)b=`<h3>${H('क्या आपको हमारी सेवा पसंद आई?','Did you like our service?')}</h3><div>${st}</div><button type="button" class="btn sm alt" onclick="rvClose()">${H('बाद में','Later')}</button>`;
else if(n>=4)b=`<h3>${H('धन्यवाद! 🙏','Thank you! 🙏')}</h3><div>${st}</div>${S.rvUrl?`<p class="mut">${H('क्या आप Play Store पर भी 5-स्टार देंगे? इससे हमें बहुत मदद मिलती है।','Would you also give us 5 stars on the Play Store? It helps us a lot.')}</p><button type="button" class="btn" onclick="rvPlay()">⭐ ${H('Play Store पर रेट करें','Rate on Play Store')}</button>`:''}<button type="button" class="btn sm alt" onclick="rvClose()">${H('बंद करें','Close')}</button>`;
else b=`<h3>${H('हमें खेद है 🙏','We are sorry 🙏')}</h3><div>${st}</div><p class="mut">${H('क्या कमी रही? हमें बताएं, हम तुरंत ठीक करेंगे।','What went wrong? Tell us and we will fix it right away.')}</p><textarea id="rvt" rows="3"></textarea><button type="button" class="btn" onclick="rvFb()">💬 ${H('WhatsApp पर बताएं','Tell us on WhatsApp')}</button><button type="button" class="btn sm alt" onclick="rvClose()">${H('बंद करें','Close')}</button>`;
return `<div class="gbox">${b}</div>`}
function rvOpen(oid){rvClose();rvMark(oid);RV={oid,n:0};const m=document.createElement('div');m.id='gmod';m.innerHTML=rvHtml();document.body.appendChild(m)}
function rvStar(n){RV.n=n;const m=document.getElementById('gmod');if(m)m.innerHTML=rvHtml()}
function rvPlay(){window.open(S.rvUrl,'_blank');rvClose()}
function rvFb(){const t=(document.getElementById('rvt')||{}).value||'';gWaOpen('Order #'+RV.oid+' ke baare me feedback — Rating: '+RV.n+'/5\n'+t+'\n'+(S.user?S.user.name+' · '+S.user.mobile:''));rvClose()}
{const _oc=OPT.ordCust;OPT.ordCust=o=>(_oc?_oc(o):'')+(o&&o.st=='Delivered'?`<button class="btn sm alt" onclick="rvOpen('${esc(o.id)}')">⭐ ${H('रेट करें','Rate us')}</button>`:'')}

/* ---------- Account page extras ---------- */
function gAcct(){const me=S.user.mobile,v=rfVal(),all=rfMy().filter(r=>r.refBy==me),dn=all.filter(r=>r.st=='Delivered').length,cr=rfCred().length;
return `<div class="grid2" style="margin-top:10px"><div class="tile" onclick="go('${(S.user.hc||[]).length?'forme':'onb'}')">💚 ${H('आपके लिए','For you')}</div><div class="tile" onclick="gHelp()">💬 ${H('हेल्प और सपोर्ट','Help & Support')}</div></div>`
+(v>0?`<div class="card"><b>🎁 ${H('दोस्त को भेजें, दोनों को छूट','Refer a friend — both get a discount')}</b><div class="mut">${H('दोस्त के पहले ऑर्डर पर ₹'+v+' की छूट और आपके अगले ऑर्डर पर भी ₹'+v+' की छूट (दोस्त का ऑर्डर डिलीवर होने पर)।','Your friend gets ₹'+v+' off the first order, and you get ₹'+v+' off your next order once your friend\'s order is delivered.')}</div><div style="margin:6px 0">${H('आपका रेफरल कोड','Your referral code')}: <b>${esc(me)}</b></div>${all.length?`<div class="mut">${H('दोस्तों के ऑर्डर','Friends\' orders')}: ${all.length} · ${H('डिलीवर','delivered')}: ${dn}</div>`:''}${cr?`<div class="note">🎉 ${H('आपके '+cr+' रेफरल रिवार्ड तैयार हैं — अगले ऑर्डर पर अपने आप लगेंगे।',cr+' referral reward(s) ready — applied automatically on your next order.')}</div>`:''}<div class="acts" style="flex-wrap:wrap;gap:6px"><button class="btn sm" onclick="rfShare()">📤 ${H('शेयर करें','Share')}</button><button class="btn sm alt" onclick="rfCopy()">📋 ${H('कॉपी','Copy')}</button></div></div>`:'')}
function gAcctQr(){if(typeof qrSvg!='function')return '';const u=baseU()+'#links';
return `<div class="card" style="text-align:center"><b>📲 ${H('हमसे जुड़ें','Connect with us')}</b><div class="mut">${H('स्कैन करें — रिव्यू, YouTube, Instagram, WhatsApp, मैप और कॉल एक ही जगह।','Scan — Review, YouTube, Instagram, WhatsApp, Map and Call in one place.')}</div><div style="width:170px;margin:8px auto;background:#fff;padding:8px;border-radius:8px">${qrSvg(u).replace('<svg','<svg style="width:100%;height:auto;display:block"')}</div><div class="acts" style="flex-wrap:wrap;gap:6px;justify-content:center"><button class="btn sm" onclick="go('links')">🔗 ${H('खोलें','Open')}</button></div></div>`}
{const _ac=V.acct;V.acct=(...a)=>{const r=_ac(...a);return S.user?r+gAcct()+gAcctQr():r}}

/* ---------- Admin settings card ---------- */
function gSet(f){const wa=gDig(f.wa.value),rv=f.rv.value.trim();if(wa&&wa.length<10)return toast('WhatsApp number 10 digit ka daalein');if(rv&&!/^https:\/\//i.test(rv))return toast('Review link https:// se shuru hona chahiye');
const yt=f.yt.value.trim(),ig=f.ig.value.trim();if((yt&&!/^https:\/\//i.test(yt))||(ig&&!/^https:\/\//i.test(ig)))return toast('YouTube / Instagram link https:// se shuru hona chahiye');S.ytUrl=yt;S.igUrl=ig;const fb=f.fb.value.trim();if(fb&&!/^https:\/\//i.test(fb))return toast('Facebook link https:// se shuru hona chahiye');S.fbUrl=fb;const gm=f.gm.value.trim();if(gm&&!/^https:\/\//i.test(gm))return toast('Google review link https:// se shuru hona chahiye');S.gmUrl=gm;const mp=f.mp.value.trim(),cl=gDig(f.cl.value);if(mp&&!/^https:\/\//i.test(mp))return toast('Map link https:// se shuru hona chahiye');if(cl&&cl.length<10)return toast('Call number 10 digit ka daalein');S.mapUrl=mp;S.callNo=cl.slice(-10);S.waNo=wa;S.rvUrl=rv;S.rfv=Math.max(0,+f.rf.value||0);save();toast('Saved ✓');draw()}
OPT.growUI=()=>{if(FB&&S.staffUser&&S.staffUser.role=='super'&&rfMode!='adm'){if(rfUn){try{rfUn()}catch(e){}}RFL=[];rfMode='adm';try{rfUn=db.collection('referrals').onSnapshot(sn=>{RFL=sn.docs.map(x=>x.data()).sort((a,b)=>(b.ts||0)-(a.ts||0));rd()},e=>console.warn('referrals:',e.code))}catch(e){}}
const L=(FB?RFL:(S.referrals||[]).slice().reverse()).slice(0,10);
return `<form class="card" onsubmit="event.preventDefault();gSet(this)"><b>⭐ Support, reviews & referral</b><label>WhatsApp support number (10 digit)<input name="wa" inputmode="numeric" value="${esc(S.waNo||'')}" placeholder="98XXXXXXXX"></label><label>Play Store review link<input name="rv" value="${esc(S.rvUrl||'')}" placeholder="https://play.google.com/store/apps/details?id=..."></label><label>Google review link (Google Business Profile se)<input name="gm" value="${esc(S.gmUrl||'')}" placeholder="https://g.page/r/XXXX/review"></label><label>YouTube channel link<input name="yt" value="${esc(S.ytUrl||'')}" placeholder="https://www.youtube.com/@yourchannel"></label><label>Instagram page link<input name="ig" value="${esc(S.igUrl||'')}" placeholder="https://www.instagram.com/yourpage"></label><label>Facebook page link<input name="fb" value="${esc(S.fbUrl||'')}" placeholder="https://www.facebook.com/yourpage"></label><label>Google Maps location link (Maps me shop search karke Share → Copy link)<input name="mp" value="${esc(S.mapUrl||'')}" placeholder="https://maps.app.goo.gl/XXXX"></label><label>Call number (10 digit)<input name="cl" inputmode="numeric" value="${esc(S.callNo||'')}" placeholder="98XXXXXXXX"></label><label>Referral discount ₹ (dost aur referrer dono ke liye, 0 = band)<input name="rf" type="number" min="0" value="${rfVal()}"></label><div class="mut">Dost ke pehle order par turant discount lagta hai. Referrer ko discount tab milta hai jab dost ka order "Delivered" mark hota hai.</div><button class="btn">Save</button><button type="button" class="btn alt" onclick="gQr()">🔳 Review / YouTube / Instagram / WhatsApp / Map / Call QR</button></form>
<div class="card"><b>🎁 Referrals</b>${L.length?L.map(r=>`<div class="arow"><div class="nm">${esc(r.name||r.friend)} (${esc(r.friend)})<div class="mut">Referrer: ${esc(r.refBy)} · #${esc(r.orderId)}</div></div><span class="tag">${esc(r.st)}</span></div>`).join(''):'<div class="mut">—</div>'}</div>`};

/* ---------- Wiring: after login -> onboarding; after every draw -> support button + review popup ---------- */
{const _af=after;after=function(){try{if(S.user){gLoadLocal();if(!S.user.hcDone&&!S.ret&&!(SCAN&&!SCAN.done))S.ret=['onb'];rfWatch()}}catch(e){console.error('growth after:',e)}return _af.apply(this,arguments)}}
function gUpd(){if(S.user&&R[0]=='home'&&!RVS){const p=rvPend();if(p){RVS=1;setTimeout(()=>{if(R[0]=='home'&&!document.getElementById('gmod'))rvOpen(p.id)},1500)}}}
{const _dr=draw;draw=function(){const r=_dr.apply(this,arguments);try{gUpd()}catch(e){console.error('growth draw:',e)}return r}}
