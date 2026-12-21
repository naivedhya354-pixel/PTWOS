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
+`<button class="btn" onclick="WB.done=null;draw()">${H('किसी और को रजिस्टर करें','Register another person')}</button>`+home}
if(FB&&!RDY.meta)return h+`<div class="card mut">${H('लोड हो रहा है…','Loading…')}</div>`;
if(!L.length)return h+`<div class="card mut">${H('अभी कोई वेबिनार निर्धारित नहीं है। नई तारीख की जानकारी जल्द मिलेगी।','No webinar is scheduled right now. New dates will be announced soon.')}</div>`+home;
const e=L.find(x=>x.id==WB.sel)||L[0],u=S.user||{},fee=wbFee(e);
return h+(L.length>1?`<div class="chips">${L.map(x=>`<span class="chip" style="${x.id==e.id?'background:var(--g);color:#fff':''}" onclick="WB.sel='${x.id}';draw()">${esc(x.title)}</span>`).join('')}</div>`:'')+wbDetail(e)
+`<form class="card" onsubmit="event.preventDefault();wbReg(this${S.rzKey?'':',1'})"><input type="hidden" name="w" value="${e.id}"><b>${H('रजिस्ट्रेशन फॉर्म','Registration form')}</b>
<label>${H('नाम','Name')}<input name="n" required value="${esc(u.name||'')}"></label><label>${H('मोबाइल नंबर (WhatsApp)','Mobile number (WhatsApp)')}<input name="m" required pattern="[0-9]{10}" inputmode="numeric" maxlength="10" value="${esc(u.mobile||'')}"></label><label>${H('शहर / स्थान','City / Place')}<input name="c" required value="${esc(u.city||'')}"></label>
<label>${H('आपका सवाल / समस्या (वैकल्पिक)','Your question / concern (optional)')}<textarea name="q"></textarea></label>
${fee?`<label>${H('पेमेंट रेफरेंस / UTR (अगर सीधे UPI से भेजा हो — वैकल्पिक)','Payment reference / UTR (if you paid directly by UPI — optional)')}<input name="pr"></label>`:''}
${fee&&S.rzKey?`<button class="btn" ${WB.busy?'disabled':''}>${H('₹'+fee+' भुगतान करके रजिस्टर करें','Pay ₹'+fee+' & register')}</button>`:''}
${fee?`<button type="${S.rzKey?'button':'submit'}" class="btn ${S.rzKey?'alt':''}" ${WB.busy?'disabled':''} ${S.rzKey?`onclick="if(this.form.reportValidity())wbReg(this.form,1)"`:''}>${H('बिना ऑनलाइन पेमेंट रजिस्टर करें (ओनर कन्फर्म करेंगे)','Register without online payment (owner will confirm)')}</button><div class="mut" style="margin-top:6px">${H('फीस मिलने की पुष्टि के बाद ही आपका रजिस्ट्रेशन कन्फर्म होगा।','Your registration is confirmed only after the owner verifies the fee.')}</div>`:`<button class="btn" ${WB.busy?'disabled':''}>${H('फ्री रजिस्टर करें','Register free')}</button>`}</form><div class="note">${tr('disc')}</div>`+home};
async function wbDup(id){if(!FB)return wbRg().some(x=>wbRid(x)==id);try{return (await db.collection('webidx').doc(id).get()).exists}catch(e){return false}}
async function wbReg(f,pend){if(WB.busy)return;const e=wbL().find(x=>x.id==f.w.value);if(!e||!wbOpenNow(e))return toast(H('यह रजिस्ट्रेशन बंद हो चुका है','This registration is closed'));
const n=f.n.value.trim(),m=f.m.value.replace(/\D/g,'').slice(-10),c=f.c.value.trim();if(!n)return toast(H('नाम लिखें','Enter your name'));if(m.length!=10)return toast(H('10 अंकों का मोबाइल नंबर लिखें','Enter a 10-digit mobile number'));if(!c)return toast(H('शहर / स्थान लिखें','Enter your city / place'));
WB.busy=1;if(await wbDup(e.id+'_'+m)){WB.busy=0;return toast(H('यह मोबाइल इस वेबिनार के लिए पहले से रजिस्टर है','This mobile is already registered for this webinar'))}
const fee=wbFee(e),rec={wid:e.id,wt:e.title,name:n,mobile:m,city:c,q:f.q.value.trim(),fee,payst:fee>0?'Paid':'Free',payid:'',ts:Date.now(),date:wbLd(Date.now())};
if(!fee)return wbSave(rec);
if(pend||!S.rzKey){rec.payst='Pending';rec.ref=((f.pr&&f.pr.value)||'').trim();return wbSave(rec)}   /* no online payment: owner confirms after checking the fee, only then it counts in P&L */
try{await rzLoad()}catch(x){WB.busy=0;return toast(H('पेमेंट के लिए इंटरनेट चाहिए','Internet is needed for payment'))}
try{const r=new Razorpay({key:S.rzKey,amount:Math.round(fee*100),currency:'INR',name:'Veda Panchtatva Wellness',description:(e.kind=='meeting'?'Meeting: ':'Webinar: ')+e.title,prefill:{name:n,contact:m},notes:{webinar:e.id,mobile:m},theme:{color:'#C69A3A'},
handler:resp=>{rec.payid=resp.razorpay_payment_id;wbSave(rec)},modal:{ondismiss:()=>{if(!rec.payid){WB.busy=0;toast(H('पेमेंट रद्द हुआ, रजिस्ट्रेशन नहीं हुआ','Payment cancelled, not registered'));draw()}}}});
r.on('payment.failed',x=>{WB.busy=0;toast(H('पेमेंट फेल: ','Payment failed: ')+((x&&x.error&&x.error.description)||''))});r.open()}catch(x){WB.busy=0;toast('Payment error: '+x.message)}}
function wbSave(rec){const id=rec.wid+'_'+rec.mobile,ok=()=>{WB.busy=0;WB.done={name:rec.name,title:rec.wt,payid:rec.payid,pend:rec.payst=='Pending'};draw();scrollTo(0,0)},fail=er=>{WB.busy=0;WB.done={err:er.code||er.message||'error',payid:rec.payid};draw();scrollTo(0,0)};
if(!FB){wbRg().push({...rec,_id:id});save();return ok()}
const b=db.batch();b.set(db.collection('webreg').doc(id),clean(rec));b.set(db.collection('webidx').doc(id),{t:1});b.commit().then(ok).catch(fail)}

/* ---------- OWNER: Webinar / Meeting tab ---------- */
const wbDefMsg=e=>`Namaste {name} ji 🙏\nVeda Panchtatva ka ${e.kind=='meeting'?'meeting':'webinar'} "{title}" {date} ko {time} baje hai.${e.doc?'\nSpeaker: {doctor}':''}\nJoin link: {link}\nKripya samay par judein. Dhanyavaad!`;
const wbMsg=(e,r)=>String(e.rmsg||wbDefMsg(e)).replace(/\{name\}/g,r.name||'').replace(/\{title\}/g,e.title||'').replace(/\{date\}/g,fmtD(e.date)).replace(/\{time\}/g,wbT12(e.time)).replace(/\{doctor\}/g,e.doc||'').replace(/\{link\}/g,e.link||'(link jald bheja jayega)');
const wbForm=e=>{e=e||{};const ed=!!e.id,k=e.kind||'webinar',t=(n,l,v,x)=>`<label>${l}<input name="${n}" value="${esc(v)}" ${x||''}></label>`;
return `<form class="card" id="wbf" onsubmit="event.preventDefault();wbSv(this)"><b>${ed?'✏️ Edit':'➕ New'} webinar / meeting</b>
<label>Type<select name="k" onchange="if(!WB.edit)this.form.fee.value=this.value=='meeting'?0:32"><option value="webinar" ${k=='webinar'?'selected':''}>Webinar</option><option value="meeting" ${k=='meeting'?'selected':''}>Meeting</option></select></label>
${t('t','Title (jaise: Diabetes Webinar)',e.title||'','required')}${t('d','Doctor / Speaker',e.doc||'')}<div class="grid2"><label>Date<input type="date" name="dt" required value="${esc(e.date||'')}"></label><label>Time<input type="time" name="tm" required value="${esc(e.time||'')}"></label></div>
${t('l','Join link (Zoom / Meet / YouTube — https://...)',e.link||'','inputmode="url" autocapitalize="off"')}<label>Details (customer ko form ke upar dikhegi)<textarea name="x">${esc(e.desc||'')}</textarea></label>
<label>Registration fee (₹) — webinar ke liye 32, free ke liye 0<input name="fee" type="number" min="0" step="1" value="${esc(ed?(+e.fee||0):32)}"></label>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="on" style="width:auto" ${ed?(e.on?'checked':''):'checked'}> Public registration open</label>
<button class="btn">${ed?'Save changes':'Add'}</button>${ed?`<button type="button" class="btn alt" onclick="WB.edit='';draw()">Cancel</button>`:''}</form>`};
function wbSv(f){const t=f.t.value.trim(),l=f.l.value.trim();if(!t)return toast('Title daalein');if(!f.dt.value||!f.tm.value)return toast('Date aur time daalein');if(l&&!/^https?:\/\//i.test(l))return toast('Link https:// se shuru hona chahiye');
const p={kind:f.k.value,title:t,doc:f.d.value.trim(),date:f.dt.value,time:f.tm.value,link:l,desc:f.x.value.trim(),fee:Math.max(0,+f.fee.value||0),on:f.on.checked?1:0},L=wbL();
if(WB.edit){const e=L.find(x=>x.id==WB.edit);if(e)Object.assign(e,p);WB.edit=''}else{const e={id:'w'+uid(),ts:Date.now(),...p};L.push(e);WB.open=e.id}
save();toast('Saved ✓');draw()}
function wbTog(id){const e=wbL().find(x=>x.id==id);if(!e)return;e.on=e.on?0:1;save();draw()}
function wbDel(id){const n=wbRg().filter(r=>r.wid==id).length;if(!confirm('Delete this event?'+(n?' '+n+' registrations ka record rahega (Registration tab me).':'')))return;S.webs=wbL().filter(x=>x.id!=id);save();toast('Deleted');draw()}
function wbShare(id){const e=wbL().find(x=>x.id==id);if(!e)return;const t=`🎥 ${e.title}\n${e.doc?'🩺 '+e.doc+'\n':''}📅 ${fmtD(e.date)} ${wbT12(e.time)}\n💳 Registration fee: ${wbFee(e)?'₹'+wbFee(e):'Free'}\n\nRegister here (login ki zaroorat nahi):\n${wbLink(e)}`;window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')}
function wbMsgSave(f,id){const e=wbL().find(x=>x.id==id);if(!e)return;const v=f.m.value.trim();e.rmsg=v==wbDefMsg(e)?'':v;save();toast('Message saved ✓');draw()}
function wbMark(rid){const r=wbRg().find(x=>wbRid(x)==rid);if(!r)return;r.rem=Date.now();if(!FB){save();return}db.collection('webreg').doc(rid).update({rem:r.rem}).catch(e=>toast(e.code))}
function wbNext(id){const e=wbL().find(x=>x.id==id),r=wbRg().find(x=>x.wid==id&&!x.rem&&wbElig(x)&&/^\d{10}$/.test(x.mobile));if(!e)return;if(!r)return toast('Sabko reminder ja chuka hai ✓');wbMark(wbRid(r));window.open('https://wa.me/91'+r.mobile+'?text='+encodeURIComponent(wbMsg(e,r)),'_blank')}
function wbNums(id){const L=wbRg().filter(r=>r.wid==id&&wbElig(r));wbCopyTxt(L.map(r=>r.mobile).join(', '))}
function wbResetRem(id){if(!confirm('Reminder ka "done" nishan hata dein? (dobara reminder bhejne ke liye)'))return;wbRg().filter(r=>r.wid==id&&r.rem).forEach(r=>{delete r.rem;if(FB)db.collection('webreg').doc(wbRid(r)).update({rem:firebase.firestore.FieldValue.delete()}).catch(e=>toast(e.code))});if(!FB)save();draw()}
function wbAdd(f,id){const e=wbL().find(x=>x.id==id),m=f.m.value.replace(/\D/g,'').slice(-10),n=f.n.value.trim();if(!e)return;if(!n||m.length!=10)return toast('Naam aur 10 digit mobile daalein');if(wbRg().some(x=>x.wid==id&&x.mobile==m))return toast('Ye mobile pehle se list me hai');
const rec={wid:id,wt:e.title,name:n,mobile:m,city:f.c.value.trim(),fee:0,payst:'Manual',payid:'',ts:Date.now(),date:wbLd(Date.now())},rid=id+'_'+m;
if(!FB){wbRg().push({...rec,_id:rid});save();f.reset();return draw()}const b=db.batch();b.set(db.collection('webreg').doc(rid),clean(rec));b.set(db.collection('webidx').doc(rid),{t:1});b.commit().then(()=>{toast('Added ✓');f.reset()}).catch(er=>toast(er.code))}
function wbDelR(rid){const r=wbRg().find(x=>wbRid(x)==rid);if(!r||!confirm('Remove '+r.name+' from list?'))return;if(!FB){S.webreg=wbRg().filter(x=>wbRid(x)!=rid);save();return draw()}const b=db.batch();b.delete(db.collection('webreg').doc(rid));b.delete(db.collection('webidx').doc(rid));b.commit().then(()=>toast('Removed')).catch(e=>toast(e.code))}
const wbElig=r=>r.payst=='Pending'?false:(r.payst!='Paid'||!!r.ver);   /* paid entries count (P&L, reminders) only after owner verifies the Payment ID in Razorpay */
function wbConfirm(rid){const r=wbRg().find(x=>wbRid(x)==rid);if(!r||r.payst!='Pending')return;
if(!confirm('Kya aapko '+r.name+' ki registration fee ₹'+(+r.fee||0)+' mil gayi? Confirm karne par registration pakka hoga aur ye P&L me income me judega.'))return;
const up={payst:'Paid',ver:Date.now(),cm:1};Object.assign(r,up);
if(!FB){save();return draw()}db.collection('webreg').doc(rid).update(up).then(()=>toast('Confirmed ✓ — P&L me add ho gaya')).catch(e=>toast(e.code))}
function wbVer(rid){const r=wbRg().find(x=>wbRid(x)==rid);if(!r)return;const on=!r.ver;
if(!on&&r.cm){if(!confirm('Confirmation wapas lein? Registration dobara "confirm baaki" ho jayega aur P&L se hat jayega.'))return;r.payst='Pending';delete r.ver;delete r.cm;if(!FB){save();return draw()}const F=firebase.firestore.FieldValue;return db.collection('webreg').doc(rid).update({payst:'Pending',ver:F.delete(),cm:F.delete()}).then(()=>toast('Wapas pending')).catch(e=>toast(e.code))}if(!on&&!confirm('Verify ka nishan hata dein?'))return;
if(on&&!confirm('Kya Razorpay Dashboard → Payments me ye Payment ID '+(r.payid||'')+' (₹'+(+r.fee||0)+') dikh rahi hai?'))return;
if(on)r.ver=Date.now();else delete r.ver;if(!FB){save();return draw()}db.collection('webreg').doc(rid).update({ver:on?r.ver:firebase.firestore.FieldValue.delete()}).then(()=>toast(on?'Verified ✓':'Verify hata diya')).catch(e=>toast(e.code))}
const wbVBtn=r=>r.payst=='Pending'?`<button class="btn sm" onclick="wbConfirm('${wbRid(r)}')">✔ Confirm (fee mili)</button>`:r.payst=='Paid'?`<button class="btn sm ${r.ver?'alt':''}" onclick="wbVer('${wbRid(r)}')">${r.ver?(r.cm?'✅ Confirmed':'✅ Verified'):'☑ Verify'}</button>`:'';
const wbPay=r=>r.payst=='Pending'?'🕒 ₹'+(+r.fee||0)+' · fee confirm baaki (bina online payment)'+(r.ref?' · Ref: '+esc(r.ref):''):r.payst=='Paid'?'💳 ₹'+(+r.fee||0)+' paid · '+(r.ver?(r.cm?'✅ owner confirmed':'✅ verified'):'⏳ verify pending'):r.payst=='Manual'?'✋ Added manually':'🆓 Free';
const wbRow=(e,r)=>{const rid=wbRid(r),ok=/^\d{10}$/.test(r.mobile)&&wbElig(r),href=ok?'https://wa.me/91'+r.mobile+'?text='+encodeURIComponent(wbMsg(e,r)):'';
return `<div class="arow"><div class="nm">${esc(r.name)}<div class="mut">📍 ${esc(r.city||'—')} · 📞 ${esc(r.mobile)}</div><div class="mut">${wbPay(r)}${r.payid?' · '+esc(r.payid):''}${r.ts?' · '+new Date(r.ts).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):''}</div>${r.q?`<div class="mut">❓ ${esc(r.q)}</div>`:''}${r.rem?`<div class="mut" style="color:var(--success)">✅ Reminder bheja: ${new Date(r.rem).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</div>`:''}</div><div class="acts">${wbVBtn(r)}${href?`<a class="btn sm" target="_blank" rel="noopener" href="${href}" onclick="wbMark('${rid}')">📲 ${r.rem?'Again':'Remind'}</a>`:''}<button class="btn sm alt del" onclick="wbDelR('${rid}')">✕</button></div></div>`};
const wbPanel=e=>{const R=wbRg().filter(r=>r.wid==e.id).sort((a,b)=>(a.ts||0)-(b.ts||0)),pend=R.filter(r=>!r.rem&&wbElig(r)).length,unv=R.filter(r=>!wbElig(r)).length;
return `<div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(128,128,128,.3)"><b>👥 Registered (${R.length})</b>${R.length?` <span class="mut">· reminder baaki: ${pend}</span>`:''}${unv?`<div class="note warn">⏳ ${unv} registration confirm/verify baaki hain. Online paid: Razorpay Dashboard me Payment ID match karke "☑ Verify" dabayein. Bina online payment wale: fee milne par "✔ Confirm" dabayein — tabhi unko reminder jayega aur P&L me fee judegi.</div>`:''}
${R.length?`<div class="acts" style="margin:8px 0"><button class="btn sm" onclick="wbNext('${e.id}')">📲 Next reminder</button><button class="btn sm alt" onclick="wbNums('${e.id}')">📋 Copy numbers</button>${R.some(r=>r.rem)?`<button class="btn sm alt" onclick="wbResetRem('${e.id}')">↺ Reset</button>`:''}</div>`:''}
${R.map(r=>wbRow(e,r)).join('')||'<div class="mut">Abhi koi registration nahi.</div>'}
<form onsubmit="event.preventDefault();wbMsgSave(this,'${e.id}')" style="margin-top:10px"><label>📝 WhatsApp reminder message <span class="mut">({name} {title} {date} {time} {doctor} {link})</span><textarea name="m" rows="6">${esc(e.rmsg||wbDefMsg(e))}</textarea></label><button class="btn sm alt">Save message</button></form>
${e.link?'':'<div class="note warn">Join link abhi nahi daala — Edit karke Zoom/Meet link add karein, reminder me wahi jayega.</div>'}
<form onsubmit="event.preventDefault();wbAdd(this,'${e.id}')" style="margin-top:10px"><b>➕ Add person manually</b><input name="n" placeholder="Name" required><input name="m" placeholder="Mobile (10 digit)" required pattern="[0-9]{10}" inputmode="numeric" maxlength="10"><input name="c" placeholder="City / Place"><button class="btn sm alt">Add</button></form></div>`};
const wbEvCard=e=>{const R=wbRg().filter(r=>r.wid==e.id),col=R.filter(r=>r.payst=='Paid'&&r.ver).reduce((a,r)=>a+(+r.fee||0),0),unv=R.filter(r=>(r.payst=='Paid'&&!r.ver)||r.payst=='Pending').length,op=wbOpenNow(e),isOpen=WB.open==e.id;
return `<div class="card"><div class="row"><b>${esc(e.title)}</b><span class="tag">${e.kind=='meeting'?'Meeting':'Webinar'}</span></div>
<div class="mut">${e.doc?'🩺 '+esc(e.doc)+' · ':''}📅 ${esc(wbDt(e))} · ${wbFee(e)?inr(wbFee(e)):'Free'}</div><div class="mut">👥 ${R.length} registered${col?' · 💰 '+inr(col)+' verified':''}${unv?' · ⏳ '+unv+' verify baaki':''} · ${wbPast(e)?'Completed':op?'🟢 Registration open':'🔴 Registration closed'}</div>
<div class="acts" style="margin-top:8px"><button class="btn sm" onclick="WB.open=WB.open=='${e.id}'?'':'${e.id}';draw()">${isOpen?'▲ Hide':'👥 List'} (${R.length})</button>${wbPast(e)?'':`<button class="btn sm alt" onclick="wbShare('${e.id}')">📤 Share link</button><button class="btn sm alt" onclick="wbCopyTxt(wbLink(wbL().find(x=>x.id=='${e.id}')))">🔗 Copy</button>`}<button class="btn sm alt" onclick="WB.edit='${e.id}';draw();scrollTo(0,0)">Edit</button>${wbPast(e)?'':`<button class="btn sm alt" onclick="wbTog('${e.id}')">${e.on?'Close reg.':'Open reg.'}</button>`}<button class="btn sm alt del" onclick="wbDel('${e.id}')">Delete</button></div>${isOpen?wbPanel(e):''}</div>`};
function wbTab(){const L=wbL(),up=L.filter(e=>!wbPast(e)).sort((a,b)=>wbTs(a)-wbTs(b)),hi=L.filter(wbPast).sort((a,b)=>wbTs(b)-wbTs(a)),cur=WB.tab=='hi'?hi:up,ee=WB.edit&&L.find(x=>x.id==WB.edit);
return wbForm(ee||null)+`<div class="card"><b>🔗 Public registration link</b><div class="mut" style="word-break:break-all">${esc(wbLink())}</div><div class="mut">Ye link WhatsApp / Facebook par bhejein — customer bina login ke registration kar sakta hai.</div><button class="btn sm alt" onclick="wbCopyTxt(wbLink())">📋 Copy link</button></div>
<div class="chips">${[['up','Upcoming ('+up.length+')'],['hi','History ('+hi.length+')']].map(c=>`<span class="chip" style="${WB.tab==c[0]?'background:var(--g);color:#fff':''}" onclick="WB.tab='${c[0]}';draw()">${c[1]}</span>`).join('')}</div>`
+(cur.map(wbEvCard).join('')||`<div class="card mut">${WB.tab=='hi'?'Abhi history khali hai.':'Koi upcoming webinar / meeting nahi. Upar se add karein.'}</div>`)}

/* ---------- OWNER: Registration tab (webinar list / normal list) ---------- */
const wbQ=(x,q)=>!q||[x.name,x.mobile,x.city].some(v=>String(v||'').toLowerCase().includes(q));
const rgLine=x=>`<div class="nm">${esc(x.name||'—')}<div class="mut">📍 ${esc(x.city||'—')} · 📞 ${esc(x.mobile||'')}</div></div>`;
function rgMore(){WB.lim+=100;draw()}
function rgCopy(k){const q=WB.rq.toLowerCase(),L=(k=='w'?wbRg().filter(r=>(!WB.rev||r.wid==WB.rev)):(S.users||[])).filter(x=>wbQ(x,q));wbCopyTxt(L.map(x=>[x.name,x.city||'',x.mobile].join(' | ')).join('\n'))}
function rgTab(){const q=WB.rq.toLowerCase(),W=wbRg().slice().sort((a,b)=>(b.ts||0)-(a.ts||0)),U=(S.users||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0)),td=wbLd(Date.now()),
wt=W.filter(r=>wbLd(r.ts||0)==td).length,ut=U.filter(x=>x.ts&&wbLd(x.ts)==td).length,w=WB.rt=='w',lim=WB.lim;let body='';
if(w){const F=W.filter(r=>(!WB.rev||r.wid==WB.rev)&&wbQ(r,q));body=`<label>Webinar / meeting<select onchange="WB.rev=this.value;WB.lim=100;draw()"><option value="">Sab (all)</option>${wbL().slice().sort((a,b)=>wbTs(b)-wbTs(a)).map(e=>`<option value="${e.id}" ${WB.rev==e.id?'selected':''}>${esc(e.title)} · ${esc(fmtD(e.date))}</option>`).join('')}</select></label>`
+`<div class="mut" style="margin:6px 0">${F.length} registration${F.length==1?'':'s'}${wt?' · aaj '+wt+' naye':''}</div>`+(F.slice(0,lim).map(r=>`<div class="arow"><details><summary>${rgLine(r)}</summary><div class="mut"><b>${esc(r.wt||'')}</b></div><div class="mut">${wbPay(r)}${r.payid?' · '+esc(r.payid):''}</div>${r.ts?`<div class="mut">Registered: ${new Date(r.ts).toLocaleString('en-IN')}</div>`:''}${r.q?`<div class="mut">❓ ${esc(r.q)}</div>`:''}<div class="acts" style="margin-top:6px">${wbVBtn(r)}<a class="btn sm alt" href="tel:${esc(r.mobile)}">📞 Call</a><a class="btn sm alt" target="_blank" rel="noopener" href="https://wa.me/91${esc(r.mobile)}">💬 WhatsApp</a></div></details></div>`).join('')||'<div class="mut">Koi webinar registration nahi.</div>')+(F.length>lim?`<button class="btn sm alt" onclick="rgMore()">Aur dikhayein</button>`:'')}
else{const F=U.filter(x=>wbQ(x,q));body=`<div class="mut" style="margin:6px 0">${F.length} customer${F.length==1?'':'s'}${ut?' · aaj '+ut+' naye':''}</div>`+(F.slice(0,lim).map(x=>`<div class="arow"><details><summary>${rgLine(x)}</summary>${x.email?`<div class="mut">✉️ ${esc(x.email)}</div>`:''}${x.pin?`<div class="mut">PIN: ${esc(x.pin)}</div>`:''}${x.dob?`<div class="mut">🎂 ${esc(fmtD(x.dob))}</div>`:''}${x.ts?`<div class="mut">Registered: ${new Date(x.ts).toLocaleString('en-IN')}</div>`:''}<div class="mut">Login ID: ${esc(x.mobile||'')}</div><div class="acts" style="margin-top:6px"><a class="btn sm alt" href="tel:${esc(x.mobile)}">📞 Call</a><a class="btn sm alt" target="_blank" rel="noopener" href="https://wa.me/91${esc(x.mobile)}">💬 WhatsApp</a></div></details></div>`).join('')||`<div class="mut">${FB?'Koi customer nahi (ya Firestore rules me owner ko "users" read permission nahi mili).':'Koi customer nahi.'}</div>`)+(F.length>lim?`<button class="btn sm alt" onclick="rgMore()">Aur dikhayein</button>`:'')}
return `<div class="chips">${[['w','🎥 Webinar ('+W.length+')'],['n','👤 Normal ('+U.length+')']].map(c=>`<span class="chip" style="${WB.rt==c[0]?'background:var(--g);color:#fff':''}" onclick="WB.rt='${c[0]}';WB.lim=100;draw()">${c[1]}</span>`).join('')}</div>
<div class="card"><label>🔍 Search (name / mobile / place)<input value="${esc(WB.rq)}" onchange="WB.rq=this.value.trim();WB.lim=100;draw()" placeholder="Search…"></label><button class="btn sm alt" onclick="rgCopy('${WB.rt}')">📋 Copy list</button>${body}</div>`}

/* ---------- owner header alerts: reminders pending + new registrations today ---------- */
function wbAlerts(){const out=[],now=Date.now(),td=wbLd(now);
wbL().forEach(e=>{const t=wbTs(e);if(!t||t<now-36e5||t>now+30*36e5)return;const pend=wbRg().filter(r=>r.wid==e.id&&!r.rem&&wbElig(r)).length;if(!pend)return;const dd=wbLd(t)==td?'Aaj':'Kal';out.push(`<div class="ol" onclick="WB.open='${e.id}';WB.tab='up';go('admin','wb')">🔔 ${esc(e.title)} — ${dd} ${esc(wbT12(e.time))} — ${pend} ko WhatsApp reminder baaki</div>`)});
const w=wbRg().filter(r=>r.ts&&wbLd(r.ts)==td&&r.payst!='Manual').length,u=(S.users||[]).filter(x=>x.ts&&wbLd(x.ts)==td).length;
const uv=wbRg().filter(r=>(r.payst=='Paid'&&!r.ver)||r.payst=='Pending').length;if(uv)out.push(`<div class="ol" onclick="go('admin','wb')">⏳ ${uv} webinar registration confirm / verify baaki</div>`);
if(w||u)out.push(`<div class="ol" onclick="WB.rt='${w?'w':'n'}';go('admin','rg')">🆕 Aaj ke registration: ${w} webinar · ${u} normal</div>`);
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
