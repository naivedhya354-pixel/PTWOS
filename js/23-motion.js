/* ===== 23-motion: small animations =====
   1) "+" flies the item into the Cart tab, "−" brings it back from the Cart tab to its place.
   2) My orders: a bike marks the order position; smoke comes out behind it, drifts up and fades.
   Pure decoration — if anything here fails the app keeps working. Respects "reduce motion". */
(()=>{
const still=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const st=document.createElement('style');
st.textContent=`.mvFly{position:fixed;left:0;top:0;width:44px;height:44px;border-radius:50%;z-index:120;pointer-events:none;background:#D4AF57;color:var(--text-primary);border:2px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font:800 20px system-ui;overflow:hidden;will-change:transform,opacity}.mvFly img{width:100%;height:100%;object-fit:cover}
.mvTrk{position:relative;height:34px;margin:-2px 0 6px}.mvBk{position:absolute;bottom:0;transform:translateX(-100%);width:46px;height:30px;cursor:pointer}.mvBk svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.mvP{position:absolute;left:2px;bottom:6px;width:9px;height:9px;border-radius:50%;background:rgba(190,190,190,.85);opacity:0;pointer-events:none;animation:mvSmoke 1.6s ease-out both;animation-delay:var(--d,0s)}
@keyframes mvSmoke{0%{opacity:.75;transform:translate(0,0) scale(.5)}100%{opacity:0;transform:translate(var(--x,-16px),-44px) scale(2.1)}}
@media (prefers-reduced-motion:reduce){.mvP{display:none}}`;
document.head.appendChild(st);

/* ---------- 1) fly to cart / back ---------- */
const cartI=()=>document.querySelector('#nav a[onclick*="\'cart\'"] i')||document.querySelector('#nav a[onclick*="\'cart\'"]');
const pulse=(el,k=1.35)=>{try{el&&el.animate([{transform:'scale(1)'},{transform:'scale('+k+')'},{transform:'scale(1)'}],{duration:320,easing:'ease-out'})}catch(e){}};
function fly(from,to,html,back,after){try{const d=document.createElement('div');d.className='mvFly';d.innerHTML=html;document.body.appendChild(d);
 const sx=from.left+from.width/2-22,sy=from.top+from.height/2-22,ex=to.left+to.width/2-22,ey=to.top+to.height/2-22,mx=(sx+ex)/2,my=Math.min(sy,ey)-80;
 const kf=back?[{transform:`translate(${sx}px,${sy}px) scale(.3)`,opacity:.5},{transform:`translate(${mx}px,${my}px) scale(.85)`,opacity:1,offset:.5},{transform:`translate(${ex}px,${ey}px) scale(1)`,opacity:1,offset:.85},{transform:`translate(${ex}px,${ey}px) scale(1.1)`,opacity:0}]
 :[{transform:`translate(${sx}px,${sy}px) scale(1)`,opacity:1},{transform:`translate(${mx}px,${my}px) scale(.8)`,opacity:1,offset:.5},{transform:`translate(${ex}px,${ey}px) scale(.3)`,opacity:.3}];
 const a=d.animate(kf,{duration:back?620:680,easing:'cubic-bezier(.4,0,.2,1)'});a.onfinish=()=>{d.remove();after&&after()}}catch(e){}}
document.addEventListener('click',e=>{try{if(still())return;const b=e.target.closest&&e.target.closest('.stp button');if(!b)return;
 const lb=b.getAttribute('aria-label'),w=b.closest('.stw'),qn=b.parentNode.querySelector('b'),q=qn?parseInt(qn.textContent)||0:0,ci=cartI();if(!ci||!w)return;
 const minus=lb=='Minus';if(minus&&q<1)return;
 const card=b.closest('.card'),img=card&&card.querySelector('img'),key=(w.dataset.st||'').split(':');let nmx='';try{const p=key[0]=='k'?kit(key[1]):pd(key[1]);nmx=p?String(p.en||'').trim().charAt(0).toUpperCase():''}catch(x){}
 const html=img&&img.src?`<img src="${img.src.replace(/"/g,'')}" alt="">`:(nmx||'🌿'),bR=b.getBoundingClientRect(),cR=ci.getBoundingClientRect();
 if(minus)fly(cR,bR,html,true,()=>{const nb=document.querySelector(`[data-st="${w.dataset.st}"] .stp button`);pulse(nb,1.2)});else fly(bR,cR,html,false,()=>pulse(cartI()))}catch(x){}},true);

/* ---------- 2) bike on My orders ---------- */
const BIKE='<svg viewBox="0 0 48 30" aria-hidden="true"><circle cx="10" cy="23" r="5.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="39" cy="23" r="5.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M10 23L19 23L25 13L34 13L39 23M34 13L36 8L41 8M19 23L22 17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="2" y="7" width="13" height="10" rx="2" fill="#D4AF57"/><path d="M5 7V5.5h7V7" fill="none" stroke="#D4AF57" stroke-width="1.6"/><circle cx="27" cy="5" r="3" fill="currentColor"/><path d="M27 9L24 13M27 9L33 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
function bikeHtml(o){try{const S_=typeof STAT!='undefined'?STAT:['Placed','Confirmed','Shipped','Delivered'],i=S_.indexOf(o.st);if(i<0)return '';const pos=Math.round((i+1)/S_.length*100),run=i<S_.length-1;
 return `<div class="mvTrk" title="${esc(o.st)}"><div class="mvBk" style="left:${pos}%;color:var(--g,#1B7F3B)" onclick="mvPuff(this)">${BIKE}${run?[0,1,2,3,4].map(k=>`<i class="mvP" style="--d:${(k*.3).toFixed(1)}s;--x:${-10-k*4}px"></i>`).join(''):''}</div></div>`}catch(e){return ''}}
window.mvPuff=el=>{try{el.querySelectorAll('.mvP').forEach(p=>{p.style.animation='none';void p.offsetWidth;p.style.animation=''})}catch(e){}};
{const _oc=OPT.ordCust;OPT.ordCust=o=>bikeHtml(o)+(_oc?_oc(o):'')}
})();
