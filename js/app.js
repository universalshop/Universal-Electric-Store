/* =========================================================
   یونیورسل الیکٹرک سٹور — Universal Electric Store
   Complete JavaScript (HTML + CSS + JS only, no frameworks)
   ========================================================= */

(function () {
  "use strict";

  /* ========================= Constants ========================= */
  var LS_PRODUCTS = "ues_products_v1";
  var LS_REQUESTS = "ues_requests_v1";
  var LS_CART = "ues_cart_v1";
  var LS_TRAFFIC = "ues_traffic_v1";
  var LS_LOGO = "ues_logo_v1";
  var LS_SETTINGS = "ues_settings_v1";
  var SS_SESSION = "ues_session_v1";

  var MANAGER_NAME = "محمد صہیب جندران";

  var CAT_NAMES = {
    fans: "پنکھے",
    lights: "لائٹس",
    wiring: "وائرنگ",
    appliances: "ہوم اپلائنسز",
    switches: "سوئچز اور پلگ",
    cooling: "کولنگ"
  };

  /* Accounts — role based access (staff / owner only) */
  var ACCOUNTS = [
    { user: "owner", pass: "Owner@2026", role: "owner", name: "اونر / سپر ایڈمن" },
    { user: "ceo", pass: "CEO@2026", role: "ceo", name: "چیف ایگزیکیوٹو: محمد ارشد جندران" },
    { user: "manager", pass: "Manager@2026", role: "manager", name: "مینیجر: محمد صہیب جندران" }
  ];

  /* ========================= سیٹنگز (Owner Settings) ========================= */
  function defaultSettings() {
    return {
      storeName: "یونیورسل الیکٹرک سٹور",
      heroTitle: "یونیورسل الیکٹرک سٹور میں خوش آمدید",
      heroHighlight: "ہمارے ہاں تمام الیکٹرک سامان <strong>ہول سیل (تھوک) اور پرچون</strong> دونوں ریٹس پر دستیاب ہے۔",
      heroSub: "پنکھے، لائٹس، وائرنگ، ہوم اپلائنز اور تمام قسم کے الیکٹرک سامان — مناسب قیمت اور خالص معیار کے ساتھ۔",
      commission: "یہاں کسی بھی الیکٹریشن یا کاریگر کو <strong>کمیشن نہیں</strong> دی جاتی، تاکہ صارفین کو خالص اور سستا معیاری سامان براہِ راست مل سکے۔",
      chinaNote: "چائینہ سامان کی کوئی گارنٹی نہیں ہے (چائینہ آئٹمز پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔",
      wholesale: "تمام الیکٹرک سامان ہول سیل (تھوک) اور پرچون دونوں ریٹس پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔",
      address: "چوک شہداء نزد پولیس سٹیشن مین بازار قلعہ دیدار سنگھ",
      ceoName: "چیف ایگزیکیوٹو: محمد ارشد جندران",
      ceoNumber: "0300-6492387",
      ceoWa: "923006492387",
      mgrName: "مینیجر: محمد صہیب جندران",
      mgrNumber: "0326-6292323",
      mgrWa: "923266292323",
      jazzTitle: "Universal Electric Store",
      jazzNumber: "0326-6292323",
      hoursOpen: "صبح 9:00",
      hoursClose: "رات 10:00",
      closed: false,
      closedNotice: "",
      colors: { navy: "#0a1733", blue: "#2563eb", amber: "#f7b32b", bg: "#f4f7fc" },
      paletteVersion: 2,
      passwords: { owner: "Owner@2026", ceo: "CEO@2026", manager: "Manager@2026" },
      hiddenSections: [],
      heroBg: "",
      heroBgOpacity: 35,
      fontFamily: '"Noto Nastaliq Urdu", "Noto Sans Arabic", serif',
      baseFontSize: 16,
      fontWeight: "400",
      lineHeight: 1.7,
      fontURL: "",
      fontFile: "",
      fontFileName: ""
    };
  }

  function getSettings() {
    var stored = lsGet(LS_SETTINGS, null);
    var def = defaultSettings();
    if (!stored) return def;
    /* ایک بار پرانے ڈیفالٹ رنگوں کو نئے پریمیم پیلیٹ میں بدلیں
       (اگر اونر نے اپنے رنگ خود منتخب کیے ہیں تو وہ برقرار رہیں گے) */
    if (!stored.paletteVersion) {
      var oldC = stored.colors || {};
      if (oldC.navy === "#0d1b3e" && oldC.blue === "#1e5bd6" &&
          oldC.amber === "#ffb300" && oldC.bg === "#f5f7fb") {
        stored.colors = {
          navy: def.colors.navy,
          blue: def.colors.blue,
          amber: def.colors.amber,
          bg: def.colors.bg
        };
      }
      stored.paletteVersion = 2;
    }
    // گہرے ڈیفالٹس کو مرج کرو
    Object.keys(def).forEach(function (k) {
      if (stored[k] === undefined || stored[k] === null) stored[k] = def[k];
    });
    if (!Array.isArray(stored.hiddenSections)) stored.hiddenSections = [];
    ["colors", "passwords"].forEach(function (group) {
      Object.keys(def[group]).forEach(function (k) {
        if (!stored[group] || stored[group][k] === undefined) {
          stored[group] = stored[group] || {};
          stored[group][k] = def[group][k];
        }
      });
    });
    return stored;
  }

  function saveSettings(s) { lsSet(LS_SETTINGS, s); }

  function setTxt(id, html) {
    var el = $(id);
    if (el) el.innerHTML = html;
  }

  function applySettings() {
    var s = getSettings();
    var root = document.documentElement;

    /* رنگ */
    if (s.colors) {
      root.style.setProperty("--navy", s.colors.navy);
      root.style.setProperty("--blue", s.colors.blue);
      root.style.setProperty("--amber", s.colors.amber);
      root.style.setProperty("--bg", s.colors.bg);
    }

    /* ٹیکسٹ */
    setTxt("heroTitle", esc(s.heroTitle));
    setTxt("heroHighlight", s.heroHighlight);
    setTxt("heroSub", esc(s.heroSub));
    setTxt("commissionText", s.commission);
    setTxt("commissionTextAbout", "<strong>ہماری خاص پہچان:</strong> " + s.commission);
    setTxt("chinaNote", s.chinaNote);
    setTxt("chinaNoteAbout", "نوٹ: " + s.chinaNote);
    setTxt("wholesaleNote", s.wholesale);
    setTxt("addressText", esc(s.address));
    setTxt("footerStoreName", esc(s.storeName));
    setTxt("aboutIntro", "<strong>" + esc(s.storeName) + "</strong> تمام قسم کے الیکٹرک سامان کا مرکز ہے۔ ہمارے ہاں تمام الیکٹرک سامان <strong>ہول سیل (تھوک) اور پرچون</strong> دونوں ریٹس پر دستیاب ہے۔");
    var brandName = document.querySelector(".brand-name");
    if (brandName) brandName.textContent = s.storeName;
    document.title = s.storeName + " | Universal Electric Store";

    /* نمبرز */
    var ceoNum = $("ceoNum");
    if (ceoNum) {
      ceoNum.textContent = s.ceoNumber;
      ceoNum.setAttribute("data-number", s.ceoNumber);
      ceoNum.setAttribute("data-wa", s.ceoWa);
    }
    var mgrNum = $("mgrNum");
    if (mgrNum) {
      mgrNum.textContent = s.mgrNumber;
      mgrNum.setAttribute("data-number", s.mgrNumber);
      mgrNum.setAttribute("data-wa", s.mgrWa);
    }
    setTxt("ceoNameText", esc(s.ceoName));
    setTxt("mgrNameText", esc(s.mgrName));
    if ($("ceoCall")) $("ceoCall").href = "tel:" + s.ceoNumber.replace(/-/g, "");
    if ($("ceoWa")) $("ceoWa").href = "https://wa.me/" + s.ceoWa;
    if ($("mgrCall")) $("mgrCall").href = "tel:" + s.mgrNumber.replace(/-/g, "");
    if ($("mgrWa")) $("mgrWa").href = "https://wa.me/" + s.mgrWa;
    if ($("footWaBtn")) $("footWaBtn").href = "https://wa.me/" + s.mgrWa;
    if ($("footTelBtn")) $("footTelBtn").href = "tel:" + s.mgrNumber.replace(/-/g, "");
    if ($("fabWa")) $("fabWa").href = "https://wa.me/" + s.mgrWa;
    var dealWa = document.querySelector(".deal-banner a[href*='wa.me']");
    if (dealWa) {
      var qIdx = dealWa.href.indexOf("?text=");
      dealWa.href = "https://wa.me/" + s.mgrWa + (qIdx !== -1 ? dealWa.href.substring(qIdx) : "");
    }

    /* دکان کے اوقات + بند کی اطلاع */
    var hoursText = $("hoursText");
    if (hoursText) {
      hoursText.textContent = "دکان کے اوقات: " + s.hoursOpen + " سے " + s.hoursClose + " تک" +
        (s.closed ? " — ✖ آج دکان بند ہے" : "");
    }
    var banner = $("closedBanner");
    if (banner) {
      banner.hidden = !s.closed;
      var bText = $("closedBannerText");
      if (bText) bText.textContent = s.closedNotice || "آج دکان بند ہے — براہِ کرم بعد میں رابطہ کریں۔";
    }

    /* JazzCash کارڈ معلومات */
    var jazzInfo = $("jazzInfo");
    if (jazzInfo) {
      jazzInfo.textContent = s.jazzTitle
        ? (s.jazzTitle + (s.jazzNumber ? " • " + s.jazzNumber : ""))
        : "";
    }

    /* سیکشنز چھپانا + صفحے پر براہِ راست ایڈٹ شدہ ٹیکسٹ + لائن متن + ڈیزائن */
    applySections();
    applyPageEdits();
    applyTexts();
    applyDesign();

    /* ہیرو بیک گراؤنڈ (ہلکی سی تصویر — اختیاری) */
    var heroLayer = $("heroBgLayer");
    if (heroLayer) {
      if (s.heroBg) {
        heroLayer.style.backgroundImage = 'url("' + s.heroBg + '")';
        heroLayer.style.opacity = String(Math.max(0.05, Math.min(0.9, (Number(s.heroBgOpacity) || 35) / 100)));
        heroLayer.hidden = false;
      } else {
        heroLayer.style.backgroundImage = "";
        heroLayer.hidden = true;
      }
    }

    /* فونٹ ڈیزائن */
    var fam = s.fontFamily || '"Noto Nastaliq Urdu", "Noto Sans Arabic", serif';
    if (fam === "custom") fam = ownerFontFamily();
    root.style.setProperty("--font-urdu", fam);
    document.documentElement.style.fontSize = (Number(s.baseFontSize) || 16) + "px";
    if (document.body) {
      document.body.style.fontWeight = s.fontWeight || "400";
      document.body.style.lineHeight = String(Number(s.lineHeight) || 1.7);
    }

    /* اپ لوڈ شدہ فونٹ (@font-face) */
    var ffStyle = document.getElementById("ownerFontFace");
    if (s.fontFile) {
      if (!ffStyle) {
        ffStyle = document.createElement("style");
        ffStyle.id = "ownerFontFace";
        document.head.appendChild(ffStyle);
      }
      var ext = (s.fontFileName || "ttf").split(".").pop().toLowerCase();
      var fmt = ext === "woff2" ? "woff2" : ext === "woff" ? "woff" : ext === "otf" ? "opentype" : "truetype";
      ffStyle.textContent = '@font-face{font-family:"OwnerCustomFont";src:url("' +
        s.fontFile + '") format("' + fmt + '");font-display:swap;}';
    } else if (ffStyle) {
      ffStyle.textContent = "";
    }

    /* فونٹ کا لنک (Google Fonts وغیرہ) */
    var fLink = document.getElementById("ownerFontLink");
    if (s.fontURL) {
      if (!fLink) {
        fLink = document.createElement("link");
        fLink.id = "ownerFontLink";
        fLink.rel = "stylesheet";
        document.head.appendChild(fLink);
      }
      if (fLink.href !== s.fontURL) fLink.href = s.fontURL;
    } else if (fLink && fLink.parentNode) {
      fLink.parentNode.removeChild(fLink);
    }
  }

  /* ========================= سیکشنز چھپانا / دکھانا ========================= */
  var SECTION_IDS = ["home", "dealership", "policies", "categories", "products", "deals", "occasions", "feedback", "about"];

  function applySections() {
    var hidden = getSettings().hiddenSections || [];
    SECTION_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = hidden.indexOf(id) !== -1;
      document.querySelectorAll('.nav-links a[href="#' + id + '"]').forEach(function (a) {
        a.hidden = hidden.indexOf(id) !== -1;
      });
    });
  }

  /* ========================= صفحے پر براہِ راست ایڈٹ (Owner) ========================= */
  var LS_EDITS = "ues_edits_v1";
  var editModeOn = false;
  var editSnapshot = null;

  /* data-ed کلید → سیٹنگ فیلڈ (جنہیں سیٹنگز ماڈل سے بھی کنٹرول کیا جاتا ہے) */
  var ED_SETTING_MAP = {
    heroTitle: "heroTitle",
    heroHighlight: "heroHighlight",
    heroSub: "heroSub",
    commission: "commission",
    chinaNote: "chinaNote",
    wholesale: "wholesale",
    address: "address",
    ceoName: "ceoName",
    mgrName: "mgrName"
  };
  /* انہیں ٹیکسٹ کے طور پر محفوظ کرنا ہے (HTML نہیں) */
  var ED_PLAIN_TEXT = ["heroTitle", "heroSub", "address", "ceoName", "mgrName"];

  function getPageEdits() {
    var e = lsGet(LS_EDITS, null);
    return e && typeof e === "object" ? e : {};
  }

  /* ہر ایلیمنٹ کو مستقل یونیک شناہ (کیں غیر منفرد data-ed کلیدوں کے لیے) */
  function assignEditUids() {
    var counts = {};
    document.querySelectorAll("[data-ed]").forEach(function (el) {
      var key = el.getAttribute("data-ed");
      var n = counts[key] || 0;
      counts[key] = n + 1;
      el.setAttribute("data-ed-uid", key + "#" + n);
    });
  }

  function applyPageEdits() {
    assignEditUids();
    var edits = getPageEdits();
    Object.keys(edits).forEach(function (uid) {
      var el = document.querySelector('[data-ed-uid="' + uid + '"]');
      if (el) el.innerHTML = edits[uid];
    });
  }

  function startEditMode() {
    var session = getSession();
    if (!session || session.role !== "owner") {
      toast("ایڈٹ موڈ صرف اونر کے لیے ہے!");
      return;
    }
    closeModal("settingsModal");
    closeModal("ownerModal");
    editModeOn = true;
    editSnapshot = {};
    assignEditUids();
    document.querySelectorAll("[data-ed]").forEach(function (el) {
      editSnapshot[el.getAttribute("data-ed-uid")] = el.innerHTML;
      el.setAttribute("contenteditable", "true");
      el.setAttribute("spellcheck", "false");
    });
    document.body.classList.add("edit-mode");
    $("editBar").hidden = false;
    setEditMode("text");
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast("✏️ ایڈٹ موڈ: ٹیکسٹ بدلیں یا 🎨 سائز/ڈیزائن موڈ سے باکس بڑا-چھوٹا کریں");
  }

  function stopEditMode(restore) {
    if (!editModeOn) return;
    document.querySelectorAll("[data-ed]").forEach(function (el) {
      el.removeAttribute("contenteditable");
      el.removeAttribute("spellcheck");
      if (restore && editSnapshot && editSnapshot.hasOwnProperty(el.getAttribute("data-ed-uid"))) {
        el.innerHTML = editSnapshot[el.getAttribute("data-ed-uid")];
      }
    });
    editModeOn = false;
    editSnapshot = null;
    designModeOn = false;
    arrangeModeOn = false;
    pendingDesign = {};
    clearLineEdit(restore);
    clearDesignSelection();
    clearArrangeSelection();
    document.body.classList.remove("edit-mode");
    document.body.classList.remove("design-mode");
    document.body.classList.remove("arrange-mode");
    $("editBar").hidden = true;
    $("designPanel").hidden = true;
    if ($("arrangeControls")) $("arrangeControls").hidden = true;
  }

  function saveEditMode() {
    if (!editModeOn) return;
    var session = getSession();
    if (!session || session.role !== "owner") {
      stopEditMode(true);
      toast("لاگ آؤٹ ہو گیا — تبدیلیاں منسوخ کر دی گئیں۔");
      return;
    }
    var edits = getPageEdits();
    var settingsDirty = false;
    var s = getSettings();
    var changed = 0;

    document.querySelectorAll("[data-ed]").forEach(function (el) {
      var uid = el.getAttribute("data-ed-uid");
      var key = el.getAttribute("data-ed");
      var html = el.innerHTML;
      if (editSnapshot && html === editSnapshot[uid]) return;
      changed++;

      var mapKey = ED_SETTING_MAP[key];
      if (mapKey) {
        /* سیٹنگز کے ساتھ ہم آہنگ رکھیں تاکہ سیٹنگز ماڈل میں بھی نظر آئے */
        s[mapKey] = ED_PLAIN_TEXT.indexOf(key) !== -1 ? el.textContent.trim() : html;
        settingsDirty = true;
        delete edits[uid]; // سیٹنگ ہی مستند ذریعہ ہوگی
      } else {
        edits[uid] = html;
      }
    });

    if (settingsDirty) saveSettings(s);
    lsSet(LS_EDITS, edits);

    /* لائن/عنصر کا متن (الگ سے بدلی گئی لائنیں) */
    var textChanges = collectLineEdit();

    /* ڈیزائن (سائز/جگہ/فونٹ/چھپانا) محفوظ کریں */
    var design = getDesign();
    var designChanged = 0;
    Object.keys(pendingDesign).forEach(function (path) {
      var st = pendingDesign[path];
      if (!st.css && !st.hidden) delete design[path];
      else design[path] = st;
      designChanged++;
    });
    if (designChanged) saveDesign(design);

    stopEditMode(false);
    applySettings(); // ایک ساتھ سیٹنگز + ایڈٹ شدہ ٹیکسٹ + لائن متن + ڈیزائن اپلائی
    var total = changed + designChanged + textChanges;
    toast(total > 0
      ? "✅ " + total + " تبدیلیاں محفوظ ہو گئیں — اب گاہکوں کو بھی نظر آئیں گی"
      : "کوئی تبدیلی نہیں تھی۔");
  }

  /* ========================= ڈیزائن انجن =========================
     ہر باکس/کارڈ کا سائز، جگہ، فونٹ، رنگ، چھپانا/حذف — سب یہاں سے
     محفوظ ہوتا ہے اور ری لوڈ پر بھی برقرار رہتا ہے۔ */
  var LS_DESIGN = "ues_design_v1";
  var LS_PANEL_POS = "ues_panel_pos_v1"; /* ڈیزائن پینل کی سکرین جگہ */

  /* پینل کی محفوظ جگہ بحال کریں (سکرین سے باہر نہ جائے) */
  function applyPanelPos() {
    var panel = $("designPanel");
    if (!panel) return;
    var pos = lsGet(LS_PANEL_POS, null);
    if (!pos || typeof pos.left !== "number" || typeof pos.top !== "number") return;
    var w = panel.offsetWidth || 312;
    var h = panel.offsetHeight || 120;
    var left = Math.max(0, Math.min(pos.left, Math.max(0, window.innerWidth - w)));
    var top = Math.max(0, Math.min(pos.top, window.innerHeight - 60));
    panel.style.left = left + "px";
    panel.style.top = top + "px";
  }
  var pendingFontFile = null;
  var designModeOn = false;
  var arrangeModeOn = false;
  var dsSelected = null;
  var dsState = null;
  var dsPathSel = "";
  var pendingDesign = {};
  var lastRawTarget = null;

  var BLOCK_SELECTOR = [
    ".hero-content", ".hero-art", ".hero-buttons", ".hero-points", ".hero-badge",
    ".policy-box", ".section-head", ".category-card",
    ".product-card", ".product-media", ".product-body",
    ".deal-banner", ".deal-info",
    ".feedback-info", ".feedback-form",
    ".about-text", ".about-logo-wrap",
    ".footer-col", ".contact-card", ".pay-strip",
    ".product-filter-bar", ".footer-brand", ".policy-icon",
    ".occ-card", ".occ-title",
    ".dlr-card", ".dlr-title", ".dlr-detail"
  ].join(", ");

  function getDesign() {
    var d = lsGet(LS_DESIGN, null);
    return d && typeof d === "object" ? d : {};
  }
  function saveDesign(d) { lsSet(LS_DESIGN, d); }

  function childSelector(el) {
    if (el.id) return "#" + el.id;
    var tag = el.tagName.toLowerCase();
    var idx = 1;
    var sib = el;
    while ((sib = sib.previousElementSibling)) {
      if (sib.tagName === el.tagName) idx++;
    }
    return tag + ":nth-of-type(" + idx + ")";
  }

  /* عنصر کا مستقل پاتھ (selector) — پروڈکٹ/مواقع کارڈس کے لیے آئی ڈی پر مبنی */
  function dsPath(el) {
    if (!el || el.nodeType !== 1) return "";
    var anchor = el.closest ? el.closest("[data-pid], [data-oid], [data-did]") : null;
    if (anchor && anchor.parentElement) {
      var aAttr = anchor.hasAttribute("data-pid") ? "data-pid"
        : (anchor.hasAttribute("data-oid") ? "data-oid" : "data-did");
      var host = anchor.parentElement;
      var base = host && host.id
        ? "#" + host.id + ' > [' + aAttr + '="' + anchor.getAttribute(aAttr) + '"]'
        : (host ? dsPath(host) + ' > [' + aAttr + '="' + anchor.getAttribute(aAttr) + '"]' : "");
      if (el === anchor) return base;
      var rel = [];
      var cur = el;
      while (cur && cur !== anchor) {
        rel.unshift(childSelector(cur));
        cur = cur.parentElement;
      }
      return base + (rel.length ? " > " + rel.join(" > ") : "");
    }
    var parts = [];
    var node = el;
    var guard = 0;
    while (node && node.nodeType === 1 && node !== document.documentElement && guard < 40) {
      if (node.id) { parts.unshift("#" + node.id); break; }
      parts.unshift(childSelector(node));
      node = node.parentElement;
      guard++;
    }
    return parts.join(" > ");
  }

  function dsQuery(path) {
    if (!path) return null;
    try { return document.querySelector(path); } catch (e) { return null; }
  }

  function dsLabel(el) {
    if (!el) return "عنصر";
    var cls = "";
    if (el.className && typeof el.className === "string") {
      var first = el.className.trim().split(/\s+/)[0];
      if (first) cls = "." + first;
    }
    var t = (el.textContent || "").replace(/\s+/g, " ").trim();
    return el.tagName.toLowerCase() + cls + (t ? " — " + t.substring(0, 30) : "");
  }

  function designStore() {
    var all = {};
    var base = getDesign();
    Object.keys(base).forEach(function (k) { all[k] = base[k]; });
    Object.keys(pendingDesign).forEach(function (k) { all[k] = pendingDesign[k]; });
    return all;
  }

  /* محفوظ ہوئی ڈیزائن صفحے پر اپلائی کریں */
  function applyDesign() {
    var all = designStore();
    Object.keys(all).forEach(function (path) {
      var el = dsQuery(path);
      if (!el) return;
      var st = all[path];
      el.style.cssText = "";
      if (st.hidden) { el.style.display = "none"; return; }
      if (st.css) el.style.cssText = st.css;
    });
    applyOrder(); /* محفوظ ترتیب (drag & drop) دوبارہ لگائیں */
  }

  function rgbToHex(rgb) {
    if (!rgb) return "";
    if (rgb.charAt(0) === "#") return rgb;
    var m = rgb.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (!m) return "";
    return "#" + [1, 2, 3].map(function (i) {
      return ("0" + Number(m[i]).toString(16)).slice(-2);
    }).join("");
  }

  function ownerFontFamily() {
    var s = getSettings();
    if (s.fontFile) return '"OwnerCustomFont", "Noto Nastaliq Urdu", "Noto Sans Arabic", serif';
    return '"Noto Nastaliq Urdu", "Noto Sans Arabic", serif';
  }

  function defaultDesignState() {
    return {
      hidden: false, deleted: false,
      zoom: 100, w: 100, h: 0, radius: 0, pad: 0,
      borderW: 0, borderColor: "#ffb300",
      x: 0, y: 0, order: 0,
      fontSize: 0, weight: "", family: "", color: "", bg: "", align: "", lh: 0
    };
  }

  /* عنصر کی موجودہ ان لائن اسٹائلز سے اسٹیٹ بنائیں */
  function parseDesignState(el) {
    var st = defaultDesignState();
    var inline = el.style;
    var cs = window.getComputedStyle(el);
    if (inline.zoom) st.zoom = Math.round(parseFloat(inline.zoom)) || 100;
    if (inline.width && inline.width.indexOf("%") !== -1) st.w = Math.round(parseFloat(inline.width)) || 100;
    if (inline.height) st.h = Math.round(parseFloat(inline.height)) || 0;
    if (inline.borderRadius) st.radius = Math.round(parseFloat(inline.borderRadius)) || 0;
    if (inline.padding) st.pad = Math.round(parseFloat(inline.padding)) || 0;
    if (inline.borderWidth) st.borderW = Math.round(parseFloat(inline.borderWidth)) || 0;
    if (inline.borderColor) st.borderColor = rgbToHex(inline.borderColor) || st.borderColor;
    var m = (inline.transform || "").match(/translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/);
    if (m) { st.x = Math.round(parseFloat(m[1])); st.y = Math.round(parseFloat(m[2])); }
    if (inline.order) st.order = parseInt(inline.order, 10) || 0;
    if (inline.fontSize) st.fontSize = Math.round(parseFloat(inline.fontSize));
    if (inline.fontWeight) st.weight = inline.fontWeight;
    if (inline.fontFamily) st.family = inline.fontFamily;
    if (inline.color) st.color = rgbToHex(inline.color) || "";
    if (inline.backgroundColor) st.bg = rgbToHex(inline.backgroundColor) || "";
    if (inline.textAlign) st.align = inline.textAlign;
    if (inline.lineHeight) {
      var lhRaw = inline.lineHeight;
      var fsNow = st._computedFont || Math.round(parseFloat(cs.fontSize)) || 16;
      if (lhRaw.indexOf("px") !== -1) {
        st.lh = Math.round((parseFloat(lhRaw) / fsNow) * 100) / 100;
      } else {
        st.lh = parseFloat(lhRaw) || 0;
      }
      st.lh = Math.round(st.lh * 100) / 100;
    }
    st._computedFont = Math.round(parseFloat(cs.fontSize)) || 16;
    st._computedColor = rgbToHex(cs.color) || "#000000";
    st._computedBg = rgbToHex(cs.backgroundColor) || "#ffffff";
    st._computedAlign = cs.textAlign || "right";
    return st;
  }

  function buildDesignCss(st) {
    var css = [];
    if (st.zoom && st.zoom !== 100) css.push("zoom:" + st.zoom + "%");
    if (st.w && st.w !== 100) css.push("width:" + st.w + "%");
    if (st.h) css.push("height:" + st.h + "px");
    if (st.radius) css.push("border-radius:" + st.radius + "px");
    if (st.pad) css.push("padding:" + st.pad + "px");
    if (st.borderW) css.push("border:" + st.borderW + "px solid " + (st.borderColor || "#ffb300"));
    if (st.x || st.y) css.push("transform:translate(" + st.x + "px," + st.y + "px)");
    if (st.order) css.push("order:" + st.order);
    if (st.fontSize) css.push("font-size:" + st.fontSize + "px");
    if (st.weight) css.push("font-weight:" + st.weight);
    if (st.family) css.push("font-family:" + st.family);
    if (st.color) css.push("color:" + st.color);
    if (st.bg) css.push("background-color:" + st.bg);
    if (st.align) css.push("text-align:" + st.align);
    if (st.lh) css.push("line-height:" + st.lh);
    return css.join(";");
  }

  function updateDesignLive() {
    if (!dsSelected || !dsState) return;
    if (!dsPathSel) dsPathSel = dsPath(dsSelected);
    var css = buildDesignCss(dsState);
    dsSelected.style.cssText = css;
    if (dsState.hidden) dsSelected.style.display = "none";
    pendingDesign[dsPathSel] = {
      css: css,
      hidden: !!dsState.hidden,
      deleted: !!dsState.deleted,
      label: dsLabel(dsSelected)
    };
    renderHiddenList();
  }

  function clearDesignSelection() {
    if (dsSelected) dsSelected.classList.remove("ds-selected");
    dsSelected = null;
    dsState = null;
    dsPathSel = "";
    var body = $("dpBody");
    if (body) body.hidden = true;
    var tgt = $("dpTarget");
    if (tgt) tgt.textContent = "کسی بھی باکس یا کارڈ پر کلک کریں — پھر نیچے سائز، جگہ، فونٹ بدلیں";
  }

  function fillDesignPanel() {
    var st = dsState;
    if (!st) return;
    function set(id, v) { var e = $(id); if (e) e.value = v; }
    function txt(id, v) { var e = $(id); if (e) e.textContent = v; }
    set("dpZoom", st.zoom); txt("dpZoomV", st.zoom + "%");
    set("dpW", st.w); txt("dpWV", st.w === 100 ? "خودکار" : st.w + "%");
    set("dpH", st.h); txt("dpHV", st.h ? st.h + "px" : "خودکار");
    set("dpRadius", st.radius); txt("dpRadiusV", st.radius + "px");
    set("dpPad", st.pad); txt("dpPadV", st.pad + "px");
    set("dpBorderW", st.borderW); txt("dpBorderWV", st.borderW + "px");
    set("dpBorderColor", st.borderColor || "#ffb300");
    set("dpX", st.x); txt("dpXV", st.x + "px");
    set("dpY", st.y); txt("dpYV", st.y + "px");
    set("dpFontSize", st.fontSize || st._computedFont);
    txt("dpFontSizeV", st.fontSize ? st.fontSize + "px" : "خودکار (" + st._computedFont + "px)");
    set("dpWeight", st.weight || "");
    var famSel = $("dpFont");
    if (famSel) {
      var val = "";
      if (st.family) {
        if (st.family.indexOf("OwnerCustomFont") !== -1) val = "custom";
        else {
          for (var i = 0; i < famSel.options.length; i++) {
            if (famSel.options[i].value === st.family) { val = st.family; break; }
          }
          if (!val) val = "";
        }
      }
      famSel.value = val;
    }
    set("dpColor", st.color || st._computedColor);
    set("dpBg", st.bg || st._computedBg);
    set("dpLineH", st.lh ? Math.round(st.lh * 100) : 0);
    txt("dpLineHV", st.lh ? st.lh : "خودکار");
    var hideBtn = $("dpHide");
    if (hideBtn) hideBtn.textContent = "🙈 چھپائیں";
    renderLinesList();
  }

  /* لائینیں: منتخب باکس کی ہر لائن الگ الگ منتخب کریں */
  function renderLinesList() {
    var wrap = $("dpLines");
    if (!wrap) return;
    if (!dsSelected) { wrap.innerHTML = ""; return; }
    var kids = Array.prototype.filter.call(dsSelected.children, function (c) {
      return c.nodeType === 1 && c.tagName !== "BR";
    });
    if (!kids.length) {
      wrap.innerHTML = '<p class="dp-no-line">اس باکس میں الگ الگ لائنیں موجود نہیں — ' +
        'نیچے "✏️ متن بدلیں" سے متن بدلیں، یا "🎯 یہی عنصر" سے براہِ راست لائن منتخب کریں۔</p>';
      return;
    }
    wrap.innerHTML = kids.map(function (c, i) {
      var t = (c.textContent || "").replace(/\s+/g, " ").trim();
      if (!t) t = c.tagName.toLowerCase();
      return '<button type="button" data-ds-line="' + i + '">' +
        (i + 1) + ". " + esc(t.substring(0, 34)) + '</button>';
    }).join("");
  }

  function selectDesignEl(el) {
    if (!el || el === document.body || el === document.documentElement) return;
    if (dsSelected && dsSelected !== el) dsSelected.classList.remove("ds-selected");
    dsSelected = el;
    dsPathSel = dsPath(el);
    dsState = parseDesignState(el);
    el.classList.add("ds-selected");
    var body = $("dpBody");
    if (body) body.hidden = false;
    var tgt = $("dpTarget");
    if (tgt) tgt.textContent = "منتخب: " + dsLabel(el);
    var panel = $("designPanel");
    if (panel) panel.hidden = false;
    fillDesignPanel();
    renderHiddenList();
  }

  function renderHiddenList() {
    var wrap = $("dpHiddenList");
    var block = $("dpHiddenBlock");
    if (!wrap || !block) return;
    var all = designStore();
    var keys = Object.keys(all).filter(function (k) { return all[k] && all[k].hidden; });
    block.hidden = keys.length === 0;
    wrap.innerHTML = keys.map(function (path) {
      var st = all[path];
      return '<div class="dp-hidden-item">' +
        '<span class="hi-label">' + (st.deleted ? "🗑 " : "🙈 ") + esc(st.label || path.substring(0, 40)) + '</span>' +
        '<button type="button" data-ds-restore="' + esc(path) + '">واپس لائیں</button>' +
        '</div>';
    }).join("");
  }

  function restoreDesignEl(path) {
    var st = pendingDesign[path] || getDesign()[path];
    if (!st) return;
    var next = { css: st.css || "", hidden: false, deleted: false, label: st.label };
    pendingDesign[path] = next;
    var el = dsQuery(path);
    if (el) {
      el.style.cssText = next.css || "";
      el.style.display = "";
      selectDesignEl(el);
    }
    renderHiddenList();
    toast("✅ واپس لایا گیا — ✅ محفوظ کریں پر تصدیق ہو جائے گا");
  }

  /* ========================= لائن/عنصر کا متن الگ سے بدلنا ========================= */
  var LS_TEXTS = "ues_texts_v1";
  var txSnapshot = {};

  function getTexts() {
    var t = lsGet(LS_TEXTS, null);
    return t && typeof t === "object" ? t : {};
  }

  function applyTexts() {
    var t = getTexts();
    Object.keys(t).forEach(function (path) {
      var el = dsQuery(path);
      if (el) el.innerHTML = t[path];
    });
  }

  function startLineEdit() {
    if (!dsSelected) {
      toast("پہلے کوئی باکس یا لائن منتخب کریں، پھر ✏️ متن بدلیں دبائیں!");
      return;
    }
    var el = dsSelected;
    var path = dsPathSel || dsPath(el);
    if (el.hasAttribute("data-tx")) { el.focus(); return; }
    txSnapshot[path] = el.innerHTML;
    el.setAttribute("data-tx", "1");
    el.setAttribute("data-tx-path", path);
    el.setAttribute("contenteditable", "true");
    el.setAttribute("spellcheck", "false");
    el.focus();
    toast("✏️ متن بدلیں — مکمل ہونے پر ✅ محفوظ کریں دبائیں");
  }

  function collectLineEdit() {
    var texts = getTexts();
    var changed = 0;
    document.querySelectorAll("[data-tx]").forEach(function (el) {
      var path = el.getAttribute("data-tx-path") || dsPath(el);
      if (txSnapshot.hasOwnProperty(path) && el.innerHTML === txSnapshot[path]) return;
      texts[path] = el.innerHTML;
      changed++;
    });
    if (changed) lsSet(LS_TEXTS, texts);
    return changed;
  }

  function clearLineEdit(restore) {
    document.querySelectorAll("[data-tx]").forEach(function (el) {
      var path = el.getAttribute("data-tx-path");
      if (restore && path && txSnapshot.hasOwnProperty(path)) el.innerHTML = txSnapshot[path];
      el.removeAttribute("data-tx");
      el.removeAttribute("data-tx-path");
      el.removeAttribute("contenteditable");
      el.removeAttribute("spellcheck");
    });
    txSnapshot = {};
  }

  /* ٹیکسٹ / ڈیزائن / ترتیب موڈ کی تبدیلی */
  function setEditMode(mode) {
    if (!editModeOn) return;
    designModeOn = mode === "design";
    arrangeModeOn = mode === "arrange";
    document.body.classList.toggle("design-mode", designModeOn);
    document.body.classList.toggle("arrange-mode", arrangeModeOn);
    var mt = $("modeText"), md = $("modeDesign"), ma = $("modeArrange");
    if (mt) mt.classList.toggle("active", mode === "text");
    if (md) md.classList.toggle("active", designModeOn);
    if (ma) ma.classList.toggle("active", arrangeModeOn);
    var ac = $("arrangeControls");
    if (ac) ac.hidden = !arrangeModeOn;
    var hint = $("edHint");
    if (hint) {
      hint.textContent = arrangeModeOn
        ? "🔀 ترتیب موڈ: کسی سیکشن یا کارڈ کو پکڑ کر کھینچیں — یا منتخب کر کے ⬆️⬇️ بٹن دبائیں"
        : designModeOn
        ? "🎨 ڈیزائن موڈ: کسی باکس/کارڈ پر کلک کر کے سائز، جگہ، فونٹ بدلیں — یا کھینچ کر جگہ ہٹائیں"
        : "✏️ ایڈٹ موڈ: کسی بھی ٹیکسٹ پر کلک کر کے بدلیں — جو بھی صفحے پر موجود ہے قابلِ ایڈٹ ہے";
    }
    if (designModeOn) {
      document.querySelectorAll("[data-ed]").forEach(function (el) {
        el.removeAttribute("contenteditable");
      });
      var panel = $("designPanel");
      if (panel) {
        panel.hidden = false;
        applyPanelPos(); /* محفوظ جگہ بحال کریں */
      }
      toast("🎨 ڈیزائن موڈ: کسی باکس/کارڈ پر کلک کریں");
    } else {
      document.querySelectorAll("[data-ed]").forEach(function (el) {
        el.setAttribute("contenteditable", arrangeModeOn ? "false" : "true");
        el.setAttribute("spellcheck", "false");
      });
      clearDesignSelection();
      var p2 = $("designPanel");
      if (p2) p2.hidden = true;
      if (arrangeModeOn) {
        clearArrangeSelection();
        toast("🔀 ترتیب موڈ: سیکشن یا کارڈ پکڑ کر کھینچیں");
      }
    }
  }

  /* ڈیزائن موڈ: کلک سے منتخب + کھینچ کر جگہ تبدیلی */
  function onDesignPointerDown(e) {
    if (!designModeOn || !editModeOn) return;
    if (e.target.closest && (e.target.closest("#designPanel") || e.target.closest("#editBar"))) return;
    if (e.target.closest && e.target.closest('[data-tx="1"]')) return; // متن ایڈٹ: کیرٹ لگنے دیں
    lastRawTarget = e.target;
    var el = (e.target.closest && e.target.closest(BLOCK_SELECTOR)) || e.target;
    if (!el || el === document.body || el === document.documentElement) return;
    selectDesignEl(el);

    var startX = e.clientX, startY = e.clientY;
    var baseX = dsState.x, baseY = dsState.y;
    var moved = false;
    function move(ev) {
      var dx = ev.clientX - startX;
      var dy = ev.clientY - startY;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      moved = true;
      dsState.x = Math.max(-500, Math.min(500, Math.round(baseX + dx)));
      dsState.y = Math.max(-500, Math.min(500, Math.round(baseY + dy)));
      var sx = $("dpX"), sy = $("dpY");
      if (sx) sx.value = dsState.x;
      if (sy) sy.value = dsState.y;
      var vx = $("dpXV"), vy = $("dpYV");
      if (vx) vx.textContent = dsState.x + "px";
      if (vy) vy.textContent = dsState.y + "px";
      updateDesignLive();
      if (ev.preventDefault) ev.preventDefault();
    }
    function up() {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      if (moved) toast("📍 جگہ بدلی — ✅ محفوظ کریں دبائیں");
    }
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
    if (e.preventDefault) e.preventDefault();
  }

  function managerWA() { return getSettings().mgrWa; }

  /* ========================= Default Products ========================= */
  function defaultProducts() {
    return [
      { id: "p1", name: "سیلنٹر فین 56 انچ", price: 5200, oldPrice: 5900, cat: "fans", icon: "🌀", featured: true, deal: true, image: "" },
      { id: "p2", name: "وال فین 44 انچ", price: 3400, oldPrice: 3900, cat: "fans", icon: "🌀", featured: true, deal: false, image: "" },
      { id: "p3", name: "ایل ایڈی بلب 12 وات", price: 180, oldPrice: 220, cat: "lights", icon: "💡", featured: true, deal: true, image: "" },
      { id: "p4", name: "ایل ایڈی پینل لائٹ", price: 950, oldPrice: 1150, cat: "lights", icon: "🔆", featured: true, deal: false, image: "" },
      { id: "p5", name: "ڈولی وائر (100 میٹر)", price: 4800, oldPrice: 0, cat: "wiring", icon: "🧵", featured: true, deal: false, image: "" },
      { id: "p6", name: "پی وی سی پائپ 25 مم", price: 145, oldPrice: 170, cat: "wiring", icon: "🔌", featured: false, deal: false, image: "" },
      { id: "p7", name: "ڈیفیوگیشن 16 لیٹر", price: 6800, oldPrice: 7500, cat: "appliances", icon: "🧺", featured: true, deal: true, image: "" },
      { id: "p8", name: "ہیٹر 2 کلو وات", price: 3900, oldPrice: 4500, cat: "appliances", icon: "🔥", featured: true, deal: false, image: "" },
      { id: "p9", name: "مونو بورڈ سوئچ (6 باکس)", price: 750, oldPrice: 900, cat: "switches", icon: "🔘", featured: true, deal: false, image: "" },
      { id: "p10", name: "پاور پلگ 3 پن", price: 120, oldPrice: 150, cat: "switches", icon: "⚡", featured: false, deal: true, image: "" },
      { id: "p11", name: "ایگزاسٹ فین 12 انچ", price: 2650, oldPrice: 3000, cat: "cooling", icon: "🌬️", featured: true, deal: false, image: "" },
      { id: "p12", name: "ایئر کولر 60 لیٹر", price: 18500, oldPrice: 21000, cat: "cooling", icon: "❄️", featured: true, deal: true, image: "" }
    ];
  }

  /* ========================= Storage helpers ========================= */
  function lsGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function lsSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* storage full or blocked */ }
  }
  function ssGet(key, fallback) {
    try {
      var raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function ssSet(key, value) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* ignore */ }
  }
  function ssRemove(key) {
    try { sessionStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  function getProducts() {
    var stored = lsGet(LS_PRODUCTS, null);
    if (!stored || !stored.length) {
      stored = defaultProducts();
      lsSet(LS_PRODUCTS, stored);
    }
    return stored;
  }
  function saveProducts(list) { lsSet(LS_PRODUCTS, list); }
  function getRequests() { return lsGet(LS_REQUESTS, []); }
  function saveRequests(list) { lsSet(LS_REQUESTS, list); }

  /* ========================= DOM helpers ========================= */
  function $(id) { return document.getElementById(id); }
  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }

  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove("show");
      t.hidden = true;
    }, 2600);
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatPrice(n) {
    return "Rs. " + Number(n).toLocaleString("en-PK");
  }

  /* ========================= Traffic tracking ========================= */
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" +
      String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");
  }

  function trackVisit() {
    var traffic = lsGet(LS_TRAFFIC, {});
    var key = todayKey();
    traffic[key] = (traffic[key] || 0) + 1;
    lsSet(LS_TRAFFIC, traffic);
  }

  function lastNDays(n) {
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      out.push(d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0") + "-" +
        String(d.getDate()).padStart(2, "0"));
    }
    return out;
  }

  /* ========================= Cart ========================= */
  var cart = lsGet(LS_CART, []);

  function saveCart() { lsSet(LS_CART, cart); }

  function cartCount() {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function cartTotal() {
    return cart.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
  }

  function updateCartBadge() {
    var el = $("cartCount");
    if (el) el.textContent = cartCount();
  }

  function addToCart(id) {
    var products = getProducts();
    var product = products.find(function (p) { return p.id === id; });
    if (!product) return;
    var existing = cart.find(function (c) { return c.id === id; });
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: product.id, name: product.name, price: product.price, icon: product.icon || "⚡", qty: 1 });
    }
    saveCart();
    updateCartBadge();
    renderCart();
    toast("کارٹ میں شامل ہو گیا: " + product.name);
  }

  function changeQty(id, delta) {
    var item = cart.find(function (c) { return c.id === id; });
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(function (c) { return c.id !== id; });
    }
    saveCart();
    updateCartBadge();
    renderCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(function (c) { return c.id !== id; });
    saveCart();
    updateCartBadge();
    renderCart();
  }

  function renderCart() {
    var wrap = $("cartItems");
    if (!wrap) return;
    if (!cart.length) {
      wrap.innerHTML = '<div class="cart-empty"><p>🛒 آپ کا کارٹ خالی ہے۔</p><p>اپنا پسندیدہ سامان شامل کریں!</p></div>';
    } else {
      wrap.innerHTML = cart.map(function (item) {
        return '' +
          '<div class="cart-item">' +
            '<div class="cart-item-icon">' + esc(item.icon) + '</div>' +
            '<div class="cart-item-info">' +
              '<div class="cart-item-name">' + esc(item.name) + '</div>' +
              '<div class="cart-item-price">' + formatPrice(item.price) + '</div>' +
            '</div>' +
            '<div class="qty-controls">' +
              '<button type="button" data-qty="plus" data-id="' + esc(item.id) + '">+</button>' +
              '<span>' + item.qty + '</span>' +
              '<button type="button" data-qty="minus" data-id="' + esc(item.id) + '">−</button>' +
            '</div>' +
            '<button type="button" class="cart-remove" data-remove="' + esc(item.id) + '" title="ہٹائیں">🗑</button>' +
          '</div>';
      }).join("");
    }
    var totalEl = $("cartTotal");
    if (totalEl) totalEl.textContent = formatPrice(cartTotal());
  }

  function openCart() {
    $("cartDrawer").classList.add("open");
    $("cartDrawer").setAttribute("aria-hidden", "false");
    $("overlay").hidden = false;
    document.body.style.overflow = "hidden";
    renderCart();
  }

  function closeCart() {
    $("cartDrawer").classList.remove("open");
    $("cartDrawer").setAttribute("aria-hidden", "true");
    if (!anyModalOpen()) {
      $("overlay").hidden = true;
      document.body.style.overflow = "";
    }
  }

  function checkoutWhatsApp() {
    if (!cart.length) {
      toast("پہلے کارٹ میں کچھ شامل کریں!");
      return;
    }
    var lines = [];
    lines.push("السلام علیکم! میں یونیورسل الیکٹرک سٹور سے آرڈر کرنا چاہتا/چاہتی ہوں:");
    lines.push("");
    cart.forEach(function (item, i) {
      lines.push((i + 1) + ". " + item.name + " × " + item.qty + " = " + formatPrice(item.price * item.qty));
    });
    lines.push("");
    lines.push("کل رقم: " + formatPrice(cartTotal()));
    lines.push("شکریہ!");
    var url = "https://wa.me/" + managerWA() + "?text=" + encodeURIComponent(lines.join("\n"));
    window.open(url, "_blank", "noopener");
  }

  /* ========================= Products rendering ========================= */
  var activeCat = "all";
  var searchTerm = "";

  function discountPercent(oldPrice, price) {
    oldPrice = Number(oldPrice);
    price = Number(price);
    if (oldPrice > 0 && price > 0 && price < oldPrice) {
      return Math.round(((oldPrice - price) / oldPrice) * 100);
    }
    return 0;
  }

  function canEditProducts() {
    var s = getSession();
    return !!s && (s.role === "owner" || s.role === "ceo" || s.role === "manager");
  }

  function productCardHTML(p, isDeal) {
    var media = p.image
      ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">'
      : '<span>' + esc(p.icon || "⚡") + '</span>';
    var pct = discountPercent(p.oldPrice, p.price);
    var tag = pct > 0 ? '<span class="product-tag">٪' + pct + ' رعایت</span>' : "";
    var oldPrice = pct > 0 ? '<span class="product-old">' + formatPrice(p.oldPrice) + '</span>' : "";
    var editBtn = canEditProducts()
      ? '<button type="button" class="btn-edit" data-edit="' + esc(p.id) + '" title="ایڈٹ">✏️</button>'
      : "";
    return '' +
      '<article class="product-card" data-pid="' + esc(p.id) + '" data-ordkey="' + esc(p.id) + '">' +
        '<div class="product-media">' + media + tag + '</div>' +
        '<div class="product-body">' +
          '<h3 class="product-name">' + esc(p.name) + '</h3>' +
          '<div class="product-meta">کیٹیگری: ' + esc(CAT_NAMES[p.cat] || "دیگر") +
            ' • ہول سیل و پرچون</div>' +
          '<div class="product-price-row">' +
            '<span class="product-price">' + formatPrice(p.price) + '</span>' + oldPrice +
          '</div>' +
          '<div class="product-actions">' +
            '<button type="button" class="btn-cart" data-add="' + esc(p.id) + '">کارٹ میں ڈالیں</button>' +
            editBtn +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function filteredProducts() {
    return getProducts().filter(function (p) {
      var catOk = activeCat === "all" || p.cat === activeCat;
      var term = searchTerm.trim().toLowerCase();
      var searchOk = !term ||
        p.name.toLowerCase().indexOf(term) !== -1 ||
        (CAT_NAMES[p.cat] || "").toLowerCase().indexOf(term) !== -1;
      return catOk && searchOk;
    });
  }

  function renderProducts() {
    var grid = $("productGrid");
    var empty = $("emptyMsg");
    if (!grid) return;
    var list = filteredProducts().filter(function (p) { return p.featured !== false; });
    var all = filteredProducts();
    var show = list.length ? list : all;
    grid.innerHTML = show.map(function (p) { return productCardHTML(p, false); }).join("");
    if (empty) empty.hidden = show.length > 0;
  }

  function renderDeals() {
    var grid = $("dealGrid");
    if (!grid) return;
    var deals = getProducts().filter(function (p) {
      return p.deal || (p.oldPrice && p.oldPrice > p.price);
    });
    grid.innerHTML = deals.map(function (p) { return productCardHTML(p, true); }).join("");
  }

  function renderAllProducts() {
    renderProducts();
    renderDeals();
    renderOccasions();
    renderDealers();
    applyDesign(); // پروڈکٹ کارڈس کی ڈیزائن بھی بحال رہے
  }

  /* ========================= خاص مواقع کی تصاویر ========================= */
  var LS_OCCASIONS = "ues_occasions_v1";

  function getOccasions() {
    var list = lsGet(LS_OCCASIONS, null);
    return Array.isArray(list) ? list : [];
  }
  function saveOccasions(list) { lsSet(LS_OCCASIONS, list); }

  function renderOccasions() {
    var grid = $("occGrid");
    if (!grid) return;
    var list = getOccasions();
    var empty = $("occEmpty");
    if (empty) empty.hidden = list.length > 0;
    grid.innerHTML = list.map(function (o) {
      var media = o.image
        ? '<img src="' + esc(o.image) + '" alt="' + esc(o.title) + '" loading="lazy">'
        : '<span class="occ-icon">🎉</span>';
      return '<article class="occ-card" data-oid="' + esc(o.id) + '" data-ordkey="' + esc(o.id) + '" data-occ-open="' + esc(o.id) + '" role="button" tabindex="0">' +
        '<div class="occ-media">' + media +
          '<span class="occ-lb-open-hint">🔍 بڑی دیکھیں</span>' +
        '</div>' +
        '<div class="occ-title">' + esc(o.title) + '</div>' +
        '</article>';
    }).join("");
    applyDesign(); // مواقع کی کارڈس کی ڈیزائن بھی بحال
  }

  function occasionsAdd() {
    var session = getSession();
    if (!session || session.role !== "owner") return;
    var title = $("occTitle").value.trim();
    var url = $("occURL").value.trim();
    var file = $("occFile").files[0];
    if (!title) { toast("موقع / عنوان لکھنا لازمی ہے!"); return; }
    if (!url && !file) { toast("تصویر اپ لوڈ کریں یا لنک دیں!"); return; }

    function add(image) {
      var list = getOccasions();
      list.unshift({ id: "o" + Date.now(), title: title, image: image || url, at: Date.now() });
      saveOccasions(list);
      $("occTitle").value = "";
      $("occURL").value = "";
      $("occFile").value = "";
      renderOccasions();
      renderOccasionsList();
      toast("📸 تصویر شامل ہو گئی — عنوان: " + title);
    }

    if (file) {
      resizeImage(file, function (dataUrl) {
        if (dataUrl === null) return;
        add(dataUrl);
      });
    } else {
      add("");
    }
  }

  function renderOccasionsList() {
    var wrap = $("occList");
    if (!wrap) return;
    var list = getOccasions();
    if (!list.length) {
      wrap.innerHTML = '<p class="form-note">ابھی کوئی تصویر نہیں — اوپر سے شامل کریں۔</p>';
      return;
    }
    wrap.innerHTML = list.map(function (o) {
      return '<div class="sp-item">' +
        '<span class="sp-name">' + esc(o.title) + '</span>' +
        '<button type="button" class="sp-edit" data-occedit="' + esc(o.id) + '">✏️ عنوان</button>' +
        '<button type="button" class="sp-del" data-occdel="' + esc(o.id) + '">🗑 حذف</button>' +
        '</div>';
    }).join("");
  }

  function occasionsRename(id) {
    var list = getOccasions();
    var item = list.find(function (o) { return o.id === id; });
    if (!item) return;
    var next = window.prompt("نئیا عنوان لکھیں:", item.title);
    if (next === null) return;
    next = next.trim();
    if (!next) { toast("عنوان خالی نہیں ہو سکتا!"); return; }
    item.title = next;
    saveOccasions(list);
    renderOccasions();
    renderOccasionsList();
    toast("✏️ عنوان بدل دیا گیا۔");
  }

  function occasionsDelete(id) {
    if (!window.confirm("یہ تصویر واقعی حذف کرنا چاہتے ہیں؟")) return;
    var list = getOccasions().filter(function (o) { return o.id !== id; });
    saveOccasions(list);
    renderOccasions();
    renderOccasionsList();
    toast("🗑 تصویر حذف ہو گئی۔");
  }

  function openOccasion(id) {
    var item = getOccasions().find(function (o) { return o.id === id; });
    if (!item) return;
    openLightbox(item.image, item.title);
  }

  function closeOccasion() {
    var lb = $("occLightbox");
    if (!lb || lb.hidden) return;
    resetLbZoom();
    lb.classList.add("closing"); /* اینیمیشن کے ساتھ بند ہونا */
    window.setTimeout(function () {
      lb.classList.remove("closing");
      lb.hidden = true;
      if (!anyModalOpen()) document.body.style.overflow = "";
    }, 190);
  }

  /* ========================= ڈیلر شپ (Dealership) ========================= */
  var LS_DEALERS = "ues_dealers_v1";

  function dealerPlaceholder(icon, c1, c2, label) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="600" height="450" fill="url(#g)"/>' +
      '<circle cx="300" cy="190" r="120" fill="rgba(255,255,255,0.14)"/>' +
      '<text x="300" y="245" font-size="120" text-anchor="middle">' + icon + '</text>' +
      '<text x="300" y="390" font-size="32" fill="#ffffff" text-anchor="middle" ' +
      'font-family="Arial, sans-serif" font-weight="bold">' + label + '</text></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function defaultDealers() {
    return [
      { id: "d1", title: "ہول سیل پارٹنز", detail: "تھوک خریداروں اور بڑی دکانوں کے لیے خاص ریٹ، باقاعدہ سپلائی اور مستقل رعایت۔", image: dealerPlaceholder("🤝", "#0d1b3e", "#1e5bd6", "Wholesale Partners") },
      { id: "d2", title: "ریٹیل پارٹنرز", detail: "چھوٹی دکانوں اور ریٹیلرز کے لیے آسان ادائیگی کے اختیارات اور مناسب منافع۔", image: dealerPlaceholder("🏪", "#1e5bd6", "#0d1b3e", "Retail Partners") },
      { id: "d3", title: "الیکٹریشنز اور کاریگر", detail: "پروفیشنل الیکٹریشنوں کے لیے براہِ راست سپلائی — کمیشن کا کوئی نظام نہیں۔", image: dealerPlaceholder("⚡", "#0d1b3e", "#ffb300", "Electricians") },
      { id: "d4", title: "کارپوریٹ کلائنٹس", detail: "اسکول، ہاسپٹل، آفسز اور پروجیکٹس کے لیے بڑے آرڈرز پر مخصوص ریٹ۔", image: dealerPlaceholder("🏢", "#16265c", "#1e5bd6", "Corporate Clients") },
      { id: "d5", title: "آن لائن اسٹور پارٹنرز", detail: "آن لائن فروخت کرنے والوں کے لیے بھرپور اسٹاک اور تیز ڈلیوری کی سہولت۔", image: dealerPlaceholder("🛒", "#0d1b3e", "#12a150", "Online Sellers") },
      { id: "d6", title: "ایجنسی اور ڈسٹری بیوٹرز", detail: "علاقائی ایجنسیوں کے لیے منفرد زونل ریٹ اور مخصوص ترقیاتی معاونت۔", image: dealerPlaceholder("🚚", "#1e5bd6", "#ffb300", "Distributors") }
    ];
  }

  function getDealers() {
    var list = lsGet(LS_DEALERS, null);
    if (!Array.isArray(list) || !list.length) {
      list = defaultDealers();
      lsSet(LS_DEALERS, list);
    }
    return list;
  }
  function saveDealers(list) { lsSet(LS_DEALERS, list); }

  function renderDealers() {
    var grid = $("dlrGrid");
    if (!grid) return;
    var list = getDealers();
    var empty = $("dlrEmpty");
    if (empty) empty.hidden = list.length > 0;
    grid.innerHTML = list.map(function (d) {
      var media = d.image
        ? '<img src="' + esc(d.image) + '" alt="' + esc(d.title) + '" loading="lazy">'
        : '<span class="dlr-icon">🤝</span>';
      return '<article class="dlr-card" data-did="' + esc(d.id) + '" data-ordkey="' + esc(d.id) + '">' +
        '<div class="dlr-media">' + media +
          '<span class="dlr-zoom-hint">🔍 بڑی دیکھیں</span>' +
        '</div>' +
        '<div class="dlr-title" data-ed="dlrt_' + esc(d.id) + '">' + esc(d.title) + '</div>' +
        '<div class="dlr-detail" data-ed="dlrd_' + esc(d.id) + '">' + esc(d.detail) + '</div>' +
        '</article>';
    }).join("");
    if (!editModeOn) applyPageEdits(); /* صفحے پر ایڈٹ شدہ ٹیکسٹ بھی نئے کارڈز پر لگیں */
    applyTexts();
    applyDesign(); /* ڈیزائن تبدیلیاں برقرار رہیں */
  }

  function renderDealersList() {
    var wrap = $("dlrList");
    if (!wrap) return;
    var list = getDealers();
    wrap.innerHTML = list.map(function (d) {
      return '<div class="sp-item">' +
        '<span class="sp-name">' + esc(d.title) + '</span>' +
        '<button type="button" class="sp-edit" data-dlredit="' + esc(d.id) + '">✏️ ایڈٹ</button>' +
        '<button type="button" class="sp-del" data-dlrdel="' + esc(d.id) + '">🗑 حذف</button>' +
        '</div>';
    }).join("");
  }

  var dlrEditId = null;

  function resetDealerForm() {
    dlrEditId = null;
    if ($("dlrTitle")) $("dlrTitle").value = "";
    if ($("dlrDetail")) $("dlrDetail").value = "";
    if ($("dlrURL")) $("dlrURL").value = "";
    if ($("dlrFile")) $("dlrFile").value = "";
    if ($("dlrAdd")) $("dlrAdd").textContent = "🤝 کارڈ شامل کریں";
    if ($("dlrCancel")) $("dlrCancel").hidden = true;
  }

  function dealersSave() {
    var title = $("dlrTitle").value.trim();
    var detail = $("dlrDetail").value.trim();
    var url = $("dlrURL").value.trim();
    var file = $("dlrFile").files[0];
    if (!title) { toast("کارڈ کا عنوان لازمی ہے!"); return; }
    if (!detail) { toast("کارڈ کی تفصیل لازمی ہے!"); return; }

    function commit(image) {
      var list = getDealers();
      if (dlrEditId) {
        var item = list.find(function (x) { return x.id === dlrEditId; });
        if (item) {
          item.title = title;
          item.detail = detail;
          if (image) item.image = image;
        }
        toast("✏️ ڈیلر کارڈ اپ ڈیٹ ہو گیا۔");
      } else {
        list.push({ id: "d" + Date.now(), title: title, detail: detail, image: image || url || "" });
        toast("🤝 نیا ڈیلر کارڈ شامل ہو گیا۔");
      }
      saveDealers(list);
      resetDealerForm();
      renderDealers();
      renderDealersList();
      applyPageEdits(); /* نئے data-ed عنصر پر پرانی تبدیلیاں نہ لگیں */
    }

    if (file) {
      resizeImage(file, function (d) { if (d === null) return; commit(d); });
    } else {
      /* ایڈٹ میں بغیر نئی تصویر → "" یعنی موجودہ تصویر برقرار */
      commit(dlrEditId ? "" : (url || ""));
    }
  }

  function dealersEdit(id) {
    var item = getDealers().find(function (x) { return x.id === id; });
    if (!item) return;
    dlrEditId = id;
    $("dlrTitle").value = item.title;
    $("dlrDetail").value = item.detail;
    $("dlrURL").value = (item.image && item.image.indexOf("http") === 0) ? item.image : "";
    $("dlrFile").value = "";
    $("dlrAdd").textContent = "✅ تبدیلیاں محفوظ کریں";
    $("dlrCancel").hidden = false;
    $("dlrTitle").focus();
  }

  function dealersDelete(id) {
    if (!window.confirm("یہ ڈیلر کارڈ واقعی حذف کرنا چاہتے ہیں؟")) return;
    saveDealers(getDealers().filter(function (x) { return x.id !== id; }));
    if (dlrEditId === id) resetDealerForm();
    renderDealers();
    renderDealersList();
    toast("🗑 ڈیلر کارڈ حذف ہو گیا۔");
  }

  /* ========================= کیٹیگریز (کارڈز کم/زیادہ) ========================= */
  var LS_CATS = "ues_categories_v1";

  function defaultCategories() {
    return [
      { id: "fans", name: "پنکھے", icon: "🌀" },
      { id: "lights", name: "لائٹس", icon: "💡" },
      { id: "wiring", name: "وائرنگ", icon: "🔌" },
      { id: "appliances", name: "ہوم اپلائنسز", icon: "🏠" },
      { id: "switches", name: "سوئچز اور پلگ", icon: "🔘" },
      { id: "cooling", name: "کولنگ", icon: "❄️" }
    ];
  }

  function getCategories() {
    var list = lsGet(LS_CATS, null);
    if (!Array.isArray(list) || !list.length) {
      list = defaultCategories();
      lsSet(LS_CATS, list);
    }
    return list;
  }
  function saveCategories(list) { lsSet(LS_CATS, list); }

  function renderCategories() {
    var list = getCategories();
    /* ناموں کا نقشہ تازہ کریں */
    Object.keys(CAT_NAMES).forEach(function (k) { delete CAT_NAMES[k]; });
    list.forEach(function (c) { CAT_NAMES[c.id] = c.name; });

    var grid = $("categoryGrid");
    if (grid) {
      grid.innerHTML = list.map(function (c, i) {
        return '<button class="category-card" data-cat="' + esc(c.id) + '" data-ordkey="' + esc(c.id) + '" type="button">' +
          '<span class="cat-icon" data-ed="catI' + (i + 1) + '">' + esc(c.icon) + '</span>' +
          '<span class="cat-name" data-ed="cat' + (i + 1) + '">' + esc(c.name) + '</span>' +
          '</button>';
      }).join("");
    }

    var bar = $("filterBar");
    if (bar) {
      bar.innerHTML = '<button class="chip active" data-cat="all" type="button" data-ed="chipAll">سب</button>' +
        list.map(function (c, i) {
          return '<button class="chip" data-cat="' + esc(c.id) + '" type="button" data-ed="cat' + (i + 1) + '">' +
            esc(c.name) + '</button>';
        }).join("");
    }

    var sel = $("spCat");
    if (sel) {
      var cur = sel.value;
      sel.innerHTML = list.map(function (c) {
        return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
      }).join("");
      if (list.some(function (c) { return c.id === cur; })) sel.value = cur;
    }

    syncChips();
    if (!editModeOn) applyPageEdits();
    applyTexts();
    applyDesign();
  }

  function renderCatsList() {
    var wrap = $("catList");
    if (!wrap) return;
    wrap.innerHTML = getCategories().map(function (c) {
      return '<div class="sp-item">' +
        '<span class="sp-name">' + esc(c.icon) + ' ' + esc(c.name) + '</span>' +
        '<button type="button" class="sp-edit" data-catedit="' + esc(c.id) + '">✏️ ایڈٹ</button>' +
        '<button type="button" class="sp-del" data-catdel="' + esc(c.id) + '">🗑 حذف</button>' +
        '</div>';
    }).join("");
  }

  function categoriesAdd() {
    var name = $("catName").value.trim();
    var icon = $("catIcon").value.trim() || "⚡";
    if (!name) { toast("کیٹیگری کا نام لازمی ہے!"); return; }
    var list = getCategories();
    list.push({ id: "c" + Date.now(), name: name, icon: icon });
    saveCategories(list);
    $("catName").value = "";
    $("catIcon").value = "";
    renderCategories();
    renderCatsList();
    applySettings(); /* ٹیکسٹ/ڈیزائن دوبارہ لگیں */
    toast("🗂 نئی کیٹیگری شامل ہو گئی — نیا کارڈ نظر آئے گا۔");
  }

  function categoriesEdit(id) {
    var list = getCategories();
    var c = list.find(function (x) { return x.id === id; });
    if (!c) return;
    var name = window.prompt("کیٹیگری کا نیا نام:", c.name);
    if (name === null) return;
    name = name.trim();
    if (!name) { toast("نام خالی نہیں ہو سکتا!"); return; }
    var icon = window.prompt("نیا آئیکن (ایموجی):", c.icon);
    if (icon !== null && icon.trim()) c.icon = icon.trim();
    c.name = name;
    saveCategories(list);
    renderCategories();
    renderCatsList();
    applySettings();
    toast("✏️ کیٹیگری اپ ڈیٹ ہو گئی۔");
  }

  function categoriesDelete(id) {
    var list = getCategories();
    if (list.length <= 1) { toast("کم از کم ایک کیٹیگری رہنی چاہیے!"); return; }
    var c = list.find(function (x) { return x.id === id; });
    if (!window.confirm('کیٹیگری "' + (c ? c.name : "") + '" حذف کریں؟ اس کے پروڈکٹس "دیگر" میں دکھائے جائیں گے۔')) return;
    saveCategories(list.filter(function (x) { return x.id !== id; }));
    if (activeCat === id) activeCat = "all";
    renderCategories();
    renderCatsList();
    renderAllProducts();
    applySettings();
    toast("🗑 کیٹیگری حذف ہو گئی۔");
  }

  /* ========================= عام لائٹ باکس (ہر تصویر — زوم + ڈاؤن لوڈ) ========================= */
  var lbState = { scale: 1, x: 0, y: 0, src: "", title: "", dragging: false, sx: 0, sy: 0, bx: 0, by: 0 };

  function applyLbTransform() {
    var img = $("occLbImg");
    if (img) {
      img.style.transform = "translate(" + lbState.x + "px," + lbState.y + "px) scale(" + lbState.scale + ")";
    }
  }

  function safeFileName(name) {
    var clean = String(name || "universal-electric-store-image")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    return (clean || "universal-electric-store-image") + ".jpg";
  }

  function openLightbox(src, title) {
    var img = $("occLbImg");
    var t = $("occLbTitle");
    if (!img) return;
    lbState.src = src || "";
    lbState.title = title || "";
    lbState.scale = 1;
    lbState.x = 0;
    lbState.y = 0;
    if (src) {
      img.src = src;
      img.hidden = false;
    } else {
      img.removeAttribute("src");
      img.hidden = true;
    }
    img.alt = title || "تصویر";
    applyLbTransform();
    if (t) t.textContent = title || "";
    var dl = $("lbDownload");
    if (dl) {
      dl.href = src || "#";
      dl.setAttribute("download", safeFileName(title));
      dl.hidden = !src;
    }
    var lb = $("occLightbox");
    if (!lb) return;
    lb.classList.remove("closing");
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function lbZoom(delta, clientX, clientY) {
    var img = $("occLbImg");
    if (!img || img.hidden) return;
    var old = lbState.scale;
    var next = Math.max(0.5, Math.min(4, Math.round((old + delta) * 100) / 100));
    if (next === old) return;
    /* ماؤس کے مقام کی طرف زوم */
    if (typeof clientX === "number") {
      var r = img.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      lbState.x -= (clientX - cx) * (next / old - 1);
      lbState.y -= (clientY - cy) * (next / old - 1);
    }
    lbState.scale = next;
    applyLbTransform();
  }

  function resetLbZoom() {
    lbState.scale = 1;
    lbState.x = 0;
    lbState.y = 0;
    applyLbTransform();
  }

  function downloadLightboxImage() {
    var src = lbState.src;
    if (!src) { toast("کوئی تصویر موجود نہیں!"); return; }
    var name = safeFileName(lbState.title);
    if (src.indexOf("data:") === 0 || src.indexOf("blob:") === 0) {
      var a = document.createElement("a");
      a.href = src;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast("⬇ تصویر ڈاؤن لوڈ ہو گئی۔");
      return;
    }
    /* بیرونی تصویر: پہلے blob کے ذریعے ڈاؤن لوڈ، ناکام ہو تو نئی ٹیب */
    fetch(src, { mode: "cors" })
      .then(function (res) {
        if (!res.ok) throw new Error("bad response");
        return res.blob();
      })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast("⬇ تصویر ڈاؤن لوڈ ہو گئی۔");
      })
      .catch(function () {
        window.open(src, "_blank", "noopener");
        toast("تصویر نئی ٹیب میں کھل گئی — وہاں سے محفوظ کریں۔");
      });
  }

  function wireLightbox() {
    var stage = $("lbStage");
    var img = $("occLbImg");
    if (!stage || !img) return;
    on($("lbZoomIn"), "click", function (e) { e.stopPropagation(); lbZoom(0.3); });
    on($("lbZoomOut"), "click", function (e) { e.stopPropagation(); lbZoom(-0.3); });
    on($("lbDownload"), "click", function (e) { e.stopPropagation(); downloadLightboxImage(); });

    on(img, "click", function (e) {
      e.stopPropagation();
      if (lbState.scale > 1.2) resetLbZoom();
      else lbZoom(0.6, e.clientX, e.clientY);
    });
    on(img, "dblclick", function (e) { e.stopPropagation(); resetLbZoom(); });

    stage.addEventListener("wheel", function (e) {
      if (lbState.dragging) return;
      e.preventDefault();
      lbZoom(e.deltaY < 0 ? 0.2 : -0.2, e.clientX, e.clientY);
    }, { passive: false });

    on(stage, "pointerdown", function (e) {
      if (e.target !== img) return;
      lbState.dragging = true;
      lbState.sx = e.clientX;
      lbState.sy = e.clientY;
      lbState.bx = lbState.x;
      lbState.by = lbState.y;
      if (stage.setPointerCapture) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
    });
    on(stage, "pointermove", function (e) {
      if (!lbState.dragging) return;
      lbState.x = lbState.bx + (e.clientX - lbState.sx);
      lbState.y = lbState.by + (e.clientY - lbState.sy);
      applyLbTransform();
    });
    function endDrag() { lbState.dragging = false; }
    on(stage, "pointerup", endDrag);
    on(stage, "pointercancel", endDrag);
  }

  /* ========================= Modals ========================= */
  function anyModalOpen() {
    return ["loginModal", "staffModal", "ownerModal", "settingsModal", "imgEditorModal"].some(function (id) {
      var m = $(id);
      return m && !m.hidden;
    });
  }

  function openModal(id) {
    var m = $(id);
    if (!m) return;
    m.hidden = false;
    $("overlay").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    var m = $(id);
    if (!m) return;
    m.hidden = true;
    if (!anyModalOpen() && !$("cartDrawer").classList.contains("open")) {
      $("overlay").hidden = true;
      document.body.style.overflow = "";
    }
  }

  /* ========================= Auth / Roles ========================= */
  function getSession() { return ssGet(SS_SESSION, null); }

  function updateAuthUI() {
    var session = getSession();
    var btn = $("loginBtn");
    if (btn) {
      if (session) {
        btn.textContent = "پینل: " + (session.role === "owner" ? "اونر" : session.role === "ceo" ? "چیف" : "مینیجر");
      } else {
        btn.textContent = "لاگ ان";
      }
    }
    var setBtn = $("settingsBtn");
    if (setBtn) setBtn.hidden = !(session && session.role === "owner");
    renderAllProducts(); // ایڈٹ بٹن صرف انتظامیہ کو نظر آئیں
  }

  function login(user, pass) {
    var s = getSettings();
    var found = ACCOUNTS.find(function (a) {
      return a.user.toLowerCase() === user.trim().toLowerCase();
    });
    if (!found) return null;
    var allowedPass = s.passwords && s.passwords[found.role] ? s.passwords[found.role] : found.pass;
    if (pass !== allowedPass) return null;
    var session = { user: found.user, role: found.role, name: found.name, at: Date.now() };
    ssSet(SS_SESSION, session);
    updateAuthUI();
    return session;
  }

  function logout() {
    if (typeof stopEditMode === "function") stopEditMode(true);
    ssRemove(SS_SESSION);
    updateAuthUI();
    closeModal("staffModal");
    closeModal("ownerModal");
    closeModal("settingsModal");
    closeModal("loginModal");
    toast("لاگ آؤٹ ہو گیا — تمام انتظامی کنٹرولز بند ہو گئے۔");
  }

  function openPanelFor(session) {
    /* ایک ہی وقت میں ایک ہی پینل کھلے — پرانا بند کریں */
    closeModal("ownerModal");
    closeModal("staffModal");
    if (session.role === "owner") {
      openOwnerDashboard();
    } else {
      openStaffPanel(session);
    }
  }

  /* ========================= تصویر: فائل کو چھوٹا کر کے data URL ========================= */
  function resizeImage(file, callback) {
    if (!file) { callback(""); return; }
    if (file.size > 5 * 1024 * 1024) {
      toast("تصویر 5MB سے چھوٹی ہونی چاہیے!");
      callback(null);
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () { callback(null); };
    reader.onload = function (ev) {
      var img = new Image();
      img.onerror = function () { callback(null); };
      img.onload = function () {
        var maxDim = 700;
        var scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        var w = Math.round(img.width * scale);
        var h = Math.round(img.height * scale);
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        try {
          callback(canvas.toDataURL("image/jpeg", 0.75));
        } catch (e) {
          callback(ev.target.result);
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* ========================= پروڈکٹ ایڈٹ ماڈل ========================= */
  var editProductId = null;
  var editPendingImage = null; // نئی تصویر (data URL یا URL)

  function fillEditPreview(src) {
    var wrap = $("editPreview");
    if (!wrap) return;
    if (src) {
      wrap.innerHTML = '<img src="' + esc(src) + '" alt="پیش نظر"><span>منتخب تصویر</span>';
    } else {
      var p = getProducts().find(function (x) { return x.id === editProductId; });
      if (p && p.image) {
        wrap.innerHTML = '<img src="' + esc(p.image) + '" alt="موجودہ تصویر"><span>موجودہ تصویر (تبدیل نہیں ہوگی)</span>';
      } else {
        wrap.innerHTML = '<span>کوئی تصویر نہیں — فائل اپلوڈ کریں یا لنک دیں۔</span>';
      }
    }
  }

  function updateEditDiscount() {
    var oldP = Number($("editOldPrice").value);
    var newP = Number($("editPrice").value);
    var pct = discountPercent(oldP, newP);
    $("editDiscount").textContent = pct + "%";
    var msg = $("editSaveMsg");
    if (pct > 0 && oldP > newP) {
      msg.textContent = "— آپ " + formatPrice(oldP - newP) + " کی رعایت دے رہے ہیں (٪" + pct + ")";
    } else if (oldP > 0 && newP > oldP) {
      msg.textContent = "— نئی قیمت پرانی قیمت سے زیادہ ہے، رعایت نہیں لگے گی";
    } else {
      msg.textContent = "— پرانی اور نئی قیمت درست لکھیں تاکہ رعایت حساب ہو";
    }
  }

  function openEditModal(id) {
    var session = getSession();
    if (!session) {
      toast("پہلے انتظامیہ کے طور پر لاگ ان کریں!");
      openModal("loginModal");
      return;
    }
    var p = getProducts().find(function (x) { return x.id === id; });
    if (!p) return;
    editProductId = id;
    editPendingImage = null;
    $("editName").value = p.name;
    $("editOldPrice").value = p.oldPrice || "";
    $("editPrice").value = p.price;
    $("editImageURL").value = "";
    $("editImageFile").value = "";
    var nameLabel = $("editName").closest("label");
    if (nameLabel) nameLabel.hidden = session.role !== "owner"; // صرف اونر نام بدل سکتا ہے
    updateEditDiscount();
    fillEditPreview(null);
    if ($("editImageAdjust")) $("editImageAdjust").hidden = false;
    $("editNote").textContent = session.role === "owner"
      ? "آپ اونر ہیں — تبدیلی فوراً محفوظ ہو جائے گی۔"
      : "آپ کی تبدیلی پینڈنگ اپروول میں جائے گی اور صرف اونر کی اپروول کے بعد لائیو ہوگی۔";
    $("editSaveBtn").textContent = session.role === "owner" ? "✅ فوراً محفوظ کریں" : "📤 درخواست جمع کریں (اپروول کے لیے)";
    openModal("editModal");
  }

  function handleEditImageFile() {
    var file = $("editImageFile").files[0];
    if (!file) return;
    resizeImage(file, function (dataUrl) {
      if (dataUrl === null) return;
      editPendingImage = dataUrl;
      fillEditPreview(dataUrl);
    });
  }

  function handleEditSubmit(e) {
    e.preventDefault();
    var session = getSession();
    if (!session || !editProductId) return;
    var name = $("editName").value.trim();
    var oldPrice = Number($("editOldPrice").value) || 0;
    var price = Number($("editPrice").value);
    if (!name || !price || price <= 0) {
      toast("نام اور درست نئی قیمت لازمی ہے!");
      return;
    }
    var urlVal = $("editImageURL").value.trim();
    var image = editPendingImage || urlVal || null;
    var pct = discountPercent(oldPrice, price);

    if (session.role === "owner") {
      // اونر: فوراً محفوظ
      var products = getProducts();
      var idx = products.findIndex(function (x) { return x.id === editProductId; });
      if (idx === -1) return;
      products[idx].name = name;
      products[idx].price = price;
      products[idx].oldPrice = oldPrice;
      if (image) products[idx].image = image;
      saveProducts(products);
      closeModal("editModal");
      renderAllProducts();
      toast("✅ محفوظ ہو گیا — رعایت ٪" + pct + " اب کارڈ پر نظر آئے گی۔");
      return;
    }

    // چیف / مینیجر: درخواست (پینڈنگ اپروول)
    var p0 = getProducts().find(function (x) { return x.id === editProductId; });
    var reqs = getRequests();
    reqs.unshift({
      id: "r" + Date.now(),
      type: "edit",
      productId: editProductId,
      productName: p0 ? p0.name : name,
      changes: { name: name, price: price, oldPrice: oldPrice, image: image },
      discount: pct,
      by: session.name,
      byUser: session.user,
      status: "pending",
      at: Date.now()
    });
    saveRequests(reqs);
    closeModal("editModal");
    toast("📤 درخواست جمع — پینڈنگ اپروول میں ہے (٪" + pct + " رعایت)۔");
    if (!$("staffModal").hidden) renderMyRequests();
  }

  /* ========================= Staff panel ========================= */
  function openStaffPanel(session) {
    $("staffTitle").textContent = "انتظامیہ پینل — " + session.name;
    fillProductSelect();
    renderMyRequests();
    openModal("staffModal");
  }

  function fillProductSelect() {
    var sel = $("changeProduct");
    if (!sel) return;
    sel.innerHTML = getProducts().map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + " — " + formatPrice(p.price) + "</option>";
    }).join("");
  }

  function submitChangeRequest(e) {
    e.preventDefault();
    var session = getSession();
    if (!session) return;
    var productId = $("changeProduct").value;
    var field = $("changeField").value;
    var value = $("changeValue").value.trim();
    if (!value) { toast("نئی معلومات لازمی ہیں!"); return; }

    var products = getProducts();
    var product = products.find(function (p) { return p.id === productId; });
    if (!product) return;

    var fieldLabel = field === "name" ? "نام" : field === "price" ? "قیمت" : "تصویر";
    var reqs = getRequests();
    reqs.unshift({
      id: "r" + Date.now(),
      type: "change",
      productId: productId,
      productName: product.name,
      field: field,
      fieldLabel: fieldLabel,
      oldValue: field === "price" ? String(product.price) : (product[field] || ""),
      newValue: value,
      by: session.name,
      byUser: session.user,
      status: "pending",
      at: Date.now()
    });
    saveRequests(reqs);
    $("changeValue").value = "";
    renderMyRequests();
    toast("درخواست جمع ہو گئی — پینڈنگ اپروول میں ہے۔");
  }

  function submitHoursRequest(e) {
    e.preventDefault();
    var session = getSession();
    if (!session) return;
    var open = $("hoursOpen").value.trim();
    var close = $("hoursClose").value.trim();
    var closed = $("hoursClosed").checked;
    var notice = $("hoursNotice").value.trim();
    if (!open || !close) { toast("کھلنے اور بند ہونے کا وقت لازمی ہے!"); return; }

    var reqs = getRequests();
    reqs.unshift({
      id: "r" + Date.now(),
      type: "hours",
      hoursOpen: open,
      hoursClose: close,
      closed: closed,
      notice: notice,
      by: session.name,
      byUser: session.user,
      status: "pending",
      at: Date.now()
    });
    saveRequests(reqs);
    $("hoursOpen").value = "";
    $("hoursClose").value = "";
    $("hoursClosed").checked = false;
    $("hoursNotice").value = "";
    renderMyRequests();
    toast("🕐 اوقات کی درخواست جمع — پینڈنگ اپروول میں ہے۔");
  }

  function requestCardHTML(r, withActions) {
    var statusClass = r.status === "pending" ? "st-pending" : r.status === "approved" ? "st-approved" : "st-rejected";
    var statusText = r.status === "pending" ? "پینڈنگ" : r.status === "approved" ? "منظور شدہ" : "مسترد";
    var detail;
    if (r.type === "change") {
      detail = "پروڈکٹ: <b>" + esc(r.productName) + "</b> | فیلڈ: <b>" + esc(r.fieldLabel) + "</b><br>" +
        "پرانی: <b>" + esc(r.oldValue) + "</b> → نئی: <b>" + esc(r.newValue) + "</b>";
    } else if (r.type === "edit") {
      var c = r.changes || {};
      detail = "پروڈکٹ: <b>" + esc(r.productName) + "</b><br>" +
        "نام: <b>" + esc(c.name) + "</b> | نئی قیمت: <b>" + formatPrice(c.price) + "</b>" +
        (c.oldPrice ? " | پرانی قیمت: <b>" + formatPrice(c.oldPrice) + "</b>" : "") +
        (r.discount ? " | رعایت: <b>٪" + r.discount + "</b>" : "") +
        (c.image ? "<br>🖼️ نئی تصویر بھی شامل ہے" : "");
    } else if (r.type === "hours") {
      detail = "دکان کے اوقات کی تبدیلی<br>" +
        "کھلنے کا وقت: <b>" + esc(r.hoursOpen) + "</b> | بند ہونے کا وقت: <b>" + esc(r.hoursClose) + "</b><br>" +
        "بند ہونا: <b>" + (r.closed ? "ہاں — نمایاں اطلاع کے ساتھ" : "نہیں") + "</b>" +
        (r.notice ? "<br>نوٹس: <b>" + esc(r.notice) + "</b>" : "");
    } else {
      detail = "نیا آئٹم: <b>" + esc(r.name) + "</b> | قیمت: <b>" + formatPrice(r.price) + "</b>" +
        (r.oldPrice ? " | پرانی: <b>" + formatPrice(r.oldPrice) + "</b>" : "") +
        (r.discount ? " | رعایت: <b>٪" + r.discount + "</b>" : "") +
        "<br>کیٹیگری: <b>" + esc(CAT_NAMES[r.cat] || r.cat) + "</b>" +
        (r.image ? " | 🖼️ تصویر موجود" : "");
    }
    var actions = "";
    if (withActions && r.status === "pending") {
      actions = '<div class="req-actions">' +
        '<button type="button" class="btn-approve" data-approve="' + esc(r.id) + '">✅ اپروو کریں</button>' +
        '<button type="button" class="btn-reject" data-reject="' + esc(r.id) + '">❌ ریجیکٹ کریں</button>' +
        '</div>';
    }
    var title = r.type === "change" ? "📝 تبدیلی کی درخواست"
      : r.type === "edit" ? "✏️ پروڈکٹ ایڈٹ درخواست"
      : r.type === "hours" ? "🕐 دکان کے اوقات کی درخواست"
      : "🆕 نیا آئٹم";
    return '<div class="req-card ' + (r.status !== "pending" ? r.status : "") + '">' +
      '<div class="req-title">' + title + '</div>' +
      '<div class="req-detail">' + detail + '</div>' +
      '<div class="req-detail">بھیجنے والا: <b>' + esc(r.by) + '</b> • ' +
        new Date(r.at).toLocaleString("ur-PK") + '</div>' +
      '<span class="req-status ' + statusClass + '">' + statusText + '</span>' +
      actions +
      '</div>';
  }

  function renderMyRequests() {
    var wrap = $("myReqList");
    if (!wrap) return;
    var session = getSession();
    if (!session) return;
    var list = getRequests().filter(function (r) { return r.byUser === session.user; });
    if (!list.length) {
      wrap.innerHTML = '<div class="req-empty">آپ کی کوئی درخواست موجود نہیں۔</div>';
      return;
    }
    wrap.innerHTML = list.map(function (r) { return requestCardHTML(r, false); }).join("");
  }

  /* ========================= Owner dashboard ========================= */
  function openOwnerDashboard() {
    renderOwnerStats();
    renderPending();
    drawTrafficChart("daily");
    openModal("ownerModal");
  }

  function renderOwnerStats() {
    var wrap = $("ownerStats");
    if (!wrap) return;
    var reqs = getRequests();
    var pending = reqs.filter(function (r) { return r.status === "pending"; }).length;
    var approved = reqs.filter(function (r) { return r.status === "approved"; }).length;
    var traffic = lsGet(LS_TRAFFIC, {});
    var today = traffic[todayKey()] || 0;
    var totalVisits = Object.keys(traffic).reduce(function (sum, k) { return sum + traffic[k]; }, 0);
    wrap.innerHTML =
      '<div class="stat-box"><b>' + getProducts().length + '</b><span>کل مصنوعات</span></div>' +
      '<div class="stat-box"><b>' + pending + '</b><span>پینڈنگ درخواستیں</span></div>' +
      '<div class="stat-box"><b>' + approved + '</b><span>منظور شدہ</span></div>' +
      '<div class="stat-box"><b>' + today + '</b><span>آج کی وزٹس</span></div>' +
      '<div class="stat-box"><b>' + totalVisits + '</b><span>کل وزٹس</span></div>';
  }

  function renderPending() {
    var wrap = $("pendingList");
    if (!wrap) return;
    var list = getRequests();
    if (!list.length) {
      wrap.innerHTML = '<div class="req-empty">کوئی درخواست موجود نہیں۔</div>';
      return;
    }
    wrap.innerHTML = list.map(function (r) { return requestCardHTML(r, true); }).join("");
    renderOwnerStats();
  }

  function approveRequest(id) {
    var session = getSession();
    if (!session || session.role !== "owner") {
      toast("صرف اونر منظوری دے سکتا ہے!");
      return;
    }
    var reqs = getRequests();
    var req = reqs.find(function (r) { return r.id === id; });
    if (!req || req.status !== "pending") return;

    var products = getProducts();
    if (req.type === "hours") {
      var st = getSettings();
      st.hoursOpen = req.hoursOpen || st.hoursOpen;
      st.hoursClose = req.hoursClose || st.hoursClose;
      st.closed = !!req.closed;
      st.closedNotice = req.notice || "";
      saveSettings(st);
      applySettings();
    } else if (req.type === "change") {
      var idx = products.findIndex(function (p) { return p.id === req.productId; });
      if (idx === -1) {
        toast("پروڈکٹ نہیں ملی!");
        return;
      }
      if (req.field === "price") {
        var newPrice = Number(req.newValue);
        if (!newPrice || newPrice <= 0) { toast("قیمت درست نہیں!"); return; }
        products[idx].price = newPrice;
      } else if (req.field === "image") {
        products[idx].image = req.newValue;
      } else {
        products[idx].name = req.newValue;
      }
      saveProducts(products);
    } else if (req.type === "edit") {
      var eidx = products.findIndex(function (p) { return p.id === req.productId; });
      if (eidx === -1) {
        toast("پروڈکٹ نہیں ملی!");
        return;
      }
      var c = req.changes || {};
      if (!c.price || Number(c.price) <= 0) { toast("قیمت درست نہیں!"); return; }
      products[eidx].name = c.name || products[eidx].name;
      products[eidx].price = Number(c.price);
      products[eidx].oldPrice = Number(c.oldPrice) || 0;
      if (c.image) products[eidx].image = c.image;
      saveProducts(products);
    } else {
      products.unshift({
        id: "p" + Date.now(),
        name: req.name,
        price: req.price,
        oldPrice: Number(req.oldPrice) || 0,
        cat: req.cat,
        icon: "⚡",
        featured: true,
        deal: Number(req.oldPrice) > Number(req.price),
        image: req.image || ""
      });
      saveProducts(products);
    }

    req.status = "approved";
    req.decidedAt = Date.now();
    saveRequests(reqs);
    renderPending();
    renderAllProducts();
    fillProductSelect();
    toast("✅ درخواست منظور ہو گئی — تبدیلی ویب سائٹ پر محفوظ ہو گئی۔");
  }

  function rejectRequest(id) {
    var session = getSession();
    if (!session || session.role !== "owner") {
      toast("صرف اونر درخواست مسترد کر سکتا ہے!");
      return;
    }
    var reqs = getRequests();
    var req = reqs.find(function (r) { return r.id === id; });
    if (!req || req.status !== "pending") return;
    req.status = "rejected";
    req.decidedAt = Date.now();
    saveRequests(reqs);
    renderPending();
    toast("❌ درخواست مسترد کر دی گئی۔");
  }

  /* ========================= Traffic chart (canvas) ========================= */
  var chartRange = "daily";

  function drawTrafficChart(range) {
    chartRange = range || chartRange;
    var canvas = $("trafficChart");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var traffic = lsGet(LS_TRAFFIC, {});
    var labels = [];
    var values = [];

    if (chartRange === "daily") {
      lastNDays(14).forEach(function (key) {
        var parts = key.split("-");
        labels.push(Number(parts[2]) + "/" + Number(parts[1]));
        values.push(traffic[key] || 0);
      });
    } else if (chartRange === "weekly") {
      for (var w = 7; w >= 0; w--) {
        var total = 0;
        var weekLabel = "";
        for (var d = 0; d < 7; d++) {
          var day = new Date();
          day.setDate(day.getDate() - (w * 7 + d));
          var key = day.getFullYear() + "-" +
            String(day.getMonth() + 1).padStart(2, "0") + "-" +
            String(day.getDate()).padStart(2, "0");
          total += traffic[key] || 0;
          if (d === 0) weekLabel = String(day.getDate()).padStart(2, "0") + "/" + String(day.getMonth() + 1).padStart(2, "0");
        }
        labels.push("ہ" + (8 - w) + " (" + weekLabel + ")");
        values.push(total);
      }
      labels.reverse();
      values.reverse();
    } else if (chartRange === "monthly") {
      var now = new Date();
      for (var m = 11; m >= 0; m--) {
        var md = new Date(now.getFullYear(), now.getMonth() - m, 1);
        var mKey = md.getFullYear() + "-" + String(md.getMonth() + 1).padStart(2, "0");
        var mTotal = 0;
        Object.keys(traffic).forEach(function (k) {
          if (k.indexOf(mKey) === 0) mTotal += traffic[k];
        });
        labels.push(String(md.getMonth() + 1).padStart(2, "0") + "/" + String(md.getFullYear()).slice(2));
        values.push(mTotal);
      }
    } else { /* yearly — سالانہ */
      var yNow = new Date().getFullYear();
      for (var y = yNow - 4; y <= yNow; y++) {
        var yTotal = 0;
        Object.keys(traffic).forEach(function (k) {
          if (k.indexOf(String(y) + "-") === 0) yTotal += traffic[k];
        });
        labels.push(String(y));
        values.push(yTotal);
      }
    }

    var W = canvas.width;
    var H = canvas.height;
    var padTop = 30, padBottom = 40, padRight = 20, padLeft = 20;
    var chartH = H - padTop - padBottom;
    var chartW = W - padRight - padLeft;
    var maxVal = Math.max.apply(null, values.concat([5]));

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    // grid lines
    ctx.strokeStyle = "#e3e7f0";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#5c647f";
    ctx.font = "11px Poppins, sans-serif";
    ctx.textAlign = "left";
    for (var g = 0; g <= 4; g++) {
      var y = padTop + (chartH / 4) * g;
      ctx.beginPath();
      ctx.moveTo(padRight, y);
      ctx.lineTo(W - padLeft, y);
      ctx.stroke();
      var val = Math.round(maxVal - (maxVal / 4) * g);
      ctx.fillText(String(val), 4, y + 4);
    }

    var barCount = values.length;
    var slot = chartW / barCount;
    var barW = Math.min(slot * 0.6, 44);

    values.forEach(function (v, i) {
      var barH = maxVal > 0 ? (v / maxVal) * chartH : 0;
      var x = padRight + slot * i + (slot - barW) / 2;
      var y = padTop + chartH - barH;

      var grad = ctx.createLinearGradient(0, y, 0, padTop + chartH);
      grad.addColorStop(0, "#ffb300");
      grad.addColorStop(1, "#1e5bd6");
      ctx.fillStyle = grad;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, barW, Math.max(barH, 2), 5);
      } else {
        ctx.rect(x, y, barW, Math.max(barH, 2));
      }
      ctx.fill();

      // value on top
      ctx.fillStyle = "#0d1b3e";
      ctx.font = "bold 11px Poppins, sans-serif";
      ctx.textAlign = "center";
      if (v > 0) ctx.fillText(String(v), x + barW / 2, y - 5);

      // label under bar
      ctx.fillStyle = "#5c647f";
      ctx.font = "10px Poppins, sans-serif";
      ctx.fillText(labels[i], x + barW / 2, H - 16);
    });

    // title
    ctx.fillStyle = "#0d1b3e";
    ctx.font = "bold 13px Poppins, sans-serif";
    ctx.textAlign = "center";
    var titles = {
      daily: "Daily Visitors (14 days)",
      weekly: "Weekly Visitors (8 weeks)",
      monthly: "Monthly Visitors (12 months)",
      yearly: "Yearly Visitors (5 years)"
    };
    ctx.fillText(titles[chartRange] || titles.daily, W / 2, 16);
  }

  /* ========================= Logo ========================= */
  function applyLogo(dataUrl) {
    ["brandLogo", "aboutLogo", "footerLogo"].forEach(function (id) {
      var el = $(id);
      if (el && dataUrl) el.src = dataUrl;
    });
    if (dataUrl) {
      var icon = document.querySelector('link[rel="icon"]');
      if (icon) icon.href = dataUrl;
    }
  }

  function loadLogo() {
    var saved = lsGet(LS_LOGO, null);
    if (saved) applyLogo(saved);
  }

  function handleLogoSubmit(e) {
    e.preventDefault();
    var file = $("logoFile").files[0];
    if (!file) { toast("پہلے لوگو کی فائل منتخب کریں!"); return; }
    if (file.size > 1.5 * 1024 * 1024) { toast("لوگو فائل 1.5MB سے چھوٹی ہونی چاہیے!"); return; }
    var reader = new FileReader();
    reader.onload = function (ev) {
      lsSet(LS_LOGO, ev.target.result);
      applyLogo(ev.target.result);
      toast("✅ نیا لوگو محفوظ ہو گیا!");
    };
    reader.readAsDataURL(file);
  }

  function resetLogo() {
    try { localStorage.removeItem(LS_LOGO); } catch (e) { /* ignore */ }
    applyLogo("assets/logo.jpeg");
    $("logoFile").value = "";
    toast("ڈیفالٹ لوگو بحال ہو گیا۔");
  }

  /* ========================= اونر سیٹنگز پینل ========================= */
  function fillSettingsForm() {
    var s = getSettings();
    $("setStoreName").value = s.storeName;
    $("setHeroTitle").value = s.heroTitle;
    $("setHeroHighlight").value = s.heroHighlight.replace(/<[^>]+>/g, "");
    $("setHeroSub").value = s.heroSub;
    $("setCommission").value = s.commission.replace(/<[^>]+>/g, "");
    $("setChina").value = s.chinaNote;
    $("setWholesale").value = s.wholesale;
    $("setAddress").value = s.address;
    $("setPassOwner").value = s.passwords.owner;
    $("setPassCeo").value = s.passwords.ceo;
    $("setPassMgr").value = s.passwords.manager;
    $("setCeoName").value = s.ceoName;
    $("setCeoNumber").value = s.ceoNumber;
    $("setCeoWa").value = s.ceoWa;
    $("setMgrName").value = s.mgrName;
    $("setMgrNumber").value = s.mgrNumber;
    $("setMgrWa").value = s.mgrWa;
    $("setColorNavy").value = s.colors.navy;
    $("setColorBlue").value = s.colors.blue;
    $("setColorAmber").value = s.colors.amber;
    $("setColorBg").value = s.colors.bg;
    $("setJazzTitle").value = s.jazzTitle;
    $("setJazzNumber").value = s.jazzNumber;
    $("setHoursOpen").value = s.hoursOpen;
    $("setHoursClose").value = s.hoursClose;
    $("setClosed").checked = !!s.closed;
    $("setClosedNotice").value = s.closedNotice;
    /* فونٹ */
    var famSel = $("setFontFamily");
    if (famSel) {
      var famVal = (s.fontFamily === "custom" || (s.fontFamily || "").indexOf("OwnerCustomFont") !== -1)
        ? "custom" : s.fontFamily;
      var found = false;
      for (var fi = 0; fi < famSel.options.length; fi++) {
        if (famSel.options[fi].value === famVal) { found = true; break; }
      }
      famSel.value = found ? famVal : famSel.options[0].value;
      if (famVal === "custom" && !s.fontFile) famSel.value = famSel.options[0].value;
    }
    $("setFontSize").value = Number(s.baseFontSize) || 16;
    if ($("setFontVal")) $("setFontVal").textContent = (Number(s.baseFontSize) || 16) + "px";
    $("setFontWeight").value = String(s.fontWeight || "400");
    var lhPct = Math.round((Number(s.lineHeight) || 1.7) * 100);
    if ($("setLineH")) $("setLineH").value = lhPct;
    if ($("setLineHVal")) $("setLineHVal").textContent = String(Math.round(lhPct) / 100);
    $("setFontURL").value = s.fontURL || "";
    pendingFontFile = null;
    if ($("setFontFile")) $("setFontFile").value = "";
    if ($("fontFileInfo")) {
      $("fontFileInfo").textContent = s.fontFile
        ? "✅ اپ لوڈ شدہ فونٹ: " + (s.fontFileName || "فونٹ") + " (" +
          Math.round((s.fontFile.length * 0.75) / 1024) + "KB) — نئی فائل منتخب کر کے بدل سکتے ہیں۔"
        : "ابھی کوئی اپ لوڈ شدہ فونٹ نہیں۔ فائل منتخب کریں، پھر \"محفوظ کریں\" دبائیں (زیادہ سے زیادہ 2MB)۔";
    }
    if ($("setFontRemove")) $("setFontRemove").hidden = !s.fontFile;
    /* ہیرو بیک گراؤنڈ */
    if ($("heroBgURL")) $("heroBgURL").value = (s.heroBg && s.heroBg.indexOf("http") === 0) ? s.heroBg : "";
    if ($("heroBgFile")) $("heroBgFile").value = "";
    if ($("heroBgOp")) $("heroBgOp").value = Number(s.heroBgOpacity) || 35;
    if ($("heroBgOpVal")) $("heroBgOpVal").textContent = (Number(s.heroBgOpacity) || 35) + "%";
    if ($("heroBgRemove")) $("heroBgRemove").hidden = !s.heroBg;
    if ($("heroBgEdit")) $("heroBgEdit").hidden = !s.heroBg;
    document.querySelectorAll(".sec-toggle").forEach(function (cb) {
      cb.checked = (s.hiddenSections || []).indexOf(cb.getAttribute("data-sec")) !== -1;
    });
    renderSettingsProducts();
    renderDealersList();
    renderCatsList();
    resetDealerForm();
    updateSpDiscount();
  }

  function openSettings() {
    var session = getSession();
    if (!session || session.role !== "owner") {
      toast("یہ سیٹنگز صرف اونر کے لیے ہیں!");
      return;
    }
    fillSettingsForm();
    openModal("settingsModal");
  }

  function saveSettingsFromForm() {
    var session = getSession();
    if (!session || session.role !== "owner") return;
    var s = getSettings();
    s.storeName = $("setStoreName").value.trim() || s.storeName;
    s.heroTitle = $("setHeroTitle").value.trim();
    s.heroHighlight = $("setHeroHighlight").value.trim();
    s.heroSub = $("setHeroSub").value.trim();
    s.commission = $("setCommission").value.trim();
    s.chinaNote = $("setChina").value.trim();
    s.wholesale = $("setWholesale").value.trim();
    s.address = $("setAddress").value.trim();
    s.passwords.owner = $("setPassOwner").value || s.passwords.owner;
    s.passwords.ceo = $("setPassCeo").value || s.passwords.ceo;
    s.passwords.manager = $("setPassMgr").value || s.passwords.manager;
    s.ceoName = $("setCeoName").value.trim();
    s.ceoNumber = $("setCeoNumber").value.trim();
    s.ceoWa = $("setCeoWa").value.trim();
    s.mgrName = $("setMgrName").value.trim();
    s.mgrNumber = $("setMgrNumber").value.trim();
    s.mgrWa = $("setMgrWa").value.trim();
    s.colors.navy = $("setColorNavy").value;
    s.colors.blue = $("setColorBlue").value;
    s.colors.amber = $("setColorAmber").value;
    s.colors.bg = $("setColorBg").value;
    s.jazzTitle = $("setJazzTitle").value.trim();
    s.jazzNumber = $("setJazzNumber").value.trim();
    s.hoursOpen = $("setHoursOpen").value.trim() || s.hoursOpen;
    s.hoursClose = $("setHoursClose").value.trim() || s.hoursClose;
    s.closed = $("setClosed").checked;
    s.closedNotice = $("setClosedNotice").value.trim();
    s.hiddenSections = [];
    document.querySelectorAll(".sec-toggle").forEach(function (cb) {
      if (cb.checked) s.hiddenSections.push(cb.getAttribute("data-sec"));
    });
    /* فونٹ ڈیزائن */
    if ($("setFontFamily")) s.fontFamily = $("setFontFamily").value;
    s.baseFontSize = Number($("setFontSize").value) || 16;
    if ($("setFontWeight")) s.fontWeight = $("setFontWeight").value;
    if ($("setLineH")) s.lineHeight = (Number($("setLineH").value) || 170) / 100;
    if ($("setFontURL")) s.fontURL = $("setFontURL").value.trim();
    if (pendingFontFile) {
      s.fontFile = pendingFontFile.data;
      s.fontFileName = pendingFontFile.name;
      s.fontFamily = "custom";
      pendingFontFile = null;
    }
    saveSettings(s);
    applySettings();
    toast("💾 تمام سیٹنگز محفوظ ہو گئیں!");
  }

  function updateSpDiscount() {
    var el = $("spDiscount");
    if (el) el.textContent = discountPercent($("spOldPrice").value, $("spPrice").value) + "%";
  }

  function renderSettingsProducts() {
    var wrap = $("spList");
    if (!wrap) return;
    var list = getProducts();
    wrap.innerHTML = list.map(function (p) {
      return '<div class="sp-item">' +
        '<span class="sp-name">' + esc(p.name) + '</span>' +
        '<span class="sp-price">' + formatPrice(p.price) + '</span>' +
        '<button type="button" class="sp-edit" data-spedit="' + esc(p.id) + '">✏️ ایڈٹ</button>' +
        '<button type="button" class="sp-del" data-spdel="' + esc(p.id) + '">🗑 حذف</button>' +
        '</div>';
    }).join("");
  }

  function settingsAddProduct() {
    var name = $("spName").value.trim();
    var price = Number($("spPrice").value);
    if (!name || !price || price <= 0) { toast("نام اور درست قیمت لازمی ہے!"); return; }
    var oldPrice = Number($("spOldPrice").value) || 0;
    var cat = $("spCat").value;
    var url = $("spImageURL").value.trim();
    var file = $("spImageFile").files[0];

    function add(finalImage) {
      var products = getProducts();
      products.unshift({
        id: "p" + Date.now(),
        name: name,
        price: price,
        oldPrice: oldPrice,
        cat: cat,
        icon: "⚡",
        featured: true,
        deal: oldPrice > price,
        image: finalImage || url || ""
      });
      saveProducts(products);
      $("spName").value = "";
      $("spPrice").value = "";
      $("spOldPrice").value = "";
      $("spImageURL").value = "";
      $("spImageFile").value = "";
      updateSpDiscount();
      renderSettingsProducts();
      renderAllProducts();
      fillProductSelect();
      toast("✅ پروڈکٹ شامل ہو گیا — رعایت ٪" + discountPercent(oldPrice, price));
    }

    if (file) {
      resizeImage(file, function (dataUrl) {
        if (dataUrl === null) return;
        add(dataUrl);
      });
    } else {
      add("");
    }
  }

  function settingsDeleteProduct(id) {
    var session = getSession();
    if (!session || session.role !== "owner") return;
    if (!window.confirm("کیا آپ واقعی یہ پروڈکٹ حذف کرنا چاہتے ہیں؟")) return;
    var products = getProducts().filter(function (p) { return p.id !== id; });
    saveProducts(products);
    renderSettingsProducts();
    renderAllProducts();
    fillProductSelect();
    toast("🗑 پروڈکٹ حذف ہو گیا۔");
  }

  /* ========================= Feedback form ========================= */
  function submitFeedback(e) {
    e.preventDefault();
    var name = $("fbName").value.trim();
    var phone = $("fbPhone").value.trim();
    var message = $("fbMessage").value.trim();
    if (!name || !message) {
      toast("براہِ کرم نام اور پیغام لکھیں!");
      return;
    }
    var text = "السلام علیکم! یونیورسل الیکٹرک سٹور کے لیے فیڈ بیک / سوال:\n" +
      "نام: " + name + "\n" +
      (phone ? "فون: " + phone + "\n" : "") +
      "پیغام: " + message;
    var url = "https://wa.me/" + managerWA() + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener");
    $("feedbackForm").reset();
    toast("آپ کا پیغام تیار ہو گیا — واٹس ایپ پر بھیج دیں۔");
  }

  /* ========================= Number popup (call / whatsapp / jazzcash) ========================= */
  function showNumberPopup(numEl, e) {
    var number = numEl.getAttribute("data-number");
    var wa = numEl.getAttribute("data-wa");
    var pop = $("numPop");
    $("numPopTitle").textContent = number + " — آپشن منتخب کریں";
    $("popCall").href = "tel:" + number.replace(/-/g, "");
    $("popWa").href = "https://wa.me/" + wa;
    pop.hidden = false;
    var x = Math.min(e.pageX, window.innerWidth - 300);
    var y = Math.min(e.pageY + 10, window.innerHeight - 220);
    pop.style.top = y + "px";
    pop.style.left = Math.max(10, x - 140) + "px";
  }

  /* ========================= Event wiring ========================= */
  function wireEvents() {
    /* Header */
    on($("menuBtn"), "click", function () {
      $("mainNav").classList.toggle("open");
    });

    on($("searchBtn"), "click", function () {
      searchTerm = $("searchInput").value;
      renderProducts();
      document.getElementById("products").scrollIntoView({ behavior: "smooth" });
    });
    on($("searchInput"), "input", function () {
      searchTerm = this.value;
      renderProducts();
    });
    on($("searchInput"), "keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        searchTerm = this.value;
        renderProducts();
        document.getElementById("products").scrollIntoView({ behavior: "smooth" });
      }
    });

    /* Cart */
    on($("cartBtn"), "click", openCart);
    on($("cartClose"), "click", closeCart);
    on($("checkoutBtn"), "click", checkoutWhatsApp);

    on($("cartItems"), "click", function (e) {
      var qtyBtn = e.target.closest("[data-qty]");
      if (qtyBtn) {
        changeQty(qtyBtn.getAttribute("data-id"), qtyBtn.getAttribute("data-qty") === "plus" ? 1 : -1);
        return;
      }
      var rmBtn = e.target.closest("[data-remove]");
      if (rmBtn) removeFromCart(rmBtn.getAttribute("data-remove"));
    });

    /* Product add buttons (event delegation) */
    document.addEventListener("click", function (e) {
      var addBtn = e.target.closest("[data-add]");
      if (addBtn) addToCart(addBtn.getAttribute("data-add"));
    });

    /* Categories + filter chips */
    on($("categoryGrid"), "click", function (e) {
      var card = e.target.closest(".category-card");
      if (!card) return;
      activeCat = card.getAttribute("data-cat");
      syncChips();
      renderProducts();
      document.getElementById("products").scrollIntoView({ behavior: "smooth" });
    });

    on($("filterBar"), "click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      activeCat = chip.getAttribute("data-cat");
      syncChips();
      renderProducts();
    });

    /* Login */
    on($("loginBtn"), "click", function () {
      var session = getSession();
      if (session) {
        openPanelFor(session);
      } else {
        $("loginError").hidden = true;
        $("loginForm").reset();
        openModal("loginModal");
      }
    });

    on($("loginForm"), "submit", function (e) {
      e.preventDefault();
      var session = login($("loginUser").value, $("loginPass").value);
      if (!session) {
        $("loginError").hidden = false;
        return;
      }
      $("loginError").hidden = true;
      closeModal("loginModal");
      toast("خوش آمدید، " + session.name);
      openPanelFor(session);
    });

    /* Modal close buttons */
    document.addEventListener("click", function (e) {
      var closeBtn = e.target.closest("[data-close]");
      if (closeBtn) closeModal(closeBtn.getAttribute("data-close"));
    });

    on($("overlay"), "click", function () {
      closeCart();
      ["loginModal", "staffModal", "ownerModal", "settingsModal"].forEach(closeModal);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (editModeOn) { stopEditMode(true); toast("❌ ایڈٹ موڈ بند — تبدیلیاں منسوخ۔"); return; }
        if ($("occLightbox") && !$("occLightbox").hidden) { closeOccasion(); return; }
        closeCart();
        ["loginModal", "staffModal", "ownerModal", "settingsModal"].forEach(closeModal);
        $("numPop").hidden = true;
      }
    });

    /* Staff tabs (صرف انتظامیہ ماڈل) */
    document.querySelectorAll("#staffModal .tab-btn").forEach(function (btn) {
      on(btn, "click", function () {
        document.querySelectorAll("#staffModal .tab-btn").forEach(function (b) { b.classList.remove("active"); });
        document.querySelectorAll("#staffModal .tab-pane").forEach(function (p) { p.classList.remove("active"); });
        btn.classList.add("active");
        $("tab-" + btn.getAttribute("data-tab")).classList.add("active");
        if (btn.getAttribute("data-tab") === "myReqs") renderMyRequests();
      });
    });

    on($("changeForm"), "submit", submitChangeRequest);
    on($("hoursForm"), "submit", submitHoursRequest);

    /* ایڈٹ ماڈل */
    document.addEventListener("click", function (e) {
      var editBtn = e.target.closest("[data-edit]");
      if (editBtn) openEditModal(editBtn.getAttribute("data-edit"));
    });
    on($("editForm"), "submit", handleEditSubmit);
    on($("editOldPrice"), "input", updateEditDiscount);
    on($("editPrice"), "input", updateEditDiscount);
    on($("editImageFile"), "change", handleEditImageFile);
    on($("editImageURL"), "input", function () {
      if (this.value.trim()) {
        editPendingImage = null;
        fillEditPreview(this.value.trim());
      }
    });

    /* اونر سیٹنگز */
    on($("settingsBtn"), "click", openSettings);
    on($("openSettings"), "click", openSettings);
    on($("settingsSave"), "click", saveSettingsFromForm);
    on($("settingsLogout"), "click", logout);
    document.querySelectorAll("#settingsTabs .tab-btn").forEach(function (btn) {
      on(btn, "click", function () {
        document.querySelectorAll("#settingsTabs .tab-btn").forEach(function (b) { b.classList.remove("active"); });
        document.querySelectorAll(".stab-pane").forEach(function (p) { p.classList.remove("active"); });
        btn.classList.add("active");
        $("stab-" + btn.getAttribute("data-stab")).classList.add("active");
      });
    });
    on($("spAdd"), "click", settingsAddProduct);
    on($("spPrice"), "input", updateSpDiscount);
    on($("spOldPrice"), "input", updateSpDiscount);
    on($("spList"), "click", function (e) {
      var ed = e.target.closest("[data-spedit]");
      if (ed) {
        closeModal("settingsModal");
        openEditModal(ed.getAttribute("data-spedit"));
        return;
      }
      var dl = e.target.closest("[data-spdel]");
      if (dl) settingsDeleteProduct(dl.getAttribute("data-spdel"));
    });
    on($("colorsReset"), "click", function () {
      var def = defaultSettings().colors;
      $("setColorNavy").value = def.navy;
      $("setColorBlue").value = def.blue;
      $("setColorAmber").value = def.amber;
      $("setColorBg").value = def.bg;
      toast("ڈیفالٹ رنگ منتخب ہو گئے — محفوظ کریں۔");
    });

    /* براہِ راست ایڈٹ موڈ */
    on($("startEditMode"), "click", startEditMode);
    on($("startEditMode2"), "click", startEditMode);
    on($("edSave"), "click", saveEditMode);
    on($("edCancel"), "click", function () {
      pendingDesign = {}; // غیر محفوظ ڈیزائن منسوخ
      stopEditMode(true);
      applyDesign(); // اصل ڈیزائن واپس
      toast("❌ تبدیلیاں منسوخ کر دی گئیں۔");
    });
    on($("modeText"), "click", function () { setEditMode("text"); });
    on($("modeDesign"), "click", function () { setEditMode("design"); });
    on($("modeArrange"), "click", function () { setEditMode("arrange"); });
    wireArrange();
    wireLightbox();
    wireImageEditor();

    /* ایڈٹ موڈ میں لنکس / بٹنز پر کلک سائٹ نہ کھلے (پینل کے بٹن چلیں) */
    document.addEventListener("click", function (e) {
      if (!editModeOn) return;
      if (e.target.closest &&
        (e.target.closest("#editBar") || e.target.closest("#designPanel"))) return;
      var a = e.target.closest ? e.target.closest("a") : null;
      if (a) { e.preventDefault(); e.stopPropagation(); return; }
      var b = e.target.closest ? e.target.closest("button") : null;
      if (b) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    /* ڈیزائن موڈ: کلک سے منتخب + کھینچ کر جگہ تبدیلی */
    document.addEventListener("pointerdown", onDesignPointerDown);

    /* ---- ڈیزائن پینل کے کنٹرولز ---- */
    function dp(id, fn) {
      var el = $(id);
      if (el) el.addEventListener("input", fn);
    }
    function dpVal(id, v) { var e = $(id); if (e) e.textContent = v; }

    dp("dpZoom", function () {
      if (!dsState) return;
      dsState.zoom = Number(this.value);
      dpVal("dpZoomV", dsState.zoom + "%");
      updateDesignLive();
    });
    dp("dpW", function () {
      if (!dsState) return;
      dsState.w = Number(this.value);
      dpVal("dpWV", dsState.w === 100 ? "خودکار" : dsState.w + "%");
      updateDesignLive();
    });
    dp("dpH", function () {
      if (!dsState) return;
      dsState.h = Number(this.value);
      dpVal("dpHV", dsState.h ? dsState.h + "px" : "خودکار");
      updateDesignLive();
    });
    dp("dpRadius", function () {
      if (!dsState) return;
      dsState.radius = Number(this.value);
      dpVal("dpRadiusV", dsState.radius + "px");
      updateDesignLive();
    });
    dp("dpPad", function () {
      if (!dsState) return;
      dsState.pad = Number(this.value);
      dpVal("dpPadV", dsState.pad + "px");
      updateDesignLive();
    });
    dp("dpBorderW", function () {
      if (!dsState) return;
      dsState.borderW = Number(this.value);
      dpVal("dpBorderWV", dsState.borderW + "px");
      updateDesignLive();
    });
    dp("dpBorderColor", function () {
      if (!dsState) return;
      dsState.borderColor = this.value;
      updateDesignLive();
    });
    dp("dpX", function () {
      if (!dsState) return;
      dsState.x = Number(this.value);
      dpVal("dpXV", dsState.x + "px");
      updateDesignLive();
    });
    dp("dpY", function () {
      if (!dsState) return;
      dsState.y = Number(this.value);
      dpVal("dpYV", dsState.y + "px");
      updateDesignLive();
    });
    dp("dpFontSize", function () {
      if (!dsState) return;
      dsState.fontSize = Number(this.value);
      dpVal("dpFontSizeV", dsState.fontSize + "px");
      updateDesignLive();
    });
    dp("dpLineH", function () {
      if (!dsState) return;
      dsState.lh = (Number(this.value) || 0) / 100;
      dpVal("dpLineHV", dsState.lh ? String(dsState.lh) : "خودکار");
      updateDesignLive();
    });
    dp("dpWeight", function () {
      if (!dsState) return;
      dsState.weight = this.value;
      updateDesignLive();
    });
    dp("dpFont", function () {
      if (!dsState) return;
      if (this.value === "custom") {
        if (!getSettings().fontFile) {
          toast("پہلے سیٹنگز → فونٹ ڈیزائن میں فونٹ اپ لوڈ کریں!");
          this.value = dsState.family && dsState.family.indexOf("OwnerCustomFont") !== -1 ? "custom" : "";
          return;
        }
        dsState.family = ownerFontFamily();
      } else {
        dsState.family = this.value;
      }
      updateDesignLive();
    });
    dp("dpColor", function () {
      if (!dsState) return;
      dsState.color = this.value;
      updateDesignLive();
    });
    dp("dpBg", function () {
      if (!dsState) return;
      dsState.bg = this.value;
      updateDesignLive();
    });

    on($("dpAlignR"), "click", function () { if (dsState) { dsState.align = "right"; updateDesignLive(); } });
    on($("dpAlignC"), "click", function () { if (dsState) { dsState.align = "center"; updateDesignLive(); } });
    on($("dpAlignL"), "click", function () { if (dsState) { dsState.align = "left"; updateDesignLive(); } });
    on($("dpOrderUp"), "click", function () {
      if (!dsState) return;
      dsState.order = (dsState.order || 0) - 1;
      updateDesignLive();
      toast("⬆️ ترتیب اوپر ہو گئی");
    });
    on($("dpOrderDown"), "click", function () {
      if (!dsState) return;
      dsState.order = (dsState.order || 0) + 1;
      updateDesignLive();
      toast("⬇️ ترتیب نیچے ہو گئی");
    });
    on($("dpParent"), "click", function () {
      if (dsSelected && dsSelected.parentElement && dsSelected.parentElement !== document.body) {
        selectDesignEl(dsSelected.parentElement);
      }
    });
    on($("dpExact"), "click", function () {
      if (lastRawTarget && lastRawTarget.nodeType === 1) selectDesignEl(lastRawTarget);
    });
    on($("dpReset"), "click", function () {
      if (!dsSelected || !dsPathSel) return;
      dsState = defaultDesignState();
      dsSelected.style.cssText = "";
      dsSelected.style.display = "";
      pendingDesign[dsPathSel] = { css: "", hidden: false, deleted: false, label: dsLabel(dsSelected) };
      fillDesignPanel();
      renderHiddenList();
      toast("↩️ یہ عنصر ڈیفالٹ پر آ گیا — ✅ محفوظ کریں دبائیں");
    });
    on($("dpHide"), "click", function () {
      if (!dsState) return;
      dsState.hidden = !dsState.hidden;
      dsState.deleted = false;
      updateDesignLive();
      if (dsState.hidden) {
        toast("🙈 چھپا دیا گیا — نیچے کی فہرست سے واپس لایا جا سکتا ہے");
        clearDesignSelection();
      }
    });
    on($("dpDelete"), "click", function () {
      if (!dsState) return;
      dsState.hidden = true;
      dsState.deleted = true;
      updateDesignLive();
      toast("🗑️ حذف کر دیا گیا — گاہکوں کو نظر نہیں آئے گا (واپس لانا ہو تو نیچے سے)");
      clearDesignSelection();
    });
    on($("dpClose"), "click", function () {
      var p = $("designPanel");
      if (p) p.hidden = true;
    });

    /* ---- ڈیزائن پینل کو کھینچ کر سکرین پر کہیں بھی رکھیں (جگہ محفوظ رہے گی) ---- */
    (function wirePanelDrag() {
      var panel = $("designPanel");
      var head = $("dpHead");
      if (!panel || !head) return;
      var dragging = false, offX = 0, offY = 0;

      head.addEventListener("pointerdown", function (e) {
        if (e.target.closest("button")) return; /* بٹنز پر کھینچ نہیں ہوگا */
        var r = panel.getBoundingClientRect();
        offX = e.clientX - r.left;
        offY = e.clientY - r.top;
        dragging = true;
        panel.classList.add("dragging");
        if (head.setPointerCapture) { try { head.setPointerCapture(e.pointerId); } catch (err) {} }
        e.preventDefault();
      });

      head.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        var w = panel.offsetWidth, h = panel.offsetHeight;
        var vw = window.innerWidth, vh = window.innerHeight;
        var left = e.clientX - offX;
        var top = e.clientY - offY;
        /* پینل ہمیشہ مکمل طور پر سکرین کے اندر رہے — ہر بٹن قابلِ رسائی */
        left = Math.max(0, Math.min(left, Math.max(0, vw - w)));
        top = Math.max(0, Math.min(top, vh - 60));
        panel.style.left = left + "px";
        panel.style.top = top + "px";
      });

      function endDrag() {
        if (!dragging) return;
        dragging = false;
        panel.classList.remove("dragging");
        var r = panel.getBoundingClientRect();
        lsSet(LS_PANEL_POS, { left: Math.round(r.left), top: Math.round(r.top) });
      }
      head.addEventListener("pointerup", endDrag);
      head.addEventListener("pointercancel", endDrag);

      on($("dpPosReset"), "click", function () {
        panel.style.left = "";
        panel.style.top = "";
        lsSet(LS_PANEL_POS, null);
        toast("📍 پینل واپس اپنی ڈیفالٹ جگہ پر۔");
      });

      /* سکرین کا سائز بدلے تو پینل سکرین سے باہر نہ نکلے */
      window.addEventListener("resize", function () {
        if (panel.hidden) return;
        var r = panel.getBoundingClientRect();
        var w = panel.offsetWidth;
        var left = Math.max(0, Math.min(r.left, Math.max(0, window.innerWidth - w)));
        var top = Math.max(0, Math.min(r.top, window.innerHeight - 60));
        panel.style.left = left + "px";
        panel.style.top = top + "px";
      });
    })();
    on($("dpHiddenList"), "click", function (e) {
      var b = e.target.closest("[data-ds-restore]");
      if (b) restoreDesignEl(b.getAttribute("data-ds-restore"));
    });
    on($("dpEditText"), "click", startLineEdit);
    on($("dpLines"), "click", function (e) {
      var b = e.target.closest("[data-ds-line]");
      if (!b || !dsSelected) return;
      var idx = Number(b.getAttribute("data-ds-line"));
      var kid = dsSelected.children[idx];
      if (kid) selectDesignEl(kid);
    });
    dp("setLineH", function () {
      if ($("setLineHVal")) $("setLineHVal").textContent = String((Number(this.value) || 170) / 100);
    });

    /* ---- خاص مواقع کی تصاویر ---- */
    on($("occAdd"), "click", occasionsAdd);
    on($("occList"), "click", function (e) {
      var ed = e.target.closest("[data-occedit]");
      if (ed) { occasionsRename(ed.getAttribute("data-occedit")); return; }
      var dl = e.target.closest("[data-occdel]");
      if (dl) occasionsDelete(dl.getAttribute("data-occdel"));
    });
    on($("occGrid"), "click", function (e) {
      if (editModeOn) return; // ایڈٹ موڈ میں بڑی شکل نہ کھلے
      var card = e.target.closest("[data-occ-open]");
      if (card) openOccasion(card.getAttribute("data-occ-open"));
    });
    on($("occLbClose"), "click", closeOccasion);
    on($("occLightbox"), "click", function (e) {
      if (e.target === this || e.target === $("lbStage") || e.target === $("lbTopbar")) closeOccasion();
    });

    /* ---- ڈیلر شپ کارڈز ---- */
    on($("dlrAdd"), "click", dealersSave);
    on($("dlrCancel"), "click", function () {
      resetDealerForm();
      toast("✖ ایڈٹ منسوخ۔");
    });
    on($("dlrList"), "click", function (e) {
      var ed = e.target.closest("[data-dlredit]");
      if (ed) { dealersEdit(ed.getAttribute("data-dlredit")); return; }
      var dl = e.target.closest("[data-dlrdel]");
      if (dl) dealersDelete(dl.getAttribute("data-dlrdel"));
    });

    /* ---- کیٹیگری کارڈز ---- */
    on($("catAdd"), "click", categoriesAdd);
    on($("catList"), "click", function (e) {
      var ed = e.target.closest("[data-catedit]");
      if (ed) { categoriesEdit(ed.getAttribute("data-catedit")); return; }
      var dl = e.target.closest("[data-catdel]");
      if (dl) categoriesDelete(dl.getAttribute("data-catdel"));
    });

    /* ---- ہیرو بیک گراؤنڈ ---- */
    dp2("heroBgOp", function () {
      if ($("heroBgOpVal")) $("heroBgOpVal").textContent = this.value + "%";
    });
    on($("heroBgSave"), "click", function () {
      var session = getSession();
      if (!session || session.role !== "owner") { toast("یہ صرف اونر کے لیے ہے!"); return; }
      var url = $("heroBgURL").value.trim();
      var file = $("heroBgFile").files[0];
      var op = Number($("heroBgOp").value) || 35;
      function commit(img) {
        var s = getSettings();
        if (img) s.heroBg = img;
        else if (url) s.heroBg = url;
        s.heroBgOpacity = op;
        saveSettings(s);
        applySettings();
        fillSettingsForm();
        toast(s.heroBg ? "🖼️ ہیرو بیک گراؤنڈ لگا دیا گیا۔" : "کوئی تصویر نہیں دی گئی — موجودہ برقرار ہے۔");
      }
      if (file) {
        resizeImage(file, function (d) { if (d === null) return; commit(d); });
      } else {
        commit("");
      }
    });
    on($("heroBgRemove"), "click", function () {
      var s = getSettings();
      s.heroBg = "";
      saveSettings(s);
      applySettings();
      fillSettingsForm();
      toast("🗑 بیک گراؤنڈ ہٹا دیا گیا۔");
    });

    /* ---- عام لائٹ باکس: کہیں بھی تصویر پر کلک → بڑی شکل (اینیمیشن کے ساتھ) ---- */
    document.addEventListener("click", function (e) {
      if (editModeOn) return; /* ایڈٹ موڈ میں نہ کھلے */
      if (e.target.closest("#editBar") || e.target.closest("#designPanel")) return;
      var img = e.target.closest("img");
      if (!img) return;
      var host = img.closest(".product-media, .dlr-media"); /* مواقع کی تصاویر اپنا الگ ہینڈلر رکھتی ہیں */
      if (!host) return;
      if (!img.getAttribute("src")) return;
      var title = img.alt || "";
      var prod = host.closest(".product-card");
      if (prod) {
        var pid = prod.getAttribute("data-pid");
        var p = getProducts().find(function (x) { return x.id === pid; });
        if (p) title = p.name;
      }
      var dlr = host.closest(".dlr-card");
      if (dlr) {
        var did = dlr.getAttribute("data-did");
        var d = getDealers().find(function (x) { return x.id === did; });
        if (d) title = d.title;
      }
      openLightbox(img.getAttribute("src"), title);
    });

    /* ---- فونٹ ڈیزائن (سیٹنگز) ---- */
    dp2("setFontSize", function () {
      if ($("setFontVal")) $("setFontVal").textContent = this.value + "px";
    });
    function dp2(id, fn) {
      var el = $(id);
      if (el) el.addEventListener("input", fn);
    }
    on($("setFontFile"), "change", function () {
      var f = this.files && this.files[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) {
        toast("فائل بہت بڑی ہے — 2MB سے کم کی فائل منتخب کریں!");
        this.value = "";
        return;
      }
      var rd = new FileReader();
      rd.onload = function () {
        pendingFontFile = { data: rd.result, name: f.name };
        if ($("fontFileInfo")) {
          $("fontFileInfo").textContent = "✅ " + f.name + " (" +
            Math.round(f.size / 1024) + "KB) منتخب ہے — اب \"💾 تمام تبدیلیاں محفوظ کریں\" دبائیں۔";
        }
        if ($("setFontFamily")) $("setFontFamily").value = "custom";
      };
      rd.readAsDataURL(f);
    });
    on($("setFontRemove"), "click", function () {
      var st = getSettings();
      st.fontFile = "";
      st.fontFileName = "";
      if (st.fontFamily === "custom" || (st.fontFamily || "").indexOf("OwnerCustomFont") !== -1) {
        st.fontFamily = defaultSettings().fontFamily;
      }
      saveSettings(st);
      applySettings();
      fillSettingsForm();
      toast("🗑 اپ لوڈ شدہ فونٹ ہٹا دی گئی۔");
    });

    on($("staffLogout"), "click", logout);
    on($("ownerLogout"), "click", logout);

    /* Owner: approve / reject */
    on($("pendingList"), "click", function (e) {
      var a = e.target.closest("[data-approve]");
      if (a) { approveRequest(a.getAttribute("data-approve")); return; }
      var r = e.target.closest("[data-reject]");
      if (r) rejectRequest(r.getAttribute("data-reject"));
    });

    /* Owner: chart range */
    document.querySelectorAll("[data-range]").forEach(function (btn) {
      on(btn, "click", function () {
        document.querySelectorAll("[data-range]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        drawTrafficChart(btn.getAttribute("data-range"));
      });
    });

    /* Owner: logo */
    on($("logoForm"), "submit", handleLogoSubmit);
    on($("logoReset"), "click", resetLogo);
    on($("logoEdit"), "click", function () {
      var current = $("brandLogo") ? $("brandLogo").getAttribute("src") : "assets/logo.jpeg";
      openImageEditor({
        src: current,
        title: "لوگو",
        onSave: function (data) {
          lsSet(LS_LOGO, data);
          applyLogo(data);
          toast("✅ نیا لوگو محفوظ ہو گیا!");
        }
      });
    });
    on($("heroBgEdit"), "click", function () {
      var s = getSettings();
      if (!s.heroBg) { toast("پہلے بیک گراؤنڈ لگائیں!"); return; }
      openImageEditor({
        src: s.heroBg,
        title: "ہیرو بیک گراؤنڈ",
        onSave: function (data) {
          var st = getSettings();
          st.heroBg = data;
          saveSettings(st);
          applySettings();
          fillSettingsForm();
          toast("✅ بیک گراؤنڈ اپ ڈیٹ ہو گیا۔");
        }
      });
    });
    on($("editImageAdjust"), "click", function () {
      var prev = $("editPreview") ? $("editPreview").querySelector("img") : null;
      var src = editPendingImage || (prev && prev.getAttribute("src")) || "";
      if (!src) { toast("پہلے تصویر اپ لوڈ یا لنک دیں!"); return; }
      openImageEditor({
        src: src,
        title: $("editName") ? $("editName").value : "پروڈکٹ",
        onSave: function (data) {
          editPendingImage = data;
          fillEditPreview(data);
        }
      });
    });

    /* Feedback */
    on($("feedbackForm"), "submit", submitFeedback);

    /* Contact numbers popup */
    document.querySelectorAll(".contact-num").forEach(function (numEl) {
      on(numEl, "click", function (e) { showNumberPopup(numEl, e); });
    });
    on($("numPopClose"), "click", function () { $("numPop").hidden = true; });
    document.addEventListener("click", function (e) {
      var pop = $("numPop");
      if (!pop.hidden && !pop.contains(e.target) && !e.target.closest(".contact-num")) {
        pop.hidden = true;
      }
    });

    /* Year */
    var yearEl = $("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    initMotion();
  }

  function syncChips() {
    document.querySelectorAll("#filterBar .chip").forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-cat") === activeCat);
    });
    document.querySelectorAll(".category-card").forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-cat") === activeCat);
    });
  }

  /* ========================= 🔀 ترتیب / Drag & Drop (Owner) ========================= */
  var LS_ORDER = "ues_order_v1";
  var ordSelected = null;

  function getOrder() {
    var o = lsGet(LS_ORDER, null);
    return o && typeof o === "object" ? o : {};
  }
  function saveOrder(o) { lsSet(LS_ORDER, o); }

  function applyOrder() {
    var o = getOrder();
    var main = document.querySelector("main");
    if (main) {
      var secs = Array.prototype.slice.call(main.children).filter(function (s) {
        return s.tagName === "SECTION" && s.id;
      });
      if (secs.length) {
        var byId = {};
        secs.forEach(function (s) { byId[s.id] = s; });
        var ordered = [];
        (Array.isArray(o.__sections) ? o.__sections : []).forEach(function (id) {
          if (byId[id] && ordered.indexOf(byId[id]) === -1) ordered.push(byId[id]);
        });
        secs.forEach(function (s) { if (ordered.indexOf(s) === -1) ordered.push(s); });
        var same = ordered.every(function (s, i) { return main.children[i] === s; });
        if (!same) ordered.forEach(function (s) { main.appendChild(s); });
      }
    }
    document.querySelectorAll("[data-ordtype]").forEach(function (box) {
      var list = o[box.getAttribute("data-ordtype")];
      if (!Array.isArray(list) || !list.length) return;
      var kids = Array.prototype.slice.call(box.children);
      var map = {};
      kids.forEach(function (c) {
        var k = c.getAttribute("data-ordkey");
        if (k) map[k] = c;
      });
      var ordered = [];
      list.forEach(function (k) {
        if (map[k] && ordered.indexOf(map[k]) === -1) ordered.push(map[k]);
      });
      kids.forEach(function (c) { if (ordered.indexOf(c) === -1) ordered.push(c); });
      var same = ordered.every(function (c, i) { return box.children[i] === c; });
      if (!same) ordered.forEach(function (c) { box.appendChild(c); });
    });
  }

  function captureOrder() {
    var o = getOrder();
    var main = document.querySelector("main");
    if (main) {
      o.__sections = Array.prototype.slice.call(main.children)
        .filter(function (s) { return s.tagName === "SECTION" && s.id; })
        .map(function (s) { return s.id; });
    }
    document.querySelectorAll("[data-ordtype]").forEach(function (box) {
      o[box.getAttribute("data-ordtype")] = Array.prototype.slice.call(box.children)
        .map(function (c) { return c.getAttribute("data-ordkey"); })
        .filter(Boolean);
    });
    saveOrder(o);
  }

  function arrangeItemFrom(t) {
    if (!t || !t.closest) return null;
    var card = t.closest("[data-ordkey]");
    if (card) return card;
    return t.closest("main > section[id]");
  }

  function arrangeCandidateAt(x, y, item) {
    var el = document.elementFromPoint(x, y);
    if (!el || !el.closest) return null;
    if (item.tagName === "SECTION") return el.closest("main > section[id]");
    var card = el.closest("[data-ordkey]");
    return card && card.parentElement === item.parentElement ? card : null;
  }

  function arrangeInsert(item, target, cx, cy) {
    if (!target || target === item || !target.parentElement) return;
    var rect = target.getBoundingClientRect();
    var sameRow = Math.abs(cy - (rect.top + rect.height / 2)) < rect.height * 0.45;
    var after = sameRow ? (cx < rect.left + rect.width / 2) : (cy > rect.top + rect.height / 2);
    if (after) {
      if (target.nextElementSibling !== item) target.parentElement.insertBefore(item, target.nextElementSibling);
    } else if (target.previousElementSibling !== item) {
      target.parentElement.insertBefore(item, target);
    }
  }

  function clearArrangeSelection() {
    document.querySelectorAll(".ord-selected").forEach(function (el) {
      el.classList.remove("ord-selected");
    });
    ordSelected = null;
    var lab = $("arrangeLabel");
    if (lab) lab.textContent = "کسی سیکشن یا کارڈ پر کلک کر کے منتخب کریں";
  }

  function arrangeLabelFor(el) {
    if (el.tagName === "SECTION") {
      var h = el.querySelector("h1, h2, h3");
      if (h && h.textContent.trim()) return h.textContent.trim().slice(0, 36);
      return "#" + el.id;
    }
    var t = el.querySelector(".product-name, .occ-title, .dlr-title, .cat-name, .policy-title, h3, strong");
    var txt = t ? t.textContent.trim() : el.textContent.trim();
    return (txt || "کارڈ").slice(0, 36);
  }

  function selectArrangeEl(el) {
    if (ordSelected === el) return;
    clearArrangeSelection();
    ordSelected = el;
    el.classList.add("ord-selected");
    var lab = $("arrangeLabel");
    if (lab) lab.textContent = "منتخب: " + arrangeLabelFor(el);
  }

  function isArrangableSibling(sib, item) {
    if (item.tagName === "SECTION") return sib.tagName === "SECTION" && !!sib.id;
    return sib.hasAttribute && sib.hasAttribute("data-ordkey");
  }

  function arrangeMove(dir) {
    if (!ordSelected) { toast("پہلے کسی سیکشن یا کارڈ پر کلک کر کے منتخب کریں!"); return; }
    var sib = dir < 0 ? ordSelected.previousElementSibling : ordSelected.nextElementSibling;
    while (sib && !isArrangableSibling(sib, ordSelected)) {
      sib = dir < 0 ? sib.previousElementSibling : sib.nextElementSibling;
    }
    if (!sib) {
      toast(dir < 0 ? "یہ پہلے ہی سب سے اوپر ہے۔" : "یہ پہلے ہی سب سے نیچے ہے۔");
      return;
    }
    if (dir < 0) ordSelected.parentElement.insertBefore(ordSelected, sib);
    else ordSelected.parentElement.insertBefore(sib, ordSelected);
    captureOrder();
    toast(dir < 0 ? "⬆️ اوپر کر دیا گیا — محفوظ ہے" : "⬇️ نیچے کر دیا گیا — محفوظ ہے");
  }

  function wireArrange() {
    on($("arrangeUp"), "click", function () { arrangeMove(-1); });
    on($("arrangeDown"), "click", function () { arrangeMove(1); });

    /* ترتیب موڈ میں عام بٹن/لنک کام نہ کریں تاکہ غلطی سے آرڈر نہ ہو جائے */
    document.addEventListener("click", function (e) {
      if (!arrangeModeOn) return;
      if (!e.target.closest) return;
      if (e.target.closest("#editBar") || e.target.closest("#designPanel") ||
          e.target.closest(".modal") || e.target.closest(".occ-lightbox") ||
          e.target.closest("#cartDrawer") || e.target.closest("#overlay")) return;
      e.preventDefault();
      e.stopPropagation();
    }, true);

    document.addEventListener("pointerdown", function (e) {
      if (!arrangeModeOn || !editModeOn) return;
      if (typeof e.button === "number" && e.button !== 0) return;
      if (!e.target.closest) return;
      if (e.target.closest("#editBar") || e.target.closest("#designPanel") ||
          e.target.closest(".modal") || e.target.closest(".occ-lightbox")) return;
      var item = arrangeItemFrom(e.target);
      if (!item) return;
      selectArrangeEl(item);

      var startX = e.clientX, startY = e.clientY, moved = false;
      item.classList.add("ord-armed");

      function move(ev) {
        var dx = ev.clientX - startX, dy = ev.clientY - startY;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return;
        if (!moved) {
          moved = true;
          item.classList.add("ord-dragging");
          document.body.classList.add("ord-drag-active");
        }
        if (ev.cancelable) ev.preventDefault();
        var cand = arrangeCandidateAt(ev.clientX, ev.clientY, item);
        if (cand) arrangeInsert(item, cand, ev.clientX, ev.clientY);
        if (ev.clientY < 80) window.scrollBy(0, -14);
        else if (ev.clientY > window.innerHeight - 80) window.scrollBy(0, 14);
      }
      function up() {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
        document.removeEventListener("pointercancel", up);
        item.classList.remove("ord-armed", "ord-dragging");
        document.body.classList.remove("ord-drag-active");
        if (moved) {
          captureOrder();
          toast("✅ ترتیب بدل گئی اور محفوظ ہو گئی");
        }
      }
      document.addEventListener("pointermove", move, { passive: false });
      document.addEventListener("pointerup", up);
      document.addEventListener("pointercancel", up);
    }, { passive: false });
  }

  /* ========================= 🎨 تصویر ایڈیٹر ========================= */
  var ieState = {
    src: "", img: null, title: "", onSave: null,
    zoom: 100, rot: 0, x: 0, y: 0,
    bright: 100, contrast: 100, sat: 100, ratio: 0
  };

  function ieDims() {
    var img = ieState.img;
    var maxSide = 900;
    var sw = img ? (img.naturalWidth || img.width) : 1200;
    var sh = img ? (img.naturalHeight || img.height) : 900;
    var ar = ieState.ratio ? ieState.ratio : (sw / sh);
    var w, h;
    if (ar >= 1) { w = maxSide; h = Math.max(1, Math.round(maxSide / ar)); }
    else { h = maxSide; w = Math.max(1, Math.round(maxSide * ar)); }
    return { w: w, h: h };
  }

  function ieDraw() {
    var canvas = $("ieCanvas");
    if (!canvas) return;
    var d = ieDims();
    if (canvas.width !== d.w) canvas.width = d.w;
    if (canvas.height !== d.h) canvas.height = d.h;
    var ctx = canvas.getContext("2d");
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, d.w, d.h);
    var img = ieState.img;
    if (img) {
      var rad = (ieState.rot || 0) * Math.PI / 180;
      var sw = img.naturalWidth || img.width;
      var sh = img.naturalHeight || img.height;
      var bw = Math.abs(sw * Math.cos(rad)) + Math.abs(sh * Math.sin(rad));
      var bh = Math.abs(sw * Math.sin(rad)) + Math.abs(sh * Math.cos(rad));
      var base = Math.max(d.w / bw, d.h / bh);
      var s = base * (ieState.zoom / 100);
      ctx.translate(
        d.w / 2 + (ieState.x / 100) * (d.w / 2),
        d.h / 2 + (ieState.y / 100) * (d.h / 2)
      );
      ctx.rotate(rad);
      ctx.scale(s, s);
      try {
        ctx.filter = "brightness(" + ieState.bright + "%) contrast(" + ieState.contrast +
          "%) saturate(" + ieState.sat + "%)";
      } catch (err) { /* پرانے براؤزر */ }
      ctx.drawImage(img, -sw / 2, -sh / 2);
    }
    ctx.restore();
  }

  function ieSyncControls() {
    var map = [
      ["ieZoom", ieState.zoom, "ieZoomV", "%"],
      ["ieRotate", ieState.rot, "ieRotateV", "°"],
      ["ieX", ieState.x, "ieXV", ""],
      ["ieY", ieState.y, "ieYV", ""],
      ["ieBright", ieState.bright, "ieBrightV", "%"],
      ["ieContrast", ieState.contrast, "ieContrastV", "%"],
      ["ieSat", ieState.sat, "ieSatV", "%"]
    ];
    map.forEach(function (row) {
      var input = $(row[0]), out = $(row[2]);
      if (input) input.value = row[1];
      if (out) out.textContent = row[1] + row[3];
    });
    var ratios = $("ieRatios");
    if (ratios) {
      var key = String(ieState.ratio || "free");
      ratios.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-ratio") === key);
      });
    }
  }

  function ieReset() {
    ieState.zoom = 100;
    ieState.rot = 0;
    ieState.x = 0;
    ieState.y = 0;
    ieState.bright = 100;
    ieState.contrast = 100;
    ieState.sat = 100;
    ieSyncControls();
    ieDraw();
  }

  function ieLoadSrc(src) {
    if (!src) return;
    var img = new Image();
    img.onload = function () {
      ieState.img = img;
      ieState.ratio = 0;
      ieReset();
      var drop = $("ieDrop");
      if (drop) drop.hidden = true;
      toast("🖼️ تصویر لوڈ ہو گئی — ایڈٹ کریں");
    };
    img.onerror = function () { toast("تصویر لوڈ نہیں ہو سکی — دوسری فائل آزمائیں۔"); };
    img.src = src;
  }

  function ieHandleFile(file) {
    if (!file) return;
    if (file.type && file.type.indexOf("image/") !== 0) {
      toast("براہِ کرم تصویر کی فائل منتخب کریں!");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast("تصویر 8MB سے چھوٹی ہونی چاہیے!");
      return;
    }
    var rd = new FileReader();
    rd.onerror = function () { toast("فائل پڑھی نہیں جا سکی۔"); };
    rd.onload = function (ev) { ieLoadSrc(ev.target.result); };
    rd.readAsDataURL(file);
  }

  function openImageEditor(opts) {
    opts = opts || {};
    ieState = {
      src: opts.src || "", img: null, title: opts.title || "", onSave: opts.onSave || null,
      zoom: 100, rot: 0, x: 0, y: 0, bright: 100, contrast: 100, sat: 100, ratio: 0
    };
    var t = $("ieTitle");
    if (t) t.textContent = "🎨 " + (opts.title ? opts.title + " — تصویر ایڈٹ کریں" : "تصویر ایڈٹ کریں");
    if ($("ieFile")) $("ieFile").value = "";
    var drop = $("ieDrop");
    if (drop) drop.hidden = !!opts.src;
    ieSyncControls();
    if (opts.src) ieLoadSrc(opts.src);
    else { ieDraw(); }
    openModal("imgEditorModal");
  }

  function ieSave() {
    if (!ieState.img) { toast("پہلے تصویر اپ لوڈ یا منتخب کریں!"); return; }
    var canvas = $("ieCanvas");
    if (!canvas) return;
    var out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;
    var ctx = out.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0);
    var data;
    try {
      data = out.toDataURL("image/jpeg", 0.86);
    } catch (err) {
      toast("تصویر محفوظ نہیں ہو سکی — دوبارہ کوشش کریں۔");
      return;
    }
    var cb = ieState.onSave;
    closeModal("imgEditorModal");
    if (typeof cb === "function") cb(data);
    toast("✅ تصویر تیار ہے — اب تبدیلیاں محفوظ کریں");
  }

  function wireImageEditor() {
    on($("iePick"), "click", function (e) {
      e.stopPropagation();
      if ($("ieFile")) $("ieFile").click();
    });
    on($("ieFile"), "change", function () { ieHandleFile(this.files && this.files[0]); });

    var drop = $("ieDrop");
    if (drop) {
      on(drop, "click", function () { if ($("ieFile")) $("ieFile").click(); });
      ["dragenter", "dragover"].forEach(function (ev) {
        on(drop, ev, function (e) {
          e.preventDefault();
          e.stopPropagation();
          drop.classList.add("drag-over");
        });
      });
      ["dragleave", "drop"].forEach(function (ev) {
        on(drop, ev, function (e) {
          e.preventDefault();
          e.stopPropagation();
          drop.classList.remove("drag-over");
        });
      });
      on(drop, "drop", function (e) {
        var dt = e.dataTransfer;
        if (dt && dt.files && dt.files[0]) ieHandleFile(dt.files[0]);
      });
    }

    var ratios = $("ieRatios");
    if (ratios) {
      on(ratios, "click", function (e) {
        var b = e.target.closest("button[data-ratio]");
        if (!b) return;
        var v = b.getAttribute("data-ratio");
        ieState.ratio = v === "free" ? 0 : Number(v);
        ieSyncControls();
        ieDraw();
      });
    }

    function bindRange(id, key, suffix) {
      var el = $(id);
      if (!el) return;
      el.addEventListener("input", function () {
        ieState[key] = Number(this.value);
        var out = $(id + "V");
        if (out) out.textContent = this.value + (suffix || "");
        ieDraw();
      });
    }
    bindRange("ieZoom", "zoom", "%");
    bindRange("ieRotate", "rot", "°");
    bindRange("ieX", "x", "");
    bindRange("ieY", "y", "");
    bindRange("ieBright", "bright", "%");
    bindRange("ieContrast", "contrast", "%");
    bindRange("ieSat", "sat", "%");

    on($("ieZoomInBtn"), "click", function () {
      ieState.zoom = Math.min(300, ieState.zoom + 15); ieSyncControls(); ieDraw();
    });
    on($("ieZoomOutBtn"), "click", function () {
      ieState.zoom = Math.max(100, ieState.zoom - 15); ieSyncControls(); ieDraw();
    });
    on($("ieRotateBtn"), "click", function () {
      ieState.rot = ((ieState.rot + 90 + 180) % 360) - 180; ieSyncControls(); ieDraw();
    });
    on($("ieReset"), "click", ieReset);
    on($("ieSave"), "click", ieSave);

    /* کینوس پر گھسیٹ کر تصویر حرکت دیں */
    var canvas = $("ieCanvas");
    if (canvas) {
      var drag = null;
      canvas.addEventListener("pointerdown", function (e) {
        if (!ieState.img) return;
        drag = { x: e.clientX, y: e.clientY, bx: ieState.x, by: ieState.y };
        if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (err) {} }
      });
      canvas.addEventListener("pointermove", function (e) {
        if (!drag) return;
        var rect = canvas.getBoundingClientRect();
        var dx = ((e.clientX - drag.x) / Math.max(1, rect.width)) * 200;
        var dy = ((e.clientY - drag.y) / Math.max(1, rect.height)) * 200;
        ieState.x = Math.max(-100, Math.min(100, Math.round(drag.bx + dx)));
        ieState.y = Math.max(-100, Math.min(100, Math.round(drag.by + dy)));
        ieSyncControls();
        ieDraw();
      });
      function stopDrag() { drag = null; }
      canvas.addEventListener("pointerup", stopDrag);
      canvas.addEventListener("pointercancel", stopDrag);
    }
  }

  /* ========================= ✨ اینیمیشن / اسکرول / فلوٹنگ بٹن ========================= */
  function initMotion() {
    var revealEls = document.querySelectorAll("[data-reveal]");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    }

    var bar = $("scrollProgressBar");
    var topBtn = $("fabTop");
    function onScroll() {
      var h = document.documentElement;
      var y = window.pageYOffset || h.scrollTop || 0;
      var max = h.scrollHeight - h.clientHeight;
      if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
      if (topBtn) topBtn.classList.toggle("show", y > 520);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    on(topBtn, "click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    var flag = $("flagScene");
    if (flag) {
      function pulse() {
        flag.classList.remove("flag-pulse");
        void flag.offsetWidth;
        flag.classList.add("flag-pulse");
        toast("🇵🇰 پاکستان زندہ باد!");
      }
      on(flag, "click", pulse);
      on(flag, "keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pulse(); }
      });
    }
  }

  /* ========================= Init ========================= */
  function init() {
    getProducts(); // ensure defaults saved
    getSettings(); // ensure settings defaults saved
    applySettings();
    loadLogo();
    trackVisit();
    updateCartBadge();
    renderCart();
    renderCategories(); // ڈائنامک کیٹیگری کارڈز
    renderAllProducts();
    updateAuthUI();
    wireEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
