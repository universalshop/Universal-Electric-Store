// Firebase Auto-Sync + Preloaded Backup for Universal Electric Store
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
  "ues_edits_v1": "{\"heroBadge#0\":\"السلامُ علیکم ورحمۃاللہ وبرکاتہ!\",\"fbP#0\":\"\\n اپنا نام، سوال یا رائے لکھیں — آپ کا پیغام خودکار طریقے سے تیار ہو کر براہِ راست\\n <strong class=\\\"\\\">مینیجر محمد صہیب جندران</strong> کے واٹس ایپ نمبر پر چلا جائے گا۔\\n \"}",
  "ues_settings_v1": "{\"storeName\":\"یونیورسل الیکٹرک سٹور\",\"heroTitle\":\"یونیورسل الیکٹرک سٹور میں خوش آمدید\",\"heroHighlight\":\"ہمارے ہاں تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے۔\",\"heroSub\":\"پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔\",\"commission\":\"یہاں کسی بھی الیکٹریشن یا کاریگر کو کمیشن نہیں دی جاتی، تاکہ صارفین کو خالص اور سستا معیاری سامان براہِ راست مل سکے۔\",\"chinaNote\":\"چائینہ سامان کی کوئی گارنٹی نہیں ہے (چائینہ آئٹمز پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔\",\"wholesale\":\"تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔\",\"address\":\"چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ\",\"ceoName\":\"چیف ایگزیکیوٹو: محمد ارشد جندران\",\"ceoNumber\":\"0300-6492387\",\"ceoWa\":\"923006492387\",\"mgrName\":\"مینیجر: محمد صہیب جندران\",\"mgrNumber\":\"0326-6292323\",\"mgrWa\":\"923266292323\",\"jazzTitle\":\"Universal Electric Store\",\"jazzNumber\":\"0326-6292323\",\"hoursOpen\":\"صبح 9:00\",\"hoursClose\":\"رات 10:00\",\"closed\":false,\"closedNotice\":\"\",\"colors\":{\"navy\":\"#0a1733\",\"blue\":\"#2563eb\",\"amber\":\"#f7b32b\",\"bg\":\"#f4f7fc\"},\"paletteVersion\":2,\"passwords\":{\"owner\":\"Owner@2026\",\"ceo\":\"CEO@2026\",\"manager\":\"Manager@2026\"},\"hiddenSections\":[],\"heroBg\":\"\",\"heroBgOpacity\":35,\"fontFamily\":\"\\\"Noto Nastaliq Urdu\\\", \\\"Noto Sans Arabic\\\", serif\",\"baseFontSize\":16,\"fontWeight\":\"400\",\"lineHeight\":1.7,\"fontURL\":\"\",\"fontFile\":\"\",\"fontFileName\":\"\"}",
  "ues_texts_v1": "{\"body:nth-of-type(1) > footer:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(3) > div:nth-of-type(2)\":\"\\n <div class=\\\"contact-name\\\" id=\\\"mgrNameText\\\" data-ed=\\\"mgrName\\\" data-ed-uid=\\\"mgrName#0\\\" spellcheck=\\\"false\\\">مینیجر: محمد صہیب جندران</div>\\n <div class=\\\"contact-num\\\" id=\\\"mgrNum\\\" data-number=\\\"0326-6292323\\\" data-wa=\\\"923266292323\\\">0326-6492323</div>\\n <div class=\\\"contact-actions\\\" id=\\\"mgrActions\\\">\\n <a class=\\\"mini-btn call\\\" id=\\\"mgrCall\\\" href=\\\"tel:03266292323\\\">📞 کال کریں</a>\\n <a class=\\\"mini-btn wa\\\" id=\\\"mgrWa\\\" href=\\\"https://wa.me/923266292323\\\" target=\\\"_blank\\\" rel=\\\"noopener\\\">💬 واٹس ایپ</a>\\n <span class=\\\"mini-btn jazz\\\"><img class=\\\"jazz-logo\\\" src=\\\"assets/jazzcash.svg\\\" alt=\\\"JazzCash\\\"></span>\\n </div>\\n \",\"body:nth-of-type(1) > footer:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(4)\":\"\\n <h4 data-ed=\\\"footH3\\\" data-ed-uid=\\\"footH3#0\\\" spellcheck=\\\"false\\\">فوری رابطہ</h4>\\n <a class=\\\"btn btn-primary btn-block\\\" id=\\\"footWaBtn\\\" href=\\\"https://wa.me/923266292323\\\" target=\\\"_blank\\\" rel=\\\"noopener\\\" data-ed=\\\"footWaBtn\\\" data-ed-uid=\\\"footWaBtn#0\\\" spellcheck=\\\"false\\\">واٹس ایپ پر آرڈر کریں</a>\\n <a class=\\\"btn btn-outline btn-block\\\" id=\\\"footTelBtn\\\" href=\\\"tel:03266292323\\\" data-ed=\\\"footTelBtn\\\" data-ed-uid=\\\"footTelBtn#0\\\" spellcheck=\\\"false\\\">📞 فون پر رابطہ کریں</a>\\n <div class=\\\"pay-strip\\\">\\n <span data-ed=\\\"payLabel\\\" data-ed-uid=\\\"payLabel#0\\\" spellcheck=\\\"false\\\">ادائیگی کا ذریعہ:</span>\\n <img src=\\\"assets/jazzcash.svg\\\" alt=\\\"JazzCash\\\" class=\\\"jazz-big\\\">\\n </div>\\n <p class=\\\"footer-hours\\\" id=\\\"hoursText\\\">دکان کے اوقات: صبح 9:00 سے رات 10:00</p>\\n \"}"
};

const UES_KEYS = [
  "ues_categories_v1",
  "ues_dealers_v1",
  "ues_design_v1",
  "ues_edits_v1",
  "ues_products_v1",
  "ues_settings_v1",
  "ues_texts_v1",
  "ues_orders_v1"
];

let isSyncingFromCloud = false;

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
}

initSync();
