/* ===== header offers: one offer per line, auto-scrolls line by line when more than 3 ===== */
const offFor=o=>{if(o.target=='all')return H('सभी प्रोडक्ट्स पर','On all products');const k=String(o.target||'').slice(2);if(o.target[0]=='c'){const c=S.pcats.find(x=>x.id==k);return c?nm(c):''}const p=pd(k);return p?nm(p):''};
const offBar=()=>{if(S.staffUser)return opt('stBar');const L=(S.offers||[]).filter(o=>act(o)&&(!o.kd||o.kd=='price'||o.pb));if(!L.length)return '';return `<div class="offs" data-n="${L.length}">`+L.map(o=>{const f=offFor(o);return `<div class="ol" onclick="go('shop')">🎁 <b>${esc(o.title)}</b> · ${o.type=='pct'?o.val+'% off':inr(o.val)+' off'}${o.kd=='cpn'?' · '+H('कोड','Code')+': <b>'+esc(o.code)+'</b>'+(o.mn?' · '+H('न्यूनतम','min')+' '+inr(o.mn):''):o.kd=='bday'?' · 🎂 '+H('जन्मदिन पर','on your birthday'):(f?' · '+esc(f):'')}${o.to?' · '+H('तक','till')+' '+esc(fmtD(o.to)):''}</div>`}).join('')+'</div>'};
let offIdx=0;setInterval(()=>{const b=document.querySelector('.offs'),n=b?+b.dataset.n:0;if(n<=3)return;offIdx=(offIdx+1)%(n-2);b.scrollTo({top:offIdx*24,behavior:'smooth'})},2500);
/* ===== Admin / owner panel in Hindi: UI labels only (names, prices and data stay as saved; stored values stay English) ===== */
const AHI={"Orders": "ऑर्डर", "Patients": "मरीज़", "Diseases": "डिजीज़", "Products": "प्रोडक्ट्स", "Kits": "किट", "Offers": "ऑफर", "P&L": "लाभ-हानि", "Branches & Staff": "ब्रांच और स्टाफ", "Password": "पासवर्ड", "Panel": "पैनल", "Logout": "लॉगआउट", "Super admin · all branches": "सुपर एडमिन · सभी ब्रांच", "All branches": "सभी ब्रांच", "Add": "जोड़ें", "Edit": "बदलें", "Delete": "हटाएं", "Save": "सेव करें", "Cancel": "रद्द करें", "Update": "अपडेट करें", "Deactivate": "बंद करें", "Activate": "चालू करें", "Hide": "छुपाएं", "Show": "दिखाएं", "None": "कोई नहीं", "No orders.": "कोई ऑर्डर नहीं।", "Placed": "ऑर्डर मिला", "Confirmed": "कन्फर्म", "Shipped": "शिप हुआ", "Delivered": "डिलीवर हुआ", "Appointments": "अपॉइंटमेंट", "Health records": "हेल्थ रिकॉर्ड", "Diet requests": "डाइट रिक्वेस्ट", "Patient name": "मरीज़ का नाम", "Time": "समय", "Date": "तारीख", "Add product": "प्रोडक्ट जोड़ें", "Category": "कैटेगरी", "Name": "नाम", "Name in Hindi": "हिंदी में नाम", "Name in Hindi (optional)": "हिंदी में नाम (वैकल्पिक)", "Size (e.g. 1 KG)": "साइज़ (जैसे 1 KG)", "MRP": "MRP", "Selling price": "बिक्री मूल्य", "Stock": "स्टॉक", "Description": "विवरण", "Origin (where grown / sourced)": "उत्पत्ति (कहां उगा / कहां से लिया)", "Quality information": "गुणवत्ता जानकारी", "Processing details": "प्रोसेसिंग विवरण", "Shelf life & storage": "शेल्फ लाइफ और स्टोरेज", "Photos (3 to 5, first = main)": "फोटो (3 से 5, पहली = मुख्य)", "Video (optional · max 5 MB, 30 sec)": "वीडियो (वैकल्पिक · अधिकतम 5 MB, 30 सेकंड)", "Sizes (one per line: size|MRP|price)": "साइज़ (हर लाइन में एक: साइज़|MRP|कीमत)", "Price": "कीमत", "Add kit": "किट जोड़ें", "Kit name": "किट का नाम", "Kit name in Hindi": "किट का हिंदी नाम", "Kit price": "किट की कीमत", "Products included": "शामिल प्रोडक्ट्स", "Ingredients": "सामग्री", "Nutritional information": "पोषण जानकारी", "Intended use": "उपयोग", "Usage instructions": "उपयोग के निर्देश", "Precautions": "सावधानियां", "Add disease": "रोग जोड़ें", "Related kit": "संबंधित किट", "What is the condition? (info)": "यह स्थिति क्या है? (जानकारी)", "What is the condition?": "यह स्थिति क्या है?", "Common symptoms": "आम लक्षण", "Possible causes / risk factors": "संभावित कारण / जोखिम कारक", "Lifestyle factors": "जीवनशैली के कारक", "Diet & nutrition guidance": "डाइट और पोषण मार्गदर्शन", "Frequently asked questions": "अक्सर पूछे जाने वाले सवाल", "Health awareness videos": "स्वास्थ्य जागरूकता वीडियो", "Add questionnaire question": "प्रश्नावली का सवाल जोड़ें", "Disease": "रोग", "Question": "सवाल", "Add question": "सवाल जोड़ें", "All diseases": "सभी रोग", "➕ Custom category": "➕ नई कैटेगरी", "➕ Custom kit": "➕ नई किट", "➕ Custom disease": "➕ नया रोग", "New category name": "नई कैटेगरी का नाम", "New disease name": "नए रोग का नाम", "New kit name": "नई किट का नाम", "Add offer": "ऑफर जोड़ें", "Offer title (e.g. Diwali Sale)": "ऑफर का नाम (जैसे दिवाली सेल)", "Discount type": "छूट का प्रकार", "Percent (%)": "प्रतिशत (%)", "Flat ₹ off": "फ्लैट ₹ छूट", "Discount value": "छूट की वैल्यू", "Applies to": "किस पर लागू", "All products": "सभी प्रोडक्ट्स", "Start date (optional)": "शुरू की तारीख (वैकल्पिक)", "End date (optional)": "अंतिम तारीख (वैकल्पिक)", "No offers yet.": "अभी कोई ऑफर नहीं।", "(deleted item)": "(हटाया गया)", "Add income / expense": "आय / खर्च जोड़ें", "Add entry": "एंट्री जोड़ें", "Branch": "ब्रांच", "Type": "प्रकार", "Income": "आय", "Expense": "खर्च", "Amount (₹)": "राशि (₹)", "Note (optional)": "नोट (वैकल्पिक)", "Month filter (blank = all time)": "महीने का फ़िल्टर (खाली = कुल)", "Profit": "लाभ", "Loss": "हानि", "Overall · all branches": "कुल · सभी ब्रांच", "No entries.": "कोई एंट्री नहीं।", "Product sales": "प्रोडक्ट बिक्री", "Consultation fees": "कंसल्टेशन फीस", "Other income": "अन्य आय", "Purchase / stock": "खरीद / स्टॉक", "Salary": "वेतन", "Rent": "किराया", "Transport / courier": "ट्रांसपोर्ट / कूरियर", "Utilities": "बिजली-पानी आदि", "Marketing": "मार्केटिंग", "Other expense": "अन्य खर्च", "Add branch": "ब्रांच जोड़ें", "Branch name": "ब्रांच का नाम", "Add doctor / branch head login": "डॉक्टर / ब्रांच हेड लॉगिन जोड़ें", "Login ID": "लॉगिन ID", "Password (min 6)": "पासवर्ड (कम से कम 6)", "Create login": "लॉगिन बनाएं", "Branches": "ब्रांच", "Staff logins": "स्टाफ लॉगिन", "Reset PW": "पासवर्ड रीसेट", "Current password": "मौजूदा पासवर्ड", "New password (min 6)": "नया पासवर्ड (कम से कम 6)"},AHT={"Access removed": "एक्सेस हटा दिया", "Branch added": "ब्रांच जुड़ गई", "Current password is wrong": "मौजूदा पासवर्ड गलत है", "Deleted": "हटा दिया", "Disease added": "रोग जुड़ गया", "Enter amount and date": "राशि और तारीख डालें", "Enter category name": "कैटेगरी का नाम डालें", "Enter disease name": "रोग का नाम डालें", "Enter kit name": "किट का नाम डालें", "Enter title and a valid discount (max 90%)": "नाम और सही छूट डालें (अधिकतम 90%)", "Enter title and discount": "नाम और छूट डालें", "Entry added ✓": "एंट्री जुड़ गई ✓", "First move or delete the staff of this branch": "पहले इस ब्रांच के स्टाफ को हटाएं या दूसरी ब्रांच में करें", "Kit added ✓": "किट जुड़ गई ✓", "Login ID already exists": "यह लॉगिन ID पहले से है", "Login created ✓": "लॉगिन बन गया ✓", "Max 5 photos": "अधिकतम 5 फोटो", "Offer added ✓": "ऑफर जुड़ गया ✓", "Password reset ✓": "पासवर्ड रीसेट हो गया ✓", "Password updated ✓": "पासवर्ड बदल गया ✓", "Product added": "प्रोडक्ट जुड़ गया", "Product added ✓": "प्रोडक्ट जुड़ गया ✓", "Question added": "सवाल जुड़ गया", "Saved ✓": "सेव हो गया ✓", "Updated": "अपडेट हो गया", "Uploading video…": "वीडियो अपलोड हो रहा है…", "Video added ✓": "वीडियो जुड़ गया ✓", "Video too big: max 5 MB": "वीडियो बहुत बड़ा है: अधिकतम 5 MB", "Add a size like: 1 KG|180|160": "साइज़ ऐसे डालें: 1 KG|180|160", "Wrong ID or password": "ID या पासवर्ड गलत है"},ACF={"Delete branch?": "क्या यह ब्रांच हटानी है?", "Delete login?": "क्या यह लॉगिन हटाना है?", "Delete this disease and its questions?": "क्या यह रोग और इसके सवाल हटाने हैं?", "Delete this kit?": "क्या यह किट हटानी है?", "Delete this offer?": "क्या यह ऑफर हटाना है?", "Delete this product?": "क्या यह प्रोडक्ट हटाना है?", "Delete? This cannot be undone.": "हटाएं? यह वापस नहीं हो सकेगा।"};
function ahP(s){let m;
if(m=s.match(/^All (kits|offers|products) \((\d+)\)$/))return 'सभी '+({kits:'किट',offers:'ऑफर',products:'प्रोडक्ट्स'})[m[1]]+' ('+m[2]+')';
if(m=s.match(/^(.*) · All branches$/))return m[1]+' · सभी ब्रांच';
if(m=s.match(/^(.*) · P&L$/))return m[1]+' · लाभ-हानि';
if(m=s.match(/^(.*) · stock (\d+)$/))return m[1]+' · स्टॉक '+m[2];
if(m=s.match(/^(.*) · inactive$/))return m[1]+' · बंद';
if(m=s.match(/^Report: (.*)$/))return 'रिपोर्ट: '+m[1];
if(m=s.match(/^Category: (.*)$/))return 'कैटेगरी: '+m[1];
if(m=s.match(/^Product: (.*)$/))return 'प्रोडक्ट: '+m[1];
if(m=s.match(/^Delivered order sales \(info only, all time\): (.*)$/))return 'डिलीवर हुए ऑर्डर की बिक्री (सिर्फ जानकारी, कुल): '+m[1];
if(m=s.match(/^(.+?) off · (.+?) · (.+?) → (.+?) · (LIVE|scheduled \/ expired|off)$/)){const st={'LIVE':'चालू','scheduled / expired':'शेड्यूल्ड / समाप्त','off':'बंद'}[m[5]],tg=AHI[m[2]]||ahP(m[2]),w=x=>x=='now'?'अभी':x=='no end'?'कोई अंत नहीं':x;return m[1]+' छूट · '+tg+' · '+w(m[3])+' → '+w(m[4])+' · '+st}
return s}
const ahT=s=>AHI[s]!==undefined?AHI[s]:ahP(s);
function adminHi(root){if(S.lang!='hi'||!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];let n;while(n=w.nextNode())L.push(n);
L.forEach(n=>{const p=n.parentElement;if(!p||/^(TEXTAREA|SCRIPT|STYLE)$/.test(p.tagName))return;const raw=n.nodeValue,t=raw.trim(),k=t.replace(/\s+/g,' ');if(!k)return;
if(p.tagName=='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',t);const h=ahT(k);if(h!==k)n.nodeValue=raw.replace(t,h)});
root.querySelectorAll('[placeholder]').forEach(e=>e.setAttribute('placeholder',ahT(e.getAttribute('placeholder'))))}
const toastHi=m=>{if(S.lang!='hi')return m;let x;if(AHT[m]!==undefined)return AHT[m];if(x=String(m).match(/^Video too long: max (\d+) sec$/))return 'वीडियो बहुत लंबा है: अधिकतम '+x[1]+' सेकंड';if(x=String(m).match(/^Video upload failed: (.*)$/))return 'वीडियो अपलोड नहीं हुआ: '+x[1];return m};
{const _cf=window.confirm.bind(window);window.confirm=m=>_cf(S.lang=='hi'&&ACF[m]?ACF[m]:m)}
const THEMES=[['ptows','PTOWS Gold','पीटॉव्स गोल्ड'],['skeuo','Skeuomorphic Copper','स्क्यूमॉर्फिक कॉपर'],['metal','Metallic UI','मेटैलिक UI'],['cream','Rosier Cream','रोज़ियर क्रीम'],['ivory','Golden Ivory','गोल्डन आइवरी'],['prestige-l','Chocolate Prestige · Light','चॉकलेट प्रेस्टीज · लाइट'],['prestige-d','Chocolate Prestige · Dark','चॉकलेट प्रेस्टीज · डार्क'],['divine','Divine Glow','डिवाइन ग्लो']];
const THC={ptows:['#04150B','#E8B94A'],skeuo:['#C8703C','#F1CB63'],metal:['#E3E6EA','#C8703C'],cream:['#F6F3E8','#3F1F0E'],ivory:['#F8F5EC','#D9A92E'],'prestige-l':['#F5EBDD','#B87345'],'prestige-d':['#24150F','#D6B77A'],divine:['#F8F5ED','#C6A15B']};
(function(){try{const o=document.getElementById('thp');if(o)o.remove();const s=document.createElement('style');s.id='thp';s.textContent=`/* ================= CHOCOLATE PRESTIGE (2 themes): prestige-l = Light Luxury | prestige-d = Dark Luxury =================
   Central tokens: --cp-* (palette) are shared; each mode maps them to the app's --bg/--card/--ink/... variables. */
:root[data-theme^=prestige]{
--cp-espresso:#24150F;--cp-choc:#493024;--cp-cocoa:#2B211C;--cp-mocha:#875437;
--cp-copper:#B87345;--cp-champ:#D6B77A;--cp-gold:#B08D57;
--cp-ivory:#F5EBDD;--cp-cream:#FFF9F0;--cp-white:#FFFFFF;--cp-beige:#E8D8C5;
--cp-ink:#352116;--cp-ink2:#78665A;--cp-mutedtxt:#B9A99A;
--cp-ok:#397B52;--cp-warn:#D59B38;--cp-err:#B8463D;--cp-info:#577E9A;
--cp-copper-grad:linear-gradient(180deg,#BE7A4B 0%,#B87345 45%,#9A5E36 100%);
--cp-gold-grad:linear-gradient(135deg,#E6CD98 0%,#D6B77A 50%,#B08D57 100%)}
/* ---- Light Luxury tokens ---- */
:root[data-theme=prestige-l]{color-scheme:light;--bg:#F5EBDD;--card:#FFFFFF;--ink:#352116;--mut:#78665A;--g:#875437;--w:#875437;--o:#B08D57;--line:#E8D8C5;--bad:#B8463D;
--cp-surface2:#FFF9F0;--cp-border:#E8D8C5;--cp-accent:#875437;--cp-head:#352116;--cp-shadow:0 1px 3px rgba(53,33,22,.06),0 8px 22px rgba(53,33,22,.08)}
/* ---- Dark Luxury tokens ---- */
:root[data-theme=prestige-d]{color-scheme:dark;--bg:#24150F;--card:#2B211C;--ink:#F5EBDD;--mut:#B9A99A;--g:#D6B77A;--w:#D6B77A;--o:#D6B77A;--line:rgba(214,183,122,.22);--bad:#E58A80;
--cp-surface2:#352A24;--cp-border:rgba(214,183,122,.20);--cp-accent:#D6B77A;--cp-head:#F5EBDD;--cp-shadow:0 10px 26px rgba(0,0,0,.40)}
/* ---- shared structure ---- */
:root[data-theme^=prestige] body{background:var(--bg);color:var(--ink);min-height:100vh}
:root[data-theme^=prestige] header{background:var(--cp-surface2);margin:0 -14px 6px;padding:12px 14px;border-bottom:1px solid var(--cp-border)}
:root[data-theme^=prestige] h1,:root[data-theme^=prestige] h2{font-family:Fraunces,Mukta,serif;font-weight:600;color:var(--cp-head);letter-spacing:.01em}
:root[data-theme^=prestige] h1{font-size:25px}
:root[data-theme^=prestige] .brand{font-family:Fraunces,Mukta,serif;color:var(--cp-accent)}
:root[data-theme=prestige-l] .brand{color:#493024}
:root[data-theme^=prestige] .brand small,:root[data-theme^=prestige] .mut{color:var(--mut)}
:root[data-theme^=prestige] .price{color:var(--cp-accent)}
:root[data-theme^=prestige] a,:root[data-theme^=prestige] .eye{color:var(--cp-accent)}
:root[data-theme^=prestige] label,:root[data-theme^=prestige] th,:root[data-theme^=prestige] td,:root[data-theme^=prestige] summary{color:var(--ink)}
/* buttons: primary = copper gradient, alt = outline copper */
:root[data-theme^=prestige] .btn{background:var(--cp-copper-grad);color:#fff;border:1px solid #9A5E36;border-radius:14px;padding:13px 18px;min-height:46px;font-weight:800;text-shadow:0 1px 1px rgba(60,30,10,.35);box-shadow:0 4px 12px rgba(135,84,55,.30),inset 0 1px 0 rgba(255,255,255,.22);transition:filter .15s,transform .1s}
:root[data-theme^=prestige] .btn:active{transform:translateY(1px);filter:brightness(.92)}
:root[data-theme^=prestige] .btn.sm{padding:6px 14px;min-height:36px;border-radius:12px}
:root[data-theme^=prestige] .btn.alt{background:transparent;color:var(--ink);border:1.5px solid #B87345;box-shadow:none;text-shadow:none}
:root[data-theme^=prestige] .btn:disabled{opacity:.45;filter:grayscale(.3)}
/* cards / tiles */
:root[data-theme^=prestige] .card,:root[data-theme^=prestige] .tile{background:var(--card);color:var(--ink);border:1px solid var(--cp-border);border-radius:20px;box-shadow:var(--cp-shadow)}
:root[data-theme^=prestige] .tile{font-weight:600}
/* hero banners: chocolate + champagne gold */
:root[data-theme^=prestige] .hero{border-radius:24px;min-height:170px;border:0;box-shadow:var(--cp-shadow)}
:root[data-theme^=prestige] .hero.w{background:linear-gradient(135deg,#5A3A2B 0%,#493024 45%,#2B211C 100%);color:#F5EBDD}
:root[data-theme^=prestige] .hero.w span{color:#E8D8C5;opacity:1}
:root[data-theme^=prestige] .hero.o{background:var(--cp-gold-grad);color:#24150F}
:root[data-theme^=prestige] .hero.o span{color:#3A2418;opacity:1}
/* bottom nav: dark chocolate, ivory icons, champagne active + copper indicator */
:root[data-theme^=prestige] nav div{background:linear-gradient(180deg,#53382A,#493024);border:1px solid rgba(214,183,122,.28);box-shadow:0 10px 26px rgba(36,21,15,.50)}
:root[data-theme^=prestige] nav a{color:#F5EBDD;transition:background .25s,color .25s,box-shadow .25s}
:root[data-theme^=prestige] nav a.on{color:#D6B77A;background:linear-gradient(180deg,rgba(184,115,69,.38),rgba(184,115,69,.12));box-shadow:inset 0 -3px 0 #B87345}
/* chips, lang, inputs */
:root[data-theme^=prestige] .chip{background:var(--cp-surface2);border:1px solid var(--cp-border);border-radius:999px;color:var(--ink)}
:root[data-theme=prestige-l] .chip[style*="var(--g)"]{background:var(--cp-copper-grad)!important;color:#fff!important;border-color:#9A5E36;font-weight:700}
:root[data-theme=prestige-d] .chip[style*="var(--g)"]{background:#D6B77A!important;color:#24150F!important;border-color:#D6B77A;font-weight:700}
:root[data-theme^=prestige] .lang{background:var(--cp-surface2);border:1px solid var(--cp-border);color:var(--cp-accent);font-weight:800}
:root[data-theme=prestige-l] .lang{color:#493024}
:root[data-theme^=prestige] input,:root[data-theme^=prestige] select,:root[data-theme^=prestige] textarea{background:var(--card);border:1px solid var(--cp-border);border-radius:14px;color:var(--ink)}
:root[data-theme^=prestige] input:focus,:root[data-theme^=prestige] select:focus,:root[data-theme^=prestige] textarea:focus{outline:none;border-color:#B87345;box-shadow:0 0 0 3px rgba(184,115,69,.22)}
:root[data-theme^=prestige] input::placeholder,:root[data-theme^=prestige] textarea::placeholder{color:var(--mut);opacity:.85}
:root[data-theme^=prestige] .step i{background:var(--cp-border)}
:root[data-theme^=prestige] .step i.on{background:#B87345}
:root[data-theme^=prestige] .dots i{background:var(--cp-border)}:root[data-theme^=prestige] .dots i.on{background:#B87345}
/* notes, status, tags, toast */
:root[data-theme^=prestige] .note{background:var(--cp-surface2);color:var(--ink);border:1px solid var(--cp-border);border-radius:14px}
:root[data-theme=prestige-l] .warn{background:#F8E3E0;color:#8F2E27;border-color:#EBC3BE}
:root[data-theme=prestige-d] .warn{background:rgba(184,70,61,.22);color:#F4C2BC;border-color:rgba(229,138,128,.35)}
:root[data-theme^=prestige] .tag{background:rgba(176,141,87,.18);color:var(--cp-accent);border:1px solid rgba(176,141,87,.35)}
:root[data-theme^=prestige] #toast{background:#24150F;color:#F5EBDD;border:1px solid rgba(214,183,122,.45);box-shadow:0 8px 22px rgba(0,0,0,.4)}
:root[data-theme=prestige-d] #toast{background:#493024}
/* Veda Sahayak + chat */
:root[data-theme^=prestige] #shFab,:root[data-theme^=prestige] #shMic{background:var(--cp-copper-grad);color:#fff;border:1px solid rgba(214,183,122,.7);box-shadow:0 8px 20px rgba(135,84,55,.45)}
:root[data-theme^=prestige] .shm.u,:root[data-theme^=prestige] .gck:has(input:checked){background:var(--cp-copper-grad);color:#fff}
:root[data-theme^=prestige] .shBox,:root[data-theme^=prestige] .gbox,:root[data-theme^=prestige] .bcb{background:var(--card);color:var(--ink);border-color:var(--cp-border)}
@media(prefers-reduced-motion:reduce){:root[data-theme^=prestige] *{transition:none!important}}`;document.head.appendChild(s)}catch(e){}})();

/* ===== Divine Glow: SVG gold icon system + CSS (injected from JS so it never depends on a cached style.css) ===== */
const DGI=(()=>{const s=p=>'<svg class="dgi" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="url(#dgG)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';return{
home:s('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>'),
dis:s('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M8 11.5h2l1.2-2 1.6 3.5 1.2-1.5h2"/>'),
shop:s('<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14z"/><path d="M5 19 14 10"/>'),
cart:s('<path d="M3 4h2.5l2 11h10.5l2-8H7"/><circle cx="9.5" cy="19" r="1.3"/><circle cx="16.5" cy="19" r="1.3"/>'),
acct:s('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>'),
palette:s('<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.3-1-1.5-1-2.6 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r=".9"/><circle cx="10" cy="7.5" r=".9"/><circle cx="14.5" cy="7.5" r=".9"/>'),
admin:s('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
out:s('<path d="M14 4h5v16h-5"/><path d="M4 12h10"/><path d="m10.5 8.5 3.5 3.5-3.5 3.5"/>')}})();
(function(){try{const o=document.getElementById('thd');if(o)o.remove();const s=document.createElement('style');s.id='thd';s.textContent=`/* ===== DIVINE GLOW - BACKLIT IVORY & GOLD (theme id: divine) =====
   Tokens (--dg-*) are centralised here; reusable classes: divine-glow-icon / -button / -card / -navigation / -surface */
:root[data-theme=divine]{color-scheme:light;
--dg-ivory:#F8F5ED;--dg-pearl:#FFFDF8;--dg-cream:#F0EBDD;
--dg-royal:#C6A15B;--dg-antique:#A77B36;--dg-champ:#E5C98B;--dg-light:#F3DFAE;
--dg-ink:#332A20;--dg-ink2:#756B5D;--dg-goldtxt:#98713B;--dg-goldtxt-d:#8A6430;
--dg-shadow:rgba(112,79,32,.18);--dg-glow:rgba(218,177,94,.30);--dg-ambient:rgba(255,225,157,.45);
--dg-ring:linear-gradient(180deg,#F6DE8B 0%,#C6A15B 28%,#9A6A14 52%,#C6A15B 78%,#F3DFAE 100%);
--dg-ring-soft:linear-gradient(180deg,#F3DFAE 0%,#D2B26C 45%,#B58A3E 100%);
--dg-btn-fill:linear-gradient(180deg,#FBEFC8 0%,#F3DFAE 55%,#E9CF93 100%);
--dg-pearl-fill:linear-gradient(180deg,#FFFFFF 0%,#FFF9E8 100%);
--dg-card-shadow:inset 0 1px 0 #fff,inset 0 -3px 8px rgba(198,161,91,.10),0 1px 2px rgba(112,79,32,.10),0 12px 26px rgba(112,79,32,.14),0 0 30px rgba(255,225,157,.42);
--dg-btn-shadow:inset 0 3px 6px rgba(167,123,54,.28),inset 0 -1px 2px rgba(255,255,255,.7),0 6px 12px rgba(112,79,32,.22),0 0 22px rgba(243,223,174,.65);
--bg:#F8F5ED;--card:#FFFDF8;--ink:#332A20;--mut:#756B5D;--g:#98713B;--w:#98713B;--o:#C6A15B;--line:rgba(198,161,91,.40);--bad:#A8402F}
/* ivory marble background with recessed-downlight pools (fixed layer = smooth scrolling) */
:root[data-theme=divine] body{background:#F8F5ED;color:var(--ink);min-height:100vh}
:root[data-theme=divine] body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
background:radial-gradient(26% 12% at 22% 0%,rgba(255,225,157,.65),rgba(255,225,157,0) 100%),radial-gradient(26% 12% at 50% 0%,rgba(255,225,157,.75),rgba(255,225,157,0) 100%),radial-gradient(26% 12% at 78% 0%,rgba(255,225,157,.65),rgba(255,225,157,0) 100%),radial-gradient(55% 30% at 8% 45%,rgba(255,255,255,.75),rgba(255,255,255,0) 100%),radial-gradient(50% 32% at 95% 78%,rgba(243,223,174,.40),rgba(243,223,174,0) 100%),linear-gradient(118deg,transparent 38%,rgba(198,161,91,.07) 38.6%,transparent 40%),linear-gradient(104deg,transparent 66%,rgba(167,123,54,.05) 66.5%,transparent 68%),linear-gradient(180deg,#FFFDF8 0%,#F8F5ED 45%,#F0EBDD 100%)}
:root[data-theme=divine] header{background:linear-gradient(180deg,#FFFDF8,#FAF6EA);margin:0 -14px 6px;padding:12px 14px;border-bottom:1px solid rgba(198,161,91,.45);box-shadow:0 8px 22px rgba(112,79,32,.10),0 0 26px rgba(255,225,157,.35)}
/* typography: gold, embossed */
:root[data-theme=divine] h1,:root[data-theme=divine] h2{font-family:Fraunces,Mukta,serif;font-weight:700;color:#98713B;text-shadow:0 1px 0 #fff,0 -1px 0 rgba(112,79,32,.18),0 3px 8px rgba(243,223,174,.9)}
:root[data-theme=divine] h2{color:#8A6430;font-size:17px}
:root[data-theme=divine] h1{font-size:26px}
:root[data-theme=divine] .brand{font-family:Fraunces,Mukta,serif;color:#98713B;text-shadow:0 1px 0 #fff,0 -1px 0 rgba(112,79,32,.15),0 3px 8px rgba(243,223,174,.9)}
:root[data-theme=divine] .brand small{color:var(--mut);text-shadow:none}
:root[data-theme=divine] .mut{color:var(--mut)}
:root[data-theme=divine] .price{color:#8A6430;text-shadow:0 1px 0 #fff}
:root[data-theme=divine] a,:root[data-theme=divine] .eye{color:#8A6430}
:root[data-theme=divine] label,:root[data-theme=divine] th,:root[data-theme=divine] td,:root[data-theme=divine] summary{color:var(--ink)}
/* ---- buttons: gold bezel ring + cream/champagne face, backlit ---- */
:root[data-theme=divine] .btn,:root[data-theme=divine] .divine-glow-button{background:var(--dg-btn-fill) padding-box,var(--dg-ring) border-box;border:3px solid transparent;border-radius:999px;color:#332A20;padding:11px 18px;min-height:46px;font-weight:800;text-shadow:0 1px 0 rgba(255,255,255,.75);box-shadow:var(--dg-btn-shadow);transition:transform .12s,box-shadow .15s}
:root[data-theme=divine] .btn:active,:root[data-theme=divine] .divine-glow-button:active{transform:translateY(2px);box-shadow:inset 0 5px 10px rgba(167,123,54,.38),0 2px 4px rgba(112,79,32,.20),0 0 10px rgba(243,223,174,.5)}
:root[data-theme=divine] .btn.sm{padding:5px 12px;min-height:36px;border-width:2px}
:root[data-theme=divine] .btn.alt{background:var(--dg-pearl-fill) padding-box,var(--dg-ring-soft) border-box;border:2px solid transparent;color:#332A20;box-shadow:inset 0 2px 4px rgba(167,123,54,.14),inset 0 1px 0 #fff,0 5px 10px rgba(112,79,32,.16),0 0 18px rgba(243,223,174,.5)}
:root[data-theme=divine] .btn:disabled{opacity:.5;filter:grayscale(.55);box-shadow:none}
/* ---- cards / surfaces: pearl panels, gold hairline, backlit ---- */
:root[data-theme=divine] .card,:root[data-theme=divine] .tile,:root[data-theme=divine] .divine-glow-card,:root[data-theme=divine] .divine-glow-surface{background:linear-gradient(180deg,#FFFFFF 0%,#FFFDF8 100%);color:var(--ink);border:1px solid rgba(198,161,91,.50);border-radius:22px;box-shadow:var(--dg-card-shadow)}
:root[data-theme=divine] .tile{font-weight:700}
:root[data-theme=divine] .tile:active{transform:translateY(1px);box-shadow:inset 0 3px 8px rgba(167,123,54,.18),0 4px 10px rgba(112,79,32,.14),0 0 16px rgba(243,223,174,.5)}
/* ---- banners: ivory alcove with glowing bezel ---- */
:root[data-theme=divine] .hero{border-radius:28px;min-height:170px;color:var(--ink);border:1px solid rgba(198,161,91,.65);box-shadow:inset 0 0 0 4px rgba(255,253,248,.75),inset 0 0 0 5px rgba(198,161,91,.40),inset 0 0 46px rgba(243,223,174,.60),0 14px 30px rgba(112,79,32,.20),0 0 40px rgba(255,225,157,.55)}
:root[data-theme=divine] .hero.w{background:linear-gradient(160deg,#FFFFFF 0%,#FFFDF8 40%,#F3EBD3 100%)}
:root[data-theme=divine] .hero.o{background:linear-gradient(160deg,#F9EBC2 0%,#EBD28F 55%,#DDB966 100%)}
:root[data-theme=divine] .hero b{text-shadow:0 1px 0 rgba(255,255,255,.8)}
:root[data-theme=divine] .hero span{opacity:1;color:#4A3920}
:root[data-theme=divine] .hero.w span{color:#5C4630}
/* ---- bottom navigation ---- */
:root[data-theme=divine] nav div,:root[data-theme=divine] .divine-glow-navigation{background:linear-gradient(180deg,#FFFFFF,#FFFDF8);border:1px solid #E5C98B;border-radius:30px;box-shadow:inset 0 1px 0 #fff,0 14px 28px rgba(112,79,32,.20),0 0 34px rgba(255,225,157,.55)}
:root[data-theme=divine] nav a{color:#5C4630;border-radius:22px;transition:transform .2s,box-shadow .2s,background .2s}
:root[data-theme=divine] nav a.on{color:#332A20;font-weight:800;transform:translateY(-4px);background:radial-gradient(ellipse at 50% 28%,rgba(243,223,174,.85),rgba(243,223,174,.20) 80%);box-shadow:inset 0 0 0 1px rgba(198,161,91,.5),0 8px 16px rgba(112,79,32,.20),0 0 24px rgba(255,225,157,.75)}
/* ---- icons: gold embossed SVG, halo behind, shadow below ---- */
:root[data-theme=divine] nav a i{position:relative;isolation:isolate;width:28px;height:28px;margin:0 auto 2px;display:flex;align-items:center;justify-content:center;font-size:19px;color:#A77B36;text-shadow:0 1px 0 #fff,0 2px 3px rgba(112,79,32,.35)}
:root[data-theme=divine] nav a i::after,:root[data-theme=divine] .lang .dgi{}
:root[data-theme=divine] nav a i::after{content:"";position:absolute;inset:-9px;z-index:-1;border-radius:50%;background:radial-gradient(circle,rgba(255,225,157,.62) 0%,rgba(255,225,157,.22) 45%,rgba(255,225,157,0) 72%)}
:root[data-theme=divine] nav a.on i::after{inset:-12px;background:radial-gradient(circle,rgba(255,225,157,.95) 0%,rgba(243,223,174,.45) 45%,rgba(243,223,174,0) 72%)}
:root[data-theme=divine] .dgi,:root[data-theme=divine] .divine-glow-icon{filter:drop-shadow(0 1px 0 rgba(255,255,255,.95)) drop-shadow(0 2px 2px rgba(112,79,32,.38));display:block}
/* ---- chips, lang, inputs ---- */
:root[data-theme=divine] .chip{background:linear-gradient(180deg,#FFFFFF,#FFFBEF);border:1px solid rgba(198,161,91,.55);border-radius:999px;color:var(--ink);box-shadow:inset 0 1px 0 #fff,0 3px 8px rgba(112,79,32,.12)}
:root[data-theme=divine] .chip[style*="var(--g)"]{background:var(--dg-btn-fill)!important;color:#332A20!important;border:1px solid #C6A15B;font-weight:800;box-shadow:inset 0 2px 5px rgba(167,123,54,.28),0 0 16px rgba(243,223,174,.9)}
:root[data-theme=divine] .lang{background:var(--dg-pearl-fill) padding-box,var(--dg-ring) border-box;border:2px solid transparent;color:#6E5226;font-weight:800;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 5px 10px rgba(112,79,32,.20),0 0 18px rgba(243,223,174,.7)}
:root[data-theme=divine] .lang:active{transform:translateY(1px)}
:root[data-theme=divine] input,:root[data-theme=divine] select,:root[data-theme=divine] textarea{background:linear-gradient(180deg,#F6F1E3,#FFFDF8);border:1px solid rgba(198,161,91,.60);border-radius:16px;color:var(--ink);box-shadow:inset 0 2px 5px rgba(112,79,32,.14),0 1px 0 #fff}
:root[data-theme=divine] input:focus,:root[data-theme=divine] select:focus,:root[data-theme=divine] textarea:focus{outline:none;border-color:#C6A15B;box-shadow:inset 0 2px 5px rgba(112,79,32,.12),0 0 0 3px rgba(229,201,139,.55),0 0 18px rgba(243,223,174,.85)}
:root[data-theme=divine] input::placeholder,:root[data-theme=divine] textarea::placeholder{color:#9A8F7E}
:root[data-theme=divine] .step i{background:#E8DFC6;box-shadow:inset 0 1px 3px rgba(112,79,32,.25)}
:root[data-theme=divine] .step i.on{background:linear-gradient(180deg,#F3DFAE,#C6A15B);box-shadow:0 0 10px rgba(243,223,174,.9)}
:root[data-theme=divine] .dots i{background:#E8DFC6}:root[data-theme=divine] .dots i.on{background:#C6A15B;box-shadow:0 0 8px rgba(243,223,174,.9)}
:root[data-theme=divine] .note{background:linear-gradient(180deg,#F6F1E3,#FBF7EA);color:var(--ink);border:1px solid rgba(198,161,91,.45);border-radius:16px;box-shadow:inset 0 2px 6px rgba(112,79,32,.10)}
:root[data-theme=divine] .warn{background:#F9E6DF;color:#7A2E1E;border-color:#EBC1B4}
:root[data-theme=divine] .tag{background:linear-gradient(180deg,#F9EBC2,#EBD28F);color:#332A20;border:1px solid rgba(198,161,91,.6)}
:root[data-theme=divine] #toast{background:var(--dg-pearl-fill) padding-box,var(--dg-ring) border-box;border:2px solid transparent;color:#332A20;font-weight:700;box-shadow:0 10px 22px rgba(112,79,32,.25),0 0 26px rgba(243,223,174,.8)}
/* ---- Veda Sahayak + chat ---- */
:root[data-theme=divine] #shFab,:root[data-theme=divine] #shMic{background:var(--dg-btn-fill) padding-box,var(--dg-ring) border-box;border:3px solid transparent;color:#332A20;font-weight:800;box-shadow:var(--dg-btn-shadow)}
:root[data-theme=divine] .shm.u,:root[data-theme=divine] .gck:has(input:checked){background:var(--dg-btn-fill);color:#332A20;box-shadow:0 0 14px rgba(243,223,174,.8)}
:root[data-theme=divine] .shBox,:root[data-theme=divine] .gbox,:root[data-theme=divine] .bcb{background:linear-gradient(180deg,#FFFFFF,#FFFDF8);color:var(--ink);border-color:rgba(198,161,91,.5)}
@media(prefers-reduced-motion:reduce){:root[data-theme=divine] *{transition:none!important}}`;document.head.appendChild(s)}catch(e){}})();
(function(){const fix=n=>{try{if(S.theme!='divine')return;n.querySelectorAll('a').forEach(a=>{const c=a.getAttribute('onclick')||'',i=a.querySelector('i');if(!i||i.querySelector('svg'))return;let k=null;if(/signOut/.test(c))k='out';else{const m=c.match(/go\('(\w+)'/);if(m&&['home','dis','shop','cart','acct','admin'].indexOf(m[1])>-1)k=m[1]}if(k&&DGI[k])i.innerHTML=DGI[k]})}catch(e){}};const run=()=>{if(!document.getElementById('dgDefs')){const d=document.createElement('div');d.id='dgDefs';d.setAttribute('aria-hidden','true');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';d.innerHTML='<svg width="0" height="0"><defs><linearGradient id="dgG" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="22"><stop offset="0" stop-color="#E2C47E"/><stop offset=".45" stop-color="#C09641"/><stop offset="1" stop-color="#946526"/></linearGradient></defs></svg>';document.body.appendChild(d)}const n=document.getElementById('nav');if(n){new MutationObserver(()=>fix(n)).observe(n,{childList:true});fix(n)}};if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',run);else run()})();
(function(){try{const o=document.getElementById('thx');if(o)o.remove()}catch(x){}})();
function applyTheme(){if(!THEMES.some(t=>t[0]==S.theme))S.theme='ptows';document.documentElement.setAttribute('data-theme',S.theme)}
function setTheme(){const o=document.getElementById('thPick');if(o){o.remove();return}const d=document.createElement('div');d.id='thPick';d.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';d.onclick=e=>{if(e.target===d)d.remove()};const hi=S.lang=='hi';d.innerHTML='<div style="background:#fff;color:#222;width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:16px 14px calc(18px + env(safe-area-inset-bottom));max-height:80vh;overflow:auto"><b style="font-size:17px">🎨 '+(hi?'थीम चुनें':'Choose theme')+'</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">'+THEMES.map(t=>{const c=THC[t[0]]||['#eee','#999'];return '<button onclick="pickTheme(\''+t[0]+'\')" style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;border:2px solid '+(t[0]==S.theme?'#222':'#ddd')+';background:#fff;color:#222;font:inherit;font-weight:600;text-align:left"><span style="width:34px;height:34px;border-radius:50%;flex:none;background:linear-gradient(135deg,'+c[0]+' 50%,'+c[1]+' 50%);border:1px solid #0002"></span><span style="font-size:13px">'+(hi?t[2]:t[1])+'</span></button>'}).join('')+'</div></div>';document.body.appendChild(d)}
function pickTheme(id){S.theme=id;save();draw();const o=document.getElementById('thPick');if(o)o.remove()}
const head=()=>`<header><div class="brand">Veda Panchtatva<small>Wellness & Organic Solutions</small></div><div class="hdr-r"><button class="lang" aria-label="Theme" title="Theme" onclick="setTheme()">${S.theme=='divine'?DGI.palette:'🎨'}</button><button class="lang" onclick="S.lang=S.lang=='hi'?'en':'hi';save();draw()">${S.lang=='hi'?'EN':'हिं'}</button></div>${offBar()}</header>`;
