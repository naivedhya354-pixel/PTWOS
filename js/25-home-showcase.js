/* ===== 25-home-showcase: premium responsive homepage + synced hummingbird/product carousel =====
   Isolated from checkout, Firebase, admin and existing product-detail flows. */
(()=>{
  if(typeof V==='undefined' || typeof V.home!=='function') return;
  let active=0, timer=null, paused=false;
  const products=()=>((S.products||[]).filter(p=>p && p.on!==0 && p.on!==false && Array.isArray(p.vars) && p.vars.length));
  const priceOf=p=>{try{return typeof ep==='function'?ep(p,p.vars[0]).price:p.vars[0].p}catch(e){return p.vars[0].p||0}};
  // Asli bird ke frames yaha daalo, jaise ['assets/bird-up.webp','assets/bird-mid.webp','assets/bird-down.webp','assets/bird-mid.webp']
  const FRAMES=['assets/hummingbird.webp'];
  let bird,pos=null,perch=0,hopT=null,flapT=null,anim=null;
  function makeBird(){bird=document.createElement('div');bird.className='hsc-bird';bird.innerHTML=`<img src="${FRAMES[0]}" alt="">`;FRAMES.forEach(f=>{new Image().src=f})}
  const slots=()=>[...document.querySelectorAll('#hscCarousel .hsc-product')].filter(c=>c.offsetWidth>0);
  const spot=c=>({x:c.offsetLeft+c.offsetWidth/2,y:c.offsetTop-(c.classList.contains('is-active')?24:4)});
  const place=(p,f)=>`translate(${p.x}px,${p.y}px) translate(-50%,-82%) scaleX(${f})`;
  function fly(to){
    if(!bird||!to)return;const from=pos||to,f=to.x<from.x-2?-1:1,img=bird.firstChild;
    if(anim)anim.cancel();clearInterval(flapT);pos=to;bird.style.transform=place(to,f);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||!bird.animate)return;
    let n=0;if(FRAMES.length>1)flapT=setInterval(()=>{img.src=FRAMES[++n%FRAMES.length]},60);
    const mid={x:(from.x+to.x)/2,y:Math.min(from.y,to.y)-55};
    anim=bird.animate([{transform:place(from,f)},{transform:place(mid,f),offset:.5},{transform:place(to,f)}],{duration:900,easing:'cubic-bezier(.45,.05,.35,1)'});
    anim.onfinish=()=>{clearInterval(flapT);img.src=FRAMES[0]};
  }
  // bird ko naye render me wapas lagao, aur usi product se uda kar hero par le jao
  function mount(oldId){
    const st=document.querySelector('#hscCarousel .hsc-stage');if(!st)return;if(!bird)makeBird();st.appendChild(bird);
    const L=slots(),hero=L.find(c=>c.classList.contains('is-active'));if(!hero)return;
    const old=oldId&&L.find(c=>c.dataset.id===oldId&&c!==hero);
    pos=old?spot(old):pos;fly(spot(hero));perch=L.indexOf(hero);
  }
  // normal bird ki tarah idhar-udhar phudakna
  function hop(){
    clearTimeout(hopT);hopT=setTimeout(()=>{const L=slots();if(!document.hidden&&L.length>1){let n;do{n=Math.floor(Math.random()*L.length)}while(n===perch);perch=n;fly(spot(L[n]))}hop()},1800+Math.random()*2200);
  }
  const perchId=()=>{const c=slots()[perch];return c&&c.dataset.id};
  const card=(p,offset)=>{
    const name=esc(nm(p)),id=esc(p.id),img=p.imgs&&p.imgs[0]?`<img class="hsc-product-img" src="${esc(p.imgs[0])}" alt="${name}" loading="lazy">`:`<div class="hsc-pack-fallback"><span>✦ VEDA PANCHATATVA</span><b>${name}</b><small>PURE · NATURAL · GOODNESS</small></div>`;
    const price=priceOf(p),out=!(Number(p.stock)>0);
    return `<article class="hsc-product ${offset===0?'is-active':''}" data-offset="${offset}" data-id="${id}" onclick="go('prod','${id}')" role="button" tabindex="0" aria-label="${name}"><div class="hsc-product-art">${img}</div><div class="hsc-product-name">${name}</div><div class="hsc-product-price">₹${Number(price||0).toLocaleString('en-IN')}</div><button class="hsc-add" type="button" ${out?'disabled':''} onclick="event.stopPropagation();addC('p','${id}',0)">${out?H('स्टॉक में नहीं','Out of stock'):'＋ '+H('कार्ट में जोड़ें','Add to Cart')}</button></article>`;
  };
  function carousel(){
    const L=products(); if(!L.length)return `<div class="hsc-empty">${H('प्रोडक्ट जल्द जोड़े जाएंगे।','Products will be added soon.')} <button class="hsc-add" onclick="go('shop')">${H('सभी प्रोडक्ट देखें','Explore products')}</button></div>`;
    active=((active%L.length)+L.length)%L.length;
    const offsets=[-2,-1,0,1,2];
    return `<div class="hsc-carousel" id="hscCarousel" onmouseenter="hscPause(true)" onmouseleave="hscPause(false)" onfocusin="hscPause(true)" onfocusout="hscPause(false)"><button class="hsc-arrow hsc-prev" aria-label="Previous products" onclick="hscMove(-1)">‹</button><div class="hsc-stage"><div class="hsc-products">${offsets.map(o=>card(L[(active+o+L.length)%L.length],o)).join('')}</div></div><button class="hsc-arrow hsc-next" aria-label="Next products" onclick="hscMove(1)">›</button><div class="hsc-dots">${L.slice(0,Math.min(L.length,7)).map((_,i)=>`<button aria-label="Show product ${i+1}" class="${i===active%7?'on':''}" onclick="hscGo(${i})"></button>`).join('')}</div></div>`;
  }
  function start(){stop();if(products().length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>{if(!paused&&!document.hidden)move(1)},7000);requestAnimationFrame(()=>{pos=null;mount();hop()})}
  function stop(){clearInterval(timer);timer=null;clearTimeout(hopT)}
  function show(i){const L=products(),host=document.getElementById('hsc-carousel-host');if(!host||!L.length)return;const old=perchId();active=((i%L.length)+L.length)%L.length;host.innerHTML=carousel();mount(old)}
  function move(d){show(active+d)}
  window.hscMove=move;window.hscGo=show;window.hscPause=v=>{paused=!!v};
  const legacyQuick=()=>`<section class="hsc-quick"><button onclick="go('docs')"><span>✚</span><b>${H('डॉक्टर परामर्श','Doctor consultation')}</b></button><button onclick="go('diet')"><span>♡</span><b>${H('डाइट गाइडेंस','Diet guidance')}</b></button><button onclick="go('kits')"><span>❖</span><b>${H('वेलनेस किट','Wellness kits')}</b></button><button onclick="go('orders')"><span>▤</span><b>${H('मेरे ऑर्डर','My orders')}</b></button><button onclick="go('scan')"><span>▦</span><b>${H('प्रोडक्ट स्कैन','Scan product')}</b></button></section>`;
  V.home=()=>{
    const hero=`<section class="hsc-hero"><div class="hsc-hero-copy"><span class="hsc-kicker">VEDA PANCHATATVA · WELLNESS & ORGANIC SOLUTIONS</span><h1>Nature’s Wisdom,<br><em>Your Wellness</em></h1><p>${H('प्रकृति के पंचतत्वों से स्वस्थ जीवन की ओर','Pure, natural and nourishing choices for a healthier life')}</p><div class="hsc-hero-actions"><button onclick="go('shop')">❧ ${H('अभी खरीदें','Shop Now')}　›</button><button class="light" onclick="go('docs')">☎ ${H('परामर्श लें','Consult Us')}</button></div></div><div class="hsc-hero-art"><img src="assets/hero-art.webp" alt="Panchtatva emblem with herbs"></div></section>`;
    const cats=`<section class="hsc-categories"><button onclick="go('shop')"><i>❧</i>${H('ऑर्गेनिक प्रोडक्ट्स','Organic Products')}</button><button onclick="go('shop')"><i>♡</i>${H('हर्बल वेलनेस','Herbal Wellness')}</button><button onclick="go('diet')"><i>◉</i>${H('हेल्थ और न्यूट्रिशन','Health & Nutrition')}</button><button onclick="go('shop')"><i>◌</i>${H('नेचुरल फूड्स','Natural Foods')}</button><button onclick="go('kits')"><i>✿</i>${H('वेलनेस एसेंशियल्स','Wellness Essentials')}</button></section>`;
    const consult=`<section class="hsc-consult"><div class="hsc-consult-icon">🌱</div><div><h2>${H('Wellness & Consultation','Wellness & Consultation')}</h2><p>${H('बेहतर स्वास्थ्य के लिए विशेषज्ञ मार्गदर्शन प्राप्त करें।','Get expert guidance for a healthier and happier you.')}</p><div class="hsc-checks"><span>✓ ${H('डॉक्टर परामर्श','Doctor consultation')}</span><span>✓ ${H('डाइट गाइडेंस','Diet guidance')}</span><span>✓ ${H('वेलनेस प्रोग्राम','Wellness programs')}</span></div></div><button onclick="go('docs')">▦ ${H('अपॉइंटमेंट बुक करें','Book Appointment')}　›</button></section>`;
    const footer=`<footer class="hsc-footer"><b>VEDA PANCHATATVA</b><span>${H('प्रकृति का संतुलन · स्वस्थ जीवन','Nature’s wisdom · Your wellness')}</span><small>© ${new Date().getFullYear()} VEDA PANCHATATVA. ${H('सर्वाधिकार सुरक्षित।','All Rights Reserved.')}</small></footer>`;
    let extra='';try{if(typeof wbCard==='function')extra+=wbCard()}catch(e){}try{if(typeof gHome==='function')extra+=gHome()}catch(e){}
    try{if(typeof gSoc==='function')extra+=gSoc()}catch(e){}
    return `${hero}<section class="hsc-products-section"><div class="hsc-section-heading"><span></span><div><h2>${H('हमारे प्रोडक्ट्स','Our Products')}</h2><p>${H('प्रीमियम गुणवत्ता　•　प्राकृतिक अच्छाई　•　बेहतर स्वास्थ्य','Premium Quality　•　Natural Goodness　•　Better Health')}</p></div><span></span></div><div id="hsc-carousel-host">${carousel()}</div><div class="hsc-explore"><button onclick="go('shop')">${H('सभी प्रोडक्ट देखें','Explore All Products')}　›</button></div></section>${cats}${consult}${legacyQuick()}${extra}${footer}`;
  };
  const _draw=window.draw;
  if(typeof _draw==='function'){
    window.draw=function(){const r=_draw.apply(this,arguments);try{if((!S.staffUser)&&R&&R[0]==='home'){start() }else stop()}catch(e){}return r};
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)paused=true;else paused=false});
  document.addEventListener('keydown',e=>{const c=e.target.closest&&e.target.closest('.hsc-product');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const id=c.getAttribute('aria-label');const p=products().find(x=>nm(x)===id);if(p)go('prod',p.id)}});
  addEventListener('resize',()=>{pos=null;mount()});
  start();
})();
