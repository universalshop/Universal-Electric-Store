// ==========================================================================
// UNIVERSAL ELECTRIC STORE - FIREBASE SYNC + FULL VISUAL STUDIO & KARIGAR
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

const INITIAL_BACKUP = {
  "ues_categories_v1": "[{\"id\":\"fans\",\"name\":\"پنکھے\",\"icon\":\"🌀\"},{\"id\":\"lights\",\"name\":\"لائٹس\",\"icon\":\"💡\"},{\"id\":\"wiring\",\"name\":\"وائرنگ\",\"icon\":\"🔌\"},{\"id\":\"appliances\",\"name\":\"ہوم اپلائنسز\",\"icon\":\"🏠\"},{\"id\":\"switches\",\"name\":\"سوئچز اور پلگ\",\"icon\":\"🔘\"},{\"id\":\"cooling\",\"name\":\"کولنگ\",\"icon\":\"❄️\"}]",
  "ues_edits_v1": "{\"heroBadge#0\":\"السلامُ علیکم ورحمۃاللہ وبرکاتہ!\",\"fbP#0\":\"اپنا نام، سوال یا رائے لکھیں — آپ کا پیغام خودکار طریقے سے تیار ہو کر براہِ راست <strong>مینیجر محمد صہیب جندران</strong> کے واٹس ایپ نمبر پر چلا جائے گا۔\"}",
  "ues_settings_v1": "{\"storeName\":\"یونیورسل الیکٹرک سٹور\",\"heroTitle\":\"یونیورسل الیکٹرک سٹور میں خوش آمدید\",\"heroHighlight\":\"ہمارے ہاں تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے۔\",\"heroSub\":\"پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔\",\"commission\":\"یہاں کسی بھی الیکٹریشن یا کاریگر کو کمیشن نہیں دی جاتی، تاکہ صارفین کو خالص اور سستا معیاری سامان براہِ راست مل سکے۔\",\"chinaNote\":\"چائینہ سامان کی کوئی گارنٹی نہیں ہے (چائینہ آئٹمز پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔\",\"wholesale\":\"تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔\",\"address\":\"چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ\",\"ceoName\":\"چیف ایگزیکیوٹو: محمد ارشد جندران\",\"ceoNumber\":\"0300-6492387\",\"ceoWa\":\"923006492387\",\"mgrName\":\"مینیجر: محمد صہیب جندران\",\"mgrNumber\":\"0326-6292323\",\"mgrWa\":\"923266292323\",\"jazzTitle\":\"Universal Electric Store\",\"jazzNumber\":\"0326-6292323\",\"hoursOpen\":\"صبح 9:00\",\"hoursClose\":\"رات 10:00\",\"closed\":false,\"closedNotice\":\"\",\"colors\":{\"navy\":\"#0a1733\",\"blue\":\"#2563eb\",\"amber\":\"#f7b32b\",\"bg\":\"#f4f7fc\"},\"paletteVersion\":2,\"passwords\":{\"owner\":\"Owner@2026\",\"ceo\":\"CEO@2026\",\"manager\":\"Manager@2026\"},\"hiddenSections\":[],\"heroBg\":\"\",\"heroBgOpacity\":35,\"fontFamily\":\"\\\"Noto Nastaliq Urdu\\\", \\\"Noto Sans Arabic\\\", serif\",\"baseFontSize\":16,\"fontWeight\":\"400\",\"lineHeight\":1.7,\"fontURL\":\"\",\"fontFile\":\"\",\"fontFileName\":\"\"}"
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
  "ues_custom_imgs_v1",
  "ues_occasions_v1",
  "ues_karigars_v1",
  "ues_positions_v1"
];

let isSyncingFromCloud = false;

// 1. Enable Pinch Zoom In / Zoom Out on All Mobile Devices
function enablePinchZoom() {
  let vp = document.querySelector('meta[name="viewport"]');
  if (!vp) {
    vp = document.createElement("meta");
    vp.name = "viewport";
    document.head.appendChild(vp);
  }
  vp.content = "width=device-width, initial-scale=1.0, minimum-scale=0.5, maximum-scale=5.0, user-scalable=yes";
}

// 2. Compress Image Before Saving so Firebase Stays Fast & Within Limits
function compressImageFile(file, maxW = 800, quality = 0.78) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;
        if (w > maxW) {
          h = Math.round((h * maxW) / w);
          w = maxW;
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

// 3. Inject Pakistani SVG Flag + Clean 2-Line Hero Title
function enhanceHeroSection() {
  const heroContent = document.querySelector("#home .hero-content");
  if (heroContent && !document.getElementById("uesPkFlagBadge")) {
    const pkBadge = document.createElement("div");
    pkBadge.id = "uesPkFlagBadge";
    pkBadge.className = "ues-pk-badge ues-movable-item";
    pkBadge.dataset.moveId = "pkBadge";
    pkBadge.innerHTML = `
      <svg class="ues-svg-flag" viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg">
        <rect width="30" height="20" fill="#01411c"/>
        <rect width="7.5" height="20" fill="#ffffff"/>
        <circle cx="19" cy="10" r="5.5" fill="#ffffff"/>
        <circle cx="20.4" cy="8.8" r="4.5" fill="#01411c"/>
        <polygon points="21.5,6.2 22.1,8.1 24.1,8.1 22.5,9.2 23.1,11.1 21.5,9.9 19.9,11.1 20.5,9.2 18.9,8.1 20.9,8.1" fill="#ffffff"/>
      </svg>
      <span>پاکستان زندہ باد</span>
    `;
    heroContent.insertBefore(pkBadge, heroContent.firstChild);
  }

  const assalamBadge = document.querySelector("#home .hero-badge");
  if (assalamBadge) {
    assalamBadge.classList.add("ues-movable-item");
    assalamBadge.dataset.moveId = "assalamBadge";
  }

  const titleEl = document.getElementById("heroTitle");
  if (titleEl && !titleEl.querySelector(".ues-title-line1")) {
    titleEl.innerHTML = `<span class="ues-title-line1">یونیورسل الیکٹرک سٹور</span><span class="ues-title-line2">میں خوش آمدید</span>`;
  }
}

// 4. Unify Dealership English & Urdu on Same Single Strip
function enhanceDealershipCards() {
  const cards = document.querySelectorAll("#dealership .dealer-card, #dealership [class*='card']");
  cards.forEach((card) => {
    if (card.dataset.unifiedDone) return;
    const enEl = card.querySelector("h3, h4, .dealer-en, [class*='en']");
    const urEl = card.querySelector(".dealer-ur, [class*='ur'], h2");
    if (enEl && urEl && enEl !== urEl) {
      const strip = document.createElement("div");
      strip.className = "ues-unified-strip";
      strip.innerHTML = `<span class="ues-en">${enEl.textContent.trim()}</span><span class="ues-sep">|</span><span class="ues-ur">${urEl.textContent.trim()}</span>`;
      enEl.style.display = "none";
      urEl.replaceWith(strip);
      card.dataset.unifiedDone = "1";
    }
  });
}

// 5. Enable Full-Box Custom Images on All Section Cards
function setupCardImageReplacers() {
  const savedImgs = JSON.parse(localStorage.getItem("ues_custom_imgs_v1") || "{}");
  const selectors = [
    "#dealership .dealer-card > div:first-child",
    "#dealership [class*='card'] > div:first-child",
    "#categories .cat-card",
    "#categories [class*='card']",
    "#products .prod-card > div:first-child",
    "#products .product-card > div:first-child",
    "#deals .prod-card > div:first-child",
    "#deals .product-card > div:first-child"
  ];

  let idx = 0;
  document.querySelectorAll(selectors.join(",")).forEach((box) => {
    if (box.dataset.uesImgReady) return;
    box.dataset.uesImgReady = "1";
    const key = "card_img_" + idx++;
    box.classList.add("ues-media-box");

    if (savedImgs[key]) {
      box.style.backgroundImage = `url('${savedImgs[key]}')`;
      box.classList.add("ues-has-img");
    }

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ues-change-img-btn";
    btn.innerHTML = "🖼️ تصویر بدلیں";
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "image/*";
      inp.onchange = async (e) => {
        if (!e.target.files || !e.target.files[0]) return;
        const dataUrl = await compressImageFile(e.target.files[0], 750, 0.78);
        const current = JSON.parse(localStorage.getItem("ues_custom_imgs_v1") || "{}");
        current[key] = dataUrl;
        localStorage.setItem("ues_custom_imgs_v1", JSON.stringify(current));
        box.style.backgroundImage = `url('${dataUrl}')`;
        box.classList.add("ues-has-img");
      };
      inp.click();
    });
    box.appendChild(btn);
  });
}

// 6. Enable Dragging for Movable Badges (Saved in Percentage for Mobile + PC)
function setupMovableElements() {
  const positions = JSON.parse(localStorage.getItem("ues_positions_v1") || "{}");
  document.querySelectorAll(".ues-movable-item").forEach((el) => {
    const id = el.dataset.moveId;
    if (positions[id]) {
      el.style.transform = `translate(${positions[id].x}px, ${positions[id].y}px)`;
    }
    if (el.dataset.dragBound) return;
    el.dataset.dragBound = "1";

    let startX = 0, startY = 0, curX = (positions[id]?.x || 0), curY = (positions[id]?.y || 0), dragging = false;

    const onStart = (e) => {
      if (!document.body.classList.contains("ues-admin-active")) return;
      dragging = true;
      const pt = e.touches ? e.touches[0] : e;
      startX = pt.clientX - curX;
      startY = pt.clientY - curY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      curX = Math.round(pt.clientX - startX);
      curY = Math.round(pt.clientY - startY);
      el.style.transform = `translate(${curX}px, ${curY}px)`;
    };
    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      const pos = JSON.parse(localStorage.getItem("ues_positions_v1") || "{}");
      pos[id] = { x: curX, y: curY };
      localStorage.setItem("ues_positions_v1", JSON.stringify(pos));
    };

    el.addEventListener("mousedown", onStart);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onEnd);
    el.addEventListener("touchstart", onStart, { passive: false });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);
  });
}

// 7. Working Occasions Gallery (#occasions)
function setupOccasionsGallery() {
  const sec = document.getElementById("occasions");
  if (!sec || document.getElementById("uesOccasionsCustomRoot")) return;

  const root = document.createElement("div");
  root.id = "uesOccasionsCustomRoot";
  root.innerHTML = `
    <div class="ues-occasion-add-wrap">
      <button type="button" id="uesAddOccasionBtn">➕ خاص موقع کی نئی تصویر اور عنوان شامل کریں</button>
    </div>
    <div class="ues-occasions-grid" id="uesOccasionsGrid"></div>
  `;
  sec.appendChild(root);

  const renderOccasions = () => {
    const list = JSON.parse(localStorage.getItem("ues_occasions_v1") || "[]");
    const grid = document.getElementById("uesOccasionsGrid");
    if (!grid) return;
    grid.innerHTML = list.map((item, i) => `
      <div class="ues-occasion-card">
        <button type="button" class="ues-del-item-btn" data-occ-del="${i}">✕</button>
        <img src="${item.img}" alt="${item.title}">
        <div class="ues-occ-caption">${item.title}</div>
      </div>
    `).join("");

    grid.querySelectorAll("[data-occ-del]").forEach((delBtn) => {
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = Number(delBtn.dataset.occDel);
        const arr = JSON.parse(localStorage.getItem("ues_occasions_v1") || "[]");
        arr.splice(idx, 1);
        localStorage.setItem("ues_occasions_v1", JSON.stringify(arr));
        renderOccasions();
      });
    });
  };

  document.getElementById("uesAddOccasionBtn").addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "image/*";
    inp.onchange = async (ev) => {
      if (!ev.target.files || !ev.target.files[0]) return;
      const title = prompt("اس خاص موقع کا عنوان لکھیں (مثلاً: یومِ آزادی، عید آفر، نئی افتتاحی تقریب):", "خاص موقع") || "خاص موقع";
      const img = await compressImageFile(ev.target.files[0], 800, 0.8);
      const arr = JSON.parse(localStorage.getItem("ues_occasions_v1") || "[]");
      arr.unshift({ title, img });
      localStorage.setItem("ues_occasions_v1", JSON.stringify(arr));
      renderOccasions();
    };
    inp.click();
  });

  renderOccasions();
}

// 8. New Section: Certified Electricians / Karigar Section
function setupKarigarSection() {
  if (document.getElementById("ues-karigar-section")) return;
  const feedbackSec = document.getElementById("feedback");
  const sec = document.createElement("section");
  sec.id = "ues-karigar-section";
  sec.innerHTML = `
    <div class="ues-karigar-container">
      <div class="ues-karigar-header">
        <h2>🛠️ ہمارے مستند کاریگر (الیکٹریشنز)</h2>
        <p>یونیورسل الیکٹرک سٹور کے تصدیق شدہ اور تجربہ کار الیکٹریشنز سے براہِ راست رابطہ کریں</p>
        <button type="button" id="uesAddKarigarBtn">➕ نیا کاریگر شامل کریں</button>
      </div>
      <div class="ues-karigar-grid" id="uesKarigarGrid"></div>
    </div>
  `;

  if (feedbackSec && feedbackSec.parentNode) {
    feedbackSec.parentNode.insertBefore(sec, feedbackSec);
  } else {
    document.body.appendChild(sec);
  }

  const renderKarigars = () => {
    const list = JSON.parse(localStorage.getItem("ues_karigars_v1") || "[]");
    const grid = document.getElementById("uesKarigarGrid");
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = `<p style="text-align:center;color:#64748b;grid-column:1/-1;">ابھی کوئی کاریگر شامل نہیں کیا گیا۔ ایڈمن لاگ ان کر کے نیا کاریگر شامل کریں۔</p>`;
      return;
    }
    grid.innerHTML = list.map((k, i) => {
      const cleanPhone = (k.phone || "").replace(/[^0-9]/g, "");
      const waPhone = cleanPhone.startsWith("0") ? "92" + cleanPhone.slice(1) : cleanPhone;
      return `
        <div class="ues-karigar-card">
          <button type="button" class="ues-del-item-btn" data-kar-del="${i}">✕</button>
          <img class="ues-karigar-photo" src="${k.photo}" alt="${k.name}">
          <div class="ues-karigar-shop">یونیورسل الیکٹرک سٹور</div>
          <div class="ues-karigar-name">${k.name}</div>
          <div class="ues-karigar-exp">تجربہ: ${k.exp}</div>
          <div class="ues-karigar-exp" style="font-weight:700;color:#0a1733;">📞 ${k.phone}</div>
          <div class="ues-karigar-actions">
            <a class="ues-k-call" href="tel:${cleanPhone}">📞 کال کریں</a>
            <a class="ues-k-wa" href="https://wa.me/${waPhone}" target="_blank" rel="noopener">💬 واٹس ایپ</a>
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll("[data-kar-del]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.karDel);
        const arr = JSON.parse(localStorage.getItem("ues_karigars_v1") || "[]");
        arr.splice(idx, 1);
        localStorage.setItem("ues_karigars_v1", JSON.stringify(arr));
        renderKarigars();
      });
    });
  };

  document.getElementById("uesAddKarigarBtn").addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const name = prompt("کاریگر کا پورا نام لکھیں:");
    if (!name) return;
    const exp = prompt("کاریگر کا تجربہ لکھیں (مثلاً: 10 سال کا تجربہ - ہاؤس وائرنگ و سولر):", "8 سال کا تجربہ") || "تجربہ کار الیکٹریشن";
    const phone = prompt("کاریگر کا موبائل / واٹس ایپ نمبر لکھیں (مثلاً: 0300-1234567):");
    if (!phone) return;

    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "image/*";
    inp.onchange = async (ev) => {
      let photo = "assets/logo.png";
      if (ev.target.files && ev.target.files[0]) {
        photo = await compressImageFile(ev.target.files[0], 400, 0.8);
      }
      const arr = JSON.parse(localStorage.getItem("ues_karigars_v1") || "[]");
      arr.push({ name, exp, phone, photo });
      localStorage.setItem("ues_karigars_v1", JSON.stringify(arr));
      renderKarigars();
    };
    inp.click();
  });

  renderKarigars();
}

// 9. Floating Waving Settings Button on Main Page + Admin Detection
function setupAdminFloatingButton() {
  if (!document.getElementById("uesFloatingSettingsBtn")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "uesFloatingSettingsBtn";
    btn.innerHTML = "⚙️ لائیو پیج سیٹنگز";
    btn.addEventListener("click", () => {
      const active = document.body.classList.toggle("ues-edit-highlight");
      alert(active
        ? "لائیو سیٹنگز موڈ فعال ہے! اب آپ کسی بھی کارڈ کی '🖼️ تصویر بدلیں' دبا سکتے ہیں، 'پاکستان زندہ باد' یا 'السلامُ علیکم' کو گھسیٹ کر موو کر سکتے ہیں، اور خاص مواقع یا کاریگر شامل کر سکتے ہیں۔"
        : "لائیو سیٹنگز ہائی لائٹ بند کر دی گئی ہے۔");
    });
    document.body.appendChild(btn);
  }

  setInterval(() => {
    const isAdmin =
      Boolean(sessionStorage.getItem("ues_role")) ||
      Boolean(localStorage.getItem("ues_role")) ||
      document.body.classList.contains("edit-mode") ||
      document.body.classList.contains("design-mode") ||
      Boolean(document.querySelector(".ds-bar, #designBar, .admin-bar"));
    if (isAdmin) {
      document.body.classList.add("ues-admin-active");
    }
  }, 800);
}

// 10. Firebase Cloud Auto-Sync Engine
async function initSync() {
  enablePinchZoom();
  enhanceHeroSection();
  enhanceDealershipCards();
  setupCardImageReplacers();
  setupMovableElements();
  setupOccasionsGallery();
  setupKarigarSection();
  setupAdminFloatingButton();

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
