// Firebase Auto-Sync + Preloaded Backup + Card Image & Draggable Text Plugin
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
  "ues_design_v1": "{\"#home > div:nth-of-type(2) > div:nth-of-type(2)\":{\"css\":\"\",\"hidden\":true,\"deleted\":true,\"label\":\"div.hero-flag-wrap — پاکستان زندہ باد\"},\"#home > div:nth-of-type(2) > div:nth-of-type(3) > img:nth-of-type(1)\":{\"css\":\"width:170%\",\"hidden\":false,\"deleted\":false,\"label\":\"img.hero-logo\"},\"#home > div:nth-of-type(2) > div:nth-of-type(3)\":{\"css\":\"transform:translate(-105px,4px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-art — ⚡\"},\"#heroTitle\":{\"css\":\"width:125%;padding:7px;transform:translate(0px,10px);font-size:41px;color:#ffffff;line-height:1.1\",\"hidden\":false,\"deleted\":false,\"label\":\"h1.ds-selected — یونیورسل الیکٹرک سٹور میں خوش \"},\"#home > div:nth-of-type(2) > div:nth-of-type(1)\":{\"css\":\"transform:translate(1px,0px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-content — السلامُ علیکم ورحمۃاللہ وبرکات\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > span:nth-of-type(1)\":{\"css\":\"transform:translate(-165px,-105px)\",\"hidden\":false,\"deleted\":false,\"label\":\"span.hero-badge — السلامُ علیکم ورحمۃاللہ وبرکات\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2)\":{\"css\":\"transform:translate(0px,25px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-points — ✅ ہول سیل + پرچون ✅ کمیشن پالی\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(1)\":{\"css\":\"transform:translate(0px,30px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-buttons — خریداری کریں خصوصی آفرز دیکھیں\"},\"#heroSub\":{\"css\":\"transform:translate(0px,35px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.hero-sub — پنکھے، لائٹس، وائرنگ، ہوم اپلا\"},\"#heroHighlight\":{\"css\":\"transform:translate(0px,35px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.hero-highlight — ہمارے ہاں تمام الیکٹرک سامان ہ\"},\"#dealership > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:14px;transform:translate(0px,-15px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — ہماری ڈیلر شپ\"},\"#categories > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"zoom:85%;width:20%;padding:27px\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — ہماری کیٹیگریز\"},\"#products > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:6px;transform:translate(0px,-20px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — نمایاں مصنوعات\"},\"#deals > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"zoom:95%;padding:8px;transform:translate(0px,-10px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — خصوصی ڈسکاؤنٹ اور آفرز\"},\"#deals > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(2) > h3:nth-of-type(1)\":{\"css\":\"padding:8px;transform:translate(0px,-20px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h3.ds-selected — تھوک خریداری پر مزید خاص رعایت\"},\"#occasions > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:11px;transform:translate(0px,-5px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — خاص مواقع کی مشترکہ تصاویر\"},\"#feedback > div:nth-of-type(1) > div:nth-of-type(1) > p:nth-of-type(1)\":{\"css\":\"transform:translate(0px,5px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.ds-selected — اپنا نام، سوال یا رائے لکھیں —\"},\"#feedback > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:5px;font-size:29px;color:#0035a8\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — سوالات و فیڈ بیک\"},\"#numPop\":{\"css\":\"transform:translate(105px,-63px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.mini-pop — 0326-6292323 — آپشن منتخب کریں\"}}",
  "ues_edits_v1": "{\"heroBadge#0\":\"السلامُ علیکم ورحمۃاللہ وبرکاتہ!\",\"fbP#0\":\"\n اپنا نام، سوال یا رائے لکھیں — آپ کا پیغام خودکار طریقے سے تیار ہو کر براہِ راست\n <strong class=\\\"\\\">مینیجر محمد صہیب جندران</strong> کے واٹس ایپ نمبر پر چلا جائے گا۔\n \"}",
  "ues_settings_v1": "{\"storeName\":\"یونیورسل الیکٹرک سٹور\",\"heroTitle\":\"یونیورسل الیکٹرک سٹور میں خوش آمدید\",\"heroHighlight\":\"ہمارے ہاں تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے۔\",\"heroSub\":\"پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔\",\"commission\":\"یہاں کسی بھی الیکٹریشن یا کاریگر کو کمیشن نہیں دی جاتی، تاکہ صارفین کو خالص اور سستا معیاری سامان براہِ راست مل سکے۔\",\"chinaNote\":\"چائینہ سامان کی کوئی گارنٹی نہیں ہے (چائینہ آئٹمز پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔\",\"wholesale\":\"تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔\",\"address\":\"چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ\",\"ceoName\":\"چیف ایگزیکیوٹو: محمد ارشد جندران\",\"ceoNumber\":\"0300-6492387\",\"ceoWa\":\"923006492387\",\"mgrName\":\"مینیجر: محمد صہیب جندران\",\"mgrNumber\":\"0326-6292323\",\"mgrWa\":\"923266292323\",\"jazzTitle\":\"Universal Electric Store\",\"jazzNumber\":\"0326-6292323\",\"hoursOpen\":\"صبح 9:00\",\"hoursClose\":\"رات 10:00\",\"closed\":false,\"closedNotice\":\"\",\"colors\":{\"navy\":\"#0a1733\",\"blue\":\"#2563eb\",\"amber\":\"#f7b32b\",\"bg\":\"#f4f7fc\"},\"paletteVersion\":2,\"passwords\":{\"owner\":\"Owner@2026\",\"ceo\":\"CEO@2026\",\"manager\":\"Manager@2026\"},\"hiddenSections\":[],\"heroBg\":\"\",\"heroBgOpacity\":35,\"fontFamily\":\"\\\"Noto Nastaliq Urdu\\\", \\\"Noto Sans Arabic\\\", serif\",\"baseFontSize\":16,\"fontWeight\":\"400\",\"lineHeight\":1.7,\"fontURL\":\"\",\"fontFile\":\"\",\"fontFileName\":\"\"}",
  "ues_texts_v1": "{\"body:nth-of-type(1) > footer:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(3) > div:nth-of-type(2)\":\"\n <div class=\\\"contact-name\\\" id=\\\"mgrNameText\\\" data-ed=\\\"mgrName\\\" data-ed-uid=\\\"mgrName#0\\\" spellcheck=\\\"false\\\">مینیجر: محمد صہیب جندران</div>\n <div class=\\\"contact-num\\\" id=\\\"mgrNum\\\" data-number=\\\"0326-6292323\\\" data-wa=\\\"923266292323\\\">0326-6492323</div>\n <div class=\\\"contact-actions\\\" id=\\\"mgrActions\\\">\n <a class=\\\"mini-btn call\\\" id=\\\"mgrCall\\\" href=\\\"tel:03266292323\\\">📞 کال کریں</a>\n <a class=\\\"mini-btn wa\\\" id=\\\"mgrWa\\\" href=\\\"https://wa.me/923266292323\\\" target=\\\"\\\">💬 واٹس ایپ</a>\n <span class=\\\"mini-btn jazz\\\"><img class=\\\"jazz-logo\\\" src=\\\"assets/jazzcash.svg\\\" alt=\\\"JazzCash\\\"></span>\n </div>\n \",\"body:nth-of-type(1) > footer:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(4)\":\"\n <h4 data-ed=\\\"footH3\\\" data-ed-uid=\\\"footH3#0\\\" spellcheck=\\\"false\\\">فوری رابطہ</h4>\n <a class=\\\"btn btn-primary btn-block\\\" id=\\\"footWaBtn\\\" href=\\\"https://wa.me/923266292323\\\" target=\\\"\\\" data-ed=\\\"footWaBtn\\\" data-ed-uid=\\\"footWaBtn#0\\\" spellcheck=\\\"false\\\">واٹس ایپ پر آرڈر کریں</a>\n <a class=\\\"btn btn-outline btn-block\\\" id=\\\"footTelBtn\\\" href=\\\"tel:03266292323\\\" data-ed=\\\"footTelBtn\\\" data-ed-uid=\\\"footTelBtn#0\\\" spellcheck=\\\"false\\\">📞 فون پر رابطہ کریں</a>\n <div class=\\\"pay-strip\\\">\n <span data-ed=\\\"payLabel\\\" data-ed-uid=\\\"payLabel#0\\\" spellcheck=\\\"false\\\">ادائیگی کا ذریعہ:</span>\n <img src=\\\"assets/jazzcash.svg\\\" alt=\\\"JazzCash\\\" class=\\\"jazz-big\\\">\n </div>\n <p class=\\\"footer-hours\\\" id=\\\"hoursText\\\">دکان کے اوقات: صبح 9:00 سے رات 10:00</p>\n \"}"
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
  "ues_custom_cards_v1"
];

let isSyncingFromCloud = false;

function compressImageFile(file, callback) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement("canvas");
      const maxDim = 800;
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round(h * maxDim / w); w = maxDim; }
        else { w = Math.round(w * maxDim / h); h = maxDim; }
      }
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      callback(canvas.toDataURL("image/jpeg", 0.78));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function setupCustomCardsPlugin() {
  let savedCards = {};
  try { savedCards = JSON.parse(localStorage.getItem("ues_custom_cards_v1") || "{}"); } catch(e) {}

  function saveCardsData() {
    localStorage.setItem("ues_custom_cards_v1", JSON.stringify(savedCards));
  }

  const boxes = document.querySelectorAll("#dealership .dealer-visual, #dealership .card-top, #dealership [class*='visual'], #dealership [class*='banner'], #dealership [class*='thumb'], #dealership [class*='img'], #categories .cat-card");
  boxes.forEach((box, idx) => {
    if (box.dataset.uesReady) return;
    box.dataset.uesReady = "1";
    const cardId = "card_" + idx;
    box.classList.add("ues-card-media-box");

    if (savedCards[cardId] && savedCards[cardId].img) {
      box.style.backgroundImage = "url('" + savedCards[cardId].img + "')";
      box.classList.add("has-custom-img");
    }

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ues-img-upload-btn";
    btn.innerText = "🖼️ تصویر بدلیں";
    btn.onclick = (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "image/*";
      inp.onchange = (fe) => {
        if (fe.target.files && fe.target.files[0]) {
          compressImageFile(fe.target.files[0], (dataUrl) => {
            box.style.backgroundImage = "url('" + dataUrl + "')";
            box.classList.add("has-custom-img");
            savedCards[cardId] = savedCards[cardId] || {};
            savedCards[cardId].img = dataUrl;
            saveCardsData();
          });
        }
      };
      inp.click();
    };
    box.appendChild(btn);

    const labels = box.querySelectorAll("span, p, h3, h4, div");
    labels.forEach((lbl) => {
      const txt = lbl.textContent.trim();
      if (txt && lbl.children.length === 0 && !lbl.classList.contains("ues-img-upload-btn")) {
        lbl.classList.add("ues-draggable-label");
        if (savedCards[cardId] && savedCards[cardId].pos) {
          lbl.style.position = "absolute";
          lbl.style.left = savedCards[cardId].pos.left;
          lbl.style.top = savedCards[cardId].pos.top;
          lbl.style.transform = "translate(-50%, -50%)";
        }
        let dragging = false;
        const onStart = (e) => {
          if (!document.body.className.match(/edit|design|admin/i) && !document.querySelector(".ues-edit-active")) return;
          dragging = true;
          e.preventDefault();
        };
        const onMove = (e) => {
          if (!dragging) return;
          const clientX = e.touches ? e.touches[0].clientX : e.clientX;
          const clientY = e.touches ? e.touches[0].clientY : e.clientY;
          const rect = box.getBoundingClientRect();
          const leftPct = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100)).toFixed(1) + "%";
          const topPct = Math.max(5, Math.min(95, ((clientY - rect.top) / rect.height) * 100)).toFixed(1) + "%";
          lbl.style.position = "absolute";
          lbl.style.left = leftPct;
          lbl.style.top = topPct;
          lbl.style.transform = "translate(-50%, -50%)";
          savedCards[cardId] = savedCards[cardId] || {};
          savedCards[cardId].pos = { left: leftPct, top: topPct };
        };
        const onEnd = () => {
          if (dragging) {
            dragging = false;
            saveCardsData();
          }
        };
        lbl.addEventListener("mousedown", onStart);
        lbl.addEventListener("touchstart", onStart, { passive: false });
        window.addEventListener("mousemove", onMove);
        window.addEventListener("touchmove", onMove, { passive: false });
        window.addEventListener("mouseup", onEnd);
        window.addEventListener("touchend", onEnd);
      }
    });
  });
}

async function initSync() {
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
  setTimeout(setupCustomCardsPlugin, 800);
}

initSync();
