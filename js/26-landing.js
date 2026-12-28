/* Website front page: sirf browser me, bina login. Installed app / deep link par nahi dikhta. */
(()=>{
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone||document.referrer.startsWith('android-app://');
// app ke har page par "Website" button
const hb=document.createElement('button');hb.id='lpHome';hb.textContent='🏠 Website';
hb.onclick=()=>{try{sessionStorage.setItem('lpShow','1')}catch(e){}if(location.hash||location.search)location.replace(location.pathname);else location.reload()};
document.body.appendChild(hb);
let force=0;try{force=sessionStorage.getItem('lpShow');sessionStorage.removeItem('lpShow')}catch(e){}
if(!force&&(app||location.hash||location.search))return;
const B='assets/bird/',FLY=['fly1','fly2'],SIT=['sit1','sit2','sit1','sit3','sit1','preen'];
[...FLY,...SIT].forEach(n=>{new Image().src=B+n+'.webp'});
const btn=(a,t,c='')=>`<button class="lp-btn ${c}" data-a="${a}">${t} ›</button>`;
const el=document.createElement('div');el.id='lp';
el.innerHTML=`<header><div class="lp-brand"><img src="assets/lp-logo.webp" alt=""><b>VEDA<br>PANCHTATVA<small>Nutrition Wellness Organic Solutions</small></b></div>
<nav><button data-a="top" class="on">Home</button><button data-a="shop">Shop</button><button data-s=".lp-cats">About</button><button data-s=".lp-well">Wellness</button><button data-s="footer">Contact</button></nav>${btn('app','📞 Open App','lp-open')}</header>
<section class="lp-hero"><div><h1>Nature’s Wisdom,<br><em>Your Wellness</em></h1><p>प्रकृति के पंचतत्वों से स्वस्थ जीवन की ओर</p>${btn('shop','🍃 Shop Now')}${btn('app','📞 Open Our App','alt')}</div><img src="assets/hero-art.webp" alt="Panchtatva herbs"></section>
<h2>🌿 Our Products 🌿</h2><p class="lp-c">Premium Quality • Natural Goodness • Better Health</p>
<div class="lp-car"><div class="lp-stage"><div class="lp-cards"></div><div class="lp-bird"><img src="${B}sit1.webp" alt=""></div></div></div>
<div class="lp-cats">${[['🍃','Organic Products'],['💚','Herbal Wellness'],['🍏','Health & Nutrition'],['💧','Natural Juices'],['🥜','Seeds & Dry Fruits'],['🌿','Wellness Essentials']].map(c=>`<button data-a="shop"><i>${c[0]}</i>${c[1]}</button>`).join('')}</div>
<section class="lp-well"><img src="assets/lp-juice.webp" alt=""><div><h2>Wellness & Consultation</h2><p>Get expert advice for a healthier and happier you.</p><small>✅ Doctor Consultation ✅ Diet Guidance ✅ Wellness Programs</small></div>${btn('docs','📅 Book Appointment')}</section>
<footer><b>VEDA PANCHTATVA</b><p>© 2026 VEDA PANCHTATVA. All Rights Reserved.</p><i>Nature’s Wisdom, Your Wellness 🌿</i></footer>`;
document.body.appendChild(el);
// dark / light: app wali theme hi badalti hai
const tb=document.createElement('button');tb.id='lpTheme';tb.setAttribute('aria-label','Theme');
const paint=()=>{const d=S.theme==='royal-d';el.classList.toggle('dark',d);tb.textContent=d?'☀️':'🌙'};
tb.onclick=()=>{S.theme=S.theme==='royal-d'?'royal':'royal-d';applyTheme();if(typeof save==='function')save();paint()};
el.querySelector('header .lp-open').before(tb);paint();
const $=s=>el.querySelector(s),bird=$('.lp-bird'),img=bird.firstChild;
let at=0,sig='',pos=null,perch=2,flap,anim,sitI=0;const T=[];
const list=()=>(S.products||[]).filter(p=>p&&p.on!==0&&p.on!==false&&p.vars&&p.vars.length);
const slots=()=>[...el.querySelectorAll('.lp-card')].filter(c=>c.offsetWidth);
const spot=c=>({x:c.offsetLeft+c.offsetWidth*.68,y:c.offsetTop+4});
const tf=(p,f)=>`translate(${p.x}px,${p.y}px) translate(-64%,-72%) scaleX(${f})`;
function fly(c){
  if(!c)return;const to=spot(c),from=pos||to,f=to.x<from.x-3?-1:1;pos=to;
  if(anim)anim.cancel();clearInterval(flap);bird.style.transform=tf(to,f);
  if(from===to||!bird.animate)return;
  let n=0;img.src=B+'fly1.webp';flap=setInterval(()=>{img.src=B+FLY[++n%2]+'.webp'},80);
  anim=bird.animate([{transform:tf(from,f)},{transform:tf({x:(from.x+to.x)/2,y:Math.min(from.y,to.y)-70},f),offset:.5},{transform:tf(to,f)}],{duration:1100,easing:'ease-in-out'});
  anim.onfinish=()=>{clearInterval(flap);img.src=B+'sit1.webp'};
}
function render(old){
  const L=list(),host=$('.lp-cards');
  if(!L.length){host.innerHTML='<p>Products load ho rahe hain…</p>';bird.hidden=true;return}
  bird.hidden=false;const off=L.length>=5?[-2,-1,0,1,2]:L.map((_,i)=>i-Math.floor(L.length/2));
  host.innerHTML=off.map(o=>{const p=L[((at+o)%L.length+L.length)%L.length],n=esc(nm(p));let pr=p.vars[0].p;try{pr=ep(p,p.vars[0]).price}catch(e){}
    return `<article class="lp-card ${o?'':'lp-main'} ${Math.abs(o)>1?'far':''}" data-id="${esc(p.id)}">${p.imgs&&p.imgs[0]?`<img src="${esc(p.imgs[0])}" alt="${n}">`:`<div class="lp-pack">VEDA PANCHTATVA<b>${n}</b></div>`}<h3>${n}</h3><span>${inr(pr)}</span>${Number(p.stock)>0?`<button class="lp-btn" data-add="${esc(p.id)}">Add to Cart 🛒</button>`:'<small>Out of stock</small>'}</article>`}).join('');
  const C=slots(),hero=C.find(c=>c.classList.contains('lp-main')),o=C.find(c=>c.dataset.id===old&&c!==hero);
  if(o)pos=spot(o);fly(hero);perch=C.indexOf(hero);
}
function move(d){const L=list(),C=slots();if(L.length<2)return;const old=C[perch]&&C[perch].dataset.id;at=(at+d+L.length)%L.length;render(old)}
function leave(route,arg){
  T.forEach(clearInterval);clearInterval(flap);el.remove()
  if(route){if(!S.user)S.guest=1;arg?go(route,arg):go(route)}
}
// ungli se left/right swipe
let sx=null,swiped=0;const stg=$('.lp-stage');
stg.addEventListener('pointerdown',e=>{sx=e.clientX;swiped=0});
stg.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>40){swiped=1;move(e.clientX<sx?1:-1)}sx=null});
stg.addEventListener('dragstart',e=>e.preventDefault());
// header ke upar patti, trust strip, doctors, follow us aur poora footer: sab app ke data se
const ok=u=>/^https:\/\//i.test(u||''),digits=v=>String(v||'').replace(/\D/g,''),intl=v=>{const n=digits(v);return n.length===10?'91'+n:n};
const link=(u,t,c='')=>`<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
const add=(where,pos2,html)=>$(where).insertAdjacentHTML(pos2,html);
add('header','beforebegin','<div class="lp-top"></div>');
add('header .lp-open','beforebegin','<div class="lp-ic"><button data-a="shop" aria-label="Search">🔍</button><button data-a="app" aria-label="Account">👤</button><button data-a="cart" aria-label="Cart">🛒</button></div>');
add('.lp-hero','afterend',`<div class="lp-trust">${['🌿 100% Organic','🛡️ No Chemicals','💚 Better Health','🧪 Pure & Safe','🚚 Fast Delivery'].map(t=>`<span>${t}</span>`).join('')}</div>`);
add('.lp-well','afterend','<section class="lp-docs"></section><section class="lp-follow"></section>');
add('footer','afterbegin','<div class="lp-cols"></div>');
add('footer','afterend','<div class="lp-pol" hidden></div>');
let infoSig='';
function info(){
  const docs=(S.branches||[]).flatMap(b=>brDocs(b).map(d=>({b,d})));
  const k=JSON.stringify([S.annMsgs,S.callNo,S.waNo,S.ytUrl,S.igUrl,S.fbUrl,S.mapUrl,S.policies,S.branches]);
  if(k===infoSig)return;infoSig=k;
  const call=digits(S.callNo),wa=intl(S.waNo),pol=S.policies||{};
  const msg=String((S.annMsgs||[])[0]||'Delivery within 2-3 days.').split('|').pop();
  $('.lp-top').innerHTML=`<span>🚚 ${esc(msg)}</span>${call?`<a href="tel:+${intl(call)}">📞 Call Us: ${esc(call)}</a>`:''}`;
  const social=[[S.ytUrl,'▶ YouTube','yt'],[S.igUrl,'📷 Instagram','ig'],[S.fbUrl,'👍 Facebook','fb'],[wa?'https://wa.me/'+wa:'','💬 WhatsApp','wa']].filter(x=>ok(x[0])).map(x=>link(x[0],x[1],'lp-so '+x[2])).join('');
  $('.lp-follow').hidden=!social;
  $('.lp-follow').innerHTML=`<h2>Follow Us</h2><p>Wellness tips aur offers ke liye humse jude rahiye.</p>${social}`;
  $('.lp-docs').hidden=!docs.length;
  $('.lp-docs').innerHTML=`<h2>🌿 Our Doctors 🌿</h2><div>${docs.map(({b,d})=>{const pic=d.img||d.photo;return `<article>${pic?`<img src="${esc(pic)}" alt="">`:'<i>👨‍⚕️</i>'}<h3>${esc(d.en)}</h3><p>${esc(d.sub||'')}</p><p>📍 ${esc(b.en)}${+d.fee>0?' · ₹'+ +d.fee:''}</p><button class="lp-btn" data-doc="${esc(b.id+'~'+d.id)}">Book Appointment</button></article>`}).join('')}</div>`;
  const pols=[['shipping','Shipping Policy'],['refund','Return / Refund Policy'],['privacy','Privacy Policy'],['terms','Terms & Conditions']].filter(x=>String(pol[x[0]]||'').trim());
  const addr=(S.branches||[]).filter(b=>b.addr).map(b=>`<span>📍 ${esc(b.addr)}</span>`).join('');
  $('.lp-cols').innerHTML=`<div><h4>Quick Links</h4><button data-a="top">Home</button><button data-a="shop">Shop</button><button data-s=".lp-well">Wellness</button><button data-a="docs">Doctors</button><button data-a="app">Open App</button></div>
  <div><h4>Customer Care</h4><button data-a="orders">My Orders</button>${pols.map(x=>`<button data-pol="${x[0]}">${x[1]}</button>`).join('')}</div>
  <div><h4>Contact Us</h4>${call?`<a href="tel:+${intl(call)}">📞 ${esc(call)}</a>`:''}${wa?link('https://wa.me/'+wa,'💬 WhatsApp'):''}${addr}${ok(S.mapUrl)?link(S.mapUrl,'🗺️ Map dekhein'):''}</div>
  ${social?`<div><h4>Follow Us</h4>${social}</div>`:''}`;
}
info();T.push(setInterval(info,1500));
el.addEventListener('click',e=>{
  const x=e.target.closest('[data-doc],[data-pol],.lp-x');
  if(x){const box=$('.lp-pol'),d=x.dataset;
    if(d.doc){if(!S.user)S.guest=1;leave('book',d.doc)}
    else if(d.pol){box.innerHTML=`<div><button class="lp-x">✕ Close</button><p>${esc((S.policies||{})[d.pol])}</p></div>`;box.hidden=false}
    else box.hidden=true;
    return}
  if(e.target.closest('a'))return;
  if(swiped){swiped=0;return}
  const t=e.target.closest('[data-a],[data-s],[data-m],[data-add],.lp-card');if(!t)return;const d=t.dataset;
  if(d.add){if(!S.user)S.guest=1;addC('p',d.add,0)}
  else if(d.m)move(+d.m);
  else if(d.s)$(d.s).scrollIntoView({behavior:'smooth'});
  else if(d.a==='top')el.scrollTo({top:0,behavior:'smooth'});
  else if(d.a)leave(d.a==='app'?'':d.a);
  else{leave();if(!S.user)S.guest=1;go('prod',d.id)}
});
T.push(setInterval(()=>move(1),8000),
  setInterval(()=>{if(!anim||anim.playState!=='running')img.src=B+SIT[++sitI%SIT.length]+'.webp'},1300),
  setInterval(()=>{const C=slots();if(C.length>1){perch=(perch+1+Math.floor(Math.random()*(C.length-1)))%C.length;fly(C[perch])}},3700),
  setInterval(()=>{const s=list().map(p=>p.id+(p.imgs&&p.imgs[0]||'')+p.stock).join();if(s!==sig){sig=s;render()}},1000));
addEventListener('resize',()=>{if(el.isConnected){pos=null;render()}});
render();
})();
