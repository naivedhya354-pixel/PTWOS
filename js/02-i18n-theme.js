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
const THEMES=[['ptows','PTOWS Gold','पीटॉव्स गोल्ड'],['skeuo','Skeuomorphic Copper','स्क्यूमॉर्फिक कॉपर'],['metal','Metallic UI','मेटैलिक UI'],['cream','Rosier Cream','रोज़ियर क्रीम'],['ivory','Golden Ivory','गोल्डन आइवरी'],['prestige-l','Chocolate Prestige · Light','चॉकलेट प्रेस्टीज · लाइट'],['prestige-d','Chocolate Prestige · Dark','चॉकलेट प्रेस्टीज · डार्क']];
const THC={ptows:['#04150B','#E8B94A'],skeuo:['#C8703C','#F1CB63'],metal:['#E3E6EA','#C8703C'],cream:['#F6F3E8','#3F1F0E'],ivory:['#F8F5EC','#D9A92E'],'prestige-l':['#F5EBDD','#B87345'],'prestige-d':['#24150F','#D6B77A']};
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
(function(){try{const o=document.getElementById('thx');if(o)o.remove()}catch(x){}})();
function applyTheme(){if(!THEMES.some(t=>t[0]==S.theme))S.theme='ptows';document.documentElement.setAttribute('data-theme',S.theme)}
function setTheme(){const o=document.getElementById('thPick');if(o){o.remove();return}const d=document.createElement('div');d.id='thPick';d.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';d.onclick=e=>{if(e.target===d)d.remove()};const hi=S.lang=='hi';d.innerHTML='<div style="background:#fff;color:#222;width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:16px 14px calc(18px + env(safe-area-inset-bottom));max-height:80vh;overflow:auto"><b style="font-size:17px">🎨 '+(hi?'थीम चुनें':'Choose theme')+'</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">'+THEMES.map(t=>{const c=THC[t[0]]||['#eee','#999'];return '<button onclick="pickTheme(\''+t[0]+'\')" style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;border:2px solid '+(t[0]==S.theme?'#222':'#ddd')+';background:#fff;color:#222;font:inherit;font-weight:600;text-align:left"><span style="width:34px;height:34px;border-radius:50%;flex:none;background:linear-gradient(135deg,'+c[0]+' 50%,'+c[1]+' 50%);border:1px solid #0002"></span><span style="font-size:13px">'+(hi?t[2]:t[1])+'</span></button>'}).join('')+'</div></div>';document.body.appendChild(d)}
function pickTheme(id){S.theme=id;save();draw();const o=document.getElementById('thPick');if(o)o.remove()}
const head=()=>`<header><div class="brand">Veda Panchtatva<small>Wellness & Organic Solutions</small></div><div class="hdr-r"><button class="lang" aria-label="Theme" title="Theme" onclick="setTheme()">🎨</button><button class="lang" onclick="S.lang=S.lang=='hi'?'en':'hi';save();draw()">${S.lang=='hi'?'EN':'हिं'}</button></div>${offBar()}</header>`;
