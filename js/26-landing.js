/* Website front page: sirf browser me, bina login. Installed app / deep link par nahi dikhta. */
(()=>{
const SW='<img class="lp-swing" src="assets/bird/wing.webp" alt="">'; // baithe hue phadphadane wale pankh
// sirf tap (scroll / swipe nahi). Typing boxes par bird nahi aati.
const onTap=fn=>{let s=null;
  addEventListener('pointerdown',e=>{s=e.isPrimary?{x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
  addEventListener('pointerup',e=>{if(s&&Math.hypot(e.clientX-s.x,e.clientY-s.y)<10&&Date.now()-s.t<500&&!e.target.closest('input,textarea,select'))fn(e);s=null},true)};
// udte waqt beech me dobara tap ho to wahin se mude
const feet=(b,w)=>{const m=new DOMMatrix(getComputedStyle(b).transform);return{x:m.m41+w*.64,y:m.m42+w*.72}};
const tf=(p,f)=>`translate(${p.x}px,${p.y}px) translate(-64%,-72%) scaleX(${f})`;
// App ke andar wali bird (landing page khula ho to chhup jati hai)
(()=>{
  const B='assets/bird/',b=document.createElement('div');b.className='lp-bird app-bird';
  b.innerHTML=`<img src="${B}sit1.webp" alt="">${SW}<img class="lp-fb" src="${B}flybody.webp" alt=""><img class="lp-wing" src="${B}wing.webp" alt="">`;
  document.body.appendChild(b);
  let anim,pos={x:-100,y:150},face=-1;
  const go=(x,y)=>{
    if(document.getElementById('lp'))return;
    const w=b.offsetWidth||90,to={x:Math.max(w*.68,Math.min(innerWidth-w*.68,x)),y:Math.max(w*.7,Math.min(innerHeight-8,y))};
    const from=anim&&anim.playState==='running'?feet(b,w):pos,d=Math.hypot(to.x-from.x,to.y-from.y);
    face=to.x<from.x-3?-1:to.x>from.x+3?1:face;pos=to;
    if(anim)anim.cancel();b.style.transform=tf(to,face);
    if(d<4||!b.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){b.classList.remove('flying');return}
    b.classList.add('flying');
    anim=b.animate([{transform:tf(from,face)},{transform:tf({x:(from.x+to.x)/2,y:Math.max(w*.7,Math.min(from.y,to.y)-50)},face),offset:.5},{transform:tf(to,face)}],{duration:Math.min(1600,450+d),easing:'ease-in-out'});
    anim.onfinish=()=>b.classList.remove('flying');
  };
  onTap(e=>go(e.clientX,e.clientY));
  setTimeout(()=>go(innerWidth*.82,150),2600);
})();
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone||document.referrer.startsWith('android-app://');
// app ke har page par "Website" button
const hb=document.createElement('button');hb.id='lpHome';hb.textContent='🏠 Website';
hb.onclick=()=>{try{sessionStorage.setItem('lpShow','1')}catch(e){}if(location.hash||location.search)location.replace(location.pathname);else location.reload()};
document.body.appendChild(hb);
let force=0;try{force=sessionStorage.getItem('lpShow');sessionStorage.removeItem('lpShow')}catch(e){}
if(!force&&(app||location.hash||location.search))return;
const B='assets/bird/',SIT=['sit1','sit2','sit1','sit3'];
[...SIT].forEach(n=>{new Image().src=B+n+'.webp'});
const btn=(a,t,c='')=>`<button class="lp-btn ${c}" data-a="${a}">${t} ›</button>`;
const el=document.createElement('div');el.id='lp';
el.innerHTML=`<header><div class="lp-brand"><img src="assets/lp-logo.webp" alt=""><b>VEDA<br>PANCHTATVA<small>Nutrition Wellness Organic Solutions</small></b></div>
<nav><button data-a="top" class="on">Home</button><button data-a="shop">Shop</button><button data-s=".lp-cats">About</button><button data-s=".lp-well">Wellness</button><button data-s="footer">Contact</button></nav>${btn('app','📞 Open App','lp-open')}</header>
<section class="lp-hero"><div><h1>Nature’s Wisdom,<br><em>Your Wellness</em></h1><p>प्रकृति के पंचतत्वों से स्वस्थ जीवन की ओर</p>${btn('shop','🍃 Shop Now')}${btn('app','📞 Open Our App','alt')}</div><img src="assets/hero-art.webp" alt="Panchtatva herbs"></section>
<h2>🌿 Our Products 🌿</h2><p class="lp-c">Premium Quality • Natural Goodness • Better Health</p>
<div class="lp-car"><div class="lp-stage"><div class="lp-cards"></div></div></div>
<div class="lp-cats">${[['🍃','Organic Products'],['💚','Herbal Wellness'],['🍏','Health & Nutrition'],['💧','Natural Juices'],['🥜','Seeds & Dry Fruits'],['🌿','Wellness Essentials']].map(c=>`<button data-a="shop"><i>${c[0]}</i>${c[1]}</button>`).join('')}</div>
<section class="lp-well"><img src="assets/lp-juice.webp" alt=""><div><h2>Wellness & Consultation</h2><p>Get expert advice for a healthier and happier you.</p><small>✅ Doctor Consultation ✅ Diet Guidance ✅ Wellness Programs</small></div>${btn('docs','📅 Book Appointment')}</section>
<footer><b>VEDA PANCHTATVA</b><p>© 2026 VEDA PANCHTATVA. All Rights Reserved.</p><i>Nature’s Wisdom, Your Wellness 🌿</i></footer>`;
document.body.appendChild(el);
el.insertAdjacentHTML('beforeend',`<div class="lp-bird"><img src="${B}sit1.webp" alt="">${SW}</div>`);
// dark / light: app wali theme hi badalti hai
const tb=document.createElement('button');tb.id='lpTheme';tb.setAttribute('aria-label','Theme');
const paint=()=>{const d=S.theme==='royal-d';el.classList.toggle('dark',d);tb.textContent=d?'☀️':'🌙'};
tb.onclick=()=>{S.theme=S.theme==='royal-d'?'royal':'royal-d';applyTheme();if(typeof save==='function')save();paint()};
el.querySelector('header .lp-open').before(tb);paint();
const $=s=>el.querySelector(s),bird=$('.lp-bird'),img=bird.firstChild;
let at=0,sig='',pos=null,anim,sitI=0;const T=[];
const list=()=>(S.products||[]).filter(p=>p&&p.on!==0&&p.on!==false&&p.vars&&p.vars.length);
const slots=()=>[...el.querySelectorAll('.lp-card')].filter(c=>c.offsetWidth);
// bird poore page ke andar udti hai (page ke saath scroll hoti hai)
let act=null,busy=0,last='',pecker;
const rect=n=>{const r=n.getBoundingClientRect(),o=el.getBoundingClientRect();return{x:r.left-o.left,y:r.top-o.top+el.scrollTop,w:r.width,h:r.height,seen:r.width&&r.top>60&&r.bottom<innerHeight}};
const W=()=>bird.offsetWidth||120;
// har jagah: paon kahan honge aur wahan kya karna hai (beak: paon se .56w aage)
const at_=(n,fx,fy,dx,dy)=>{const r=rect(n),w=W(),f=r.x+r.w*fx>el.clientWidth/2?-1:1;
  return{x:Math.max(w*.68,Math.min(el.clientWidth-w*.68,r.x+r.w*fx+w*dx*f)),y:r.y+r.h*fy+w*dy,f,seen:r.seen}};
const SPOTS={
  bowl:['.lp-hero>img',n=>at_(n,.38,.70,-.25,.08),'peck'],
  shop:['.lp-hero .lp-btn',n=>at_(n,.75,.4,-.25,.08),'peck'],
  juice:['.lp-well>img',n=>at_(n,.53,.08,-.33,.24),'sip'],
  yt:['.lp-follow .yt',n=>at_(n,.5,0,0,.02),'sit'],
  ig:['.lp-follow .ig',n=>at_(n,.5,0,0,.02),'sit'],
  hero:['.lp-card.lp-main',n=>at_(n,.68,0,0,.03),'sit'],
  card:['.lp-card:not(.lp-main)',n=>at_(n,.6,0,0,.03),'sit']};
// dana chugte / juice peete waqt sirf sir-gardan hilti hai, body sthir
const head=document.createElement('img');head.src=B+'head.webp';head.alt='';head.className='lp-head';head.hidden=true;bird.appendChild(head);new Image().src=B+'body.webp';
// udne wali chidiya: body sthir, dono pankh alag layer me phadphadate hain
bird.insertAdjacentHTML('beforeend',`<img class="lp-fb" src="${B}flybody.webp" alt=""><img class="lp-wing" src="${B}wing.webp" alt="">`);
let hold=0; // tap ke baad kuch der wahin baithe
function stopAct(){if(act)act.cancel();act=null;(pecker||[]).forEach(clearTimeout);if(!head.hidden){head.hidden=true;img.src=B+'sit1.webp'}}
function doAct(kind,p){
  if(kind==='sit'||!img.animate)return;img.src=B+'body.webp';head.hidden=false;
  const deg=kind==='peck'?68:42;
  // 2 baar chugo, thoda ruko, phir 2 baar
  const r=t=>({transform:`rotate(${deg}deg)`,offset:t}),u=(t,d=0)=>({transform:`rotate(${d}deg)`,offset:t});
  act=head.animate(kind==='peck'?[u(0),r(.12),u(.22,deg-30),r(.32),u(.44),u(1)]:[u(0),r(.25),r(.8),u(1)],
    {duration:kind==='peck'?2800:2400,iterations:kind==='peck'?2:1});
  const grain=()=>{for(let i=0;i<3;i++){const g=document.createElement('i');g.className='lp-grain';g.style.left=p.x+W()*.25*p.f+Math.random()*14-7+'px';g.style.top=p.y-W()*.08+'px';el.appendChild(g);setTimeout(()=>g.remove(),600)}};
  pecker=kind==='peck'?[336,896,3136,3696].map(t=>setTimeout(grain,t)):[];
  act.onfinish=()=>{head.hidden=true;img.src=B+'sit1.webp'};
}
function fly(name){
  const s=SPOTS[name],n=s&&el.querySelector(s[0]);if(!n||!n.offsetWidth||Date.now()<hold)return;
  last=name;flyTo(s[1](n),s[2]);
}
function flyTo(to,kind){
  const from=anim&&anim.playState==='running'?feet(bird,W()):pos||to,ff=to.x<from.x-3?-1:to.x>from.x+3?1:to.f;
  stopAct();if(anim)anim.cancel();pos=to;bird.style.transform=tf(to,to.f);
  const land=()=>{bird.classList.remove('flying');img.src=B+'sit1.webp';doAct(kind,to)};
  const dist=Math.hypot(to.x-from.x,to.y-from.y);
  if(dist<4||!bird.animate){land();return}
  bird.classList.add('flying');
  anim=bird.animate([{transform:tf(from,ff)},{transform:tf({x:(from.x+to.x)/2,y:Math.max(el.scrollTop+W(),Math.min(from.y,to.y)-60)},ff),offset:.5},{transform:tf(to,ff)}],{duration:Math.min(1800,600+dist),easing:'ease-in-out'});
  anim.onfinish=land;
}
onTap(e=>{
  if(!el.isConnected||bird.hidden)return;
  const o=el.getBoundingClientRect(),w=W(),x=e.clientX-o.left;
  hold=Date.now()+15000;
  flyTo({x:Math.max(w*.68,Math.min(el.clientWidth-w*.68,x)),y:Math.max(el.scrollTop+w*.7,e.clientY-o.top+el.scrollTop),f:x>el.clientWidth/2?-1:1},'sit');
});
// jo jagah abhi screen par dikh rahi hai, unme se ek chuno
function roam(){
  const v=Object.keys(SPOTS).filter(k=>{const n=el.querySelector(SPOTS[k][0]);return k!==last&&n&&rect(n).seen});
  if(v.length)fly(v[Math.floor(Math.random()*v.length)]);
}
function render(old){
  const L=list(),host=$('.lp-cards');
  if(!L.length){host.innerHTML='<p>Products load ho rahe hain…</p>';bird.hidden=true;return}
  bird.hidden=false;const off=L.length>=5?[-2,-1,0,1,2]:L.map((_,i)=>i-Math.floor(L.length/2));
  host.innerHTML=off.map(o=>{const p=L[((at+o)%L.length+L.length)%L.length],n=esc(nm(p));let pr=p.vars[0].p;try{pr=ep(p,p.vars[0]).price}catch(e){}
    return `<article class="lp-card ${o?'':'lp-main'} ${Math.abs(o)>1?'far':''}" data-id="${esc(p.id)}">${p.imgs&&p.imgs[0]?`<img src="${esc(p.imgs[0])}" alt="${n}">`:`<div class="lp-pack">VEDA PANCHTATVA<b>${n}</b></div>`}<h3>${n}</h3><span>${inr(pr)}</span>${Number(p.stock)>0?`<button class="lp-btn" data-add="${esc(p.id)}">Add to Cart 🛒</button>`:'<small>Out of stock</small>'}</article>`}).join('');
  if(old)setTimeout(()=>fly('hero'),60);
}
function move(d){const L=list();if(L.length<2)return;at=(at+d+L.length)%L.length;render(1)}
function leave(route,arg){
  T.forEach(clearInterval);el.remove()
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
function qr(){if(typeof qrcode!=='function')return '';const q=qrcode(0,'M');q.addData('https://vedapanchtatva.com');q.make();return `<figure class="lp-qr"><img src="${q.createDataURL(5,8)}" alt="Website QR"><figcaption>Scan karke website kholein</figcaption></figure>`}
function info(){
  const docs=(S.branches||[]).flatMap(b=>brDocs(b).map(d=>({b,d})));
  const k=JSON.stringify([S.annMsgs,S.callNo,S.waNo,S.ytUrl,S.igUrl,S.fbUrl,S.mapUrl,S.policies,S.branches]);
  if(k===infoSig)return;infoSig=k;
  const call=digits(S.callNo),wa=intl(S.waNo),pol=S.policies||{};
  const msg=String((S.annMsgs||[])[0]||'Delivery within 2-3 days.').split('|').pop();
  $('.lp-top').innerHTML=`<span>🚚 ${esc(msg)}</span>${call?`<a href="tel:+${intl(call)}">📞 Call Us: ${esc(call)}</a>`:''}`;
  const social=[[S.ytUrl,'▶ YouTube','yt'],[S.igUrl,'📷 Instagram','ig'],[S.fbUrl,'👍 Facebook','fb'],[wa?'https://wa.me/'+wa:'','💬 WhatsApp','wa']].filter(x=>ok(x[0])).map(x=>link(x[0],x[1],'lp-so '+x[2])).join('');
  $('.lp-follow').hidden=!social;
  $('.lp-follow').innerHTML=`<h2>Follow Us</h2><p>Wellness tips aur offers ke liye humse jude rahiye.</p>${social}${qr()}`;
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
T.push(
  setInterval(()=>{if((!anim||anim.playState!=='running')&&(!act||act.playState!=='running'))img.src=B+SIT[++sitI%SIT.length]+'.webp'},1300),
  setInterval(()=>{if(!document.hidden&&(!act||act.playState!=='running')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)roam()},5500),
  setInterval(()=>{const s=list().map(p=>p.id+(p.imgs&&p.imgs[0]||'')+p.stock).join();if(s!==sig){sig=s;render()}},1000));
setTimeout(()=>fly('bowl'),2600);
let vw=innerWidth; // mobile address bar ke resize par bird na hile
addEventListener('resize',()=>{if(el.isConnected&&innerWidth!==vw){vw=innerWidth;pos=null;hold=0;render();fly('hero')}});
render();
})();
