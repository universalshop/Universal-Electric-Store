// ============================================================================
// UNIVERSAL ELECTRIC STORE - COMPLETE FIREBASE SYNC + VISUAL EDITOR (JS)
// ============================================================================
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
  "ues_design_v1": "{\"#home > div:nth-of-type(2) > div:nth-of-type(2)\":{\"css\":\"\",\"hidden\":true,\"deleted\":true,\"label\":\"div.hero-flag-wrap — پاکستان زندہ باد\"},\"#home > div:nth-of-type(2) > div:nth-of-type(3) > img:nth-of-type(1)\":{\"css\":\"width:170%\",\"hidden\":false,\"deleted\":false,\"label\":\"img.hero-logo\"},\"#home > div:nth-of-type(2) > div:nth-of-type(3)\":{\"css\":\"transform:translate(-105px,4px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-art — ⚡\"},\"#heroTitle\":{\"css\":\"width:125%;padding:7px;transform:translate(0px,10px);font-size:41px;color:#ffffff;line-height:1.1\",\"hidden\":false,\"deleted\":false,\"label\":\"h1.ds-selected — یونیورسل الیکٹرک سٹور میں خوش \"},\"#home > div:nth-of-type(2) > div:nth-of-type(1)\":{\"css\":\"transform:translate(1px,0px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-content — السلامُ علیکم ورحمۃاللہ وبرکات\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2)\":{\"css\":\"transform:translate(0px,25px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-points — ✅ ہول سیل + پرچون ✅ کمیشن پالی\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(1)\":{\"css\":\"transform:translate(0px,30px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-buttons — خریداری کریں خصوصی آفرز دیکھیں\"},\"#heroSub\":{\"css\":\"transform:translate(0px,35px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.hero-sub — پنکھے، لائٹس، وائرنگ، ہوم اپلا\"},\"#heroHighlight\":{\"css\":\"transform:translate(0px,35px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.hero-highlight — ہمارے ہاں تمام الیکٹرک سامان ہ\"},\"#dealership > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:14px;transform:translate(0px,-15px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — ہماری ڈیلر شپ\"},\"#categories > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"zoom:85%;width:20%;padding:27px\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — ہماری کیٹیگریز\"},\"#products > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:6px;transform:translate(0px,-20px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — نمایاں مصنوعات\"},\"#deals > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"zoom:95%;padding:8px;transform:translate(0px,-10px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — خصوصی ڈسکاؤنٹ اور آفرز\"},\"#deals > div:nth-of-type(1) > div:nth-of-type(2) > div:nth-of-type(2) > h3:nth-of-type(1)\":{\"css\":\"padding:8px;transform:translate(0px,-20px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h3.ds-selected — تھوک خریداری پر مزید خاص رعایت\"},\"#occasions > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:11px;transform:translate(0px,-5px)\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — خاص مواقع کی مشترکہ تصاویر\"},\"#feedback > div:nth-of-type(1) > div:nth-of-type(1) > p:nth-of-type(1)\":{\"css\":\"transform:translate(0px,5px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.ds-selected — اپنا نام، سوال یا رائے لکھیں —\"},\"#feedback > div:nth-of-type(1) > div:nth-of-type(1) > h2:nth-of-type(1)\":{\"css\":\"padding:5px;font-size:29px;color:#0035a8\",\"hidden\":false,\"deleted\":false,\"label\":\"h2.ds-selected — سوالات و فیڈ بیک\"},\"#numPop\":{\"css\":\"transform:translate(105px,-63px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.mini-pop — 0326-6292323 — آپشن منتخب کریں\"}}",
  "ues_edits_v1": "{\"heroBadge#0\":\"السلامُ علیکم ورحمۃاللہ وبرکاتہ!\",\"fbP#0\":\"\\n اپنا نام، سوال یا رائے لکھیں — آپ کا پیغام خودکار طریقے سے تیار ہو کر براہِ راست\\n <strong class=\\\"\\\">مینیجر محمد صہیب جندران</strong> کے واٹس ایپ نمبر پر چلا جائے گا۔\\n \"}",
  "ues_settings_v1": "{\"storeName\":\"یونیورسل الیکٹرک سٹور\",\"heroTitle\":\"یونیورسل الیکٹرک سٹور میں خوش آمدید\",\"heroHighlight\":\"ہمارے ہاں تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے۔\",\"heroSub\":\"پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔\",\"commission\":\"یہاں کسی بھی الیکٹریشن یا کاریگر کو کمیشن نہیں دی جاتی، تاکہ صارفین کو خالص اور سستا معیاری سامان براہِ راست مل سکے۔\",\"chinaNote\":\"چائینہ سامان کی کوئی گارنٹی نہیں ہے (چائینہ آئٹمز پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔\",\"wholesale\":\"تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔\",\"address\":\"چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ\",\"ceoName\":\"چیف ایگزیکیوٹو: محمد ارشد جندران\",\"ceoNumber\":\"0300-6492387\",\"ceoWa\":\"923006492387\",\"mgrName\":\"مینیجر: محمد صہیب جندران\",\"mgrNumber\":\"0326-6292323\",\"mgrWa\":\"923266292323\",\"jazzTitle\":\"Universal Electric Store\",\"jazzNumber\":\"0326-6292323\",\"hoursOpen\":\"صبح 9:00\",\"hoursClose\":\"رات 10:00\",\"closed\":false,\"closedNotice\":\"\",\"colors\":{\"navy\":\"#0a1733\",\"blue\":\"#2563eb\",\"amber\":\"#f7b32b\",\"bg\":\"#f4f7fc\"},\"paletteVersion\":2,\"passwords\":{\"owner\":\"Owner@2026\",\"ceo\":\"CEO@2026\",\"manager\":\"Manager@2026\"},\"hiddenSections\":[],\"heroBg\":\"\",\"heroBgOpacity\":35,\"fontFamily\":\"\\\"Noto Nastaliq Urdu\\\", \\\"Noto Sans Arabic\\\", serif\",\"baseFontSize\":16,\"fontWeight\":\"400\",\"lineHeight\":1.7,\"fontURL\":\"\",\"fontFile\":\"\",\"fontFileName\":\"\"}",
  "ues_texts_v1": "{\"body:nth-of-type(1) > footer:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(3) > div:nth-of-type(2)\":\"\\n <div class=\\\"contact-name\\\" id=\\\"mgrNameText\\\" data-ed=\\\"mgrName\\\" data-ed-uid=\\\"mgrName#0\\\" spellcheck=\\\"false\\\">مینیجر: محمد صہیب جندران</div>\\n <div class=\\\"contact-num\\\" id=\\\"mgrNum\\\" data-number=\\\"0326-6292323\\\" data-wa=\\\"923266292323\\\">0326-6492323</div>\\n <div class=\\\"contact-actions\\\" id=\\\"mgrActions\\\">\\n <a class=\\\"mini-btn call\\\" id=\\\"mgrCall\\\" href=\\\"tel:03266292323\\\">📞 کال کریں</a>\\n <a class=\\\"mini-btn wa\\\" id=\\\"mgrWa\\\" href=\\\"https://wa.me/923266292323\\\" target=\\\"_blank\\\" rel=\\\"noopener\\\">💬 واٹس ایپ</a>\\n <span class=\\\"mini-btn jazz\\\"><img class=\\\"jazz-logo\\\" src=\\\"assets/jazzcash.svg\\\" alt=\\\"JazzCash\\\"></span>\\n </div>\\n \",\"body:nth-of-type(1) > footer:nth-of-type(1) > div:nth-of-type(1) > div:nth-of-type(4)\":\"\\n <h4 data-ed=\\\"footH3\\\" data-ed-uid=\\\"footH3#0\\\" spellcheck=\\\"false\\\">فوری رابطہ</h4>\\n <a class=\\\"btn btn-primary btn-block\\\" id=\\\"footWaBtn\\\" href=\\\"https://wa.me/923266292323\\\" target=\\\"_blank\\\" rel=\\\"noopener\\\" data-ed=\\\"footWaBtn\\\" data-ed-uid=\\\"footWaBtn#0\\\" spellcheck=\\\"false\\\">واٹس ایپ پر آرڈر کریں</a>\\n <a class=\\\"btn btn-outline btn-block\\\" id=\\\"footTelBtn\\\" href=\\\"tel:03266292323\\\" data-ed=\\\"footTelBtn\\\" data-ed-uid=\\\"footTelBtn#0\\\" spellcheck=\\\"false\\\">📞 فون پر رابطہ کریں</a>\\n <div class=\\\"pay-strip\\\">\\n <span data-ed=\\\"payLabel\\\" data-ed-uid=\\\"payLabel#0\\\" spellcheck=\\\"false\\\">ادائیگی کا ذریعہ:</span>\\n <img src=\\\"assets/jazzcash.svg\\\" alt=\\\"JazzCash\\\" class=\\\"jazz-big\\\">\\n </div>\\n <p class=\\\"footer-hours\\\" id=\\\"hoursText\\\">دکان کے اوقات: صبح 9:00 سے رات 10:00</p>\\n \"}",
  "ues_custom_media_v1": "{}",
  "ues_drag_positions_v1": "{}",
  "ues_occasions_v1": "[]"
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
  "ues_custom_media_v1",
  "ues_drag_positions_v1",
  "ues_occasions_v1"
];

let isSyncingFromCloud = false;

// --- 1. Inject Waving Pakistan Flag next to Assalam-o-Alaikum Badge ---
function injectPakistanFlag() {
  const heroBadge = document.querySelector(".hero-badge");
  if (!heroBadge || document.querySelector(".ues-pk-flag-badge")) return;
  const flagEl = document.createElement("span");
  flagEl.className = "ues-pk-flag-badge";
  flagEl.innerHTML = `
    <span class="ues-pk-flag-wave" aria-hidden="true">
      <svg viewBox="0 0 36 24" width="24" height="16" xmlns="http://www.w3.org/2000/svg">
        <rect width="9" height="24" fill="#ffffff"/>
        <rect x="9" width="27" height="24" fill="#01411C"/>
        <circle cx="23.5" cy="12" r="6" fill="#ffffff"/>
        <circle cx="25.2" cy="10.8" r="4.9" fill="#01411C"/>
        <polygon points="26.5,8.2 27.3,10.2 29.4,10.3 27.7,11.6 28.3,13.6 26.5,12.4 24.7,13.6 25.3,11.6 23.6,10.3 25.7,10.2" fill="#ffffff"/>
      </svg>
    </span>
    <span>پاکستان زندہ باد</span>
  `;
  heroBadge.insertAdjacentElement("afterend", flagEl);
}

// --- 2. Image Cropper + Editor Modal ---
let activeCropTargetKey = null;
let cropZoom = 1, cropX = 0, cropY = 0;

function ensureCropModal() {
  if (document.getElementById("uesCropModal")) return;
  const modal = document.createElement("div");
  modal.id = "uesCropModal";
  modal.innerHTML = `
    <div class="ues-crop-dialog">
      <h4 style="margin:0 0 6px;color:#f7b32b;">تصویر ایڈٹ اور کراپ کریں</h4>
      <p style="font-size:12px;margin:0;color:#cbd5e1;">تصویر کو انگلی یا ماؤس سے گھسیٹیں اور زوم سیٹ کریں</p>
      <div class="ues-crop-preview-wrap" id="uesCropArea">
        <img id="uesCropImg" src="" alt="Preview" />
      </div>
      <div class="ues-crop-controls">
        <label style="font-size:12px;">زوم (Zoom): <input type="range" id="uesCropZoom" min="0.4" max="2.8" step="0.05" value="1" style="width:65%;vertical-align:middle;"></label>
        <div class="ues-crop-btns">
          <button type="button" class="ues-ctrl-btn" id="uesCropSaveBtn" style="background:#16a34a;border-color:#fff;">✅ محفوظ کریں</button>
          <button type="button" class="ues-ctrl-btn" id="uesCropResetBtn" style="background:#dc2626;border-color:#fff;">🗑️ تصویر ہٹائیں</button>
          <button type="button" class="ues-ctrl-btn" id="uesCropCancelBtn">❌ بند کریں</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const img = document.getElementById("uesCropImg");
  const area = document.getElementById("uesCropArea");
  const zoomInput = document.getElementById("uesCropZoom");
  let dragging = false, startX = 0, startY = 0;

  function updateTransform() {
    img.style.transform = `translate(calc(-50% + ${cropX}px), calc(-50% + ${cropY}px)) scale(${cropZoom})`;
  }

  zoomInput.addEventListener("input", e => {
    cropZoom = parseFloat(e.target.value);
    updateTransform();
  });

  area.addEventListener("pointerdown", e => {
    dragging = true;
    startX = e.clientX - cropX;
    startY = e.clientY - cropY;
  });
  window.addEventListener("pointermove", e => {
    if (!dragging) return;
    cropX = e.clientX - startX;
    cropY = e.clientY - startY;
    updateTransform();
  });
  window.addEventListener("pointerup", () => { dragging = false; });

  document.getElementById("uesCropCancelBtn").onclick = () => modal.classList.remove("open");

  document.getElementById("uesCropResetBtn").onclick = () => {
    if (!activeCropTargetKey) return;
    const store = JSON.parse(localStorage.getItem("ues_custom_media_v1") || "{}");
    delete store[activeCropTargetKey];
    localStorage.setItem("ues_custom_media_v1", JSON.stringify(store));
    modal.classList.remove("open");
    applyCustomMediaAndDrags();
  };

  document.getElementById("uesCropSaveBtn").onclick = () => {
    if (!activeCropTargetKey || !img.src) return;
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 420;
    const ctx = canvas.getContext("2d");
    const scaleRatio = 640 / area.clientWidth;
    const drawW = img.naturalWidth * cropZoom * scaleRatio;
    const drawH = img.naturalHeight * cropZoom * scaleRatio;
    const drawX = (640 - drawW) / 2 + cropX * scaleRatio;
    const drawY = (420 - drawH) / 2 + cropY * scaleRatio;
    ctx.fillStyle = "#0a1733";
    ctx.fillRect(0, 0, 640, 420);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.78);

    const store = JSON.parse(localStorage.getItem("ues_custom_media_v1") || "{}");
    store[activeCropTargetKey] = dataUrl;
    localStorage.setItem("ues_custom_media_v1", JSON.stringify(store));
    modal.classList.remove("open");
    applyCustomMediaAndDrags();
  };
}

function openImagePickerForBox(boxKey) {
  ensureCropModal();
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      activeCropTargetKey = boxKey;
      cropZoom = 1; cropX = 0; cropY = 0;
      document.getElementById("uesCropZoom").value = "1";
      const img = document.getElementById("uesCropImg");
      img.src = reader.result;
      img.style.transform = "translate(-50%, -50%) scale(1)";
      document.getElementById("uesCropModal").classList.add("open");
    };
    reader.readAsDataURL(file);
  };
  input.click();
}

// --- 3. Make Boxes Editable (Dealership, Identity, Categories, Deals) + Draggable Labels ---
function setupVisualEditors() {
  const mediaStore = JSON.parse(localStorage.getItem("ues_custom_media_v1") || "{}");
  const dragStore = JSON.parse(localStorage.getItem("ues_drag_positions_v1") || "{}");

  // Selectors for all emoji/media containers across sections
  const boxSelectors = [
    "#dealership .dealer-card > div:first-child",
    "#dealership [class*='card'] > div:first-child",
    "#features [class*='card']",
    "#identity [class*='card']",
    "#categories [class*='card']",
    "#deals .prod-card > div:first-child",
    "#deals .product-card > div:first-child"
  ];

  const boxes = document.querySelectorAll(boxSelectors.join(","));
  boxes.forEach((box, idx) => {
    const key = "box_" + (box.closest("section")?.id || "sec") + "_" + idx;
    box.classList.add("ues-editable-box");
    box.dataset.uesBoxKey = key;

    if (mediaStore[key]) {
      box.style.backgroundImage = `url("${mediaStore[key]}")`;
      box.classList.add("has-ues-bg");
    } else {
      box.style.backgroundImage = "";
      box.classList.remove("has-ues-bg");
    }

    if (!box.querySelector(".ues-box-controls")) {
      const ctrl = document.createElement("div");
      ctrl.className = "ues-box-controls";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ues-ctrl-btn";
      btn.textContent = "🖼️ تصویر لگائیں / کراپ";
      btn.onclick = ev => {
        ev.stopPropagation();
        openImagePickerForBox(key);
      };
      ctrl.appendChild(btn);
      box.appendChild(ctrl);
    }
  });

  // Make Assalam-o-Alaikum badge + Card labels draggable (Responsive % coordinates)
  const dragSelectors = [
    ".hero-badge",
    "#dealership [class*='card'] h3",
    "#dealership [class*='card'] h4",
    "#dealership [class*='card'] span",
    "#categories [class*='card'] h3",
    "#categories [class*='card'] span"
  ];

  document.querySelectorAll(dragSelectors.join(",")).forEach((el, idx) => {
    if (el.closest(".ues-box-controls")) return;
    const dKey = "drag_" + (el.closest("section")?.id || "hero") + "_" + idx;
    el.classList.add("ues-draggable-item");
    el.dataset.uesDragKey = dKey;

    if (dragStore[dKey]) {
      el.style.position = "relative";
      el.style.left = dragStore[dKey].left;
      el.style.top = dragStore[dKey].top;
    }

    if (!el.dataset.uesDragBound) {
      el.dataset.uesDragBound = "1";
      let isDragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;

      el.addEventListener("pointerdown", e => {
        const isEdit = document.body.className.match(/edit|design|admin/i) || document.querySelector(".ues-edit-active");
        if (!isEdit) return;
        isDragging = true;
        el.setPointerCapture(e.pointerId);
        startX = e.clientX;
        startY = e.clientY;
        origLeft = parseFloat(el.style.left) || 0;
        origTop = parseFloat(el.style.top) || 0;
        el.style.position = "relative";
      });

      el.addEventListener("pointermove", e => {
        if (!isDragging) return;
        const parentW = el.parentElement?.clientWidth || window.innerWidth;
        const parentH = el.parentElement?.clientHeight || 200;
        const dxPct = ((e.clientX - startX) / parentW) * 100;
        const dyPct = ((e.clientY - startY) / parentH) * 100;
        el.style.left = (origLeft + dxPct).toFixed(2) + "%";
        el.style.top = (origTop + dyPct).toFixed(2) + "%";
      });

      el.addEventListener("pointerup", () => {
        if (!isDragging) return;
        isDragging = false;
        const currentStore = JSON.parse(localStorage.getItem("ues_drag_positions_v1") || "{}");
        currentStore[dKey] = { left: el.style.left || "0%", top: el.style.top || "0%" };
        localStorage.setItem("ues_drag_positions_v1", JSON.stringify(currentStore));
      });
    }
  });
}

// --- 4. Special Occasions Animated Photo Gallery (#occasions) ---
function setupOccasionsGallery() {
  const sec = document.getElementById("occasions");
  if (!sec) return;
  let wrap = sec.querySelector(".ues-occasion-wrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.className = "ues-occasion-wrap";
    wrap.style.marginTop = "14px";
    sec.querySelector(".container, div")?.appendChild(wrap);
  }

  const items = JSON.parse(localStorage.getItem("ues_occasions_v1") || "[]");
  wrap.innerHTML = `
    <div class="ues-box-controls" style="position:static;margin-bottom:12px;justify-content:center;">
      <button type="button" class="ues-ctrl-btn" id="uesAddOccasionBtn">➕ خاص موقع کی نئی تصویر شامل کریں</button>
    </div>
    <div class="ues-occasion-gallery">
      ${items.map((it, i) => `
        <div class="ues-occasion-card" style="animation-delay:${i * 0.3}s;">
          <img src="${it.img}" alt="${it.title || 'خاص موقع'}" />
          <div class="ues-occasion-caption">${it.title || 'یونیورسل الیکٹرک سٹور - خاص تقریب'}</div>
          <button type="button" class="ues-ctrl-btn ues-del-occ" data-idx="${i}" style="position:absolute;top:8px;right:8px;background:#dc2626;">🗑️</button>
        </div>
      `).join("")}
    </div>
  `;

  const addBtn = document.getElementById("uesAddOccasionBtn");
  if (addBtn) {
    addBtn.onclick = () => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "image/*";
      inp.onchange = e => {
        const f = e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          const title = prompt("اس تصویر کا عنوان لکھیں (مثلاً: عید مبارک / دکان کی افتتاحی تقریب):", "خاص موقع کی یادگار") || "خاص موقع";
          const imgObj = new Image();
          imgObj.onload = () => {
            const c = document.createElement("canvas");
            const maxW = 720;
            const scale = Math.min(1, maxW / imgObj.width);
            c.width = imgObj.width * scale;
            c.height = imgObj.height * scale;
            c.getContext("2d").drawImage(imgObj, 0, 0, c.width, c.height);
            const list = JSON.parse(localStorage.getItem("ues_occasions_v1") || "[]");
            list.push({ img: c.toDataURL("image/jpeg", 0.78), title });
            localStorage.setItem("ues_occasions_v1", JSON.stringify(list));
            setupOccasionsGallery();
          };
          imgObj.src = r.result;
        };
        r.readAsDataURL(f);
      };
      inp.click();
    };
  }

  wrap.querySelectorAll(".ues-del-occ").forEach(btn => {
    btn.onclick = () => {
      const idx = parseInt(btn.dataset.idx, 10);
      const list = JSON.parse(localStorage.getItem("ues_occasions_v1") || "[]");
      list.splice(idx, 1);
      localStorage.setItem("ues_occasions_v1", JSON.stringify(list));
      setupOccasionsGallery();
    };
  });
}

function applyCustomMediaAndDrags() {
  injectPakistanFlag();
  setupVisualEditors();
  setupOccasionsGallery();
}

// --- 5. Firebase Cloud Auto-Sync ---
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

window.addEventListener("DOMContentLoaded", () => {
  applyCustomMediaAndDrags();
  setTimeout(applyCustomMediaAndDrags, 1200);
});

initSync();
