// =========================================================
// UNIVERSAL ELECTRIC STORE - FIREBASE SYNC + PDF CLEANUP
// + SKY BLUE URDU/ENGLISH TOGGLE + ADMIN PRIVACY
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

function enableMobileZoom() {
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "viewport";
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", "width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes");
}

function setupLanguageButton() {
  const heroArt = document.querySelector("#home .hero-art") || document.querySelector("#home > div:nth-of-type(2) > div:last-child");
  if (!heroArt || document.getElementById("uesLangToggleBtn")) return;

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

const EN_DICT = {
  "یونیورسل الیکٹرک سٹور": "Universal Electric Store",
  "میں خوش آمدید": "Welcome to Our Store",
  "خریداری کریں": "Shop Now",
  "خصوصی آفرز دیکھیں": "View Special Offers",
  "ہول سیل + پرچون": "Wholesale + Retail",
  "کمیشن پالیسی": "Zero Commission Policy",
  "مناسب ریٹس": "Best Market Rates",
  "ہماری ڈیلر شپ": "Our Dealership",
  "ہماری خاص پہچان": "Our Identity",
  "ہماری کیٹیگریز": "Our Categories",
  "نمایاں مصنوعات": "Featured Products",
  "خصوصی ڈسکاؤنٹ اور آفرز": "Special Discounts & Offers",
  "خاص مواقع کی مشترکہ تصاویر": "Special Occasions Gallery",
  "سوالات و فیڈ بیک": "Questions & Feedback",
  "ہمارے بارے میں": "About Us",
  "ہمارے مستند کاریگر (الیکٹریشنز)": "Our Certified Electricians",
  "کارٹ میں ڈالیں": "Add to Cart",
  "لاگ ان": "Login",
  "پروڈکٹ تلاش کریں...": "Search products..."
};

function applyLanguage(lang) {
  document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  document.documentElement.lang = lang;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || parent.tagName === "SCRIPT" || parent.tagName === "STYLE" || parent.id === "uesLangToggleBtn") continue;
    if (!node._origUr) node._origUr = node.nodeValue;
    if (lang === "en") {
      let txt = node._origUr.trim();
      if (EN_DICT[txt]) {
        node.nodeValue = node.nodeValue.replace(txt, EN_DICT[txt]);
      } else {
        Object.keys(EN_DICT).forEach(urKey => {
          if (txt.includes(urKey)) {
            node.nodeValue = node.nodeValue.replace(urKey, EN_DICT[urKey]);
          }
        });
      }
    } else if (node._origUr) {
      node.nodeValue = node._origUr;
    }
  }
}

function cleanRedPdfItems() {
  // 1. Remove top-right duplicate small logo in header
  document.querySelectorAll("header img, nav img").forEach(img => {
    if (!img.closest("#home") && !img.classList.contains("jazz-logo") && !img.classList.contains("jazz-big")) {
      img.remove();
    }
  });

  // 2. Remove Discount Badges & Old Prices in Featured Products (#products)
  const prodSec = document.getElementById("products");
  if (prodSec) {
    prodSec.querySelectorAll("del, s, .old-price, .price-old, .prod-badge, .discount-badge, .sale-badge, .badge-off").forEach(el => el.remove());
    prodSec.querySelectorAll("span, div").forEach(el => {
      if (el.children.length === 0 && /رعایت|%\s*off/i.test(el.textContent)) el.remove();
    });
  }

  // 3. Remove Wholesale yellow tag above Deals (#deals)
  const dealSec = document.getElementById("deals");
  if (dealSec) {
    dealSec.querySelectorAll("span, div").forEach(el => {
      if (el.children.length === 0 && el.textContent.trim().includes("ہول سیل (تھوک) ریٹس")) el.remove();
    });
  }

  // 4. Clean Call buttons in Electricians section
  document.querySelectorAll(".ues-elec-call").forEach(btn => {
    btn.textContent = "کال کریں";
  });

  // 5. Remove footer developer credit line
  document.querySelectorAll("footer p, footer div, footer span").forEach(el => {
    if (el.textContent.includes("Syed Nain Alvi") || el.textContent.includes("923147091176")) {
      el.remove();
    }
  });
}

async function initSync() {
  enableMobileZoom();
  cleanRedPdfItems();
  setupLanguageButton();
  setInterval(cleanRedPdfItems, 1200);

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
