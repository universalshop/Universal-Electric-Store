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
  /* پینڈنگ درخواستیں (CEO/Manager → ڈویلپر منظوری) بھی کلاؤڈ سے sync ہوں */
  "ues_requests_v1",
  /* کل منظور شدہ درخواستوں کا شمار — فیصلے کے بعد درخواستیں حذف ہوتی ہیں */
  "ues_approved_total",
  /* فیصلے کی اطلاعات (منظور/مسترد) — دوسرے ڈیوائس پر لاگ ان پر نظر آئیں */
  "ues_notifications_v1"
];

let isSyncingFromCloud = false;
/* اردو ہمیشہ ڈیفالٹ ہے — ویب سائٹ کبھی بھی اردو سے کھلتی ہے (پہلے سے محفوظ انگلش بھی نظر انداز) */
let currentLang = "ur";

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
  "مثلاً: آج سامان کی ڈلیوری نہیں ہوگی": "e.g. No delivery of goods today"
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
  if (!/[\u0600-\u06FF]/.test(out)) return fixRsOrder(out);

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
  return fixRsOrder(res2);
}

/* "Rs. 5,200" / "5,200 Rs." → "Rs. 5,200" (قیمت ہمیشہ "Rs. نمبر" کی شکل میں) */
function fixRsOrder(s) {
  if (!s || s.indexOf("Rs") === -1) return s;
  s = s.replace(/Rs\.?\s*(\d[\d,\.]*)/g, "Rs. $1");
  return s;
}

function applyLanguage(lang) {
  document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  document.documentElement.lang = lang;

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

  document.querySelectorAll("input[placeholder]").forEach(inp => {
    if (!inp._origPh) inp._origPh = inp.getAttribute("placeholder");
    inp.setAttribute("placeholder", lang === "en" ? (EN_DICT[inp._origPh] || translateToEnglish(inp._origPh) || "Search here...") : inp._origPh);
  });

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || ["SCRIPT", "STYLE"].includes(parent.tagName) || parent.id === "uesLangToggleBtn" || parent.closest("#heroTitle")) continue;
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
        parent.id === "editDiscount" || parent.id === "spDiscount")) continue;
    var cur = node.nodeValue;
    var hasUrdu = /[\u0600-\u06FF]/.test(cur);
    /* only Urdu text is kept as the original Urdu copy - English text never becomes _origUr
       (this was the bug that let English words reappear in Urdu mode) */
    if (hasUrdu) {
      if (!node._origUr || (cur !== node._origUr && cur !== (node._lastEn || " "))) {
        node._origUr = cur;
      }
    } else if (!node._origUr) {
      continue;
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
}

// 7. Firebase Cloud Auto-Sync
async function initSync() {
  enableMobileZoom();
  fixSohaibContact();
  setupHeroVideoAndLang();
  cleanCardsAndSvgs();
  renderDeveloperCredit();
  /* اردو ہمیشہ ڈیفالٹ — انگلش صرف بٹن سے منتخب ہو */
  currentLang = "ur";
  try { localStorage.setItem("ues_lang", "ur"); } catch (e) {}
  if (currentLang === "en") applyLanguage("en");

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
    const { getFirestore, doc, getDoc, setDoc } = await import(BASE + "firebase-firestore.js");

    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const STORE_DOC = doc(db, "store_data", "main_store");

    const origSetItem = localStorage.setItem.bind(localStorage);
    let lastPushedAt = 0; /* اپنے آخری push کا وقت — تاکہ اپنا ہی data واپس آنے پر دوبارہ لگے نہ */
    localStorage.setItem = function(key, value) {
      origSetItem(key, value);
      if (!isSyncingFromCloud && UES_KEYS.includes(key)) {
        const payload = {};
        UES_KEYS.forEach(k => {
          const v = localStorage.getItem(k);
          if (v) payload[k] = v;
        });
        const ts = Date.now();
        lastPushedAt = ts;
        setDoc(STORE_DOC, { payload, updatedAt: ts }, { merge: true }).catch(() => {});
      }
    };

    const snap = await getDoc(STORE_DOC);
    if (snap.exists() && snap.data().payload) {
      const cloudData = snap.data().payload;
      const changedKeys = [];
      UES_KEYS.forEach(k => {
        if (cloudData[k] && localStorage.getItem(k) !== cloudData[k]) {
          changedKeys.push(k);
        }
      });
      if (changedKeys.length) {
        console.warn("[UES sync] cloud differs:", JSON.stringify(changedKeys));
        /* ایک سیشن میں بار بار ری لوڈ سے بچیں — صرف ایک بار ری لوڈ */
        let reloadGuard = 0;
        try { reloadGuard = Number(sessionStorage.getItem("ues_reload_guard") || 0); } catch (e) {}
        const now = Date.now();
        if (!reloadGuard || now - reloadGuard > 30000) {
          try { sessionStorage.setItem("ues_reload_guard", String(now)); } catch (e) {}
          isSyncingFromCloud = true;
          changedKeys.forEach(k => localStorage.setItem(k, cloudData[k]));
          isSyncingFromCloud = false;
          setTimeout(() => location.reload(), 600);
        } else {
          console.warn("[UES sync] reload guard active — applying without reload:", JSON.stringify(changedKeys));
          isSyncingFromCloud = true;
          changedKeys.forEach(k => localStorage.setItem(k, cloudData[k]));
          isSyncingFromCloud = false;
        }
      }
    }

    /* ---- لائیو سننے والا: کسی اور ڈیوائس کی تبدیلی اسی وقت لائیو ہو جائے ---- */
    try {
      const { onSnapshot } = await import(BASE + "firebase-firestore.js");
      onSnapshot(STORE_DOC, function (snap) {
        try {
          if (!snap.exists()) return;
          const d = snap.data();
          if (!d || !d.payload) return;
          /* اپنا ہی push واپس آیا ہو تو نظر انداز (تیزی سے ایک کے بعد دوسرا push بھی) */
          if (lastPushedAt && d.updatedAt &&
              (Math.abs(d.updatedAt - lastPushedAt) < 50 ||
               (d.updatedAt < lastPushedAt && Date.now() - lastPushedAt < 3000))) return;
          const changed = UES_KEYS.filter(function (k) {
            return d.payload[k] && localStorage.getItem(k) !== d.payload[k];
          });
          if (!changed.length) return; /* کوئی فرق نہیں — کچھ نہ کریں */
          console.warn("[UES live] cloud change from another device:", JSON.stringify(changed));
          isSyncingFromCloud = true; /* اپنی طرف دوبارہ push نہ ہو */
          changed.forEach(function (k) { localStorage.setItem(k, d.payload[k]); });
          isSyncingFromCloud = false;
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

