/* ---- Online / paid orders -> auto bill (thermal PDF, WhatsApp), counted in billing + P&L ---- */
const OBB={};
function obBuild(o){const br=S.branches.find(x=>x.id==o.branch)||{id:o.branch},reg=posReg(br),L=[];
(o.lines||[]).forEach(l=>{let p=l.t=='p'?pd(l.id):null,v;if(p){v=p.vars.find(x=>x.s==l.v)||p.vars[0]}else{p={id:l.id||'k',en:l.n,gst:l.t=='k'?(S.gstDef!=null&&S.gstDef!==''?+S.gstDef:5):0,vars:[]};v={s:l.v||'',c:+l.cost||0}}L.push({p,v,q:l.q,price:l.price})});
if(!L.length)return null;const D=Math.min(+o.disc||0,L.reduce((a,l)=>a+l.price*l.q,0)),C=posCalc(L,D,reg),ship=+o.ship||0,lines=C.lines.slice();
if(ship>0)lines.push({pid:'ship',n:'Delivery charges',s:'',fac:0,hsn:'',q:1,price:ship,gst:0,taxable:ship,cgst:0,sgst:0,amt:ship,cost:0});
const tot=C.tot+ship,n=new Date(),dg=String(o.phone||o.mobile||'').replace(/\D/g,'').slice(-10),up=/^Cash/i.test(o.pay||'')?{cash:tot,upi:0,card:0}:{cash:0,upi:/Card/i.test(o.pay||'')&&!/UPI/i.test(o.pay||'')?0:tot,card:0};
return{id:posNext(br.id),branch:br.id,ts:Date.now(),date:stD(),time:String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0'),cn:o.name||'',cm:dg,pay:up,change:0,reg,incl:(S.gstMode||'incl')!='excl',lines,sub:pr2(C.sub+ship),disc:C.disc,taxable:pr2(C.taxable+ship),cgst:C.cgst,sgst:C.sgst,round:C.round,tot,st:'ok',by:S.staffUser.id,src:'online',oid:o.id,opay:o.pay||'',payid:o.payid||'',
hdr:{name:br.bname||'Veda Panchtatva Wellness & Organic Solutions',br:br.en||'',addr:br.addr||'',phone:br.bphone||'',gstin:String(br.gstin||'').trim()},note:'Online order #'+o.id+(o.payid?' · Pay ID '+o.payid:'')+(S.invNote?' · '+S.invNote:'')}}
async function obSync(){if(!S.staffUser||OBB.run)return;const me=S.staffUser;OBB.run=1;try{
for(const o of S.orders.slice()){if(o.payst!='Paid'||o.billId||!o.branch||OBB[o.id])continue;if(me.role!='super'&&o.branch!=me.branch)continue;if(!(o.lines||[]).length)continue;
const ex=(S.bills||[]).find(b=>b.oid==o.id);OBB[o.id]=1;
if(!FB){if(ex){o.billId=ex.id}else{const b=obBuild(o);if(b){put('bills',b);o.billId=b.id}}save();continue}
try{const did='ob_'+o._id,snap=await db.collection('bills').doc(did).get();let bid;if(snap.exists)bid=snap.data().id;else{const b=obBuild(o);if(!b)continue;await db.collection('bills').doc(did).set(clean({...b,uid:me.uid}));bid=b.id}
await db.collection('orders').doc(o._id).update({billId:bid})}catch(e){delete OBB[o.id];console.warn('obSync',e.code||e.message)}}
}finally{OBB.run=0}}
function obShare(oid){const b=(S.bills||[]).find(x=>x.oid==oid&&x.st!='cancelled');if(!b)return toast('Bill abhi ban raha hai — thodi der baad try karein');POSK='thermal';posShow(b);setTimeout(()=>posWA(),50)}
const obBtn=o=>{if(o.payst!='Paid')return '';const b=(S.bills||[]).find(x=>x.oid==o.id&&x.st!='cancelled');return b?`<button class="btn sm alt" onclick="obShare('${esc(o.id)}')">🧾 Bill PDF → WhatsApp</button><span class="mut"> ${esc(b.id)}</span>`:`<span class="mut">🧾 bill ban raha hai…</span>`};
Object.assign(OPT,{obSync,obBtn});
