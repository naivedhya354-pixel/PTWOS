/* Website front page: sirf browser me, bina login. Installed app / deep link par nahi dikhta. */
(()=>{
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone||document.referrer.startsWith('android-app://');
if(app||location.hash||location.search)return;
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
function leave(route){
  T.forEach(clearInterval);clearInterval(flap);el.remove()
  if(route){if(!S.user)S.guest=1;go(route)}
}
// ungli se left/right swipe
let sx=null,swiped=0;const stg=$('.lp-stage');
stg.addEventListener('pointerdown',e=>{sx=e.clientX;swiped=0});
stg.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>40){swiped=1;move(e.clientX<sx?1:-1)}sx=null});
stg.addEventListener('dragstart',e=>e.preventDefault());
el.addEventListener('click',e=>{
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
