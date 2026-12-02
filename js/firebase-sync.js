// =========================================================
// UNIVERSAL ELECTRIC STORE - COMPLETE FIREBASE SYNC
// + 100% URDU / ENGLISH TRANSLATION (NASTALEEQ & EB GARAMOND)
// + HERO ANIMATED VIDEO LOGO + CLEANUP
// Replace the entire contents of js/firebase-sync.js with this file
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

// 1. Enable Mobile Pinch Zoom & Proper Viewport
function enableMobileZoom() {
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "viewport";
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", "width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes");
}

// 2. Replace Static Hero Logo with Animated Video (assets/hero-logo.mp4)
function setupHeroVideoLogo() {
  const heroArt = document.querySelector("#home .hero-art") || document.querySelector("#home > div:nth-of-type(2) > div:last-child");
  if (!heroArt) return;

  const oldImg = heroArt.querySelector("img.hero-logo") || heroArt.querySelector("img");
  if (oldImg && !heroArt.querySelector("video.ues-hero-video")) {
    const vid = document.createElement("video");
    vid.className = "ues-hero-video";
    vid.src = "assets/hero-logo.mp4";
    vid.poster = oldImg.src || "";
    vid.autoplay = true;
    vid.loop = true;
    vid.muted = true;
    vid.playsInline = true;
    vid.setAttribute("playsinline", "");
    vid.setAttribute("muted", "");
    vid.onerror = () => {
      // Fallback to image if assets/hero-logo.mp4 is not uploaded yet
      vid.style.display = "none";
      oldImg.style.display = "block";
    };
    oldImg.style.display = "none";
    heroArt.appendChild(vid);
  }
}

// 3. Sky Blue Language Button Above Left Hero Logo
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

// 4. Complete Urdu <-> English Dictionary (Every Word & Phrase Covered)
const EXACT_PHRASES = [
  ["السلامُ علیکم ورحمۃاللہ وبرکاتہ!", "Assalam-o-Alaikum Wa Rahmatullahi Wa Barakatuh!"],
  ["السلامُ علیکم ورحمۃاللہ وبرکاتہ", "Assalam-o-Alaikum Wa Rahmatullahi Wa Barakatuh"],
  ["یونیورسل الیکٹرک سٹور میں خوش آمدید", "Welcome to Universal Electric Store"],
  ["یونیورسل الیکٹرک سٹور", "Universal Electric Store"],
  ["میں خوش آمدید", "Welcome to Our Store"],
  ["ہمارے ہاں تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے۔", "All electrical goods are available at both wholesale and retail rates."],
  ["پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔", "Fans, lights, wiring, home appliances, and all types of electrical items — at fair prices with pure quality."],
  ["خریداری کریں", "Shop Now"],
  ["خصوصی آفرز دیکھیں", "View Special Offers"],
  ["ہول سیل + پرچون", "Wholesale + Retail"],
  ["کمیشن پالیسی", "Zero Commission Policy"],
  ["مناسب ریٹس", "Best Market Rates"],
  ["ہماری ڈیلر شپ", "Our Dealership"],
  ["ہم معیاری برانڈز کے مستند ڈیلر ہیں — خالص اور گارنٹی شدہ مصنوعات", "We are authorized dealers of quality brands — pure and guaranteed products"],
  ["ہول سیل پارٹنرز", "Wholesale Partners"],
  ["مستند ڈسٹری بیوٹرز", "Authorized Distributors"],
  ["آفیشل ڈیلرشپ", "Official Dealership"],
  ["آن لائن سیلرز", "Online Sellers"],
  ["پریمیم برانڈز", "Premium Brands"],
  ["تھوک سپلائرز", "Bulk Suppliers"],
  ["ہماری خاص پہچان", "Our Key Highlights"],
  ["بغیر کمیشن پالیسی", "Zero Commission Policy"],
  ["یہاں کسی بھی الیکٹریشن یا کاریگر کو کمیشن نہیں دی جاتی، تاکہ صارفین کو خالص اور سستا معیاری سامان براہِ راست مل سکے۔", "No commission is paid to any electrician or technician here, so customers get pure, affordable quality products directly."],
  ["نوٹ: چائینہ سامان", "Note: Chinese Items"],
  ["چائینہ سامان کی کوئی گارنٹی نہیں ہے (چائینہ آئٹمز پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔", "There is no guarantee on Chinese goods (no warranty or guarantee applies to Chinese items)."],
  ["ہول سیل اور پرچون", "Wholesale & Retail"],
  ["تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔", "All electrical items are available at both wholesale and retail rates — extra special discounts on bulk purchases."],
  ["ہماری کیٹیگریز", "Our Categories"],
  ["تمام", "All"],
  ["پنکھے", "Fans"],
  ["لائٹس", "Lights"],
  ["وائرنگ", "Wiring"],
  ["ہوم اپلائنسز", "Home Appliances"],
  ["سوئچز اور پلگ", "Switches & Plugs"],
  ["کولنگ", "Cooling"],
  ["نمایاں مصنوعات", "Featured Products"],
  ["معیاری الیکٹرک آئٹمز — براہِ راست آرڈر کریں", "Quality electrical items — order directly"],
  ["خصوصی ڈسکاؤنٹ اور آفرز", "Special Discounts & Offers"],
  ["محدود مدت کی خصوصی رعایت — آج ہی فائدہ اٹھائیں", "Limited-time special discounts — avail today"],
  ["تھوک خریداری پر مزید خاص رعایت", "Extra Special Discount on Bulk Purchases"],
  ["دکانداروں، ٹھیکیداروں اور بلک آرڈرز کے لیے خصوصی ہول سیل ریٹس دستیاب ہیں۔", "Special wholesale rates are available for shopkeepers, contractors, and bulk orders."],
  ["واٹس ایپ پر ریٹ پوچھیں", "Ask Rates on WhatsApp"],
  ["خاص مواقع کی مشترکہ تصاویر", "Special Occasions Gallery"],
  ["عید، قومی دن اور خصوصی تقریبات کی یادگار جھلکیاں", "Memorable highlights of Eid, national days, and special events"],
  ["ابھی تک کوئی خاص موقع تصویر شامل نہیں کی گئی", "No special occasion photo has been added yet"],
  ["سوالات و فیڈ بیک", "Questions & Feedback"],
  ["اپنا نام، سوال یا رائے لکھیں — آپ کا پیغام خودکار طریقے سے تیار ہو کر براہِ راست مینیجر محمد صہیب جندران کے واٹس ایپ نمبر پر چلا جائے گا۔", "Write your name, question, or feedback — your message will be automatically prepared and sent directly to Manager Muhammad Sohaib Jandaran's WhatsApp."],
  ["مینیجر محمد صہیب جندران", "Manager Muhammad Sohaib Jandaran"],
  ["آپ کا نام", "Your Name"],
  ["فون / واٹس ایپ نمبر", "Phone / WhatsApp Number"],
  ["سوال یا پیغام", "Question or Message"],
  ["واٹس ایپ پر بھیجیں", "Send on WhatsApp"],
  ["ہمارے بارے میں", "About Us"],
  ["چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ", "Chowk Shuhada near Police Station, Main Bazar Qila Didar Singh"],
  ["چیف ایگزیکیوٹو: محمد ارشد جندران", "Chief Executive: Muhammad Arshad Jandaran"],
  ["مینیجر: محمد صہیب جندران", "Manager: Muhammad Sohaib Jandaran"],
  ["فوری رابطہ", "Quick Contact"],
  ["واٹس ایپ پر آرڈر کریں", "Order on WhatsApp"],
  ["فون پر رابطہ کریں", "Contact via Phone"],
  ["ادائیگی کا ذریعہ:", "Payment Method:"],
  ["دکان کے اوقات: صبح 9:00 سے رات 10:00", "Store Hours: 9:00 AM to 10:00 PM"],
  ["صبح 9:00", "9:00 AM"],
  ["رات 10:00", "10:00 PM"],
  ["کارٹ میں ڈالیں", "Add to Cart"],
  ["آرڈر کریں", "Order Now"],
  ["کال کریں", "Call Now"],
  ["واٹس ایپ", "WhatsApp"],
  ["لاگ ان", "Login"],
  ["ہوم", "Home"],
  ["ڈیلرشپ", "Dealership"],
  ["خصوصیات", "Highlights"],
  ["کیٹیگریز", "Categories"],
  ["مصنوعات", "Products"],
  ["آفرز", "Offers"],
  ["گیلری", "Gallery"],
  ["رابطہ", "Contact"],
  ["پروڈکٹ تلاش کریں...", "Search products..."],
  ["اپنا نام لکھیں", "Enter your name"],
  ["اپنا سوال یا پیغام لکھیں...", "Write your question or message..."],
  ["رعایت", "OFF"],
  ["روپے", "Rs."]
];

// Sort longest phrases first so partial matches never break full sentences
EXACT_PHRASES.sort((a, b) => b[0].length - a[0].length);

function translateString(str, lang) {
  let out = str;
  if (lang === "en") {
    for (const [ur, en] of EXACT_PHRASES) {
      if (out.includes(ur)) {
        out = out.split(ur).join(en);
      }
    }
  }
  return out;
}

function applyLanguage(lang) {
  document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  document.documentElement.lang = lang;

  // Translate all visible text nodes
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || parent.tagName === "SCRIPT" || parent.tagName === "STYLE" || parent.id === "uesLangToggleBtn") continue;
    if (node._origUr === undefined) {
      node._origUr = node.nodeValue;
    }
    if (lang === "en") {
      node.nodeValue = translateString(node._origUr, "en");
    } else {
      node.nodeValue = node._origUr;
    }
  }

  // Translate placeholders & titles
  document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach(el => {
    if (el._origPh === undefined) el._origPh = el.getAttribute("placeholder") || "";
    el.setAttribute("placeholder", lang === "en" ? translateString(el._origPh, "en") : el._origPh);
  });
}

// 5. Clean Up Red Highlighted Items from PDF (Including English Sub-labels in Highlights)
function cleanRedPdfItems() {
  // Remove top-right duplicate small logo in header
  document.querySelectorAll("header img, nav img").forEach(img => {
    if (!img.closest("#home") && !img.classList.contains("jazz-logo") && !img.classList.contains("jazz-big")) {
      img.remove();
    }
  });

  // Remove unwanted English sub-labels inside Highlights / Features section
  document.querySelectorAll("section").forEach(sec => {
    if (sec.textContent.includes("بغیر کمیشن پالیسی") || sec.textContent.includes("Zero Commission Policy")) {
      sec.querySelectorAll("small, span, div, p").forEach(el => {
        if (el.children.length === 0) {
          const t = el.textContent.trim();
          if (/^(NO COMMISSION|CHINA ITEMS|WHOLESALE\s*&\s*RETAIL|QUALITY ASSURED|DIRECT RATE|BEST PRICE)$/i.test(t)) {
            el.remove();
          }
        }
      });
    }
  });

  // Remove Discount Badges & Old Prices in Featured Products (#products)
  const prodSec = document.getElementById("products");
  if (prodSec) {
    prodSec.querySelectorAll("del, s, .old-price, .price-old, .prod-badge, .discount-badge, .sale-badge, .badge-off").forEach(el => el.remove());
    prodSec.querySelectorAll("span, div").forEach(el => {
      if (el.children.length === 0 && /رعایت|%\s*off/i.test(el.textContent)) el.remove();
    });
  }

  // Remove Wholesale yellow tag above Deals (#deals)
  const dealSec = document.getElementById("deals");
  if (dealSec) {
    dealSec.querySelectorAll("span, div").forEach(el => {
      if (el.children.length === 0 && el.textContent.trim().includes("ہول سیل (تھوک) ریٹس")) el.remove();
    });
  }

  // Clean Call buttons in Electricians section
  document.querySelectorAll(".ues-elec-call").forEach(btn => {
    if (btn.textContent.includes("📞")) {
      btn.textContent = currentLang === "en" ? "Call Now" : "کال کریں";
    }
  });

  // Remove footer developer credit line
  document.querySelectorAll("footer p, footer div, footer span").forEach(el => {
    if (el.textContent.includes("Syed Nain Alvi") || el.textContent.includes("923147091176")) {
      el.remove();
    }
  });
}

// 6. Initialize Everything + Firebase Cloud Sync
async function initSync() {
  document.documentElement.lang = "ur";
  document.documentElement.dir = "rtl";

  enableMobileZoom();
  cleanRedPdfItems();
  setupHeroVideoLogo();
  setupLanguageButton();

  setInterval(() => {
    cleanRedPdfItems();
    setupHeroVideoLogo();
    setupLanguageButton();
    if (currentLang === "en") applyLanguage("en");
  }, 1200);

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
