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
  "ues_custom_imgs_v1", "ues_occasions_v1", "ues_electricians_v1"
];

let isSyncingFromCloud = false;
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

// 2. Fix Manager Sohaib Jandaran Number (0326-6492323) & WhatsApp Links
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
  const heroArt = document.querySelector("#home .hero-art") || document.querySelector("#home > div:nth-of-type(2) > div:last-child");
  if (!heroArt) return;

  if (!document.getElementById("uesLangToggleBtn")) {
    const btn = document.createElement("button");
    btn.id = "uesLangToggleBtn";
    btn.type = "button";
    btn.innerHTML = "🌐 English";
    btn.onclick = () => {
      currentLang = currentLang === "ur" ? "en" : "ur";
      btn.innerHTML = currentLang === "ur" ? "🌐 English" : "🌐 اردو";
      applyLanguage(currentLang);
    };
    heroArt.insertBefore(btn, heroArt.firstChild);
  }

  if (!document.getElementById("uesHeroVideoBox")) {
    const vBox = document.createElement("div");
    vBox.id = "uesHeroVideoBox";
    vBox.innerHTML = `
      <video src="assets/hero-logo.mp4" poster="assets/logo.png" autoplay loop muted playsinline>
        <img src="assets/logo.png" alt="Universal Electric Store">
      </video>
    `;
    heroArt.appendChild(vBox);
  }

  // Format Hero Title into 2 distinct lines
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
  "چیف ایگزیکیوٹو: محمد ارشد جندران": "Chief Executive: Muhammad Arshad Jandaran",
  "مینیجر: محمد صہیب جندران": "Manager: Muhammad Sohaib Jandaran",
  "چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ": "Chowk Shuhada, Near Police Station, Main Bazar, Qila Didar Singh",
  "ویب سائٹ ڈویلپر:": "Website Developer:",
  "پروڈکٹ تلاش کریں...": "Search products..."
};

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
    inp.setAttribute("placeholder", lang === "en" ? (EN_DICT[inp._origPh] || "Search here...") : inp._origPh);
  });

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || ["SCRIPT", "STYLE"].includes(parent.tagName) || parent.id === "uesLangToggleBtn" || parent.closest("#heroTitle")) continue;
    if (!node._origUr) node._origUr = node.nodeValue;

    if (lang === "en") {
      let val = node._origUr;
      Object.keys(EN_DICT).sort((a, b) => b.length - a.length).forEach(urKey => {
        if (val.includes(urKey)) {
          val = val.split(urKey).join(EN_DICT[urKey]);
        }
      });
      node.nodeValue = val;
    } else if (node._origUr) {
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

  setInterval(() => {
    fixSohaibContact();
    cleanCardsAndSvgs();
    renderDeveloperCredit();
  }, 1500);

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
