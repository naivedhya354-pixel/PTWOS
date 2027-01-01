/* ===== 28-bird: hummingbird hamesha udti hai, tap wali jagah aati hai. Header ke 🐦 button se on/off. ===== */
(()=>{
const B='assets/bird/',b=document.createElement('div');b.id='ptBird';b.setAttribute('aria-hidden','true');
b.innerHTML=`<div class="f"><img class="w far" src="${B}wing.webp" alt=""><img class="b" src="${B}hbody.webp" alt=""><img class="h" src="${B}hhead.webp" alt=""><img class="w" src="${B}wing.webp" alt=""></div>`;
document.body.appendChild(b);
const flip=b.firstChild,head=b.querySelector('.h');
let on;try{on=localStorage.getItem('ptBird')}catch(e){}
// phone/laptop me "animation band" ho to bird shuru me off; button se chalu kar sakte hain
on=on?on==='1':!matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,c)=>a+Math.random()*(c-a),fit=(v,a,c)=>Math.max(a,Math.min(c,v));
let x=-80,y=160,tx=innerWidth*.75,ty=170,vx=0,vy=0,face=-1,home=null,until=0,next=0,look=0,last=0,raf=0;
const limit=()=>{const m=b.offsetWidth*.5||50;tx=fit(tx,m,innerWidth-m);ty=fit(ty,m*.8,innerHeight-m*.8)};
const turn=f=>{if(f===face)return;face=f;
  flip.animate&&flip.animate([{scale:'.92 1.08'},{scale:'1.04 .98'},{scale:'1 1'}],{duration:220,easing:'ease-out'})};
function step(t){
  raf=requestAnimationFrame(step);
  const dt=Math.min(.04,(t-last)/1000||.016);last=t;
  if(t>next){ // nayi jagah
    if(home&&t<until){tx=home.x+rnd(-22,22);ty=home.y+rnd(-16,16);next=t+rnd(700,1400)}
    else{home=null;
      if(Math.random()<.8){tx=rnd(0,innerWidth);ty=rnd(innerHeight*.08,innerHeight*.75)}else{tx=x+rnd(-45,45);ty=y+rnd(-35,35)}
      next=t+rnd(1100,2600)}
    limit();
    if(Math.abs(tx-x)>30)turn(tx>x?1:-1);
  }
  if(t>look){ // sir aur muh idhar udhar
    head.style.rotate=rnd(-11,16)+'deg';
    if(Math.hypot(tx-x,ty-y)<30&&Math.random()<.35)turn(-face);
    look=t+rnd(450,1300);
  }
  // spring: tez jhapatta, phir dheere rukna
  vx+=((tx-x)*22-vx*8.5)*dt;vy+=((ty-y)*22-vy*8.5)*dt;x+=vx*dt;y+=vy*dt;
  const w=b.offsetWidth,hx=Math.sin(t/230)*2.5,hy=Math.sin(t/140)*3.5;
  b.style.transform=`translate(${x+hx-w*.55}px,${y+hy-w*.49}px)`;
  flip.style.transform=`scaleX(${face}) rotate(${fit(vx*face*.035,-14,18)-6}deg)`;
}
function run(){
  cancelAnimationFrame(raf);b.hidden=!on;if(on){last=0;next=performance.now()+900;raf=requestAnimationFrame(step)}
  document.querySelectorAll('.bird-t').forEach(paint);
}
const paint=t=>{t.classList.toggle('on',on);t.setAttribute('aria-checked',on);t.title=on?'Bird ON':'Bird OFF';t.querySelector('.sw').textContent=on?'ON':'OFF'};
function button(){
  [['header .hdr-r','afterbegin'],['#lpTheme','beforebegin']].forEach(([sel,pos])=>{
    const h=document.querySelector(sel);if(!h)return;const box=pos==='afterbegin'?h:h.parentNode;if(box.querySelector('.bird-t'))return;
    const t=document.createElement('button');t.type='button';t.className='bird-t';t.setAttribute('role','switch');t.setAttribute('aria-label','Bird');
    t.innerHTML='<span class="face"></span><span class="sw"></span>';
    t.onclick=e=>{e.stopPropagation();on=!on;try{localStorage.setItem('ptBird',on?'1':'0')}catch(x){}run()};
    h.insertAdjacentElement(pos,t);paint(t);
  });
}
new MutationObserver(button).observe(document.getElementById('app'),{childList:true});
// tap (scroll nahi): bird wahan aati hai aur kuch der wahin mandrati hai
let s=null;
addEventListener('pointerdown',e=>{s=e.isPrimary?{x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
addEventListener('pointerup',e=>{
  if(on&&s&&Math.hypot(e.clientX-s.x,e.clientY-s.y)<10&&Date.now()-s.t<500&&!e.target.closest('input,textarea,select,.bird-t')){
    tx=e.clientX;ty=e.clientY;limit();home={x:tx,y:ty};const t=performance.now();until=t+7000;next=t+1200;
    if(Math.abs(tx-x)>8)turn(tx>x?1:-1);
  }s=null},true);
button();run();
})();
