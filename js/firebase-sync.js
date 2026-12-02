// =========================================================
// UNIVERSAL ELECTRIC STORE - COMPLETE FIREBASE SYNC & UI
// Includes: Auto-Sync, Backup Data, Animated WebM Hero Logo,
// 2-Line Title, Full Urdu/English Toggle (Noori Nastaleeq / EB Garamond),
// SVG Icons, Sohaib Correct Number (0326-6492323), Certified Electricians,
// Admin Privacy for Occasions & Blinking WhatsApp Dev Credit (Syed Nain Alvi)
// =========================================================

const BASE = "https://www.gstatic" + ".com/firebasejs/11.0.1/";

const firebaseConfig = {
  apiKey: "AIzaSyAUSEFUinzUmyDSiIixqQelAJBoauT_sJI",
  authDomain: "universal-electric-store.firebaseapp.com",
  projectId: "universal-electric-store",
  storageBucket: "universal-electric-store.firebasestorage.app",
  messagingSenderId: "512396960977",
  appId: "1:512396960977:web:0be203de0a0d63c33691f0"
};

const INITIAL_BACKUP = {
  "ues_categories_v1": "[{\"id\":\"fans\",\"name\":\"پنکھے\",\"icon\":\"🌀\"},{\"id\":\"lights\",\"name\":\"لائٹس\",\"icon\":\"💡\"},{\"id\":\"wiring\",\"name\":\"وائرنگ\",\"icon\":\"🔌\"},{\"id\":\"appliances\",\"name\":\"ہوم اپلائنسز\",\"icon\":\"🏠\"},{\"id\":\"switches\",\"name\":\"سوئچز اور پلگ\",\"icon\":\"🔘\"},{\"id\":\"cooling\",\"name\":\"کولنگ\",\"icon\":\"❄️\"}]",
  "ues_edits_v1": "{\"heroBadge#0\":\"السلامُ علیکم ورحمۃاللہ وبرکاتہ!\",\"fbP#0\":\"اپنا نام، سوال یا رائے لکھیں — آپ کا پیغام خودکار طریقے سے تیار ہو کر براہِ راست <strong>مینیجر محمد صہیب جندران</strong> کے واٹس ایپ نمبر پر چلا جائے گا۔\"}",
  "ues_settings_v1": "{\"storeName\":\"یونیورسل الیکٹرک سٹور\",\"heroTitle\":\"یونیورسل الیکٹرک سٹور میں خوش آمدید\",\"heroHighlight\":\"ہمارے ہاں تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے۔\",\"heroSub\":\"پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔\",\"commission\":\"یہاں کسی بھی الیکٹریشن یا کاریگر کو کمیشن نہیں دی جاتی، تاکہ صارفین کو خالص اور سستا معیاری سامان براہِ راست مل سکے۔\",\"chinaNote\":\"چائینہ سامان کی کوئی گارنٹی نہیں ہے (چائینہ آئٹمز پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔\",\"wholesale\":\"تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔\",\"address\":\"چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ\",\"ceoName\":\"چیف ایگزیکیوٹو: محمد ارشد جندران\",\"ceoNumber\":\"0300-6492387\",\"ceoWa\":\"923006492387\",\"mgrName\":\"مینیجر: محمد صہیب جندران\",\"mgrNumber\":\"0326-6492323\",\"mgrWa\":\"923266492323\",\"jazzTitle\":\"Universal Electric Store\",\"jazzNumber\":\"0326-6492323\",\"hoursOpen\":\"صبح 9:00\",\"hoursClose\":\"رات 10:00\",\"closed\":false,\"closedNotice\":\"\",\"colors\":{\"navy\":\"#0a1733\",\"blue\":\"#2563eb\",\"amber\":\"#f7b32b\",\"bg\":\"#f4f7fc\"},\"paletteVersion\":2,\"passwords\":{\"owner\":\"Owner@2026\",\"ceo\":\"CEO@2026\",\"manager\":\"Manager@2026\"},\"hiddenSections\":[],\"heroBg\":\"\",\"heroBgOpacity\":35,\"fontFamily\":\"'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', serif\",\"baseFontSize\":16,\"fontWeight\":\"400\",\"lineHeight\":1.85,\"fontURL\":\"\",\"fontFile\":\"\",\"fontFileName\":\"\"}",
  "ues_electricians_v1": "[{\"name\":\"محمد بلال الیکٹریشن\",\"exp\":\"12 سال تجربہ\",\"skills\":\"مکمل ہاؤس وائرنگ، ڈی بی باکس اور انورٹر فٹنگ\",\"phone\":\"0300-1234567\",\"wa\":\"923001234567\",\"img\":\"\"},{\"name\":\"عمران علی الیکٹریشن\",\"exp\":\"9 سال تجربہ\",\"skills\":\"سولر سسٹم، یو پی ایس وائرنگ اور پنکھوں کی تنصیب\",\"phone\":\"0301-2345678\",\"wa\":\"923012345678\",\"img\":\"\"},{\"name\":\"کاشف محمود\",\"exp\":\"10 سال تجربہ\",\"skills\":\"کمرشل لائٹنگ، ایل ای ڈی فٹنگ اور فالٹ ٹریسنگ\",\"phone\":\"0302-3456789\",\"wa\":\"923023456789\",\"img\":\"\"},{\"name\":\"عدنان احمد\",\"exp\":\"7 سال تجربہ\",\"skills\":\"ہوم اپلائنسز ریپئرنگ، گیزر اور موٹر فٹنگ\",\"phone\":\"0303-4567890\",\"wa\":\"923034567890\",\"img\":\"\"},{\"name\":\"رضوان حیدر\",\"exp\":\"8 سال تجربہ\",\"skills\":\"انڈر گراؤنڈ وائرنگ، بریکر پینل اور سرکٹ سیفٹی\",\"phone\":\"0304-5678901\",\"wa\":\"923045678901\",\"img\":\"\"}]"
};

const UES_KEYS = [
  "ues_categories_v1", "ues_dealers_v1", "ues_design_v1", "ues_edits_v1",
  "ues_products_v1", "ues_settings_v1", "ues_texts_v1", "ues_orders_v1",
  "ues_custom_imgs_v1", "ues_occasions_v1", "ues_electricians_v1"
];

let isSyncingFromCloud = false;
let currentLang = "ur";

function loadFonts() {
  if (!document.getElementById("uesGoogleFonts")) {
    const link = document.createElement("link");
    link.id = "uesGoogleFonts";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500;600;700&family=Noto+Nastaliq+Urdu:wght@400;600;700&display=swap";
    document.head.appendChild(link);
  }
}

function enableMobileZoom() {
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "viewport";
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", "width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes");
}

function isAdminLoggedIn() {
  return document.body.classList.contains("edit-mode") ||
         document.body.classList.contains("design-mode") ||
         document.body.classList.contains("admin-mode") ||
         !!localStorage.getItem("ues_admin_role") ||
         !!sessionStorage.getItem("ues_admin_role");
}

function setupHeroSection() {
  const heroArt = document.querySelector("#home .hero-art") || document.querySelector("#home > div:nth-of-type(2) > div:last-child");
  if (heroArt && !heroArt.dataset.uesVideoDone) {
    heroArt.dataset.uesVideoDone = "true";
    heroArt.innerHTML = `
      <button id="uesLangToggleBtn" type="button">🌐 English</button>
      <video src="assets/hero-logo.webm" autoplay loop muted playsinline class="ues-hero-video-logo" style="width:280px;height:280px;object-fit:contain;border-radius:20px;"></video>
    `;
    const btn = document.getElementById("uesLangToggleBtn");
    if (btn) {
      btn.onclick = () => {
        currentLang = currentLang === "ur" ? "en" : "ur";
        btn.innerHTML = currentLang === "ur" ? "🌐 English" : "🌐 اردو";
        applyLanguage(currentLang);
      };
    }
  }

  const heroTitle = document.getElementById("heroTitle");
  if (heroTitle && !heroTitle.dataset.uesSplitDone) {
    heroTitle.dataset.uesSplitDone = "true";
    if (currentLang === "ur") {
      heroTitle.innerHTML = `<span class="ues-title-line1">یونیورسل الیکٹرک سٹور</span><span class="ues-title-line2">میں خوش آمدید</span>`;
    }
  }

  const badge = document.querySelector("#home .hero-badge");
  if (badge && !badge.querySelector(".ues-pk-flag")) {
    const flagSvg = `<svg class="ues-pk-flag" width="22" height="15" viewBox="0 0 30 20" style="vertical-align:middle;margin-left:6px;border-radius:2px;"><rect width="8" height="20" fill="#ffffff"/><rect x="8" width="22" height="20" fill="#01411C"/><circle cx="19" cy="10" r="5" fill="#ffffff"/><circle cx="20.5" cy="8.8" r="4.2" fill="#01411C"/><polygon points="22,7 22.6,8.8 24.5,8.8 23,9.9 23.5,11.7 22,10.6 20.5,11.7 21,9.9 19.5,8.8 21.4,8.8" fill="#ffffff"/></svg>`;
    badge.insertAdjacentHTML("afterbegin", flagSvg);
  }
}

const EN_DICT = {
  "یونیورسل الیکٹرک سٹور": "Universal Electric Store",
  "قائم شدہ": "Established",
  "السلامُ علیکم ورحمۃاللہ وبرکاتہ!": "Assalam-o-Alaikum Wa Rahmatullahi Wa Barakatuh!",
  "میں خوش آمدید": "Welcome to Our Store",
  "ہمارے ہاں تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے۔": "All electrical goods are available at both wholesale and retail rates.",
  "پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔": "Fans, lights, wiring, home appliances, and all electrical items — at fair prices and pure quality.",
  "خریداری کریں": "Shop Now",
  "خصوصی آفرز دیکھیں": "View Special Offers",
  "ہول سیل + پرچون": "Wholesale + Retail",
  "کمیشن پالیسی": "Zero Commission Policy",
  "مناسب ریٹس": "Best Market Rates",
  "ہماری ڈیلر شپ": "Our Dealership",
  "ہماری خاص پہچان": "Our Special Identity",
  "ہماری کیٹیگریز": "Our Categories",
  "نمایاں مصنوعات": "Featured Products",
  "خصوصی ڈسکاؤنٹ اور آفرز": "Special Discounts & Offers",
  "خاص مواقع کی مشترکہ تصاویر": "Special Occasions Gallery",
  "ہمارے مستند کاریگر (الیکٹریشنز)": "Our Certified Electricians",
  "سوالات و فیڈ بیک": "Questions & Feedback",
  "ہمارے بارے میں": "About Us",
  "فوری رابطہ": "Quick Contact",
  "واٹس ایپ پر آرڈر کریں": "Order on WhatsApp",
  "فون پر رابطہ کریں": "Contact by Phone",
  "کال کریں": "Call Now",
  "واٹس ایپ": "WhatsApp",
  "کارٹ میں ڈالیں": "Add to Cart",
  "لاگ ان": "Login",
  "پنکھے": "Fans",
  "لائٹس": "Lights",
  "وائرنگ": "Wiring",
  "ہوم اپلائنسز": "Home Appliances",
  "سوئچز اور پلگ": "Switches & Plugs",
  "کولنگ": "Cooling",
  "چیف ایگزیکیوٹو: محمد ارشد جندران": "Chief Executive: Muhammad Arshad Jandhran",
  "مینیجر: محمد صہیب جندران": "Manager: Muhammad Sohaib Jandhran",
  "چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ": "Chowk Shuhada near Police Station, Main Bazar Qila Didar Singh",
  "دکان کے اوقات: صبح 9:00 سے رات 10:00": "Shop Hours: 9:00 AM to 10:00 PM",
  "ادائیگی کا ذریعہ:": "Payment Method:"
};

function applyLanguage(lang) {
  document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  document.documentElement.lang = lang;
  document.body.classList.toggle("ues-lang-en", lang === "en");

  const heroTitle = document.getElementById("heroTitle");
  if (heroTitle) {
    heroTitle.innerHTML = lang === "en"
      ? `<span class="ues-title-line1">Universal Electric Store</span><span class="ues-title-line2">Welcome to Our Store</span>`
      : `<span class="ues-title-line1">یونیورسل الیکٹرک سٹور</span><span class="ues-title-line2">میں خوش آمدید</span>`;
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || ["SCRIPT", "STYLE"].includes(parent.tagName) || parent.id === "uesLangToggleBtn" || parent.closest("#heroTitle")) continue;
    if (!node._origUr) node._origUr = node.nodeValue;
    if (lang === "en") {
      let val = node._origUr;
      Object.keys(EN_DICT).sort((a, b) => b.length - a.length).forEach(ur => {
        if (val.includes(ur)) val = val.split(ur).join(EN_DICT[ur]);
      });
      node.nodeValue = val;
    } else if (node._origUr) {
      node.nodeValue = node._origUr;
    }
  }
}

function fixSohaibContactAndCleanup() {
  // 1. Remove duplicate header logos
  document.querySelectorAll("header img, nav img").forEach(img => {
    if (!img.closest("#home") && !img.classList.contains("jazz-logo") && !img.classList.contains("jazz-big")) {
      img.remove();
    }
  });

  // 2. Fix Sohaib number to 0326-6492323 everywhere
  document.querySelectorAll("a[href*='923266292323'], a[href*='03266292323']").forEach(a => {
    a.href = a.href.replace(/923266292323/g, "923266492323").replace(/03266292323/g, "03266492323");
  });
  const mgrNumEl = document.getElementById("mgrNum");
  if (mgrNumEl) {
    mgrNumEl.textContent = "0326-6492323";
    mgrNumEl.dataset.number = "0326-6492323";
    mgrNumEl.dataset.wa = "923266492323";
  }

  // 3. Remove discount badges & old prices in Featured Products (#products)
  const prodSec = document.getElementById("products");
  if (prodSec) {
    prodSec.querySelectorAll("del, s, .old-price, .price-old, .prod-badge, .discount-badge, .sale-badge, .badge-off").forEach(el => el.remove());
    prodSec.querySelectorAll("span, div").forEach(el => {
      if (el.children.length === 0 && /رعایت|%\s*off/i.test(el.textContent)) el.remove();
    });
  }

  // 4. Clean English sub-labels in Dealership & Features
  document.querySelectorAll("#dealership small, #dealership .en-sub, #features small, #features .en-sub").forEach(el => el.remove());

  // 5. Replace emojis in Dealership & Categories with clean SVG icons
  const svgIcons = [
    `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#f7b32b" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`,
    `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`
  ];
  document.querySelectorAll("#dealership .dealer-icon, #categories .cat-icon").forEach((el, idx) => {
    if (!el.dataset.uesSvgDone && !el.querySelector("img") && !el.querySelector("svg")) {
      el.dataset.uesSvgDone = "true";
      el.innerHTML = svgIcons[idx % svgIcons.length];
    }
  });

  // 6. Enforce Admin Privacy on Occasions upload buttons
  const adminActive = isAdminLoggedIn();
  document.querySelectorAll("#occasions button, .ues-img-upload-btn, .ues-occasion-add-btn").forEach(btn => {
    if (/شامل|اپ لوڈ|تبدیل|add|upload/i.test(btn.textContent)) {
      btn.style.display = adminActive ? "inline-flex" : "none";
    }
  });
}

function renderElectriciansSection() {
  if (document.getElementById("ues-electricians")) return;
  const feedbackSec = document.getElementById("feedback") || document.querySelector("footer");
  if (!feedbackSec) return;

  let list = [];
  try {
    list = JSON.parse(localStorage.getItem("ues_electricians_v1") || INITIAL_BACKUP.ues_electricians_v1);
  } catch (e) {
    list = JSON.parse(INITIAL_BACKUP.ues_electricians_v1);
  }

  const sec = document.createElement("section");
  sec.id = "ues-electricians";
  sec.style.cssText = "padding:40px 16px;max-width:1200px;margin:0 auto;";
  sec.innerHTML = `
    <div style="text-align:center;margin-bottom:24px;">
      <h2 style="font-size:28px;color:#0a1733;margin-bottom:6px;">ہمارے مستند کاریگر (الیکٹریشنز)</h2>
      <p style="color:#475569;font-size:15px;">یونیورسل الیکٹرک سٹور سے منظور شدہ ماہر اور تجربہ کار الیکٹریشنز</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;">
      ${list.map(item => `
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:18px;text-align:center;box-shadow:0 4px 14px rgba(10,23,51,0.06);">
          <div style="width:86px;height:86px;border-radius:50%;margin:0 auto 12px;background:#0a1733;color:#f7b32b;display:flex;align-items:center;justify-content:center;overflow:hidden;border:3px solid #f7b32b;">
            ${item.img ? `<img src="${item.img}" style="width:100%;height:100%;object-fit:cover;">` : `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`}
          </div>
          <h3 style="font-size:18px;color:#0a1733;margin-bottom:4px;">${item.name}</h3>
          <div style="display:inline-block;background:#eff6ff;color:#1d4ed8;font-size:12px;font-weight:700;padding:3px 10px;border-radius:20px;margin-bottom:8px;">${item.exp}</div>
          <p style="font-size:13px;color:#475569;margin-bottom:10px;line-height:1.6;">${item.skills}</p>
          <div style="font-size:12px;color:#0f172a;font-weight:700;margin-bottom:12px;">🏪 یونیورسل الیکٹرک سٹور</div>
          <div style="display:flex;gap:8px;justify-content:center;">
            <a href="tel:${item.phone.replace(/-/g, '')}" class="ues-elec-call" style="flex:1;background:#0a1733;color:#fff;padding:7px 10px;border-radius:8px;text-decoration:none;font-size:13px;">کال کریں</a>
            <a href="https://wa.me/${item.wa}" target="_blank" rel="noopener" style="flex:1;background:#16a34a;color:#fff;padding:7px 10px;border-radius:8px;text-decoration:none;font-size:13px;">واٹس ایپ</a>
          </div>
        </div>
      `).join("")}
    </div>
  `;
  feedbackSec.parentNode.insertBefore(sec, feedbackSec);
}

function renderDeveloperFooterBar() {
  if (document.getElementById("uesDevCreditBar")) return;
  const footer = document.querySelector("footer") || document.body;
  const bar = document.createElement("div");
  bar.id = "uesDevCreditBar";
  bar.innerHTML = `
    <span>Website Developed By: <strong>Syed Nain Alvi</strong></span>
    <a href="https://wa.me/923147091176" target="_blank" rel="noopener" title="Chat on WhatsApp" class="ues-dev-wa-blink" aria-label="WhatsApp Syed Nain Alvi">
      <svg width="22" height="22" viewBox="0 0 32 32" fill="#ffffff"><path d="M16 .5C7.44.5.5 7.44.5 16c0 2.74.72 5.41 2.08 7.77L.42 31.58l8.01-2.1A15.43 15.43 0 0 0 16 31.5c8.56 0 15.5-6.94 15.5-15.5S24.56.5 16 .5zm0 28.38c-2.42 0-4.79-.65-6.86-1.88l-.49-.29-4.75 1.25 1.27-4.63-.32-.51A12.83 12.83 0 0 1 3.12 16C3.12 8.9 8.9 3.12 16 3.12S28.88 8.9 28.88 16 23.1 28.88 16 28.88zm7.06-9.63c-.39-.19-2.29-1.13-2.64-1.26-.35-.13-.61-.19-.87.19-.26.39-1 1.26-1.22 1.52-.23.26-.45.29-.84.1-.39-.19-1.64-.6-3.12-1.92-1.15-1.03-1.93-2.3-2.16-2.69-.23-.39-.02-.6.17-.79.17-.17.39-.45.58-.68.19-.23.26-.39.39-.65.13-.26.06-.48-.03-.68-.1-.19-.87-2.1-1.19-2.87-.31-.75-.63-.65-.87-.66h-.74c-.26 0-.68.1-1.03.48-.35.39-1.35 1.32-1.35 3.22s1.38 3.74 1.58 4c.19.26 2.72 4.15 6.59 5.82.92.4 1.64.64 2.2.82.92.29 1.76.25 2.42.15.74-.11 2.29-.94 2.61-1.84.32-.9.32-1.68.23-1.84-.1-.16-.35-.26-.74-.45z"/></svg>
    </a>
  `;
  footer.appendChild(bar);
}

async function initSync() {
  loadFonts();
  enableMobileZoom();
  setupHeroSection();
  fixSohaibContactAndCleanup();
  renderElectriciansSection();
  renderDeveloperFooterBar();
  setInterval(fixSohaibContactAndCleanup, 1200);

  try {
    const { initializeApp } = await import(BASE + "firebase-app.js");
    const { getFirestore, doc, getDoc, setDoc } = await import(BASE + "firebase-firestore.js");

    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const STORE_DOC = doc(db, "store_data", "main_store");

    const origSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(key, value) {
      origSetItem(key, value);
      if (!isSyncingFromCloud && UES_KEYS.includes(key)) {
        const payload = {};
        UES_KEYS.forEach(k => {
          const v = localStorage.getItem(k);
          if (v) payload[k] = v;
        });
        setDoc(STORE_DOC, { payload, updatedAt: Date.now() }, { merge: true }).catch(() => {});
      }
    };

    const snap = await getDoc(STORE_DOC);
    if (snap.exists() && snap.data().payload) {
      const cloudData = snap.data().payload;
      let changed = false;
      isSyncingFromCloud = true;
      UES_KEYS.forEach(k => {
        if (cloudData[k] && localStorage.getItem(k) !== cloudData[k]) {
          localStorage.setItem(k, cloudData[k]);
          changed = true;
        }
      });
      isSyncingFromCloud = false;
      if (changed) location.reload();
    } else {
      const payload = { ...INITIAL_BACKUP };
      UES_KEYS.forEach(k => {
        const val = localStorage.getItem(k);
        if (val && val !== "{}" && val !== "[]") payload[k] = val;
      });
      await setDoc(STORE_DOC, { payload, updatedAt: Date.now() });
      isSyncingFromCloud = true;
      Object.keys(payload).forEach(k => localStorage.setItem(k, payload[k]));
      isSyncingFromCloud = false;
      location.reload();
    }
  } catch (e) {
    console.error("Firebase Sync Error:", e);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSync);
} else {
  initSync();
}
