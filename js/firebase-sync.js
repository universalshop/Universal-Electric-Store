// =========================================================
// UNIVERSAL ELECTRIC STORE - COMPLETE JS & FIREBASE SYNC
// Replace the entire contents of js/firebase-sync.js with this.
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

const UES_KEYS = [
  "ues_categories_v1", "ues_dealers_v1", "ues_design_v1", "ues_edits_v1",
  "ues_products_v1", "ues_settings_v1", "ues_texts_v1", "ues_orders_v1",
  "ues_custom_imgs_v1", "ues_occasions_v1", "ues_electricians_v1",
  /* ہر سیکشن (نمایاں + رعایت) کی الگ کٹریگری بٹن فہرست */
  "ues_catbars_v1",
  /* پینڈنگ درخواستیں (CEO/Manager → ڈویلپر منظوری) بھی کلاؤڈ سے sync ہوں */
  "ues_requests_v1",
  /* فیصلہ شدہ درخواستوں کی شناخت — تاکہ پرانا ڈیوائس انہیں دوبارہ پینڈنگ بنا کر نہ لائے */
  "ues_requests_done_v1",
  /* کل منظور شدہ درخواستوں کا شمار — فیصلے کے بعد درخواستیں حذف ہوتی ہیں */
  "ues_approved_total",
  /* فیصلے کی اطلاعات (منظور/مسترد) — دوسرے ڈیوائس پر لاگ ان پر نظر آئیں */
  "ues_notifications_v1",
  /* تمام کارڈز کے لائک/ڈس لائک شمار */
  "ues_reactions_v1"
];

/* Firestore document limit ~1MB — محفوظ حد (bytes) تاکہ Save واقعی کلاؤڈ پر پہنچے */
const MAX_SYNC_BYTES = 970000;
function uesUtf8Bytes(str) {
  str = String(str == null ? "" : str);
  try { if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(str).length; } catch (e) {}
  try { return unescape(encodeURIComponent(str)).length; } catch (e2) { return str.length * 2; }
}
/* محفوظ ٹیکسٹ/ایڈٹ اسنیپ شٹس میں پرانی base64 تصویر/ویڈیو نہ رہے (cloud payload ہلکا رہے) */
function scrubSyncedValue(key, raw) {
  if (key !== "ues_edits_v1" && key !== "ues_texts_v1") return raw;
  if (typeof raw !== "string" || raw.indexOf("data:") === -1) return raw;
  try {
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== "object") return raw;
    let changed = false;
    Object.keys(obj).forEach(function (k) {
      if (typeof obj[k] === "string" && /data:(?:image|video)\//i.test(obj[k])) {
        delete obj[k];
        changed = true;
      }
    });
    return changed ? JSON.stringify(obj) : raw;
  } catch (e) { return raw; }
}
function notifyUesSyncError(reason, size, extra) {
  try {
    window.dispatchEvent(new CustomEvent("ues:sync-error", {
      detail: { reason: reason, size: size, extra: extra }
    }));
  } catch (e) {}
}

let isSyncingFromCloud = false;
/* انگلش ڈیفالٹ ہے — ویب سائٹ انگریزی سے کھلتی ہے (پہلے سے محفوظ اردو بھی نظر انداز) */
let currentLang = "en";

// 1. Enable Mobile Pinch Zoom In / Zoom Out
function enableMobileZoom() {
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "viewport";
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", "width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes");
}

// 2. Fix Manager Sohaib Jandran Number (0326-6492323) & WhatsApp Links
function fixSohaibContact() {
  const wrongNums = ["0326-6292323", "03266292323", "923266292323"];
  const rightFormatted = "0326-6492323";
  const rightRaw = "03266492323";
  const rightWa = "923266492323";

  document.querySelectorAll("a[href]").forEach(a => {
    let href = a.getAttribute("href") || "";
    if (href.includes("6292323")) {
      href = href.replace(/923266292323/g, rightWa).replace(/03266292323/g, rightRaw).replace(/0326-6292323/g, rightFormatted);
      a.setAttribute("href", href);
    }
    if ((a.id === "mgrWa" || a.id === "footWaBtn") && !href.includes("wa.me/" + rightWa)) {
      a.setAttribute("href", "https://wa.me/" + rightWa);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
    }
  });

  const mgrNumEl = document.getElementById("mgrNum");
  if (mgrNumEl) {
    mgrNumEl.setAttribute("data-number", rightFormatted);
    mgrNumEl.setAttribute("data-wa", rightWa);
    if (mgrNumEl.textContent.includes("6292323")) {
      mgrNumEl.textContent = rightFormatted;
    }
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    if (wrongNums.some(w => node.nodeValue.includes(w))) {
      node.nodeValue = node.nodeValue
        .replace(/0326-6292323/g, rightFormatted)
        .replace(/923266292323/g, rightWa)
        .replace(/03266292323/g, rightRaw);
    }
  }
}

// 3. Setup Animated Hero Logo Video & Sky Blue Language Button
function setupHeroVideoAndLang() {
  // Sky-blue language toggle (exists statically in index.html above the hero logo)
  const btn = document.getElementById("uesLangToggleBtn");
  if (btn && !btn._wired) {
    btn._wired = true;
    btn.innerHTML = currentLang === "ur" ? "🌐 English" : "🌐 اردو";
    btn.onclick = () => {
      currentLang = currentLang === "ur" ? "en" : "ur";
      btn.innerHTML = currentLang === "ur" ? "🌐 English" : "🌐 اردو";
      try { localStorage.setItem("ues_lang", currentLang); } catch (e) {}
      applyLanguage(currentLang);
      /* اردو/انگلش بدلنے پر گھڑی، تاریخ، اوقات اور مواقع کا شمار فوراً تازہ ہو */
      try { window.dispatchEvent(new CustomEvent("ues:langchange", { detail: { lang: currentLang } })); } catch (e) {}
    };
  }

  // Ensure the animated hero logo video (assets/hero-logo.webm) is present & looping
  let video = document.getElementById("heroLogoVideo");
  if (!video) {
    const heroArt = document.querySelector("#home .hero-art");
    if (heroArt) {
      video = document.createElement("video");
      video.id = "heroLogoVideo";
      video.className = "hero-logo-video";
      video.src = "assets/hero-logo.webm";
      video.poster = "assets/logo.jpeg";
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      heroArt.appendChild(video);
    }
  }
  if (video) {
    video.muted = true;
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
  }

  // Format Hero Title into 2 distinct lines (only if markup lost them)
  const heroTitle = document.getElementById("heroTitle");
  if (heroTitle && !heroTitle.querySelector(".ues-title-l1")) {
    heroTitle.innerHTML = `
      <span class="ues-title-l1">${currentLang === "en" ? "Universal Electric Store" : "یونیورسل الیکٹرک سٹور"}</span>
      <span class="ues-title-l2">${currentLang === "en" ? "Welcome to Our Store" : "میں خوش آمدید"}</span>
    `;
  }
}

// 4. Clean Dealership English Sub-labels & Replace Emojis with Crisp SVGs
const SVG_ICONS = {
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
  fan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 9a4 4 0 0 1 4-4c2.2 0 4 1.8 4 4 0 1.5-.8 2.8-2 3.5M15 12a4 4 0 0 1 4 4c0 2.2-1.8 4-4 4-1.5 0-2.8-.8-3.5-2M12 15a4 4 0 0 1-4 4c-2.2 0-4-1.8-4-4 0-1.5.8-2.8 2-3.5M9 12a4 4 0 0 1-4-4c0-2.2 1.8-4 4-4 1.5 0 2.8.8 3.5 2"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>'
};

function cleanCardsAndSvgs() {
  const dealerSec = document.getElementById("dealership");
  if (dealerSec) {
    dealerSec.querySelectorAll("span, small, p, div").forEach(el => {
      if (el.children.length === 0) {
        const t = el.textContent.trim();
        if (/^(Authorized Dealers|Wholesale Partners|Bulk Supply|Online Sellers|Distributors|Retailers|Contractors)$/i.test(t)) {
          el.remove();
        }
      }
    });
  }

  document.querySelectorAll("#dealership .card, #categories .cat-card, #categories .card").forEach((card, idx) => {
    if (card.querySelector(".ues-svg-icon-wrap")) return;
    card.querySelectorAll("div, span").forEach(el => {
      if (el.children.length === 0) {
        const txt = el.textContent.trim();
        if (txt.length > 0 && txt.length <= 4 && /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(txt)) {
          const keys = Object.keys(SVG_ICONS);
          const svgHtml = SVG_ICONS[keys[idx % keys.length]];
          const wrap = document.createElement("div");
          wrap.className = "ues-svg-icon-wrap";
          wrap.innerHTML = svgHtml;
          el.replaceWith(wrap);
        }
      }
    });
  });

  // Remove old developer text lines if present
  document.querySelectorAll("footer p, footer div, footer span").forEach(el => {
    if (el.id !== "uesDevCreditBar" && !el.closest("#uesDevCreditBar")) {
      if (el.textContent.includes("923147091176") || el.textContent.includes("0314-7091176") || el.textContent.includes("03147091176")) {
        el.remove();
      }
    }
  });
}

// 5. Developer Credit Strip with Blinking WhatsApp Icon (Number Hidden Inside Link)
function renderDeveloperCredit() {
  const footer = document.querySelector("footer");
  if (!footer || document.getElementById("uesDevCreditBar")) return;

  const bar = document.createElement("div");
  bar.id = "uesDevCreditBar";
  bar.innerHTML = `
    <span class="ues-dev-label">${currentLang === "en" ? "Website Developer:" : "ویب سائٹ ڈویلپر:"}</span>
    <span class="ues-dev-name">Syed Nain Alvi</span>
    <a id="uesDevWaIconBtn" href="https://wa.me/923147091176" target="_blank" rel="noopener" title="WhatsApp Syed Nain Alvi" aria-label="WhatsApp Syed Nain Alvi">
      <svg viewBox="0 0 32 32"><path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.46 1.71 6.404L3.1 29.02l6.79-1.78a12.74 12.74 0 0 0 6.114 1.56h.005c7.058 0 12.798-5.74 12.798-12.8 0-3.42-1.332-6.636-3.75-9.054A12.714 12.714 0 0 0 16.004 3.2zm0 23.43h-.004a10.6 10.6 0 0 1-5.404-1.48l-.388-.23-4.03 1.057 1.076-3.928-.252-.402a10.58 10.58 0 0 1-1.624-5.647c0-5.858 4.766-10.624 10.628-10.624 2.838 0 5.506 1.106 7.512 3.114a10.556 10.556 0 0 1 3.11 7.514c0 5.86-4.766 10.626-10.624 10.626zm5.83-7.958c-.32-.16-1.89-.932-2.184-1.04-.292-.106-.506-.16-.72.16-.212.32-.824 1.04-1.01 1.252-.186.214-.372.24-.692.08-.32-.16-1.35-.498-2.572-1.588-.95-.848-1.592-1.896-1.778-2.216-.186-.32-.02-.492.14-.652.144-.144.32-.374.48-.56.16-.186.212-.32.32-.532.106-.214.052-.4-.026-.56-.08-.16-.72-1.734-.986-2.374-.26-.624-.524-.54-.72-.55l-.612-.01c-.214 0-.56.08-.852.4-.294.32-1.12 1.094-1.12 2.668 0 1.574 1.146 3.094 1.306 3.308.16.214 2.256 3.444 5.464 4.83.764.33 1.36.526 1.824.674.766.244 1.464.21 2.016.128.616-.092 1.89-.772 2.156-1.518.266-.746.266-1.386.186-1.518-.08-.134-.292-.214-.612-.374z"/></svg>
    </a>
  `;
  footer.appendChild(bar);
}

// 6. Complete Bilingual Dictionary (Urdu <-> English)
const EN_DICT = {
  /* --- Sections & Navigation --- */
  "ہماری خاص پہچان": "Our Special Identity",
  "چائینہ سامان": "China Products",
  "نوٹ: چائینہ سامان": "Note: China Products",
  "ہول سیل اور پرچون": "Wholesale & Retail",
  "مستند کاریگرز (الیکٹریشنز)": "Certified Electricians",
  "ہمارے مستند کاریگرز (الیکٹریشنز)": "Our Certified Electricians",
  "ہمارے مستند کاریگرز": "Our Certified Electricians",
  "کاریگرز": "Electricians",
  "خصوصی ڈسکاؤنٹ": "Special Discount",
  "خصوصی ڈسکاؤنٹ اور آفرز": "Special Discounts & Offers",
  "مواقع": "Occasions",
  "مواقع": "Occasions",
  "کاریگرز": "Electricians",
  "سوالات و فیڈ بیک": "Questions & Feedback",
  "ہمارے بارے میں": "About Us",
  "رابطہ کریں": "Contact Us",
  "کارٹ": "Cart",
  "کارٹ میں ڈالیں": "Add to Cart",
  "خریداری کریں": "Shop Now",
  "خصوصی آفرز دیکھیں": "View Special Offers",
  /* --- Hero --- */
  "خوش آمدید!": "Welcome!",
  "میں خوش آمدید": "Welcome to Our Store",
  "ہول سیل + پرچون": "Wholesale + Retail",
  "کمیشن پالیسی": "Zero Commission Policy",
  "مناسب ریٹس": "Best Market Rates",
  "ہمارے ہاں تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے۔": "All electrical goods are available here at both Wholesale and Retail rates.",
  "پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔": "Fans, lights, wiring, home appliances, and all types of electrical items — with fair prices and genuine quality.",
  "قائم شدہ": "Established",
  /* --- Policies --- */
  "یہاں کسی بھی الیکٹریشن یا کاریگر کو": "No electrician or worker is given any",
  "کمیشن نہیں": "commission here",
  "دی جاتی، تاکہ صارفین کو خالص اور سستا معیاری سامان براہِ راست مل سکے۔": ", so that customers get pure and cheap quality goods directly.",
  "چائینہ سامان کی کوئی گارنٹی نہیں ہے (چائینہ آئٹمز پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔": "There is no guarantee for China products (no warranty of any kind applies to China items).",
  "تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔": "All electrical goods are available at both Wholesale and Retail rates — extra special discount on bulk purchases.",
  /* --- Dealership --- */
  "ہماری ڈیلر شپ": "Our Dealership",
  "ہول سیل پارٹنز": "Wholesale Partners",
  "ریٹیل پارٹنز": "Retail Partners",
  "الیکٹریشنز اور کاریگر": "Electricians & Workers",
  "کارپوریٹ کلائنٹس": "Corporate Clients",
  "آن لائن اسٹور پارٹنرز": "Online Store Partners",
  "ایجنسی اور ڈسٹری بیوٹرز": "Agencies & Distributors",
  "ہول سیل پارٹنر": "Wholesale Partner",
  "ہول سیل پارٹنرز": "Wholesale Partners",
  "تھوک خریداروں اور بڑی دکانوں کے لیے خاص رعایت، باقاعدہ پارٹنر شپ اور منفرد سہولیت۔": "Special discount for wholesale buyers and big shops, formal partnership and exclusive facility.",
  "تھوک خریداروں اور بڑی دکانوں کے لیے خاص ریٹ، باقاعدہ سپلائی اور مستقل رعایت۔": "Special rates, regular supply and lasting discounts for bulk buyers and big stores.",
  "چھوٹی دکانوں اور ریٹیلرز کے لیے آسان ادائیگی کے اختیارات اور مناسب منافع۔": "Easy payment options and fair profit for small shops and retailers.",
  "پروفیشنل الیکٹریشنوں کے لیے براہِ راست سپلائی — کمیشن کا کوئی نظام نہیں۔": "Direct supply for professional electricians — no commission system.",
  "اسکول، ہاسپٹل، آفسز اور پروجیکٹس کے لیے بڑے آرڈرز پر مخصوص ریٹ۔": "Special rates on large orders for schools, hospitals, offices and projects.",
  "آن لائن فروخت کرنے والوں کے لیے بھرپور اسٹاک اور تیز ڈلیوری کی سہولت۔": "Full stock and fast delivery facility for online sellers.",
  "علاقائی ایجنسیوں کے لیے منفرد زونل ریٹ اور مخصوص ترقیاتی معاونت۔": "Unique zonal rates and special development support for regional agencies.",
  "ڈیلرز": "Dealers",
  /* --- Categories --- */
  "ہماری کیٹیگریز": "Our Categories",
  "پنکھے": "Fans",
  "لائٹس": "Lights",
  "وائرنگ": "Wiring",
  "ہوم اپلائنسز": "Home Appliances",
  "سوئچز اور پلگ": "Switches & Plugs",
  "کولنگ": "Cooling",
  "سب": "All",
  /* --- Products --- */
  "نمایاں مصنوعات": "Featured Products",
  "تلاش کریں...": "Search...",
  "پروڈکٹ تلاش کریں...": "Search products...",
  "خریداری شروع کریں": "Start Shopping",
  "ریعائت": "Discount",
  "٪ رعایت": "% Off",
  "روپے": "Rs.",
  "مزید دیکھیں": "View More",
  /* --- Deals --- */
  "تھوک خریداری پر مزید خاص رعایت!": "Extra special discount on bulk purchase!",
  "ہول سیل (تھوک) خریداری کرنے والوں کو ویژن ریٹس — رعایت کے لیے ابھی رابطہ کریں۔": "Vision rates for wholesale buyers — contact now for discount.",
  /* --- Electricians --- */
  "تجربہ کار اور تعلیم یافتہ الیکٹریشن — یونیورسل الیکٹرک سٹور کی جانب سے آپ کی خدمت میں": "Experienced and trained electricians — at your service from Universal Electric Store",
  "قابلیت: ": "Skills: ",
  "تجربہ: ": "Experience: ",
  "دکان: ": "Shop: ",
  "یونیورسل الیکٹرک سٹور": "Universal Electric Store",
  "کال کریں": "Call Now",
  "واٹس ایپ": "WhatsApp",
  "واٹس ایپ پر رابطہ کریں": "Contact on WhatsApp",
  "واٹس ایپ پر آرڈر کریں": "Order on WhatsApp",
  "فون پر رابطہ کریں": "Contact via Phone",
  /* --- Occasions --- */
  "خاص مواقع کی مشترکہ تصاویر": "Special Occasions Gallery",
  "بڑی دیکھیں": "View Large",
  "🔍 بڑی دیکھیں": "🔍 View Large",
  "تصویر ڈاؤن لوڈ": "Download Image",
  /* --- مشہور باقیات جو پہلے نقصان تھیں (خفیہ پنل/پاپ اپ میں ظاہر ہوتے تھے) --- */
  "اہم ہدایات": "Important Notice",
  "نمبر منتخب کریں": "Choose number",
  "آپشن منتخب کریں": "Choose option",
  "لوگو صرف نمائش کے لیے": "Logo for display only",
  "ڈاؤن لوڈ": "Download",
  "خودکار": "Auto",
  "🔍 تصویر پر کلک یا ماؤس وہیل سے زوم • گھسیٹ کر حرکت دیں • ⬇ ڈاؤن لوڈ بٹن سے محفوظ کریں": "🔍 Click image or use mouse wheel to zoom • Drag to move • Click Download to save",
  "گیلری": "Gallery",
  /* --- Feedback / About --- */
  "سوالات و فیڈ بیک": "Questions & Feedback",
  "ہمارے بارے میں": "About Us",
  "السلامُ علیکم ورحمۃاللہ وبرکاتہ!": "Assalam-o-Alaikum Wa Rahmatullahi Wa Barakatuh!",
  "تمام الیکٹرک سامان ایک ہی چھت کے نیچے": "All electrical goods under one roof",
  "کیا آپ کے پاس کوئی سوال ہے؟": "Do you have any question?",
  "ہمیں اپنی رائے ضرور بتائیں": "Do tell us your opinion",
  "ہمارا مقصد": "Our mission",
  "معیاری سامان": "Quality products",
  "مناسب قیمت": "Fair price",
  "بھروسہ": "Trust",
  "اوقات": "Hours",
  "دکان کے اوقات:": "Store Hours:",
  "صبح 9:00 سے رات 10:00": "9:00 AM to 10:00 PM",
  "پتہ": "Address",
  "چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ": "Chowk Shuhada, Near Police Station, Main Bazar, Qila Didar Singh",
  "چیف ایگزیکیوٹو: محمد ارشد جندران": "Chief Executive: Muhammad Arshad Jandran",
  "مینیجر: محمد صہیب جندران": "Manager: Muhammad Sohaib Jandran",
  "ادائیگی کا ذریعہ:": "Payment Method:",
  "یہ پینل صرف": "This panel is only for",
  "عام گاہکوں کے لیے لاگ ان کا کوئی آپشن نہیں۔": "There is no login option for regular customers.",
  "لاگ ان": "Login",
  "لاگ ان کریں": "Login",
  "ہوم": "Home",
  "ڈیلرشپ": "Dealership",
  "کیٹیگریز": "Categories",
  "مصنوعات": "Products",
  "آفرز": "Offers",
  "رابطہ": "Contact",
  "فوری رابطہ": "Quick Contact",
  "ویب سائٹ ڈویلپر:": "Website Developer:",
  "طراحی اور تخلیق:": "Designed & Developed by:",
  "سبھی دیکھیں": "See All",
  "آرڈر کریں": "Order",
  "فی معلوم": "each",
  "نئی": "New",
  "بہترین": "Best",
  "کینسرل": "Cancel",
  "بند کریں": "Close",
  "محفوظ کریں": "Save",
  "ایڈٹ": "Edit",
  "حذف کریں": "Delete",
  "شامل کریں": "Add",
  "کامیابی": "Success",
  "نوٹیفکیشن": "Notification",
  /* --- اونر کی محفوظ شدہ درست متنات (سیٹنگز / ایڈٹس) کے لیے عین کلیدیں --- */
  "چائینہ سامان کی کوئی گارنٹی نہیں ہے ۔": "There is no guarantee for China products.",
  "چائینہ سامان کی کوئی گارنٹی نہیں ہے۔": "There is no guarantee for China products.",
  "پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کا بجلی کا سامان — مناسب قیمت اور معیار کے ساتھ۔": "Fans, lights, wiring, home appliances and all kinds of electrical goods — at fair prices and good quality.",
  "یہاں کسی بھی الیکٹریشن یا کاریگر کو کمیشن نہیں دی جاتی، تاکہ صارفین کو سستا معیاری سامان براہِ راست مل سکے۔": "No electrician or worker is given any commission here, so customers get quality goods directly.",
  "ہول سیل، ریٹیل اور پارٹنرز کے لیے ہماری ڈیلر شپ — نیچے کارڈز پر کلک کر کے تفصیل دیکھیں": "Our dealership for wholesale, retail and partners — click the cards below for details.",
  "تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے —": "All electrical goods are available at both Wholesale and Retail rates —",
  "محدود وقت کی رعایت — جب تک اسٹاک دستیاب ہے!": "Limited time discount — while stocks last!",
  "ہول سیل (تھوک) خریداری کرنے والوں کو ویژن ریٹس — رعایت کے لیے ابھی رابطہ کریں۔": "Vision rates for bulk buyers — contact us now for discount.",
  "اپنی مطلوبہ قسم منتخب کریں اور سامان دیکھیں": "Select your desired category to view goods.",
  "الیکٹرک سامان کا مکمل مرکز": "Complete store of electric goods",
  "اپنی پسند کی کیٹیگری منتخب کریں اور سامان دیکھیں": "Choose your favourite category and browse products",
  "مکمل مرکز": "complete store",
  "عید، تقریبات، دکان کے تہوار اور یادگار لمحات — تصاویر موقع کے عنوان کے ساتھ یہاں نظر آئیں گی۔": "Eid, events, store festivals and memorable moments — pictures appear here by occasion.",
  "بہترین معیار اور مناسب قیمت": "Best quality and fair price",
  "قائم شدہ 1970ء": "Established 1970",
  "دکان کے اوقات: صبح 9:00 سے رات 10:00": "Store Hours: 9:00 AM to 10:00 PM",
  "نیچے کارڈز پر کلک کر کے تفصیل دیکھیں": "click the cards below for details",
  "جب تک اسٹاک دستیاب ہے": "while stocks last",
  "یونیورسل الیکٹرک سٹور": "Universal Electric Store",
  "قائم شدہ": "Established",
  "السلامُ علیکم ورحمۃاللہ وبرکاتہ!": "Assalam-o-Alaikum Wa Rahmatullahi Wa Barakatuh!",
  "میں خوش آمدید": "Welcome to Our Store",
  "ہمارے ہاں تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے۔": "All electrical goods are available here at both Wholesale and Retail rates.",
  "پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔": "Fans, lights, wiring, home appliances, and all types of electrical items — with fair prices and genuine quality.",
  "خریداری کریں": "Shop Now",
  "خصوصی آفرز دیکھیں": "View Special Offers",
  "ہول سیل + پرچون": "Wholesale + Retail",
  "کمیشن پالیسی": "Zero Commission Policy",
  "مناسب ریٹس": "Best Market Rates",
  "ہماری ڈیلر شپ": "Our Dealership",
  "ہماری خاص پہچان": "Our Core Values",
  "ہماری کیٹیگریز": "Our Categories",
  "نمایاں مصنوعات": "Featured Products",
  "خصوصی ڈسکاؤنٹ اور آفرز": "Special Discounts & Offers",
  "خاص مواقع کی مشترکہ تصاویر": "Special Occasions Gallery",
  "سوالات و فیڈ بیک": "Questions & Feedback",
  "ہمارے بارے میں": "About Us",
  "ہمارے مستند کاریگر (الیکٹریشنز)": "Our Certified Electricians",
  "پنکھے": "Fans",
  "لائٹس": "Lights",
  "وائرنگ": "Wiring",
  "ہوم اپلائنسز": "Home Appliances",
  "سوئچز اور پلگ": "Switches & Plugs",
  "کولنگ": "Cooling",
  "سب": "All",
  "کارٹ میں ڈالیں": "Add to Cart",
  "لاگ ان": "Login",
  "ہوم": "Home",
  "ڈیلرشپ": "Dealership",
  "کیٹیگریز": "Categories",
  "مصنوعات": "Products",
  "آفرز": "Offers",
  "رابطہ": "Contact",
  "فوری رابطہ": "Quick Contact",
  "واٹس ایپ پر آرڈر کریں": "Order on WhatsApp",
  "فون پر رابطہ کریں": "Contact via Phone",
  "کال کریں": "Call Now",
  "واٹس ایپ": "WhatsApp",
  "ادائیگی کا ذریعہ:": "Payment Method:",
  "دکان کے اوقات: صبح 9:00 سے رات 10:00": "Store Hours: 9:00 AM to 10:00 PM",
  "چیف ایگزیکیوٹو: محمد ارشد جندران": "Chief Executive: Muhammad Arshad Jandran",
  "مینیجر: محمد صہیب جندران": "Manager: Muhammad Sohaib Jandran",
  "چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ": "Chowk Shuhada, Near Police Station, Main Bazar, Qila Didar Singh",
  "ویب سائٹ ڈویلپر:": "Website Developer:",
  "پروڈکٹ تلاش کریں...": "Search products...",
  /* ---- نئی اردو صفائی (دسمبر 2026) ---- */
  "نمائندگی": "Dealership",
  "ہماری نمائندگی": "Our Dealership",
  "تھوک اور پرچون": "Wholesale & Retail",
  "تھوک اور پرچون کے لیے ہماری نمائندگی — نیچے کارڈز پر کلک کر کے تفصیل دیکھیں": "Our dealership for wholesale and retail — click the cards below for details",
  "زمرہ جات": "Categories",
  "خصوصی رعایت": "Special Discount",
  "خصوصی رعایت اور پیشکشیں": "Special Discounts & Offers",
  "محدود وقت کی رعایت — جب تک مال دستیاب ہے!": "Limited-time discount — while stocks last!",
  "تھوک خریداری کرنے والوں کے لیے مخصوص قیمیں — رعایت کے لیے ابھی رابطہ کریں۔": "Special rates for wholesale buyers — contact us now for discounts.",
  "کاریگر": "Electricians",
  "مواقع": "Occasions",
  "سوالات اور آراء": "Questions & Feedback",
  "ہمارے ہاں تمام برقی سامان تھوک اور پرچون دونوں پر دستیاب ہے۔": "All our electrical goods are available at both wholesale and retail prices.",
  "پنکھے، روشنی، تار کشی، گھریلو آلات اور تمام قسم کے برقی سامان — مناسب قیمت اور خالص معیار کے ساتھ۔": "Fans, lights, wiring, home appliances and all kinds of electrical goods — fair prices and genuine quality.",
  "خصوصی پیشکشیں دیکھیں": "View Special Offers",
  "✅ تھوک + پرچون": "✅ Wholesale + Retail",
  "✅ مناسب قیمیں": "✅ Fair Prices",
  "تمام برقی سامان تھوک اور پرچون دونوں پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔": "All electrical goods available at both wholesale and retail — extra discount on wholesale purchases.",
  "✅ تھوک قیمتوں کی درخواست": "✅ Request wholesale rates",
  "✅ سامان کی قیمت اور دستیابی کے بارے میں سوال": "✅ Question about price and availability",
  "✅ اپنی رائے اور تجویز": "✅ Your opinion and suggestion",
  "نوٹ: چائینہ سامان کی کوئی ضمانت نہیں ہے (چائینہ سامان پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔": "Note: No guarantee on China products (no warranty of any kind applies to China products).",
  "چائینہ سامان کی کوئی ضمانت نہیں ہے (چائینہ سامان پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔": "No guarantee on China products (no warranty of any kind applies to China products).",
  "نوٹ: چائینہ سامان کی کوئی ضمانت نہیں ہے۔": "Note: No guarantee on China products.",
  "تمام برقی سامان تھوک اور پرچون — مناسب قیمت، خالص معیار۔": "All electrical goods, wholesale & retail — fair price, genuine quality.",
  "کارٹ میں ڈالیں": "Add to Cart",
  "رعایت": "Discount",
  "زمرہ جات": "Categories",
  "نمائندگی": "Dealership",
  "کاریگرز": "Electricians",
  "مواقع": "Occasions",
  "کیٹیگری:": "Category:",
  "زمرہ:": "Category:",
  "تھوک پارٹنز": "Wholesale Partners",
  "تھوک خریداروں اور بڑی دکانوں کے لیے خاص قیمیں، باقاعدہ رسانی اور مستقل رعایت۔": "Special prices, regular supply and steady discounts for wholesale buyers and big shops.",
  "ہول سیل و پرچون": "Wholesale & Retail",
  "کوئی پروڈکٹ نہیں ملی۔": "No product found.",
  "تمام قسم کے برقی سامان کا مرکز ہے۔ ہمارے ہاں تمام برقی سامان": "is the centre for all kinds of electrical goods. We have all electrical goods",
  "دونوں پر دستیاب ہے۔": "available at both prices.",
  "یونیورسل الیکٹرک سٹور": "Universal Electric Store",
  "السلامُ علیکم ورحمۃاللہ وبرکاتہ!": "Peace, mercy and blessings of Allah be upon you!",
  "پاکستان زندہ باد": "Pakistan Zindabad",
  "کوئی پروڈکٹ نہیں ملی۔": "No product found.",
  "آپ کا نام": "Your Name",
  "فون نمبر (اختیاری)": "Phone No. (Optional)",
  "آپ کا سوال / رائے": "Your Question / Feedback",
  "واٹس ایپ پر جمع کریں": "Submit on WhatsApp",
  "جمع کرنے پر آپ کے واٹس ایپ کا لنک کھلے گا، وہاں سے پیغام بھیج دیں۔": "On submit your WhatsApp link will open — send the message from there.",
  "اپنا پیغام یہاں لکھیں...": "Write your message here...",
  "مثلاً: علی احمد": "e.g. Ali Ahmad",
  "اپنا نام، سوال یا رائے لکھیں — آپ کا پیغام خودکار طریقے سے تیار ہو کر براہِ راست": "Write your name, question or feedback — your message will be prepared automatically and sent straight",
  "مینیجر محمد صہیب جندران": "Manager Muhammad Sohaib Jandran",
  "کے واٹس ایپ نمبر پر چلا جائے گا۔": "to the WhatsApp number of the Manager.",
  "پتہ": "Address",
  "انتظامیہ": "Management",
  "فوری رابطہ": "Quick Contact",
  "واٹس ایپ پر آرڈر کریں": "Order on WhatsApp",
  "فون پر رابطہ کریں": "Contact by Phone",
  "واٹس ایپ پر آرڈر بھیجیں": "Send Order on WhatsApp",
  "آرڈر مینیجر محمد صہیب جندران کو واٹس ایپ پر جائے گا۔": "Your order will go to Manager Muhammad Sohaib Jandran on WhatsApp.",
  "کل رقم:": "Total:",
  "آپ کا کارٹ 🛒": "Your Cart 🛒",
  "🛒 آپ کا کارٹ خالی ہے۔": "🛒 Your cart is empty.",
  "اپنا پسندیدہ سامان شامل کریں!": "Add your favourite items!",
  "ادائیگی کا ذریعہ:": "Payment method:",
  "دکان کے اوقات: صبح 9 سے رات 10 تک": "Shop hours: 9 AM to 10 PM",
  "جملہ حقوق محفوظ ہیں۔": "All rights reserved.",
  "📍 گوگل میپ پر پتہ دیکھیں": "📍 View address on Google Maps",
  "🗺️ گوگل میپ پر راستہ دیکھیں": "🗺️ Get directions on Google Maps",
  "ابھی کوئی ڈیلر کارڈ نہیں — اونر سیٹنگز → نمائندگی سے شامل کریں۔": "No dealer card yet — Owner Settings → Dealership to add.",
  "ابھی کوئی کاریگر شامل نہیں — اونر / ویب ڈویلپر سیٹنگز → کاریگر سے شامل کریں۔": "No electrician added yet — Owner / Developer Settings → Electricians to add.",
  "ابھی کوئی تصویر شامل نہیں — اونر سیٹنگز → مواقع کی تصاویر سے اپ لوڈ کریں۔": "No image added yet — Owner Settings → Occasion Images to upload.",
  "چیف ایگزیکیوٹو: محمد ارشد جندران": "CEO: Muhammad Arshad Jandran",
  "مینیجر: محمد صہیب جندران": "Manager: Muhammad Sohaib Jandran",
  "خوش آمدید!": "Welcome!",
  /* ---- نئی پروڈکٹ نام ---- */
  "سیلنٹر فین 56 انچ": "Cylinder Fan 56 inch",
  "وال فین 44 انچ": "Wall Fan 44 inch",
  "ایل ایڈی بلب 12 وات": "LED Bulb 12 Watt",
  "ایل ایڈی پینل لائٹ": "LED Panel Light",
  "ڈولی وائر (100 میٹر)": "Braided Wire (100 m)",
  "پی وی سی پائپ 25 مم": "PVC Pipe 25 mm",
  "ڈیفیوگیشن 16 لیٹر": "Dehumidifier 16 Liter",
  "ہیٹر 2 کلو وات": "Heater 2 kW",
  "مونو بورڈ سوئچ (6 باکس)": "Mono Board Switch (6 Gang)",
  "پاور پلگ 3 پن": "Power Plug 3 Pin",
  "ایگزاسٹ فین 12 انچ": "Exhaust Fan 12 inch",
  "ایئر کولر 60 لیٹر": "Air Cooler 60 Liter",
  "چھت کا پنکھا 56 انچ": "Ceiling Fan 56 inch",
  "دیواری پنکھا 44 انچ": "Wall Fan 44 inch",
  "ایل ایڈی بلب 12 وات": "LED Bulb 12 Watt",
  "ایل ایڈی پینل روشنی": "LED Panel Light",
  "ڈولی تار (100 میٹر)": "Braided Wire (100 m)",
  "پی وی سی نلی 25 مم": "PVC Pipe 25 mm",
  "نمی کم کرنے کا آلہ 16 لیٹر": "Dehumidifier 16 Liter",
  "گرم کرنے والا آلہ 2 کلو وات": "Heater 2 kW",
  "سوئچ بورڈ (6 خانے)": "Switch Board (6 Gang)",
  "برقی پلگ 3 پن": "Power Plug 3 Pin",
  "ہوا نکالنے والا پنکھا 12 انچ": "Exhaust Fan 12 inch",
  "ہوا کشی والا آلہ 60 لیٹر": "Air Cooler 60 Liter",
  /* ---- نئی کیٹیگری نام ---- */
  "روشنیاں": "Lights",
  "لائٹیں": "Lights",
  "تار کشی": "Wiring",
  "گھریلو آلات": "Home Appliances",
  "گھریلواشیاء": "Home Appliances",
  "سوئچ اور پلگ": "Switches & Plugs",
  "ہوا کشی": "Cooling",
  "زمرہ": "Category",
  "ہول سیل و پرچون": "Wholesale & Retail",
  /* ---- نئی ڈیلر کارڈ ---- */
  "تھوک خریدار": "Wholesale Buyers",
  "چھوٹے دکاندار": "Retail Shops",
  "ماہرین کاریگر": "Electricians & Workers",
  "اداراتی گاہک": "Corporate Clients",
  "آن لائن دکاندار": "Online Sellers",
  "ایجنسی نمائندگان": "Agents & Distributors",
  "تھوک خریداروں اور بڑی دکانوں کے لیے خاص قیمت، باقاعدہ رسانی اور مستقل رعایت۔": "Special prices, regular supply and steady discounts for wholesale buyers and big shops.",
  "چھوٹی دکانوں کے لیے آسان ادائیگی کے اختیارات اور مناسب منافع۔": "Easy payment options and fair margin for small shops.",
  "ماہرین الیکٹریشنوں کے لیے براہِ راست رسانی — کمیشن کا کوئی نظام نہیں۔": "Direct supply for professional electricians — no commission system.",
  "اسکولوں، ہسپتالوں، دفاتر اور منصوبوں کے لیے بڑے آرڈرز پر مخصوص قیمت۔": "Special rates on large orders for schools, hospitals, offices and projects.",
  "آن لائن فروخت کرنے والوں کے لیے بھرپور مال اور تیز پہنچانے کی سہولت۔": "Plenty of stock and fast delivery for online sellers.",
  "علاقائی ایجنسیوں کے لیے منفرد علاقائی قیمت اور مخصوص ترقیاتی معاونت۔": "Distinct zonal rates and special development support for regional agencies.",
  /* ---- نئی کاریگر مہارتیں ---- */
  "تار کشی، بورڈ کام اور گھریلو آلات کی مرمت": "Wiring, panel work and home appliance repair",
  "وائرنگ، پینل ورک اور ہوم اپلائنسز کی مرمت": "Wiring, panel work and home appliance repair",
  "پنکھوں، روشنی اور سوئچوں کی فٹنگ": "Fan, light and switch fitting",
  "پنکھے، لائٹنگ اور سوئچز کی فٹنگ": "Fans, lighting and switch fitting",
  "ہوا کشی کا نظام، نلیوں کا کام اور ایمرجنسی مرمت": "Cooling system, pipe work and emergency repair",
  "کولنگ سسٹم، پائپ ورک اور ایمرجنسی مرمت": "Cooling system, pipe work and emergency repair",
  "12 سال تجربہ": "12 years experience",
  "9 سال تجربہ": "9 years experience",
  "7 سال تجربہ": "7 years experience",
  "ریٹیل پارٹنز": "Retail Partners",
  "نیا ڈیلر کارڈ شامل ہو گیا۔": "New dealer card added.",
  "نیا کاریگر شامل ہو گیا۔": "New electrician added.",
  "محمد علی": "Muhammad Ali",
  "رانا احمد": "Rana Ahmed",
  "حسن رضا": "Hassan Raza",
  /* ---- انتظامیہ پینل کے پلیس ہولڈرز ---- */
  "نیا متن یا تصویر کا لنک یہاں لکھیں": "Enter new text or image link here",
  "صارف نام لکھیں": "Enter username",
  "صبح 9:00": "9:00 AM",
  "رات 10:00": "10:00 PM",
  "مثلاً: یومِ تریاقوم پر دکان بند رہے گی": "e.g. Shop will stay closed on Eid",
  "مثلاً: آج سامان کی ڈلیوری نہیں ہوگی": "e.g. No delivery of goods today",
  /* ---- ✏️ پروڈکٹ ایڈٹ موڈل ---- */
  "✏️ پروڈکٹ ایڈٹ کریں": "✏️ Edit Product",
  "پرانی اور نئی قیمت لکھتے ہی رعایتی فیصد خود بخود حساب ہو جائے گا۔": "Discount percentage is calculated automatically as you type the old and new price.",
  "پروڈکٹ کا نام": "Product Name",
  "پرانی قیمت (اصل قیمت)": "Old Price (Original Price)",
  "نئی قیمت (رعایتی قیمت)": "New Price (Discounted Price)",
  "زمرہ": "Category",
  "\"نمایاں مصنوعات\" میں دکھائیں": "Show in \"Featured Products\"",
  "خریداری پر رعایت:": "Discount on purchase:",
  "0٪": "0%",
  "مثلاً: 5900": "e.g. 5900",
  "مثلاً: 5200": "e.g. 5200",
  "تصویر اپلوڈ کریں (نئی تصویر)": "Upload Image (New Image)",
  "یا تصویر کا لنک": "Or Image Link",
  "🎨 موجودہ تصویر ایڈٹ کریں": "🎨 Edit Existing Image",
  "✖ منسوخ": "✖ Cancel",
  /* ---- 🎨 تصویر ایڈٹر موڈل ---- */
  "🎨 تصویر ایڈٹ کریں": "🎨 Edit Image",
  "تصویر اپ لوڈ کریں، کروپ کریں، زوم/گردش کریں اور روشنی و رنگ درست کر کے محفوظ کریں۔": "Upload the image, crop, zoom/rotate, adjust brightness and color, then save.",
  "تصویر یہاں چھوڑیں یا کلک کریں": "Drop image here or click",
  "JPG • PNG • WebP — زیادہ سے زیادہ 8MB": "JPG • PNG • WebP — max 8MB",
  "📂 تصویر منتخب کریں": "📂 Select Image",
  "زوم": "Zoom",
  "📂 تصویر اپ لوڈ / تبدیل کریں": "📂 Upload / Change Image",
  "فائل منتخب کرتے ہی نیچے پیش منظر میں نظر آئے گی۔": "The file will appear as a preview below once selected.",
  "✂️ کروپ": "✂️ Crop",
  "آزاد": "Free",
  "🔍 زوم، گردش اور پوزیشن": "🔍 Zoom, Rotate & Position",
  "گردش": "Rotate",
  "بائیں / دائیں": "Left / Right",
  "اوپر / نیچے": "Up / Down",
  "🎨 روشنی اور رنگ": "🎨 Brightness & Color",
  "روشنی": "Brightness",
  "کنتراسٹ": "Contrast",
  "رنگ": "Color",
  "↺ ری سیٹ": "↺ Reset",
  "✅ تصویر محفوظ کریں": "✅ Save Image",
  "محفوظ کرنے سے پہلے تبدیلیاں پیش منظر میں دیکھ لیں — یہی تصویر ویب سائٹ میں لگے گی۔": "Preview the changes before saving — this exact image will be used on the website.",
  /* ---- 🔑 لاگ اِن موڈل ---- */
  "انتظامیہ لاگ ان": "Management Login",
  "یہ پینل صرف": "This panel is only for",
  "،": ",",
  "کے لیے ہے۔ عام گاہکوں کے لیے لاگ ان کا کوئی آپشن نہیں۔": " is for. There is no login option for regular customers.",
  "صارف نام": "User Name",
  "غلط صارف نام یا پاس ورڈ!": "Invalid username or password!",
  "لاگ ان کریں": "Log In",
  "ڈیمو لاگ اِن (صرف اشارے):": "Demo login (hints only):",
  "ویب ڈویلپر:": "Web Developer:",
  "چیف ایگزیکیوٹو:": "Chief Executive:",
  "مینیجر:": "Manager:",
  /* ---- کٹریگری بٹن +/− (بلینکنگ) ---- */
  "کٹریگری بٹن شامل کریں": "Add category button",
  "کٹریگری بٹن ہٹائیں": "Remove category button",
  "کٹریگری": "Category",
  /* ---- ⚙️ سیٹنگز موڈل ---- */
  "⚙️ اونر سیٹنگز": "⚙️ Owner Settings",
  "یہاں سے آپ ویب سائٹ کے": "From here you can change the",
  "کسی بھی حصے": "any section",
  "کا ٹیکسٹ، پاس ورڈ، قیمت، نمبر، رنگ، کارڈ اور دکان کے اوقات جب اور جہاں چاہیں تبدیل کر سکتے ہیں۔": "'s text, password, price, number, color, card and shop hours whenever and wherever you want.",
  "ٹیکسٹ": "Text",
  "پروڈکٹس": "Products",
  "🗂 کیٹیگریز": "🗂 Categories",
  "نمبرز": "Numbers",
  "فونٹ ڈیزائن": "Font Design",
  "جیز کیش کارڈ": "JazzCash Card",
  "دکان کے اوقات": "Shop Hours",
  "سیکشنز (چھپائیں/دکھائیں)": "Sections (Hide / Show)",
  "📸 مواقع کی تصاویر": "📸 Occasion Images",
  "نمائندگی": "Dealership",
  "کاریگرز": "Electricians",
  "ہیرو بیک گراؤنڈ": "Hero Background",
  "دکان کا نام (ہیڈر، فٹر، ٹائٹل)": "Shop Name (Header, Footer, Title)",
  "ہیرو ٹائٹل": "Hero Title",
  "ہیرو میں ہول سیل/پرچون کا پیغام": "Hero Wholesale / Retail Message",
  "ہیرو مزید معلومات": "Hero More Info",
  "کمیشن پالیسی کا متن": "Commission Policy Text",
  "چائینہ سامان کا نوٹ": "China Goods Note",
  "ہول سیل/پرچون بینر کا متن": "Wholesale / Retail Banner Text",
  "دکان کا مکمل پتہ": "Full Shop Address",
  "ڈویلپر (Owner) پاس ورڈ": "Developer (Owner) Password",
  "چیف ایگزیکیوٹو پاس ورڈ": "Chief Executive Password",
  "مینیجر پاس ورڈ": "Manager Password",
  "تبدیلی کے بعد اگلی بار نئے پاس ورڈ سے لاگ ان ہوگا۔": "After the change, log in with the new password next time.",
  "نیا پروڈکٹ شامل کریں": "Add New Product",
  "نام": "Name",
  "نئی قیمت": "New Price",
  "پرانی قیمت": "Old Price",
  "کیٹیگری": "Category",
  "پنکھے": "Fans",
  "لائٹس": "Lights",
  "وائرنگ": "Wiring",
  "ہوم اپلائنسز": "Home Appliances",
  "سوئچز اور پلگ": "Switches & Plugs",
  "کولنگ": "Cooling",
  "رعایت:": "Discount:",
  "تصویر اپلوڈ": "Image Upload",
  "تصویر اپ لوڈ": "Upload Image",
  /* ---- ایڈٹ موڈل کی ڈائنامک پنکھاں ---- */
  "کوئی تصویر نہیں — فائل اپلوڈ کریں یا لنک دیں۔": "No image — upload a file or paste a link.",
  "کوئی تصویر نہیں — فائل اپلوڈ یا لنک دیں۔": "No image — upload a file or paste a link.",
  "موجودہ تصویر (تبدیل نہیں ہوگی)": "Existing image (will not change)",
  "منتخب تصویر": "Selected image",
  "آپ ویب ڈویلپر ہیں — تبدیلی فوراً محفوظ ہو جائے گی۔": "You are the Web Developer — the change is saved instantly.",
  "آپ متن، قیمت اور تصویر بدل سکتے ہیں — تبدیلی پینڈنگ اپروول میں جائے گی اور ویب ڈویلپر کی اپروول کے بعد سب لوگوں کے لیے لائیو ہوگی۔": "You can change text, price and image — the change goes into pending approval and goes live for everyone after the Developer's approval.",
  "✅ فوراً محفوظ کریں": "✅ Save Now",
  "📤 درخواست جمع کریں (اپروول کے لیے)": "📤 Submit Request (For Approval)",
  "پہلے انتظامیہ کے طور پر لاگ ان کریں!": "Log in as management first!",
  "https://... (ویڈیو لنک)": "https://... (Video Link)",
  "اپنا پیغام یہاں لکھیں...": "Write your message here...",
  "مثلاً: Universal Electric Store": "e.g. Universal Electric Store",
  "➕ پروڈکٹ شامل کریں": "➕ Add Product",
  "موجودہ پروڈکٹس (ایڈٹ / حذف)": "Existing Products (Edit / Delete)",
  "➕ نئی کیٹیگری شامل کریں": "➕ Add New Category",
  "آئیکن (ایموجی)": "Icon (Emoji)",
  "➕ کیٹیگری شامل کریں": "➕ Add Category",
  "موجودہ کیٹیگریز (ایڈٹ / حذف)": "Existing Categories (Edit / Delete)",
  "کیٹیگری حذف کرنے سے اس کے پروڈکٹس \"دیگر\" میں نظر آئیں گے۔ ہر سیکشن کے کارڈز یہاں سے کم/زیادہ ہو سکتے ہیں۔": "Deleting a category moves its products to \"Other\". Cards of each section can be increased or decreased from here.",
  "چیف ایگزیکیوٹو کا نام": "Chief Executive Name",
  "چیف ایگزیکیوٹو فون نمبر": "Chief Executive Phone Number",
  "چیف ایگزیکیوٹو واٹس ایپ (مثلاً 923006492387)": "Chief Executive WhatsApp (e.g. 923006492387)",
  "مینیجر کا نام": "Manager Name",
  "مینیجر فون نمبر": "Manager Phone Number",
  "مینیجر واٹس ایپ (آرڈر اور فیڈ بیک یہیں جائیں گے)": "Manager WhatsApp (orders and feedback go here)",
  "مین رنگ (ہیڈر/فٹر)": "Primary Color (Header / Footer)",
  "ثانوی رنگ (لنکس/قیمتیں)": "Secondary Color (Links / Prices)",
  "ایکسینٹ (بٹن/لوگو بارڈر)": "Accent (Button / Logo Border)",
  "صفحے کا پس منظر": "Page Background",
  "ڈیفالٹ رنگ بحال کریں": "Restore Default Colors",
  "فونٹ فیملی (پوری ویب سائٹ کا ٹیکسٹ)": "Font Family (Whole Website Text)",
  "اردو نستعلیق (ڈیفالٹ)": "Urdu Nastaliq (Default)",
  "اردو سادہ / نسخ (سنس)": "Urdu Simple / Naskh (Sans)",
  "عربی نسخ": "Arabic Naskh",
  "پرانا انگلش طرز (شیف)": "Old English Style (Serif)",
  "جدید انگلش طرز (سادہ)": "Modern English Style (Sans)",
  "ہاتھ لکھی طرز (ٹائپ رائٹر)": "Handwriting Style (Typewriter)",
  "میری اپ لوڈ کی گئی فونٹ ↓": "My Uploaded Font ↓",
  "بنیادی فونٹ سائز (پوری سائٹ کا سکیل) —": "Base Font Size (Whole Site Scale) —",
  "فونٹ وزن (موٹائی)": "Font Weight (Boldness)",
  "نارمل (400)": "Normal (400)",
  "مدیوم (500)": "Medium (500)",
  "نیم بولد (600)": "Semi Bold (600)",
  "بولڈ (700)": "Bold (700)",
  "بہت بولد (800)": "Extra Bold (800)",
  "لائنوں کے درمیان فاصلہ (پوری ویب سائٹ) —": "Line Height (Whole Website) —",
  "اپنی پسندیدہ فونٹ اپ لوڈ کریں (WOFF, WOFF2, TTF, OTF)": "Upload your favorite font (WOFF, WOFF2, TTF, OTF)",
  "ابھی کوئی اپ لوڈ شدہ فونٹ نہیں۔ فائل منتخب کریں، پھر \"محفوظ کریں\" دبائیں (زیادہ سے زیادہ 2MB)۔": "No font uploaded yet. Select a file, then press \"Save\" (max 2MB).",
  "🗑 اپ لوڈ شدہ فونٹ ہٹائیں": "🗑 Remove Uploaded Font",
  "یا فونٹ کا لنک (Google Fonts CSS URL)": "Or font link (Google Fonts CSS URL)",
  "فونٹ سائز 16px سے کم/زیادہ کر کے پوری ویب سائٹ کے ٹیکسٹ کو ایک ساتھ چھوٹا یا بڑا کر سکتے ہیں۔": "You can make the whole website's text smaller or larger together by changing the font size from 16px.",
  "جیز کیش اکاؤنٹ کا عنوان": "JazzCash Account Title",
  "جیز کیش اکاؤنٹ نمبر": "JazzCash Account Number",
  "یہ معلومات فٹر کی \"ادائیگی کا ذریعہ\" اسٹریپ میں نظر آئیں گی۔ جیز کیش لوگو پر کلنک نہیں کھلتا — صرف تصویر ہے۔": "This information appears in the footer's \"Payment Method\" strip. The JazzCash logo does not open on click — it is only an image.",
  "کھلنے کا وقت": "Opening Time",
  "بند ہونے کا وقت": "Closing Time",
  "کسی موقع / چھٹی کے باعث دکان بند رہے گی (اوپر نمایاں اطلاع لگے گی)": "Shop will stay closed on an occasion / holiday (a notice is shown on top)",
  "بند ہونے کی اطلاع (نوٹس)": "Closing Notice",
  "اہم ہدایات (ہیرو میں فوراً لائیو — خالی کرنے پر خودکار چھپ جائے گی)": "Important Instructions (Live in hero instantly — hides automatically when cleared)",
  "چھٹیوں / تہواروں کے دن": "Holiday / Festival Days",
  "تاریخ منتخب کریں": "Select Date",
  "➕ یہ دن شامل کریں": "➕ Add This Day",
  "کوئی چھٹی منتخب نہیں۔": "No holiday selected.",
  "منتخب شدہ تاریخوں پر سائٹ پر خودکار طور پر \"آج دکان بند ہے\" نظر آئے گا۔ فٹر میں کھلنے اور بند ہونے کے اوقات اور آپ کا مقامی وقت/تاریخ خودکار دکھائی جاتی ہے۔": "On selected dates the site automatically shows \"Shop is closed today\". The footer automatically shows opening and closing times and your local time/date.",
  "جن سیکشنز کو چھپائیں گے وہ گاہکوں کو بالکل نظر نہیں آئیں گے (ڈیلیٹ کی طرح)۔ نیویگیشن کے لنکس بھی خودکار چھپ جائیں گے۔": "Sections you hide will be completely invisible to customers (like delete). Navigation links also hide automatically.",
  "ہیرو سیکشن (ہوم بینر)": "Hero Section (Home Banner)",
  "پالیسی بینرز (کمیشن / چائینہ)": "Policy Banners (Commission / China)",
  "خصوصی ڈسکاؤنٹ / آفرز": "Special Discount / Offers",
  "مستند کاریگرز": "Certified Electricians",
  "خاص مواقع کی تصاویر": "Special Occasion Images",
  "سوالات و فیڈ بیک": "Questions & Feedback",
  "ہمارے بارے میں": "About Us",
  "➕ نئی تصویر شامل کریں (عنوان کے ساتھ)": "➕ Add New Image (with Title)",
  "موقع / عنوان": "Occasion / Title",
  "تاریخ (اختیاری — کارڈ پر نیچے نظر آئے گی)": "Date (optional — appears below on the card)",
  "تفصیل (اختیاری — کارڈ کی تیسری پٹی پر نظر آئے گی)": "Details (optional — appears on the card's third strip)",
  "تصویر اپ لوڈ کریں": "Upload Image",
  "📸 تصویر شامل کریں": "📸 Add Image",
  "موجودہ تصاویر (عنوان بدلیں / حذف)": "Existing Images (Change Title / Delete)",
  "تصویر پر کلک کرنے سے وہ بڑی شکل میں کھلتی ہے۔": "Clicking an image opens it in full size.",
  "➕ نیا ڈیلر کارڈ شامل کریں": "➕ Add New Dealer Card",
  "عنوان": "Title",
  "تفصیل": "Details",
  "کارڈ شامل کریں": "Add Card",
  "کم از کم 6 کارڈز تجویز کیے جاتے ہیں — آپ جتنے چاہیں کم یا زیادہ کر سکتے ہیں۔": "At least 6 cards are recommended — you can keep as many as you like, more or fewer.",
  "موجودہ ڈیلر کارڈز (ایڈٹ / حذف)": "Existing Dealer Cards (Edit / Delete)",
  "➕ نیا کاریگر شامل کریں": "➕ Add New Electrician",
  "تجربہ": "Experience",
  "قابلیت / مہارت": "Skill / Expertise",
  "رابطہ نمبر": "Contact Number",
  "واٹس ایپ نمبر (92 سے شروع)": "WhatsApp Number (starts with 92)",
  "کاریگر شامل کریں": "Add Electrician",
  "بنیادی طور پر 3 کاریگرز — آپ جتنے چاہیں کم یا زیادہ کر سکتے ہیں۔ ہر کاریگر کی تصویر میں کروپ، روشنی وغیرہ تبدیل کی جا سکتی ہے۔": "By default 3 electricians — you can keep as many as you like, more or fewer. Each electrician's image can be cropped, brightened etc.",
  "موجودہ کاریگرز (ایڈٹ / حذف)": "Existing Electricians (Edit / Delete)",
  "🖼️ ہیرو سیکشن کا بیک گراؤنڈ (اختیاری)": "🖼️ Hero Section Background (Optional)",
  "اگر آپ چاہیں تو ہیرو کے پس منظر میں ہلکی سی تصویر لگا سکتے ہیں — ٹیکسٹ بالکل واضح رہے گا۔": "You can add a light image to the hero background if you like — the text stays fully clear.",
  "تصویر کی شفافیت / ہلکا پن —": "Image Transparency / Lightness —",
  "💾 بیک گراؤنڈ لگائیں": "💾 Apply Background",
  "🎨 موجودہ بیک گراؤنڈ ایڈٹ کریں": "🎨 Edit Existing Background",
  "🗑 بیک گراؤنڈ ہٹائیں": "🗑 Remove Background",
  "زیادہ شفافیت = تصویر ہلکی، کم شفافیت = تصویر نمایاں۔": "More transparency = lighter image, less transparency = clearer image.",
  "💾 تمام تبدیلیاں محفوظ کریں": "💾 Save All Changes",
  "✏️ صفحے پر براہِ راست ایڈٹ موڈ": "✏️ Direct Edit Mode on Page",
  "لاگ آؤٹ": "Log Out",
  "مثلاً: سولر فین": "e.g. Solar Fan",
  "مثلاً: سولر سامان": "e.g. Solar Goods",
  "مثلاً: عیدالفطر مبارک 2026": "e.g. Eid-ul-Fitr Mubarak 2026",
  "مثلاً: عید میلے میں ہمارے اسٹال کی تصویر": "e.g. Our stall image at the Eid fair",
  "مثلاً: ہول سیل پارٹنرز": "e.g. Wholesale Partners",
  "کارڈ کی تفصیل...": "Card details...",
  "مثلاً: محمد علی": "e.g. Muhammad Ali",
  "مثلاً: 12 سال": "e.g. 12 years",
  "مثلاً: وائرنگ، فن، لائٹنگ، پینل ورک": "e.g. Wiring, fan, lighting, panel work",
  /* ---- 📊 اونر ڈیش بورڈ ---- */
  "اونر / سپر ایڈمن ڈیش بورڈ": "Owner / Super Admin Dashboard",
  "پینڈنگ درخواستیں منظوری یا مسترد کریں، ٹریفک چارٹ دیکھیں اور لوگو تبدیل کریں۔": "Approve or reject pending requests, view the traffic chart and change the logo.",
  "کل مصنوعات": "Total Products",
  "پینڈنگ درخواستیں": "Pending Requests",
  "منظور شدہ": "Approved",
  "آج کی وزٹس": "Today's Visits",
  "کل وزٹس": "Total Visits",
  "📊 ٹریفک چارٹ": "📊 Traffic Chart",
  "روزانہ (14 دن)": "Daily (14 days)",
  "ہفتہ وار (8 ہفتے)": "Weekly (8 weeks)",
  "ماہانہ (12 ماہ)": "Monthly (12 months)",
  "سالانہ (5 سال)": "Yearly (5 years)",
  "⚙️ مکمل سیٹنگز": "⚙️ Complete Settings",
  "ٹیکسٹ، پاس ورڈ، قیمت، نمبر، رنگ، کارڈ، دکان کے اوقات — سب کچھ یہاں سے تبدیل کریں۔": "Text, password, price, number, color, card, shop hours — change everything from here.",
  "✏️ صفحے پر ایڈٹ موڈ": "✏️ Edit Mode on Page",
  "⏳ پینڈنگ اپروول درخواستیں": "⏳ Pending Approval Requests",
  "چیف ایگزیکیوٹو یا مینیجر کی ہر تبدیلی (متن / تصویر) یہاں نظرِ ثانی کے لیے آتی ہے — ایک کلک سے منظور کریں تو وہ گاہکوں کو لائیو نظر آ جائے گی۔": "Every change by the Chief Executive or Manager (text / image) comes here for review — approve with one click and it goes live for customers.",
  "کوئی درخواست موجود نہیں۔": "No requests found.",
  "💾 خودکار بیک اپ": "💾 Automatic Backup",
  "ہر منظور شدہ تبدیلی کا خودکار ریکارڈ (بیک اپ فائل) تیار ہوتا ہے — ڈاؤن لوڈ کر کے محفوظ رکھیں۔": "An automatic record (backup file) of every approved change is prepared — download and keep it safe.",
  "ابھی کوئی بیک اپ نہیں — کوئی تبدیلی منظور ہوتے ہی خودکار بیک اپ بنے گا۔": "No backup yet — a backup is created automatically as soon as a change is approved.",
  "⬇️ بیک اپ فائل ڈاؤن لوڈ کریں": "⬇️ Download Backup File",
  "🐞 باگ نوٹیفکیشنز": "🐞 Bug Notifications",
  "ویب سائٹ میں آنے والے کسی بھی ایرر یا مسئلے کی فوری اطلاع یہاں ملتی ہے تاکہ وہ جلد حل کیا جا سکے۔": "Get instant notice of any error or issue on the website here so it can be fixed quickly.",
  "✅ کوئی باگ نوٹیفکیشن نہیں — ویب سائٹ بالکل درست چل رہی ہے۔": "✅ No bug notifications — the website is running perfectly.",
  "🖼️ لوگو تبدیل کریں": "🖼️ Change Logo",
  "لوگو محفوظ کریں": "Save Logo",
  "🎨 موجودہ لوگو ایڈٹ کریں": "🎨 Edit Existing Logo",
  "ڈیفالٹ لوگو بحال کریں": "Restore Default Logo",
  /* ---- 🛠 انتظامیہ پینل (اسٹاف) ---- */
  "انتظامیہ پینل": "Management Panel",
  "چیف ایگزیکیوٹو اور مینیجر یہاں": "Chief Executive and Manager here",
  "متن": "text",
  "اور": "and",
  "تصویر": "image",
  "کی تبدیلی کی": " change",
  "درخواست": "request",
  "بھیج سکتے ہیں، اور": " can send, and ",
  "فوراً تبدیل کر سکتے ہیں۔": " can change immediately.",
  "متن / تصویر": "Text / Image",
  "🕐 دکان کے اوقات": "🕐 Shop Hours",
  "میری درخواستیں": "My Requests",
  "📊 ویزیٹر چارٹ": "📊 Visitor Chart",
  "پروڈکٹ منتخب کریں": "Select Product",
  "کیا تبدیلی کرنی ہے؟": "What change do you want to make?",
  "متن (پروڈکٹ کا نام)": "Text (Product Name)",
  "نیا متن / تصویر کا لنک": "New text / image link",
  "درخواست جمع کریں (پینڈنگ اپروول)": "Submit Request (Pending Approval)",
  "ڈویلپر کے لیے تبدیلی فوراً لائیو ہوگی۔ CEO/Manager کی تبدیلی": "Developer's changes go live instantly. CEO/Manager changes",
  "ڈویلپر اپروول": "Developer approval",
  "کے بعد لائیو ہوگی۔": " go live after.",
  "چھٹیوں / تہواروں کے دن منتخب کریں": "Select holiday / festival days",
  "✅ محفوظ کریں": "✅ Save",
  "گاہکوں کی وزٹس کا چارٹ — روزانہ، ہفتہ وار، ماہانہ اور سالانہ۔": "Chart of customer visits — daily, weekly, monthly and yearly.",
  /* ---- 🚨 ہنگامی کنٹرول ---- */
  "🚨 ہنگامی تصویر / ویڈیو (ویبسائٹ کھلنے سے پہلے)": "🚨 Emergency Image / Video (before the website opens)",
  "آن کریں تو ہر گاہک کو ویب سائٹ سے پہلے یہ تصویر یا ویڈیو دکھے گی (ایک وقت میں ایک)۔": "When ON, every customer sees this image or video before the website (one at a time).",
  "آن / آف": "ON / OFF",
  "ویڈیو": "Video",
  "🖼️ تصویر منتخب کریں": "🖼️ Select Image",
  "🎬 ویڈیو منتخب کریں": "🎬 Select Video",
  "ویڈیو لنک (URL)": "Video Link (URL)",
  "نوٹ: بڑی ویڈیو فائل سے ویب سائٹ سست ہو سکتی ہے۔ بہتر ہے ویڈیو لنک استعمال کریں۔": "Note: A large video file can slow the website. It is better to use a video link.",
  "✅ محفوظ کریں (لائیو)": "✅ Save (Live)",
  "ہٹائیں": "Remove",
  /* ---- 🔔 ٹوسٹ (Snackbar) پیغامات ---- */
  "یہ صرف مینجمنٹ کے لیے ہے!": "This is for management only!",
  "تصویر لوڈ نہیں ہو سکی!": "Image could not be loaded!",
  "تصویر منتخب ہو گئی — اب 'محفوظ کریں (لائیو)' دبائیں۔": "Image selected — now press 'Save (Live)'.",
  "ویڈیو فائل بڑی ہے (2.5MB سے زیادہ). براہ کرم ویڈیو لنک (URL) استعمال کریں۔": "Video file is too large (over 2.5MB). Please use a video link (URL).",
  "ویڈیو منتخب ہو گئی — اب 'محفوظ کریں (لائیو)' دبائیں۔": "Video selected — now press 'Save (Live)'.",
  "ویڈیو لوڈ نہیں ہو سکی!": "Video could not be loaded!",
  "پہلے ویڈیو منتخب کریں یا ویڈیو لنک دیں!": "Select a video or enter a video link first!",
  "پہلے تصویر منتخب کریں!": "Select an image first!",
  "✅ ہنگامی نوٹس محفوظ ہو گیا — فوری طور پر لائیو۔": "✅ Emergency notice saved — live immediately.",
  "ہنگامی نوٹس ہٹا دیا گیا۔": "Emergency notice removed.",
  "ایڈٹ موڈ صرف اونر کے لیے ہے!": "Edit mode is for the owner only!",
  "✏️ ایڈٹ موڈ: ٹیکسٹ بدلیں یا 🎨 سائز/ڈیزائن موڈ سے باکس بڑا-چھوٹا کریں": "✏️ Edit mode: change text or resize boxes with the 🎨 size/design mode",
  "لاگ آؤٹ ہو گیا — تبدیلیاں منسوخ کر دی گئیں۔": "Logged out — changes were cancelled.",
  "✅ واپس لایا گیا — ✅ محفوظ کریں پر تصدیق ہو جائے گا": "✅ Reverted — it will be confirmed when you press ✅ Save",
  "پہلے کوئی باکس یا لائن منتخب کریں، پھر ✏️ متن بدلیں دبائیں!": "Select a box or line first, then press ✏️ Edit Text!",
  "✏️ متن بدلیں — مکمل ہونے پر ✅ محفوظ کریں دبائیں": "✏️ Edit text — press ✅ Save when done",
  /* ---- ✏️ ایڈٹ موڈ بار ---- */
  "✏️ ایڈٹ موڈ: کسی بھی ٹیکسٹ پر کلک کر کے بدلیں — جو بھی صفحے پر موجود ہے قابلِ ایڈٹ ہے": "✏️ Edit mode: click any text to change it — everything on the page is editable",
  "🎨 ڈیزائن موڈ: کسی باکس/کارڈ پر کلک کر کے سائز، جگہ، فونٹ بدلیں — یا کھینچ کر جگہ ہٹائیں": "🎨 Design mode: click any box/card to change size, position, font — or drag to move it",
  "🔀 ترتیب موڈ: کسی سیکشن یا کارڈ کو پکڑ کر کھینچیں — یا منتخب کر کے ⬆️⬇️ بٹن دبائیں": "🔀 Arrange mode: drag any section or card — or select it and press the ⬆️⬇️ buttons",
  "📝 ٹیکسٹ": "📝 Text",
  "🎨 سائز / ڈیزائن / جگہ": "🎨 Size / Design / Position",
  "🔀 ترتیب / حرکت": "🔀 Arrange / Move",
  "❌ منسوخ": "❌ Cancel",
  "کسی سیکشن یا کارڈ پر کلک کر کے منتخب کریں": "Click any section or card to select it",
  "⬆️ اوپر": "⬆️ Up",
  "⬇️ نیچے": "⬇️ Down",
  "منتخب:": "Selected:",
  "🎨 ڈیزائن موڈ: کسی باکس/کارڈ پر کلک کریں": "🎨 Design mode: click any box/card",
  "🎨 ڈیزائن موڈ: کسی بھی باکس/کارڈ پر ڈبل کلک کریں — ڈیزائن پینل کھل جائے گا": "🎨 Design mode: double-click any box/card to open the design panel",
  "🎨 Design mode: double-click any box/card to open the design panel": "🎨 Design mode: double-click any box/card to open the design panel",
  "🔀 ترتیب موڈ: سیکشن یا کارڈ پکڑ کر کھینچیں": "🔀 Reorder mode: drag a section or card",
  "📍 جگہ بدلی — ✅ محفوظ کریں دبائیں": "📍 Position changed — press ✅ Save",
  "کارٹ میں شامل ہو گیا: ": "Added to cart:",
  "پہلے کارٹ میں کچھ شامل کریں!": "Add something to the cart first!",
  "تصویر شامل کرنے کے لیے پہلے انتظامیہ کے طور پر لاگ ان کریں!": "Log in as management first to add an image!",
  "موقع / عنوان لکھنا لازمی ہے!": "Occasion / title is required!",
  "تصویر اپ لوڈ کریں یا لنک دیں!": "Upload an image or paste a link!",
  "📸 تصویر شامل ہو گئی — عنوان: ": "📸 Image added — title:",
  "عنوان خالی نہیں ہو سکتا!": "Title cannot be empty!",
  "✏️ عنوان بدل دیا گیا۔": "✏️ Title changed.",
  "🗑 تصویر حذف ہو گئی۔": "🗑 Image deleted.",
  "کارڈ کا عنوان لازمی ہے!": "Card title is required!",
  "کارڈ کی تفصیل لازمی ہے!": "Card details are required!",
  "✏️ ڈیلر کارڈ اپ ڈیٹ ہو گیا۔": "✏️ Dealer card updated.",
  "🤝 نیا ڈیلر کارڈ شامل ہو گیا۔": "🤝 New dealer card added.",
  "🗑 ڈیلر کارڈ حذف ہو گیا۔": "🗑 Dealer card deleted.",
  "یہ صرف ویب ڈویلپر / اونر کے لیے ہے!": "This is for the Web Developer / owner only!",
  "کاریگر کا نام لازمی ہے!": "Electrician name is required!",
  "رابطہ نمبر لازمی ہے!": "Contact number is required!",
  "✏️ کاریگر اپ ڈیٹ ہو گیا۔": "✏️ Electrician updated.",
  "🛠 نیا کاریگر شامل ہو گیا۔": "🛠 New electrician added.",
  "🗑 کاریگر حذف ہو گیا۔": "🗑 Electrician deleted.",
  "تصویر ایڈٹ صرف انتظامیہ کے لیے ہے!": "Image editing is for management only!",
  "✅ پروڈکٹ کی تصویر اپ ڈیٹ ہو گئی۔": "✅ Product image updated.",
  "✅ ڈیلر کارڈ کی تصویر اپ ڈیٹ ہو گئی۔": "✅ Dealer card image updated.",
  "✅ کیٹیگری کی تصویر اپ ڈیٹ ہو گئی۔": "✅ Category image updated.",
  "✅ تصویر اپ ڈیٹ ہو گئی۔": "✅ Image updated.",
  "✅ کاریگر کی تصویر اپ ڈیٹ ہو گئی۔": "✅ Electrician image updated.",
  "✅ آئیکن کی تصویر بدل دی گئی۔": "✅ Icon image changed.",
  "📤 تصویر کی تبدیلی درخواست جمع — ویب ڈویلپر کی اپروول کے بعد لائیو ہوگی۔": "📤 Image change request submitted — it will go live after the Web Developer's approval.",
  "ابھی کوئی بیک اپ موجود نہیں!": "No backup exists yet!",
  "⬇ بیک اپ فائل ڈاؤن لوڈ ہو گئی۔": "⬇ Backup file downloaded.",
  "ڈاؤن لوڈ نہیں ہو سکی — دوبارہ کوشش کریں۔": "Download failed — please try again.",
  "کیٹیگری کا نام لازمی ہے!": "Category name is required!",
  "🗂 نئی کیٹیگری شامل ہو گئی — نیا کارڈ نظر آئے گا۔": "🗂 New category added — a new card will appear.",
  "نام خالی نہیں ہو سکتا!": "Name cannot be empty!",
  "✏️ کیٹیگری اپ ڈیٹ ہو گئی۔": "✏️ Category updated.",
  "کم از کم ایک کیٹیگری رہنی چاہیے!": "At least one category must remain!",
  "🗑 کیٹیگری حذف ہو گئی۔": "🗑 Category deleted.",
  "کوئی تصویر موجود نہیں!": "No image available!",
  "⬇ تصویر ڈاؤن لوڈ ہو گئی۔": "⬇ Image downloaded.",
  "تصویر نئی ٹیب میں کھل گئی — وہاں سے محفوظ کریں۔": "Image opened in a new tab — save it from there.",
  "لاگ آؤٹ ہو گیا — تمام انتظامی کنٹرولز بند ہو گئے۔": "Logged out — all management controls are closed.",
  "تصویر 5MB سے چھوٹی ہونی چاہیے!": "Image must be smaller than 5MB!",
  "نام اور درست نئی قیمت لازمی ہے!": "Name and a valid new price are required!",
  "✅ محفوظ ہو گیا — رعایت ": "✅ Saved — discount",
  "% اب کارڈ پر نظر آئے گی۔": "% will now appear on the card.",
  "📤 درخواست جمع — پینڈنگ اپروول میں ہے (": "📤 Request submitted — pending approval (",
  "% رعایت)۔": "% discount).",
  "نئی معلومات لازمی ہیں!": "New details are required!",
  "درخواست جمع ہو گئی — پینڈنگ اپروول میں ہے۔": "Request submitted — it is pending approval.",
  "کھلنے اور بند ہونے کا وقت لازمی ہے!": "Opening and closing times are required!",
  "🕐 اوقات محفوظ — اب سب لوگوں کے لیے لائیو ہیں۔": "🕐 Hours saved — now live for everyone.",
  "📤 اوقات کی درخواست جمع ہو گئی — ڈویلپر کی اپروول کے بعد لائیو ہوگی۔": "📤 Hours request submitted — it will go live after the Developer's approval.",
  "پہلے تاریخ منتخب کریں!": "Select a date first!",
  "صرف اونر منظوری دے سکتا ہے!": "Only the owner can approve!",
  "پروڈکٹ نہیں ملی!": "Product not found!",
  "قیمت درست نہیں!": "Price is not valid!",
  "منتخب آئٹم نہیں ملا!": "Selected item not found!",
  "✅ درخواست منظور ہو گئی — تبدیلی ویب سائٹ پر محفوظ ہو گئی۔": "✅ Request approved — the change is saved on the website.",
  "صرف اونر درخواست مسترد کر سکتا ہے!": "Only the owner can reject a request!",
  "❌ درخواست مسترد کر دی گئی۔": "❌ Request rejected.",
  "پہلے لوگو کی فائل منتخب کریں!": "Select the logo file first!",
  "لوگو فائل 1.5MB سے چھوٹی ہونی چاہیے!": "Logo file must be smaller than 1.5MB!",
  "✅ نیا لوگو محفوظ ہو گیا!": "✅ New logo saved!",
  "ڈیفالٹ لوگو بحال ہو گیا۔": "Default logo restored.",
  "یہ سیٹنگز صرف انتظامیہ کے لیے ہیں!": "These settings are for management only!",
  "💾 تمام سیٹنگز محفوظ ہو گئیں!": "💾 All settings saved!",
  "نام اور درست قیمت لازمی ہے!": "Name and a valid price are required!",
  "✅ پروڈکٹ شامل ہو گیا — رعایت ": "✅ Product added — discount",
  "🗑 پروڈکٹ حذف ہو گیا۔": "🗑 Product deleted.",
  "براہِ کرم نام اور پیغام لکھیں!": "Please enter a name and message!",
  "آپ کا پیغام تیار ہو گیا — واٹس ایپ پر بھیج دیں۔": "Your message is ready — send it on WhatsApp.",
  "خوش آمدید، ": "Welcome,",
  "❌ ایڈٹ موڈ بند — تبدیلیاں منسوخ۔": "❌ Edit mode closed — changes cancelled.",
  "ڈیفالٹ رنگ منتخب ہو گئے — محفوظ کریں۔": "Default colors selected — save them.",
  "❌ تبدیلیاں منسوخ کر دی گئیں۔": "❌ Changes cancelled.",
  "پہلے سیٹنگز → فونٹ ڈیزائن میں فونٹ اپ لوڈ کریں!": "Upload a font in Settings → Font Design first!",
  "⬆️ ترتیب اوپر ہو گئی": "⬆️ Moved up",
  "⬇️ ترتیب نیچے ہو گئی": "⬇️ Moved down",
  "↩️ یہ عنصر ڈیفالٹ پر آ گیا — ✅ محفوظ کریں دبائیں": "↩️ This element is back to default — press ✅ Save",
  "🙈 چھپا دیا گیا — نیچے کی فہرست سے واپس لایا جا سکتا ہے": "🙈 Hidden — you can bring it back from the list below",
  "🗑️ حذف کر دیا گیا — گاہکوں کو نظر نہیں آئے گا (واپس لانا ہو تو نیچے سے)": "🗑️ Deleted — customers will not see it (restore it from below if needed)",
  "📍 پینل واپس اپنی ڈیفالٹ جگہ پر۔": "📍 Panel back to its default place.",
  "✖ ایڈٹ منسوخ۔": "✖ Edit cancelled.",
  "یہ صرف اونر کے لیے ہے!": "This is for the owner only!",
  "🗑 بیک گراؤنڈ ہٹا دیا گیا۔": "🗑 Background removed.",
  "فائل بہت بڑی ہے — 2MB سے کم کی فائل منتخب کریں!": "File is too large — select a file under 2MB!",
  "🗑 اپ لوڈ شدہ فونٹ ہٹا دی گئی۔": "🗑 Uploaded font removed.",
  "پہلے بیک گراؤنڈ لگائیں!": "Apply a background first!",
  "✅ بیک گراؤنڈ اپ ڈیٹ ہو گیا۔": "✅ Background updated.",
  "پہلے تصویر اپ لوڈ یا لنک دیں!": "Upload an image or paste a link first!",
  "پہلے کسی سیکشن یا کارڈ پر کلک کر کے منتخب کریں!": "Click a section or card to select it first!",
  "✅ ترتیب بدل گئی اور محفوظ ہو گئی": "✅ Order changed and saved",
  "🖼️ تصویر لوڈ ہو گئی — ایڈٹ کریں": "🖼️ Image loaded — edit it",
  "تصویر لوڈ نہیں ہو سکی — دوسری فائل آزمائیں۔": "Image could not be loaded — try another file.",
  "براہِ کرم تصویر کی فائل منتخب کریں!": "Please select an image file!",
  "تصویر 8MB سے چھوٹی ہونی چاہیے!": "Image must be smaller than 8MB!",
  "فائل پڑھی نہیں جا سکی۔": "The file could not be read.",
  "پہلے تصویر اپ لوڈ یا منتخب کریں!": "Upload or select an image first!",
  "تصویر محفوظ نہیں ہو سکی — دوبارہ کوشش کریں۔": "Image could not be saved — please try again.",
  "✅ تصویر تیار ہے — اب تبدیلیاں محفوظ کریں": "✅ Image is ready — now save your changes",
  "🇵🇰 پاکستان زندہ باد!": "🇵🇰 Long live Pakistan!",

  /* ---- 🎨 ڈیزائن پینل (تمام لیبل، گروپ، بٹن، آپشنز، نوٹس) ---- */
  "ڈیزائن پینل": "Design Panel",
  "✋ ہیڈر کو کھینچ کر پینل کہیں بھی رکھیں — جگہ محفوظ رہے گی": "✋ Drag the header to move the panel anywhere — position is saved",
  "پینل کی جگہ ری سیٹ کریں": "Reset panel position",
  "کسی بھی باکس یا کارڈ پر کلک کریں — پھر نیچے سائز، جگہ، فونٹ بدلیں": "Click any box or card — then change size, position, font below",
  "کسی بھی چیز پر ڈبل کلک کریں — ڈیزائن پینل یہاں کھلے گا": "Double-click any item to open the design panel here",
  "والد عنصر": "Parent element",
  "⬆️ باہر": "⬆️ Parent",
  "اسی عنصر کو منتخب کریں": "Select this exact element",
  "🎯 یہی عنصر": "🎯 This element",
  "منتخب عنصر کا متن بدلیں": "Edit selected element's text",
  "✏️ متن بدلیں": "✏️ Edit text",
  "یہ عنصر ڈیفالٹ پر لاؤں": "Reset this element to default",
  "↩️ ری سیٹ": "↩️ Reset",
  "📐 سائز اور گولائی": "📐 Size & Corners",
  "سائز (چھوٹا / بڑا)": "Size (small / large)",
  "چوڑائی": "Width",
  "اونچائی": "Height",
  "گولائی (کونے)": "Corners (radius)",
  "اندرونی خالی (پیڈنگ)": "Inner space (padding)",
  "بارڈر چوڑائی": "Border width",
  "بارڈر رنگ": "Border color",
  "📍 جگہ تبدیلی": "📍 Position",
  "بائیں / دائیں": "Left / Right",
  "⬆️ ترتیب اوپر": "⬆️ Move up",
  "⬇️ ترتیب نیچے": "⬇️ Move down",
  "✋ کارڈ کو کھینچ کر بھی جگہ بدل سکتے ہیں": "✋ You can also drag the card to move it",
  "📝 لائینیں (ہر لائن الگ الگ منتخب کریں)": "📝 Lines (select each line separately)",
  "کسی لائن پر کلک کریں تو سائز، جگہ، رنگ، فونٹ صرف اسی لائن پر لگے گا۔ \"⬆️ باہر\" سے واپس باکس پر جائیں۔": "Click a line to apply size, position, color and font to that line only. Use \"⬆️ Parent\" to go back to the box.",
  "اس باکس میں الگ الگ لائنیں موجود نہیں — نیچے \"✏️ متن بدلیں\" سے متن بدلیں، یا \"🎯 یہی عنصر\" سے براہِ راست لائن منتخب کریں۔": "This box has no separate lines — use \"✏️ Edit text\" below to change text, or \"🎯 This exact element\" to select a line directly.",
  "🔤 فونٹ ڈیزائن": "🔤 Font Design",
  "فونٹ فیملی": "Font family",
  "ڈیفالٹ": "Default",
  "اردو نستعلیق": "Urdu Nastaliq",
  "اردو سادہ": "Urdu Simple",
  "انگریزی سیرف": "English Serif",
  "انگریزی سنس": "English Sans",
  "میری اپ لوڈ فونٹ": "My uploaded font",
  "فونٹ سائز": "Font size",
  "لائنوں کے درمیان فاصلہ": "Line spacing",
  "فونٹ وزن": "Font weight",
  "نارمل": "Normal",
  "نیم بولد": "Semi bold",
  "بولڈ": "Bold",
  "بہت بولد": "Extra bold",
  "ٹیکسٹ رنگ": "Text color",
  "پس منظر": "Background",
  "➡️ راست": "➡️ Right",
  "↔️ درمیان": "↔️ Center",
  "⬅️ بائیں": "⬅️ Left",
  "👁️ ظاہر / چھپا / حذف": "👁️ Show / Hide / Delete",
  "🙈 چھپائیں": "🙈 Hide",
  "🗑️ حذف کریں": "🗑️ Delete",
  "چھپائیں/حذف کرنے پر وہ حصہ گاہکوں کو نظر نہیں آئے گا۔ نیچے سے واپس لایا جا سکتا ہے۔": "Hidden/deleted parts will not be visible to customers. You can restore them from below.",
  "🗑️ چھپی ہوئی / حذف شدہ اشیاء": "🗑️ Hidden / deleted items",
  "واپس لائیں": "Restore",
  "📍 جگہ بدلی — ✅ محفوظ کریں دبائیں": "📍 Position changed — press ✅ Save",
  "✅ واپس لایا گیا — ✅ محفوظ کریں پر تصدیق ہو جائے گا": "✅ Restored — it will be confirmed when you press ✅ Save",
  "پہلے کوئی باکس یا لائن منتخب کریں، پھر ✏️ متن بدلیں دبائیں!": "Select a box or line first, then press ✏️ Edit text!",
  "🟧 بارڈر چوڑائی 2px کر دی — سلائیڈر سے اور موٹا/پتلا کریں": "🟧 Border width set to 2px — use the slider to make it thicker or thinner",
  /* اردو موڈ میں صارف کے محفوظ شدہ انگلش متن (تصاویر میں دکھائی گئی جگہیں) */
  "محفوظ، پائیدار برقی وائرنگ جو ہر عمارت میں مضبوط بجلی کی فراہمی کے لیے بنائی گئی ہے۔": "Safe, durable electrical wiring built for strong power flow in every building.",
  "خوبصورت، بجلی بچانے والی کمرہ ٹھنڈک جو تیز ہوا اور پرسکون روزمرہ آرام دیتی ہے۔": "Stylish, energy-saving room cooling offering strong airflow and quiet everyday comfort.",
  "قابلِ اعتماد پاور سوئچز جو گھریلو وائرنگ کو خطرناک اوورلوڈ اور اچانک خرابیوں سے بچاتے ہیں۔": "Trusted power switches shielding home wiring from dangerous overloads and sudden faults.",
  "محفوظ، دیرپا گھریلو وائرنگ فٹنگز جو روزمرہ کمرے کے مضبوط رابطوں کے لیے بنائی گئی ہیں۔": "Safe, long-lasting household wiring fittings built for strong, everyday room connections.",
  "جھومر (فانوس)": "Chandelier (Fanoos)",
  "ہولڈرز": "Holders",
  "عمران بھٹی": "Imran Bhatti",
  "عبدالجبار": "Abdul Jabbar",
  "مہارتیں: وائرنگ، مینٹیننس، سرکٹ انسٹالیشن، ونڈنگ، ریپئر": "Skills: Wiring, Maintenance, Circuit Installation, Winding, Repair",
  "مہارتیں:  وائرنگ، مینٹیننس، سرکٹ انسٹالیشن، ونڈنگ، ریپئر": "Skills:  Wiring, Maintenance, Circut Installation, Winding, Repair",
  "مہارتیں: سنگل وائرنگ، سرکٹ انسٹالیشن، فالٹ فائنڈنگ، موٹر ونڈنگ، ریپئرنگ": "Skills: Single Wiring, Circuit Installation, Fault-finding, Motor Winding, Repairing",
  "وائرنگ، مینٹیننس، سرکٹ انسٹالیشن، ونڈنگ، ریپئر": "Wiring, Maintenance, Circuit Installation, Winding, Repair",
  "وائرنگ، مینٹیننس، سرکٹ انسٹالیشن، ونڈنگ، ریپئر (غلط املا)": "Wiring, Maintenance, Circut Installation, Winding, Repair",
  "سنگل وائرنگ، سرکٹ انسٹالیشن، فالٹ فائنڈنگ، موٹر ونڈنگ، ریپئرنگ": "Single Wiring, Circuit Installation, Fault-finding, Motor Winding, Repairing",
  "تجربہ: 30 سال": "Experience: 30",
  "تجربہ: 35 سال": "Experience: 35 years",
  "عید الفطر": "Eid Al Fitar",
  "بزنس کمیونٹی ممبران، قلعہ دیدار سنگھ": "Business Community Members, Qila Didar Singh",
  /* لائک/ڈس لائک بٹن کے لیے درست ترجمہ */
  "👍 لائک": "👍 Like",
  "👎 ڈس لائیک": "👎 Dislike"
};

/* الفاظ کے لیے الگ لغت — جملے کے درمیان بقایا الفاظ بھی انگلش میں بدلیں */
const WORD_DICT = {
  "ویب": "Web",
  "ڈویلپر": "Developer",
  "چیف": "Chief",
  "ایگزیکیوٹو": "Executive",
  "مینیجر": "Manager",
  "عام": "regular",
  "گاہکوں": "customers",
  "صارف": "User",
  "پاس ورڈ": "Password",
  "غلط": "Invalid",
  "ڈیمو": "Demo",
  "اشارے": "hints",
  "کے": "of",
  "لیے": "for",
  "ہے۔": "is.",
  "کلید": "key",
  "نیز": "Note",
  "تھوک": "Wholesale",
  "پرچون": "Retail",
  "ہول سیل": "Wholesale",
  "تھوک اور پرچون": "Wholesale & Retail",
  "ہول سیل اور پرچون": "Wholesale & Retail",
  "ڈیلر شپ": "Dealership",
  "ہاں": "",
  "قسم": "kind",
  "لاگو": "applies",
  "ہوگی": "",
  "نہیں": "not",
  "سیلنٹر": "Cylinder",
  "فین": "Fan",
  "وال": "Wall",
  "ایل ایڈی": "LED",
  "وائر": "Wire",
  "میٹر": "meter",
  "ڈیفیوگیشن": "Dehumidifier",
  "ہیٹر": "Heater",
  "کلو وات": "kW",
  "مونو بورڈ": "Mono Board",
  "باکس": "Gang",
  "ایگزاسٹ": "Exhaust",
  "ایئر کولر": "Air Cooler",
  "پائپ": "Pipe",
  "پاور": "Power",
  "پن": "Pin",
  "لائٹنگ": "Lighting",
  "ورک": "Work",
  "سسٹم": "System",
  "ایمرجنسی": "Emergency",
  "فٹنگ": "Fitting",
  "ریٹیل": "Retail",
  "پارٹنرز": "Partners",
  "پارٹنر": "Partner",
  "پارٹنر شپ": "partnership",
  "خریداروں": "buyers",
  "دکانوں": "shops",
  "باقاعدہ": "formal",
  "منفرد": "exclusive",
  "سہولیت": "facility",
  "سہولت": "facility",
  "خاص": "Special",
  "کام": "work",
  "بلب": "Bulb",
  "پینل": "Panel",
  "سوئچ": "Switch",
  "بورڈ": "Board",
  "نلی": "Pipe",
  "انچ": "inch",
  "وات": "Watt",
  "لیٹر": "Liter",
  "ڈولی": "Braided",
  "خانے": "Gang",
  "نمائندگی": "Dealership",
  "زمرہ جات": "Categories",
  "کیٹیگریز": "Categories",
  "کیٹیگری": "Category",
  "خصوصی": "Special",
  "پیشکشیں": "Offers",
  "آفرز": "Offers",
  "برقی": "Electrical",
  "روشنی": "Lights",
  "روشنیاں": "Lights",
  "تار کشی": "Wiring",
  "گھریلو": "home",
  "آلات": "appliances",
  "سوالات": "Questions",
  "آراء": "Feedback",
  "فیڈ بیک": "Feedback",
  "ضمانت": "Guarantee",
  "پرانی": "old",
  "نئی": "new",
  "ڈالیں": "Add",
  "کارٹ": "Cart",
  "خصوصیات": "Features",
  "اور": "and",
  "کی": "of",
  "کے": "of",
  "کا": "of",
  "کو": "to",
  "میں": "in",
  "پر": "on",
  "سے": "from",
  "لیے": "for",
  "ہے": "is",
  "ہیں": "are",
  "یہ": "this",
  "وہ": "that",
  "نمبر": "No.",
  "سال": "years",
  "تجربہ": "Experience",
  "قابلیت": "Skills",
  "مہارت": "Skill",
  "دکان": "Shop",
  "نام": "Name",
  "لکھیں": "enter",
  "قیمت": "Price",
  "تصویر": "Image",
  "رابطہ": "Contact",
  "کال": "Call",
  "واٹس": "WhatsApp",
  "ایپ": "App",
  "سامان": "Goods",
  "الیکٹرک": "Electric",
  "الیکٹریشن": "Electrician",
  "کاریگر": "Worker",
  "کاریگرز": "Electricians",
  "مرمت": "Repair",
  "وائرنگ": "Wiring",
  "پینل": "Panel",
  "پنکھے": "Fans",
  "لائٹس": "Lights",
  "ہوم": "Home",
  "اپلائنسز": "Appliances",
  "سوئچز": "Switches",
  "پلگ": "Plugs",
  "کولنگ": "Cooling",
  "چائینہ": "China",
  "گارنٹی": "Guarantee",
  "وارنٹی": "Warranty",
  "رعایت": "Discount",
  "قیمتوں": "Prices",
  "ریٹس": "Rates",
  "ریٹ": "Rate",
  "فی": "per",
  "ہمارے": "Our",
  "ہماری": "Our",
  "آپ": "you",
  "کے": "of",
  "ساتھ": "with",
  "بغیر": "without",
  "کسی": "any",
  "تمام": "all",
  "نو": "new",
  "بڑی": "Large",
  "دیکھیں": "View",
  "کریں": "",
  "شامل": "Add",
  "محفوظ": "Save",
  "ایڈٹ": "Edit",
  "حذف": "Delete",
  "کلک": "click",
  "دستیاب": "available",
  "نہیں": "not",
  "بھی": "also",
  "کوئی": "any",
  "کرنے": "doing",
  "کیا": "",
  "بلکل": "absolutely",
  "زیادہ": "more",
  "کم": "less",
  "پہلے": "first",
  "بعد": "after",
  "آج": "today",
  "کل": "Total",
  "اختیار": "Option",
  "قیمتیں": "Prices",
  "والوں": "buyers",
  "کے لیے": "for",
  "ہیں": "are",
  "ہے": "is",
  "دی": "",
  "جاتی": "",
  "مل": "get",
  "سکے": "",
  "تاکہ": "so that",
  "صارفین": "customers",
  "بعض": "some",
  "کسی": "any",
  "یہاں": "here",
  "وہاں": "there",
  "کب": "when",
  "کیسے": "how",
  "کیوں": "why",
  "کون": "who",
  "یا": "or",
  "لیکن": "but",
  "پھر": "then",
  "اب": "now",
  "ابھی": "now",
  "صبح": "morning",
  "رات": "night",
  "شام": "evening",
  "دوپہر": "afternoon",
  "وقت": "time",
  "دن": "day",
  "ہفتے": "week",
  "ماہ": "month",
  "سالانہ": "yearly",
  "روزانہ": "daily",
  "ہفتہ وار": "weekly",
  "ماہانہ": "monthly",
  "تک": "till",
  "جلد": "soon",
  "ضرور": "must",
  "بلکہ": "rather",
  "روپے": "Rs.",
  "فی": "per",
  "ہو": "is",
  "گیا": "",
  "گئی": "",
  "کی": "of",
  "کے": "of",
  "کا": "of",
  "کو": "to",
  "پر": "on",
  "سے": "from",
  "اور": "and",
  "نے": "",
  "اونر / سپر ایڈمن ڈیش بورڈ": "Owner / Super Admin Dashboard",
  "انتظامیہ پینل": "Management Panel",
  "انتظامیہ لاگ ان": "Management Login",
  "⚙️ مکمل سیٹنگز": "⚙️ Full Settings",
  "⚙️ سیٹنگز کھولیں": "⚙️ Open Settings",
  "✏️ صفحے پر ایڈٹ موڈ": "✏️ Page Edit Mode",
  "⏳ پینڈنگ اپروول درخواستیں": "⏳ Pending Approval Requests",
  "💾 خودکار بیک اپ": "💾 Auto Backup",
  "📊 ٹریفک چارٹ": "📊 Traffic Chart",
  "پینڈنگ درخواستیں": "Pending Requests",
  "میری درخواستیں": "My Requests",
  "متن / تصویر": "Text / Image",
  "🕐 دکان کے اوقات": "🕐 Shop Hours",
  "روزانہ (14 دن)": "Daily (14 days)",
  "ہفتہ وار (8 ہفتے)": "Weekly (8 weeks)",
  "ماہانہ (12 ماہ)": "Monthly (12 months)",
  "سالانہ (5 سال)": "Yearly (5 years)",
  "⬇️ بیک اپ فائل ڈاؤن لوڈ کریں": "⬇️ Download Backup File",
  "لاگ آؤٹ": "Logout",
  "محفوظ کریں": "Save",
  "درخواست جمع کریں": "Submit Request",
  "پاس ورڈ": "Password",
  "ڈویلپر (Owner) پاس ورڈ": "Developer (Owner) Password",
  "چیف ایگزیکیوٹو پاس ورڈ": "CEO Password",
  "مینیجر پاس ورڈ": "Manager Password",
  "✅ فوراً محفوظ کریں (لائیو)": "✅ Save Now (Live)",
  "📤 درخواست جمع کریں (اپروول کے لیے)": "📤 Submit Request (For Approval)",
  "✅ محفوظ کریں (لائیو)": "✅ Save (Live)",
  "تبدیلی کے بعد اگلی بار نئے پاس ورڈ سے لاگ ان ہوگا۔": "After change, next login will require the new password.",
  "کوئی درخواست موجود نہیں۔": "No requests found.",
  "Ø¢Ù¾ Ú©ÛŒ Ú©ÙˆØ¦ÛŒ Ø¯Ø±Ø®ÙˆØ§Ø³Øª Ù…ÙˆØ¬ÙˆØ¯ Ù†ÛÛŒÚºÛ”": "You have no requests.",
  "Ø§ÙˆÙ†Ø± / Ø³Ù¾Ø± Ø§ÛŒÚˆÙ…Ù† ÚˆÛŒØ´ Ø¨ÙˆØ±Úˆ": "Owner / Super Admin Dashboard",
  "Ù¾ÛŒÙ†ÚˆÙ†Ú¯ Ø¯Ø±Ø®ÙˆØ§Ø³ØªÛŒÚº Ù…Ù†Ø¸ÙˆØ±ÛŒ ÛŒØ§ Ù…Ø³ØªØ±Ø¯ Ú©Ø±ÛŒÚºØŒ Ù¹Ø±ÛŒÙÚ© Ú†Ø§Ø±Ù¹ Ø¯ÛŒÚ©Ú¾ÛŒÚº Ø§ÙˆØ± Ù„ÙˆÚ¯Ùˆ ØªØ¨Ø¯ÛŒÙ„ Ú©Ø±ÛŒÚºÛ”": "Approve or reject pending requests, view traffic chart, and change the logo.",
  "Ø¢Ø¬ Ú©ÛŒ ÙˆØ²Ù¹Ø³": "Today's Visits",
  "Ú©Ù„ ÙˆØ²Ù¹Ø³": "Total Visits",
  "Ú©Ù„ Ù…ØµÙ†ÙˆØ¹Ø§Øª": "Total Products",
  "ðŸ“Š Ù¹Ø±ÛŒÙÚ© Ú†Ø§Ø±Ù¹": "ðŸ“Š Traffic Chart",
  "Ø±ÙˆØ²Ø§Ù†Û Ø²Ø§Ø¦Ø±ÛŒÙ† (14 Ø¯Ù†)": "Daily Visitors (14 days)",
  "ÛÙØªÛ ÙˆØ§Ø± Ø²Ø§Ø¦Ø±ÛŒÙ† (8 ÛÙØªÛ’)": "Weekly Visitors (8 weeks)",
  "Ù…Ø§ÛØ§Ù†Û Ø²Ø§Ø¦Ø±ÛŒÙ† (12 Ù…Ø§Û)": "Monthly Visitors (12 months)",
  "Ø³Ø§Ù„Ø§Ù†Û Ø²Ø§Ø¦Ø±ÛŒÙ† (5 Ø³Ø§Ù„)": "Yearly Visitors (5 years)",
  "âš™ï¸ Ù…Ú©Ù…Ù„ Ø³ÛŒÙ¹Ù†Ú¯Ø²": "âš™ï¸ Full Settings",
  "Ù¹ÛŒÚ©Ø³Ù¹ØŒ Ù¾Ø§Ø³ ÙˆØ±ÚˆØŒ Ù‚ÛŒÙ…ØªØŒ Ù†Ù…Ø¨Ø±ØŒ Ø±Ù†Ú¯ØŒ Ú©Ø§Ø±ÚˆØŒ Ø¯Ú©Ø§Ù† Ú©Û’ Ø§ÙˆÙ‚Ø§Øª â€” Ø³Ø¨ Ú©Ú†Ú¾ ÛŒÛØ§Úº Ø³Û’ ØªØ¨Ø¯ÛŒÙ„ Ú©Ø±ÛŒÚºÛ”": "Change text, passwords, prices, numbers, colors, cards, and shop hours â€” everything from here.",
  "Ø³ÛŒÙ¹Ù†Ú¯Ø² Ú©Ú¾ÙˆÙ„ÛŒÚº": "Open Settings",
  "âœï¸ ØµÙØ­Û’ Ù¾Ø± Ø§ÛŒÚˆÙ¹ Ù…ÙˆÚˆ": "âœï¸ Page Edit Mode",
  "â³ Ù¾ÛŒÙ†ÚˆÙ†Ú¯ Ø§Ù¾Ø±ÙˆÙˆÙ„ Ø¯Ø±Ø®ÙˆØ§Ø³ØªÛŒÚº": "â³ Pending Approval Requests",
  "Ú†ÛŒÙ Ø§ÛŒÚ¯Ø²ÛŒÚ©Ù¹Ùˆ ÛŒØ§ Ù…ÛŒÙ†ÛŒØ¬Ø± Ú©ÛŒ ÛØ± ØªØ¨Ø¯ÛŒÙ„ÛŒ (Ù…ØªÙ† / ØªØµÙˆÛŒØ±) ÛŒÛØ§Úº Ù†Ø¸Ø±Ù Ø«Ø§Ù†ÛŒ Ú©Û’ Ù„ÛŒÛ’ Ø¢ØªÛŒ ÛÛ’ â€” Ø§ÛŒÚ© Ú©Ù„Ú© Ø³Û’ Ù…Ù†Ø¸ÙˆØ± Ú©Ø±ÛŒÚº ØªÙˆ ÙˆÛ Ú¯Ø§ÛÚ©ÙˆÚº Ú©Ùˆ Ù„Ø§Ø¦ÛŒÙˆ Ù†Ø¸Ø± Ø¢ Ø¬Ø§Ø¦Û’ Ú¯ÛŒÛ”": "Every CEO or Manager change (text/image) comes here for review â€” approve with one click to make it live for customers.",
  "Ú©ÙˆØ¦ÛŒ Ø¯Ø±Ø®ÙˆØ§Ø³Øª Ù…ÙˆØ¬ÙˆØ¯ Ù†ÛÛŒÚºÛ”": "No requests found.",
  "ðŸ’¾ Ø®ÙˆØ¯Ú©Ø§Ø± Ø¨ÛŒÚ© Ø§Ù¾": "ðŸ’¾ Auto Backup",
  "ÛØ± Ù…Ù†Ø¸ÙˆØ± Ø´Ø¯Û ØªØ¨Ø¯ÛŒÙ„ÛŒ Ú©Ø§ Ø®ÙˆØ¯Ú©Ø§Ø± Ø±ÛŒÚ©Ø§Ø±Úˆ (Ø¨ÛŒÚ© Ø§Ù¾ ÙØ§Ø¦Ù„) ØªÛŒØ§Ø± ÛÙˆØªØ§ ÛÛ’ â€” ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø± Ú©Û’ Ù…Ø­ÙÙˆØ¸ Ø±Ú©Ú¾ÛŒÚºÛ”": "An automatic backup record is created for every approved change â€” download and keep it safe.",
  "â¬‡ï¸ Ø¨ÛŒÚ© Ø§Ù¾ ÙØ§Ø¦Ù„ ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø±ÛŒÚº": "â¬‡ï¸ Download Backup File",
  "â¬‡ï¸ Ø¨ÛŒÚ© Ø§Ù¾ ÙØ§Ø¦Ù„ ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ": "â¬‡ï¸ Download Backup File",
  "ðŸž Ø¨Ú¯ Ù†ÙˆÙ¹ÛŒÙÛŒÚ©ÛŒØ´Ù†Ø²": "ðŸž Bug Notifications",
  "ÙˆÛŒØ¨ Ø³Ø§Ø¦Ù¹ Ù…ÛŒÚº Ø¢Ù†Û’ ÙˆØ§Ù„Û’ Ú©Ø³ÛŒ Ø¨Ú¾ÛŒ Ø§ÛŒØ±Ø± ÛŒØ§ Ù…Ø³Ø¦Ù„Û’ Ú©ÛŒ ÙÙˆØ±ÛŒ Ø§Ø·Ù„Ø§Ø¹ ÛŒÛØ§Úº Ù…Ù„ØªÛŒ ÛÛ’ ØªØ§Ú©Û Ø§Ø³Û’ Ø¬Ù„Ø¯ Ø­Ù„ Ú©ÛŒØ§ Ø¬Ø§ Ø³Ú©Û’Û”": "Any website error or issue is reported here immediately so it can be fixed quickly.",
  "ðŸž Ú©ÙˆØ¦ÛŒ Ø¨Ú¯ Ø±Ù¾ÙˆØ±Ù¹ Ù†ÛÛŒÚº â€” Ø³Ø¨ Ù¹Ú¾ÛŒÚ© ÛÛ’Û”": "ðŸž No bug reports â€” everything is fine.",
  "ðŸ’¾ Ø¨ÛŒÚ© Ø§Ù¾ â€” Ø³ÛŒÙ¹Ù†Ú¯Ø² Ú©ÛŒ ØªØ¨Ø¯ÛŒÙ„ÛŒ": "ðŸ’¾ Backup â€” Settings changed",
  "ðŸ’¾ Ø¨ÛŒÚ© Ø§Ù¾ â€” Ù…Ù†Ø¸ÙˆØ± Ø´Ø¯Û ØªØ¨Ø¯ÛŒÙ„ÛŒ: Ù†ÛŒØ§ Ø¢Ø¦Ù¹Ù…": "ðŸ’¾ Backup â€” Approved change: New item",
  "ðŸ’¾ Ø¨ÛŒÚ© Ø§Ù¾ â€” Ù…Ù†Ø¸ÙˆØ± Ø´Ø¯Û ØªØ¨Ø¯ÛŒÙ„ÛŒ": "ðŸ’¾ Backup â€” Approved change",
  "ØªØ§Ø±ÛŒØ®:": "Date:",
  "Ø°Ø±ÛŒØ¹Û:": "Source:",
  "Ù…Ù†Ø¸ÙˆØ± Ø´Ø¯Û": "Approved",
  "Ù¾ÛŒÙ†ÚˆÙ†Ú¯ Ø¯Ø±Ø®ÙˆØ§Ø³ØªÛŒÚº": "Pending Requests"
};

/* متن کو انگلش میں ترجمہ کریں (پہلے مکمل جملہ، پھر عبارتیں، پھر الفاظ) */
function normSpace(s) {
  return String(s).replace(/[\u00A0\u200e\u200f]/g, " ").replace(/\s+/g, " ").trim();
}
const EN_DICT_NORM = {};
Object.keys(EN_DICT).forEach(k => { EN_DICT_NORM[normSpace(k)] = EN_DICT[k]; });
const EN_KEYS_SORTED = Object.keys(EN_DICT_NORM).sort((a, b) => b.length - a.length);
/* انگلش → اردو الٹ نقشہ: جب کسی متن کا اردو اصل محفوظ نہ ہو (پرانی محفوظ
   ایڈٹ / ایڈٹ منسوخی کی وجہ سے) تو اردو موڈ میں یہیں سے اصل واپس آئے */
const EN_TO_UR = {};
Object.keys(EN_DICT_NORM).forEach(k => {
  const e = EN_DICT_NORM[k];
  if (typeof e === "string" && e) { const ne = normSpace(e); if (!EN_TO_UR[ne]) EN_TO_UR[ne] = k; }
});
try {
  Object.keys(WORD_DICT).forEach(u => {
    const e = WORD_DICT[u];
    if (typeof e === "string" && e) { const ne = normSpace(e); if (!EN_TO_UR[ne]) EN_TO_UR[ne] = normSpace(u); }
  });
} catch (e) {}
/* بالکل مطابقت ہی پر انگلش → اردو — کنارے کی خالی جگہیں (whitespace) بحال رکھیں */
function enToUrExact(txt) {
  const raw = String(txt == null ? "" : txt);
  const core = normSpace(raw);
  if (!core || !EN_TO_UR[core]) return null;
  const lead = (raw.match(/^\s*/) || [""])[0];
  const trail = (raw.match(/\s*$/) || [""])[0];
  return lead + EN_TO_UR[core] + trail;
}
function translateToEnglish(val) {
  if (!val || !/[\u0600-\u06FF]/.test(val)) return val;

  const nv = normSpace(val);
  if (EN_DICT_NORM[nv]) return EN_DICT_NORM[nv];

  /* 1) لمبی عبارتیں (سب سے پہلے لمبی) */
  let out = nv;
  for (let k = 0; k < EN_KEYS_SORTED.length; k++) {
    const key = EN_KEYS_SORTED[k];
    if (key.length < 4) continue; // skip tiny tokens to avoid mixed Urglish; exact match handled above
    if (out.includes(key)) out = out.split(key).join(EN_DICT_NORM[key]);
  }
  if (!/[\u0600-\u06FF]/.test(out)) return enPunct(fixRsOrder(out));

  /* 2) الفاظ کی سطح پر — الفاظ الگ الگ (نام/جملے نہیں بگڑتے) */
  const parts = out.split(/(\s+)/);
  const isUrdu = t => /[\u0600-\u06FF]/.test(t);
  for (let i = 0; i < parts.length; i++) {
    if (!isUrdu(parts[i])) continue;
    /* دو لفظی عبارت */
    let j = i + 1;
    while (j < parts.length && /^\s+$/.test(parts[j])) j++;
    if (j < parts.length && isUrdu(parts[j])) {
      const two = parts[i] + " " + parts[j];
      if (WORD_DICT[two] !== undefined) {
        parts[i] = WORD_DICT[two];
        parts[j] = "";
        continue;
      }
    }
    /* نشانیات الگ کر کے لفظ */
    const m = parts[i].match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}\u0600-\u06FF]+)([^\p{L}\p{N}]*)$/u);
    if (m) {
      const core = m[2];
      if (WORD_DICT[core] !== undefined) {
        parts[i] = m[1] + WORD_DICT[core] + m[3];
      }
    } else if (WORD_DICT[parts[i]] !== undefined) {
      parts[i] = WORD_DICT[parts[i]];
    }
  }
  let res2 = parts.join("");
  return enPunct(fixRsOrder(res2));
}

/* انگلش میں اردو نشانیات بدلیں — "،" "۔" "؟" "٪" → ",", ".", "?", "%" */
function enPunct(s) {
  if (!s) return s;
  return s.replace(/،/g, ",").replace(/؛/g, ";").replace(/؟/g, "?").replace(/۔/g, ".").replace(/٪/g, "%");
}
/* ٹوسٹ وغیرہ کے لیے ترجمہ کاری کھولیں (app.js استعمال کرتا ہے) */
window.UES_trEn = function (s) {
  try { return translateToEnglish(s); } catch (e) { return s; }
};

/* "Rs. 5,200" / "5,200 Rs." → "Rs. 5,200" (قیمت ہمیشہ "Rs. نمبر" کی شکل میں) */
function fixRsOrder(s) {
  if (!s || s.indexOf("Rs") === -1) return s;
  s = s.replace(/Rs\.?\s*(\d[\d,\.]*)/g, "Rs. $1");
  return s;
}

function applyLanguage(lang) {
  /* زبان لاگو ہوتے ہی صفحہ دکھائیں (شروع میں اردو کی جھلک نہ آئے) */
  try { document.documentElement.classList.remove("ues-lang-wait"); } catch (eWait) {}
  document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  document.documentElement.lang = lang;
  /* ٹیبل ٹیٹل بھی زبان کے مطابق */
  try { document.title = lang === "en" ? "Universal Electric Store" : "یونیورسل الیکٹرک سٹور"; } catch (e) {}

  const l1 = document.querySelector("#heroTitle .ues-title-l1");
  const l2 = document.querySelector("#heroTitle .ues-title-l2");
  if (l1 && l2) {
    l1.textContent = lang === "en" ? "Universal Electric Store" : "یونیورسل الیکٹرک سٹور";
    l2.textContent = lang === "en" ? "Welcome to Our Store" : "میں خوش آمدید";
  }

  const devLbl = document.querySelector("#uesDevCreditBar .ues-dev-label");
  if (devLbl) {
    devLbl.textContent = lang === "en" ? "Website Developer:" : "ویب سائٹ ڈویلپر:";
  }

  document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach(inp => {
    if (!inp._origPh) inp._origPh = inp.getAttribute("placeholder");
    inp.setAttribute("placeholder", lang === "en" ? (EN_DICT[inp._origPh] || translateToEnglish(inp._origPh) || "Search here...") : inp._origPh);
  });

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || ["SCRIPT", "STYLE"].includes(parent.tagName) || parent.id === "uesLangToggleBtn" || parent.closest("#heroTitle")) continue;
    /* ایڈٹ کے دوران ٹائپ کی جا رہی متن کو واکر دوبارہ نہ لکھے — ورنہ 1.5 سیکنڈ
       والے ٹرانسلیشن ٹکر میں تحریر واپس پرانے ترجمے میں مٹ جاتی تھی (ایڈٹ ناممکن) */
    if (parent.closest && parent.closest('[contenteditable]:not([contenteditable="false"]), [data-tx], [data-nolang]')) continue;
    /* data-en/data-ur والے عناصر applyDataLang خود سنبھالتا ہے — براہِ راست/واحد ٹیکسٹ نوڈ یہاں نہ بدلیں
       لیکن ان کے اندر کے نئے ڈائنامک عناصر (جیسے select کے options) کا ترجمہ ابھی بھی یہیں ہو */
    if (parent.closest) {
      var _da = parent.closest("[data-en]");
      if (_da && (parent === _da || !_da.querySelector("input,select,textarea,button,a,img,canvas"))) continue;
    }
    /* ڈائنامک عناصر (گھڑی/اوقات/شمار) پہلے سے اپنی زبان میں لکھے جاتے ہیں — ترجمے سے بچائیں
       + toast کے پیغامات (کیش) مکمل ترجمہ ہو کر بگڑ نہ جائیں */
    if (["liveClock", "hoursText", "heroHours", "occCounter", "closedBannerText", "visCount", "toast"].indexOf(parent.id) !== -1) continue;
    /* رعائت/قیمت کے نشانات ہمیشہ "٪13" تھیں — ترجمہ انہیں نہ بدلے (انگلش میں بھی ٪ ہی رہے) */
    if (parent.classList && (parent.classList.contains("product-disc") ||
        parent.id === "editDiscount" || parent.id === "spDiscount")) {
      var _pc = node.nodeValue;
      if (lang === "en" && _pc.indexOf("٪") !== -1) node.nodeValue = _pc.replace(/٪/g, "%");
      else if (lang !== "en" && _pc.indexOf("%") !== -1) node.nodeValue = _pc.replace(/%/g, "٪");
      continue;
    }
    var cur = node.nodeValue;
    var hasUrdu = /[\u0600-\u06FF]/.test(cur);
    /* only Urdu text is kept as the original Urdu copy - English text never becomes _origUr
       (this was the bug that let English words reappear in Urdu mode) */
    if (hasUrdu) {
      if (!node._origUr || (cur !== node._origUr && cur !== (node._lastEn || " "))) {
        node._origUr = cur;
      }
    } else if (!node._origUr) {
      /* انگلش متن جس کا اردو اصل محفوظ نہیں (پرانی محفوظ ایڈٹ / ایڈٹ منسوخی) —
         ڈکشنری الٹ تلاش سے اردو واپس لاؤ تاکہ اردو موڈ میں بھی ٹھیک رہے */
      if (lang !== "en") {
        var _urBack = enToUrExact(cur);
        if (_urBack) { node._origUr = _urBack; node.nodeValue = _urBack; }
      }
      if (!node._origUr) continue;
    }

    if (lang === "en") {
      if (!node._origUr) continue;
      var tr = translateToEnglish(node._origUr);
      if (tr !== cur) node.nodeValue = tr;
      node._lastEn = tr;
    } else if (node._origUr && node._origUr !== cur) {
      node.nodeValue = node._origUr;
    }
  }

  /* ٹول ٹپس (title) اور aria-label بھی زبان کے مطابق — ڈیزائن پینل کے بٹن وغیرہ */
  document.querySelectorAll("[title], [aria-label]").forEach(el => {
    if (el.id === "uesLangToggleBtn") return;
    var cur = el.getAttribute("title");
    if (cur && /[\u0600-\u06FF]/.test(cur)) el._origTitle = cur;
    var curA = el.getAttribute("aria-label");
    if (curA && /[\u0600-\u06FF]/.test(curA)) el._origAria = curA;
    if (el._origTitle) {
      var t = lang === "en" ? translateToEnglish(el._origTitle) : el._origTitle;
      if (el.getAttribute("title") !== t) el.setAttribute("title", t);
    }
    if (el._origAria) {
      var a = lang === "en" ? translateToEnglish(el._origAria) : el._origAria;
      if (el.getAttribute("aria-label") !== a) el.setAttribute("aria-label", a);
    }
  });
}

// 7. Firebase Cloud Auto-Sync
async function initSync() {
  enableMobileZoom();
  fixSohaibContact();
  setupHeroVideoAndLang();
  cleanCardsAndSvgs();
  renderDeveloperCredit();
  /* انگلش ڈیفالٹ — اردو صرف بٹن سے منتخب ہو */
  currentLang = "en";
  try { localStorage.setItem("ues_lang", "en"); } catch (e) {}
  applyLanguage("en");

  setInterval(() => {
    fixSohaibContact();
    cleanCardsAndSvgs();
    renderDeveloperCredit();
    setupHeroVideoAndLang();
    /* اردو کے بجائے انگلش موڈ فعال ہو تو نئی رینڈر شدہ متن بھی انگلش میں بدلیں */
    if (currentLang === "en") applyLanguage("en");
  }, 1500);

  try {
    const { initializeApp } = await import(BASE + "firebase-app.js");
    const { getFirestore, doc, collection, getDoc, setDoc } = await import(BASE + "firebase-firestore.js");

    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const STORE_DOC = doc(db, "store_data", "main_store");

    const origSetItem = localStorage.setItem.bind(localStorage);
    const DONE_KEY = "ues_requests_done_v1";
    function parseDoneArr(str) {
      try {
        const a = JSON.parse(str || "[]");
        return Array.isArray(a) ? a.filter(function (x) { return typeof x === "string"; }) : [];
      } catch (e) { return []; }
    }
    /* فیصلہ شدہ درخواستوں کی شناخت ہر ڈیوائس پر جمع (union) رہے — کوئی پرانا ڈیوائس اسے کم نہ کرے */
    let knownDone = parseDoneArr(localStorage.getItem(DONE_KEY));
    function mergeKnownDone(cloudStr) {
      const cloud = parseDoneArr(cloudStr);
      const merged = knownDone.slice();
      cloud.forEach(function (id) { if (merged.indexOf(id) === -1) merged.push(id); });
      if (merged.length > 300) merged.splice(0, merged.length - 300);
      knownDone = merged;
      try { origSetItem(DONE_KEY, JSON.stringify(merged)); } catch (e) {}
      return merged;
    }
    let lastPushedAt = 0; /* اپنے آخری push کا وقت — تاکہ اپنا ہی data واپس آنے پر دوبارہ لگے نہ */
    let lastPushedPayload = ""; /* اپنا بھیجا ہوا payload — echo پہچاننے کے لیے */
    let pushTimer = null;

    /* ---- مقامی تبدیلی کا وقت: کلاؤڈ پرانا ہو تو صفحہ ری لوڈ نہ ہو ----
       یہ شکایت تھی: سائٹ کھولتے ہی خودبخود ری سٹارٹ (restart) ہو جاتی تھی۔
       وجہ: اپنی تبدیلیاں push حد سے بڑی ہونے کی وجہ کلاؤڈ نہیں پہنچتیں، پھر بھی
       سنک ہر بار "کلاؤڈ مختلف ہے" کہہ کر ری لوڈ کر دیتا تھا۔ اب وقت (timestamp)
       سے فیصلہ ہوتا ہے: جس کی تبدیلی نئی ہے وہی جیتے گا — پرانا کلاؤڈ نیا مقامی
       ڈیٹا نہیں مٹاتا اور صفحہ ری لوڈ نہیں ہوتا۔ */
    const LOCAL_TS_KEY = "ues_local_ts";
    function getLocalTs(fallback) {
      let t = Number(localStorage.getItem(LOCAL_TS_KEY) || 0);
      if (!t) {
        /* پہلی بار: مقامی ڈیٹا موجود ہے تو اسے "کلاؤڈ کے آخری وقت" کے برابر مانا جائے
           (ورنہ پرانا کلاؤڈ مقامی صفائی/تبدیلیاں مٹا کر دوبارہ ری لوڈ کرواتا تھا) —
           آئندہ کی نئی کلاؤڈ تبدیلی اس سے بعدوٹر ہو گی تو وہ لاگ ہو گی */
        const hasLocal = UES_KEYS.some(k => { try { return !!localStorage.getItem(k); } catch (e) { return false; } });
        if (hasLocal) { t = Number(fallback) || Date.now(); try { origSetItem(LOCAL_TS_KEY, String(t)); } catch (e) {} }
      }
      return t;
    }
    function noteLocalWrite() { try { origSetItem(LOCAL_TS_KEY, String(Date.now())); } catch (e) {} }
    /* ---- بڑے cloud payload کا محفوظ علاج (تصویر کا معیار NEVER خراب) ----
       Firestore کی ایک دستاویز کی حد ~1MB ہے۔ جب payload حد سے بڑا ہو تو صرف
       ہلکی WebP کمپریشن کی جاتی ہے، اور تصویر کو 720px / 14KB سے نیچے کبھی نہیں
       گھٹایا جاتا — ورنہ کسٹمر کو بلری تصویر نظر آتی تھی۔ */
    const SYNC_SLIM_TARGET_BYTES = 950000;
    const MIN_SYNC_IMAGE_CHARS = 14000;
    const MIN_SYNC_IMAGE_SIDE = 720;
    const MAX_SYNC_IMAGE_SIDE = 1000;
    let pushRunning = false, pushQueued = false;

    function collectSyncImageStrings(v, out) {
      if (!v || typeof v !== "object") return;
      if (Array.isArray(v)) {
        for (var i = 0; i < v.length; i++) {
          var x = v[i];
          if (typeof x === "string") { if (x.indexOf("data:image/") === 0) out.push(x); }
          else if (x && typeof x === "object") collectSyncImageStrings(x, out);
        }
        return;
      }
      Object.keys(v).forEach(function (k) {
        var y = v[k];
        if (typeof y === "string") { if (y.indexOf("data:image/") === 0) out.push(y); }
        else if (y && typeof y === "object") collectSyncImageStrings(y, out);
      });
    }

    function shrinkSyncDataUrl(dataUrl, maxChars, cb) {
      var img = new Image();
      img.onerror = function () { cb(""); };
      img.onload = function () {
        try {
          var w0 = img.naturalWidth || img.width;
          var h0 = img.naturalHeight || img.height;
          if (!w0 || !h0) { cb(""); return; }
          var long = Math.max(w0, h0);
          var minScale = Math.min(1, MIN_SYNC_IMAGE_SIDE / long);
          var scale = Math.min(1, MAX_SYNC_IMAGE_SIDE / long);
          var qualities = [0.82, 0.78, 0.74, 0.72];
          var best = "";
          var shrinkRounds = 0;
          function encodeAt(q) {
            var w = Math.max(1, Math.round(w0 * scale));
            var h = Math.max(1, Math.round(h0 * scale));
            var c = document.createElement("canvas");
            c.width = w; c.height = h;
            var ctx = c.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            var d = "";
            try { d = c.toDataURL("image/webp", q); } catch (e) { d = ""; }
            if (!d || d.indexOf("data:image/webp") !== 0) {
              try { d = c.toDataURL("image/jpeg", q); } catch (e2) { d = ""; }
            }
            return d;
          }
          function step(qi) {
            var d = encodeAt(qualities[qi]);
            /* واضح طور پر بلر/چھوٹی تصویر کبھی قبول نہیں */
            if (d && d.length >= MIN_SYNC_IMAGE_CHARS && (!best || d.length < best.length)) best = d;
            if (d && d.length <= maxChars && d.length >= MIN_SYNC_IMAGE_CHARS) { cb(d); return; }
            if (qi + 1 < qualities.length) { step(qi + 1); return; }
            /* صرف اتنا سائز گھٹائیں کہ تصویر 720px اور معیار 0.72 سے نیچے نہ جائے */
            if (scale > minScale + 0.01 && shrinkRounds < 2) {
              scale = Math.max(minScale, scale * 0.88);
              shrinkRounds++;
              step(qualities.length - 2);
              return;
            }
            cb(best);
          }
          step(0);
        } catch (e) { cb(""); }
      };
      img.src = dataUrl;
    }

    function slimSyncedImagesToFit(startBytes, targetBytes) {
      return new Promise(function (resolve) {
        var slots = [];
        UES_KEYS.forEach(function (k) {
          if (k === "ues_edits_v1" || k === "ues_texts_v1") return; /* snapshot media is scrubbed before push */
          var raw = "";
          try { raw = localStorage.getItem(k) || ""; } catch (e) { return; }
          if (raw.indexOf("data:image/") === -1) return;
          var obj;
          try { obj = JSON.parse(raw); } catch (e) { return; }
          if (!obj || typeof obj !== "object") return;
          var found = [];
          collectSyncImageStrings(obj, found);
          var seen = {};
          found.forEach(function (url) {
            if (!url || url.length <= MIN_SYNC_IMAGE_CHARS || seen[url]) return;
            seen[url] = true;
            slots.push({ key: k, url: url, len: url.length });
          });
        });
        slots.sort(function (a, b) { return b.len - a.len; });
        if (!slots.length) { resolve(0); return; }
        var need = startBytes - targetBytes;
        var changed = 0, idx = 0;
        (function next() {
          if (need <= 0 || idx >= slots.length) { resolve(changed); return; }
          var s = slots[idx++];
          if (s.len <= MIN_SYNC_IMAGE_CHARS) { resolve(changed); return; }
          var cap = Math.max(MIN_SYNC_IMAGE_CHARS, s.len - need - 6000);
          if (cap >= s.len) cap = Math.max(MIN_SYNC_IMAGE_CHARS, Math.round(s.len * 0.85));
          shrinkSyncDataUrl(s.url, cap, function (newUrl) {
            if (!newUrl || newUrl.length >= s.len) { next(); return; }
            try {
              var raw = localStorage.getItem(s.key) || "";
              if (raw.indexOf(s.url) !== -1) {
                var parts = raw.split(s.url);
                var occ = parts.length - 1;
                origSetItem(s.key, parts.join(newUrl));
                need -= (s.len - newUrl.length) * occ;
                changed++;
              }
            } catch (e) {}
            next();
          });
        })();
      });
    }

    function buildSyncPayload() {
      const payload = {};
      UES_KEYS.forEach(k => {
        let v = localStorage.getItem(k);
        if (!v) return;
        const sv = scrubSyncedValue(k, v);
        if (sv !== v) {
          v = sv;
          try { origSetItem(k, v); } catch (eScrub) {}
        }
        if (v) payload[k] = v;
      });
      /* فیصلہ شدہ درخواستوں کی فہرست ہمیشہ جمع (union) کے ساتھ بھیجیں */
      try {
        const localDone = parseDoneArr(localStorage.getItem(DONE_KEY));
        const merged = knownDone.slice();
        localDone.forEach(function (id) { if (merged.indexOf(id) === -1) merged.push(id); });
        if (merged.length > 300) merged.splice(0, merged.length - 300);
        knownDone = merged;
        const doneStr = JSON.stringify(merged);
        if (payload[DONE_KEY] !== doneStr) {
          payload[DONE_KEY] = doneStr;
          try { origSetItem(DONE_KEY, doneStr); } catch (eDone) {}
        }
      } catch (eMerge) {}
      let json = "";
      try { json = JSON.stringify(payload); } catch (e) { return null; }
      return { payload, json, bytes: uesUtf8Bytes(json) };
    }

    /* Firestore کی ایک دستاویز کی ~1MB حد سے بچنے کے لیے بڑی کلیں (تصاویر والی)
       الگ الگ دستاویزات میں محفوظ کریں — تصاویر کا معیار گھٹائے بغیر،
       اور "Data is too large to save live" والا مسئلہ مستقل طور پر ختم */
    const BLOB_KEY_BYTES = 150000;
    const BLOB_PREFIX = "blob_";
    function blobDocRef(k) { return doc(db, "store_data", BLOB_PREFIX + k); }
    function assembleCloudData(mainPayload, blobGetter) {
      const out = {};
      if (!mainPayload || typeof mainPayload !== "object") return out;
      UES_KEYS.forEach(k => { if (mainPayload[k] !== undefined) out[k] = mainPayload[k]; });
      if (mainPayload[DONE_KEY] !== undefined) out[DONE_KEY] = mainPayload[DONE_KEY];
      const bk = Array.isArray(mainPayload.blobKeys) ? mainPayload.blobKeys : [];
      bk.forEach(k => {
        const v = blobGetter ? blobGetter(k) : undefined;
        if (v !== undefined) out[k] = v;
      });
      return out;
    }

    function sendSyncPayload(built, slimmed) {
      const ts = Date.now();
      lastPushedAt = ts;
      lastPushedPayload = built.json;
      const mainPayload = {};
      const blobs = [];
      Object.keys(built.payload).forEach(k => {
        const v = built.payload[k];
        if (k !== DONE_KEY && uesUtf8Bytes(String(v)) > BLOB_KEY_BYTES) blobs.push({ k: k, v: v });
        else mainPayload[k] = v;
      });
      mainPayload.blobKeys = blobs.map(b => b.k);
      /* پہلے بڑی الگ دستاویزات، پھر مرکزی دستاویز — تاکہ سننے والے کو مکمل ڈیٹا ملے */
      const writes = blobs.map(b =>
        setDoc(blobDocRef(b.k), { payload: { [b.k]: b.v }, updatedAt: ts }, { merge: true })
      );
      writes.push(setDoc(STORE_DOC, { payload: mainPayload, updatedAt: ts }, { merge: true }));
      Promise.all(writes).then(() => {
        /* کامیاب push — sync error صاف */
        try { window.dispatchEvent(new CustomEvent("ues:sync-ok", { detail: { size: built.bytes, slimmed: !!slimmed } })); } catch (eOk) {}
      }).catch((e) => {
        console.warn("[UES sync] push failed:", e && e.message ? e.message : e);
        notifyUesSyncError("failed", built.bytes, e && e.message ? e.message : String(e));
      });
    }

    function payloadFitsSplitDocs(built) {
      let mainBytes = 0, maxBlobBytes = 0;
      Object.keys(built.payload).forEach(k => {
        const b = uesUtf8Bytes(String(built.payload[k])) + uesUtf8Bytes(k) + 64;
        if (k !== DONE_KEY && b > BLOB_KEY_BYTES) { if (b > maxBlobBytes) maxBlobBytes = b; }
        else mainBytes += b;
      });
      return mainBytes <= MAX_SYNC_BYTES && maxBlobBytes <= MAX_SYNC_BYTES;
    }

    function doPush() {
      if (pushRunning) { pushQueued = true; return; }
      pushRunning = true;
      function finish() {
        pushRunning = false;
        if (pushQueued) { pushQueued = false; doPush(); }
      }
      function attempt(slimPass) {
        const built = buildSyncPayload();
        if (!built) { finish(); return; }
        /* الگ الگ دستاویزات میں محفوظpossible ہو تو تصاویر بالکل نہ گھٹائیں */
        if (payloadFitsSplitDocs(built)) {
          sendSyncPayload(built, slimPass > 0);
          finish();
          return;
        }
        if (slimPass >= 2) {
          console.warn("[UES sync] payload too large even after gentle image optimization:", built.bytes);
          notifyUesSyncError("too_large", built.bytes, MAX_SYNC_BYTES);
          finish();
          return;
        }
        console.warn("[UES sync] payload over limit — auto-optimizing images:", built.bytes);
        slimSyncedImagesToFit(built.bytes, SYNC_SLIM_TARGET_BYTES).then(function (changed) {
          if (!changed) {
            const again = buildSyncPayload();
            if (again && payloadFitsSplitDocs(again)) { sendSyncPayload(again, slimPass > 0); finish(); }
            else { notifyUesSyncError("too_large", again ? again.bytes : built.bytes, MAX_SYNC_BYTES); finish(); }
            return;
          }
          attempt(slimPass + 1);
        }).catch(function () {
          notifyUesSyncError("failed", built.bytes, "optimize");
          finish();
        });
      }
      attempt(0);
    }
    localStorage.setItem = function(key, value) {
      origSetItem(key, value);
      if (!isSyncingFromCloud && UES_KEYS.includes(key)) {
        noteLocalWrite(); /* مقامی تبدیلی کا وقت یاد رکھیں */
        /* تھوڑا debounce — ایک ایکشن کی متعدد keys ایک ہی push میں جائیں */
        clearTimeout(pushTimer);
        pushTimer = setTimeout(doPush, 400);
      }
    };

    const snap = await getDoc(STORE_DOC);
    if (snap.exists() && snap.data().payload) {
      const mainData = snap.data();
      let cloudData = assembleCloudData(mainData.payload);
      const blobKeys = Array.isArray(mainData.payload.blobKeys) ? mainData.payload.blobKeys : [];
      if (blobKeys.length) {
        const blobSnaps = await Promise.all(blobKeys.map(k => getDoc(blobDocRef(k)).catch(() => null)));
        const vals = {};
        blobSnaps.forEach(function (bs, i) {
          if (bs && bs.exists() && bs.data() && bs.data().payload) vals[blobKeys[i]] = bs.data().payload[blobKeys[i]];
        });
        cloudData = assembleCloudData(mainData.payload, function (k) { return vals[k]; });
      }
      let cloudScrubbed = false;
      UES_KEYS.forEach(function (k) {
        if (!cloudData[k]) return;
        const sv = scrubSyncedValue(k, cloudData[k]);
        if (sv !== cloudData[k]) { cloudData[k] = sv; cloudScrubbed = true; }
      });
      if (cloudData[DONE_KEY] !== undefined) {
        mergeKnownDone(cloudData[DONE_KEY]);
        cloudData[DONE_KEY] = JSON.stringify(knownDone);
      }
      const changedKeys = [];
      let pushedInMerge = false;
      UES_KEYS.forEach(k => {
        if (cloudData[k] && localStorage.getItem(k) !== cloudData[k]) {
          const localVal = localStorage.getItem(k) || "";
          /* لوکل میں تصویر (base64) ہو مگر کلاؤڈ ورژن میں نہ ہو — کلاؤڈ پرانا ہے، لوکل نہ مٹائیں */
          if (localVal.length > cloudData[k].length + 200 && /data:image/.test(localVal) && !/data:image/.test(cloudData[k])) {
            console.warn("[UES sync] skip cloud rollback for image-rich local key:", k);
            return;
          }
          changedKeys.push(k);
        }
      });
      if (changedKeys.length) {
        const cloudTs = Number(mainData.updatedAt || 0);
        const localTs = getLocalTs(cloudTs);
        /* فیصلہ وقت کے بلیہ: کلاؤڈ نیا ہی تو لاگ ان/ری لوڈ — ورنہ مقامی نیا ہے،
           کلاؤڈ پرانا مقامی ڈیٹا نہ مٹائے اور صفحہ خودبخود ری سٹارٹ نہ ہو */
        if (cloudTs > localTs) {
          console.warn("[UES sync] cloud is newer:", JSON.stringify(changedKeys));
          /* ایک سیشن میں بار بار ری لوڈ سے بچیں — صرف ایک بار ری لوڈ */
          let reloadGuard = 0;
          try { reloadGuard = Number(sessionStorage.getItem("ues_reload_guard") || 0); } catch (e) {}
          const now = Date.now();
          if (!reloadGuard || now - reloadGuard > 30000) {
            try { sessionStorage.setItem("ues_reload_guard", String(now)); } catch (e) {}
            isSyncingFromCloud = true;
            changedKeys.forEach(k => localStorage.setItem(k, cloudData[k]));
            isSyncingFromCloud = false;
            try { origSetItem(LOCAL_TS_KEY, String(cloudTs)); } catch (e) {}
            setTimeout(() => location.reload(), 600);
          } else {
            console.warn("[UES sync] reload guard active — applying without reload:", JSON.stringify(changedKeys));
            isSyncingFromCloud = true;
            changedKeys.forEach(k => localStorage.setItem(k, cloudData[k]));
            isSyncingFromCloud = false;
            try { origSetItem(LOCAL_TS_KEY, String(cloudTs)); } catch (e) {}
          }
        } else {
          /* مقامی نیا ہے (یا برابر) — کلاؤڈ نہ لگائیں، ری لوڈ نہ کریں، بس اپنا نیا ڈیٹا بھیجنے کی کوشش */
          console.warn("[UES sync] local is newer — keep local, no reload:", JSON.stringify(changedKeys));
          pushedInMerge = true;
          doPush();
        }
      }
      /* کلاؤڈ میں پرانی تصویروں والے اسنیپ شٹس ملے تو merge کے بعد صاف شدہ کاپی واپس بھیجیں
         (merge سے پہلے نہیں — ورنہ پرانا لوکل ڈیٹا نئے کلاؤڈ ڈیٹا پر چڑھ سکتا ہے) */
      if (cloudScrubbed && !pushedInMerge) { try { doPush(); } catch (ePushScrub) {} }
    }

    /* ---- لائیو سننے والا: کسی اور ڈیوائس کی تبدیلی اسی وقت لائیو ہو جائے ---- */
    try {
      const { onSnapshot } = await import(BASE + "firebase-firestore.js");
      onSnapshot(collection(db, "store_data"), function (snap) {
        try {
          let mainDoc = null;
          const byId = {};
          snap.forEach(function (dd) { byId[dd.id] = dd; if (dd.id === "main_store") mainDoc = dd; });
          if (!mainDoc) return;
          const m = mainDoc.data();
          if (!m || !m.payload) return;
          const d = {
            payload: assembleCloudData(m.payload, function (k) {
              const bd = byId[BLOB_PREFIX + k];
              return bd && bd.exists() && bd.data() && bd.data().payload ? bd.data().payload[k] : undefined;
            }),
            updatedAt: m.updatedAt
          };
          /* اپنا ہی push واپس آیا ہو تو نظر انداز — لیکن دوسرے ڈیوائس کی تبدیلی
             (خاص طور پر درخواست کا فیصلہ) 8 سیکنڈ کی شرط سے ضائع نہ ہو */
          try {
            if (lastPushedPayload && JSON.stringify(d.payload) === lastPushedPayload) return;
          } catch (e) {}
          /* فیصلہ شدہ درخواستوں کی شناخت کا union */
          if (d.payload[DONE_KEY] !== undefined) {
            mergeKnownDone(d.payload[DONE_KEY]);
            d.payload[DONE_KEY] = JSON.stringify(knownDone);
          }
          const changed = UES_KEYS.filter(function (k) {
            if (!(d.payload[k] && localStorage.getItem(k) !== d.payload[k])) return false;
            var localVal = localStorage.getItem(k) || "";
            /* لوکل میں تصویر ہو مگر کلاؤڈ میں نہ ہو — پرانا کلاؤڈ لوکل فوٹو نہ مٹائے */
            if (localVal.length > d.payload[k].length + 200 && /data:image/.test(localVal) && !/data:image/.test(d.payload[k])) {
              console.warn("[UES live] skip cloud rollback for image-rich local key:", k);
              return false;
            }
            return true;
          });
          if (!changed.length) return; /* کوئی فرق نہیں — کچھ نہ کریں */
          /* وقت کا فیصلہ: کلاؤڈ نیا ہی تو لگائیں — پرانا کلاؤڈ مقامی نیا ڈیٹا نہ مٹائے
             اور صفحہ خودبخود ری سٹارٹ نہ ہو */
          const cloudTs2 = Number(d.updatedAt || 0);
          const localTs2 = getLocalTs(cloudTs2);
          if (cloudTs2 && cloudTs2 <= localTs2) {
            console.warn("[UES live] cloud older than local — ignored:", JSON.stringify(changed));
            return;
          }
          console.warn("[UES live] cloud change from another device:", JSON.stringify(changed));
          isSyncingFromCloud = true; /* اپنی طرف دوبارہ push نہ ہو */
          changed.forEach(function (k) { localStorage.setItem(k, d.payload[k]); });
          isSyncingFromCloud = false;
          try { origSetItem(LOCAL_TS_KEY, String(cloudTs2 || localTs2)); } catch (e) {}
          /* اگر کوئی ایڈیٹ/پینل موڈل کھلا ہو تو ری لوڈ نہ کریں — تاکہ چل رہی تبدیلی ختم نہ ہو؛
             صرف ڈیٹا اپ ڈیٹ ہو جائے اور اگلی بار سائٹ تازہ نظر آئے */
          if (document.querySelector(".modal:not([hidden])")) return;
          let g = 0;
          try { g = Number(sessionStorage.getItem("ues_reload_guard") || 0); } catch (e) {}
          const now = Date.now();
          if (!g || now - g > 4000) {
            try { sessionStorage.setItem("ues_reload_guard", String(now)); } catch (e) {}
            setTimeout(function () { location.reload(); }, 500);
          }
        } catch (e) { /* ignore */ }
      }, function () { /* اجازت نہیں — لوڈ والا پل کافی ہے */ });
    } catch (e) { /* onSnapshot نہ ملا تو صرف صفحہ کھلنے والا پل رہے گا */ }

    /* ---- ہیڈر وزیٹر کاؤنٹ: ہر براوزر اپنا ہارٹ بٹ بھیجتا ہے ---- */
    try {
      const { collection, query, where, getDocs, setDoc, deleteDoc } =
        await import(BASE + "firebase-firestore.js");
      const VIS_COL = collection(db, "store_visitors");
      let myId = null;
      try {
        myId = sessionStorage.getItem("ues_vid");
        if (!myId) {
          myId = "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
          sessionStorage.setItem("ues_vid", myId);
        }
      } catch (err) {}
      const visEl = document.getElementById("visCount");
      async function visBeat() {
        const now = Date.now();
        try {
          await setDoc(doc(VIS_COL, myId || ("anon" + now)), { t: now }, { merge: true });
          const snap = await getDocs(query(VIS_COL, where("t", ">", now - 90000)));
          let n = 0;
          snap.forEach(d => { n++; if ((d.data().t || 0) < now - 150000) deleteDoc(d.ref).catch(() => {}); });
          if (visEl) visEl.textContent = String(Math.max(1, n));
        } catch (err) { /* آن لائن نہیں — کاؤنٹ وہی رہے */ }
      }
      visBeat();
      setInterval(visBeat, 45000);
    } catch (err) { /* visitor counter optional */ }
  } catch (e) {
    console.error("Firebase Sync Error:", e);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSync);
} else {
  initSync();
}

window.UES_applyLanguage = function(){ try{ applyLanguage(currentLang); }catch(e){} };
try {
  var _uesLangApplying = false;
  var _uesLangMo = new MutationObserver(function(muts){
    if (currentLang !== 'en' || _uesLangApplying) return;
    var needs = false;
    /* صرف نئے شامل شدہ عناصر (childList) پر دوبارہ ترجمہ — characterData نہیں
       کیونکہ applyLanguage خود characterData بدلتا ہے جس سے لامتناہی لوپ چلتا تھا */
    for (var i=0;i<muts.length;i++){
      if (muts[i].addedNodes && muts[i].addedNodes.length){ needs=true; break; }
    }
    if (needs) {
      clearTimeout(window._uesLangT);
      window._uesLangT = setTimeout(function(){
        /* فائر کے وقت دوبارہ چیک — صرف انگلش موڈ ہو تو ہی انگلش لاگو ہو */
        if (currentLang !== 'en') return;
        try{ _uesLangApplying=true; applyLanguage('en'); _uesLangApplying=false; }catch(e){ _uesLangApplying=false; }
      }, 120);
    }
  });
  document.addEventListener('DOMContentLoaded', function(){ try{ _uesLangMo.observe(document.body, {childList:true, subtree:true}); }catch(e){} });
  // wrap applyLanguage to guard — اردو موڈ میں کوئی بھی پرانا/pending انگلش درخواست نہ چلے
  var _origApplyLanguage = applyLanguage;
  applyLanguage = function(lang){
    if (lang === 'en' && currentLang !== 'en') return; /* stale/pending EN call — skip */
    _uesLangApplying=true;
    try{ _origApplyLanguage(lang); } finally { _uesLangApplying=false; }
  };
  window.UES_applyLanguage = function(){ try{ applyLanguage(currentLang); }catch(e){} };
} catch(e){}

