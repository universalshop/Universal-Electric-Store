// ==========================================================================
// Universal Electric Store - Complete Firebase Auto-Sync & Interactive Enhancements
// Replace ALL contents of your existing js/firebase-sync.js with this file
// ==========================================================================

const BASE = "https://www.gstatic" + ".com/firebasejs/11.0.1/";

const firebaseConfig = {
  apiKey: "AIzaSyAUSEFUinzUmyDSiIixqQelAJBoauT_sJI",
  authDomain: "universal-electric-store.firebaseapp.com",
  projectId: "universal-electric-store",
  storageBucket: "universal-electric-store.firebasestorage.app",
  messagingSenderId: "512396960977",
  appId: "1:512396960977:web:0be203de0a0d63c33691f0"
};

const DEFAULT_ELECTRICIANS = [
  {
    id: "elec_1",
    name: "استاد محمد رمضان",
    phone: "0300-6492387",
    wa: "923006492387",
    experience: "12 سال کا تجربہ",
    skills: "مکمل گھر و کمرشل وائرنگ، ڈی پی باکس، یو پی ایس اور سولر فٹنگ",
    shop: "یونیورسل الیکٹرک سٹور",
    photo: ""
  },
  {
    id: "elec_2",
    name: "محمد بلال الیکٹریشن",
    phone: "0326-6292323",
    wa: "923266292323",
    experience: "8 سال کا تجربہ",
    skills: "انڈر گراؤنڈ پائپنگ، ایل ای ڈی لائٹنگ، سیلنگ فین اور بریکر پینل",
    shop: "یونیورسل الیکٹرک سٹور",
    photo: ""
  },
  {
    id: "elec_3",
    name: "حافظ عمران علی",
    phone: "0300-6492387",
    wa: "923006492387",
    experience: "10 سال کا تجربہ",
    skills: "ہوم اپلائنسز ریپئرنگ، استری، واشنگ مشین اور واٹر پمپ موٹر",
    shop: "یونیورسل الیکٹرک سٹور",
    photo: ""
  },
  {
    id: "elec_4",
    name: "محمد عثمان جندران",
    phone: "0326-6292323",
    wa: "923266292323",
    experience: "6 سال کا تجربہ",
    skills: "انورٹر اے سی وائرنگ، جنریٹر چینج اوور سوئچ اور فالٹ ٹریسنگ",
    shop: "یونیورسل الیکٹرک سٹور",
    photo: ""
  },
  {
    id: "elec_5",
    name: "وقاص احمد ٹیکنیشن",
    phone: "0300-6492387",
    wa: "923006492387",
    experience: "7 سال کا تجربہ",
    skills: "سیکیورٹی کیمرے، انٹرکام، ڈور بیل اور سمارٹ سوئچ بورڈ انسٹالیشن",
    shop: "یونیورسل الیکٹرک سٹور",
    photo: ""
  }
];

const INITIAL_BACKUP = {
  "ues_categories_v1": "[{\"id\":\"fans\",\"name\":\"پنکھے\",\"icon\":\"🌀\"},{\"id\":\"lights\",\"name\":\"لائٹس\",\"icon\":\"💡\"},{\"id\":\"wiring\",\"name\":\"وائرنگ\",\"icon\":\"🔌\"},{\"id\":\"appliances\",\"name\":\"ہوم اپلائنسز\",\"icon\":\"🏠\"},{\"id\":\"switches\",\"name\":\"سوئچز اور پلگ\",\"icon\":\"🔘\"},{\"id\":\"cooling\",\"name\":\"کولنگ\",\"icon\":\"❄️\"}]",
  "ues_design_v1": "{\"#home > div:nth-of-type(2) > div:nth-of-type(2)\":{\"css\":\"\",\"hidden\":true,\"deleted\":true,\"label\":\"div.hero-flag-wrap — پاکستان زندہ باد\"},\"#home > div:nth-of-type(2) > div:nth-of-type(3) > img:nth-of-type(1)\":{\"css\":\"width:170%\",\"hidden\":false,\"deleted\":false,\"label\":\"img.hero-logo\"},\"#home > div:nth-of-type(2) > div:nth-of-type(3)\":{\"css\":\"transform:translate(-105px,4px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-art — ⚡\"},\"#heroTitle\":{\"css\":\"width:125%;padding:7px;transform:translate(0px,10px);font-size:41px;color:#ffffff;line-height:1.1\",\"hidden\":false,\"deleted\":false,\"label\":\"h1.ds-selected — یونیورسل الیکٹرک سٹور میں خوش \"},\"#home > div:nth-of-type(2) > div:nth-of-type(1)\":{\"css\":\"transform:translate(1px,0px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-content — السلامُ علیکم ورحمۃاللہ وبرکات\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > span:nth-of-type(1)\":{\"css\":\"transform:translate(-165px,-105px)\",\"hidden\":false,\"deleted\":false,\"label\":\"span.hero-badge — السلامُ علیکم ورحمۃاللہ وبرکات\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2)\":{\"css\":\"transform:translate(0px,25px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-points — ✅ ہول سیل + پرچون ✅ کمیشن پالی\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(1)\":{\"css\":\"transform:translate(0px,30px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-buttons — خریداری کریں خصوصی آفرز دیکھیں\"},\"#heroSub\":{\"css\":\"transform:translate(0px,35px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.hero-sub — پنکھے، لائٹس، وائرنگ، ہوم اپلا\"},\"#heroHighlight\":{\"css\":\"transform:translate(0px,35px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.hero-highlight — ہمارے ہاں تمام الیکٹرک سامان ہ\"},\"#dealership > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:14px;transform:translate(0px,-15px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — ہماری ڈیلر شپ\"},\"#categories > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"zoom:85%;width:20%;padding:27px\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — ہماری کیٹیگریز\"},\"#products > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:6px;transform:translate(0px,-20px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — نمایاں مصنوعات\"},\"#deals > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"zoom:95%;padding:8px;transform:translate(0px,-10px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — خصوصی ڈسکاؤنٹ اور آفرز\"},\"#deals > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(2) > h3:nth-of-type(1)\":{\"css\":\"padding:8px;transform:translate(0px,-20px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h3.ds-selected — تھوک خریداری پر مزید خاص رعایت\"},\"#occasions > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:11px;transform:translate(0px,-5px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — خاص مواقع کی مشترکہ تصاویر\"},\"#feedback > div:nth-of-type(1) > div:nth-of-type(1) > p:nth-of-type(1)\":{\"css\":\"transform:translate(0px,5px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.ds-selected — اپنا نام، سوال یا رائے لکھیں —\"},\"#feedback > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:5px;font-size:29px;color:#0035a8\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — سوالات و فیڈ بیک\"},\"#numPop\":{\"css\":\"transform:translate(105px,-63px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.mini-pop — 0326-6292323 — آپشن منتخب کریں\"}}",
  "ues_edits_v1": "{\"heroBadge#0\":\"السلامُ علیکم ورحمۃاللہ وبرکاتہ!\",\"fbP#0\":\"\\n اپنا نام، سوال یا رائے لکھیں — آپ کا پیغام خودکار طریقے سے تیار ہو کر براہِ راست\\n <strong class=\\\"\\\">مینیجر محمد صہیب جندران</strong> کے واٹس ایپ نمبر پر چلا جائے گا۔\\n \"}",
  "ues_settings_v1": "{\"storeName\":\"یونیورسل الیکٹرک سٹور\",\"heroTitle\":\"یونیورسل الیکٹرک سٹور میں خوش آمدید\",\"heroHighlight\":\"ہمارے ہاں تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے۔\",\"heroSub\":\"پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔\",\"commission\":\"یہاں کسی بھی الیکٹریشن یا کاریگر کو کمیشن نہیں دی جاتی، تاکہ صارفین کو خالص اور سستا معیاری سامان براہِ راست مل سکے۔\",\"chinaNote\":\"چائینہ سامان کی کوئی گارنٹی نہیں ہے (چائینہ آئٹمز پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔\",\"wholesale\":\"تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔\",\"address\":\"چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ\",\"ceoName\":\"چیف ایگزیکیوٹو: محمد ارشد جندران\",\"ceoNumber\":\"0300-6492387\",\"ceoWa\":\"923006492387\",\"mgrName\":\"مینیجر: محمد صہیب جندران\",\"mgrNumber\":\"0326-6292323\",\"mgrWa\":\"923266292323\",\"jazzTitle\":\"Universal Electric Store\",\"jazzNumber\":\"0326-6292323\",\"hoursOpen\":\"صبح 9:00\",\"hoursClose\":\"رات 10:00\",\"closed\":false,\"closedNotice\":\"\",\"colors\":{\"navy\":\"#0a1733\",\"blue\":\"#2563eb\",\"amber\":\"#f7b32b\",\"bg\":\"#f4f7fc\"},\"paletteVersion\":2,\"passwords\":{\"owner\":\"Owner@2026\",\"ceo\":\"CEO@2026\",\"manager\":\"Manager@2026\"},\"hiddenSections\":[],\"heroBg\":\"\",\"heroBgOpacity\":35,\"fontFamily\":\"\\\"Noto Nastaliq Urdu\\\", \\\"Noto Sans Arabic\\\", serif\",\"baseFontSize\":16,\"fontWeight\":\"400\",\"lineHeight\":1.7,\"fontURL\":\"\",\"fontFile\":\"\",\"fontFileName\":\"\"}",
  "ues_texts_v1": "{\"body:nth-of-type(1) > footer:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(3) > div:nth-of-type(2)\":\"\\n <div class=\\\"contact-name\\\" id=\\\"mgrNameText\\\" data-ed=\\\"mgrName\\\" data-ed-uid=\\\"mgrName#0\\\" spellcheck=\\\"false\\\">مینیجر: محمد صہیب جندران</div>\\n <div class=\\\"contact-num\\\" id=\\\"mgrNum\\\" data-number=\\\"0326-6292323\\\" data-wa=\\\"923266292323\\\">0326-6492323</div>\\n <div class=\\\"contact-actions\\\" id=\\\"mgrActions\\\">\\n <a class=\\\"mini-btn call\\\" id=\\\"mgrCall\\\" href=\\\"tel:03266292323\\\">📞 کال کریں</a>\\n <a class=\\\"mini-btn wa\\\" id=\\\"mgrWa\\\" href=\\\"https://wa.me/923266292323\\\" target=\\\"_blank\\\" rel=\\\"noopener\\\">💬 واٹس ایپ</a>\\n <span class=\\\"mini-btn jazz\\\"><img class=\\\"jazz-logo\\\" src=\\\"assets/jazzcash.svg\\\" alt=\\\"JazzCash\\\"></span>\\n </div>\\n \",\"body:nth-of-type(1) > footer:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(4)\":\"\\n <h4 data-ed=\\\"footH3\\\" data-ed-uid=\\\"footH3#0\\\" spellcheck=\\\"false\\\">فوری رابطہ</h4>\\n <a class=\\\"btn btn-primary btn-block\\\" id=\\\"footWaBtn\\\" href=\\\"https://wa.me/923266292323\\\" target=\\\"_blank\\\" rel=\\\"noopener\\\" data-ed=\\\"footWaBtn\\\" data-ed-uid=\\\"footWaBtn#0\\\" spellcheck=\\\"false\\\">واٹس ایپ پر آرڈر کریں</a>\\n <a class=\\\"btn btn-outline btn-block\\\" id=\\\"footTelBtn\\\" href=\\\"tel:03266292323\\\" data-ed=\\\"footTelBtn\\\" data-ed-uid=\\\"footTelBtn#0\\\" spellcheck=\\\"false\\\">📞 فون پر رابطہ کریں</a>\\n <div class=\\\"pay-strip\\\">\\n <span data-ed=\\\"payLabel\\\" data-ed-uid=\\\"payLabel#0\\\" spellcheck=\\\"false\\\">ادائیگی کا ذریعہ:</span>\\n <img src=\\\"assets/jazzcash.svg\\\" alt=\\\"JazzCash\\\" class=\\\"jazz-big\\\">\\n </div>\\n <p class=\\\"footer-hours\\\" id=\\\"hoursText\\\">دکان کے اوقات: صبح 9:00 سے رات 10:00</p>\\n \"}",
  "ues_electricians_v1": JSON.stringify(DEFAULT_ELECTRICIANS),
  "ues_custom_card_imgs_v1": "{}",
  "ues_custom_label_pos_v1": "{}"
};

const UES_KEYS = [
  "ues_categories_v1",
  "ues_dealers_v1",
  "ues_design_v1",
  "ues_edits_v1",
  "ues_products_v1",
  "ues_settings_v1",
  "ues_texts_v1",
  "ues_orders_v1",
  "ues_occasions_v1",
  "ues_electricians_v1",
  "ues_custom_card_imgs_v1",
  "ues_custom_label_pos_v1"
];

let isSyncingFromCloud = false;

// 1. Enable Pinch Zoom In / Zoom Out on All Mobile Browsers
function enablePinchZoom() {
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "viewport";
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", "width=device-width, initial-scale=1.0, minimum-scale=0.5, maximum-scale=5.0, user-scalable=yes");
}

// 2. Check Strict Admin Login State (Owner / CEO / Manager)
function isAdminLoggedIn() {
  const role = sessionStorage.getItem("ues_role") || localStorage.getItem("ues_logged_role") || "";
  if (role && ["owner", "ceo", "manager", "admin"].includes(role.toLowerCase())) return true;
  if (document.body.classList.contains("edit-mode") || document.body.classList.contains("design-mode") || document.body.classList.contains("admin-mode")) return true;
  const adminBar = document.querySelector("#adminBar, .admin-bar, #designBar, .design-bar");
  if (adminBar && getComputedStyle(adminBar).display !== "none") return true;
  return false;
}

function updateAdminVisibility() {
  if (isAdminLoggedIn()) {
    document.body.classList.add("ues-is-admin");
  } else {
    document.body.classList.remove("ues-is-admin");
  }
}

// 3. Hero Section: Waving SVG Pakistan Flag + Two-Line Title Split
function enhanceHeroSection() {
  const heroContent = document.querySelector("#home .hero-content");
  if (heroContent && !document.getElementById("ues-pk-flag-badge")) {
    const flagBadge = document.createElement("div");
    flagBadge.id = "ues-pk-flag-badge";
    flagBadge.className = "ues-pk-flag-badge ues-draggable-label";
    flagBadge.setAttribute("data-drag-id", "hero_pk_flag");
    flagBadge.innerHTML = `
      <svg class="ues-pk-flag-svg" viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg">
        <rect width="36" height="24" fill="#01411c"/>
        <rect width="9" height="24" fill="#ffffff"/>
        <circle cx="23.5" cy="12" r="6.2" fill="#ffffff"/>
        <circle cx="25.2" cy="10.8" r="5.1" fill="#01411c"/>
        <polygon points="26.5,7.2 27.3,9.5 29.7,9.5 27.8,10.9 28.5,13.2 26.5,11.8 24.5,13.2 25.2,10.9 23.3,9.5 25.7,9.5" fill="#ffffff"/>
      </svg>
      <span>پاکستان زندہ باد</span>
    `;
    heroContent.insertBefore(flagBadge, heroContent.firstChild);
  }

  const heroBadge = document.querySelector("#home .hero-badge");
  if (heroBadge) {
    heroBadge.classList.add("ues-draggable-label");
    heroBadge.setAttribute("data-drag-id", "hero_salam_badge");
  }

  const heroTitle = document.getElementById("heroTitle");
  if (heroTitle && !heroTitle.querySelector(".ues-hero-line1")) {
    const rawText = (heroTitle.textContent || "").trim();
    if (rawText.includes("خوش آمدید")) {
      heroTitle.innerHTML = `<span class="ues-hero-line1">یونیورسل الیکٹرک سٹور</span><span class="ues-hero-line2">میں خوش آمدید</span>`;
    } else if (rawText.length > 0) {
      heroTitle.innerHTML = `<span class="ues-hero-line1">${rawText}</span><span class="ues-hero-line2">میں خوش آمدید</span>`;
    }
  }
}

// 4. Image Compression Helper (Keeps Firebase fast & under 1MB limit)
function compressImageFile(file, maxWidth = 800, quality = 0.78) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// 5. Enhance Dealership, Categories, Featured Products & Deals Cards (Full-Box Images + Unified Bar)
function enhanceAllCards() {
  let savedImgs = {};
  try { savedImgs = JSON.parse(localStorage.getItem("ues_custom_card_imgs_v1") || "{}"); } catch (e) {}

  // Unify English & Urdu titles in Dealership cards on a single bar
  document.querySelectorAll("#dealership .dealer-card, #dealership .card, #dealership > div > div > div").forEach((card, idx) => {
    const headings = card.querySelectorAll("h3, h4, .dealer-title, .en-title, .ur-title");
    if (headings.length >= 2 && !card.querySelector(".ues-unified-bar")) {
      const t1 = headings[0].textContent.trim();
      const t2 = headings[1].textContent.trim();
      if (t1 && t2) {
        const bar = document.createElement("div");
        bar.className = "ues-unified-bar";
        bar.innerHTML = `<span class="en-part">${t1}</span> <span>|</span> <span>${t2}</span>`;
        headings[0].style.display = "none";
        headings[1].style.display = "none";
        headings[1].parentNode.insertBefore(bar, headings[1]);
      }
    }
  });

  // Add full-box image upload button (Admin Only) on Dealership, Categories, Products, Deals
  const selectors = [
    "#dealership .dealer-card, #dealership .card",
    "#categories .cat-card, #categories .category-card",
    "#products .prod-card, #products .product-card",
    "#deals .prod-card, #deals .product-card, #deals .deal-card"
  ];

  selectors.forEach((sel, sIdx) => {
    document.querySelectorAll(sel).forEach((card, cIdx) => {
      const cardKey = `card_${sIdx}_${cIdx}`;
      const mediaBox = card.querySelector(".dealer-top, .cat-icon, .prod-img, .product-img, .card-top, .media-box") || card.firstElementChild || card;
      if (!mediaBox) return;

      mediaBox.classList.add("ues-card-media-box");
      if (savedImgs[cardKey]) {
        mediaBox.style.backgroundImage = `url('${savedImgs[cardKey]}')`;
        mediaBox.classList.add("has-custom-img");
      }

      if (!mediaBox.querySelector(".ues-img-upload-btn")) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ues-img-upload-btn ues-admin-only";
        btn.innerHTML = "🖼️ تصویر بدلیں";
        btn.onclick = (ev) => {
          ev.stopPropagation();
          ev.preventDefault();
          if (!isAdminLoggedIn()) return;
          const inp = document.createElement("input");
          inp.type = "file";
          inp.accept = "image/*";
          inp.onchange = async (fe) => {
            if (!fe.target.files || !fe.target.files[0]) return;
            const dataUrl = await compressImageFile(fe.target.files[0]);
            mediaBox.style.backgroundImage = `url('${dataUrl}')`;
            mediaBox.classList.add("has-custom-img");
            savedImgs[cardKey] = dataUrl;
            localStorage.setItem("ues_custom_card_imgs_v1", JSON.stringify(savedImgs));
          };
          inp.click();
        };
        mediaBox.appendChild(btn);
      }
    });
  });
}

// 6. Enforce Strict Admin Privacy on Special Occasions (#occasions) Upload Button
function protectOccasionsPrivacy() {
  const occSection = document.getElementById("occasions");
  if (!occSection) return;
  occSection.querySelectorAll("button, .btn").forEach((btn) => {
    const txt = btn.textContent || "";
    if (txt.includes("شامل کریں") || txt.includes("اپ لوڈ") || txt.includes("نئی تصویر")) {
      btn.classList.add("ues-admin-only");
      btn.addEventListener("click", (e) => {
        if (!isAdminLoggedIn()) {
          e.stopImmediatePropagation();
          e.preventDefault();
          alert("یہ سہولت صرف اونر، سی ای او یا مینیجر کے لیے ہے۔ براہِ کرم پہلے لاگ ان کریں۔");
        }
      }, true);
    }
  });
}

// 7. Render Certified Electricians (Karigar) Section with 5 Cards + Admin Edit
function renderElectriciansSection() {
  let list = DEFAULT_ELECTRICIANS;
  try {
    const raw = localStorage.getItem("ues_electricians_v1");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) list = parsed;
    }
  } catch (e) {}

  // Hide any old empty placeholder electrician section if present
  document.querySelectorAll("section").forEach((sec) => {
    if (sec.id !== "ues-electricians-section" && (sec.textContent || "").includes("ہمارے مستند کاریگر")) {
      sec.style.display = "none";
    }
  });

  let sec = document.getElementById("ues-electricians-section");
  if (!sec) {
    sec = document.createElement("section");
    sec.id = "ues-electricians-section";
    const footer = document.querySelector("footer");
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(sec, footer);
    } else {
      document.body.appendChild(sec);
    }
  }

  sec.innerHTML = `
    <div class="ues-elec-container">
      <h2 class="ues-elec-title">🛠️ ہمارے مستند کاریگر (الیکٹریشنز)</h2>
      <p class="ues-elec-sub">یونیورسل الیکٹرک سٹور کے تصدیق شدہ اور تجربہ کار الیکٹریشنز سے براہِ راست رابطہ کریں</p>
      <div class="ues-elec-grid">
        ${list.slice(0, 5).map((item, idx) => `
          <div class="ues-elec-card">
            <div class="ues-elec-photo-wrap">
              ${item.photo
                ? `<img src="${item.photo}" alt="${item.name}">`
                : `<div class="ues-elec-placeholder"><span class="icon">👷‍♂️</span><span>کاریگر کی تصویر</span></div>`
              }
              <span class="ues-elec-shop-tag">🏪 ${item.shop || "یونیورسل الیکٹرک سٹور"}</span>
              <button type="button" class="ues-img-upload-btn ues-admin-only" data-elec-photo="${idx}">🖼️ تصویر / ترمیم</button>
            </div>
            <div class="ues-elec-body">
              <h3 class="ues-elec-name">${item.name}</h3>
              <div class="ues-elec-meta"><strong>⏳ تجربہ:</strong> ${item.experience}</div>
              <div class="ues-elec-meta"><strong>⚡ قابلیت / مہارت:</strong> ${item.skills}</div>
              <div class="ues-elec-meta"><strong>📞 رابطہ نمبر:</strong> <span dir="ltr">${item.phone}</span></div>
              <div class="ues-elec-actions">
                <a class="ues-elec-btn call" href="tel:${item.phone.replace(/[^0-9+]/g, "")}">📞 کال کریں</a>
                <a class="ues-elec-btn wa" href="https://wa.me/${item.wa || "923266292323"}" target="_blank" rel="noopener">💬 واٹس ایپ</a>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;

  sec.querySelectorAll("[data-elec-photo]").forEach((btn) => {
    btn.onclick = () => {
      if (!isAdminLoggedIn()) return;
      const idx = parseInt(btn.getAttribute("data-elec-photo"), 10);
      const item = list[idx];
      const newName = prompt("کاریگر کا نام:", item.name);
      if (newName === null) return;
      const newPhone = prompt("موبائل نمبر (مثلاً 0300-1234567):", item.phone);
      if (newPhone === null) return;
      const newExp = prompt("تجربہ (مثلاً 10 سال کا تجربہ):", item.experience);
      if (newExp === null) return;
      const newSkills = prompt("قابلیت اور مہارت (Skills):", item.skills);
      if (newSkills === null) return;

      item.name = newName.trim() || item.name;
      item.phone = newPhone.trim() || item.phone;
      item.wa = "92" + item.phone.replace(/[^0-9]/g, "").replace(/^0/, "");
      item.experience = newExp.trim() || item.experience;
      item.skills = newSkills.trim() || item.skills;
      item.shop = "یونیورسل الیکٹرک سٹور";

      if (confirm("کیا آپ اس کاریگر کی تصویر بھی اپ لوڈ کرنا چاہتے ہیں؟")) {
        const inp = document.createElement("input");
        inp.type = "file";
        inp.accept = "image/*";
        inp.onchange = async (fe) => {
          if (fe.target.files && fe.target.files[0]) {
            item.photo = await compressImageFile(fe.target.files[0], 600, 0.8);
          }
          localStorage.setItem("ues_electricians_v1", JSON.stringify(list));
          renderElectriciansSection();
          updateAdminVisibility();
        };
        inp.click();
      } else {
        localStorage.setItem("ues_electricians_v1", JSON.stringify(list));
        renderElectriciansSection();
        updateAdminVisibility();
      }
    };
  });
}

// 8. Draggable Badges (Pakistan Zindabad & Assalam-o-Alaikum) for Admin Mode
function enableDraggableBadges() {
  let posMap = {};
  try { posMap = JSON.parse(localStorage.getItem("ues_custom_label_pos_v1") || "{}"); } catch (e) {}

  document.querySelectorAll(".ues-draggable-label").forEach((el) => {
    const id = el.getAttribute("data-drag-id");
    if (id && posMap[id] && window.innerWidth > 768) {
      el.style.transform = `translate(${posMap[id].x}px, ${posMap[id].y}px)`;
    }

    let startX = 0, startY = 0, curX = (posMap[id]?.x || 0), curY = (posMap[id]?.y || 0), dragging = false;

    const onDown = (e) => {
      if (!isAdminLoggedIn()) return;
      dragging = true;
      const pt = e.touches ? e.touches[0] : e;
      startX = pt.clientX - curX;
      startY = pt.clientY - curY;
    };

    const onMove = (e) => {
      if (!dragging) return;
      const pt = e.touches ? e.touches[0] : e;
      curX = pt.clientX - startX;
      curY = pt.clientY - startY;
      el.style.transform = `translate(${curX}px, ${curY}px)`;
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (id) {
        posMap[id] = { x: curX, y: curY };
        localStorage.setItem("ues_custom_label_pos_v1", JSON.stringify(posMap));
      }
    };

    el.addEventListener("mousedown", onDown);
    el.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchend", onUp);
  });
}

// 9. Floating Live Settings Button on Main Page (Admin Only)
function createFloatingSettingsButton() {
  if (document.getElementById("ues-floating-settings-btn")) return;
  const btn = document.createElement("button");
  btn.id = "ues-floating-settings-btn";
  btn.type = "button";
  btn.className = "ues-admin-only";
  btn.innerHTML = "⚙️ لائیو پیج سیٹنگز";
  btn.onclick = () => {
    const existingPanel = document.querySelector("#ownerModal, #settingsModal, #adminPanel, .owner-panel-btn, [data-open-settings]");
    if (existingPanel) {
      existingPanel.click();
    } else {
      alert("لائیو ایڈٹ موڈ فعال ہے! آپ کسی بھی کارڈ کی تصویر بدل سکتے ہیں، کاریگر کی تفصیل ترمیم کر سکتے ہیں، یا بیجز کو موو کر سکتے ہیں۔");
    }
  };
  document.body.appendChild(btn);
}

// 10. Initialize Firebase Cloud Auto-Sync
async function initSync() {
  enablePinchZoom();
  enhanceHeroSection();
  enhanceAllCards();
  protectOccasionsPrivacy();
  renderElectriciansSection();
  enableDraggableBadges();
  createFloatingSettingsButton();
  updateAdminVisibility();

  setInterval(() => {
    updateAdminVisibility();
    protectOccasionsPrivacy();
  }, 1500);

  try {
    const { initializeApp } = await import(BASE + "firebase-app.js");
    const { getFirestore, doc, getDoc, setDoc } = await import(BASE + "firebase-firestore.js");

    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const STORE_DOC = doc(db, "store_data", "main_store");

    const origSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (key, value) {
      origSetItem(key, value);
      if (!isSyncingFromCloud && UES_KEYS.includes(key)) {
        const payload = {};
        UES_KEYS.forEach((k) => {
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
      UES_KEYS.forEach((k) => {
        if (cloudData[k] && localStorage.getItem(k) !== cloudData[k]) {
          localStorage.setItem(k, cloudData[k]);
          changed = true;
        }
      });
      isSyncingFromCloud = false;
      if (changed) {
        enhanceAllCards();
        renderElectriciansSection();
      }
    } else {
      const payload = { ...INITIAL_BACKUP };
      UES_KEYS.forEach((k) => {
        const val = localStorage.getItem(k);
        if (val && val !== "{}" && val !== "[]") payload[k] = val;
      });
      await setDoc(STORE_DOC, { payload, updatedAt: Date.now() });
      isSyncingFromCloud = true;
      Object.keys(payload).forEach((k) => localStorage.setItem(k, payload[k]));
      isSyncingFromCloud = false;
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
