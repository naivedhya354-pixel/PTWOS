
/* PanchTatva service worker — offline app shell.
   Bump VER whenever you change/upload new files so old cache is cleared. */
const VER='pt-v70',CORE=VER+'-core',RT=VER+'-rt';

const CDN=[
'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',
'https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js'
];

const LOCAL=[
'./','index.html','manifest.webmanifest',
'icon-192.png','icon-512.png',
'icon-maskable-192.png','icon-maskable-512.png',
'assets/splash.webp','assets/favicon.webp','assets/bird/fly1.webp','assets/bird/fly2.webp','assets/bird/sit1.webp','assets/bird/sit2.webp','assets/bird/sit3.webp','assets/bird/preen.webp','assets/bird/head.webp','assets/bird/flybody.webp','assets/bird/wing.webp','assets/bird/body.webp','assets/lp-logo.webp','assets/splash-wide.webp','assets/lp-hills.webp','assets/lp-juice.webp','assets/hero-art.webp',
'css/style.css','css/extras.css','css/royal.css',
'css/home-showcase.css','css/landing.css','css/desktop.css','css/ios.css',
'js/01-core.js','js/02-i18n-theme.js','js/03-views.js',
'js/04-cart-orders.js','js/05-appointments-diet.js',
'js/06-admin-actions.js','js/07-firebase.js',
'js/08-analytics.js','js/09-pl-alerts.js',
'js/10-offline.js','js/11-barcode.js',
'js/12-i18n-extra.js','js/13-stock.js','js/14-pos.js',
'js/15-data.js','js/16-pay.js','js/17-rx.js',
'js/18-branches.js','js/19-obill.js','js/20-sched.js',
'js/21-sahayak.js','js/22-growth.js','js/23-motion.js',
'js/24-webinar.js','js/27-ios.js','js/28-bird.js','assets/bird/hbody.webp','assets/bird/hhead.webp','js/25-home-showcase.js','js/99-boot.js','js/26-landing.js'
];

self.addEventListener('install',e=>{
 e.waitUntil(
  caches.open(CORE).then(async c=>{
   await Promise.all(LOCAL.map(u=>
    c.add(new Request(u,{cache:'reload'})).catch(()=>{})
   ));
   await Promise.all(CDN.map(u=>
    c.add(new Request(u,{mode:'no-cors'})).catch(()=>{})
   ));
  }).then(()=>self.skipWaiting())
 );
});

self.addEventListener('activate',e=>{
 e.waitUntil(
  caches.keys().then(k=>Promise.all(
   k.filter(x=>!x.startsWith(VER)).map(x=>caches.delete(x))
  )).then(()=>self.clients.claim())
 );
});

const OK=u=>
 u.origin==location.origin||
 /(^|\.)gstatic\.com$|^cdnjs\.cloudflare\.com$|^fonts\.googleapis\.com$|^res\.cloudinary\.com$/.test(u.hostname);

const store=(r,res,name)=>{
 if(res&&(res.ok||res.type=='opaque')){
  const cp=res.clone();
  caches.open(name).then(c=>c.put(r,cp));
 }
 return res;
};

self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!='GET')return;

 const u=new URL(r.url);
 if(!OK(u)||/firestore\.googleapis|identitytoolkit|securetoken|\/v1_1\//.test(u.href))return;

 if(u.origin==location.origin){
  e.respondWith(
   fetch(r,{cache:'no-cache'})
    .then(res=>store(r,res,CORE))
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(
     m=>m||(r.mode=='navigate'
      ?caches.match('./').then(x=>x||caches.match('index.html'))
      :Response.error())
    ))
  );
  return;
 }

 e.respondWith(
  caches.match(r).then(hit=>{
   const net=fetch(r).then(res=>store(r,res,CDN.includes(r.url)?CORE:RT)).catch(()=>hit);
   return hit||net;
  })
 );
});
