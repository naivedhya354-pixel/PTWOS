/* ===== 27-ios: sliding glass pill, shop search, hold to confirm. Koi error aaye to app chalti rahe. ===== */
(()=>{
const app=document.getElementById('app'),nav=document.getElementById('nav');

/* ---------- sliding pill ---------- */
let prev=null;
function pill(){
  nav.querySelector('.ios-pill')?.remove();
  const a=nav.querySelector('a.on');if(!a||!a.offsetWidth){return}
  const p=document.createElement('span');p.className='ios-pill';
  const to={transform:`translate(${a.offsetLeft}px,${a.offsetTop}px)`,width:a.offsetWidth+'px',height:a.offsetHeight+'px'};
  Object.assign(p.style,to);nav.prepend(p);
  if(prev&&prev.transform!==to.transform&&p.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    p.animate([prev,to],{duration:450,easing:'cubic-bezier(.3,1.35,.5,1)'});
  prev=to;
}
new MutationObserver(m=>{if(m.some(x=>[...x.addedNodes].some(n=>n.nodeName==='A')))pill()}).observe(nav,{childList:true});
addEventListener('resize',()=>{prev=null;pill()});

/* ---------- search expand (Shop page) ---------- */
let q='',open=false,focus=false;
function filter(){
  const k=q.trim().toLowerCase();
  app.querySelectorAll('.card.row').forEach(c=>{
    const id=(c.getAttribute('onclick')||'').match(/'prod','([^']+)'/),p=id&&pd(id[1]);if(!p)return;
    c.style.display=!k||(p.en+' '+p.hi).toLowerCase().includes(k)?'':'none';
  });
  app.querySelectorAll('h2').forEach(h=>{let n=h.nextElementSibling,v=0;while(n&&n.tagName!=='H2'){if(n.matches('.card.row')&&n.style.display!=='none')v=1;n=n.nextElementSibling}h.style.display=v?'':'none'});
}
function search(){
  if(app.dataset.v!=='shop'){q='';open=focus=false;return}
  const h1=app.querySelector('h1');if(!h1||app.querySelector('.ios-s'))return;
  const d=document.createElement('div');d.className='ios-s'+(open?' open':'');
  d.innerHTML=`<button type="button" aria-label="Search">🔍</button><input type="search" enterkeyhint="search" placeholder="${H('प्रोडक्ट खोजें…','Search products…')}"><button type="button" class="x" aria-label="Close">✕</button>`;
  h1.after(d);
  const [b,i,x]=d.children;i.value=q;
  b.onclick=()=>{open=true;d.classList.add('open');i.focus()};
  x.onclick=()=>{open=focus=false;q=i.value='';d.classList.remove('open');filter()};
  i.oninput=()=>{q=i.value;filter()};
  i.onfocus=()=>{focus=true};i.onblur=()=>{if(d.isConnected)focus=false};
  if(focus)i.focus();
  filter();
}
new MutationObserver(search).observe(app,{childList:true});

/* ---------- hold to confirm ----------
   Pehle button ka code confirm() ko "Cancel" maan kar chalta hai (message pakad lete hain),
   phir 0.9 sec hold karne par wahi button "OK" ke saath dobara chalta hai. */
const DANGER=/^\s*(del|delD|delP|delBr|delK|delO|dS|docDel|posDel|posCancel|posRecDel|wbDel|wbDelR|wbqRm|dmSnapDel|brDelete|gUpiQrDel)\s*\(/;
const native=window.confirm.bind(window);
let passing=null;
document.addEventListener('click',e=>{
  const b=e.target.closest('[onclick]');
  if(!b||b===passing||!DANGER.test(b.getAttribute('onclick')))return;
  e.preventDefault();e.stopImmediatePropagation();
  let msg=null;
  window.confirm=m=>{msg=m;return false};
  passing=b;try{b.click()}finally{passing=null;window.confirm=native}
  if(msg!==null)sheet(msg,b);
},true);
function sheet(msg,btn){
  const s=document.createElement('div');s.className='ios-hold';
  s.innerHTML=`<div role="dialog" aria-modal="true"><p></p><button type="button" class="go"><i></i><span>${H('दबाकर रखें या 2 बार दबाएं','Hold, or tap twice')}</span></button><button type="button" class="no">${H('रहने दें','Cancel')}</button></div>`;
  s.querySelector('p').textContent=msg;document.body.appendChild(s);
  const go=s.querySelector('.go'),label=go.querySelector('span');let t=0,armed=0,done=0;
  const key=btn.getAttribute('onclick'),card=btn.closest('.card')?.textContent;
  const run=()=>{
    if(done)return;done=1;clearTimeout(t);s.remove();
    // beech me list dobara ban gayi ho to wahi item phir se dhundo
    const b=btn.isConnected?btn:[...document.querySelectorAll('[onclick]')].find(n=>n.getAttribute('onclick')===key&&n.closest('.card')?.textContent===card);
    if(!b)return toast(H('लिस्ट बदल गई, दोबारा करें','List changed, please try again'));
    window.confirm=()=>true;passing=b;try{b.click()}finally{passing=null;window.confirm=native}
    navigator.vibrate?.(30);
  };
  const stop=()=>{clearTimeout(t);t=0;go.classList.remove('on')};
  const start=e=>{e.preventDefault();if(t)return;go.classList.add('on');t=setTimeout(run,900)};
  const tap=()=>{if(!t||done)return;stop(); // jaldi chhoda = ek tap
    if(armed&&Date.now()-armed>250)return run();
    if(!armed){armed=Date.now();label.textContent=H('पक्का? एक बार और दबाएं','Sure? Tap once more');go.style.background='#eca9a3'}};
  go.onpointerdown=start;go.onpointerup=tap;go.onpointerleave=go.onpointercancel=go.onblur=stop;
  go.oncontextmenu=e=>e.preventDefault();
  go.onkeydown=e=>{if(!e.repeat&&(e.key===' '||e.key==='Enter'))start(e)};go.onkeyup=tap;
  s.querySelector('.no').onclick=()=>{stop();s.remove()};
  s.addEventListener('click',e=>{if(e.target===s){stop();s.remove()}});
}
})();
