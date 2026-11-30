// ==========================================================================
// UNIVERSAL ELECTRIC STORE - FIREBASE SYNC + LIVE STUDIO + MOBILE ENHANCER
// (Replace entire content of js/firebase-sync.js with this code)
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
  "ues_design_v1": "{\"#home > div:nth-of-type(2) > div:nth-of-type(2)\":{\"css\":\"\",\"hidden\":true,\"deleted\":true,\"label\":\"div.hero-flag-wrap — پاکستان زندہ باد\"},\"#home > div:nth-of-type(2) > div:nth-of-type(3) > img:nth-of-type(1)\":{\"css\":\"width:170%\",\"hidden\":false,\"deleted\":false,\"label\":\"img.hero-logo\"},\"#home > div:nth-of-type(2) > div:nth-of-type(3)\":{\"css\":\"transform:translate(-105px,4px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-art — ⚡\"},\"#heroTitle\":{\"css\":\"width:125%;padding:7px;transform:translate(0px,10px);font-size:41px;color:#ffffff;line-height:1.1\",\"hidden\":false,\"deleted\":false,\"label\":\"h1.ds-selected — یونیورسل الیکٹرک سٹور میں خوش \"},\"#home > div:nth-of-type(2) > div:nth-of-type(1)\":{\"css\":\"transform:translate(1px,0px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-content — السلامُ علیکم ورحمۃاللہ وبرکات\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > span:nth-of-type(1)\":{\"css\":\"transform:translate(-165px,-105px)\",\"hidden\":false,\"deleted\":false,\"label\":\"span.hero-badge — السلامُ علیکم ورحمۃاللہ وبرکات\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2)\":{\"css\":\"transform:translate(0px,25px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-points — ✅ ہول سیل + پرچون ✅ کمیشن پالی\"},\"#home > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(1)\":{\"css\":\"transform:translate(0px,30px)\",\"hidden\":false,\"deleted\":false,\"label\":\"div.hero-buttons — خریداری کریں خصوصی آفرز دیکھیں\"},\"#heroSub\":{\"css\":\"transform:translate(0px,35px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.hero-sub — پنکھے، لائٹس، وائرنگ، ہوم اپلا\"},\"#heroHighlight\":{\"css\":\"transform:translate(0px,35px)\",\"hidden\":false,\"deleted\":false,\"label\":\"p.hero-highlight — ہمارے ہاں تمام الیکٹرک سامان ہ\"}}",
  "ues_edits_v1": "{\"heroBadge#0\":\"السلامُ علیکم ورحمۃاللہ وبرکاتہ!\",\"fbP#0\":\"\\n اپنا نام، سوال یا رائے لکھیں — آپ کا پیغام خودکار طریقے سے تیار ہو کر براہِ راست\\n <strong class=\\\"\\\">مینیجر محمد صہیب جندران</strong> کے واٹس ایپ نمبر پر چلا جائے گا۔\\n \"}",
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
  "ues_custom_media_v1",
  "ues_occasions_v1",
  "ues_text_styles_v1"
];

let isSyncingFromCloud = false;

// 1. Enable Pinch Zoom In / Zoom Out on All Mobile Devices
function enablePinchZoom() {
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'viewport';
    document.head.appendChild(meta);
  }
  meta.content = 'width=device-width, initial-scale=1.0, minimum-scale=0.5, maximum-scale=5.0, user-scalable=yes';
}

// 2. Hero Order + Waving Pakistan Zindabad Badge + "Khush Amdeed" Line Break
function enhanceHeroLayout() {
  const heroContent = document.querySelector('#home .hero-content');
  if (heroContent && !document.querySelector('.ues-pk-badge')) {
    const pkBadge = document.createElement('div');
    pkBadge.className = 'ues-pk-badge';
    pkBadge.innerHTML = '🇵🇰 پاکستان زندہ باد';
    heroContent.insertBefore(pkBadge, heroContent.firstChild);
  }

  const titleEl = document.getElementById('heroTitle');
  if (titleEl && titleEl.textContent.includes('خوش آمدید') && !titleEl.querySelector('.ues-new-line')) {
    titleEl.innerHTML = titleEl.innerHTML.replace('خوش آمدید', '<span class="ues-new-line">خوش آمدید</span>');
  }
}

// 3. Apply Saved Text Styles (Single Color, Gradient, Outline)
function applySavedTextStyles() {
  try {
    const styles = JSON.parse(localStorage.getItem('ues_text_styles_v1') || '{}');
    Object.keys(styles).forEach(selector => {
      const el = document.querySelector(selector);
      if (!el) return;
      const st = styles[selector];
      if (st.mode === 'gradient') {
        el.style.backgroundImage = `linear-gradient(135deg, ${st.c1}, ${st.c2})`;
        el.style.webkitBackgroundClip = 'text';
        el.style.webkitTextFillColor = 'transparent';
      } else if (st.c1) {
        el.style.backgroundImage = 'none';
        el.style.webkitTextFillColor = st.c1;
        el.style.color = st.c1;
      }
      if (st.strokeWidth && Number(st.strokeWidth) > 0) {
        el.style.webkitTextStroke = `${st.strokeWidth}px ${st.strokeColor || '#000000'}`;
      } else {
        el.style.webkitTextStroke = '0px transparent';
      }
    });
  } catch (e) {}
}

// 4. Custom Card Media Boxes (Dealership, Features, Categories, Deals) + Cropper
function setupCardMediaBoxes() {
  const mediaData = JSON.parse(localStorage.getItem('ues_custom_media_v1') || '{}');
  const boxes = document.querySelectorAll(
    '#dealership .dealer-icon, #dealership .card-top, #categories .cat-icon, #deals .prod-img, #deals .product-img, .feature-icon, .ues-card-media-box'
  );

  boxes.forEach((box, idx) => {
    const id = box.dataset.uesMediaId || ('media_box_' + idx);
    box.dataset.uesMediaId = id;
    box.classList.add('ues-card-media-box');

    if (mediaData[id]) {
      box.style.backgroundImage = `url("${mediaData[id]}")`;
      box.classList.add('has-custom-img');
    }

    if (!box.querySelector('.ues-img-upload-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ues-img-upload-btn';
      btn.textContent = '🖼️ تصویر بدلیں / کراپ';
      btn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        openImageCropper(id, box);
      };
      box.appendChild(btn);
    }

    // Make text labels inside card draggable
    const label = box.querySelector('h3, h4, span:not(.ues-img-upload-btn):not(.prod-badge):not(.discount-badge)');
    if (label && !label.dataset.uesDragReady) {
      label.dataset.uesDragReady = '1';
      label.classList.add('ues-draggable-label');
      const posKey = id + '_pos';
      if (mediaData[posKey]) {
        label.style.position = 'absolute';
        label.style.left = mediaData[posKey].x + '%';
        label.style.top = mediaData[posKey].y + '%';
        label.style.transform = 'translate(-50%, -50%)';
      }
      enablePercentDrag(label, box, posKey);
    }
  });
}

function enablePercentDrag(el, container, posKey) {
  let dragging = false;
  const start = (e) => {
    if (!document.body.classList.contains('ues-edit-on')) return;
    dragging = true;
    e.preventDefault();
  };
  const move = (e) => {
    if (!dragging) return;
    const rect = container.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = Math.max(10, Math.min(90, Math.round(((clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(15, Math.min(88, Math.round(((clientY - rect.top) / rect.height) * 100)));
    el.style.position = 'absolute';
    el.style.left = x + '%';
    el.style.top = y + '%';
    el.style.transform = 'translate(-50%, -50%)';
    const mediaData = JSON.parse(localStorage.getItem('ues_custom_media_v1') || '{}');
    mediaData[posKey] = { x, y };
    localStorage.setItem('ues_custom_media_v1', JSON.stringify(mediaData));
  };
  const end = () => { dragging = false; };

  el.addEventListener('mousedown', start);
  el.addEventListener('touchstart', start, { passive: false });
  window.addEventListener('mousemove', move);
  window.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('mouseup', end);
  window.addEventListener('touchend', end);
}

// Built-in Canvas Image Cropper & Compressor
function openImageCropper(mediaId, targetBox) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const modal = document.createElement('div');
        modal.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.85);display:flex;align-items:center;justify-content:center;padding:15px;';
        modal.innerHTML = `
          <div style="background:#fff;padding:16px;border-radius:16px;max-width:380px;width:100%;text-align:center;direction:rtl;">
            <h4 style="margin:0 0 10px;color:#0a1733;">تصویر زوم اور کراپ کریں</h4>
            <canvas id="uesCropCanvas" width="320" height="200" style="width:100%;border:2px solid #f7b32b;border-radius:10px;background:#0a1733;"></canvas>
            <div style="margin:10px 0;">
              <label style="font-size:13px;">زوم (Zoom):</label>
              <input id="uesCropZoom" type="range" min="0.5" max="2.5" step="0.05" value="1" style="width:70%;">
            </div>
            <button id="uesSaveCrop" class="ues-studio-btn gold">تصویر محفوظ کریں</button>
            <button id="uesCancelCrop" class="ues-studio-btn">منسوخ</button>
          </div>
        `;
        document.body.appendChild(modal);
        const canvas = modal.querySelector('#uesCropCanvas');
        const ctx = canvas.getContext('2d');
        const zoomInp = modal.querySelector('#uesCropZoom');

        const draw = () => {
          const z = parseFloat(zoomInp.value);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const scale = Math.max(canvas.width / img.width, canvas.height / img.height) * z;
          const w = img.width * scale;
          const h = img.height * scale;
          ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
        };
        draw();
        zoomInp.oninput = draw;

        modal.querySelector('#uesSaveCrop').onclick = () => {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          const mediaData = JSON.parse(localStorage.getItem('ues_custom_media_v1') || '{}');
          mediaData[mediaId] = dataUrl;
          localStorage.setItem('ues_custom_media_v1', JSON.stringify(mediaData));
          targetBox.style.backgroundImage = `url("${dataUrl}")`;
          targetBox.classList.add('has-custom-img');
          modal.remove();
        };
        modal.querySelector('#uesCancelCrop').onclick = () => modal.remove();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };
  input.click();
}

// 5. Occasions Animated Gallery + Upload Button
function setupOccasionsGallery() {
  const occSec = document.getElementById('occasions');
  if (!occSec) return;

  let container = occSec.querySelector('.ues-occasion-wrap');
  if (!container) {
    container = document.createElement('div');
    container.className = 'ues-occasion-wrap';
    container.style.cssText = 'margin-top:14px;text-align:center;';
    occSec.appendChild(container);
  }

  const items = JSON.parse(localStorage.getItem('ues_occasions_v1') || '[]');
  const isEdit = document.body.classList.contains('ues-edit-on');

  let html = '';
  if (isEdit) {
    html += `<button type="button" id="uesAddOccBtn" class="ues-studio-btn gold" style="margin-bottom:12px;">➕ خاص موقع کی نئی تصویر اور عنوان شامل کریں</button>`;
  }

  if (items.length > 0) {
    html += `<div class="ues-occasion-grid">`;
    items.forEach((item, i) => {
      html += `
        <div class="ues-occasion-item">
          <img src="${item.img}" alt="${item.title || ''}">
          <div class="ues-occasion-caption">${item.title || 'خاص موقع'}</div>
          ${isEdit ? `<button type="button" data-del-occ="${i}" style="position:absolute;top:6px;right:6px;background:#dc2626;color:#fff;border:none;border-radius:6px;padding:3px 7px;cursor:pointer;">🗑️</button>` : ''}
        </div>
      `;
    });
    html += `</div>`;
  }
  container.innerHTML = html;

  const addBtn = container.querySelector('#uesAddOccBtn');
  if (addBtn) {
    addBtn.onclick = () => {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      inp.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const title = prompt('اس تصویر کا عنوان یا موقع لکھیں (مثلاً: عید مبارک، آزادی سیل):', 'خاص موقع') || 'خاص موقع';
        const r = new FileReader();
        r.onload = () => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            const maxW = 600;
            const sc = Math.min(1, maxW / img.width);
            c.width = img.width * sc;
            c.height = img.height * sc;
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            const compressed = c.toDataURL('image/jpeg', 0.8);
            const list = JSON.parse(localStorage.getItem('ues_occasions_v1') || '[]');
            list.unshift({ title, img: compressed });
            localStorage.setItem('ues_occasions_v1', JSON.stringify(list));
            setupOccasionsGallery();
          };
          img.src = r.result;
        };
        r.readAsDataURL(file);
      };
      inp.click();
    };
  }

  container.querySelectorAll('[data-del-occ]').forEach(btn => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.delOcc);
      const list = JSON.parse(localStorage.getItem('ues_occasions_v1') || '[]');
      list.splice(idx, 1);
      localStorage.setItem('ues_occasions_v1', JSON.stringify(list));
      setupOccasionsGallery();
    };
  });
}

// 6. Floating Live Settings Button & Text Color / Gradient / Outline Studio
function setupFloatingLiveStudio() {
  if (!document.getElementById('uesFloatingSettingsBtn')) {
    const floatBtn = document.createElement('button');
    floatBtn.id = 'uesFloatingSettingsBtn';
    floatBtn.type = 'button';
    floatBtn.innerHTML = '⚙️ لائیو پیج سیٹنگز';
    floatBtn.onclick = () => {
      document.getElementById('uesLiveStudioModal').classList.add('open');
    };
    document.body.appendChild(floatBtn);
  }

  if (!document.getElementById('uesLiveStudioModal')) {
    const modal = document.createElement('div');
    modal.id = 'uesLiveStudioModal';
    modal.innerHTML = `
      <div class="ues-studio-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;color:#0a1733;">⚙️ لائیو پیج ڈیزائن اسٹوڈیو</h3>
          <button type="button" id="uesCloseStudio" class="ues-studio-btn">✖ بند کریں</button>
        </div>

        <div class="ues-studio-row">
          <strong>1. ایڈٹ موڈ (تصاویر بدلیں اور ٹیکسٹ موو کریں):</strong><br>
          <button type="button" id="uesToggleEditMode" class="ues-studio-btn gold">ایڈٹ موڈ آن / آف کریں</button>
        </div>

        <div class="ues-studio-row">
          <strong>2. تحریر کا رنگ، ڈبل رنگ اور آؤٹ لائن:</strong>
          <p style="font-size:12px;color:#475569;margin:4px 0;">پہلے نیچے سے تحریر منتخب کریں یا صفحے پر کسی تحریر پر کلک کریں:</p>
          <select id="uesTargetTextSel" style="width:100%;padding:7px;border-radius:8px;margin-bottom:8px;">
            <option value="#heroTitle">مرکزی عنوان (یونیورسل الیکٹرک سٹور)</option>
            <option value="#heroHighlight">ہائی لائٹ پٹی</option>
            <option value="#heroSub">ذیلی تفصیل</option>
            <option value="#dealership h2">ہماری ڈیلر شپ ہیڈنگ</option>
            <option value="#categories h2">ہماری کیٹیگریز ہیڈنگ</option>
            <option value="#products h2">نمایاں مصنوعات ہیڈنگ</option>
            <option value="#deals h2">خصوصی ڈسکاؤنٹ ہیڈنگ</option>
            <option value="#occasions h2">خاص مواقع ہیڈنگ</option>
          </select>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px;">
            <label>رنگ 1: <input type="color" id="uesTextC1" value="#ffffff"></label>
            <label>رنگ 2 (ڈبل): <input type="color" id="uesTextC2" value="#f7b32b"></label>
            <label><input type="checkbox" id="uesUseGrad"> ڈبل رنگ (Gradient)</label>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px;margin-top:8px;">
            <label>آؤٹ لائن رنگ: <input type="color" id="uesStrokeC" value="#0a1733"></label>
            <label>موٹائی: <input type="range" id="uesStrokeW" min="0" max="4" step="0.5" value="0" style="width:80px;"></label>
          </div>
          <button type="button" id="uesApplyTextStyle" class="ues-studio-btn gold" style="margin-top:8px;width:100%;">✅ تحریر کا اسٹائل محفوظ کریں</button>
        </div>

        <div style="text-align:center;">
          <button type="button" id="uesForceSyncNow" class="ues-studio-btn" style="width:100%;">☁️ تمام تبدیلیاں ابھی لائیو سنک کریں</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector('#uesCloseStudio').onclick = () => modal.classList.remove('open');

    modal.querySelector('#uesToggleEditMode').onclick = () => {
      document.body.classList.toggle('ues-edit-on');
      setupCardMediaBoxes();
      setupOccasionsGallery();
      alert(document.body.classList.contains('ues-edit-on')
        ? 'ایڈٹ موڈ آن ہو گیا ہے! اب کارڈز پر تصویر تبدیل کریں یا ٹیکسٹ کو گھسیٹیں۔'
        : 'ایڈٹ موڈ بند کر دیا گیا ہے۔');
    };

    modal.querySelector('#uesApplyTextStyle').onclick = () => {
      const sel = modal.querySelector('#uesTargetTextSel').value;
      const c1 = modal.querySelector('#uesTextC1').value;
      const c2 = modal.querySelector('#uesTextC2').value;
      const mode = modal.querySelector('#uesUseGrad').checked ? 'gradient' : 'solid';
      const strokeColor = modal.querySelector('#uesStrokeC').value;
      const strokeWidth = modal.querySelector('#uesStrokeW').value;

      const styles = JSON.parse(localStorage.getItem('ues_text_styles_v1') || '{}');
      styles[sel] = { c1, c2, mode, strokeColor, strokeWidth };
      localStorage.setItem('ues_text_styles_v1', JSON.stringify(styles));
      applySavedTextStyles();
      alert('تحریر کا رنگ اور آؤٹ لائن محفوظ ہو گئی!');
    };

    modal.querySelector('#uesForceSyncNow').onclick = () => {
      const cur = localStorage.getItem('ues_settings_v1');
      if (cur) localStorage.setItem('ues_settings_v1', cur);
      alert('تمام تبدیلیاں کلاؤڈ پر محفوظ ہو گئیں!');
    };
  }
}

// Detect Admin/Owner Login State
function checkLoginState() {
  const logged = sessionStorage.getItem('ues_role') || localStorage.getItem('ues_role') || document.body.classList.contains('admin-mode') || document.body.classList.contains('edit-mode');
  if (logged) {
    document.body.classList.add('ues-logged-in');
  }
}

// 7. Firebase Cloud Auto-Sync Engine
async function initSync() {
  enablePinchZoom();
  enhanceHeroLayout();
  applySavedTextStyles();
  setupCardMediaBoxes();
  setupOccasionsGallery();
  setupFloatingLiveStudio();
  setInterval(checkLoginState, 1500);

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
      if (changed) {
        location.reload();
      }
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

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSync);
} else {
  initSync();
}
