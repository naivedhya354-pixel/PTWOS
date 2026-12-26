/* ===== Webinar / Meeting + public registration (no login needed) + owner "Webinar" & "Registration" tabs =====
   - Owner adds webinars / meetings (stored in config/meta -> S.webs, publicly readable like the catalog)
   - Anyone can open the webinar form (without login), see details, pay the fee (Razorpay) and register
   - Registrations go to Firestore collection "webreg" (+ tiny "webidx" doc to stop duplicate registration of same mobile)
   - Owner: registrants list per event, history, WhatsApp reminders (wa.me links), manual add, P&L income (auto)  */
const WB={sel:'',done:null,busy:0,tab:'up',open:'',edit:'',rt:'w',rq:'',rev:'',lim:100};
const wbL=()=>S.webs=S.webs||[],wbRg=()=>S.webreg=S.webreg||[];
const wbLd=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const wbTs=e=>{const t=new Date((e.date||'')+'T'+(e.time||'00:00'));return isNaN(t)?0:t.getTime()};
const wbPast=e=>wbTs(e)+3*36e5<Date.now();            /* moved to History 3 hours after start */
const wbOpenNow=e=>!!e.on&&wbTs(e)+18e5>Date.now();     /* registration open until 30 min after start */
const wbFee=e=>Math.max(0,+e.fee||0);
const wbT12=t=>{const m=String(t||'').match(/^(\d{1,2}):(\d{2})/);if(!m)return '';let h=+m[1];const ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+m[2]+' '+ap};
const wbDt=e=>fmtD(e.date)+(e.time?' · '+wbT12(e.time):'');
const wbKind=e=>e.kind=='meeting'?H('मीटिंग','Meeting'):H('वेबिनार','Webinar');
const wbOpenL=()=>wbL().filter(e=>wbOpenNow(e)).sort((a,b)=>wbTs(a)-wbTs(b));
const wbRid=r=>r._id||(r.wid+'_'+r.mobile);
const wbLink=e=>{let b=(S.baseUrl&&/^https?:\/\//i.test(S.baseUrl))?S.baseUrl:location.origin+location.pathname;b=b.split('#')[0].split('?')[0];return b+'?webinar='+(e?e.id:'1')};
const wbCopyTxt=t=>{const ok=()=>toast(H('कॉपी हो गया ✓','Copied ✓'));try{navigator.clipboard.writeText(t).then(ok,()=>prompt('Copy:',t))}catch(x){prompt('Copy:',t)}};

/* ---------- deep link: ?webinar or #webinar opens the registration page directly (share this link on WhatsApp) ---------- */
try{const u=new URLSearchParams(location.search),h=location.hash;if(u.has('webinar')||/webinar/i.test(h)){const id=u.get('webinar');if(id&&id!='1')WB.sel=id;R=['web'];S.ret=['web']}}catch(e){}

/* ---------- PUBLIC SIDE ---------- */
const wbDetail=e=>`<div class="card" style="border:1.5px solid var(--g,#C69A3A)"><div class="row"><b style="font-size:18px">${esc(e.title)}</b><span class="tag">${wbKind(e)}</span></div>
${e.doc?`<div style="margin-top:6px">🩺 <b>${esc(e.doc)}</b></div>`:''}<div style="margin-top:4px">📅 ${esc(fmtD(e.date))}${e.time?' &nbsp;🕒 '+esc(wbT12(e.time)):''}</div>
<div style="margin-top:4px">💳 ${H('रजिस्ट्रेशन फीस','Registration fee')}: <b>${wbFee(e)?inr(wbFee(e)):H('फ्री','Free')}</b></div>${e.desc?`<p class="mut" style="white-space:pre-wrap;margin:8px 0 0">${esc(e.desc)}</p>`:''}</div>`;
const wbCard=()=>{const L=wbOpenL();if(!L.length)return '';const e=L[0];return `<div class="card" style="border:1.5px solid var(--g,#C69A3A)"><div class="row"><b>🎥 ${H('आने वाला वेबिनार','Upcoming webinar')}</b>${L.length>1?`<span class="tag">+${L.length-1}</span>`:''}</div><b>${esc(e.title)}</b><div class="mut">📅 ${esc(wbDt(e))}${e.doc?' · 🩺 '+esc(e.doc):''}</div><button class="btn" onclick="WB.sel='${e.id}';WB.done=null;go('web')">${H('रजिस्टर करें','Register now')} · ${wbFee(e)?inr(wbFee(e)):H('फ्री','Free')}</button></div>`};
V.web=()=>{const L=wbOpenL(),d=WB.done,home=(S.user||S.guest)?`<button class="btn alt" onclick="go('home')">${H('होम पर जाएं','Go to home')}</button>`:`<button class="btn alt" onclick="go('login','c')">${H('ऐप में लॉगिन / नया खाता','App login / Create account')}</button><button class="btn alt" onclick="S.guest=1;go('home')">${H('बिना लॉगिन ऐप देखें','Browse app without login')}</button>`;
let h=`<h1>🎥 ${H('वेबिनार रजिस्ट्रेशन','Webinar registration')}</h1>`;
if(d){return h+(d.err?`<div class="card"><b style="color:var(--bad)">⚠️ ${H('रजिस्ट्रेशन सेव नहीं हो पाया','Registration could not be saved')}</b><p class="mut">${d.payid?H('आपका पेमेंट हो चुका है। कृपया यह Payment ID और अपना नाम/मोबाइल हमें WhatsApp करें, हम आपको रजिस्टर कर देंगे:','Your payment went through. Please WhatsApp us this Payment ID with your name and mobile and we will register you:')+' <b>'+esc(d.payid)+'</b>':H('कृपया दोबारा कोशिश करें।','Please try again.')}</p><div class="mut">${esc(d.err)}</div></div>`
:d.pend?`<div class="card"><b>🕒 ${H('रजिस्ट्रेशन रिक्वेस्ट भेज दी गई','Registration request sent')}</b><p>${H('धन्यवाद','Thank you')} <b>${esc(d.name)}</b>. ${H('आपकी रिक्वेस्ट इस वेबिनार के लिए मिल गई है:','We received your request for:')} <b>${esc(d.title)}</b></p><p class="mut">${H('रजिस्ट्रेशन फीस मिलने की पुष्टि होते ही आपका रजिस्ट्रेशन कन्फर्म कर दिया जाएगा और WhatsApp पर जॉइन लिंक भेजा जाएगा। कृपया फीस सीधे हमें भेज दें (UPI / कैश) और हमें WhatsApp पर बताएं।','Your registration will be confirmed once the owner verifies the registration fee, and the joining link will be sent on WhatsApp. Please pay the fee to us directly (UPI / cash) and let us know on WhatsApp.')}</p></div>`:`<div class="card"><b>✅ ${H('रजिस्ट्रेशन हो गया!','You are registered!')}</b><p>${H('धन्यवाद','Thank you')} <b>${esc(d.name)}</b>. ${H('आपका रजिस्ट्रेशन इस वेबिनार के लिए हो गया है:','You are registered for:')} <b>${esc(d.title)}</b></p><p class="mut">${H('वेबिनार से पहले आपको WhatsApp पर रिमाइंडर और जॉइन लिंक भेजा जाएगा।','You will get a reminder and the joining link on WhatsApp before the webinar.')}</p>${d.payid?`<div class="mut">${H('पेमेंट ID','Payment ID')}: <b>${esc(d.payid)}</b></div>`:''}</div>`)
+wqRidBox(d)+`<button class="btn" onclick="WB.done=null;draw()">${H('किसी और को रजिस्टर करें','Register another person')}</button>`+home}
if(FB&&!RDY.meta)return h+`<div class="card mut">${H('लोड हो रहा है…','Loading…')}</div>`;
if(!L.length)return h+`<div class="card mut">${H('अभी कोई वेबिनार निर्धारित नहीं है। नई तारीख की जानकारी जल्द मिलेगी।','No webinar is scheduled right now. New dates will be announced soon.')}</div>`+home;
const e=L.find(x=>x.id==WB.sel)||L[0],u=S.user||{},fee=wbFee(e);
return h+(L.length>1?`<div class="chips">${L.map(x=>`<span class="chip" style="${x.id==e.id?'background:var(--g);color:#fff':''}" onclick="WB.sel='${x.id}';draw()">${esc(x.title)}</span>`).join('')}</div>`:'')+wbDetail(e)
+(wqOn(e)?wqPage(e):`<form class="card" onsubmit="event.preventDefault();wbReg(this${S.rzKey?'':',1'})"><input type="hidden" name="w" value="${e.id}"><b>${H('रजिस्ट्रेशन फॉर्म','Registration form')}</b>
<label>${H('नाम','Name')}<input name="n" required value="${esc(u.name||'')}"></label><label>${H('मोबाइल नंबर (WhatsApp)','Mobile number (WhatsApp)')}<input name="m" required pattern="[0-9]{10}" inputmode="numeric" maxlength="10" value="${esc(u.mobile||'')}"></label><label>${H('शहर / स्थान','City / Place')}<input name="c" required value="${esc(u.city||'')}"></label>
<label>${H('आपका सवाल / समस्या (वैकल्पिक)','Your question / concern (optional)')}<textarea name="q"></textarea></label>
${fee?`<label>${H('पेमेंट रेफरेंस / UTR (अगर सीधे UPI से भेजा हो — वैकल्पिक)','Payment reference / UTR (if you paid directly by UPI — optional)')}<input name="pr"></label>`:''}
${fee&&S.rzKey?`<button class="btn" ${WB.busy?'disabled':''}>${H('₹'+fee+' भुगतान करके रजिस्टर करें','Pay ₹'+fee+' & register')}</button>`:''}
${fee?`<button type="${S.rzKey?'button':'submit'}" class="btn ${S.rzKey?'alt':''}" ${WB.busy?'disabled':''} ${S.rzKey?`onclick="if(this.form.reportValidity())wbReg(this.form,1)"`:''}>${H('बिना ऑनलाइन पेमेंट रजिस्टर करें (ओनर कन्फर्म करेंगे)','Register without online payment (owner will confirm)')}</button><div class="mut" style="margin-top:6px">${H('फीस मिलने की पुष्टि के बाद ही आपका रजिस्ट्रेशन कन्फर्म होगा।','Your registration is confirmed only after the owner verifies the fee.')}</div>`:`<button class="btn" ${WB.busy?'disabled':''}>${H('फ्री रजिस्टर करें','Register free')}</button>`}</form>`)+`<div class="note">${tr('disc')}</div>`+home};
async function wbDup(id){if(!FB)return wbRg().some(x=>wbRid(x)==id);try{return (await db.collection('webidx').doc(id).get()).exists}catch(e){return false}}
async function wbReg(f,pend,X){if(WB.busy)return;const e=wbL().find(x=>x.id==f.w.value);if(!e||!wbOpenNow(e))return toast(H('यह रजिस्ट्रेशन बंद हो चुका है','This registration is closed'));
const n=f.n.value.trim(),m=f.m.value.replace(/\D/g,'').slice(-10),c=f.c.value.trim();if(!n)return toast(H('नाम लिखें','Enter your name'));if(m.length!=10)return toast(H('10 अंकों का मोबाइल नंबर लिखें','Enter a 10-digit mobile number'));if(!c)return toast(H('शहर / स्थान लिखें','Enter your city / place'));
WB.busy=1;if(await wbDup(e.id+'_'+m)){WB.busy=0;return toast(H('यह मोबाइल इस वेबिनार के लिए पहले से रजिस्टर है','This mobile is already registered for this webinar'))}
const fee=wbFee(e),rec={wid:e.id,wt:e.title,name:n,mobile:m,city:c,q:f.q.value.trim(),fee,payst:fee>0?'Paid':'Free',payid:'',ts:Date.now(),date:wbLd(Date.now())};if(X&&X.ans){rec.ans=X.ans;rec.rid=X.rid}
if(!fee)return wbSave(rec);
if(pend||!S.rzKey){rec.payst='Pending';rec.ref=((f.pr&&f.pr.value)||'').trim();return wbSave(rec)}   /* no online payment: owner confirms after checking the fee, only then it counts in P&L */
try{await rzLoad()}catch(x){WB.busy=0;return toast(H('पेमेंट के लिए इंटरनेट चाहिए','Internet is needed for payment'))}
try{const r=new Razorpay({key:S.rzKey,amount:Math.round(fee*100),currency:'INR',name:'Veda Panchtatva Wellness',description:(e.kind=='meeting'?'Meeting: ':'Webinar: ')+e.title,prefill:{name:n,contact:m},notes:{webinar:e.id,mobile:m},theme:{color:'#C69A3A'},
handler:resp=>{rec.payid=resp.razorpay_payment_id;wbSave(rec)},modal:{ondismiss:()=>{if(!rec.payid){WB.busy=0;toast(H('पेमेंट रद्द हुआ, रजिस्ट्रेशन नहीं हुआ','Payment cancelled, not registered'));draw()}}}});
r.on('payment.failed',x=>{WB.busy=0;toast(H('पेमेंट फेल: ','Payment failed: ')+((x&&x.error&&x.error.description)||''))});r.open()}catch(x){WB.busy=0;toast(H('पेमेंट में समस्या: ','Payment error: ')+x.message)}}
function wbSave(rec){const id=rec.wid+'_'+rec.mobile,ok=()=>{WB.busy=0;WB.done={name:rec.name,title:rec.wt,payid:rec.payid,pend:rec.payst=='Pending',rid:rec.rid||''};wqDone(rec.wid);draw();scrollTo(0,0)},fail=er=>{WB.busy=0;WB.done={err:er.code||er.message||'error',payid:rec.payid};draw();scrollTo(0,0)};
if(!FB){wbRg().push({...rec,_id:id});save();return ok()}
const put=(r,fb)=>{const b=db.batch();b.set(db.collection('webreg').doc(id),clean(r));b.set(db.collection('webidx').doc(id),{t:1});b.commit().then(ok).catch(er=>{if(!fb&&r.ans&&er&&er.code=='permission-denied')return put(wbFlat(r),1);fail(er)})};put(rec,0)}

/* ---------- OWNER: Webinar / Meeting tab ---------- */
const wbDefMsg=e=>S.lang=='hi'?`Namaste {name} ji 🙏\nVeda Panchtatva ka ${e.kind=='meeting'?'meeting':'webinar'} "{title}" {date} ko {time} baje hai.${e.doc?'\nSpeaker: {doctor}':''}\nJoin link: {link}\nKripya samay par judein. Dhanyavaad!`:`Hello {name} 🙏\nVeda Panchtatva ${e.kind=='meeting'?'meeting':'webinar'} "{title}" is on {date} at {time}.${e.doc?'\nSpeaker: {doctor}':''}\nJoin link: {link}\nPlease join on time. Thank you!`;
const wbMsg=(e,r)=>String(e.rmsg||wbDefMsg(e)).replace(/\{name\}/g,r.name||'').replace(/\{title\}/g,e.title||'').replace(/\{date\}/g,fmtD(e.date)).replace(/\{time\}/g,wbT12(e.time)).replace(/\{doctor\}/g,e.doc||'').replace(/\{link\}/g,e.link||H('(link jald bheja jayega)','(link will be shared soon)'));
const wbForm=e=>{e=e||{};const ed=!!e.id,k=e.kind||'webinar',t=(n,l,v,x)=>`<label>${l}<input name="${n}" value="${esc(v)}" ${x||''}></label>`;
return `<form class="card" id="wbf" onsubmit="event.preventDefault();wbSv(this)"><b>${ed?'✏️ Edit':'➕ New'} webinar / meeting</b>
<label>Type<select name="k" onchange="if(!WB.edit)this.form.fee.value=this.value=='meeting'?0:32"><option value="webinar" ${k=='webinar'?'selected':''}>Webinar</option><option value="meeting" ${k=='meeting'?'selected':''}>Meeting</option></select></label>
${t('t',H('Title (jaise: Diabetes Webinar)','Title (e.g. Diabetes Webinar)'),e.title||'','required')}${t('d','Doctor / Speaker',e.doc||'')}<div class="grid2"><label>Date<input type="date" name="dt" required value="${esc(e.date||'')}"></label><label>Time<input type="time" name="tm" required value="${esc(e.time||'')}"></label></div>
${t('l','Join link (Zoom / Meet / YouTube — https://...)',e.link||'','inputmode="url" autocapitalize="off"')}<label>${H('Details (customer ko form ke upar dikhegi)','Details (shown to customer above the form)')}<textarea name="x">${esc(e.desc||'')}</textarea></label>
<label>${H('Registration fee (₹) — webinar ke liye 32, free ke liye 0','Registration fee (₹) — 32 for webinar, 0 for free')}<input name="fee" type="number" min="0" step="1" value="${esc(ed?(+e.fee||0):32)}"></label>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="on" style="width:auto" ${ed?(e.on?'checked':''):'checked'}> Public registration open</label>
${wbqBld(e)}<button class="btn">${ed?'Save changes':'Add'}</button>${ed?`<button type="button" class="btn alt" onclick="WB.edit='';WB.qb=null;draw()">Cancel</button>`:''}</form>`};
function wbSv(f){const t=f.t.value.trim(),l=f.l.value.trim();if(!t)return toast(H('Title daalein','Enter a title'));if(!f.dt.value||!f.tm.value)return toast(H('Date aur time daalein','Enter date and time'));if(l&&!/^https?:\/\//i.test(l))return toast(H('Link https:// se shuru hona chahiye','Link must start with https://'));
const qs=wbqRead();if(qs===null)return;const p={kind:f.k.value,title:t,doc:f.d.value.trim(),date:f.dt.value,time:f.tm.value,link:l,desc:f.x.value.trim(),fee:Math.max(0,+f.fee.value||0),on:f.on.checked?1:0,qs},L=wbL();
if(WB.edit){const e=L.find(x=>x.id==WB.edit);if(e)Object.assign(e,p);WB.edit=''}else{const e={id:'w'+uid(),ts:Date.now(),...p};L.push(e);WB.open=e.id}
WB.qb=null;save();toast('Saved ✓');draw()}
function wbTog(id){const e=wbL().find(x=>x.id==id);if(!e)return;e.on=e.on?0:1;save();draw()}
function wbDel(id){const n=wbRg().filter(r=>r.wid==id).length;if(!confirm(H('Ye event delete karein?','Delete this event?')+(n?' '+n+H(' registrations ka record rahega (Registration tab me).',' registration records will remain (in Registration tab).'):'')))return;S.webs=wbL().filter(x=>x.id!=id);save();toast('Deleted');draw()}
function wbShare(id){const e=wbL().find(x=>x.id==id);if(!e)return;const t=`🎥 ${e.title}\n${e.doc?'🩺 '+e.doc+'\n':''}📅 ${fmtD(e.date)} ${wbT12(e.time)}\n💳 ${H('रजिस्ट्रेशन फीस','Registration fee')}: ${wbFee(e)?'₹'+wbFee(e):H('फ्री','Free')}\n\n${H('यहाँ रजिस्टर करें (लॉगिन की ज़रूरत नहीं)','Register here (no login needed)')}:\n${wbLink(e)}`;window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')}
function wbMsgSave(f,id){const e=wbL().find(x=>x.id==id);if(!e)return;const v=f.m.value.trim();e.rmsg=v==wbDefMsg(e)?'':v;save();toast('Message saved ✓');draw()}
function wbMark(rid){const r=wbRg().find(x=>wbRid(x)==rid);if(!r)return;r.rem=Date.now();if(!FB){save();return}db.collection('webreg').doc(rid).update({rem:r.rem}).catch(e=>toast(e.code))}
function wbNext(id){const e=wbL().find(x=>x.id==id),r=wbRg().find(x=>x.wid==id&&!x.rem&&wbElig(x)&&/^\d{10}$/.test(x.mobile));if(!e)return;if(!r)return toast(H('Sabko reminder ja chuka hai ✓','Reminders sent to everyone ✓'));wbMark(wbRid(r));window.open('https://wa.me/91'+r.mobile+'?text='+encodeURIComponent(wbMsg(e,r)),'_blank')}
function wbNums(id){const L=wbRg().filter(r=>r.wid==id&&wbElig(r));wbCopyTxt(L.map(r=>r.mobile).join(', '))}
function wbResetRem(id){if(!confirm(H('Reminder ka "done" nishan hata dein? (dobara reminder bhejne ke liye)','Clear the reminder "done" marks? (to send reminders again)')))return;wbRg().filter(r=>r.wid==id&&r.rem).forEach(r=>{delete r.rem;if(FB)db.collection('webreg').doc(wbRid(r)).update({rem:firebase.firestore.FieldValue.delete()}).catch(e=>toast(e.code))});if(!FB)save();draw()}
function wbAdd(f,id){const e=wbL().find(x=>x.id==id),m=f.m.value.replace(/\D/g,'').slice(-10),n=f.n.value.trim();if(!e)return;if(!n||m.length!=10)return toast(H('Naam aur 10 digit mobile daalein','Enter name and a 10-digit mobile'));if(wbRg().some(x=>x.wid==id&&x.mobile==m))return toast(H('Ye mobile pehle se list me hai','This mobile is already in the list'));
const rec={wid:id,wt:e.title,name:n,mobile:m,city:f.c.value.trim(),fee:0,payst:'Manual',payid:'',ts:Date.now(),date:wbLd(Date.now())},rid=id+'_'+m;
if(!FB){wbRg().push({...rec,_id:rid});save();f.reset();return draw()}const b=db.batch();b.set(db.collection('webreg').doc(rid),clean(rec));b.set(db.collection('webidx').doc(rid),{t:1});b.commit().then(()=>{toast('Added ✓');f.reset()}).catch(er=>toast(er.code))}
function wbDelR(rid){const r=wbRg().find(x=>wbRid(x)==rid);if(!r||!confirm(H(r.name+' ko list se hata dein?','Remove '+r.name+' from list?')))return;if(!FB){S.webreg=wbRg().filter(x=>wbRid(x)!=rid);save();return draw()}const b=db.batch();b.delete(db.collection('webreg').doc(rid));b.delete(db.collection('webidx').doc(rid));b.commit().then(()=>toast('Removed')).catch(e=>toast(e.code))}
const wbElig=r=>r.payst=='Pending'?false:(r.payst!='Paid'||!!r.ver);   /* paid entries count (P&L, reminders) only after owner verifies the Payment ID in Razorpay */
function wbConfirm(rid){const r=wbRg().find(x=>wbRid(x)==rid);if(!r||r.payst!='Pending')return;
if(!confirm(H('Kya aapko '+r.name+' ki registration fee ₹'+(+r.fee||0)+' mil gayi? Confirm karne par registration pakka hoga aur ye P&L me income me judega.','Have you received '+r.name+'\'s registration fee of ₹'+(+r.fee||0)+'? On confirming, the registration is final and the fee is added to P&L income.')))return;
const up={payst:'Paid',ver:Date.now(),cm:1};Object.assign(r,up);
if(!FB){save();return draw()}db.collection('webreg').doc(rid).update(up).then(()=>toast(H('Confirmed ✓ — P&L me add ho gaya','Confirmed ✓ — added to P&L'))).catch(e=>toast(e.code))}
function wbVer(rid){const r=wbRg().find(x=>wbRid(x)==rid);if(!r)return;const on=!r.ver;
if(!on&&r.cm){if(!confirm(H('Confirmation wapas lein? Registration dobara "confirm baaki" ho jayega aur P&L se hat jayega.','Undo confirmation? The registration goes back to "pending" and is removed from P&L.')))return;r.payst='Pending';delete r.ver;delete r.cm;if(!FB){save();return draw()}const F=firebase.firestore.FieldValue;return db.collection('webreg').doc(rid).update({payst:'Pending',ver:F.delete(),cm:F.delete()}).then(()=>toast(H('Wapas pending','Back to pending'))).catch(e=>toast(e.code))}if(!on&&!confirm(H('Verify ka nishan hata dein?','Remove the verified mark?')))return;
if(on&&!confirm(H('Kya Razorpay Dashboard → Payments me ye Payment ID '+(r.payid||'')+' (₹'+(+r.fee||0)+') dikh rahi hai?','Do you see this Payment ID '+(r.payid||'')+' (₹'+(+r.fee||0)+') in Razorpay Dashboard → Payments?')))return;
if(on)r.ver=Date.now();else delete r.ver;if(!FB){save();return draw()}db.collection('webreg').doc(rid).update({ver:on?r.ver:firebase.firestore.FieldValue.delete()}).then(()=>toast(on?'Verified ✓':H('Verify hata diya','Verify mark removed'))).catch(e=>toast(e.code))}
const wbVBtn=r=>r.payst=='Pending'?`<button class="btn sm" onclick="wbConfirm('${wbRid(r)}')">✔ ${H('Confirm (fee mili)','Confirm (fee received)')}</button>`:r.payst=='Paid'?`<button class="btn sm ${r.ver?'alt':''}" onclick="wbVer('${wbRid(r)}')">${r.ver?(r.cm?'✅ Confirmed':'✅ Verified'):'☑ Verify'}</button>`:'';
const wbPay=r=>r.payst=='Pending'?'🕒 ₹'+(+r.fee||0)+' · '+H('fee confirm baaki (bina online payment)','fee confirmation pending (no online payment)')+(r.ref?' · Ref: '+esc(r.ref):''):r.payst=='Paid'?'💳 ₹'+(+r.fee||0)+' paid · '+(r.ver?(r.cm?'✅ owner confirmed':'✅ verified'):'⏳ verify pending'):r.payst=='Manual'?H('✋ Manual add kiya','✋ Added manually'):'🆓 Free';
const wbRow=(e,r)=>{const rid=wbRid(r),ok=/^\d{10}$/.test(r.mobile)&&wbElig(r),href=ok?'https://wa.me/91'+r.mobile+'?text='+encodeURIComponent(wbMsg(e,r)):'';
return `<div class="arow"><div class="nm">${esc(r.name)}<div class="mut">📍 ${esc(r.city||'—')} · 📞 ${esc(r.mobile)}</div><div class="mut">${wbPay(r)}${r.payid?' · '+esc(r.payid):''}${r.ts?' · '+new Date(r.ts).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):''}</div>${r.q?`<div class="mut">❓ ${esc(r.q)}</div>`:''}${wbAns(r)}${r.rem?`<div class="mut" style="color:var(--success)">✅ ${H('Reminder bheja','Reminder sent')}: ${new Date(r.rem).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</div>`:''}</div><div class="acts">${wbVBtn(r)}${href?`<a class="btn sm" target="_blank" rel="noopener" href="${href}" onclick="wbMark('${rid}')">📲 ${r.rem?'Again':'Remind'}</a>`:''}<button class="btn sm alt del" onclick="wbDelR('${rid}')">✕</button></div></div>`};
const wbPanel=e=>{const R=wbRg().filter(r=>r.wid==e.id).sort((a,b)=>(a.ts||0)-(b.ts||0)),pend=R.filter(r=>!r.rem&&wbElig(r)).length,unv=R.filter(r=>!wbElig(r)).length;
return `<div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(128,128,128,.3)"><b>👥 Registered (${R.length})</b>${R.length?` <span class="mut">· ${H('reminder baaki','reminders pending')}: ${pend}</span>`:''}${unv?`<div class="note warn">⏳ ${H(unv+' registration confirm/verify baaki hain. Online paid: Razorpay Dashboard me Payment ID match karke "☑ Verify" dabayein. Bina online payment wale: fee milne par "✔ Confirm" dabayein — tabhi unko reminder jayega aur P&L me fee judegi.',unv+' registrations are waiting for confirmation. Online paid: match the Payment ID in Razorpay Dashboard and press "☑ Verify". Without online payment: press "✔ Confirm" once the fee is received — only then they get the reminder and the fee is added to P&L.')}</div>`:''}
${R.length?`<div class="acts" style="margin:8px 0"><button class="btn sm" onclick="wbNext('${e.id}')">📲 Next reminder</button><button class="btn sm alt" onclick="wbNums('${e.id}')">📋 Copy numbers</button>${R.some(r=>r.rem)?`<button class="btn sm alt" onclick="wbResetRem('${e.id}')">↺ Reset</button>`:''}</div>`:''}
${R.map(r=>wbRow(e,r)).join('')||`<div class="mut">${H('Abhi koi registration nahi.','No registrations yet.')}</div>`}
<form onsubmit="event.preventDefault();wbMsgSave(this,'${e.id}')" style="margin-top:10px"><label>📝 WhatsApp reminder message <span class="mut">({name} {title} {date} {time} {doctor} {link})</span><textarea name="m" rows="6">${esc(e.rmsg||wbDefMsg(e))}</textarea></label><button class="btn sm alt">Save message</button></form>
${e.link?'':`<div class="note warn">${H('Join link abhi nahi daala — Edit karke Zoom/Meet link add karein, reminder me wahi jayega.','No join link added yet — Edit and add a Zoom/Meet link; it goes in the reminder.')}</div>`}
${wqIncBox(e)}
<form onsubmit="event.preventDefault();wbAdd(this,'${e.id}')" style="margin-top:10px"><b>➕ Add person manually</b><input name="n" placeholder="Name" required><input name="m" placeholder="Mobile (10 digit)" required pattern="[0-9]{10}" inputmode="numeric" maxlength="10"><input name="c" placeholder="City / Place"><button class="btn sm alt">Add</button></form></div>`};
const wbEvCard=e=>{const R=wbRg().filter(r=>r.wid==e.id),col=R.filter(r=>r.payst=='Paid'&&r.ver).reduce((a,r)=>a+(+r.fee||0),0),unv=R.filter(r=>(r.payst=='Paid'&&!r.ver)||r.payst=='Pending').length,op=wbOpenNow(e),isOpen=WB.open==e.id;
return `<div class="card"><div class="row"><b>${esc(e.title)}</b><span class="tag">${e.kind=='meeting'?'Meeting':'Webinar'}</span></div>
<div class="mut">${e.doc?'🩺 '+esc(e.doc)+' · ':''}📅 ${esc(wbDt(e))} · ${wbFee(e)?inr(wbFee(e)):'Free'}</div><div class="mut">${wqOn(e)?'❓ '+e.qs.length+' '+H('सवाल','questions')+' · ':''}👥 ${R.length} registered${col?' · 💰 '+inr(col)+' verified':''}${unv?' · ⏳ '+unv+H(' verify baaki',' to verify'):''} · ${wbPast(e)?'Completed':op?'🟢 '+H('Registration open','Registration open'):'🔴 Registration closed'}</div>
<div class="acts" style="margin-top:8px"><button class="btn sm" onclick="WB.open=WB.open=='${e.id}'?'':'${e.id}';draw()">${isOpen?'▲ Hide':'👥 List'} (${R.length})</button>${wbPast(e)?'':`<button class="btn sm alt" onclick="wbShare('${e.id}')">📤 Share link</button><button class="btn sm alt" onclick="wbCopyTxt(wbLink(wbL().find(x=>x.id=='${e.id}')))">🔗 Copy</button>`}<button class="btn sm alt" onclick="WB.edit='${e.id}';draw();scrollTo(0,0)">Edit</button>${wbPast(e)?'':`<button class="btn sm alt" onclick="wbTog('${e.id}')">${e.on?'Close reg.':'Open reg.'}</button>`}<button class="btn sm alt del" onclick="wbDel('${e.id}')">Delete</button></div>${isOpen?wbPanel(e):''}</div>`};
function wbTab(){const L=wbL(),up=L.filter(e=>!wbPast(e)).sort((a,b)=>wbTs(a)-wbTs(b)),hi=L.filter(wbPast).sort((a,b)=>wbTs(b)-wbTs(a)),cur=WB.tab=='hi'?hi:up,ee=WB.edit&&L.find(x=>x.id==WB.edit);
return wbForm(ee||null)+`<div class="card"><b>🔗 Public registration link</b><div class="mut" style="word-break:break-all">${esc(wbLink())}</div><div class="mut">${H('Ye link WhatsApp / Facebook par bhejein — customer bina login ke registration kar sakta hai.','Send this link on WhatsApp / Facebook — customers can register without login.')}</div><button class="btn sm alt" onclick="wbCopyTxt(wbLink())">📋 Copy link</button></div>
<div class="chips">${[['up','Upcoming ('+up.length+')'],['hi','History ('+hi.length+')']].map(c=>`<span class="chip" style="${WB.tab==c[0]?'background:var(--g);color:#fff':''}" onclick="WB.tab='${c[0]}';draw()">${c[1]}</span>`).join('')}</div>`
+(cur.map(wbEvCard).join('')||`<div class="card mut">${WB.tab=='hi'?H('Abhi history khali hai.','History is empty.'):H('Koi upcoming webinar / meeting nahi. Upar se add karein.','No upcoming webinar / meeting. Add one above.')}</div>`)}

/* ---------- OWNER: Registration tab (webinar list / normal list) ---------- */
const wbQ=(x,q)=>!q||[x.name,x.mobile,x.city].some(v=>String(v||'').toLowerCase().includes(q));
const rgLine=x=>`<div class="nm">${esc(x.name||'—')}<div class="mut">📍 ${esc(x.city||'—')} · 📞 ${esc(x.mobile||'')}</div></div>`;
function rgMore(){WB.lim+=100;draw()}
function rgCopy(k){const q=WB.rq.toLowerCase(),L=(k=='w'?wbRg().filter(r=>(!WB.rev||r.wid==WB.rev)):(S.users||[])).filter(x=>wbQ(x,q));wbCopyTxt(L.map(x=>[x.name,x.city||'',x.mobile].join(' | ')).join('\n'))}
function rgTab(){const q=WB.rq.toLowerCase(),W=wbRg().slice().sort((a,b)=>(b.ts||0)-(a.ts||0)),U=(S.users||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0)),td=wbLd(Date.now()),
wt=W.filter(r=>wbLd(r.ts||0)==td).length,ut=U.filter(x=>x.ts&&wbLd(x.ts)==td).length,w=WB.rt=='w',lim=WB.lim;let body='';
if(w){const F=W.filter(r=>(!WB.rev||r.wid==WB.rev)&&wbQ(r,q));body=`<label>Webinar / meeting<select onchange="WB.rev=this.value;WB.lim=100;draw()"><option value="">${H('Sab (all)','All')}</option>${wbL().slice().sort((a,b)=>wbTs(b)-wbTs(a)).map(e=>`<option value="${e.id}" ${WB.rev==e.id?'selected':''}>${esc(e.title)} · ${esc(fmtD(e.date))}</option>`).join('')}</select></label>`
+`<div class="mut" style="margin:6px 0">${F.length} registration${F.length==1?'':'s'}${wt?' · '+H('aaj '+wt+' naye',wt+' new today'):''}</div>`+(F.slice(0,lim).map(r=>`<div class="arow"><details><summary>${rgLine(r)}</summary><div class="mut"><b>${esc(r.wt||'')}</b></div><div class="mut">${wbPay(r)}${r.payid?' · '+esc(r.payid):''}</div>${r.ts?`<div class="mut">Registered: ${new Date(r.ts).toLocaleString('en-IN')}</div>`:''}${r.q?`<div class="mut">❓ ${esc(r.q)}</div>`:''}${r.rid?`<div class="mut">🆔 ${esc(r.rid)}</div>`:''}${wbAns(r)}<div class="acts" style="margin-top:6px">${wbVBtn(r)}<a class="btn sm alt" href="tel:${esc(r.mobile)}">📞 Call</a><a class="btn sm alt" target="_blank" rel="noopener" href="https://wa.me/91${esc(r.mobile)}">💬 WhatsApp</a></div></details></div>`).join('')||`<div class="mut">${H('Koi webinar registration nahi.','No webinar registrations.')}</div>`)+(F.length>lim?`<button class="btn sm alt" onclick="rgMore()">Aur dikhayein</button>`:'')}
else{const F=U.filter(x=>wbQ(x,q));body=`<div class="mut" style="margin:6px 0">${F.length} customer${F.length==1?'':'s'}${ut?' · '+H('aaj '+ut+' naye',ut+' new today'):''}</div>`+(F.slice(0,lim).map(x=>`<div class="arow"><details><summary>${rgLine(x)}</summary>${x.email?`<div class="mut">✉️ ${esc(x.email)}</div>`:''}${x.pin?`<div class="mut">PIN: ${esc(x.pin)}</div>`:''}${x.dob?`<div class="mut">🎂 ${esc(fmtD(x.dob))}</div>`:''}${x.ts?`<div class="mut">Registered: ${new Date(x.ts).toLocaleString('en-IN')}</div>`:''}<div class="mut">Login ID: ${esc(x.mobile||'')}</div><div class="acts" style="margin-top:6px"><a class="btn sm alt" href="tel:${esc(x.mobile)}">📞 Call</a><a class="btn sm alt" target="_blank" rel="noopener" href="https://wa.me/91${esc(x.mobile)}">💬 WhatsApp</a></div></details></div>`).join('')||`<div class="mut">${FB?H('Koi customer nahi (ya Firestore rules me owner ko "users" read permission nahi mili).','No customers (or the owner has no "users" read permission in Firestore rules).'):H('Koi customer nahi.','No customers.')}</div>`)+(F.length>lim?`<button class="btn sm alt" onclick="rgMore()">Aur dikhayein</button>`:'')}
return `<div class="chips">${[['w','🎥 Webinar ('+W.length+')'],['n','👤 Normal ('+U.length+')']].map(c=>`<span class="chip" style="${WB.rt==c[0]?'background:var(--g);color:#fff':''}" onclick="WB.rt='${c[0]}';WB.lim=100;draw()">${c[1]}</span>`).join('')}</div>
<div class="card"><label>🔍 Search (name / mobile / place)<input value="${esc(WB.rq)}" onchange="WB.rq=this.value.trim();WB.lim=100;draw()" placeholder="Search…"></label><button class="btn sm alt" onclick="rgCopy('${WB.rt}')">📋 Copy list</button>${body}</div>`}

/* ---------- owner header alerts: reminders pending + new registrations today ---------- */
function wbAlerts(){const out=[],now=Date.now(),td=wbLd(now);
wbL().forEach(e=>{const t=wbTs(e);if(!t||t<now-36e5||t>now+30*36e5)return;const pend=wbRg().filter(r=>r.wid==e.id&&!r.rem&&wbElig(r)).length;if(!pend)return;const dd=wbLd(t)==td?H('Aaj','Today'):H('Kal','Tomorrow');out.push(`<div class="ol" onclick="WB.open='${e.id}';WB.tab='up';go('admin','wb')">🔔 ${esc(e.title)} — ${dd} ${esc(wbT12(e.time))} — ${H(pend+' ko WhatsApp reminder baaki',pend+' WhatsApp reminders pending')}</div>`)});
const w=wbRg().filter(r=>r.ts&&wbLd(r.ts)==td&&r.payst!='Manual').length,u=(S.users||[]).filter(x=>x.ts&&wbLd(x.ts)==td).length;
const uv=wbRg().filter(r=>(r.payst=='Paid'&&!r.ver)||r.payst=='Pending').length;if(uv)out.push(`<div class="ol" onclick="go('admin','wb')">⏳ ${H(uv+' webinar registration confirm / verify baaki',uv+' webinar registrations to confirm / verify')}</div>`);
if(w||u)out.push(`<div class="ol" onclick="WB.rt='${w?'w':'n'}';go('admin','rg')">🆕 ${H('Aaj ke registration','Registrations today')}: ${w} webinar · ${u} normal</div>`);
return out.length?`<div class="offs" data-n="${out.length}">${out.join('')}</div>`:''}
const wbBar=(prev=>()=>{const a=(S.staffUser&&S.staffUser.role=='super')?wbAlerts():'';return a+(prev?prev():'')})(OPT.stBar);

/* ---------- P&L: webinar fees count as income automatically ---------- */
const wbPl=()=>wbRg().filter(r=>r.payst=='Paid'&&r.ver&&+r.fee>0).map(r=>({auto:1,type:'Income',cat:'Webinar registration fees',amt:+r.fee,date:r.ts?wbLd(r.ts):(r.date||''),branch:'',note:r.wt||''}));
if(typeof CATHI!='undefined')CATHI['Webinar registration fees']='वेबिनार रजिस्ट्रेशन फीस';
const wbPlAuto=(prev=>()=>[...(prev?prev():[]),...wbPl()])(OPT.plAuto);

/* ---------- hooks into existing screens ---------- */
const _vHome=V.home;V.home=()=>wbCard()+_vHome();
const _vLogin=V.login;V.login=m=>{const h=_vLogin(m),c=wbCard(),i=h.indexOf('</p>');return c&&i>0?h.slice(0,i+4)+c+h.slice(i+4):h};
Object.assign(OPT,{wbTab,rgTab,stBar:wbBar,plAuto:wbPlAuto});

/* =====================================================================================================
   REGISTRATION QUESTIONS (added)
   - Owner: in the Webinar/Meeting form, add any number of questions (7 answer types, required/optional, English + Hindi,
     options "English | हिन्दी"). Stored on the event as e.qs (inside config/meta, same as the rest of the event).
   - Customer: Step 1 details -> questions one at a time in a centered popup -> Step 2 review / edit / consent -> submit.
   - Draft: every answer is saved at once on this device (localStorage) and mirrored to Firestore "webdraft/<random id>".
     Closing the tab / refresh / losing internet never deletes it. It is deleted ONLY by "Confirm & Exit" (after a final
     confirmation), "Start Again" (after confirmation) or a successful registration.
   - Events without questions behave exactly as before.
   ===================================================================================================== */
(function(){const s=document.createElement('style');s.id='wqcss';s.textContent=`
.wq-ov{position:fixed;inset:0;z-index:500;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(36,22,6,.58);-webkit-tap-highlight-color:transparent}
#wqDlg{z-index:520}
.wq-card{width:100%;max-width:460px;max-height:92vh;max-height:92dvh;overflow:auto;box-sizing:border-box;background:var(--card,#fff);color:var(--ink,#333);border:1px solid var(--line,rgba(0,0,0,.18));border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.38);padding:16px 18px;padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}
.wq-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.wq-n{font-weight:800;font-size:14px;color:var(--head,var(--g,#8A5A12))}
.wq-x{border:0;background:transparent;color:inherit;font-size:22px;line-height:1;width:44px;height:44px;margin:-8px -10px -8px 0;border-radius:50%;cursor:pointer}
.wq-bar{height:7px;border-radius:9px;background:rgba(128,128,128,.25);overflow:hidden;margin:6px 0 14px}
.wq-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#E5C987,#C69A3A);transition:width .35s}
.wq-body{animation:wqIn .28s ease both}.wq-body.b{animation-name:wqInB}
@keyframes wqIn{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}
@keyframes wqInB{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}
.wq-q{font-size:19px;line-height:1.35;font-weight:800;margin:0}
.wq-hi{font-size:17px;line-height:1.4;margin:3px 0 0;opacity:.92}
.wq-rq{font-size:12px;opacity:.75;margin:6px 0 10px}
.wq-in input,.wq-in textarea{width:100%;box-sizing:border-box;font-size:16px}
.wq-op{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;text-align:left;min-height:48px;padding:10px 14px;margin:0 0 8px;border:1.5px solid var(--line,rgba(0,0,0,.25));border-radius:14px;background:transparent;color:inherit;font:inherit;cursor:pointer}
.wq-op .ck{flex:0 0 22px;height:22px;border:2px solid currentColor;opacity:.5;border-radius:50%;box-sizing:border-box}
.wq-op.m .ck{border-radius:6px}
.wq-op.on{border-color:var(--g,#C69A3A);background:rgba(198,154,58,.18);font-weight:700}
.wq-op.on .ck{opacity:1;background:var(--g,#C69A3A);box-shadow:inset 0 0 0 3px var(--card,#fff)}
.wq-err{color:var(--bad,#b54d43);font-size:13px;min-height:18px;margin:4px 0;font-weight:700}
.wq-btns{display:flex;flex-direction:column;gap:8px;margin-top:6px}
.wq-btns .btn,.wq-dl .btn{width:100%;margin:6px 0 0}
.wq-row{display:flex;gap:8px}.wq-row .btn{flex:1;margin:0}
.wq-btns .btn[aria-disabled=true]{opacity:.55}
.wq-sv{text-align:center;font-size:12px;opacity:.75;margin-top:8px}
.wq-dl p{margin:8px 0;line-height:1.5}.wq-h{display:block;font-size:21px;margin-bottom:4px}
.wqb{border:1px dashed var(--line,rgba(0,0,0,.3));border-radius:14px;padding:10px;margin:10px 0}
.wqr{padding:10px 0;border-top:1px solid var(--line,rgba(0,0,0,.15))}.wqr:first-child{border-top:0}
.wqa summary{cursor:pointer;margin-top:6px}.wqa-i{padding:4px 0}
.wq-consent{display:flex;gap:10px;align-items:flex-start;line-height:1.45}.wq-consent input{width:auto;min-width:20px;margin-top:3px}
@media(prefers-reduced-motion:reduce){.wq-body{animation:none}.wq-bar i{transition:none}}
`;document.head.appendChild(s)})();

const WQT=[['text','Short answer','छोटा उत्तर'],['long','Long answer','लंबा उत्तर'],['single','Single choice','एक विकल्प'],['multi','Multiple choice','कई विकल्प'],['yn','Yes / No','हाँ / नहीं'],['num','Number','संख्या'],['date','Date','तारीख']];
const WQYN=[{v:'Yes',hi:'हाँ'},{v:'No',hi:'नहीं'}];
const wqOn=e=>!!(e&&Array.isArray(e.qs)&&e.qs.length);
const wqCh=q=>q.t=='yn'?WQYN:(q.o||[]).map(s=>{const p=String(s).split('|');return{v:p[0].trim(),hi:(p[1]||'').trim()}}).filter(o=>o.v);
const wqLb=o=>o.hi?o.v+' · '+o.hi:o.v;
const wqTx=q=>({en:(q.en||'').trim(),hi:(q.hi||'').trim()});
function wqDb(){try{return FB&&typeof db!='undefined'&&db?db:null}catch(e){return null}}

/* ---------- OWNER: question builder (inside the webinar / meeting form) ---------- */
function wbqInit(e){const k=(e&&e.id)||'';if(!WB.qb||WB.qb.k!==k)WB.qb={k,a:JSON.parse(JSON.stringify((e&&e.qs)||[]))};return WB.qb.a}
const wbqList=()=>{const a=WB.qb.a;if(!a.length)return `<div class="mut">${H('अभी कोई सवाल नहीं है — इस इवेंट में सीधे रजिस्ट्रेशन होगा।','No questions yet — customers will register directly for this event.')}</div>`;
return a.map((q,i)=>`<div class="wqb"><div class="row"><b>Q${i+1}</b><span class="acts"><button type="button" class="btn sm alt" ${i?'':'disabled'} onclick="wbqMv(${i},-1)" aria-label="Move up">▲</button><button type="button" class="btn sm alt" ${i<a.length-1?'':'disabled'} onclick="wbqMv(${i},1)" aria-label="Move down">▼</button><button type="button" class="btn sm alt del" onclick="wbqRm(${i})" aria-label="Delete">✕</button></span></div>
<label>Question (English)<input maxlength="200" value="${esc(q.en)}" oninput="wbqSet(${i},'en',this.value)"></label>
<label>प्रश्न (हिंदी)<input maxlength="200" value="${esc(q.hi)}" oninput="wbqSet(${i},'hi',this.value)"></label>
<div class="grid2"><label>${H('जवाब का प्रकार','Answer type')}<select onchange="wbqTy(${i},this.value)">${WQT.map(t=>`<option value="${t[0]}" ${q.t==t[0]?'selected':''}>${t[1]} · ${t[2]}</option>`).join('')}</select></label>
<label style="display:flex;gap:8px;align-items:center;margin-top:24px"><input type="checkbox" style="width:auto" ${q.req?'checked':''} onchange="wbqSet(${i},'req',this.checked?1:0)"> ${H('ज़रूरी (Required)','Required')}</label></div>
${q.t=='single'||q.t=='multi'?`<label>${H('विकल्प — हर लाइन में एक (English | हिन्दी)','Options — one per line (English | हिन्दी)')}<textarea rows="4" oninput="wbqOp(${i},this.value)" placeholder="Diabetes | मधुमेह&#10;Thyroid | थायराइड">${esc((q.o||[]).join('\n'))}</textarea></label>`:''}</div>`).join('')};
const wbqBld=e=>{wbqInit(e);const cp=wbL().filter(x=>wqOn(x)&&x.id!=(e&&e.id));
return `<div class="card" id="wqbld"><b>❓ ${H('रजिस्ट्रेशन से पहले सवाल','Questions before registration')}</b><div class="mut">${H('ये सवाल customer से रजिस्ट्रेशन से पहले एक-एक करके पूछे जाएंगे। जितने चाहें उतने जोड़ें। सवाल न जोड़ें तो सीधा रजिस्ट्रेशन होगा।','Customers are asked these one at a time before they can register. Add as many as you like. Add none for direct registration.')}</div>
<div id="wqbl" onkeydown="if(event.key=='Enter'&&event.target.tagName=='INPUT'){event.preventDefault()}">${wbqList()}</div>
<div class="acts"><button type="button" class="btn sm" onclick="wbqAdd()">➕ ${H('सवाल जोड़ें','Add question')}</button></div>
${cp.length?`<label style="margin-top:8px">${H('दूसरे इवेंट से सवाल कॉपी करें','Copy questions from another event')}<select onchange="wbqCp(this.value);this.value=''"><option value="">—</option>${cp.map(x=>`<option value="${x.id}">${esc(x.title)} (${x.qs.length})</option>`).join('')}</select></label>`:''}</div>`};
const wbqRe=()=>{const el=document.getElementById('wqbl');if(el)el.innerHTML=wbqList()};
function wbqSet(i,k,v){if(WB.qb&&WB.qb.a[i])WB.qb.a[i][k]=v}
function wbqOp(i,v){if(WB.qb&&WB.qb.a[i])WB.qb.a[i].o=String(v).split('\n')}
function wbqTy(i,t){WB.qb.a[i].t=t;wbqRe()}
function wbqAdd(){WB.qb.a.push({id:'q'+uid(),en:'',hi:'',t:'text',req:1,o:[]});wbqRe();const b=document.querySelectorAll('#wqbl .wqb');if(b.length){const l=b[b.length-1];try{l.scrollIntoView({block:'center'});const f=l.querySelector('input');f&&f.focus({preventScroll:true})}catch(x){}}}
function wbqMv(i,d){const a=WB.qb.a,j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];wbqRe()}
function wbqRm(i){const q=WB.qb.a[i];if((q.en||q.hi)&&!confirm(H('यह सवाल हटाएं?','Remove this question?')))return;WB.qb.a.splice(i,1);wbqRe()}
function wbqCp(id){const s=wbL().find(x=>x.id==id);if(!s||!wqOn(s))return;JSON.parse(JSON.stringify(s.qs)).forEach(q=>{q.id='q'+uid();WB.qb.a.push(q)});wbqRe();toast(H('सवाल कॉपी हो गए ✓','Questions copied ✓'))}
function wbqRead(){const a=(WB.qb&&WB.qb.a)||[],out=[];for(let i=0;i<a.length;i++){const q=a[i],en=(q.en||'').trim(),hi=(q.hi||'').trim();
if(!en&&!hi){toast(H('Q'+(i+1)+' खाली है — सवाल लिखें या हटाएं','Q'+(i+1)+' is empty — write the question or remove it'));return null}
let o=[];if(q.t=='single'||q.t=='multi'){o=(q.o||[]).map(s=>String(s).trim()).filter(Boolean);if(o.length<2){toast(H('Q'+(i+1)+': कम से कम 2 विकल्प लिखें','Q'+(i+1)+': add at least 2 options'));return null}}
out.push({id:q.id||('q'+uid()),en,hi,t:WQT.some(t=>t[0]==q.t)?q.t:'text',req:q.req?1:0,o})}return out}
const wbAns=r=>{const a=r.ans;if(!Array.isArray(a)||!a.length)return '';return `<details class="wqa"><summary>📝 ${H('जवाब','Answers')} (${a.length})${r.rid?' · '+esc(r.rid):''}</summary>${a.map((x,i)=>`<div class="wqa-i"><div class="mut">Q${i+1}. ${esc(x.en||x.hi||'')}${x.en&&x.hi?' · '+esc(x.hi):''}</div><div><b>${esc(Array.isArray(x.a)?x.a.join(', '):(x.a===''||x.a==null?'—':x.a))}</b></div></div>`).join('')}</details>`};
const wbFlat=r=>{const c={...r};delete c.ans;c.q=((r.q?r.q+'\n':'')+'['+(r.rid||'')+'] '+(r.ans||[]).map((x,i)=>'Q'+(i+1)+'. '+(x.en||x.hi)+' -> '+(Array.isArray(x.a)?x.a.join(', '):(x.a||'-'))).join('\n')).slice(0,500);delete c.rid;return c};
const wqRidBox=d=>d&&d.rid?`<div class="card"><div class="mut">🆔 ${H('आपकी रजिस्ट्रेशन ID','Your Registration ID')}</div><b style="font-size:22px;letter-spacing:1px">${esc(d.rid)}</b><div class="mut">${H('कृपया यह ID संभाल कर रखें।','Please keep this ID safe.')}</div></div>`:'';

/* ---------- owner: incomplete (drafted) registrations ---------- */
const wqIncBox=e=>wqOn(e)&&wqDb()?`<div style="margin-top:10px"><b>⏳ ${H('अधूरे रजिस्ट्रेशन','Incomplete registrations')}</b> <button class="btn sm alt" onclick="wqInc('${e.id}')">${H('देखें','Load')}</button><div id="wqinc_${e.id}"></div></div>`:'';
function wqInc(id){const el=document.getElementById('wqinc_'+id),d_=wqDb();if(!el)return;if(!d_){el.innerHTML='';return}el.innerHTML='<div class="mut">…</div>';
d_.collection('webdraft').where('eid','==',id).get().then(sn=>{const e=wbL().find(x=>x.id==id)||{},done=new Set(wbRg().filter(r=>r.wid==id).map(r=>r.mobile)),L=sn.docs.map(x=>x.data()).filter(x=>!done.has(x.mobile)).sort((a,b)=>(b.upd||0)-(a.upd||0));
el.innerHTML=L.length?L.map(x=>{const m=/^\d{10}$/.test(x.mobile||'')?'https://wa.me/91'+x.mobile+'?text='+encodeURIComponent(`Namaste ${x.name||''} ji 🙏\nVeda Panchtatva "${e.title||''}" ka aapka registration adhura reh gaya hai (${x.n||0}/${x.tot||0} sawal). Yahan se wahin se aage badhein:\n${wbLink(e)}`):'';return `<div class="arow"><div class="nm">${esc(x.name||'—')}<div class="mut">📍 ${esc(x.city||'—')} · 📞 ${esc(x.mobile||'')} · ${x.n||0}/${x.tot||0} ${H('सवाल हुए','answered')} · ${x.upd?new Date(x.upd).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):''}</div></div><div class="acts">${m?`<a class="btn sm" target="_blank" rel="noopener" href="${m}">📲 ${H('याद दिलाएं','Nudge')}</a>`:''}</div></div>`}).join(''):`<div class="mut">${H('कोई अधूरा रजिस्ट्रेशन नहीं।','No incomplete registrations.')}</div>`}).catch(er=>{el.innerHTML='<div class="mut">'+esc(er.code||er.message)+'</div>'})}

/* ---------- CUSTOMER: draft storage ---------- */
const WQ={d:null,cur:'',eid:'',i:0,edit:0,tmp:null,wel:{},mt:0,hg:0,sk2:0,cu:0,rvOn:0};
const wqKey=id=>'ptwos_wqd_'+id;
const wqSid=()=>{try{const a=new Uint8Array(16);crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)}};
const wqRid=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';try{const a=new Uint8Array(5);crypto.getRandomValues(a);a.forEach(x=>s+=A[x%A.length])}catch(e){for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)]}const d=new Date();return 'VP'+String(d.getFullYear()).slice(2)+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+s};
function wqLoad(id){try{const d=JSON.parse(localStorage.getItem(wqKey(id))||'null');if(!d||d.eid!==id||!d.sid)return null;if(Date.now()-(d.upd||0)>30*864e5){localStorage.removeItem(wqKey(id));return null}d.a=d.a||{};d.sk=d.sk||{};return d}catch(e){return null}}
const wqCur=id=>{if(WQ.d&&WQ.d.eid==id)return WQ.d;return WQ.d=wqLoad(id)};
function wqSave(d){d.upd=Date.now();try{localStorage.setItem(wqKey(d.eid),JSON.stringify(d))}catch(e){}wqMir(d)}
let _wqT=0;function wqMir(d){clearTimeout(_wqT);_wqT=setTimeout(()=>wqPush(d),700)}
function wqPush(d){const d_=wqDb();if(!d_||!d||!d.sid)return;try{if(!localStorage.getItem(wqKey(d.eid)))return}catch(e){}const e=wbL().find(x=>x.id==d.eid),qs=(e&&e.qs)||[];
d_.collection('webdraft').doc(d.sid).set(clean({sid:d.sid,eid:d.eid,wt:e?e.title:'',name:d.name||'',mobile:d.mobile||'',city:d.city||'',a:d.a,sk:d.sk,n:qs.filter(q=>wqDn(q,d)).length,tot:qs.length,ts:d.ts||Date.now(),upd:d.upd||Date.now()})).catch(()=>{})}
function wqFlush(){clearTimeout(_wqT);if(WQ.d)wqPush(WQ.d)}
function wqDrop(eid){const d=wqCur(eid);clearTimeout(_wqT);clearTimeout(WQ.mt);try{localStorage.removeItem(wqKey(eid))}catch(x){}WQ.d=null;const d_=wqDb();if(d&&d.sid&&d_)d_.collection('webdraft').doc(d.sid).delete().catch(()=>{})}
try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&k.indexOf('ptwos_wqd_')==0){const d=JSON.parse(localStorage.getItem(k)||'null');if(!d||Date.now()-(d.upd||0)>30*864e5)localStorage.removeItem(k)}}}catch(e){}
addEventListener('online',()=>{wqFlush();const s=document.getElementById('wqSv');if(s)s.innerHTML=wqSvTxt()});addEventListener('offline',()=>{const s=document.getElementById('wqSv');if(s)s.innerHTML=wqSvTxt()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')wqFlush()});
const wqSvTxt=()=>navigator.onLine===false?'📴 Offline — your answers are safe on this phone · ऑफलाइन — जवाब इस फोन में सुरक्षित हैं':'✓ Answers are saved automatically · जवाब अपने-आप सेव होते हैं';

/* ---------- answer helpers ---------- */
function wqOk(q,v){if(q.t=='multi')return Array.isArray(v)&&v.length>0;if(q.t=='num')return v!==''&&v!=null&&isFinite(+v)&&String(v).trim()!=='';if(q.t=='date')return /^\d{4}-\d{2}-\d{2}$/.test(v||'');return String(v==null?'':v).trim().length>0}
const wqDn=(q,d)=>!!(d.sk&&d.sk[q.id])||wqOk(q,d.a&&d.a[q.id]);
const wqNxt=(e,d)=>e.qs.findIndex(q=>!wqDn(q,d));
const wqVal=(q,d)=>{const v=d.a[q.id];return q.t=='multi'?(Array.isArray(v)?v.slice():[]):(v==null?'':v)};
const wqShow=(q,d)=>{if(d.sk[q.id])return '—';const v=d.a[q.id];return Array.isArray(v)?v.join(', '):(q.t=='date'?fmtD(v):String(v==null?'':v))};
const wqQ=()=>{const e=wbL().find(x=>x.id==WQ.eid);return e&&e.qs?e.qs[WQ.i]:null};

/* ---------- CUSTOMER: page (step 1 details / step 2 review) ---------- */
function wqPage(e){const d=wqCur(e.id),u=S.user||{},n=e.qs.length,done=d?e.qs.filter(q=>wqDn(q,d)).length:0,rv=!!(d&&d.rv&&done==n);WQ.cur=e.id;WQ.rvOn=rv?1:0;
if(d&&!WQ.wel[e.id]){WQ.wel[e.id]=1;setTimeout(()=>wqWelcome(e.id),80)}
if(rv){setTimeout(()=>wqGuard(1),0);return wqReview(e,d)}
const v=k=>esc((d&&d[k])||({name:u.name,mobile:u.mobile,city:u.city}[k])||'');
return `<form class="card" onsubmit="event.preventDefault();wqStart(this)"><input type="hidden" name="w" value="${e.id}"><div class="row"><b>${H('चरण 1/2 — आपकी जानकारी','Step 1 of 2 — Your details')}</b><span class="tag">${n} ${H('सवाल','questions')}</span></div>
<div class="mut">${H('रजिस्ट्रेशन से पहले आपसे '+n+' छोटे सवाल एक-एक करके पूछे जाएंगे। आपके जवाब अपने-आप सेव होते रहेंगे — बीच में बंद करने पर आप वहीं से आगे बढ़ सकते हैं।','Before registering you will be asked '+n+' short questions, one at a time. Your answers are saved automatically — if you close midway you can continue from where you stopped.')}</div>
<label>${H('नाम','Name')}<input name="n" required value="${v('name')}"></label><label>${H('मोबाइल नंबर (WhatsApp)','Mobile number (WhatsApp)')}<input name="m" required pattern="[0-9]{10}" inputmode="numeric" maxlength="10" value="${v('mobile')}"></label><label>${H('शहर / स्थान','City / Place')}<input name="c" required value="${v('city')}"></label>
<button class="btn">${d&&done?'▶ '+H('जारी रखें','Continue')+' ('+done+'/'+n+')':H('शुरू करें','Start')+' →'}</button></form>`}
async function wqStart(f){const e=wbL().find(x=>x.id==f.w.value);if(!e||!wbOpenNow(e))return toast(H('यह रजिस्ट्रेशन बंद हो चुका है','This registration is closed'));
const n=f.n.value.trim(),m=f.m.value.replace(/\D/g,'').slice(-10),c=f.c.value.trim();if(!n)return toast(H('नाम लिखें','Enter your name'));if(m.length!=10)return toast(H('10 अंकों का मोबाइल नंबर लिखें','Enter a 10-digit mobile number'));if(!c)return toast(H('शहर / स्थान लिखें','Enter your city / place'));
if(await wbDup(e.id+'_'+m))return toast(H('यह मोबाइल इस वेबिनार के लिए पहले से रजिस्टर है','This mobile is already registered for this webinar'));
let d=wqCur(e.id);if(!d){d={v:1,sid:wqSid(),eid:e.id,a:{},sk:{},ts:Date.now(),rv:0};WQ.d=d}
Object.assign(d,{name:n,mobile:m,city:c});WQ.wel[e.id]=1;wqSave(d);const i=wqNxt(e,d);if(i<0){d.rv=1;wqSave(d);return draw()}wqOpen(e.id,i)}
function wqReview(e,d){const fee=wbFee(e),L=e.qs;
return `<form class="card" id="wqrv" onsubmit="event.preventDefault();wqSubmit(this${S.rzKey?'':',1'})"><input type="hidden" name="w" value="${e.id}"><div class="row"><b>${H('चरण 2/2 — जाँचें और कन्फर्म करें','Step 2 of 2 — Review & confirm')}</b><span class="tag">${L.length}/${L.length} ✓</span></div>
<label>${H('नाम','Name')}<input name="n" required value="${esc(d.name||'')}"></label><label>${H('मोबाइल नंबर (WhatsApp)','Mobile number (WhatsApp)')}<input name="m" required pattern="[0-9]{10}" inputmode="numeric" maxlength="10" value="${esc(d.mobile||'')}"></label><label>${H('शहर / स्थान','City / Place')}<input name="c" required value="${esc(d.city||'')}"></label>
<b style="display:block;margin-top:10px">📝 ${H('आपके जवाब (बदलने के लिए Edit दबाएं)','Your answers (tap Edit to change)')}</b>
${L.map((q,i)=>{const t=wqTx(q);return `<div class="wqr"><div class="mut">Q${i+1}. ${esc(t.en||t.hi)}${t.en&&t.hi?' · '+esc(t.hi):''}</div><div style="margin:2px 0 6px"><b>${esc(wqShow(q,d))}</b>${d.sk[q.id]?' <span class="mut">('+H('छोड़ा गया','skipped')+')</span>':''}</div><button type="button" class="btn sm alt" onclick="wqOpen('${e.id}',${i},1)">✏️ ${H('बदलें','Edit')}</button></div>`}).join('')}
<label>${H('कुछ और पूछना चाहते हैं? (वैकल्पिक)','Anything else you want to ask? (optional)')}<textarea name="q" maxlength="500" oninput="wqNote(this.value)">${esc(d.x||'')}</textarea></label>
${fee?`<label>${H('पेमेंट रेफरेंस / UTR (अगर सीधे UPI से भेजा हो — वैकल्पिक)','Payment reference / UTR (if you paid directly by UPI — optional)')}<input name="pr"></label>`:''}
<label class="wq-consent"><input type="checkbox" name="cs" required><span>${H('मैं पुष्टि करता/करती हूँ कि ऊपर दी गई जानकारी सही है और सहमत हूँ कि मेरी स्वास्थ्य संबंधी जानकारी का उपयोग Veda Panchtatva द्वारा केवल इस कार्यक्रम के रजिस्ट्रेशन और मुझसे संपर्क के लिए किया जाएगा।','I confirm the information above is correct and I consent to Veda Panchtatva using my health-related details only for this event\'s registration and to contact me.')}</span></label>
${fee&&S.rzKey?`<button class="btn" ${WB.busy?'disabled':''}>${H('₹'+fee+' भुगतान करके रजिस्टर करें','Pay ₹'+fee+' & register')}</button>`:''}
${fee?`<button type="${S.rzKey?'button':'submit'}" class="btn ${S.rzKey?'alt':''}" ${WB.busy?'disabled':''} ${S.rzKey?`onclick="if(this.form.reportValidity())wqSubmit(this.form,1)"`:''}>${H('बिना ऑनलाइन पेमेंट रजिस्टर करें (ओनर कन्फर्म करेंगे)','Register without online payment (owner will confirm)')}</button><div class="mut" style="margin-top:6px">${H('फीस मिलने की पुष्टि के बाद ही आपका रजिस्ट्रेशन कन्फर्म होगा।','Your registration is confirmed only after the owner verifies the fee.')}</div>`:`<button class="btn" ${WB.busy?'disabled':''}>${H('कन्फर्म करके रजिस्टर करें','Confirm & register')}</button>`}
<button type="button" class="btn alt del" onclick="wqExit()">${H('रजिस्ट्रेशन रद्द करें','Cancel registration')}</button></form>`}
function wqNote(v){const d=WQ.d;if(d){d.x=v.slice(0,500);try{localStorage.setItem(wqKey(d.eid),JSON.stringify({...d,upd:Date.now()}))}catch(e){}}}
function wqSubmit(f,pend){if(WB.busy)return;const e=wbL().find(x=>x.id==f.w.value),d=e&&wqCur(e.id);if(!e||!d)return toast(H('कृपया दोबारा शुरू करें','Please start again'));
if(!f.cs.checked)return toast(H('आगे बढ़ने के लिए सहमति दें','Please tick the consent box to continue'));
const i=wqNxt(e,d);if(i>=0){toast(H('कृपया सभी सवालों के जवाब दें','Please answer all questions'));return wqOpen(e.id,i)}
Object.assign(d,{name:f.n.value.trim(),mobile:f.m.value.replace(/\D/g,'').slice(-10),city:f.c.value.trim(),x:f.q.value.trim()});d.rid=d.rid||wqRid();wqSave(d);
const ans=e.qs.map(q=>{const t=wqTx(q);return{id:q.id,en:t.en,hi:t.hi,t:q.t,a:d.sk[q.id]?'':(d.a[q.id]==null?'':d.a[q.id])}});
return wbReg(f,pend,{ans,rid:d.rid})}
function wqDone(eid){wqDrop(eid);wqDlgX();wqClose();WQ.edit=0;WQ.rvOn=0;wqGuard(0)}

/* ---------- CUSTOMER: popup (one question at a time) ---------- */
function wqHost(){let o=document.getElementById('wqOv');if(!o){o=document.createElement('div');o.id='wqOv';o.className='wq-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o);document.body.style.overflow='hidden'}return o}
function wqClose(){const o=document.getElementById('wqOv');if(o)o.remove();clearTimeout(WQ.mt);if(!document.getElementById('wqDlg'))document.body.style.overflow=''}
function wqDlg(h){let o=document.getElementById('wqDlg');if(!o){o=document.createElement('div');o.id='wqDlg';o.className='wq-ov';o.setAttribute('role','alertdialog');o.setAttribute('aria-modal','true');document.body.appendChild(o);document.body.style.overflow='hidden'}o.innerHTML='<div class="wq-card wq-dl">'+h+'</div>'}
function wqDlgX(){const o=document.getElementById('wqDlg');if(o)o.remove();if(!document.getElementById('wqOv'))document.body.style.overflow=''}
function wqOpen(eid,i,edit){const e=wbL().find(x=>x.id==eid),d=wqCur(eid);if(!e||!d||!wqOn(e))return;WQ.eid=eid;WQ.cur=eid;WQ.i=Math.max(0,Math.min(i,e.qs.length-1));WQ.edit=edit?1:0;WQ.tmp=wqVal(e.qs[WQ.i],d);wqGuard(1);wqRender(1)}
function wqInp(q){const v=WQ.tmp;
if(q.t=='long')return `<textarea id="wqIn" rows="4" maxlength="1000" oninput="wqSet(this.value)">${esc(v)}</textarea>`;
if(q.t=='num')return `<input id="wqIn" type="number" inputmode="decimal" step="any" value="${esc(v)}" oninput="wqSet(this.value)" onkeydown="if(event.key=='Enter'){event.preventDefault();wqNx()}">`;
if(q.t=='date')return `<input id="wqIn" type="date" value="${esc(v)}" oninput="wqSet(this.value)" onchange="wqSet(this.value)">`;
if(q.t=='single'||q.t=='yn'||q.t=='multi'){const m=q.t=='multi';return (m?`<div class="mut" style="margin-bottom:6px">${H('एक से ज़्यादा चुन सकते हैं','You can select more than one')} / Select all that apply</div>`:'')+wqCh(q).map((o,k)=>{const on=m?(Array.isArray(v)&&v.indexOf(o.v)>-1):v===o.v;return `<button type="button" class="wq-op${m?' m':''}${on?' on':''}" role="${m?'checkbox':'radio'}" aria-checked="${on}" onclick="wqPick(${k})"><span class="ck"></span><span>${esc(wqLb(o))}</span></button>`}).join('')}
return `<input id="wqIn" type="text" maxlength="200" autocomplete="off" value="${esc(v)}" oninput="wqSet(this.value)" onkeydown="if(event.key=='Enter'){event.preventDefault();wqNx()}">`}
function wqRender(dir){const e=wbL().find(x=>x.id==WQ.eid),d=wqCur(WQ.eid);if(!e||!d||!wqOn(e))return wqClose();
const n=e.qs.length;if(WQ.i>=n)WQ.i=n-1;const q=e.qs[WQ.i],t=wqTx(q),done=e.qs.filter(x=>wqDn(x,d)).length,pc=Math.round(done*100/n),last=WQ.i==n-1,ed=WQ.edit;
wqHost().innerHTML=`<div class="wq-card" aria-labelledby="wqQ"><div class="wq-top"><span class="wq-n">${ed?'✏️ ':''}Question ${WQ.i+1} of ${n} · प्रश्न ${WQ.i+1}/${n}</span><button type="button" class="wq-x" aria-label="Close" onclick="${ed?'wqCancelEdit()':'wqExit()'}">✕</button></div>
<div class="wq-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><i style="width:${pc}%"></i></div>
<div class="wq-body${dir<0?' b':''}"><div class="wq-q" id="wqQ">${esc(t.en||t.hi)}</div>${t.en&&t.hi?`<div class="wq-hi">${esc(t.hi)}</div>`:''}<div class="wq-rq">${q.req?'* Required · ज़रूरी':'Optional · वैकल्पिक'}</div><div class="wq-in" id="wqInp">${wqInp(q)}</div><div class="wq-err" id="wqErr" role="alert"></div></div>
<div class="wq-btns"><button type="button" class="btn" id="wqNx" onclick="wqNx()">${ed?'SAVE · सेव करें':(last?'FINISH · पूरा करें →':'NEXT · आगे →')}</button><div class="wq-row"><button type="button" class="btn alt" onclick="wqBk()">${ed?'CANCEL · रद्द':'← BACK · पीछे'}</button>${q.req?'':'<button type="button" class="btn alt" onclick="wqSkip()">SKIP · छोड़ें</button>'}</div></div>
<div class="wq-sv" id="wqSv">${wqSvTxt()}</div></div>`;wqBtn();
const f=document.getElementById('wqIn');if(f&&f.type!='date'){try{f.focus({preventScroll:true});if(f.setSelectionRange&&f.type=='text'){const l=f.value.length;f.setSelectionRange(l,l)}}catch(x){}}}
function wqBtn(){const q=wqQ(),b=document.getElementById('wqNx');if(b&&q)b.setAttribute('aria-disabled',(q.req&&!wqOk(q,WQ.tmp))?'true':'false')}
function wqErr(q){const el=document.getElementById('wqErr');if(el)el.textContent=q.t=='multi'?H('कम से कम एक विकल्प चुनें','Please select at least one option'):(q.t=='num'?H('कृपया सही संख्या लिखें','Please enter a valid number'):H('आगे बढ़ने के लिए कृपया इस सवाल का जवाब दें','Please answer this question to continue'))}
function wqSet(v){WQ.tmp=v;const el=document.getElementById('wqErr');if(el)el.textContent='';wqBtn();if(!WQ.edit){clearTimeout(WQ.mt);WQ.mt=setTimeout(()=>wqCommit(),300)}}
function wqPick(k){const q=wqQ();if(!q)return;const c=wqCh(q);if(!c[k])return;if(q.t=='multi'){const a=Array.isArray(WQ.tmp)?WQ.tmp.slice():[],i=a.indexOf(c[k].v);i<0?a.push(c[k].v):a.splice(i,1);WQ.tmp=a}else WQ.tmp=c[k].v;
document.getElementById('wqInp').innerHTML=wqInp(q);const el=document.getElementById('wqErr');if(el)el.textContent='';wqBtn();if(!WQ.edit)wqCommit()}
function wqCommit(fin){const e=wbL().find(x=>x.id==WQ.eid),d=wqCur(WQ.eid),q=e&&e.qs[WQ.i];if(!d||!q)return;if(WQ.edit&&!fin)return;let v=WQ.tmp;if(typeof v=='string'&&fin)v=v.trim();
if(v==null||v===''||(Array.isArray(v)&&!v.length))delete d.a[q.id];else{d.a[q.id]=v;delete d.sk[q.id]}wqSave(d)}
function wqNx(){const q=wqQ();if(!q)return;if(!wqOk(q,WQ.tmp)){if(q.req)return wqErr(q);return wqSkip()}clearTimeout(WQ.mt);wqCommit(1);wqAdv()}
function wqSkip(){const d=wqCur(WQ.eid),q=wqQ();if(!d||!q||q.req)return;clearTimeout(WQ.mt);delete d.a[q.id];d.sk[q.id]=1;wqSave(d);wqAdv()}
function wqAdv(){const e=wbL().find(x=>x.id==WQ.eid),d=wqCur(WQ.eid);if(!e||!d)return;
if(WQ.edit){WQ.edit=0;wqClose();draw();return}
if(WQ.i<e.qs.length-1){WQ.i++;WQ.tmp=wqVal(e.qs[WQ.i],d);return wqRender(1)}
const m=wqNxt(e,d);if(m>=0){WQ.i=m;WQ.tmp=wqVal(e.qs[m],d);return wqRender(1)}
d.rv=1;wqSave(d);wqClose();draw();scrollTo(0,0)}
function wqBk(){if(WQ.edit)return wqCancelEdit();if(WQ.i==0)return wqExit();const e=wbL().find(x=>x.id==WQ.eid),d=wqCur(WQ.eid);if(!e||!d)return;clearTimeout(WQ.mt);wqCommit();WQ.i--;WQ.tmp=wqVal(e.qs[WQ.i],d);wqRender(-1)}
function wqCancelEdit(){WQ.edit=0;clearTimeout(WQ.mt);wqClose()}

/* ---------- exit / resume dialogs ---------- */
function wqExit(){if(document.getElementById('wqDlg'))return;
wqDlg(`<b class="wq-h">Are you sure you want to leave?</b><p>क्या आप वाकई इस Registration को Cancel करना चाहते हैं?</p><p>यदि आप वापस जाते हैं, तो आपकी अब तक भरी गई सभी जानकारी हट जाएगी।</p><p>क्या आप आगे बढ़ना चाहते हैं?</p><button type="button" class="btn" onclick="wqDlgX()">Continue Registration</button><button type="button" class="btn alt del" onclick="wqExit2()">Confirm &amp; Exit</button>`)}
function wqExit2(){wqDlg(`<b class="wq-h">${H('अंतिम पुष्टि','Final confirmation')}</b><p>क्या आप अपना सेव किया हुआ Draft हमेशा के लिए हटाकर बाहर निकलना चाहते हैं?</p><p class="mut">Your saved answers will be permanently deleted.</p><button type="button" class="btn" onclick="wqDlgX()">Keep my answers · जवाब रखें</button><button type="button" class="btn alt del" onclick="wqExitGo()">Yes, delete &amp; exit · हाँ, हटाएं</button>`)}
function wqExitGo(){const eid=WQ.cur||WQ.eid;if(eid)wqDrop(eid);wqDlgX();wqClose();WQ.edit=0;WQ.rvOn=0;if(eid)WQ.wel[eid]=0;WB.done=null;
if(WQ.hg){WQ.cu=1;wqGuard(0)}else{try{history.replaceState(null,'',location.pathname)}catch(x){}}
if(!S.user)S.guest=1;go('home')}
function wqWelcome(eid,force){const d=wqCur(eid),e=wbL().find(x=>x.id==eid);if(!d||!wqOn(e)||R[0]!='web'||document.getElementById('wqOv')||(!force&&document.getElementById('wqDlg')))return;
const done=e.qs.filter(q=>wqDn(q,d)).length,mk=(d.mobile||'').length==10?d.mobile.slice(0,2)+'••••••'+d.mobile.slice(-2):'';
wqDlg(`<b class="wq-h">Welcome Back!</b>${mk?`<div class="mut">📞 ${mk} · ${done}/${e.qs.length} ${H('सवाल हुए','answered')}</div>`:''}<p>आपका पिछला Health Assessment अधूरा है। क्या आप वहीं से आगे बढ़ना चाहते हैं?</p><button type="button" class="btn" onclick="wqResume()">Resume Registration</button><button type="button" class="btn alt" onclick="wqAgain()">Start Again</button>`)}
function wqResume(){const eid=WQ.cur,e=wbL().find(x=>x.id==eid),d=wqCur(eid);wqDlgX();if(!e||!d)return;const i=wqNxt(e,d);if(i<0){d.rv=1;wqSave(d);draw();return}wqOpen(eid,i)}
function wqAgain(){wqDlg(`<b class="wq-h">${H('दोबारा शुरू करें?','Start again?')}</b><p>क्या आप पुराना Draft हटाकर Question 1 से दोबारा शुरू करना चाहते हैं?</p><p class="mut">Your old saved answers will be deleted.</p><button type="button" class="btn alt del" onclick="wqAgainGo()">Yes, Start Again · हाँ, दोबारा शुरू</button><button type="button" class="btn" onclick="wqWelcome('${WQ.cur}',1)">Cancel · रद्द करें</button>`)}
function wqAgainGo(){const eid=WQ.cur,old=wqCur(eid),e=wbL().find(x=>x.id==eid);if(!old||!e)return wqDlgX();const keep={name:old.name,mobile:old.mobile,city:old.city};wqDrop(eid);wqDlgX();
const d={v:1,sid:wqSid(),eid,a:{},sk:{},ts:Date.now(),rv:0,...keep};WQ.d=d;wqSave(d);draw();wqOpen(eid,0)}

/* ---------- browser Back button: ask first, never delete ---------- */
function wqGuard(on){if(on&&!WQ.hg){try{history.pushState({wq:1},'',location.href);WQ.hg=1}catch(e){}}else if(!on&&WQ.hg){WQ.hg=0;WQ.sk2=1;try{history.back()}catch(e){WQ.sk2=0}}}
addEventListener('popstate',()=>{if(WQ.sk2){WQ.sk2=0;if(WQ.cu){WQ.cu=0;try{history.replaceState(null,'',location.pathname)}catch(x){}}return}if(!WQ.hg)return;WQ.hg=0;
if(R[0]=='web'&&(document.getElementById('wqOv')||WQ.rvOn)){wqGuard(1);if(!document.getElementById('wqDlg'))wqExit()}});
addEventListener('keydown',ev=>{if(ev.key=='Escape'&&document.getElementById('wqOv')&&!document.getElementById('wqDlg')){WQ.edit?wqCancelEdit():wqExit()}});
