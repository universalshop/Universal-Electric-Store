/* =========================================================
   یونیورسل الیکٹرک سٹور — Universal Electric Store
   Complete JavaScript (HTML + CSS + JS only, no frameworks)
   ========================================================= */

(function () {
  "use strict";

  /* ========================= Constants ========================= */
  var LS_PRODUCTS = "ues_products_v1";
  var LS_REQUESTS = "ues_requests_v1";
  var LS_REQ_DONE = "ues_requests_done_v1"; /* فیصلہ شدہ درخواستوں کی شناخت — دوبارہ نہ آئیں */
  var LS_NOTIFS = "ues_notifications_v1"; /* فیصلے کی اطلاعات (ڈویلپر → مینیجر/سی ای او) */
  var LS_CART = "ues_cart_v1";
  var LS_TRAFFIC = "ues_traffic_v1";
  var LS_LOGO = "ues_logo_v1";
  var LS_SETTINGS = "ues_settings_v1";
  var SS_SESSION = "ues_session_v1";

  /* کلاؤڈ sync والی keys (اندازہ لگانے کے لیے — firebase-sync.js سے مطابقت) */
  var APP_SYNC_KEYS = [
    "ues_categories_v1", "ues_dealers_v1", "ues_design_v1", "ues_edits_v1",
    "ues_products_v1", "ues_settings_v1", "ues_texts_v1", "ues_orders_v1",
    "ues_custom_imgs_v1", "ues_occasions_v1", "ues_electricians_v1",
    "ues_catbars_v1", "ues_requests_v1", "ues_requests_done_v1",
    "ues_approved_total", "ues_notifications_v1", "ues_reactions_v1"
  ];
  var LS_REACTIONS = "ues_reactions_v1"; /* تمام کارڈز کے لائک/ڈس لائک شمار (کلاؤڈ sync) */
  var LS_MY_REACT = "ues_my_react_v1";   /* اس براؤزر کی اپنی رائے (دوسروں پر لاگو نہیں) */
  var APP_SYNC_MAX_BYTES = 960000;

  var MANAGER_NAME = "محمد صہیب جندران";

  var CAT_NAMES = {
    fans: "پنکھے",
    lights: "لائٹس",
    wiring: "وائرنگ",
    appliances: "ہوم اپلائنسز",
    switches: "سوئچز اور پلگ",
    cooling: "کولنگ"
  };

  /* Accounts — role based access (developer / CEO / manager only — اونر لاگ ان ختم) */
  var ACCOUNTS = [
    { user: "developer", pass: "Dev@2026", role: "owner", name: "ویب ڈویلپر — Syed Nain Alvi" },
    { user: "ceo", pass: "CEO@2026", role: "ceo", name: "چیف ایگزیکیوٹو: محمد ارشد جندران" },
    { user: "manager", pass: "Manager@2026", role: "manager", name: "مینیجر: محمد صہیب جندران" }
  ];

  /* ========================= سیٹنگز (Owner Settings) ========================= */
  function defaultSettings() {
    return {
      storeName: "یونیورسل الیکٹرک سٹور",
      heroTitle: "یونیورسل الیکٹرک سٹور میں خوش آمدید",
      heroHighlight: "ہمارے ہاں تمام برقی سامان <strong>تھوک اور پرچون</strong> دونوں پر دستیاب ہے۔",
      heroSub: "پنکھے، روشنی، تار کشی، گھریلو آلات اور تمام قسم کے برقی سامان — مناسب قیمت اور خالص معیار کے ساتھ۔",
      commission: "یہاں کسی بھی الیکٹریشن یا کاریگر کو <strong>کمیشن نہیں</strong> دی جاتی، تاکہ صارفین کو خالص اور سستا معیاری سامان براہِ راست مل سکے۔",
      chinaNote: "چائینہ سامان کی کوئی ضمانت نہیں ہے (چائینہ سامان پر کسی قسم کی وارنٹی یا گارنٹی لاگو نہیں ہوگی)۔",
      wholesale: "تمام برقی سامان تھوک اور پرچون دونوں پر دستیاب ہے — تھوک خریداری پر مزید خاص رعایت۔",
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
      colors: { navy: "#0a1733", blue: "#1d4ed8", amber: "#38bdf8", bg: "#f2f6fd" },
      paletteVersion: 3,
      passwords: { owner: "Dev@2026", ceo: "CEO@2026", manager: "Manager@2026" },
      hiddenSections: [],
      heroBg: "",
      heroBgOpacity: 35,
      fontFamily: '"Noto Nastaliq Urdu", "Noto Sans Arabic", serif',
      baseFontSize: 16,
      fontWeight: "400",
      lineHeight: 1.7,
      fontURL: "",
      fontFile: "",
      fontFileName: "",
      /* ہنگامی نوٹس (ویبسائٹ کھلنے سے پہلے) - تصاویر/ویڈیوز کی فہرست */
      emergencyEnabled: false,
      emergencyType: "image",
      emergencyImage: "",
      emergencyVideo: "",
      emergencyItems: []
    };
  }

  function getSettings() {
    var stored = lsGet(LS_SETTINGS, null);
    var def = defaultSettings();
    if (!stored) return def;
    /* پرانے رنگوں کو نئی نیوی بلو / رائل بلو / اسکائی بلو اسکیم میں بدلیں */
    if (Number(stored.paletteVersion || 0) < 3) {
      stored.colors = {
        navy: def.colors.navy,
        blue: def.colors.blue,
        amber: def.colors.amber,
        bg: def.colors.bg
      };
      stored.paletteVersion = 3;
    }
    // گہرے ڈیفالٹس کو مرج کرو
    Object.keys(def).forEach(function (k) {
      if (stored[k] === undefined || stored[k] === null) stored[k] = def[k];
    });
    /* پرانی غیر خالص اردو ڈیفالٹس کو نئی خالص اردو میں بدلیں (صفحے پر پرانے الفاظ رہے نہ جائیں) */
    var badWords = ["الیکٹرک سامان", "ہول سیل", "ریٹس پر", "لائٹس،", "ہوم اپلائنز", "آئٹمز", "کوئی گارنٹی"];
    ["heroHighlight", "heroSub", "chinaNote", "wholesale"].forEach(function (k) {
      var v = stored[k];
      if (typeof v === "string" && badWords.some(function (w) { return v.indexOf(w) !== -1; })) {
        stored[k] = def[k];
      }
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
    /* پرانا مالکان ڈیفالٹ پاس ورڈ تھا Owner@2026 — نئے ڈیفالٹ Dev@2026 سے ہم آہنگ کریں */
    if (stored.passwords && stored.passwords.owner === "Owner@2026") {
      stored.passwords.owner = "Dev@2026";
    }
    return stored;
  }

  function saveSettings(s) { return lsSet(LS_SETTINGS, s); }

  function setTxt(id, html) {
    var el = $(id);
    if (el) el.innerHTML = html;
  }

  /* ہیرو عنوان کو دو الگ لکیریں میں تبدیل کریں:
     لائن 1 = یونیورسل الیکٹرک سٹور / Universal Electric Store
     لائن 2 = میں خوش آمدید / Welcome to Our Store */
  function setHeroTitleTwoLines(full) {
    var ht = $("heroTitle");
    if (!ht) return;
    full = String(full || "").trim();
    if (!full) full = "یونیورسل الیکٹرک سٹور میں خوش آمدید";
    var l1 = "", l2 = "";
    var markers = ["میں خوش آمدید", "Welcome to Our Store"];
    var hit = -1;
    for (var i = 0; i < markers.length; i++) {
      var idx = full.lastIndexOf(markers[i]);
      if (idx > 0) { hit = idx; break; }
    }
    if (hit > 0) {
      l1 = full.slice(0, hit).trim();
      l2 = full.slice(hit).trim();
    } else {
      var sp = full.lastIndexOf(" ");
      if (sp > 0) { l1 = full.slice(0, sp).trim(); l2 = full.slice(sp + 1).trim(); }
      else { l1 = full; l2 = "میں خوش آمدید"; }
    }
    ht.innerHTML = '<span class="ues-title-l1">' + esc(l1) + '</span>' +
      '<span class="ues-title-l2">' + esc(l2) + '</span>';
  }

  /* مقامی وقت / تاریخ (گاہک کے موقع کے مطابق) */
  let appLang = "en";
  function isEN() { return appLang === "en"; }
  function setAppLang(l) { appLang = l; try { localStorage.setItem("ues_lang", l); } catch (e) {} }
  /* انگلش ڈیفالٹ — صفحہ کھلتے ہی انگریزی */
  setAppLang("en");
  function localDateStr() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function tickClock() {
    var el = $("liveClock");
    var host = $("heroClockTime");
    /* ہیرو میں ہی گھڑی — فٹر/آخری حصے سے کوئی گھڑی بالکل نہیں */
    if (!host) {
      var hc = $("heroClock");
      if (hc) {
        host = document.createElement("div");
        host.className = "hero-clock-time";
        host.id = "heroClockTime";
        hc.insertBefore(host, hc.firstChild);
      }
    }
    if (host && (!el || !host.contains(el))) {
      var span = document.createElement("span");
      span.id = "liveClock";
      host.appendChild(span);
      if (el && el.parentNode) el.parentNode.removeChild(el);
      el = span;
    }
    /* پرانی محفوظ ایڈٹس/کلاؤڈ ڈیٹا فٹر میں پرانی گھڑی بحال کر سکتے ہیں — ہٹا دیں */
    document.querySelectorAll("#liveClock").forEach(function (stray) {
      if (!host || !host.contains(stray)) {
        if (stray.parentNode) stray.parentNode.removeChild(stray);
      }
    });
    document.querySelectorAll(".footer-hours.live-clock").forEach(function (f) {
      if (f.parentNode) f.parentNode.removeChild(f);
    });
    if (!el || !host || !host.contains(el)) return;
    var d = new Date();
    var h24 = d.getHours();
    var isPM = h24 >= 12;
    /* صرف ہنگامہ: 12-گھنٹے کی وقت صفائی سے (AM/PM ہٹا کر) */
    var time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true })
      .replace(/\s*(AM|PM|am|pm|AM\.|PM\.)/i, "").trim();
    if (!time) time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    /* AM = سورج ☀️ SVG, PM = ہلال چاند 🌙 SVG */
    var sunSVG = '<svg viewBox="0 0 24 24" class="hc-svg hc-sun" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="1.6" x2="12" y2="4.4"/><line x1="12" y1="19.6" x2="12" y2="22.4"/><line x1="1.6" y1="12" x2="4.4" y2="12"/><line x1="19.6" y1="12" x2="22.4" y2="12"/><line x1="4.6" y1="4.6" x2="6.5" y2="6.5"/><line x1="17.5" y1="17.5" x2="19.4" y2="19.4"/><line x1="4.6" y1="19.4" x2="6.5" y2="17.5"/><line x1="17.5" y1="6.5" x2="19.4" y2="4.6"/></g></svg>';
    var moonSVG = '<svg viewBox="0 0 24 24" class="hc-svg hc-moon" aria-hidden="true"><path fill="currentColor" d="M20.6 14.2A8.8 8.8 0 0 1 9.8 3.4 9.2 9.2 0 1 0 20.6 14.2z"/></svg>';
    var iconEl = $("hcIcon");
    if (iconEl) iconEl.innerHTML = isPM ? moonSVG : sunSVG;
    var tEl = $("heroClockTime");
    if (tEl) {
      tEl.classList.toggle("is-pm", isPM);
      tEl.classList.toggle("is-am", !isPM);
    }
    if (el) {
      el.textContent = time + (isPM ? " PM" : " AM");
      el.setAttribute("dir", "ltr");
    }
    var dateEl = $("heroClockDate");
    if (dateEl) {
      var dateFmt = isEN()
        ? { weekday: "long", year: "numeric", month: "long", day: "numeric" }
        : { weekday: "long", year: "numeric", month: "long", day: "numeric", locale: "ur-PK" };
      try {
        dateEl.textContent = isEN()
          ? d.toLocaleDateString("en-US", dateFmt)
          : d.toLocaleDateString("ur-PK", dateFmt);
      } catch (e) {
        dateEl.textContent = d.toLocaleDateString();
      }
    }
  }
  window.setInterval(tickClock, 1000);

  /* اوقات + چھٹی/تہوار کا نشان — پیج ایڈٹس کے بعد دوبارہ بھی چلائیں */
  function updateHoursText() {
    var s = getSettings();
    var hoursText = $("hoursText");
    var todayStr = localDateStr();
    var isFestival = (s.festivals || []).indexOf(todayStr) !== -1;
    var closedNow = !!s.closed || isFestival;
    if (hoursText) {
      var enOpen = String(s.hoursOpen).replace("صبح", "AM").replace("رات", "PM");
      var enClose = String(s.hoursClose).replace("صبح", "AM").replace("رات", "PM");
      hoursText.textContent = isEN()
        ? ("Store hours: " + enOpen + " to " + enClose +
          (isFestival ? " — 🎉 Closed for festival today" : (closedNow ? " — ✖ Shop closed today" : "")))
        : ("دکان کے اوقات: " + s.hoursOpen + " سے " + s.hoursClose + " تک" +
          (isFestival ? " — 🎉 آج تہوار/چھٹی ہے" : (closedNow ? " — ✖ آج دکان بند ہے" : "")));
    }
    /* ہیرو کی گھڑی کے نیچے خوبصورت اوقات کی پٹی (آخری حصے سے ہٹا کر یہاں منتقل) */
    var heroHours = $("heroHours");
    if (heroHours) {
      var enOpen2 = String(s.hoursOpen).replace("صبح", "AM").replace("رات", "PM");
      var enClose2 = String(s.hoursClose).replace("صبح", "AM").replace("رات", "PM");
      heroHours.hidden = false;
      heroHours.textContent = isEN()
        ? ("🕐 " + enOpen2 + " → " + enClose2 +
          (isFestival ? " • 🎉 Closed today" : (closedNow ? " • ✖ Closed today" : "")))
        : ("🕐 " + s.hoursOpen + " سے " + s.hoursClose + " تک" +
          (isFestival ? " • 🎉 آج تہوار ہے" : (closedNow ? " • ✖ آج بند ہے" : "")));
      heroHours.classList.toggle("is-closed", closedNow);
    }
    var banner = $("closedBanner");
    if (banner) {
      banner.hidden = !closedNow;
      var bText = $("closedBannerText");
      if (bText) {
        bText.textContent = isEN()
          ? ((isFestival && s.closedNotice) ? s.closedNotice : (s.closedNotice || "Shop is closed today — please contact us later."))
          : ((isFestival && s.closedNotice) ? s.closedNotice : (s.closedNotice || "آج دکان بند ہے — براہِ کرم بعد میں رابطہ کریں۔"));
      }
    }
    updateHeroNotice(s, isFestival, closedNow);
    tickClock();
  }

  /* ہیرو کا "اہم ہدایات" باکس — انتظامیہ کی لکھی ہوئی تحریر فوراً لائیو، خالی ہو تو چھپ جائے */
  function updateHeroNotice(s, isFestival, closedNow) {
    var box = $("heroNotice");
    var body = $("heroNoticeBody");
    if (!box || !body) return;
    var lines = [];
    var manual = String(s.heroNotice || "").trim();
    if (manual) lines.push(manual);
    if (isFestival) {
      lines.push(isEN() ? "🎉 Today is a festival / holiday — shop closed." : "🎉 آج تہوار / چھٹی ہے — دکان بند ہے۔");
    } else if (closedNow && !manual) {
      lines.push(s.closedNotice || (isEN() ? "✖ Shop is closed today." : "✖ آج دکان بند ہے۔"));
    }
    if (!lines.length) { box.hidden = true; body.innerHTML = ""; return; }
    body.innerHTML = lines.map(function (t) { return '<div class="hn-line">' + esc(t) + "</div>"; }).join("");
    box.hidden = false;
  }

  /* ========================= Emergency Notice (images/videos before website opens) ========================= */
  var LS_EMG_SEEN = "ues_emg_seen_v1";
  var EMG_MAX_ITEMS = 8; /* زیادہ سے زیادہ ہنگامی تصاویر/ویڈیوز */
  /* وزٹر کی درخواست: لنک بند کر کے دوبارہ کھولنے پر ایمرجنسی فوٹو ایک بار نظر آئے۔
     "دیکھ لیا" کی یادداشت اسی ٹیب/وزٹ (session) تک محدود — localStorage میں مستقل نہیں رکھی جاتی،
     تاکہ اگلی بار لنک کھولنے پر کسٹمر کو فوٹو دوبارہ دکھے، اور اسی وزٹ میں ✕ کے بعد دوبارہ نہ آئے۔ */
  var emergencySeenMem = "";
  try { emergencySeenMem = sessionStorage.getItem(LS_EMG_SEEN) || ""; } catch (eEmgSeen) {}
  var emergencyShownSig = ""; /* اسی صفحے پر اس وقت کھلی ہوئی ہنگامی نوٹس کی شناخت */
  /* Save دبانے کے بعد اس ٹیب میں ہنگامی نوٹس دوبارہ نہ کھلے — صارف کی درخواست:
     "Save پر کلک کیا جائے تو صفحہ ہنگامی تصویر سے شروع نہ ہو"۔ نئے ٹیب/وزٹ پر
     ہنگامی نوٹس ویسے ہی لائیو رہے گی (صرف اسی ٹیب کے لیے روک، جہاں Save ہوا) */
  var emergencyHoldOff = false;
  try { emergencyHoldOff = sessionStorage.getItem("ues_emg_hold") === "1"; } catch (eEmgHold) {}
  var emergencyDraft = null; /* پینل میں زیرِ ترمیم فہرست */
  var emergencyActiveItems = []; /* اوورلے میں اس وقت دکھائی دے رہی فہرست */
  var emergencyIdx = 0;
  var emergencySlideTimer = null;
  /* ایمرجنسی کھلی ہونے پر پیچھے والی سائٹ سکرول نہ ہو — مگر سکرول کی جگہ بھی نہ بدلے (جھلملاہٹ/آٹو سکرول نہیں) */
  var emergencyScrollLocked = false;
  var emergencyLockY = 0;
  function lockEmergencyPageScroll() {
    if (emergencyScrollLocked) return;
    emergencyLockY = window.pageYOffset || document.documentElement.scrollTop || 0;
    emergencyScrollLocked = true;
    document.body.style.position = "fixed";
    document.body.style.top = (-emergencyLockY) + "px";
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
  }
  function unlockEmergencyPageScroll() {
    if (!emergencyScrollLocked) return;
    emergencyScrollLocked = false;
    var y = emergencyLockY;
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    /* فوری واپسی — smooth اسکرول/جھلملاہٹ نہیں */
    try { window.scrollTo({ top: y, left: 0, behavior: "instant" }); }
    catch (e) { window.scrollTo(0, y); }
  }

  function emergencyCloneItems(list) {
    var out = [];
    if (!Array.isArray(list)) return out;
    list.forEach(function (it) {
      if (!it || typeof it !== "object") return;
      var t = it.type === "video" ? "video" : (it.type === "image" ? "image" : "");
      var src = typeof it.src === "string" ? it.src.trim() : "";
      if (t && src) out.push({ type: t, src: src });
    });
    return out;
  }
  /* نئی فہرست (emergencyItems) — پرانے واحد تصویر/ویڈیو ڈیٹا کے ساتھ بھی مکمل مطابقت */
  function emergencyItemsFromSettings(s) {
    if (!s) s = getSettings();
    var arr = emergencyCloneItems(s.emergencyItems);
    if (arr.length) return arr;
    var type = s.emergencyType === "video" ? "video" : "image";
    var src = type === "video" ? (s.emergencyVideo || "") : (s.emergencyImage || "");
    return src ? [{ type: type, src: String(src) }] : [];
  }
  function emergencyDraftItems() {
    if (!Array.isArray(emergencyDraft)) emergencyDraft = emergencyItemsFromSettings(getSettings());
    return emergencyDraft;
  }
  function emergencyDataChars(list) {
    var n = 0;
    (list || []).forEach(function (it) { if (/^data:/i.test(it.src || "")) n += it.src.length; });
    return n;
  }
  /* کلاؤڈ payload کی باقی گنجائش — ہنگامی ایمبیڈ فائلیں اس حد میں رہیں تاکہ Save واقعی لائیو ہو */
  function emergencyEmbeddedRoom() {
    var cand = getSettings();
    cand.emergencyItems = [];
    cand.emergencyImage = "";
    cand.emergencyVideo = "";
    cand.emergencyType = "image";
    var base = estimateSyncBytes(cand);
    return Math.max(0, APP_SYNC_MAX_BYTES - base - 1500);
  }
  function emergencySignature(s) {
    if (!s) s = getSettings();
    var items = emergencyItemsFromSettings(s);
    if (!items.length) return "";
    var at = String(s.emergencyAt || "");
    /* ایک آئٹم کی شناخت پرانے فارمیٹ جیسی — پرانے وزٹرز کو یہی نوٹس دوبارہ نہ کھلے */
    if (items.length === 1) {
      var src = items[0].src;
      var midAt = Math.max(0, Math.floor(src.length / 2) - 16);
      return [items[0].type, src.length, src.slice(0, 48), src.slice(midAt, midAt + 32), src.slice(-48), at].join("|");
    }
    return ["multi", items.length, at].concat(items.map(function (it) {
      var v = it.src;
      var mid = Math.max(0, Math.floor(v.length / 2) - 8);
      return it.type + "," + v.length + "," + v.slice(0, 24) + "," + v.slice(mid, mid + 16) + "," + v.slice(-24);
    })).join("|");
  }
  function emergencySeenKey() {
    try {
      var v = sessionStorage.getItem(LS_EMG_SEEN);
      if (v) { emergencySeenMem = v; return v; }
    } catch (eEmgSeen2) {}
    return emergencySeenMem;
  }
  function markEmergencySeen(sig) {
    if (!sig) return;
    emergencySeenMem = sig;
    try { sessionStorage.setItem(LS_EMG_SEEN, sig); } catch (eEmgSeen3) {}
    try { localStorage.removeItem(LS_EMG_SEEN); } catch (eEmgSeen4) {} /* پرانی مستقل یادداشت ہٹائیں */
  }
  function clearEmergencySlideTimer() {
    if (emergencySlideTimer) {
      clearTimeout(emergencySlideTimer);
      emergencySlideTimer = null;
    }
  }
  function emergencyTypeValue() {
    var el = $("emergencyType");
    return (el && el.value === "video") ? "video" : "image";
  }
  function emergencyGo(delta) {
    if (emergencyActiveItems.length <= 1) return;
    emergencyIdx = (emergencyIdx + delta + emergencyActiveItems.length) % emergencyActiveItems.length;
    renderEmergencySlide();
  }
  /* اوورلے میں موجودہ آئٹم (تصویر/ویڈیو) دکھائیں — ایک سے زیادہ ہوں تو اگلا/پچھلا بٹن اور شمار */
  function renderEmergencySlide() {
    clearEmergencySlideTimer();
    var img = $("emergencyImg");
    var vid = $("emergencyVideo");
    var list = emergencyActiveItems;
    var item = list[emergencyIdx];
    var multi = list.length > 1;
    var prev = $("emergencyPrev");
    var next = $("emergencyNext");
    var counter = $("emergencyCounter");
    if (prev) prev.hidden = !multi;
    if (next) next.hidden = !multi;
    if (counter) {
      counter.hidden = !multi;
      counter.textContent = multi ? ((emergencyIdx + 1) + " / " + list.length) : "";
    }
    if (!item) return;
    if (item.type === "video") {
      if (img) { img.hidden = true; img.removeAttribute("src"); }
      if (vid) {
        vid.hidden = false;
        if ((vid.getAttribute("src") || "") !== item.src) vid.src = item.src;
        try { vid.load(); } catch (eEmgVid) {}
      }
    } else {
      if (vid) {
        try { vid.pause(); } catch (eEmgPause) {}
        vid.hidden = true;
        vid.removeAttribute("src");
        try { vid.load(); } catch (eEmgVid2) {}
      }
      if (img) { img.hidden = false; img.src = item.src; }
    }
    /* تصویر والے سلائیڈ خود بخود اگلے پر (6 سیکنڈ بعد) — ویڈیو ختم ہونے پر اگلا */
    if (multi && item.type === "image") {
      emergencySlideTimer = setTimeout(function () {
        emergencySlideTimer = null;
        var ov = $("emergencyOverlay");
        if (!ov || ov.hidden) return;
        emergencyGo(1);
      }, 6000);
    }
  }

  function applyEmergencyNotice() {
    var s = getSettings();
    var overlay = $("emergencyOverlay");
    var img = $("emergencyImg");
    var vid = $("emergencyVideo");
    if (!overlay) return;
    var items = emergencyItemsFromSettings(s);
    var emgSig = emergencySignature(s);
    /* ایک بار بند کرنے کے بعد اگلی بار اسی فہرست کا اوورلے نہ کھلے۔
       "دیکھ لیا گیا" صرف اس وقت محفوظ ہوتا ہے جب صارف اسے ✕ سے بند کرے —
       اس سے صفحہ خودبخود ری لوڈ ہونے پر تصاویر/ویڈیوز غائب نہیں ہوتیں۔ */
    var emgSeen = emergencySeenKey();
    /* ایڈٹ موڈ میں ہنگامی اوورلے نہ دکھائیں — ورنہ اسکرین پر چھپ کر ٹیکسٹ/تصویر ایڈٹ روک دیتا ہے
       اور Save کے بعد اوورلی فوری واپس نہ آئے (صارف کی درخواست) */
    var on = !!(s.emergencyEnabled && items.length) && !editModeOn && !emergencyHoldOff && emgSeen !== emgSig;

    if (!on) {
      emergencyShownSig = "";
      emergencyActiveItems = [];
      emergencyIdx = 0;
      clearEmergencySlideTimer();
      if (img) { img.hidden = true; img.removeAttribute("src"); }
      if (vid) { try { vid.pause(); } catch (eEmgP) {} vid.hidden = true; vid.removeAttribute("src"); try { vid.load(); } catch (eEmgL) {} }
      var p0 = $("emergencyPrev"), n0 = $("emergencyNext"), c0 = $("emergencyCounter");
      if (p0) p0.hidden = true;
      if (n0) n0.hidden = true;
      if (c0) c0.hidden = true;
      overlay.hidden = true;
      unlockEmergencyPageScroll();
      return;
    }

    /* یہی نوٹس پہلے سے کھلا ہے تو تصویر/ویڈیو دوبارہ لوڈ نہ کریں (فلیش نہ ہو) */
    if (emergencyShownSig === emgSig && !overlay.hidden) return;

    emergencyShownSig = emgSig;
    emergencyActiveItems = items;
    emergencyIdx = 0;
    overlay.hidden = false;
    /* پیچھے والی سائٹ سکرول نہیں ہوتی، مگر سکرول کی اصل جگہ محفوظ رہتی ہے */
    lockEmergencyPageScroll();
    renderEmergencySlide();
  }

  function renderEmergencyDraft() {
    var list = emergencyDraftItems();
    var en = isEN();
    var cnt = $("emergencyItemsCount");
    if (cnt) cnt.textContent = list.length + " / " + EMG_MAX_ITEMS;
    var prev = $("emergencyPreview");
    if (!prev) return;
    if (!list.length) {
      prev.innerHTML = '<div class="hec-empty" data-ur="ابھی کوئی تصویر یا ویڈیو شامل نہیں" data-en="No image or video added yet">' +
        (en ? "No image or video added yet" : "ابھی کوئی تصویر یا ویڈیو شامل نہیں") + '</div>';
      return;
    }
    prev.innerHTML = list.map(function (it, i) {
      var tagUr = it.type === "video" ? "🎬 ویڈیو" : "🖼️ تصویر";
      var tagEn = it.type === "video" ? "🎬 Video" : "🖼️ Image";
      var media = it.type === "video"
        ? '<video src="' + esc(it.src) + '" muted playsinline preload="metadata"></video>'
        : '<img src="' + esc(it.src) + '" alt="">';
      return '<div class="hec-item">' + media +
        '<span class="hec-item-no">' + (i + 1) + '</span>' +
        '<button type="button" class="hec-item-x" data-emgrm="' + i + '" aria-label="' + (en ? "Remove" : "ہٹائیں") + '">✕</button>' +
        '<span class="hec-item-tag" data-ur="' + tagUr + '" data-en="' + tagEn + '">' + (en ? tagEn : tagUr) + '</span>' +
        '</div>';
    }).join("");
  }

  function addEmergencyDraftItem(type, src) {
    var list = emergencyDraftItems();
    src = String(src || "").trim();
    if (!src) return false;
    if (list.length >= EMG_MAX_ITEMS) {
      toast(isEN() ? ("You can add up to " + EMG_MAX_ITEMS + " emergency items.") : ("زیادہ سے زیادہ " + EMG_MAX_ITEMS + " ہنگامی تصاویر/ویڈیوز شامل کی جا سکتی ہیں۔"));
      return false;
    }
    for (var i = 0; i < list.length; i++) {
      if (list[i].type === type && list[i].src === src) {
        toast(isEN() ? "This item is already added." : "یہ پہلے ہی شامل ہے۔");
        return false;
      }
    }
    if (/^data:/i.test(src) && emergencyDataChars(list) + src.length > emergencyEmbeddedRoom()) {
      toast(isEN() ? "Embedded files are too large — use a link (URL) for adding more items." : "فائلیں بہت بڑی ہیں — مزید آئٹمز کے لیے لنک (URL) استعمال کریں۔");
      return false;
    }
    list.push({ type: type, src: src });
    return true;
  }

  function emergencyCleanUrl(v, type) {
    v = String(v || "").trim();
    if (!v) return "";
    if (/^data:/i.test(v)) return v.indexOf("data:" + type + "/") === 0 ? v : "";
    if (/^https?:\/\//i.test(v)) return v;
    if (/^\/\//.test(v)) return "https:" + v;
    if (/^(\/|assets\/)/i.test(v)) return v;
    if (/^[\w.-]+\.[a-z]{2,}(?:[\/?#]|$)/i.test(v)) return "https://" + v;
    return "";
  }

  function emergencyRequireManager() {
    var session = getSession();
    if (!session || (session.role !== "owner" && session.role !== "ceo" && session.role !== "manager")) {
      toast(isEN() ? "This is for management only!" : "یہ صرف مینجمنٹ کے لیے ہے!");
      return false;
    }
    return true;
  }

  function syncEmergencyControl(fromSettings) {
    var s = getSettings();
    if (fromSettings) {
      emergencyDraft = emergencyItemsFromSettings(s);
      if ($("emergencyType")) $("emergencyType").value = s.emergencyType === "video" ? "video" : "image";
      if ($("emergencyEnabled")) $("emergencyEnabled").checked = !!s.emergencyEnabled;
      if ($("emergencyImageUrl")) $("emergencyImageUrl").value = "";
      if ($("emergencyVideoUrl")) $("emergencyVideoUrl").value = "";
    }
    var type = emergencyTypeValue();
    var imgBlock = $("emergencyImageBlock");
    var vidBlock = $("emergencyVideoBlock");
    if (imgBlock) imgBlock.hidden = type !== "image";
    if (vidBlock) vidBlock.hidden = type !== "video";

    renderEmergencyDraft();

    if ($("emergencyNote")) {
      var list = emergencyDraftItems();
      var cnt = list.length;
      var on = $("emergencyEnabled") ? $("emergencyEnabled").checked : !!s.emergencyEnabled;
      var en = isEN();
      var noteUr, noteEn;
      if (on && cnt > 0) {
        noteUr = "✅ آن ہے — محفوظ کریں تو " + cnt + " آئٹم ویب سائٹ کھلتے ہی دکھیں گے (ایک وقت میں ایک)۔";
        noteEn = "✅ ON — after saving, " + cnt + (cnt === 1 ? " item shows" : " items show") + " as soon as the website opens (one at a time).";
      } else if (on) {
        noteUr = "✅ آن ہے — پہلے کم از کم ایک تصویر یا ویڈیو شامل کریں۔";
        noteEn = "✅ ON — first add at least one image or video.";
      } else if (cnt > 0) {
        noteUr = "آف ہے — محفوظ کرنے پر کچھ نہیں دکھے گا۔";
        noteEn = "OFF — nothing will show after saving.";
      } else {
        noteUr = "بند ہے — کچھ نہیں دکھے گا۔";
        noteEn = "It is OFF — nothing will show.";
      }
      var ne = $("emergencyNote");
      ne.setAttribute("data-ur", noteUr);
      ne.setAttribute("data-en", noteEn);
      ne.textContent = en ? noteEn : noteUr;
    }
  }

  function emergencyAddFromUrl(type) {
    if (!emergencyRequireManager()) return;
    var input = $(type === "video" ? "emergencyVideoUrl" : "emergencyImageUrl");
    var val = emergencyCleanUrl(input ? input.value : "", type);
    if (!val) {
      toast(isEN() ? "Enter a valid link (https://...)." : "درست لنک درج کریں (https://...)۔");
      return;
    }
    if (!addEmergencyDraftItem(type, val)) return;
    if (input) input.value = "";
    if ($("emergencyType")) $("emergencyType").value = type;
    syncEmergencyControl();
    toast(isEN()
      ? (type === "video" ? "Video link added — now press Save (live)." : "Image link added — now press Save (live).")
      : (type === "video" ? "ویڈیو لنک شامل ہو گیا — اب 'محفوظ کریں (لائیو)' دبائیں۔" : "تصویر لنک شامل ہو گیا — اب 'محفوظ کریں (لائیو)' دبائیں۔"));
  }

  function wireEmergencyControls() {
    on($("emergencyClose"), "click", function () {
      var overlay = $("emergencyOverlay");
      if (overlay) overlay.hidden = true;
      /* بند کرنے پر بھی محفوظ رہے کہ یہ ہنگامی نوٹس دیکھ لیا گیا — دوبارہ نہ کھلے */
      markEmergencySeen(emergencySignature(getSettings()));
      emergencyShownSig = "";
      emergencyActiveItems = [];
      emergencyIdx = 0;
      clearEmergencySlideTimer();
      var ep = $("emergencyPrev"), enx = $("emergencyNext"), ec = $("emergencyCounter");
      if (ep) ep.hidden = true;
      if (enx) enx.hidden = true;
      if (ec) ec.hidden = true;
      var vid = $("emergencyVideo");
      if (vid) { try { vid.pause(); } catch (eEmgPauseClose) {} }
      /* ایمرجنسی بند کرنے پر اصل سکرول پوزیشن فوراً بحال — پیچھے سکرول بھی بند تھا، جھلملاہٹ بھی نہیں */
      unlockEmergencyPageScroll();
    });

    on($("emergencyPrev"), "click", function () { emergencyGo(-1); });
    on($("emergencyNext"), "click", function () { emergencyGo(1); });
    on($("emergencyVideo"), "ended", function () {
      if (emergencyActiveItems.length > 1) emergencyGo(1);
    });
    on($("emergencyEnabled"), "change", function () { syncEmergencyControl(); });

    on($("emergencyType"), "change", function () {
      syncEmergencyControl();
    });

    on($("emergencyPickBtn"), "click", function () {
      if (!emergencyRequireManager()) return;
      if ($("emergencyFile")) $("emergencyFile").click();
    });

    /* ایک ساتھ کئی تصویریں — ہر ایک چھوٹی (تقریباً 100k تک) کر کے فہرست میں شامل */
    on($("emergencyFile"), "change", function () {
      var files = Array.prototype.slice.call(($("emergencyFile") && $("emergencyFile").files) || []);
      if (!files.length) return;
      var i = 0, added = 0, maxToasted = false, roomStopped = false;
      function finishImages() {
        if ($("emergencyFile")) $("emergencyFile").value = "";
        if (roomStopped) {
          toast(isEN() ? "Embedded files are full — use image links (URL) for more items." : "ایمبیڈ فائلوں کی حد بھر گئی — مزید آئٹمز کے لیے تصویر کا لنک (URL) استعمال کریں۔");
        } else if (added > 0) {
          if ($("emergencyType")) $("emergencyType").value = "image";
          syncEmergencyControl();
          toast(isEN() ? (added + " image(s) added — now press Save (live).") : (added + " تصویر شامل ہو گئی — اب 'محفوظ کریں (لائیو)' دبائیں۔"));
        }
      }
      (function nextImageFile() {
        if (i >= files.length) { finishImages(); return; }
        if (emergencyDraftItems().length >= EMG_MAX_ITEMS) {
          if (!maxToasted) {
            maxToasted = true;
            toast(isEN() ? ("You can add up to " + EMG_MAX_ITEMS + " emergency items.") : ("زیادہ سے زیادہ " + EMG_MAX_ITEMS + " ہنگامی تصاویر/ویڈیوز شامل کی جا سکتی ہیں۔"));
          }
          finishImages();
          return;
        }
        var roomLeft = emergencyEmbeddedRoom() - emergencyDataChars(emergencyDraftItems());
        if (roomLeft < 12000) {
          roomStopped = true;
          finishImages();
          return;
        }
        var perImageMax = Math.min(100000, Math.max(12000, roomLeft - 500));
        var file = files[i++];
        resizeImage(file, function (dataUrl) {
          if (!dataUrl) {
            toast(isEN() ? "Image could not be loaded!" : "تصویر لوڈ نہیں ہو سکی!");
            nextImageFile();
            return;
          }
          if (addEmergencyDraftItem("image", dataUrl)) added++;
          nextImageFile();
        }, 1000, perImageMax);
      })();
    });

    on($("emergencyPickVideoBtn"), "click", function () {
      if (!emergencyRequireManager()) return;
      if ($("emergencyVideoFile")) $("emergencyVideoFile").click();
    });

    on($("emergencyVideoFile"), "change", function () {
      var input = $("emergencyVideoFile");
      var file = input && input.files && input.files[0];
      if (!file) return;
      /* بڑی ویڈیو localStorage/firestore میں محفوظ نہیں ہو سکتی — سائز حد */
      var maxBytes = 2.5 * 1024 * 1024;
      var vRoomLeft = emergencyEmbeddedRoom() - emergencyDataChars(emergencyDraftItems());
      if (file.size > maxBytes || Math.ceil(file.size * 1.38) > vRoomLeft) {
        toast(isEN() ? "Video file is too big (over 2.5MB). Please use a video link (URL)." : "ویڈیو فائل بڑی ہے (2.5MB سے زیادہ)۔ براہ کرم ویڈیو لنک (URL) استعمال کریں۔");
        input.value = "";
        return;
      }
      var reader = new FileReader();
      reader.onload = function (ev) {
        var data = String(ev.target.result || "");
        if (!addEmergencyDraftItem("video", data)) { input.value = ""; return; }
        input.value = "";
        if ($("emergencyType")) $("emergencyType").value = "video";
        syncEmergencyControl();
        toast(isEN() ? "Video added — now press Save (live)." : "ویڈیو شامل ہو گئی — اب 'محفوظ کریں (لائیو)' دبائیں۔");
      };
      reader.onerror = function () {
        toast(isEN() ? "Video could not be loaded!" : "ویڈیو لوڈ نہیں ہو سکی!");
        input.value = "";
      };
      reader.readAsDataURL(file);
    });

    on($("emergencyImageUrlAdd"), "click", function () { emergencyAddFromUrl("image"); });
    on($("emergencyVideoUrlAdd"), "click", function () { emergencyAddFromUrl("video"); });
    on($("emergencyImageUrl"), "keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); emergencyAddFromUrl("image"); }
    });
    on($("emergencyVideoUrl"), "keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); emergencyAddFromUrl("video"); }
    });

    on($("emergencyPreview"), "click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("[data-emgrm]") : null;
      if (!btn) return;
      var idx = Number(btn.getAttribute("data-emgrm"));
      var list = emergencyDraftItems();
      if (isNaN(idx) || idx < 0 || idx >= list.length) return;
      list.splice(idx, 1);
      syncEmergencyControl();
    });

    on($("emergencySaveBtn"), "click", function () {
      if (!emergencyRequireManager()) return;
      var s = getSettings();
      var items = emergencyDraftItems().map(function (it) { return { type: it.type, src: it.src }; });
      var enabled = $("emergencyEnabled") ? $("emergencyEnabled").checked : false;
      if (enabled && !items.length) {
        toast(isEN() ? "First add an image or video!" : "پہلے تصویر یا ویڈیو شامل کریں!");
        return;
      }

      s.emergencyItems = items;
      s.emergencyEnabled = enabled;
      s.emergencyType = items[0] ? items[0].type : "image";
      /* پرانے واحد فیلڈز خالی رکھیں تاکہ ڈیٹا دوہرا (اور بھاری) نہ ہو — فہرست ہی مستند ذریعہ ہے */
      s.emergencyImage = "";
      s.emergencyVideo = "";
      s.emergencyAt = Date.now(); /* نئی/دوبارہ آن کی گئی فہرست سب وزٹرز کو دوبارہ دکھے */
      if (estimateSyncBytes(s) > APP_SYNC_MAX_BYTES) {
        toast(isEN()
          ? "Too much embedded data to save live — remove an item or use a link (URL)."
          : "لائیو محفوظ کرنے کے لیے ڈیٹا بہت بڑا ہے — کوئی آئٹم ہٹائیں یا لنک (URL) استعمال کریں۔");
        return;
      }
      if (!saveSettings(s)) {
        toast(isEN() ? "⚠️ Could not save right now — please try again." : "⚠️ ابھی محفوظ نہیں ہو سکا — دوبارہ کوشش کریں۔");
        return;
      }
      if ($("emergencyImageUrl")) $("emergencyImageUrl").value = "";
      if ($("emergencyVideoUrl")) $("emergencyVideoUrl").value = "";
      if ($("emergencyFile")) $("emergencyFile").value = "";
      if ($("emergencyVideoFile")) $("emergencyVideoFile").value = "";
      syncEmergencyControl(true);
      /* ہنگامی نوٹس کی اپنی سیٹنگ سیو ہو رہی ہے — پرانی "Save کے بعد نہ دکھائیں" روک ہٹائیں تاکہ نتیجہ نظر آئے */
      emergencyHoldOff = false;
      try { sessionStorage.removeItem("ues_emg_hold"); } catch (eEmgHold) {}
      applyEmergencyNotice();
      if (items.length) {
        toast(isEN()
          ? ("✅ Emergency notice saved (" + items.length + (items.length === 1 ? " item" : " items") + ") — live now.")
          : ("✅ ہنگامی نوٹس محفوظ ہو گیا (" + items.length + " آئٹم) — فوری طور پر لائیو۔"));
      } else {
        toast(isEN() ? "Emergency notice is OFF." : "ہنگامی نوٹس بند کر دیا گیا۔");
      }
    });

    on($("emergencyRemoveBtn"), "click", function () {
      if (!emergencyRequireManager()) return;
      if (!confirm(isEN() ? "Remove all emergency images/videos?" : "کیا تمام ہنگامی تصاویر/ویڈیوز ہٹانی ہیں؟")) return;
      var s = getSettings();
      s.emergencyEnabled = false;
      s.emergencyItems = [];
      s.emergencyImage = "";
      s.emergencyVideo = "";
      s.emergencyType = "image";
      s.emergencyAt = Date.now();
      emergencyDraft = [];
      saveSettings(s);
      if ($("emergencyFile")) $("emergencyFile").value = "";
      if ($("emergencyVideoFile")) $("emergencyVideoFile").value = "";
      if ($("emergencyImageUrl")) $("emergencyImageUrl").value = "";
      if ($("emergencyVideoUrl")) $("emergencyVideoUrl").value = "";
      if ($("emergencyType")) $("emergencyType").value = "image";
      syncEmergencyControl(true);
      applyEmergencyNotice();
      toast(isEN() ? "Emergency notice removed." : "ہنگامی نوٹس ہٹا دیا گیا۔");
    });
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

    /* ٹیکسٹ — ہیرو عنوان ہمیشہ دو لکیریں (لائن 1: دکان کا نام، لائن 2: خوش آمدید) */
    setHeroTitleTwoLines(s.heroTitle);
    setTxt("heroHighlight", s.heroHighlight);
    setTxt("heroSub", esc(s.heroSub));
    setTxt("commissionText", s.commission);
    setTxt("commissionTextAbout", "<strong>ہماری خاص پہچان:</strong> " + s.commission);
    setTxt("chinaNote", s.chinaNote);
    setTxt("chinaNoteAbout", (isEN() ? "Note: " : "نوٹ: ") + s.chinaNote);
    setTxt("wholesaleNote", s.wholesale);
    setTxt("addressText", esc(s.address));
    setTxt("footerStoreName", esc(s.storeName));
    /* ابوت اسیکشن —ہر لائن الگ عنصر ہے (ڈیزائن پینل میں علیحدہ منتخب کرنے کے لیے)
       data-en/data-ur عناصر پر واکر ترجمہ نہیں کرتا (applyDataLang صرف لینگ بدلنے پر
       چلتا ہے) — اس لیے یہاں موجودہ زبان کے مطابق لکھنا ضروری ہے، ورنہ ایڈٹ سیو کے بعد
       انگلش موڈ میں بھی یہ لائنیں اردو رہ جاتی تھیں */
    var _aboutL1 = $("aboutLine1");
    if (_aboutL1) {
      var _sn = esc(s.storeName);
      var _a1en = "<strong>Universal Electric Store</strong> is the centre for all kinds of electrical goods.";
      var _a1ur = "<strong>" + _sn + "</strong> تمام قسم کے برقی سامان کا مرکز ہے۔";
      _aboutL1.setAttribute("data-en", _a1en);
      _aboutL1.setAttribute("data-ur", _a1ur);
      _aboutL1.innerHTML = isEN() ? _a1en : _a1ur;
    }
    var _aboutL2 = $("aboutLine2");
    if (_aboutL2) {
      var _a2ur = "ہماری ہاں تمام برقی سامان تھوک اور پرچون دونوں پر دستیاب ہے۔";
      var _a2en = _aboutL2.getAttribute("data-en") || "We have all electrical goods available at both wholesale and retail prices.";
      _aboutL2.setAttribute("data-ur", _a2ur);
      _aboutL2.innerHTML = isEN() ? _a2en : _a2ur;
    }
    var brandName = document.querySelector(".brand-name");
    if (brandName) brandName.textContent = s.storeName;
    /* ٹیب کا عنوان موجودہ زبان میں — ورنہ applySettings پر ٹیب میں اردو عنوان بلنک ہوتا تھا */
    document.title = isEN() ? "Universal Electric Store" : s.storeName;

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

    /* دکان کے اوقات + چھٹی کا دن + مقامی وقت/تاریخ */
    updateHoursText();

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
    applyPolicyIcons();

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

    /* انگلش موڈ: سیٹنگز/ایڈٹس سے ابھی لکھا گیا اردو متن اسی لمحے انگلش میں بدلیں —
       ورنہ 120ms بعد والا ترجمہ ہیرو سیکشن کے الفاظ کو ایک بار اردو میں بلنک کرا دیتا ہے */
    if (isEN() && window.UES_applyLanguage) {
      try { window.UES_applyLanguage(); } catch (eLangSync) {}
    }
  }

  /* ========================= سیکشنز چھپانا / دکھانا ========================= */
  var SECTION_IDS = ["home", "dealership", "policies", "categories", "products", "deals", "electricians", "occasions", "feedback", "about"];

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

  /* محفوظ HTML میں ایڈٹر کے نشان (contenteditable / data-tx) نہ جائیں —
     ورنہ عام گاہک کے لیے بھی متن قابلِ ایڈٹ ہو جائے گا */
  function sanitizeEditHtml(html) {
    return String(html == null ? "" : html)
      .replace(/\scontenteditable\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/\sspellcheck\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/\sdata-tx(-path)?\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  }
  /* ایڈٹ موڈ کے باہر کوئی بھی باقیّہ قابلِ ایڈٹ عنصر فوراً عام کر دیں */
  function stripStrayEditable() {
    if (editModeOn) return;
    document.querySelectorAll('[contenteditable], [data-tx]').forEach(function (el) {
      el.removeAttribute("contenteditable");
      el.removeAttribute("data-tx");
      el.removeAttribute("data-tx-path");
      el.removeAttribute("spellcheck");
    });
  }

  /* محفوظ HTML واپس لگاتے ہوئے زبان کی یاد بھی منتقل کریں:
     تبدیلی نہ ہو تو پرانے ٹیکسٹ نوڈز (اردو یاد کے ساتھ) وہی رہیں؛ تبدیلی ہو تو
     نئے نوڈز پر پرانے انگلش↔اردو نوڈز کا نقشہ لاگو کرو تاکہ بعد میں زبان بدلنے پر
     متن درست ترجمہ ہو (ایڈٹ منسوخ کرنے کے بعد انگلش ہمیشہ کے لیے نہ پھنسے) */
  function restoreHtmlKeepLang(el, snap) {
    if (!el || snap === null || snap === undefined) return;
    if (sanitizeEditHtml(el.innerHTML) === snap) return; /* بالکل وہی متن — DOM نہ ہلائیں */
    var map = {};
    try {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        if (n._origUr) map[String(n.nodeValue).replace(/\s+/g, " ").trim()] = n._origUr;
      }
    } catch (e) {}
    el.innerHTML = snap;
    try {
      var w2 = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), m;
      while ((m = w2.nextNode())) {
        if (m._origUr) continue;
        var key = String(m.nodeValue).replace(/\s+/g, " ").trim();
        if (map[key]) m._origUr = map[key];
      }
    } catch (e) {}
  }

  function applyPageEdits() {
    assignEditUids();
    var edits = getPageEdits();
    Object.keys(edits).forEach(function (uid) {
      var val = edits[uid];
      /* خالی/صرف خالی جگہ والا محفوظ ایڈٹ نئے عنوان کو نہ مٹائے */
      if (typeof val === "string" && !val.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, "").trim()) return;
      var el = document.querySelector('[data-ed-uid="' + uid + '"]');
      if (!el) return;
      /* ایڈٹ موڈ میں جو متن صارف نے ابھی لکھا ہے (محفوظ نہیں ہوا) — اسے واپس پرانی
         محفوظ کاپی سے نہ مٹائے، ورنہ تحریر بیچ راستے میں غائب ہو جاتی تھی */
      if (editModeOn && editSnapshot && el.getAttribute("contenteditable") === "true" &&
          editSnapshot[el.getAttribute("data-ed-uid")] !== sanitizeEditHtml(el.innerHTML)) return;
      el.innerHTML = sanitizeEditHtml(val);
    });
    /* محفوظ ایڈٹس نئے شامل کردہ عناصر (مثلاً گھڑی) مٹا سکتے ہیں — بحال کریں */
    if (!$("liveClock")) tickClock();
    updateHoursText();
    applyPolicyIcons();
    stripStrayEditable();
    /* انگلش موڈ: محفوظ اردو ایڈٹس لکھتے ہی اسی لمحے ترجمہ کریں — ورنہ بعد میں آنے والا
       ترجمہ اردو متن کو ایک لمحے کے لیے دکھا کر بلنک کرا دیتا ہے (جیسے ہیرو بیج) */
    if (isEN() && window.UES_applyLanguage) {
      try { window.UES_applyLanguage(); } catch (eLangEdits) {}
    }
  }

  /* ---- پالیسی باکس کے آئیکن: انتظامیہ کی پسند کی تصویر (SVG / WebP) ---- */
  var POLICY_DEFAULTS = { polI1: "🤝", polI2: "⚠️", polI3: "📦" };

  function applyPolicyIcons() {
    var imgs = getSettings().policyIcons || {};
    document.querySelectorAll(".policy-icon[data-ed]").forEach(function (el) {
      var key = el.getAttribute("data-ed");
      if (!POLICY_DEFAULTS.hasOwnProperty(key)) return;
      var img = imgs[key];
      if (img) {
        var im = el.querySelector("img");
        if (el.getAttribute("data-pol-img") !== "1" || !im) {
          el.innerHTML = '<img src="' + esc(img) + '" alt="">';
          el.setAttribute("data-pol-img", "1");
        } else if (im.getAttribute("src") !== img) {
          im.setAttribute("src", img);
        }
      } else if (el.getAttribute("data-pol-img") === "1") {
        el.innerHTML = esc(POLICY_DEFAULTS[key]);
        el.removeAttribute("data-pol-img");
      }
    });
  }

  /* ایڈٹ بار کی بلندی کے مطابق فوٹر نیچے جگہ — ڈویلپر کا نام ایڈٹ بار کے نیچے نہ چھپے */
  function applyEditBarPad() {
    try {
      var bar = $("editBar");
      var h = bar && !bar.hidden ? bar.offsetHeight : 0;
      document.body.style.paddingBottom = h ? (h + 18) + "px" : "";
    } catch (e) {}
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
    applyEmergencyNotice(); /* ہنگامی اوورلے ایڈٹ کے دوران خود چھپ جائے */
    assignEditUids();
    document.querySelectorAll("[data-ed]").forEach(function (el) {
      editSnapshot[el.getAttribute("data-ed-uid")] = sanitizeEditHtml(el.innerHTML);
      el.setAttribute("contenteditable", "true");
      el.setAttribute("spellcheck", "false");
    });
    document.body.classList.add("edit-mode");
    $("editBar").hidden = false;
    /* ایڈٹ بار میں ڈویلپر کا نام — ڈویلپر کو ہمیشہ نظر آئے کہ وہ کس کے زیرِ ایڈٹ ہے */
    var edDev = $("edDevName");
    if (edDev) {
      edDev.textContent = isEN() ? "👤 Developer: Syed Nain Alvi" : "👤 ویب ڈویلپر: Syed Nain Alvi";
      edDev.hidden = false;
    }
    setEditMode("text");
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast("✏️ ایڈٹ موڈ: ٹیکسٹ بدلیں یا 🎨 سائز/ڈیزائن موڈ سے باکس بڑا-چھوٹا کریں");
  }

  function stopEditMode(restore) {
    if (!editModeOn) return;
    document.querySelectorAll("[data-ed]").forEach(function (el) {
      el.removeAttribute("contenteditable");
      el.removeAttribute("spellcheck");
      var _uidR = el.getAttribute("data-ed-uid");
      if (restore && editSnapshot && editSnapshot.hasOwnProperty(_uidR)) {
        restoreHtmlKeepLang(el, editSnapshot[_uidR]);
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
    var edDevStop = $("edDevName");
    if (edDevStop) edDevStop.hidden = true;
    document.body.style.paddingBottom = ""; /* فوٹر کی محفوظ جگہ واپس */
    $("designPanel").hidden = true;
    if ($("arrangeControls")) $("arrangeControls").hidden = true;
    applyEmergencyNotice(); /* ایڈٹ ختم ہوئی تو ہنگامی نوٹس واپس (اگر سیٹنگز میں ON ہو) */
  }

  function saveEditMode() {
    if (!editModeOn) return;
    var session = getSession();
    if (!session || session.role !== "owner") {
      stopEditMode(true);
      toast("لاگ آؤٹ ہو گیا — تبدیلیاں منسوخ کر دی گئیں۔");
      return;
    }
    /* ✅ Save دبانے کے بعد ہنگامی نوٹس اس ٹیب میں واپس نہ آئے */
    emergencyHoldOff = true;
    try { sessionStorage.setItem("ues_emg_hold", "1"); } catch (eEmgHold) {}
    var edits = getPageEdits();
    var settingsDirty = false;
    var s = getSettings();
    var changed = 0;
    /* کٹریگری کے نام کی تبدیلی (چپ / کیٹیگری کارڈ) — بعد میں اصل ڈیٹا میں منتقل کریںگے */
    var catNameEdits = {};
    var catDataDirty = false;

    document.querySelectorAll("[data-ed]").forEach(function (el) {
      var uid = el.getAttribute("data-ed-uid");
      var key = el.getAttribute("data-ed");
      var html = sanitizeEditHtml(el.innerHTML);
      if (editSnapshot && html === editSnapshot[uid]) return;
      /* ایڈٹ کے دوران نئے شامل کردہ کٹریگری چپس کو پیج ایڈٹ میں نہ جمائیں */
      if (editSnapshot && !editSnapshot.hasOwnProperty(uid) && el.closest("#filterBar, #dealFilterBar")) return;
      changed++;

      /* کٹریگری کا نام: cat1..catN (چپ + کیٹیگری کارڈ) یا dealCat1.. (رعایت بار چپ) */
      var catm = /^(?:dealCat|cat)(\d+)$/.exec(key);
      if (catm) catNameEdits[catm[1]] = el.textContent.trim();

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

    /* کٹریگری کے نام کی تبدیلی → اصل کٹریگری ڈیٹا میں سیو — تاکہ چپ، کیٹیگری
       کارڈ، "زمرہ" متن اور تلاش میں نام ہمیشہ یکساں رہے (پرانی ٹیکسٹ ایڈٹ بھی ہٹائیں) */
    if (Object.keys(catNameEdits).length) {
      var catList = getCategories();
      Object.keys(catNameEdits).forEach(function (n) {
        var nm = catNameEdits[n];
        var idx = Number(n) - 1;
        if (!nm) return;
        if (catList[idx] && catList[idx].name !== nm) {
          catList[idx].name = nm;
          catDataDirty = true;
        }
        Object.keys(edits).forEach(function (uid) {
          if (uid.indexOf("cat" + n + "#") === 0 || uid.indexOf("dealCat" + n + "#") === 0) delete edits[uid];
        });
      });
      if (catDataDirty) saveCategories(catList);
    }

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
    /* کٹریگری کا نام بدل ہو تو کارڈ/چپ/زمرہ تازہ کریں */
    if (catDataDirty) {
      renderCategories();
      renderFilterBars();
      renderProducts();
      renderDeals();
    }
    applySettings(); // ایک ساتھ سیٹنگز + ایڈٹ شدہ ٹیکسٹ + لائن متن + ڈیزائن اپلائی
    if (changed + designChanged + textChanges > 0) createBackup("صفحے پر ایڈٹ شدہ تبدیلیاں", session.name);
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

  /* ================= ڈیزائن ہیستری (undo/redo) ================= */
  var dpHistory = [];
  var dpHistPtr = -1;
  var dpHistMax = 50;
  var dpHistLast = "";
  var dpHistLock = false;

  /* ڈیزائن کی موجودہ حالت کو ہیستری میں ڈالیں (پہلے سے موجود آخری حالت سے مختلف ہو تو) */
  function dpHistPush() {
    if (dpHistLock) return;
    var s = JSON.stringify(pendingDesign);
    if (s === dpHistLast) return;
    if (dpHistPtr < dpHistory.length - 1) {
      dpHistory = dpHistory.slice(0, dpHistPtr + 1); // redo stack کو ختم کریں
    }
    dpHistory.push(JSON.parse(s)); // گہری کاپی
    dpHistPtr = dpHistory.length - 1;
    dpHistLast = s;
    if (dpHistory.length > dpHistMax) {
      dpHistory = dpHistory.slice(-dpHistMax);
      dpHistPtr = dpHistory.length - 1;
      dpHistLast = JSON.stringify(dpHistory[dpHistPtr]);
    }
  }

  /* ہیستری کے Snaphot کو لاگو کریں */
  function dpHistApply(snap) {
    dpHistLock = true;
    pendingDesign = JSON.parse(JSON.stringify(snap));
    dpHistLast = JSON.stringify(pendingDesign); /* اگلی push درست فرق پہچانے کے لیے */
    applyDesign(); // تمام صفحے پر ڈیزائن دوبارہ لگائیں
    if (dsSelected && dsPathSel) {
      var st = pendingDesign[dsPathSel];
      if (st && st.state) {
        dsState = JSON.parse(JSON.stringify(st.state));
        fillDesignPanel();
        if (dsSelected) {
          dsSelected.style.cssText = st.css || "";
          if (st.hidden) dsSelected.style.display = "none";
          else dsSelected.style.display = "";
          propagateTextColor(dsSelected, st.color || "");
        }
      } else if (st) {
        dsState = JSON.parse(JSON.stringify(st));
        fillDesignPanel();
        if (dsSelected) {
          dsSelected.style.cssText = st.css || "";
          if (st.hidden) dsSelected.style.display = "none";
          else dsSelected.style.display = "";
          propagateTextColor(dsSelected, st.color || "");
        }
      } else {
        dsState = defaultDesignState();
        fillDesignPanel();
        if (dsSelected) {
          dsSelected.style.cssText = "";
          dsSelected.style.display = "";
        }
      }
    }
    renderHiddenList();
    dpHistLock = false;
  }

  function dpHistUndo() {
    if (dpHistPtr <= 0) {
      toast(isEN() ? "Nothing to undo." : "واپس کرنے کے لیے کچھ نہیں ہے۔");
      return;
    }
    dpHistPtr--;
    dpHistApply(dpHistory[dpHistPtr]);
    toast(isEN() ? "↩️ Undone." : "↩️ واپس کر دیا گیا۔");
  }

  function dpHistRedo() {
    if (dpHistPtr >= dpHistory.length - 1) {
      toast(isEN() ? "Nothing to redo." : "دوبارہ کرنے کے لیے کچھ نہیں ہے۔");
      return;
    }
    dpHistPtr++;
    dpHistApply(dpHistory[dpHistPtr]);
    toast(isEN() ? "↪️ Redone." : "↪️ دوبارہ کر دیا گیا۔");
  }

  var BLOCK_SELECTOR = [
    ".hero-content", ".hero-art", ".hero-buttons", ".hero-points", ".hero-badge",
    ".policy-box", ".section-head", ".category-card",
    ".product-card", ".product-media", ".product-body",
    ".deal-banner", ".deal-info",
    ".feedback-info", ".feedback-form",
    ".about-text", ".about-logo-wrap",
    ".footer-col", ".contact-card", ".pay-strip",
    ".product-filter-bar", ".footer-brand", ".policy-icon",
    ".occ-card", ".occ-title", ".occ-cap", ".occ-date",
    ".dlr-card", ".dlr-title", ".dlr-detail"
  ].join(", ");

  function getDesign() {
    var d = lsGet(LS_DESIGN, null);
    if (!d || typeof d !== "object") return {};
    /* پرانے ڈیزائن ریکارڈ کی خودکار صفائی:
       ہیرو انیمیٹڈ ویڈیو (hero-logo.webm) ہمیشہ ظاہر رہے گی — کوئی پرانا
       "hidden" ریکارڈ اسے چھپا نہیں سکتا۔ پرانے اسٹیٹک لوگو اور پرانے
       ویڈیو باکس کے ریکارڈ بھی ہٹائے جاتے ہیں۔ */
    var dirty = false;
    Object.keys(d).forEach(function (k) {
      var st = d[k];
      if (!st) return;
      var sel = String(k).toLowerCase();
      var label = String(st.label || "").toLowerCase();
      if (sel.indexOf("video") !== -1 || label.indexOf("video") !== -1 ||
          sel.indexOf("herovideo") !== -1) {
        if (st.hidden || st.deleted) { delete d[k]; dirty = true; }
      }
      if (sel.indexOf("img.hero-logo") !== -1 || sel.indexOf("uesherovideobox") !== -1) {
        delete d[k];
        dirty = true;
        return;
      }
      /* ہیرو لوگو (hero-art) کا پرانا غلط transform جس سے لوگو بائیں طرف کھسک کر
         ایمرجنسی/گھڑی پینل کے اوپر چلا جاتا تھا — ایسا ریکارڈ ہٹائیں */
      if (st.css && st.css.indexOf("translate(-105px") !== -1) {
        var heroArtEl = null;
        try { heroArtEl = document.querySelector(k); } catch (e) { heroArtEl = null; }
        if (heroArtEl && String(heroArtEl.className || "").indexOf("hero-art") !== -1) {
          delete d[k];
          dirty = true;
          try { heroArtEl.style.transform = ""; } catch (e) {} /* فوراً بھی ہٹائیں (ری لوڈ کا انتظار نہیں) */
          return;
        }
      }
      /* پرانا "چھپا ہوا" ریکارڈ جو اب کسی اور عنصر پر لگ رہا ہو — مثلاً پہلے
         فلیگ (hero-flag-wrap) چھپائی گئی تھی، فلیگ ہٹنے کے بعد وہی سلیکٹر
         اب ہیرو گھڑی (hero-side) پر لگ گیا۔ ایسے اسٹیل ریکارڈ ہٹائیں تاکہ
         نئے عنصر غلطی سے چھپے نہیں۔ */
      if (st.hidden || st.deleted) {
        var firstTok = String(st.label || "").split(/\s+/)[0] || "";
        var clsMatch = firstTok.match(/\.([A-Za-z0-9_-]+)/);
        /* صرف اصل کلاس کی نشاندہی کر سکیں — ایڈٹر کا ds-* گرنٹڈ کلاس چھوڑیں */
        if (clsMatch && clsMatch[1].indexOf("ds-") !== 0) {
          var actual = null;
          try { actual = document.querySelector(k); } catch (e) { actual = null; }
          if (!actual || String(actual.className || "").indexOf(clsMatch[1]) === -1) {
            delete d[k];
            dirty = true;
          }
        }
      }
    });
    if (dirty) lsSet(LS_DESIGN, d);
    return d;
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
      /* اسٹیل "چھپا ہوا" ریکارڈ جو اب عنصر پر نہیں بیٹھتا — مثلاً فلیگ
         (hero-flag-wrap) ہٹنے کے بعد وہی سلیکٹر اب ہیرو گھڑی (hero-side) پر
         آ گیا۔ ایسے ریکارڈ نہ لگائیں تاکہ نئے عنصر غلطی سے چھپے نہیں۔ */
      if (st && (st.hidden || st.deleted)) {
        var firstTok = String(st.label || "").split(/\s+/)[0] || "";
        var cm = firstTok.match(/\.([A-Za-z0-9_-]+)/);
        if (cm && cm[1].indexOf("ds-") !== 0 &&
            String(el.className || "").indexOf(cm[1]) === -1) {
          return;
        }
      }
      el.style.cssText = "";
      if (st.hidden) { el.style.display = "none"; return; }
      if (st.css) el.style.cssText = st.css;
    });
    applyOrder(); /* محفوظ ترتیب (drag & drop) دوبارہ لگائیں */
    /* پاس 2: جس باکس پر رنگ محفوظ ہو اس کے اندر کے متن پر بھی لگے — باہر کے
       باکس پہلے، پھر اندر کے تاکہ اندر کا اپنا رنگ آخر میں برقرار رہے */
    var cPaths = Object.keys(all).sort(function (a, b) {
      return a.split(">").length - b.split(">").length;
    });
    cPaths.forEach(function (path) {
      var st = all[path];
      if (!st || st.hidden || st.deleted || !st.css) return;
      var m = st.css.match(/(?:^|;)color:([^;]+)/);
      if (!m) return;
      var el = dsQuery(path);
      if (el) propagateTextColor(el, m[1].trim(), all);
    });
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
      mt: 0, mr: 0, mb: 0, ml: 0,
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
    if (inline.marginTop) st.mt = Math.round(parseFloat(inline.marginTop)) || 0;
    if (inline.marginRight) st.mr = Math.round(parseFloat(inline.marginRight)) || 0;
    if (inline.marginBottom) st.mb = Math.round(parseFloat(inline.marginBottom)) || 0;
    if (inline.marginLeft) st.ml = Math.round(parseFloat(inline.marginLeft)) || 0;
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
    if (st.mt) css.push("margin-top:" + st.mt + "px");
    if (st.mr) css.push("margin-right:" + st.mr + "px");
    if (st.mb) css.push("margin-bottom:" + st.mb + "px");
    if (st.ml) css.push("margin-left:" + st.ml + "px");
    if (st.borderW) css.push("border:" + st.borderW + "px solid " + (st.borderColor || "#ffb300"));
    if (st.x || st.y) css.push("transform:translate(" + st.x + "px," + st.y + "px)");
    if (st.order) css.push("order:" + st.order);
    if (st.fontSize) css.push("font-size:" + st.fontSize + "px");
    if (st.weight) css.push("font-weight:" + st.weight);
    if (st.family) css.push("font-family:" + st.family);
    if (st.color) css.push("color:" + st.color + " !important");
    if (st.bg) css.push("background-color:" + st.bg + " !important");
    if (st.align) css.push("text-align:" + st.align);
    if (st.lh) css.push("line-height:" + st.lh);
    return css.join(";");
  }

  /* باکس پر رنگ لگائیں تو اس کے اندر کے متن پر بھی لگے — CSS کے اپنے رنگ
     (نیوی ہیڈنگ / سلت متن) ورثے کو روکتے ہیں، اس لیے الگ سے لگانا پڑتا ہے */
  function propagateTextColor(el, color, all) {
    if (!el || el.nodeType !== 1) return;
    var marked = el.querySelectorAll("[data-ds-kidcolor]");
    for (var i = 0; i < marked.length; i++) {
      marked[i].style.removeProperty("color");
      marked[i].removeAttribute("data-ds-kidcolor");
    }
    if (!color) return;
    var store = all || designStore();
    var list = el.querySelectorAll(
      "p,h1,h2,h3,h4,h5,h6,span,li,a,b,strong,em,u,s,small,label,td,th,button,div,figcaption,blockquote,dt,dd"
    );
    for (var j = 0; j < list.length; j++) {
      var k = list[j];
      /* جس عنصر پر الگ سے رنگ محفوظ ہو — اس پر باکس کا رنگ نہ لگائیں */
      var kp = "";
      try { kp = dsPath(k); } catch (e) { kp = ""; }
      var own = kp ? store[kp] : null;
      if (own && own.css && /(?:^|;)\s*color\s*:/.test(own.css)) continue;
      /* !important تاکہ CSS کے !important رنگ (جیسے policy-alert-inline) کو بھی اوور رائیڈ کرے */
      k.style.setProperty("color", color, "important");
      k.setAttribute("data-ds-kidcolor", "1");
    }
  }

  function updateDesignLive() {
    if (!dsSelected || !dsState) return;
    if (!dsPathSel) dsPathSel = dsPath(dsSelected);
    /* ڈیزائن کی نئی حالت کو undo ہیستری میں محفوظ کریں (تبدیلی سے پہلے کا سنیپ شاٹ) */
    dpHistPush();
    if (!dpHistory.length) dpHistPush(); /* پہلی تبدیلی سے پہلے کی بنیادی حالت — ورنہ پہلا Undo "Nothing to undo" دکھاتا تھا */
    var css = buildDesignCss(dsState);
    dsSelected.style.cssText = css;
    if (dsState.hidden) dsSelected.style.display = "none";
    pendingDesign[dsPathSel] = {
      css: css,
      hidden: !!dsState.hidden,
      deleted: !!dsState.deleted,
      label: dsLabel(dsSelected),
      state: JSON.parse(JSON.stringify(dsState)) // مکمل حالت — undo/redo کے لیے
    };
    dpHistPush(); /* تبدیلی کے بعد کی حالت بھی — Undo واپس اسی پر جائے، Redo دوبارہ لائے */
    propagateTextColor(dsSelected, dsState.color || "");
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
    if (tgt) tgt.textContent = isEN()
      ? "Double-click any item to open the design panel here"
      : "کسی بھی چیز پر ڈبل کلک کریں — ڈیزائن پینل یہاں کھلے گا";
  }

  function fillDesignPanel() {
    var st = dsState;
    if (!st) return;
    function set(id, v) { var e = $(id); if (e) e.value = v; }
    function txt(id, v) { var e = $(id); if (e) e.textContent = v; }
    set("dpZoom", st.zoom); txt("dpZoomV", st.zoom + "%");
    var auto = isEN() ? "Auto" : "خودکار";
    set("dpW", st.w); txt("dpWV", st.w === 100 ? auto : st.w + "%");
    set("dpH", st.h); txt("dpHV", st.h ? st.h + "px" : auto);
    set("dpRadius", st.radius); txt("dpRadiusV", st.radius + "px");
    set("dpPad", st.pad); txt("dpPadV", st.pad + "px");
    set("dpMl", st.ml); txt("dpMlV", st.ml + "px");
    set("dpMr", st.mr); txt("dpMrV", st.mr + "px");
    set("dpMt", st.mt); txt("dpMtV", st.mt + "px");
    set("dpMb", st.mb); txt("dpMbV", st.mb + "px");
    set("dpBorderW", st.borderW); txt("dpBorderWV", st.borderW + "px");
    set("dpBorderColor", st.borderColor || "#ffb300");
    set("dpX", st.x); txt("dpXV", st.x + "px");
    set("dpY", st.y); txt("dpYV", st.y + "px");
    set("dpFontSize", st.fontSize || st._computedFont);
    txt("dpFontSizeV", st.fontSize ? st.fontSize + "px"
      : (isEN() ? "Auto (" : "خودکار (") + st._computedFont + "px)");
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
    txt("dpLineHV", st.lh ? String(st.lh) : auto);
    var hideBtn = $("dpHide");
    if (hideBtn) hideBtn.textContent = isEN() ? "🙈 Hide" : "🙈 چھپائیں";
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
      wrap.innerHTML = isEN()
        ? '<p class="dp-no-line">This box has no separate lines — use "✏️ Edit text" below to change text, or "🎯 This exact element" to select a line directly.</p>'
        : '<p class="dp-no-line">اس باکس میں الگ الگ لائنیں موجود نہیں — ' +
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

  function selectDesignEl(el, openPanel) {
    if (!el || el === document.body || el === document.documentElement) return;
    if (dsSelected && dsSelected !== el) dsSelected.classList.remove("ds-selected");
    dsSelected = el;
    dsPathSel = dsPath(el);
    dsState = parseDesignState(el);
    el.classList.add("ds-selected");
    var body = $("dpBody");
    if (body) body.hidden = false;
    var tgt = $("dpTarget");
    if (tgt) tgt.textContent = (isEN() ? "Selected: " : "منتخب: ") + dsLabel(el);
    var panel = $("designPanel");
    /* پینل صرف ڈبل کلک پر کھلے — اور صرف ڈویلپر لاگ اِن میں */
    if (panel && openPanel && isDeveloper()) {
      panel.hidden = false;
      panel.classList.remove("dp-pop");
      void panel.offsetWidth; /* reflow for animation replay */
      panel.classList.add("dp-pop");
      applyPanelPos(); /* محفوظ جگہ بحال کریں */
    }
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
        '<button type="button" data-ds-restore="' + esc(path) + '">' + (isEN() ? "Restore" : "واپس لائیں") + '</button>' +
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
      selectDesignEl(el, true);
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
      var val = t[path];
      /* خالی محفوظ متن عنوان/متن کو نہ مٹائے */
      if (typeof val === "string" && !val.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, "").trim()) return;
      var el = dsQuery(path);
      /* لائن ایڈٹ جاری ہو تو محفوظ پرانا متن واپس نہ لگے */
      if (el && el.getAttribute("contenteditable") === "true" && el.getAttribute("data-tx") === "1") return;
      /* تصویر ہمیشہ ڈیٹا (data) سے آتی ہے — پرانا محفوظ ٹیکسٹ اسنیپ شٹ نئی تصویر نہ
         مٹائے اور ہٹائی/بدلی گئی تصویر واپس نہ لائے۔ (یہی وجہ تھی کہ کارڈ کی نئی تصویر
         سیو کے فوراً بعد رینڈر پر واپس پرانی/ایموجی ہو جاتی تھی — خاص طور پر کیٹیگریز،
         نمایاں مصنوعات اور مواقع کی گیلری میں) */
      if (el && el.querySelector) {
        var _liveImg = el.querySelector("img");
        var _mSaved = typeof val === "string" ? val.match(/<img[^>]*\ssrc="([^"]*)"/i) : null;
        var _savedSrc = _mSaved ? _mSaved[1] : null;
        var _liveSrc = _liveImg ? (_liveImg.getAttribute("src") || "") : null;
        if (!!_liveSrc !== !!_savedSrc) return; /* ایک میں تصویر، دوسرے میں نہیں — تصویر جیتے */
        if (_liveSrc && _savedSrc && _liveSrc !== _savedSrc) return; /* پرانی تصویر واپس نہ آئے */
      }
      if (el) el.innerHTML = sanitizeEditHtml(val);
    });
    /* محفوظ متن پرانا فٹر HTML بحال کر سکتا ہے — اوقات/گھڑی دوبارہ لگائیں */
    updateHoursText();
    applyPolicyIcons();
    stripStrayEditable();
    /* انگلش موڈ: محفوظ اردو متن لکھتے ہی اسی لمحے ترجمہ کریں — ورنہ بعد میں آنے والا
       ترجمہ (120ms بعد) برانڈ ٹیگ وغیرہ کو ایک لمحے کے لیے اردو میں دکھا کر بلنک کرا دیتا ہے */
    if (isEN() && window.UES_applyLanguage) {
      try { window.UES_applyLanguage(); } catch (eLangTexts) {}
    }
  }

  /* کارڈ کی تصویر/تفصیل/نام بدلنے پر — اس کارڈ یا اس کے اینسٹر پر محفوظ پرانا لائن-ایڈٹ
     اسنیپ شٹ فوراً ہٹا دیں تاکہ اگلے رینڈر پر applyTexts نئی تصویر/تفصیل واپس نہ مٹائے */
  function dropCardTexts(target, id) {
    try {
      var els = [];
      if (target === "policy") {
        var iconEl = document.querySelector('.policy-icon[data-ed="' + id + '"]');
        var boxEl = iconEl && iconEl.closest ? iconEl.closest(".policy-box") : null;
        if (boxEl) els = [boxEl];
      } else {
        var sel = "";
        if (target === "product") sel = '[data-pid="' + id + '"]';
        else if (target === "category") sel = '.category-card[data-cat="' + id + '"]';
        else if (target === "occasion") sel = '[data-oid="' + id + '"]';
        else if (target === "dealer") sel = '[data-did="' + id + '"]';
        else if (target === "electrician") sel = '[data-eid="' + id + '"]';
        else return;
        els = Array.prototype.slice.call(document.querySelectorAll(sel));
      }
      if (els.length) {
        var texts = getTexts();
        var dirty = false;
        Object.keys(texts).forEach(function (path) {
          var t = dsQuery(path);
          if (!t) return;
          var val = texts[path];
          for (var i = 0; i < els.length; i++) {
            var insideWithImg = els[i].contains && els[i].contains(t) &&
              typeof val === "string" && /data:(?:image|video)\//i.test(val);
            if (t === els[i] || (t.contains && t.contains(els[i])) || insideWithImg) {
              delete texts[path];
              dirty = true;
              return;
            }
          }
        });
        if (dirty) lsSet(LS_TEXTS, texts);
        /* صفحے کے محفوظ ایڈٹس (ues_edits) میں بھی پرانی تصویر والا اسنیپ شٹ نہ رہے */
        var edits = getPageEdits();
        var dirtyE = false;
        if (target === "policy") {
          Object.keys(edits).forEach(function (uid) {
            if (uid === id || uid.indexOf(id + "#") === 0) { delete edits[uid]; dirtyE = true; }
          });
        }
        var editEls = document.querySelectorAll("[data-ed-uid]");
        for (var j = 0; j < editEls.length; j++) {
          var ee = editEls[j];
          for (var k = 0; k < els.length; k++) {
            if (ee === els[k] || (els[k].contains && els[k].contains(ee))) {
              var uid2 = ee.getAttribute("data-ed-uid");
              var ev = edits[uid2];
              if (uid2 && Object.prototype.hasOwnProperty.call(edits, uid2) &&
                  (target === "policy" || (typeof ev === "string" && /data:(?:image|video)\//i.test(ev)))) {
                delete edits[uid2];
                dirtyE = true;
              }
              break;
            }
          }
        }
        if (dirtyE) lsSet(LS_EDITS, edits);
      }
      /* کارڈ کی تصویر بدلنے پر کسی بھی محفوظ اسنیپ شٹ میں بچی ہوئی پرانی base64 تصویر ختم */
      cleanupStaleImageSnapshots();
    } catch (e) { /* ignore */ }
  }

  /* پرانی تصویروں کا مواد جو محفوظ ٹیکسٹ/ایڈٹ اسنیپ شٹس میں بچ گیا ہو — خودکار صفائی */
  function cleanupStaleImageSnapshots() {
    scrubMediaSnapshotsStored();
    try { sanitizeBackupsStored(); } catch (eB) {}
  }

  function startLineEdit() {
    if (!dsSelected) {
      toast("پہلے کوئی باکس یا لائن منتخب کریں، پھر ✏️ متن بدلیں دبائیں!");
      return;
    }
    var el = dsSelected;
    var path = dsPathSel || dsPath(el);
    if (el.hasAttribute("data-tx")) { el.focus(); return; }
    txSnapshot[path] = sanitizeEditHtml(el.innerHTML);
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
      texts[path] = sanitizeEditHtml(el.innerHTML);
      changed++;
    });
    if (changed) lsSet(LS_TEXTS, texts);
    return changed;
  }

  function clearLineEdit(restore) {
    document.querySelectorAll("[data-tx]").forEach(function (el) {
      var path = el.getAttribute("data-tx-path");
      if (restore && path && txSnapshot.hasOwnProperty(path)) restoreHtmlKeepLang(el, txSnapshot[path]);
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
    var session = getSession();
    if (!session || session.role !== "owner") { stopEditMode(true); return; }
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
        ? (isEN() ? "🔀 Arrange mode: drag any section or card — or select it and press the ⬆️⬇️ buttons"
                  : "🔀 ترتیب موڈ: کسی سیکشن یا کارڈ کو پکڑ کر کھینچیں — یا منتخب کر کے ⬆️⬇️ بٹن دبائیں")
        : designModeOn
        ? (isEN() ? "🎨 Design mode: double-click any box/card to open the design panel — drag to move it"
                  : "🎨 ڈیزائن موڈ: کسی باکس/کارڈ پر ڈبل کلک کریں — ڈیزائن پینل کھلے گا (کھینچ کر جگہ بھی بدل سکتے ہیں)")
        : (isEN() ? "✏️ Edit mode: click any text to change it — everything on the page is editable"
                  : "✏️ ایڈٹ موڈ: کسی بھی ٹیکسٹ پر کلک کر کے بدلیں — جو بھی صفحے پر موجود ہے قابلِ ایڈٹ ہے");
    }
    if (designModeOn) {
      document.querySelectorAll("[data-ed]").forEach(function (el) {
        el.removeAttribute("contenteditable");
      });
      /* پینل اب ڈبل کلک پر کھلے گا (صرف ڈویلپر) — خود بخود نہیں */
      var panel = $("designPanel");
      if (panel) panel.hidden = true;
      toast(isEN()
        ? "🎨 Design mode: double-click any box/card to open the design panel"
        : "🎨 ڈیزائن موڈ: کسی بھی باکس/کارڈ پر ڈبل کلک کریں — ڈیزائن پینل کھل جائے گا");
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
    applyEditBarPad(); /* ایڈٹ بار کی بلندی بدلے تو فوٹر کی جگہ بھی بدلے */
  }

  /* ڈیزائن موڈ: کلک سے منتخب + کھینچ کر جگہ تبدیلی */
  function onDesignPointerDown(e) {
    if (!designModeOn || !editModeOn) return;
    if (e.target.closest && (e.target.closest("#designPanel") || e.target.closest("#editBar"))) return;
    if (e.target.closest && e.target.closest('[data-tx="1"]')) return; // متن ایڈٹ: کیرٹ لگنے دیں
    /* کٹریگری چپس / +/− بٹن: کلک سے فلٹر چلے — ڈریگ/ڈیزائن انتخاب نہیں (ڈبل کلک سے پینل کھلے گا) */
    if (e.target.closest && e.target.closest(".chip, .cat-btn, .cat-chooser")) return;
    /* 🖼️ تصویر بٹن، ➕✕👁 کارڈ کنٹرول اور ✏️ ایڈٹ پنسل: ان پر pointerdown سے
       click دبا نہ جائے — ورنہ ڈیزائن موڈ میں یہ بٹن مر جاتے تھے
       (تصویر نہیں بدلتی تھی / ایڈٹ فارم نہیں کھلتا تھا) */
    if (e.target.closest && e.target.closest(".ues-img-edit-btn, .card-ctrls, .btn-edit")) return;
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
  var pendingWrites = [];   /* اسٹوریج بھری ہونے پر رکی ہوئی محفوظ کاریوں — صفائی کے بعد خودکار دوبارہ */
  var cleanupRunning = false;

  function lsSet(key, value, silent, noQueue) {
    var json = "";
    try { json = JSON.stringify(value); } catch (eJ) { return false; }
    try {
      localStorage.setItem(key, json);
      return true;
    } catch (e) {
      /* اسٹوریج بھری: پہلے فaltu ڈیٹا (پرانی درخواستیں/ٹریفک/بیک اپ) صاف کر کے فوری دوبارہ کوشش */
      try {
        purgeJunkSync();
        localStorage.setItem(key, json);
        return true;
      } catch (e2) {}
      /* اگر caller خود ہی تصویر چھوٹی کر کے دوبارہ کوشش کر رہا ہے تو پرانی (بڑی) کاپی قطار میں نہ ڈالیں */
      if (noQueue) {
        scheduleStorageCleanup();
        return false;
      }
      /* ابھی بھری ہوئی — بڑی پرانی تصاویر خودکار چھوٹی کر کے یہ محفوظ کاری خودکار مکمل ہو */
      var existing = -1;
      for (var pi = 0; pi < pendingWrites.length; pi++) {
        if (pendingWrites[pi].key === key) { existing = pi; break; }
      }
      if (existing >= 0) pendingWrites[existing] = { key: key, json: json };
      else pendingWrites.push({ key: key, json: json });
      scheduleStorageCleanup();
      if (!silent) {
        try { toast(isEN() ? "⏳ Saving — old data is being cleaned automatically…" : "⏳ محفوظ ہو رہا ہے — پرانا ڈیٹا خودکار صاف ہو رہا ہے…"); } catch (e3) {}
      }
      return false;
    }
  }

  /* پرانی تصاویر/ویڈیوز کا base64 مواد محفوظ اسنیپ شٹس (ues_texts/ues_edits) سے فوراً ختم —
     براہِ راست localStorage پر، تاکہ خود کو دوبارہ queue/loop نہ کرے */
  function scrubMediaSnapshotsStored() {
    var freed = 0;
    [LS_TEXTS, LS_EDITS].forEach(function (k) {
      try {
        var raw = localStorage.getItem(k);
        if (!raw || raw.indexOf("data:") === -1) return;
        var obj = JSON.parse(raw);
        if (!obj || typeof obj !== "object" || Array.isArray(obj)) return;
        var changed = false;
        Object.keys(obj).forEach(function (key) {
          if (typeof obj[key] === "string" && /data:(?:image|video)\//i.test(obj[key])) {
            delete obj[key];
            changed = true;
          }
        });
        if (changed) {
          var next = JSON.stringify(obj);
          localStorage.setItem(k, next);
          freed += Math.max(0, raw.length - next.length);
        }
      } catch (e) {}
    });
    return freed;
  }

  /* فaltu/پرانا ڈیٹا فوری صفائی — بنا کسی تصویر کے (sync) */
  function purgeJunkSync() {
    scrubMediaSnapshotsStored();
    try {
      var reqs = lsGet(LS_REQUESTS, null);
      if (Array.isArray(reqs)) {
        var rdone = getDoneReqMap();
        var keep = reqs.filter(function (r) { return reqKeepForStorage(r, rdone); });
        if (keep.length !== reqs.length) localStorage.setItem(LS_REQUESTS, JSON.stringify(keep));
      }
    } catch (e) {}
    try {
      var tr = lsGet(LS_TRAFFIC, null);
      if (tr && typeof tr === "object") {
        var minKey = (function () {
          var d = new Date();
          d.setDate(d.getDate() - 90);
          return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        })();
        var dirty = false;
        Object.keys(tr).forEach(function (k) { if (k < minKey) { delete tr[k]; dirty = true; } });
        if (dirty) localStorage.setItem(LS_TRAFFIC, JSON.stringify(tr));
      }
    } catch (e) {}
    try {
      var b = lsGet(LS_BACKUP, null);
      if (Array.isArray(b)) {
        var slimB = sanitizeBackupList(b);
        var rawB = JSON.stringify(b);
        var nextB = JSON.stringify(slimB);
        if (nextB !== rawB) localStorage.setItem(LS_BACKUP, nextB);
      }
    } catch (e) {}
    try {
      var n = lsGet(LS_NOTIFS, null);
      if (Array.isArray(n)) {
        var nk = n.filter(function (x) { return x && Date.now() - (x.at || 0) < 7 * 24 * 3600 * 1000; }).slice(0, 30);
        if (nk.length !== n.length) localStorage.setItem(LS_NOTIFS, JSON.stringify(nk));
      }
    } catch (e) {}
    try {
      var g = lsGet(LS_BUGS, null);
      if (Array.isArray(g) && g.length > 40) localStorage.setItem(LS_BUGS, JSON.stringify(g.slice(0, 40)));
    } catch (e) {}
  }

  /* ---------- اسٹوریج بھر جائے تو تصویر محفوظ حد تک ہلکی کمپریس (معیار نہیں گھٹائیں) ----------
     پہلے 0.7× بار بار گھٹانے سے کچھ تصاویر 80×50px (بلر) بن گئی تھیں؛
     اب کم از کم 720px اور WebP 0.8 کی حد مقرر ہے تاکہ کسٹمر کو صاف تصویر دکھے۔ */
  function shrinkDataUrl(dataUrl, callback) {
    var img = new Image();
    img.onerror = function () { callback(""); };
    img.onload = function () {
      var w0 = img.width, h0 = img.height;
      if (!w0 || !h0) { callback(""); return; }
      var long = Math.max(w0, h0);
      var scale = Math.max(Math.min(1, 720 / long), Math.min(1, 1000 / long));
      var w = Math.max(1, Math.round(w0 * scale));
      var h = Math.max(1, Math.round(h0 * scale));
      var c = document.createElement("canvas");
      c.width = w; c.height = h;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      var d = "";
      try { d = c.toDataURL("image/webp", 0.8); } catch (e) { d = ""; }
      if (!d || d.indexOf("data:image/webp") !== 0) {
        try { d = c.toDataURL("image/jpeg", 0.8); } catch (e2) { d = ""; }
      }
      callback(d && d.length < dataUrl.length && d.length >= 14000 ? d : "");
    };
    img.src = dataUrl;
  }

  function findBigImg(v, best) {
    if (!v || typeof v !== "object") return best;
    var i, k, val;
    if (Array.isArray(v)) {
      for (i = 0; i < v.length; i++) {
        val = v[i];
        if (typeof val === "string" && val.indexOf("data:image") === 0) {
          if (!best || val.length > best.len) best = { arr: v, idx: i, len: val.length };
        } else if (val && typeof val === "object") best = findBigImg(val, best);
      }
      return best;
    }
    for (k in v) {
      if (!Object.prototype.hasOwnProperty.call(v, k)) continue;
      val = v[k];
      if (typeof val === "string" && val.indexOf("data:image") === 0) {
        if (!best || val.length > best.len) best = { obj: v, key: k, len: val.length };
      } else if (val && typeof val === "object") best = findBigImg(val, best);
    }
    return best;
  }

  /* محفوظ کرنے کی کوشش — ناکامی پر سب سے بڑی تصویر خودکار چھوٹی کر کے بار بار کوشش */
  function lsSetShrink(key, value, done) {
    if (lsSet(key, value, true, true)) { done(true); return; }
    var tries = 0;
    (function step() {
      var slot = findBigImg(value, null);
      if (!slot || tries >= 8) {
        /* تصاویر مزید چھوٹی نہیں ہو سکتیں — آخری (چھوٹی) کاپی صفائی کے بعد خودکار محفوظ ہو */
        lsSet(key, value, true);
        done(false);
        return;
      }
      tries++;
      var cur = slot.arr ? slot.arr[slot.idx] : slot.obj[slot.key];
      shrinkDataUrl(cur, function (next) {
        if (!next) { lsSet(key, value, true); done(false); return; }
        if (slot.arr) slot.arr[slot.idx] = next; else slot.obj[slot.key] = next;
        if (lsSet(key, value, true, true)) { done(true); return; }
        step();
      });
    })();
  }
  function appUtf8Bytes(str) {
    try {
      if (window.TextEncoder) return new TextEncoder().encode(String(str)).length;
    } catch (e) {}
    try { return unescape(encodeURIComponent(String(str))).length; } catch (e2) { return String(str).length * 2; }
  }
  /* متوقع cloud payload سائز — firebase-sync کا ہیلپر موجود ہو تو وہی استعمال کریں */
  function estimateSyncBytes(settingsCandidate) {
    var sJson = JSON.stringify(settingsCandidate || getSettings());
    if (typeof window.UES_syncPayloadBytes === "function") {
      try {
        var over = {};
        over[LS_SETTINGS] = sJson;
        return window.UES_syncPayloadBytes(over);
      } catch (e0) {}
    }
    var total = 0;
    APP_SYNC_KEYS.forEach(function (k) {
      var v = k === LS_SETTINGS ? sJson : (localStorage.getItem(k) || "");
      if (v) total += appUtf8Bytes(v) + k.length + 8;
    });
    return total + 128;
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
    /* ڈیفالٹ صرف پہلی بار — اگر ڈویلپر نے سب حذف کر دیا تو خالی ہی خالی رہے */
    if (stored === null || stored === undefined) {
      stored = defaultProducts();
      lsSet(LS_PRODUCTS, stored);
    }
    if (!Array.isArray(stored)) stored = [];
    return stored;
  }
  function saveProducts(list) { lsSet(LS_PRODUCTS, list); }
  function getRequests() {
    var raw = lsGet(LS_REQUESTS, []);
    if (!Array.isArray(raw)) return [];
    var done = getDoneReqMap();
    /* فیصلہ شدہ درخواست کی پرانی پینڈنگ کاپی (کلاؤڈ/پرانے ڈیوائس سے) ہمیشہ نظر انداز */
    return raw.filter(function (r) {
      if (!r) return false;
      if (r.id && done[r.id] && r.status === "pending") return false;
      return true;
    });
  }
  function saveRequests(list) { lsSet(LS_REQUESTS, list); }

  /* ========================= درخواستیں: فیصلے کے بعد خودکار حذف ========================= */
  /* منظور شدہ / مسترد درخواست صرف 3 سیکنڈ تک نظر آئے — پھر خودبخود حذف (اردو + انگلش دونوں موڈ میں) */
  /* فیصلہ شدہ درخواستوں کی مستقل شناخت (tombstones): پرانا ڈیوائس/کلاؤڈ سنک وہی درخواست
     واپس پینڈنگ بنا کر نہیں لا سکتا — نہ اونر پینل میں نہ مینیجر/سی ای او کے پینل میں */
  function getDoneReqIds() {
    var arr = lsGet(LS_REQ_DONE, []);
    return Array.isArray(arr) ? arr : [];
  }
  function getDoneReqMap() {
    var arr = getDoneReqIds();
    var m = {};
    for (var i = 0; i < arr.length; i++) {
      if (typeof arr[i] === "string") m[arr[i]] = true;
    }
    return m;
  }
  function markReqDone(id) {
    if (!id) return;
    var arr = getDoneReqIds();
    if (arr.indexOf(id) === -1) {
      arr.push(id);
      if (arr.length > 300) arr = arr.slice(arr.length - 300);
      lsSet(LS_REQ_DONE, arr);
    }
  }
  function reqVisible(r) {
    if (!r) return false;
    if (r.status === "pending") {
      /* جس درخواست کا فیصلہ ہو چکا — پرانی پینڈنگ کاپی دوبارہ ہرگز نہ دکھے */
      return !(r.id && getDoneReqMap()[r.id]);
    }
    return !!(r.decidedAt && Date.now() - r.decidedAt < 3000);
  }
  /* اسٹوریج میں رکھنے کے قابل درخواست: پینڈنگ (30 دن تک، فیصلہ شدہ نہیں) یا تازہ فیصلہ شدہ (3 سیکنڈ) */
  function reqKeepForStorage(r, done) {
    if (!r) return false;
    var isDone = !!(r.id && done && done[r.id]);
    if (r.status === "pending") {
      return !isDone && Date.now() - (r.at || 0) < 30 * 24 * 3600 * 1000;
    }
    return !!(r.decidedAt && Date.now() - r.decidedAt < 3000);
  }
  function purgeDecidedRequests() {
    var raw = lsGet(LS_REQUESTS, null);
    if (!Array.isArray(raw)) raw = [];
    var done = getDoneReqMap();
    var keep = raw.filter(function (r) { return reqKeepForStorage(r, done); });
    if (keep.length !== raw.length) { saveRequests(keep); return true; }
    return false;
  }
  function scheduleRequestCleanup() {
    setTimeout(function () {
      try { purgeDecidedRequests(); } catch (e) {}
      try { renderPending(); } catch (e) {}
      try { renderMyRequests(); } catch (e) {}
      try { renderOwnerStats(); } catch (e) {}
    }, 3300);
  }

  /* ========================= فیصلے کی اطلاع (ڈویلپر → مینیجر/سی ای او) =========================
     ڈویلپر جب منظور/مسترد کرے تو درخواست دینے والے کو اگلی بار لاگ ان کرتے ہوئے
     اطلاع ملے — اور اطلاع کچھ دیر بعد خودبخود ختم ہو جائے (دوبارہ نہ آئے) */
  function getNotifs() { return lsGet(LS_NOTIFS, []); }
  function saveNotifs(list) { lsSet(LS_NOTIFS, list); }

  function notifyDecision(req, status) {
    if (!req || !req.byUser) return; /* صرف درخواست دینے والے کو اطلاع */
    try {
      var list = getNotifs();
      list.unshift({
        id: "n" + Date.now() + Math.random().toString(36).slice(2, 6),
        to: req.byUser,
        label: req.label || req.productName || "",
        status: status, /* approved | rejected */
        at: Date.now(),
        shownAt: 0
      });
      /* زیادہ سے زیادہ 30 اطلاعات محفوظ رکھیں، ہفتہ بھر پرانی خودکار حذف */
      list = list.filter(function (n) { return Date.now() - (n.at || 0) < 7 * 24 * 3600 * 1000; }).slice(0, 30);
      saveNotifs(list);
    } catch (e) {}
  }

  function showDecisionNotifications(session) {
    if (!session || session.role === "owner") return; /* ڈویلپر کو اپنے فیصلے کی اطلاع نہیں چاہیے */
    var list = getNotifs();
    var mine = list.filter(function (n) { return n.to === session.user && !n.shownAt; });
    if (!mine.length) return;
    mine.forEach(function (n) { n.shownAt = Date.now(); });
    saveNotifs(list);
    var i = 0;
    function showNext() {
      if (i >= mine.length) {
        /* اطلاعات دکھا چکیں — تھوڑی دیر بعد خودبخود ختم کر دیں
           (کلاؤڈ سنک کی واپسی سے بچنے کے لیے صفائی دو بار چلائیں) */
        var clearShown = function () {
          try { saveNotifs(getNotifs().filter(function (n) { return !n.shownAt; })); } catch (e) {}
        };
        setTimeout(clearShown, 4500);
        setTimeout(clearShown, 7500);
        return;
      }
      var n = mine[i++];
      var head = n.status === "approved"
        ? (isEN() ? "✅ Your request was APPROVED: " : "✅ آپ کی درخواست منظور ہو گئی: ")
        : (isEN() ? "❌ Your request was REJECTED: " : "❌ آپ کی درخواست مسترد ہو گئی: ");
      var tail = isEN() ? " — by Developer" : " — ڈویلپر نے فیصلہ کیا";
      toast(head + (n.label || "") + tail, 6000);
      setTimeout(showNext, 6400);
    }
    showNext();
  }

  /* ========================= DOM helpers ========================= */
  function $(id) { return document.getElementById(id); }
  function on(el, ev, fn) { if (el) el.addEventListener(ev, fn); }

  var toastTimer = null;
  function toast(msg, ms) {
    var t = $("toast");
    if (!t) return;
    /* انگلش موڈ میں ٹوسٹ بھی انگلش میں — ہر لفظ خودکار ترجمہ */
    try { if (isEN() && window.UES_trEn) msg = window.UES_trEn(msg); } catch (e) {}
    t.textContent = msg;
    t.hidden = false;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove("show");
      t.hidden = true;
    }, ms || 2600);
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatPrice(n) {
    /* اردو موڈ: "5,200 روپے" (نمبر دائیں، روپے بائیں) — انگلش موڈ: "Rs. 5,200" */
    if (isEN()) return "Rs. " + Number(n).toLocaleString("en-PK");
    return Number(n).toLocaleString("en-PK") + " روپے";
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
  var activeCat = "all";      /* نمایاں مصنوعات کا فلٹر */
  var dealCat = "all";        /* خصوصی رعایت کا الگ فلٹر (نمایاں مصنوعات سے مستقل الگ) */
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

  /* صرف تصویر ایڈٹ / تبدیلی کا اختیار (چیف ایگزیکیوٹو، مینیجر، ویب ڈویلپر) */
  function canEditImages() {
    var s = getSession();
    return !!s && (s.role === "owner" || s.role === "ceo" || s.role === "manager");
  }

  function imgEditBtn(target, id) {
    if (!canEditImages()) return "";
    return '<button type="button" class="ues-img-edit-btn" data-imgtarget="' + esc(target) +
      '" data-imgid="' + esc(id) + '" title="تصویر ایڈٹ کریں (کروپ، روشنی)">🖼️</button>';
  }

  /* ---- انتظامیہ: ہر کارڈ پر سائز رہنما ---- */
  /* ہر سیکشن کی کارڈ میڈیا کی بنیادی شکل/سائز — تصویر ایڈ کرتے وقت کاٹی نہ جائے */
  var CARD_IMG_SIZE = {
    product: "16:10 — 800×500",
    dealer: "4:3 — 800×600",
    occasion: "4:3 — 800×600",
    electrician: "4:3 — 800×600",
    category: "1:1 — 500×500"
  };

  /* انتظامیہ کو ہر کارڈ پر بتائیں کہ اس سیکشن میں کتنی سائز کی تصویر لگانی ہے */
  function imgSizeHint(target) {
    if (!canEditImages()) return "";
    var s = CARD_IMG_SIZE[target];
    if (!s) return "";
    var urTxt = "📐 سائز " + s;
    var enTxt = "📐 Size " + s;
    var tipUr = "اس کارڈ کے لیے تجویز کردہ تصویر سائز";
    var tipEn = "Recommended image size for this card";
    return '<span class="ues-size-hint" data-ur="' + esc(urTxt) + '" data-en="' + esc(enTxt) +
      '" title="' + esc(isEN() ? tipEn : tipUr) + '">' + esc(isEN() ? enTxt : urTxt) + '</span>';
  }

  /* ---- ہر کارڈ پر لائک / ڈس لائک بٹن + کاؤنٹر (گاہک کے لیے) ---- */
  function getReactions() {
    var v = lsGet(LS_REACTIONS, null);
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  }
  function getMyReactions() {
    var v = lsGet(LS_MY_REACT, null);
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  }
  function reactionBarHTML(id) {
    var key = String(id || "");
    if (!key) return "";
    var row = getReactions()[key] || {};
    var mine = getMyReactions()[key] || "";
    var l = Math.max(0, Number(row.l) || 0);
    var d = Math.max(0, Number(row.d) || 0);
    var en = isEN();
    return '<div class="ues-react' + (mine ? " is-voted" : "") + '" data-nolang="1" data-react-id="' + esc(key) + '">' +
      '<button type="button" class="ues-react-btn' + (mine === "l" ? " active" : "") + '" data-react="l" ' +
        'title="Like / لائک" aria-label="Like">' +
        '<span class="ues-react-label">' + (en ? "👍 Like" : "👍 لائک") + '</span>' +
        ' <span class="ues-react-n">' + l + "</span></button>" +
      '<button type="button" class="ues-react-btn' + (mine === "d" ? " active" : "") + '" data-react="d" ' +
        'title="Dislike / ڈس لائیک" aria-label="Dislike">' +
        '<span class="ues-react-label">' + (en ? "👎 Dislike" : "👎 ڈس لائیک") + '</span>' +
        ' <span class="ues-react-n">' + d + "</span></button>" +
      "</div>";
  }
  function refreshReactionLabels() {
    var en = isEN();
    document.querySelectorAll(".ues-react .ues-react-btn").forEach(function (b) {
      var lbl = b.querySelector(".ues-react-label");
      if (!lbl) return;
      lbl.textContent = b.getAttribute("data-react") === "l"
        ? (en ? "👍 Like" : "👍 لائک")
        : (en ? "👎 Dislike" : "👎 ڈس لائیک");
    });
  }
  function updateReactionBars(id) {
    var key = String(id || "");
    var row = getReactions()[key] || {};
    var mine = getMyReactions()[key] || "";
    var l = Math.max(0, Number(row.l) || 0);
    var d = Math.max(0, Number(row.d) || 0);
    document.querySelectorAll(".ues-react").forEach(function (bar) {
      if (bar.getAttribute("data-react-id") !== key) return;
      bar.classList.toggle("is-voted", !!mine);
      var lb = bar.querySelector('[data-react="l"]');
      var db = bar.querySelector('[data-react="d"]');
      if (lb) { lb.classList.toggle("active", mine === "l"); var ln = lb.querySelector(".ues-react-n"); if (ln) ln.textContent = String(l); }
      if (db) { db.classList.toggle("active", mine === "d"); var dn = db.querySelector(".ues-react-n"); if (dn) dn.textContent = String(d); }
    });
  }
  function handleReactionClick(e) {
    var btn = e.target.closest && e.target.closest("[data-react]");
    if (!btn || !btn.closest(".ues-react")) return;
    e.preventDefault();
    e.stopPropagation();
    var bar = btn.closest("[data-react-id]");
    if (!bar) return;
    var id = bar.getAttribute("data-react-id");
    var vote = btn.getAttribute("data-react");
    if (vote !== "l" && vote !== "d") return;
    var all = getReactions(), mine = getMyReactions();
    var row = all[id] || { l: 0, d: 0 };
    var prev = mine[id] || "";
    if (prev === vote) {
      row[vote] = Math.max(0, (Number(row[vote]) || 0) - 1);
      delete mine[id];
    } else {
      if (prev) row[prev] = Math.max(0, (Number(row[prev]) || 0) - 1);
      row[vote] = (Number(row[vote]) || 0) + 1;
      mine[id] = vote;
    }
    all[id] = row;
    lsSet(LS_REACTIONS, all);
    try { localStorage.setItem(LS_MY_REACT, JSON.stringify(mine)); } catch (eMy) {}
    updateReactionBars(id);
  }
  document.addEventListener("click", handleReactionClick, true);

  /* ---- ہر کارڈ پر انتظامیہ کنٹرولز: ➕ نیا کارڈ، ✕ مستقل حذف، 👁 چھپائیں/دکھائیں ---- */
  function cardCtrls(type, id, hidden, src) {
    if (!getSession()) return "";
    var eyeTitle = hidden
      ? (isEN() ? "Show again" : "دوبارہ ظاہر کریں")
      : (isEN() ? "Hide temporarily" : "عوری طور پر چھپائیں");
    return '<span class="card-ctrls" data-ctrls="' + esc(type) + '">' +
      '<button type="button" class="cc cc-add" data-cardadd="' + esc(type) + '" data-cardsrc="' + esc(src || "") + '" title="' +
        (isEN() ? "Add new card" : "نیا کارڈ شامل کریں") + '">➕</button>' +
      '<button type="button" class="cc cc-del" data-carddel="' + esc(type) + '|' + esc(id) + '" title="' +
        (isEN() ? "Delete permanently" : "مستقل طور پر حذف کریں") + '">✕</button>' +
      '<button type="button" class="cc cc-eye" data-cardeye="' + esc(type) + '|' + esc(id) + '" data-eyesrc="' + esc(src || "") + '" title="' +
        esc(eyeTitle) + '">' + (hidden ? "🙈" : "👁") + '</button>' +
      '</span>';
  }

  /* کیٹیگری کارڈ پر انتظامیہ کنٹرولز: ➕ نیا کارڈ، ✕ حذف — صرف ویب ڈویلپر (اونر)
     (سیٹنگز → 🗂 کیٹیگریز ٹیب بھی صرف اونر کے لیے ہی کھلتا ہے) */
  function categoryCardCtrls(id) {
    var s = getSession();
    if (!s || s.role !== "owner") return "";
    return '<span class="card-ctrls" data-ctrls="category">' +
      '<button type="button" class="cc cc-add" data-cardadd="category" title="' +
        (isEN() ? "Add new category" : "نئی کیٹیگری شامل کریں") + '">➕</button>' +
      '<button type="button" class="cc cc-del" data-carddel="category|' + esc(id) + '" title="' +
        (isEN() ? "Delete category" : "کیٹیگری حذف کریں") + '">✕</button>' +
      '</span>';
  }

  /* نمایاں مصنوعات اور خصوصی رعایت — دونوں کی چھپائی بالکل الگ (کوئی مشترک پرانیhidden نہیں) */
  function productHiddenIn(p, section) {
    if (!p) return false;
    if (section === "deal") {
      return typeof p.hiddenDeal === "boolean" ? p.hiddenDeal : false;
    }
    return typeof p.hiddenFeatured === "boolean" ? p.hiddenFeatured : false;
  }

  /* دونوں سیکشنز کے پرانے مشترک ڈیٹا کو ایک بار الگ الگ نشان دہی میں بدلیں:
     - deal صرف واضح نشان سے طے ہوگا، پرانی قیمت سے خودکار نہیں
     - پرانا مشترک hidden الگ hiddenDeal / hiddenFeatured بن جائے گا
     تاکہ کوئی موجودہ کارڈ غائب نہ ہو اور آئندہ دونوں سیکشنز میں کوئی تعلق نہ رہے */
  function ensureIndependentSectionFlags() {
    var list = getProducts();
    var changed = false;
    list.forEach(function (p) {
      if (!p) return;
      var wasDeal = p.deal === true || (p.oldPrice && Number(p.oldPrice) > Number(p.price));
      if (typeof p.deal !== "boolean") { p.deal = !!wasDeal; changed = true; }
      if (p.hidden !== undefined) {
        if (typeof p.hiddenDeal !== "boolean") p.hiddenDeal = !!p.hidden;
        if (typeof p.hiddenFeatured !== "boolean") p.hiddenFeatured = !!p.hidden;
        delete p.hidden;
        changed = true;
      }
      if (typeof p.hiddenDeal !== "boolean") { p.hiddenDeal = false; changed = true; }
      if (typeof p.hiddenFeatured !== "boolean") { p.hiddenFeatured = false; changed = true; }
    });
    if (changed) saveProducts(list);
  }
  function cardHiddenClass(item, section) {
    var hid = (item && (section === "deal" || section === "featured"))
      ? productHiddenIn(item, section)
      : !!(item && item.hidden);
    return hid ? " is-hidden-item" : "";
  }

  /* سیٹنگز کا مخصوص ٹیب کھولیں (➕ بٹن سے نیا کارڈ شامل کرنے کے لیے) */
  /* نئی پروڈکٹ فارم کا موڈ:
     deal   = ڈسکاؤنٹ سیکشن کی اینٹری → "پرانی قیمت" + رعایت فیصد (لکھنا ضروری)
     دیگر   = نمایاں مصنوعات کی اینٹری → صرف "قیمت" (پرانی قیمت بالکل نہیں) */
  var spDealMode = false;
  function setSpDealMode(on) {
    spDealMode = !!on;
    if (!spDealMode && $("spOldPrice")) $("spOldPrice").value = "";
    var oldLbl = $("spOldPrice") ? $("spOldPrice").closest("label") : null;
    if (oldLbl) oldLbl.hidden = !on;
    var box = document.querySelector("#stab-products .discount-box");
    if (box) box.hidden = !on;
    var pl = $("spPrice") ? $("spPrice").closest("label") : null;
    if (pl && pl.firstChild && pl.firstChild.nodeType === 3) {
      /* زبان واکر (_origUr) سے دوبارہ ترجمہ ہو سکے — اصل اردو لیبل بھی بدلیں */
      pl.firstChild._origUr = on ? "نئی قیمت" : "قیمت";
      pl.firstChild.textContent = on
        ? (isEN() ? "New Price" : "نئی قیمت")
        : (isEN() ? "Price" : "قیمت");
    }
  }

  function openSettingsTab(stab, source) {
    var session = getSession();
    if (!session) {
      toast(isEN() ? "Log in first to add a card!" : "نیا کارڈ شامل کرنے کے لیے پہے لاگ ان کریں!");
      openModal("loginModal");
      return;
    }
    openSettings();
    if ($("settingsModal") && $("settingsModal").hidden) return;
    var btn = document.querySelector('#settingsTabs .tab-btn[data-stab="' + stab + '"]');
    if (!btn || btn.hidden) {
      toast(isEN() ? "This section is for the website developer only." : "یہ حصہ صرف ویب ڈویلپر (اونر) کے لیے ہے!");
      return;
    }
    btn.click();
    /* خصوصی رعایت سے کھولے تو پرانی قیمت والا فارم، ورنہ نمایاں مصنوعات والا (بغیر پرانی قیمت) */
    if (stab === "products") setSpDealMode(source === "deal");
    var pane = $("stab-" + stab);
    if (pane) {
      var inp = pane.querySelector("input, textarea");
      if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) { try { inp.focus(); } catch (e2) {} } }
    }
  }

  var CARD_ADD_TAB = { product: "products", dealer: "dealers", electrician: "electricians", occasion: "occasions" };

  function cardAdd(type, src) {
    if (type === "category") { categoriesAddPrompt(); return; }
    openSettingsTab(CARD_ADD_TAB[type] || "products", src);
  }

  /* کیٹیگریز سیکشن کے ➕ بٹن سے براہِ راست نئی کیٹیگری (نام + آئیکن) */
  function categoriesAddPrompt() {
    var session = getSession();
    if (!session || session.role !== "owner") {
      toast(isEN() ? "Only the developer can add categories." : "کیٹیگری شامل کرنا صرف ویب ڈویلپر کے لیے ہے!");
      return;
    }
    var name = window.prompt(isEN() ? "New category name:" : "نئی کیٹیگری کا نام:", "");
    if (name === null) return;
    name = String(name).trim();
    if (!name) { toast(isEN() ? "Category name is required!" : "کیٹیگری کا نام لازمی ہے!"); return; }
    var icon = window.prompt(isEN() ? "Icon emoji (optional):" : "آئیکن ایموجی (اختیاری):", "⚡");
    if (icon !== null && String(icon).trim()) icon = String(icon).trim();
    else icon = "⚡";
    var list = getCategories();
    var nc = { id: "c" + Date.now(), name: name, icon: icon, sampleSeeded: true };
    list.push(nc);
    saveCategories(list);
    addSampleProductForCategory(nc, "both");
    renderCategories();
    renderCatsList();
    renderProducts();
    renderDeals();
    applySettings();
    try { fillProductSelect(); } catch (eFill) {}
    toast(isEN() ? ("Category added: " + name) : ("🗂 نئی کیٹیگری شامل ہو گئی: " + name));
  }

  function cardDelete(type, id) {
    var session = getSession();
    if (!session) return;
    if (type === "category") {
      if (session.role !== "owner") { toast(isEN() ? "Only the developer can delete categories." : "کیٹیگری حذف کرنا صرف ویب ڈویلپر کے لیے ہے!"); return; }
      categoriesDelete(id); /* اندر کنفرم + کم از کم ایک کیٹیگری کی پابندی موجود ہے */
      return;
    }
    if (type === "product") {
      if (session.role !== "owner") { toast(isEN() ? "Only the developer can delete products." : "صرف ویب ڈویلپر کے لیے پروڈکٹ حذف ہو سکتا ہے!"); return; }
      settingsDeleteProduct(id); /* اونر کی اجازت اندر موجود */
    } else if (type === "dealer") {
      if (session.role !== "owner") { toast(isEN() ? "Only the developer can delete dealer cards." : "ڈیلر کارڈ حذف کرنا صرف ویب ڈویلپر کے لیے ہے!"); return; }
      dealersDelete(id);
    } else if (type === "electrician") {
      if (session.role !== "owner" && session.role !== "ceo" && session.role !== "manager") { toast(isEN() ? "This is for management only." : "یہ صرف مینجمنٹ کے لیے ہے!"); return; }
      electriciansDelete(id);
    } else if (type === "occasion") {
      if (session.role !== "owner" && session.role !== "ceo" && session.role !== "manager") return;
      occasionsDelete(id);
    }
  }

  function itemToggleHidden(type, id, section) {
    var session = getSession();
    if (!session) return;
    var get, save, render, label;
    if (type === "product") { get = getProducts; save = saveProducts; render = renderAllProducts; label = isEN() ? "Product" : "پروڈکٹ"; }
    else if (type === "dealer") { get = getDealers; save = saveDealers; render = renderDealers; label = isEN() ? "Dealer card" : "ڈیلر کارڈ"; }
    else if (type === "electrician") { get = getElectricians; save = saveElectricians; render = renderElectricians; label = isEN() ? "Electrician" : "کاریگر"; }
    else if (type === "occasion") { get = getOccasions; save = saveOccasions; render = renderOccasions; label = isEN() ? "Photo" : "تصویر"; }
    else return;
    var list = get();
    var item = list.find(function (x) { return x.id === id; });
    if (!item) return;
    var nowHidden;
    if (type === "product") {
      var sec = section === "deal" ? "deal" : "featured";
      nowHidden = !productHiddenIn(item, sec);
      if (sec === "deal") item.hiddenDeal = nowHidden;
      else item.hiddenFeatured = nowHidden;
      label = isEN()
        ? (sec === "deal" ? "Special Discount product" : "Featured product")
        : (sec === "deal" ? "خصوصی رعایت کا کارڈ" : "نمایاں مصنوعات کا کارڈ");
    } else {
      item.hidden = !item.hidden;
      nowHidden = !!item.hidden;
    }
    save(list);
    render();
    if (type === "occasion") renderOccasionsList();
    toast(nowHidden
      ? ("🙈 " + label + " " + (isEN() ? "hidden — only staff can see it now." : "چھپا دیا گیا — صرف انتظامیہ کو نظر آئے گا۔"))
      : ("👁 " + label + " " + (isEN() ? "visible again for everyone." : "دوبارہ سب لوگوں کو نظر آئے گا۔")));
  }

  /* کارڈ کنٹرولز پر کلک — capture تاکہ کارڈ/لائٹ باکس کا کلک نہ چلے */
  function handleCardCtrlClick(e) {
    var b = e.target.closest && e.target.closest("[data-cardadd],[data-carddel],[data-cardeye]");
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    if (b.hasAttribute("data-cardadd")) { cardAdd(b.getAttribute("data-cardadd"), b.getAttribute("data-cardsrc") || ""); return; }
    if (b.hasAttribute("data-carddel")) {
      var pd = b.getAttribute("data-carddel").split("|");
      cardDelete(pd[0], pd[1]);
      return;
    }
    var pe = b.getAttribute("data-cardeye").split("|");
    itemToggleHidden(pe[0], pe[1], b.getAttribute("data-eyesrc") || "");
  }

  function productCardHTML(p, isDeal) {
    /* data-fb: ٹوٹی/خراب تصویر پر یہ ایموجی لگ جائے (نیچے error listener) */
    var sec = isDeal ? "deal" : "featured";
    var pHidden = productHiddenIn(p, sec);
    var media = p.image
      ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" data-fb="' + esc(p.icon || "⚡") +
        '" loading="lazy" decoding="async">'
      : '<span>' + esc(p.icon || "⚡") + '</span>';
    var pct = discountPercent(p.oldPrice, p.price);
    /* تصاویر کے دائیں کونے والی "X% رعایت" ٹیگ بالکل ختم — صرف قیمت کے ساتھ فیصد بلینک کرتی رہے گی */
    var tag = "";
    var editBtn = canEditProducts()
      ? '<button type="button" class="btn-edit" data-edit="' + esc(p.id) + '" data-editsrc="' + (isDeal ? "deal" : "featured") + '" title="ایڈٹ">✏️</button>'
      : "";
    /* خصوصی رعایت: دائیں = نئی قیمت، درمیان = پرانی قیمت (کراس)، بائیں = رعایت ٪ */
    var priceRow;
    if (isDeal && pct > 0) {
      priceRow = '<div class="product-price-row deal-price-row">' +
        '<span class="product-price">' + formatPrice(p.price) + '</span>' +
        '<span class="product-old">' + formatPrice(p.oldPrice) + '</span>' +
        '<span class="product-disc">' + pct + '%</span>' +
        '</div>';
    } else {
      priceRow = '<div class="product-price-row">' +
        '<span class="product-price">' + formatPrice(p.price) + '</span>' + '</div>';
    }
    return '' +
      '<article class="product-card' + cardHiddenClass(p, sec) + '" data-pid="' + esc(p.id) + '" data-ordkey="' + esc(p.id) + '">' +
        '<div class="product-media">' + media + tag + imgEditBtn("product", p.id) +
          imgSizeHint("product") +
          cardCtrls("product", p.id, pHidden, sec) + '</div>' +
        '<div class="product-body">' +
          '<h3 class="product-name">' + esc(p.name) + '</h3>' +
          '<div class="product-meta">زمرہ: ' + esc(CAT_NAMES[p.cat] || "دیگر") +
            ' • تھوک اور پرچون</div>' +
          priceRow +
          '<div class="product-actions">' +
            '<button type="button" class="btn-cart" data-add="' + esc(p.id) + '">کارٹ میں ڈالیں</button>' +
            editBtn +
          '</div>' +
          reactionBarHTML(p.id) +
        '</div>' +
      '</article>';
  }

  function filteredProducts() {
    var hasSession = !!getSession();
    return getProducts().filter(function (p) {
      if (p && p.sampleFor === "deals") return false; /* خصوصی رعایت کا نمونہ صرف اُسی سیکشن میں */
      if (productHiddenIn(p, "featured") && !hasSession) return false; /* چھپی ہوئی پروڈکٹ صرف انتظامیہ کو */
      var catOk = activeCat === "all" || p.cat === activeCat;
      var term = searchTerm.trim().toLowerCase();
      var searchOk = !term ||
        p.name.toLowerCase().indexOf(term) !== -1 ||
        (CAT_NAMES[p.cat] || "").toLowerCase().indexOf(term) !== -1;
      return catOk && searchOk;
    });
  }

  function isDealProduct(p) {
    /* خصوصی رعایت میں صرف وہی کارڈ جو اس سیکشن میں واضح طور پر شامل کیا گیا ہو */
    return !!(p && p.deal === true);
  }

  function renderProducts() {
    var grid = $("productGrid");
    var empty = $("emptyMsg");
    if (!grid) return;
    /* نمایاں مصنوعات = مکمل فہرست — ڈسکاؤنٹ سیکشن سے بالکل آزاد (چاہے دونوں میں ایک ہی پروڈکٹ/تصویر ہو) */
    var show = filteredProducts();
    grid.innerHTML = show.map(function (p) { return productCardHTML(p, false); }).join("");
    if (empty) empty.hidden = show.length > 0;
    syncChips();
  }

  function renderDeals() {
    var grid = $("dealGrid");
    if (!grid) return;
    var hasSession = !!getSession();
    var deals = getProducts().filter(function (p) {
      if (p && p.sampleFor === "featured") return false; /* نمایاں مصنوعات کا نمونہ صرف اُسی سیکشن میں */
      if (productHiddenIn(p, "deal") && !hasSession) return false;
      /* صرف واضح deal نشان — پرانی قیمت/نئی قیمت سے خودکار شمولیت ختم (نمایاں مصنوعات سے کوئی تعلق نہیں) */
      if (p.deal !== true) return false;
      /* اپنا الگ کٹریگری فلٹر — نمایاں مصنوعات سے کوئی تعلق نہیں */
      if (dealCat !== "all" && p.cat !== dealCat) return false;
      return true;
    });
    grid.innerHTML = deals.length
      ? deals.map(function (p) { return productCardHTML(p, true); }).join("")
      : '<p class="empty-msg deal-empty">' + (isEN() ? "No items in this category yet." : "اس کٹریگری میں ابھی کوئی آئٹم موجود نہیں۔") + "</p>";
  }

  function renderAllProducts() {
    renderProducts();
    renderDeals();
    renderOccasions();
    renderDealers();
    renderElectricians();
    applyDesign(); // پروڈکٹ کارڈس کی ڈیزائن بھی بحال رہے
  }

  /* ========================= خاص مواقع کی تصاویر ========================= */
  var LS_OCCASIONS = "ues_occasions_v1";

  function getOccasions() {
    var list = lsGet(LS_OCCASIONS, null);
    return Array.isArray(list) ? list : [];
  }
  function saveOccasions(list) { lsSet(LS_OCCASIONS, list); }

  /* ---- مواقع: یکساں کارڈ + نام درمیان + تاریخ نیچے + آگے/پیچھے بٹن ---- */
  var occView = { idx: 0, seen: null, scrolled: false, n: 0, total: 0 };
  var OCC_MONTHS_UR = ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"];
  var OCC_MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function occDateText(o) {
    var d = null;
    if (o.date && /^\d{4}-\d{2}-\d{2}$/.test(o.date)) {
      var p = o.date.split("-");
      d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    } else if (o.at) {
      d = new Date(o.at);
    }
    if (!d || isNaN(d.getTime())) return "";
    return isEN()
      ? (d.getDate() + " " + OCC_MONTHS_EN[d.getMonth()] + " " + d.getFullYear())
      : (d.getDate() + " " + OCC_MONTHS_UR[d.getMonth()] + " " + d.getFullYear());
  }

  /* سب سے زیادہ درمیان (center) میں واقع کارڈ کی شناخت — وہی درمیان سے بڑی نظر آئے */
  function occCurrentIdx(grid) {
    var cards = grid.querySelectorAll(".occ-card");
    if (!cards.length) return 0;
    var gr = grid.getBoundingClientRect();
    var cx = gr.left + gr.width / 2;
    var best = 0, bestD = Infinity;
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      var d = Math.abs((r.left + r.width / 2) - cx);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function occMarkCenter() {
    var grid = $("occGrid");
    if (!grid) return;
    var cards = grid.querySelectorAll(".occ-card");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.toggle("is-center", i === occView.idx);
    }
  }

  function updateOccNav() {
    var counter = $("occCounter");
    var n = occView.n;
    var total = occView.total || n;
    var cur = n ? Math.min(occView.idx + 1, n) : 0;
    if (counter) {
      counter.textContent = isEN()
        ? ("📸 " + cur + " / " + n + " photos")
        : ("📸 " + cur + " / " + n + " تصاویر");
      counter.classList.toggle("all-seen", !!(occView.seen && occView.seen.size >= n && n > 0));
    }
    var prev = $("occPrev"), next = $("occNext");
    if (prev) prev.disabled = occView.idx <= 0;
    /* نیچے/بائٹوں کی سیٹ صرف حقیقی تصاویر کے اندر (نیا کارڈ آخر میں ہوتا ہے) */
    if (next) next.disabled = occView.idx >= Math.max(0, (occView.n || occView.total) - 1);
    occMarkCenter();
    /* خودکار سکرول (آخری سیکشن پر جانا) مکمل ختم — صرف صارف کی اپنی حرکت پر سکرول ہو */
  }

  function occGo(dir) {
    var grid = $("occGrid");
    if (!grid) return;
    var cards = grid.querySelectorAll(".occ-card");
    if (!cards.length) return;
    var next = Math.max(0, Math.min(cards.length - 1, occView.idx + dir));
    if (next === occView.idx) { occMarkCenter(); return; }
    occView.idx = next;
    var step = cards[0].getBoundingClientRect().width +
      (parseFloat(getComputedStyle(grid).gap) || 16);
    /* RTL (اردو) میں scrollLeft منفی جاتا ہے، LTR میں مثبت */
    var rtl = document.documentElement.dir === "rtl";
    var target = rtl ? -(next * step) : (next * step);
    if (grid.scrollTo) grid.scrollTo({ left: target, behavior: "smooth" });
    else grid.scrollLeft = target;
    updateOccNav();
    window.setTimeout(occMarkCenter, 60);
  }

  function renderOccasions() {
    var grid = $("occGrid");
    if (!grid) return;
    var session = getSession();
    var list = getOccasions().filter(function (o) { return !o.hidden || session; });
    var realN = list.length;
    var empty = $("occEmpty");
    if (empty) empty.hidden = realN > 0 || !!session;
    var nav = $("occNav");
    grid.classList.remove("occ-wheel");
    if (!realN && !session) {
      grid.innerHTML = "";
      if (nav) nav.hidden = true;
      occView.n = 0;
      occView.total = 0;
      occView.idx = 0;
      occView.seen = null;
      occView.scrolled = false;
      updateOccNav(); /* خالی حالت میں بھی شمار انگریزی/اردو درست رہے */
      if (occView.timer) { window.clearInterval(occView.timer); occView.timer = null; }
      return;
    }
    if (nav) nav.hidden = realN === 0;
    grid.classList.add("occ-carousel");
    var canEdit = !!session;
    var html = list.map(function (o) {
      var media = o.image
        ? '<img src="' + esc(o.image) + '" alt="' + esc(o.title) + '" loading="lazy">'
        : '<span class="occ-icon">🎉</span>';
      var date = occDateText(o);
      var desc = String(o.desc || "").trim();
      var oid = esc(o.id);
      /* تین پٹیاں: 1) موقع/عنوان 2) تاریخ 3) تفصیل — ہر پٹی انتظامیہ کے لیے قابلِ ایڈٹ */
      var strips = '<div class="occ-strip occ-strip-name">' + esc(o.title) +
        (canEdit ? '<button type="button" class="occ-pencil" data-occft="' + oid + '" title="' +
          (isEN() ? "Edit name" : "نام بدلیں") + '">✏️</button>' : "") +
        '</div>';
      if (date) {
        strips += '<div class="occ-strip occ-strip-date">' + esc(date) +
          (canEdit ? '<button type="button" class="occ-pencil" data-occfd="' + oid + '" title="' +
            (isEN() ? "Edit date" : "تاریخ بدلیں") + '">✏️</button>' : "") +
          '</div>';
      } else if (canEdit) {
        strips += '<div class="occ-strip occ-strip-date is-empty" data-occfd="' + oid + '">➕ ' +
          (isEN() ? "Add date" : "تاریخ شامل کریں") + '</div>';
      }
      if (desc) {
        strips += '<div class="occ-strip occ-strip-desc">' + esc(desc) +
          (canEdit ? '<button type="button" class="occ-pencil" data-occfx="' + oid + '" title="' +
            (isEN() ? "Edit description" : "تفصیل بدلیں") + '">✏️</button>' : "") +
          '</div>';
      } else if (canEdit) {
        strips += '<div class="occ-strip occ-strip-desc is-empty" data-occfx="' + oid + '">➕ ' +
          (isEN() ? "Add description" : "تفصیل شامل کریں") + '</div>';
      }
      return '<article class="occ-card' + cardHiddenClass(o) + '" data-oid="' + oid + '" data-ordkey="' + oid +
        '" data-occ-open="' + oid + '" role="button" tabindex="0">' +
        '<div class="occ-media">' + media +
          imgEditBtn("occasion", o.id) +
          imgSizeHint("occasion") +
          cardCtrls("occasion", o.id, o.hidden) +
          '<span class="occ-lb-open-hint">🔍 بڑی دیکھیں</span>' +
        '</div>' +
        '<div class="occ-strips">' + strips + reactionBarHTML(o.id) + '</div>' +
        '</article>';
    }).join("");
    /* انتظامیہ کے لیے: آخر میں خالی جگہ والا کارڈ — کلک کر کے نئی تصویر شامل کریں */
    if (session) {
      html += '<article class="occ-card occ-add-card" data-cardadd="occasion" role="button" tabindex="0">' +
        '<div class="occ-add-inner">' +
          '<span class="occ-add-ic">➕</span>' +
          '<b>' + (isEN() ? "Add new photo" : "نئی تصویر شامل کریں") + '</b>' +
          '<small>' + (isEN() ? "Click — the upload panel will open" : "کلک کریں — اپ لوڈ پینل کھلے گا") + '</small>' +
        '</div>' +
        '</article>';
    }
    grid.innerHTML = html;
    occView.n = realN;
    occView.total = grid.querySelectorAll(".occ-card").length;
    occView.idx = 0;
    occView.scrolled = false;
    if (grid.scrollTo) grid.scrollTo({ left: 0 });
    else grid.scrollLeft = 0;
    occView.idx = occCurrentIdx(grid);
    occView.seen = new Set([occView.idx]);
    updateOccNav();
    applyDesign(); // مواقع کی کارڈس کی ڈیزائن بھی بحال
  }

  function occasionsAdd() {
    var session = getSession();
    if (!session || (session.role !== "owner" && session.role !== "ceo" && session.role !== "manager")) {
      toast("تصویر شامل کرنے کے لیے پہلے انتظامیہ کے طور پر لاگ ان کریں!");
      return;
    }
    var title = $("occTitle").value.trim();
    var date = $("occDate") ? $("occDate").value : "";
    var desc = $("occDesc") ? $("occDesc").value.trim() : "";
    var url = $("occURL").value.trim();
    var file = $("occFile").files[0];
    if (!title) { toast("موقع / عنوان لکھنا لازمی ہے!"); return; }
    if (!url && !file) { toast("تصویر اپ لوڈ کریں یا لنک دیں!"); return; }

    function add(image) {
      var list = getOccasions();
      list.unshift({ id: "o" + Date.now(), title: title, date: date || "", desc: desc, image: image || url, at: Date.now() });
      saveOccasions(list);
      $("occTitle").value = "";
      if ($("occDate")) $("occDate").value = "";
      if ($("occDesc")) $("occDesc").value = "";
      $("occURL").value = "";
      $("occFile").value = "";
      renderOccasions();
      renderOccasionsList();
      toast("📸 تصویر شامل ہو گئی — عنوان: " + title);
    }

    if (file) {
      resizeImage(file, function (dataUrl) {
        if (dataUrl === null) {
          toast(isEN() ? "⚠️ Image could not be read — try another file." : "⚠️ تصویر لوڈ نہیں ہو سکی — دوسری فائل آزمائیں۔");
          return;
        }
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
        '<span class="sp-name">' + esc(o.title) + (o.hidden ? " 🙈" : "") + '</span>' +
        '<button type="button" class="sp-edit" data-imgtarget="occasion" data-imgid="' + esc(o.id) + '">🖼️ تصویر</button>' +
        '<button type="button" class="sp-edit" data-occedit="' + esc(o.id) + '">✏️ عنوان</button>' +
        '<button type="button" class="sp-edit" data-occdate="' + esc(o.id) + '">📅 تاریخ</button>' +
        '<button type="button" class="sp-edit" data-occdesc="' + esc(o.id) + '">📝 تفصیل</button>' +
        '<button type="button" class="sp-del" data-occdel="' + esc(o.id) + '">🗑 حذف</button>' +
        '</div>';
    }).join("");
  }

  /* کارڈ کی پٹی یا سیٹنگز فہرست سے عنوان / تاریخ / تفصیل بدلیں */
  function occasionEditField(id, field) {
    var session = getSession();
    if (!session || (session.role !== "owner" && session.role !== "ceo" && session.role !== "manager")) {
      toast(isEN() ? "Log in as staff first!" : "پہلے انتظامیہ کے طور پر لاگ ان کریں!");
      return;
    }
    var list = getOccasions();
    var o = list.find(function (x) { return x.id === id; });
    if (!o) return;
    if (field === "title") {
      var next = window.prompt(isEN() ? "Occasion name:" : "موقع / عنوان:", o.title || "");
      if (next === null) return;
      next = next.trim();
      if (!next) { toast(isEN() ? "Name cannot be empty!" : "نام خالی نہیں ہو سکتا!"); return; }
      o.title = next;
    } else if (field === "date") {
      var d = window.prompt(isEN() ? "Date (format YYYY-MM-DD):" : "تاریخ (فارمیٹ YYYY-MM-DD):", o.date || "");
      if (d === null) return;
      d = d.trim();
      if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) {
        toast(isEN() ? "Wrong date format — e.g. 2026-08-15" : "تاریخ کا فارمیٹ درست نہیں — مثلاً 2026-08-15");
        return;
      }
      o.date = d;
    } else {
      var x = window.prompt(isEN() ? "Description:" : "تفصیل:", o.desc || "");
      if (x === null) return;
      o.desc = x.trim();
    }
    dropCardTexts("occasion", id); /* پرانا اسنیپ شٹ — تفصیل/نام/تاریل مستقل رہے */
    saveOccasions(list);
    renderOccasions();
    renderOccasionsList();
    toast(isEN() ? "✅ Saved." : "✏️ محفوظ ہو گیا۔");
  }

  function occasionsRename(id) {
    var list = getOccasions();
    var item = list.find(function (o) { return o.id === id; });
    if (!item) return;
    var next = window.prompt(isEN() ? "Enter new title:" : "نئیا عنوان لکھیں:", item.title);
    if (next === null) return;
    next = next.trim();
    if (!next) { toast("عنوان خالی نہیں ہو سکتا!"); return; }
    item.title = next;
    dropCardTexts("occasion", id);
    saveOccasions(list);
    renderOccasions();
    renderOccasionsList();
    toast("✏️ عنوان بدل دیا گیا۔");
  }

  function occasionsDelete(id) {
    if (!window.confirm(isEN() ? "Do you really want to delete this photo?" : "یہ تصویر واقعی حذف کرنا چاہتے ہیں؟")) return;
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
    /* صرف ڈیزائن — کوئی انگریزی متن نہیں (لفاظ نیچے کارڈ پر اردو/انگلش موڈ کے مطابق دکھتے ہیں) */
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="600" height="450" fill="url(#g)"/>' +
      '<circle cx="300" cy="190" r="120" fill="rgba(255,255,255,0.14)"/>' +
      '<text x="300" y="245" font-size="120" text-anchor="middle">' + icon + '</text></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function defaultDealers() {
    return [
      { id: "d1", title: "تھوک پارٹنز", detail: "تھوک خریداروں اور بڑی دکانوں کے لیے خاص قیمیں، باقاعدہ رسانی اور مستقل رعایت۔", image: "" },
      { id: "d2", title: "ریٹیل پارٹنرز", detail: "چھوٹی دکانوں اور ریٹیلرز کے لیے آسان ادائیگی کے اختیارات اور مناسب منافع۔", image: "" },
      { id: "d3", title: "الیکٹریشنز اور کاریگر", detail: "پروفیشنل الیکٹریشنوں کے لیے براہِ راست سپلائی — کمیشن کا کوئی نظام نہیں۔", image: "" },
      { id: "d4", title: "کارپوریٹ کلائنٹس", detail: "اسکول، ہاسپٹل، آفسز اور پروجیکٹس کے لیے بڑے آرڈرز پر مخصوص ریٹ۔", image: "" },
      { id: "d5", title: "آن لائن اسٹور پارٹنرز", detail: "آن لائن فروخت کرنے والوں کے لیے بھرپور اسٹاک اور تیز ڈلیوری کی سہولت۔", image: "" },
      { id: "d6", title: "ایجنسی اور ڈسٹری بیوٹرز", detail: "علاقائی ایجنسیوں کے لیے منفرد زونل ریٹ اور مخصوص ترقیاتی معاونت۔", image: "" }
    ];
  }

  var OLD_EN_PLACEHOLDER = /Wholesale%20Partners|Retail%20Partners|Electricians|Corporate%20Clients|Online%20Sellers|Distributors|Wholesale Partners|Retail Partners|Corporate Clients|Online Sellers/;

  function getDealers() {
    var list = lsGet(LS_DEALERS, null);
    if (list === null || list === undefined) {
      list = defaultDealers();
      lsSet(LS_DEALERS, list);
    }
    if (!Array.isArray(list)) list = [];
    /* پرانے انگریزی لیبل والے ڈیفالٹ ہولڈرز کو صاف کر دیں */
    var dirty = false;
    list.forEach(function (d) {
      if (d.image && d.image.indexOf("data:image/svg+xml") === 0 && OLD_EN_PLACEHOLDER.test(d.image)) {
        d.image = "";
        dirty = true;
      }
    });
    if (dirty) lsSet(LS_DEALERS, list);
    return list;
  }
  function saveDealers(list) { lsSet(LS_DEALERS, list); }

  function renderDealers() {
    var grid = $("dlrGrid");
    if (!grid) return;
    var session = getSession();
    var list = getDealers().filter(function (d) { return !d.hidden || session; });
    var empty = $("dlrEmpty");
    if (empty) empty.hidden = list.length > 0;
    grid.innerHTML = list.map(function (d) {
      var media = d.image
        ? '<img src="' + esc(d.image) + '" alt="' + esc(d.title) + '" loading="lazy">'
        /* ایموجی نہیں — صاف SVG دکان کا نشان (ہر ڈیلر کارڈ پر تصویر لگائیں) */
        : '<span class="dlr-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.6-5h14.8L21 9M4.5 9v10.5h15V9M4.5 9a2.9 2.9 0 0 0 5.8 0 2.9 2.9 0 0 0 5.8 0 2.9 2.9 0 0 0 5.4 0M9.8 19.5V14.2h4.4v5.3"/></svg></span>';
      return '<article class="dlr-card' + cardHiddenClass(d) + '" data-did="' + esc(d.id) + '" data-ordkey="' + esc(d.id) + '">' +
        '<div class="dlr-media">' + media +
          imgEditBtn("dealer", d.id) +
          imgSizeHint("dealer") +
          cardCtrls("dealer", d.id, d.hidden) +
          '<span class="dlr-zoom-hint">بڑی دیکھیں</span>' +
        '</div>' +
        '<div class="dlr-title" data-ed="dlrt_' + esc(d.id) + '">' + esc(d.title) + '</div>' +
        '<div class="dlr-detail" data-ed="dlrd_' + esc(d.id) + '">' + esc(d.detail) + '</div>' +
        reactionBarHTML(d.id) +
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
        '<button type="button" class="sp-edit" data-imgtarget="dealer" data-imgid="' + esc(d.id) + '">🖼️ تصویر</button>' +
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
    if ($("dlrAdd")) $("dlrAdd").textContent = "کارڈ شامل کریں";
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
        if (image) dropCardTexts("dealer", dlrEditId);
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
    if (!window.confirm(isEN() ? "Do you really want to delete this dealer card?" : "یہ ڈیلر کارڈ واقعی حذف کرنا چاہتے ہیں؟")) return;
    saveDealers(getDealers().filter(function (x) { return x.id !== id; }));
    if (dlrEditId === id) resetDealerForm();
    renderDealers();
    renderDealersList();
    toast("🗑 ڈیلر کارڈ حذف ہو گیا۔");
  }

  /* ========================= مستند کاریگرز (الیکٹریشنز) ========================= */
  var LS_ELECTRICIANS = "ues_electricians_v1";

  function defaultElectricians() {
    return [
      { id: "e1", name: "محمد علی", skill: "وائرنگ، پینل ورک اور ہوم اپلائنسز کی مرمت", exp: "12 سال تجربہ", phone: "0300-6492387", wa: "923006492387", image: "" },
      { id: "e2", name: "رانا احمد", skill: "پنکھے، لائٹنگ اور سوئچز کی فٹنگ", exp: "9 سال تجربہ", phone: "0326-6492323", wa: "923266492323", image: "" },
      { id: "e3", name: "حسن رضا", skill: "کولنگ سسٹم، پائپ ورک اور ایمرجنسی مرمت", exp: "7 سال تجربہ", phone: "0314-7091176", wa: "923147091176", image: "" }
    ];
  }

  function getElectricians() {
    var list = lsGet(LS_ELECTRICIANS, null);
    if (list === null || list === undefined) {
      list = defaultElectricians();
      lsSet(LS_ELECTRICIANS, list);
    }
    if (!Array.isArray(list)) list = [];
    return list;
  }
  function saveElectricians(list) { return lsSet(LS_ELECTRICIANS, list); }

  function renderElectricians() {
    var grid = $("elecGrid");
    if (!grid) return;
    var session = getSession();
    var list = getElectricians().filter(function (w) { return !w.hidden || session; });
    var empty = $("elecEmpty");
    if (empty) {
      empty.hidden = list.length > 0;
      empty.textContent = isEN()
        ? "No electricians added yet — Developer can add them from Settings → Electricians."
        : "ابھی کوئی کاریگر شامل نہیں — ڈویلپر سیٹنگز → کاریگرز سے شامل کریں۔";
    }
    grid.innerHTML = list.map(function (w) {
      var media = w.image
        ? '<img src="' + esc(w.image) + '" alt="' + esc(w.name) + '" loading="lazy" decoding="async">'
        : '<span class="elec-avatar">⚡</span>';
      var digits = String(w.phone || "").replace(/[^0-9+]/g, "");
      var waDigits = String(w.wa || "").replace(/[^0-9]/g, "");
      if (!waDigits && digits) {
        var justDigits = digits.replace(/[^0-9]/g, "");
        waDigits = justDigits.charAt(0) === "0" ? "92" + justDigits.slice(1) : justDigits;
      }
      var contactHidden = !!w.hideContact;
      var contactBlock = (!contactHidden ? (
          '<div class="elec-num">' + esc(w.phone || "") + '</div>' +
          '<div class="elec-actions">' +
            (digits ? '<a class="mini-btn call" href="tel:' + esc(digits.replace(/[^0-9+]/g, "")) + '">📞 کال کریں</a>' : "") +
            (waDigits ? '<a class="mini-btn wa" href="https://wa.me/' + esc(waDigits) + '" target="_blank" rel="noopener">💬 واٹس ایپ</a>' : "") +
          '</div>'
        ) : (session ? '<div class="elec-contact-hidden">' + (isEN() ? "🔒 Contact number / buttons are hidden" : "🔒 رابطہ نمبر/بٹن چھپے ہوئے ہیں") + '</div>' : ''));
      var toggleBtn = session
        ? '<button type="button" class="btn btn-small btn-outline elec-contact-toggle" data-eleccontact="' + esc(w.id) + '">' +
          (isEN()
            ? (contactHidden ? "👁️ Show contact" : "🙈 Hide contact")
            : (contactHidden ? '👁️ رابطہ دکھائیں' : '🙈 رابطہ چھپائیں')) + '</button>'
        : '';
      return '<article class="elec-card' + cardHiddenClass(w) + '" data-eid="' + esc(w.id) + '" data-ordkey="' + esc(w.id) + '">' +
        '<div class="elec-media">' + media + imgEditBtn("electrician", w.id) +
          imgSizeHint("electrician") +
          cardCtrls("electrician", w.id, w.hidden) + '</div>' +
        '<div class="elec-body">' +
          '<h3 class="elec-name" data-ed="elecn_' + esc(w.id) + '">' + esc(w.name) + '</h3>' +
          '<div class="elec-skill" data-ed="elecs_' + esc(w.id) + '">قابلیت: ' + esc(w.skill) + '</div>' +
          '<div class="elec-exp" data-ed="elece_' + esc(w.id) + '">تجربہ: ' + esc(w.exp) + '</div>' +
          '<div class="elec-shop">دکان: یونیورسل الیکٹرک سٹور</div>' +
          contactBlock +
          toggleBtn +
          reactionBarHTML(w.id) +
        '</div>' +
        '</article>';
    }).join("");
    if (!editModeOn) applyPageEdits();
    applyTexts();
    applyDesign();
  }

  function renderElectriciansList() {
    var wrap = $("elecList");
    if (!wrap) return;
    var list = getElectricians();
    if (!list.length) {
      wrap.innerHTML = '<p class="form-note">ابھی کوئی کاریگر نہیں — اوپر سے شامل کریں۔</p>';
      return;
    }
    wrap.innerHTML = list.map(function (w) {
      return '<div class="sp-item">' +
        '<span class="sp-name">' + esc(w.name) + ' — ' + esc(w.exp) + '</span>' +
        '<button type="button" class="sp-edit" data-elecedit="' + esc(w.id) + '">✏️ ایڈٹ</button>' +
        '<button type="button" class="sp-del" data-elecdel="' + esc(w.id) + '">🗑 حذف</button>' +
        '</div>';
    }).join("");
  }

  var elecEditId = null;

  function resetElecForm() {
    elecEditId = null;
    ["elecName", "elecSkill", "elecExp", "elecPhone", "elecWa", "elecURL"].forEach(function (id) {
      if ($(id)) $(id).value = "";
    });
    if ($("elecFile")) $("elecFile").value = "";
    if ($("elecAdd")) $("elecAdd").textContent = "کاریگر شامل کریں";
    if ($("elecCancel")) $("elecCancel").hidden = true;
  }

  function electriciansSave() {
    var session = getSession();
    if (!session || (session.role !== "owner" && session.role !== "ceo" && session.role !== "manager")) { toast("یہ صرف مینجمنٹ کے لیے ہے!"); return; }
    var name = ($("elecName") ? $("elecName").value : "").trim();
    var skill = ($("elecSkill") ? $("elecSkill").value : "").trim();
    var exp = ($("elecExp") ? $("elecExp").value : "").trim();
    var phone = ($("elecPhone") ? $("elecPhone").value : "").trim();
    var wa = ($("elecWa") ? $("elecWa").value : "").trim();
    var url = ($("elecURL") ? $("elecURL").value : "").trim();
    var file = $("elecFile") && $("elecFile").files[0];
    if (!name) { toast("کاریگر کا نام لازمی ہے!"); return; }
    if (!phone) { toast("رابطہ نمبر لازمی ہے!"); return; }

    function commit(image) {
      var list = getElectricians();
      if (elecEditId) {
        var item = list.find(function (x) { return x.id === elecEditId; });
        if (item) {
          item.name = name;
          item.skill = skill || item.skill;
          item.exp = exp || item.exp;
          item.phone = phone;
          item.wa = wa || item.wa;
          if (image) item.image = image;
        }
      } else {
        list.push({
          id: "e" + Date.now(), name: name, skill: skill, exp: exp,
          phone: phone, wa: wa, image: image || url || ""
        });
      }
      if (elecEditId && image) dropCardTexts("electrician", elecEditId);
      /* اسٹوریج بھر ہو تو تصویر خودکار چھوٹی ہو کر محفوظ ہو جائے */
      lsSetShrink(LS_ELECTRICIANS, list, function (ok) {
        if (!ok) {
          /* پہلے سے خودکار صفائی + خودکار محفوظ کاری چل رہی ہے — صارف کو بتا دیں */
          try { toast(isEN() ? "⏳ Saving automatically…" : "⏳ خودکار محفوظ ہو رہا ہے…"); } catch (e2) {}
          return;
        }
        if (elecEditId) toast("✏️ کاریگر اپ ڈیٹ ہو گیا۔");
        else toast("🛠 نیا کاریگر شامل ہو گیا۔");
        resetElecForm();
        renderElectricians();
        renderElectriciansList();
        applyPageEdits();
      });
    }

    if (file) {
      resizeImage(file, function (d) { if (d === null) return; commit(d); });
    } else {
      commit(elecEditId ? "" : (url || ""));
    }
  }

  function electriciansEdit(id) {
    var item = getElectricians().find(function (x) { return x.id === id; });
    if (!item) return;
    elecEditId = id;
    $("elecName").value = item.name;
    $("elecSkill").value = item.skill || "";
    $("elecExp").value = item.exp || "";
    $("elecPhone").value = item.phone || "";
    $("elecWa").value = item.wa || "";
    $("elecURL").value = (item.image && item.image.indexOf("http") === 0) ? item.image : "";
    $("elecFile").value = "";
    $("elecAdd").textContent = "✅ تبدیلیاں محفوظ کریں";
    $("elecCancel").hidden = false;
    $("elecName").focus();
  }

  function electriciansDelete(id) {
    var session = getSession();
    if (!session || (session.role !== "owner" && session.role !== "ceo" && session.role !== "manager")) { toast("یہ صرف مینجمنٹ کے لیے ہے!"); return; }
    if (!window.confirm(isEN() ? "Do you really want to delete this electrician?" : "یہ کاریگر واقعی حذف کرنا چاہتے ہیں؟")) return;
    saveElectricians(getElectricians().filter(function (x) { return x.id !== id; }));
    if (elecEditId === id) resetElecForm();
    renderElectricians();
    renderElectriciansList();
    toast("🗑 کاریگر حذف ہو گیا۔");
  }

  function toggleElectricianContact(id) {
    var session = getSession();
    if (!session || (session.role !== "owner" && session.role !== "ceo" && session.role !== "manager")) {
      toast("یہ صرف مینجمنٹ کے لیے ہے!"); return;
    }
    var list = getElectricians();
    var item = list.find(function (x) { return x.id === id; });
    if (!item) return;
    item.hideContact = !item.hideContact;
    if (!saveElectricians(list)) {
      /* storage صاف ہوتے ہی خودکار محفوظ اور دوبارہ رینڈر ہو جائے گا */
      toast(isEN() ? "⏳ Saving…" : "⏳ محفوظ ہو رہا ہے…");
      return;
    }
    renderElectricians();
    toast(item.hideContact ? "رابطہ نمبر/بٹن چھپا دیے گئے۔" : "رابطہ نمبر/بٹن ظاہر کر دیے گئے۔");
  }

  /* ========================= تصویر ایڈٹ (ہر کارڈ — کروپ، روشنی وغیرہ) ========================= */
  function startImageEdit(target, id) {
    var session = getSession();
    if (!session) {
      toast("تصویر ایڈٹ صرف انتظامیہ کے لیے ہے!");
      openModal("loginModal");
      return;
    }
    var src = "", title = "", onSave = null;

    if (target === "product") {
      var p = getProducts().find(function (x) { return x.id === id; });
      if (!p) return;
      src = p.image || "";
      title = p.name;
      onSave = function (data) {
        var list = getProducts();
        var idx = list.findIndex(function (x) { return x.id === id; });
        if (idx === -1) return;
        list[idx].image = data;
        delete list[idx].sample;
        saveProducts(list);
        renderAllProducts();
        toast("✅ پروڈکٹ کی تصویر اپ ڈیٹ ہو گئی۔");
      };
    } else if (target === "dealer") {
      var d = getDealers().find(function (x) { return x.id === id; });
      if (!d) return;
      src = d.image || "";
      title = d.title;
      onSave = function (data) {
        var list = getDealers();
        var idx = list.findIndex(function (x) { return x.id === id; });
        if (idx === -1) return;
        list[idx].image = data;
        saveDealers(list);
        renderDealers();
        toast("✅ ڈیلر کارڈ کی تصویر اپ ڈیٹ ہو گئی۔");
      };
    } else if (target === "category") {
      var c = getCategories().find(function (x) { return x.id === id; });
      if (!c) return;
      src = c.image || "";
      title = c.name;
      onSave = function (data) {
        var list = getCategories();
        var idx = list.findIndex(function (x) { return x.id === id; });
        if (idx === -1) return;
        list[idx].image = data;
        saveCategories(list);
        renderCategories();
        toast("✅ کیٹیگری کی تصویر اپ ڈیٹ ہو گئی۔");
      };
    } else if (target === "occasion") {
      var o = getOccasions().find(function (x) { return x.id === id; });
      if (!o) return;
      src = o.image || "";
      title = o.title;
      onSave = function (data) {
        var list = getOccasions();
        var idx = list.findIndex(function (x) { return x.id === id; });
        if (idx === -1) return;
        list[idx].image = data;
        saveOccasions(list);
        renderOccasions();
        renderOccasionsList();
        toast("✅ تصویر اپ ڈیٹ ہو گئی۔");
      };
    } else if (target === "electrician") {
      var w = getElectricians().find(function (x) { return x.id === id; });
      if (!w) return;
      src = w.image || "";
      title = w.name;
      onSave = function (data) {
        var list = getElectricians();
        var idx = list.findIndex(function (x) { return x.id === id; });
        if (idx === -1) return;
        list[idx].image = data;
        saveElectricians(list);
        renderElectricians();
        toast("✅ کاریگر کی تصویر اپ ڈیٹ ہو گئی۔");
      };
    } else if (target === "policy") {
      /* پالیسی باکس کا آئیکن — صارف کی پسند کی تصویر (SVG / WebP) */
      var ps0 = getSettings();
      src = (ps0.policyIcons && ps0.policyIcons[id]) || "";
      var polEl = document.querySelector('.policy-icon[data-ed="' + id + '"]');
      var polBox = polEl && polEl.closest(".policy-box");
      var polH = polBox && polBox.querySelector("h3");
      title = polH ? polH.textContent : "پالیسی آئیکن";
      onSave = function (data) {
        var s2 = getSettings();
        s2.policyIcons = s2.policyIcons || {};
        s2.policyIcons[id] = data;
        saveSettings(s2);
        applyPolicyIcons();
        toast("✅ آئیکن کی تصویر بدل دی گئی۔");
      };
    }

    if (!onSave) return;
    var applyChange = onSave;
    onSave = function (data) {
      var s = getSession();
      if (s && s.role === "owner") {
        dropCardTexts(target, id); /* پرانا اسنیپ شٹ ہٹائیں — نئی تصویر مستقل رہے */
        applyChange(data);
        createBackup("تصویر کی تبدیلی: " + title, s.name);
        return;
      }
      /* چیف ایگزیکیوٹو / مینیجر: براہِ راست نہیں — پینڈنگ اپروول */
      var reqs = getRequests();
      reqs.unshift({
        id: "r" + Date.now(),
        type: "cardImage",
        target: target,
        targetId: id,
        label: title,
        image: data,
        by: s.name,
        byUser: s.user,
        status: "pending",
        at: Date.now()
      });
      saveRequests(reqs);
      toast("📤 تصویر کی تبدیلی درخواست جمع — ویب ڈویلپر کی اپروول کے بعد لائیو ہوگی۔");
      if ($("staffModal") && !$("staffModal").hidden) renderMyRequests();
    };
    openImageEditor({ src: src, title: title, onSave: onSave });
  }

  /* ========================= خودکار بیک اپ ========================= */
  var LS_BACKUP = "ues_backup_v1";

  /* بیک اپ میں پرانی تصاویر/ویڈیوز کا بھاری مواد نہ رکھیں — ورنہ localStorage بھر جاتی ہے
     اور تصویر بدلنے پر پرانی تصویر کا مواد بیک اپ میں پڑا رہ جاتا ہے */
  function stripMediaFromBackupValue(v) {
    if (typeof v === "string") {
      if (/^data:(?:image|video)\//i.test(v)) return "";
      if (v.length > 200 && /data:(?:image|video)\//i.test(v)) {
        return v.replace(/data:(?:image|video)\/[^"'\s)]+/gi, "");
      }
      return v;
    }
    if (Array.isArray(v)) {
      for (var i = 0; i < v.length; i++) v[i] = stripMediaFromBackupValue(v[i]);
      return v;
    }
    if (v && typeof v === "object") {
      Object.keys(v).forEach(function (k) { v[k] = stripMediaFromBackupValue(v[k]); });
      return v;
    }
    return v;
  }
  function sanitizeBackupList(list) {
    var out = [];
    (Array.isArray(list) ? list : []).slice(0, 5).forEach(function (b) {
      if (!b || typeof b !== "object") return;
      try {
        var slim = JSON.parse(JSON.stringify(b));
        if (slim.data) slim.data = stripMediaFromBackupValue(slim.data);
        out.push(slim);
      } catch (e) {}
    });
    return out;
  }
  function sanitizeBackupsStored() {
    try {
      var raw = localStorage.getItem(LS_BACKUP);
      if (!raw) return false;
      var list = JSON.parse(raw);
      if (!Array.isArray(list)) { localStorage.removeItem(LS_BACKUP); return true; }
      var next = JSON.stringify(sanitizeBackupList(list));
      if (next !== raw) { localStorage.setItem(LS_BACKUP, next); return true; }
    } catch (e) {}
    return false;
  }

  function getBackups() {
    var b = lsGet(LS_BACKUP, null);
    if (!Array.isArray(b)) return [];
    /* صرف 5 تازہ ترین بیک اپ برقرار رکھیں — پرانے خود بخود ہٹائے جائیں */
    var slim = sanitizeBackupList(b);
    var rawOld = JSON.stringify(b);
    var rawNew = JSON.stringify(slim);
    if (rawNew !== rawOld) {
      try { localStorage.setItem(LS_BACKUP, rawNew); } catch (e) {}
    }
    return slim;
  }

  function createBackup(reason, by) {
    var snap = {
      id: "b" + Date.now(),
      at: Date.now(),
      reason: reason || "تبدیلی",
      by: by || "system",
      data: {
        products: getProducts(),
        categories: getCategories(),
        dealers: getDealers(),
        occasions: getOccasions(),
        electricians: getElectricians(),
        settings: getSettings(),
        texts: getTexts(),
        design: getDesign(),
        edits: getPageEdits(),
        order: getOrder()
      }
    };
    try { snap.data = stripMediaFromBackupValue(JSON.parse(JSON.stringify(snap.data))); } catch (eSnap) {}
    var list = getBackups();
    list.unshift(snap);
    if (list.length > 5) list = list.slice(0, 5); /* صرف 5 تازہ بیک اپ — پرانے خود بخود حذف */
    lsSet(LS_BACKUP, list);
    return snap;
  }

  function enBackupReason(r) {
    r = String(r || "");
    var pairs = [
      ["منظور شدہ تبدیلی: دکان کے اوقات", "Approved change: Shop hours"],
      ["منظور شدہ تبدیلی: نیا آئٹم", "Approved change: New item"],
      ["منظور شدہ تبدیلی: ", "Approved change: "],
      ["تصویر کی تبدیلی: ", "Image change: "],
      ["صفحے پر ایڈٹ شدہ تبدیلیاں", "Page edit changes"],
      ["سیٹنگز کی تبدیلی", "Settings changed"],
      [" ایڈٹ", " edit"],
      ["دکان کے اوقات", "Shop hours"],
      ["تبدیلی", "Change"]
    ];
    for (var i = 0; i < pairs.length; i++) {
      if (r.indexOf(pairs[i][0]) !== -1) r = r.split(pairs[i][0]).join(pairs[i][1]);
    }
    return r;
  }

  function renderBackups() {
    var wrap = $("backupList");
    if (!wrap) return;
    var en = isEN();
    var list = getBackups();
    if (!list.length) {
      wrap.innerHTML = '<div class="req-empty">' + (en
        ? "No backups yet — a backup is created automatically as soon as a change is approved."
        : "ابھی کوئی بیک اپ نہیں — کوئی تبدیلی منظور ہوتے ہی خودکار بیک اپ بنے گا۔") + '</div>';
      return;
    }
    wrap.innerHTML = list.slice(0, 8).map(function (b) {
      var reason = en ? enBackupReason(b.reason) : b.reason;
      return '<div class="req-card">' +
        '<div class="req-title">💾 ' + (en ? "Backup — " : "بیک اپ — ") + esc(reason) + '</div>' +
        '<div class="req-detail">' + (en ? "Date: " : "تاریخ: ") + '<b>' + new Date(b.at).toLocaleString(en ? "en-PK" : "ur-PK") + '</b> • ' +
          (en ? "Source: " : "ذریعہ: ") + '<b>' + esc(b.by) + '</b></div>' +
        '</div>';
    }).join("");
  }

  function downloadBackup() {
    var list = getBackups();
    if (!list.length) { toast("ابھی کوئی بیک اپ موجود نہیں!"); return; }
    try {
      var blob = new Blob([JSON.stringify({ store: "Universal Electric Store", exportedAt: Date.now(), backups: list }, null, 2)],
        { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "بیک-اپ-" + todayKey() + ".json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast("⬇ بیک اپ فائل ڈاؤن لوڈ ہو گئی۔");
    } catch (e) {
      toast("ڈاؤن لوڈ نہیں ہو سکی — دوبارہ کوشش کریں۔");
    }
  }

  /* ========================= باگ نوٹیفکیشنز (ڈویلپر پینل) ========================= */
  var LS_BUGS = "ues_bug_log_v1";

  function getBugs() {
    var b = lsGet(LS_BUGS, null);
    return Array.isArray(b) ? b : [];
  }

  function logBug(message, source) {
    try {
      var list = getBugs();
      var text = String(message || "نامعلوم ایرر");
      if (list.length && list[0].message === text && Date.now() - list[0].at < 5000) return;
      list.unshift({ id: "g" + Date.now(), message: text, source: source || "", at: Date.now() });
      if (list.length > 40) list = list.slice(0, 40);
      lsSet(LS_BUGS, list);
    } catch (e) { /* ignore */ }
  }

  function renderBugs() {
    var wrap = $("bugList");
    if (!wrap) return;
    var en = isEN();
    var list = getBugs();
    if (!list.length) {
      wrap.innerHTML = '<div class="req-empty">' + (en
        ? "✅ No bug notifications — the website is running perfectly."
        : "✅ کوئی باگ نوٹیفکیشن نہیں — ویب سائٹ بالکل درست چل رہی ہے۔") + '</div>';
      return;
    }
    wrap.innerHTML = list.slice(0, 12).map(function (b) {
      return '<div class="req-card st-rejected">' +
        '<div class="req-title">🐞 ' + esc(String(b.message).substring(0, 160)) + '</div>' +
        '<div class="req-detail">' + (b.source ? (en ? "Source: " : "ذریعہ: ") + "<b>" + esc(b.source) + "</b> • " : "") +
          new Date(b.at).toLocaleString(en ? "en-PK" : "ur-PK") + '</div>' +
        '</div>';
    }).join("");
  }

  window.addEventListener("error", function (e) {
    logBug((e && e.message) || "نامعلوم ایرر", (e && e.filename) ? String(e.filename).split("/").pop() : "");
  });
  window.addEventListener("unhandledrejection", function (e) {
    logBug("غیر منظور شدہ وعده: " + ((e && e.reason && e.reason.message) || (e && e.reason) || "نامعلوم"), "پرومیس");
  });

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
    /* ڈیفالٹ صرف پہلی بار — حذف کردہ کارڈز واپس نہیں آتے */
    if (list === null || list === undefined) {
      list = defaultCategories();
      lsSet(LS_CATS, list);
    }
    if (!Array.isArray(list)) list = [];
    return list;
  }
  function saveCategories(list) { lsSet(LS_CATS, list); }

  /* نئی کیٹیگری کے لیے خودکار نمونہ پروڈکٹ — ہر سیکشن کا اپنا الگ نمونہ کارڈ،
     تاکہ نمایاں مصنوعات اور خصوصی رعایت میں نئی کیٹیگری کا کوئی آپس میں تعلق نہ ہو */
  function makeCategorySampleProduct(cat, sec) {
    var nm = String((cat && cat.name) || "").trim();
    var isDealSec = sec === "deals" || sec === "deal";
    return {
      id: (isDealSec ? "spd_" : "spf_") + (cat && cat.id ? cat.id : Date.now()),
      name: (nm ? nm + " - " : "") + (isEN() ? "Sample Product" : "نمونہ پروڈکٹ"),
      price: 1000,
      oldPrice: isDealSec ? 1200 : 0,
      cat: cat.id,
      icon: (cat && cat.icon) || "⚡",
      featured: true,
      deal: isDealSec,
      sampleFor: isDealSec ? "deals" : "featured",
      image: "",
      sample: true
    };
  }

  /* sec: "featured" | "deals" | "both" — صرف مطلوبہ سیکشن کے لیے نمونہ بنائیں */
  function addSampleProductForCategory(cat, sec) {
    if (!cat || !cat.id) return false;
    var products = getProducts();
    var secs = sec === "both" || !sec ? ["featured", "deals"] : [sec];
    var changed = false;
    secs.forEach(function (s) {
      var wantId = makeCategorySampleProduct(cat, s).id;
      var exists = products.some(function (p) {
        return p && (p.id === wantId || (p.cat === cat.id && (p.sampleFor === s || (!p.sampleFor && (!p.deal) === (s === "featured")))));
      });
      if (!exists) { products.unshift(makeCategorySampleProduct(cat, s)); changed = true; }
    });
    if (changed) saveProducts(products);
    return changed;
  }

  /* پہلے سے موجود خالی کیٹیگریز (مثلاً Holders) کے لیے بھی ایک بار الگ الگ نمونہ کارڈ
     خودبخود بن جائے — صرف ایک بار، تاکہ صارف کے حذف کردہ کارڈ واپس نہ آئیں */
  function ensureCategorySamples() {
    var cats = getCategories();
    var products = getProducts();
    var changedCats = false, changedProds = false;
    cats.forEach(function (c) {
      if (!c || !c.id || c.sampleSeeded) return;
      var hasF = products.some(function (p) { return p && p.cat === c.id && !(p.sampleFor === "deals"); });
      var hasD = products.some(function (p) { return p && p.cat === c.id && !(p.sampleFor === "featured"); });
      if (!hasF) { products.unshift(makeCategorySampleProduct(c, "featured")); changedProds = true; }
      if (!hasD) { products.unshift(makeCategorySampleProduct(c, "deals")); changedProds = true; }
      c.sampleSeeded = true;
      changedCats = true;
    });
    if (changedProds) saveProducts(products);
    if (changedCats) saveCategories(cats);
    return changedProds;
  }

  /* زمرہ جات کے پیشہ ورانہ ویکٹر آئیکنز (ایموجی نہیں) — اردو/انگریزی دونوں میں یکساں */
  var CAT_ICONS = {
    fan: '<circle cx="12" cy="12" r="1.8"/><path d="M12 10c-1.5-3.5-1-6.5 1-7.5 2-1 3.5 1.5 2 4.5"/><path d="M14 12c3.5-1.5 6.5-1 7.5 1 1 2-1.5 3.5-4.5 2"/><path d="M12 14c1.5 3.5 1 6.5-1 7.5-2 1-3.5-1.5-2-4.5"/><path d="M10 12c-3.5 1.5-6.5 1-7.5-1-1-2 1.5-3.5 4.5-2"/>',
    light: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    wiring: '<rect x="2" y="5" width="4" height="6" rx="1"/><rect x="18" y="5" width="4" height="6" rx="1"/><path d="M6 8h4a4 4 0 0 1 4 4v2M18 8h-3a3 3 0 0 0-3 3v3M14 17h3"/>',
    appliances: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M7 7h2M16 7h1"/>',
    switches: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 12h3M14 9v6M17.5 9v6"/>',
    cooling: '<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/><path d="M9 5l3 3 3-3M9 19l3-3 3 3"/>',
    holder: '<path d="M9 3h6M10 3v4l-2 3v3a4 4 0 0 0 8 0v-3l-2-3V3"/><path d="M8 17h8"/>',
    chandelier: '<path d="M12 2v3M6 5h12M8 5v5M12 5v6M16 5v5"/><path d="M6 10a2 2 0 1 0 4 0M10 11a2 2 0 1 0 4 0M14 10a2 2 0 1 0 4 0"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>'
  };
  function categoryIconSvg(c) {
    var s = String((c && c.name) || "") + " " + String((c && c.id) || "");
    var t = s.toLowerCase();
    var p = CAT_ICONS.bolt;
    if (/chandelier|فانوس|جھومر|fanoos/.test(t)) p = CAT_ICONS.chandelier;
    else if (/holder|ہولڈر/.test(t)) p = CAT_ICONS.holder;
    else if (/fan|پنکھ/.test(t)) p = CAT_ICONS.fan;
    else if (/cool|کولنگ|سرد|ac|snow/.test(t)) p = CAT_ICONS.cooling;
    else if (/light|لائٹ|بلب|bulb/.test(t)) p = CAT_ICONS.light;
    else if (/wir|وائر|تار|cable/.test(t)) p = CAT_ICONS.wiring;
    else if (/switch|سوئچ|پلگ|plug|outlet/.test(t)) p = CAT_ICONS.switches;
    else if (/appliance|گھریلو|home|heater|cooker/.test(t)) p = CAT_ICONS.appliances;
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + "</svg>";
  }

  function renderCategories() {
    var list = getCategories();
    /* ناموں کا نقشہ تازہ کریں */
    Object.keys(CAT_NAMES).forEach(function (k) { delete CAT_NAMES[k]; });
    list.forEach(function (c) { CAT_NAMES[c.id] = c.name; });

    var grid = $("categoryGrid");
    if (grid) {
      grid.innerHTML = list.map(function (c, i) {
        var icon = c.image
          ? '<span class="cat-icon cat-has-img"><img src="' + esc(c.image) + '" alt="' + esc(c.name) +
            '" loading="lazy"></span>'
          : '<span class="cat-icon cat-svg-icon" data-ed="catI' + (i + 1) + '">' + categoryIconSvg(c) + '</span>';
        return '<div class="category-card" data-cat="' + esc(c.id) + '" data-ordkey="' + esc(c.id) +
          '" role="button" tabindex="0">' +
          icon + imgEditBtn("category", c.id) +
          imgSizeHint("category") +
          categoryCardCtrls(c.id) +
          '<span class="cat-name" data-ed="cat' + (i + 1) + '">' + esc(c.name) + '</span>' +
          '</div>';
      }).join("");
    }

    var bar = $("filterBar");
    if (bar) {
      /* چپس + بلینکنگ +/− بٹن — نمایاں مصنوعات اور رعایت دونوں بر ایک ہی جگہ سے بنتے ہیں */
      renderFilterBars();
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
        '<button type="button" class="sp-edit" data-imgtarget="category" data-imgid="' + esc(c.id) + '">🖼️ تصویر</button>' +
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
    var nc = { id: "c" + Date.now(), name: name, icon: icon, sampleSeeded: true };
    list.push(nc);
    saveCategories(list);
    addSampleProductForCategory(nc, "both");
    $("catName").value = "";
    $("catIcon").value = "";
    renderCategories();
    renderCatsList();
    renderProducts();
    renderDeals();
    try { renderSettingsProducts(); } catch (eSpList) {}
    applySettings(); /* ٹیکسٹ/ڈیزائن دوبارہ لگیں */
    toast("🗂 نئی کیٹیگری شامل ہو گئی — نیا کارڈ نظر آئے گا۔");
  }

  function categoriesEdit(id) {
    var list = getCategories();
    var c = list.find(function (x) { return x.id === id; });
    if (!c) return;
    var name = window.prompt(isEN() ? "New category name:" : "کیٹیگری کا نیا نام:", c.name);
    if (name === null) return;
    name = name.trim();
    if (!name) { toast("نام خالی نہیں ہو سکتا!"); return; }
    var icon = window.prompt(isEN() ? "New icon (emoji):" : "نیا آئیکن (ایموجی):", c.icon);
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
    var sess = getSession();
    var isOwner = !!sess && sess.role === "owner";
    /* ویب ڈویلپر (owner) کو آخری کارڈ تک حذف کرنے کی اجازت — صرف انتظامیہ پر پابندی */
    if (!isOwner && list.length <= 1) { toast("کم از کم ایک کیٹیگری رہنی چاہیے!"); return; }
    var c = list.find(function (x) { return x.id === id; });
    if (!window.confirm(isEN()
      ? 'Delete category "' + (c ? c.name : "") + '"? Its products will be shown under "Others".'
      : 'کیٹیگری "' + (c ? c.name : "") + '" حذف کریں؟ اس کے پروڈکٹس "دیگر" میں دکھائے جائیں گے۔')) return;
    saveCategories(list.filter(function (x) { return x.id !== id; }));
    /* اسی کیٹیگری کا غیر ترمیم شدہ نمونہ کارڈ بھی ہٹا دیں (ورنہ "دیگر" میں رہ جائے) */
    var allProds = getProducts();
    var keptProds = allProds.filter(function (p) { return !(p && p.cat === id && p.sample); });
    if (keptProds.length !== allProds.length) saveProducts(keptProds);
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
    return !!document.querySelector(".modal:not([hidden])");
  }

  function openModal(id) {
    var m = $(id);
    if (!m) return;
    m.hidden = false;
    $("overlay").hidden = false;
    document.body.style.overflow = "hidden";
    refreshEditLangLock(); /* مینجمنٹ کی تبدیلی کے دوران زبان قفل */
  }

  function closeModal(id) {
    var m = $(id);
    if (!m) return;
    m.hidden = true;
    if (!anyModalOpen() && !$("cartDrawer").classList.contains("open")) {
      $("overlay").hidden = true;
      document.body.style.overflow = "";
    }
    refreshEditLangLock(); /* سب موڈل بند ہوں تو زبان دوبارہ آزاد */
  }

  /* ========================= زبان لاک (تبدیلی کے دوران) ========================= */
  /* مینجمنٹ جب کوئی تبدیلی کر رہی ہو (ایڈیٹ موڈل کھلا ہو یا متن لکھا جا رہا ہو) تو زبان اسی پر قفل ہو —
     اردو موڈ میں انگلش نہ لکھی جائے اور انگلش موڈ میں اردو نہ لکھی جائے */
  function refreshEditLangLock() {
    try {
      var editing = !!getSession() && (
        !!document.querySelector(".modal:not([hidden])") ||
        !!(document.activeElement && (document.activeElement.isContentEditable ||
          (document.activeElement.closest && document.activeElement.closest("[contenteditable='true']"))))
      );
      if (editing) {
        if (!window._uesEditLang) window._uesEditLang = isEN() ? "en" : "ur";
      } else {
        window._uesEditLang = null;
      }
    } catch (e) { window._uesEditLang = null; }
  }

  /* زبان بٹن پر کلک — تبدیلی کے دوران درست زبان پر ہی رہنا ہے۔
     غیر درست زبان پر جانے کی کوشش روکیں + کاشن بتائے کہ کون سی زبان منتخب رکھیں۔
     اگر زبان پہلے سے بدل چکی ہو تو واپس درست زبان پر جانے کی اجازت ہے۔ */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#uesLangToggleBtn");
    if (!b) return;
    if (window._uesReverting) { window._uesReverting = false; return; } /* واپسی کے کلک کو جانے دیں */
    var locked = window._uesEditLang;
    if (!locked) return;
    var cur = isEN() ? "en" : "ur";
    if (cur !== locked) return; /* واپس درست زبان پر لانے کی اجازت */
    e.preventDefault();
    e.stopImmediatePropagation();
    toast(locked === "ur"
      ? "⚠️ اردو زبان منتخب کریں — تبدیلی کے دوران زبان تبدیل نہیں ہو سکتی۔"
      : "⚠️ انگلش منتخب کریں — تبدیلی کے دوران زبان تبدیل نہیں ہو سکتی۔");
  }, true);

  /* موڈل کھلنے/بند ہونے اور متن پر فوکس پر لاک تازہ کریں */
  document.addEventListener("focusin", refreshEditLangLock);
  document.addEventListener("focusout", function () { setTimeout(refreshEditLangLock, 0); });

  /* ========================= Auth / Roles ========================= */
  function getSession() { return ssGet(SS_SESSION, null); }
  function isDeveloper() {
    var s = getSession();
    return !!(s && s.role === "owner");
  }

  function updateAuthUI() {
    var session = getSession();
    var btn = $("loginBtn");
    if (btn) {
      if (session) {
        btn.textContent = isEN()
          ? ("Panel: " + (session.role === "owner" ? "Developer" : session.role === "ceo" ? "CEO" : "Manager"))
          : ("پینل: " + (session.role === "owner" ? "ڈویلپر" : session.role === "ceo" ? "چیف" : "مینیجر"));
      } else {
        btn.textContent = "لاگ ان";
      }
    }
    var setBtn = $("settingsBtn");
    if (setBtn) setBtn.hidden = !(session && (session.role === "owner" || session.role === "ceo" || session.role === "manager"));
    /* پالیسی آئیکن کے تصویر بٹن صرف انتظامیہ کو نظر آئیں */
    document.querySelectorAll('[data-imgtarget="policy"]').forEach(function (b) {
      b.hidden = !session;
    });
    applyPolicyIcons();
    /* مینجم��ٹ لاگ ان میں ڈیمو ہنٹ باکس صرف ڈویلپر کو نظر آئے */
    var demo = $("demoHintBox");
    if (demo) demo.hidden = !(session && session.role === "owner");
    /* ہنگامی تصویر کنٹرول صرف مینجمنٹ کو */
    var hec = $("heroEmergencyCtrl");
    if (hec) {
      hec.hidden = !(session && (session.role === "owner" || session.role === "ceo" || session.role === "manager"));
      if (!hec.hidden) syncEmergencyControl(true);
    }
    /* کٹریگری +/− بٹن صرف ڈویلپر (owner) کو نظر آئیں */
    syncCatBarBtns();
    /* لاگ ان / لاگ آؤٹ پر تمام کارڈ دوبارہ رینڈر ہوں تاکہ تصویر ایڈٹ بٹن
       صرف انتظامیہ کو نظر آئیں اور لاگ آؤٹ پر بالکل ختم ہو جائیں */
    renderAllProducts(); // ایڈٹ بٹن صرف انتظامیہ کو نظر آئیں
    renderCategories();
    renderDealers();
    renderElectricians();
    renderOccasions();
  }

  function login(user, pass) {
    var s = getSettings();
    var found = ACCOUNTS.find(function (a) {
      return a.user.toLowerCase() === user.trim().toLowerCase();
    });
    if (!found) return null;
    /* پاس ورڈ: سیٹنگز میں محفوظ ہو تو وہی استعمال ہو، ورنہ ڈیفالٹ */
    var allowedPass = (s.passwords && s.passwords[found.role])
      ? s.passwords[found.role]
      : found.pass;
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
    /* لاگ ان کے بعد فیصلے کی اطلاعات دکھائیں (منظور/مسترد) */
    setTimeout(function () { showDecisionNotifications(session); }, 700);
  }

  /* ========================= تصویر: فائل کو چھوٹا کر کے data URL ========================= */
  function resizeImage(file, callback, maxDimOpt, maxCharsOpt) {
    if (!file) { callback(""); return; }
    if (file.size > 8 * 1024 * 1024) {
      toast(isEN() ? "Image must be under 8MB!" : "تصویر 8MB سے چھوٹی ہونی چاہیے!");
      callback(null);
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () { callback(null); };
    reader.onload = function (ev) {
      var img = new Image();
      img.onerror = function () { callback(null); };
      img.onload = function () {
        var maxDim = maxDimOpt || 1200;
        var maxChars = maxCharsOpt || 480000;
        var scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        var w = Math.round(img.width * scale);
        var h = Math.round(img.height * scale);
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        function enc(c, q) {
          var d = "";
          try { d = c.toDataURL("image/webp", q); } catch (e) { d = ""; }
          if (!d || d.indexOf("data:image/webp") !== 0) {
            try { d = c.toDataURL("image/jpeg", q); } catch (e2) { d = ""; }
          }
          return d;
        }
        try {
          /* کوئی بھی فارمیٹ → WebP، بصری کوالٹی یکساں، سائز خودکار کم */
          var data = enc(canvas, 0.92);
          if (data && data.length > maxChars) {
            var d2 = enc(canvas, 0.84);
            if (d2 && d2.length < data.length) data = d2;
          }
          if (data && data.length > maxChars) {
            var c2 = document.createElement("canvas");
            var sc2 = 1000 / Math.max(canvas.width, canvas.height);
            c2.width = Math.max(1, Math.round(canvas.width * Math.min(1, sc2)));
            c2.height = Math.max(1, Math.round(canvas.height * Math.min(1, sc2)));
            var x2 = c2.getContext("2d"); x2.fillStyle = "#ffffff"; x2.fillRect(0,0,c2.width,c2.height);
            x2.drawImage(canvas, 0, 0, c2.width, c2.height);
            var d3 = enc(c2, 0.82);
            if (d3 && d3.length < data.length) data = d3;
          }
          /* چھوٹی حد (مثلاً ہنگامی تصاویر) کے لیے مزید کم کریں — مگر 640px / 0.65 سے نیچے نہیں */
          if (data && data.length > maxChars && maxCharsOpt) {
            var best = data, q4 = 0.82, scl4 = 0.94;
            for (var pass = 0; pass < 3; pass++) {
              var c4 = document.createElement("canvas");
              c4.width = Math.max(1, Math.round(w * scl4));
              c4.height = Math.max(1, Math.round(h * scl4));
              if (Math.max(c4.width, c4.height) < 640) break;
              var x4 = c4.getContext("2d");
              x4.fillStyle = "#ffffff";
              x4.fillRect(0, 0, c4.width, c4.height);
              x4.drawImage(img, 0, 0, c4.width, c4.height);
              var d4 = enc(c4, q4);
              if (d4 && d4.length < best.length) best = d4;
              if (best.length <= maxChars) break;
              scl4 *= 0.9;
              q4 = Math.max(0.65, q4 - 0.06);
            }
            data = best;
          }
          callback(data || enc(canvas, 0.82));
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
  var editSource = ""; /* جس سیکشن (featured / deal / '') سے ایڈٹ کھلا تھا — صرف اُسی سیکشن کے نشان بدلیں */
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
      msg.textContent = "— آپ " + formatPrice(oldP - newP) + " کی رعایت دے رہے ہیں (" + pct + "%)";
    } else if (oldP > 0 && newP > oldP) {
      msg.textContent = "— نئی قیمت پرانی قیمت سے زیادہ ہے، رعایت نہیں لگے گی";
    } else {
      msg.textContent = "— پرانی اور نئی قیمت درست لکھیں تاکہ رعایت حساب ہو";
    }
  }

  function openEditModal(id, source) {
    var session = getSession();
    if (!session) {
      toast("پہلے انتظامیہ کے طور پر لاگ ان کریں!");
      openModal("loginModal");
      return;
    }
    var p = getProducts().find(function (x) { return x.id === id; });
    if (!p) return;
    editProductId = id;
    editSource = source || "";
    editPendingImage = null;
    $("editName").value = p.name;
    $("editOldPrice").value = p.oldPrice || "";
    $("editPrice").value = p.price;
    $("editImageURL").value = "";
    $("editImageFile").value = "";
    /* زمرہ + نمایاں ہونے کا چیک باکس */
    var catSel = $("editCat");
    if (catSel) {
      var cats = getCategories();
      catSel.innerHTML = cats.map(function (c) {
        return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
      }).join("");
      if (cats.some(function (c) { return c.id === p.cat; })) catSel.value = p.cat;
      catSel.disabled = false;
    }
    if ($("editFeatured")) $("editFeatured").checked = p.featured !== false;
    /* چیف ایگزیکیوٹو / مینیجر: متن، قیمت اور تصویر — سب درخواست (اپروول) کے ذریعے */
    var isOwner = session.role === "owner";
    var nameLabel = $("editName").closest("label");
    if (nameLabel) nameLabel.hidden = false;
    var priceRow = $("editOldPrice") ? $("editOldPrice").closest(".price-row") : null;
    if (priceRow) priceRow.hidden = false;
    /* نمایاں مصنوعات: پرانی قیمت اور رعایت باکس نہ دکھائیں (صرف خصوصی رعایت/ڈیل میں) */
    var hideOld = (source === "featured");
    var oldLabel = $("editOldPrice") ? $("editOldPrice").closest("label") : null;
    if (oldLabel) oldLabel.hidden = hideOld;
    var discBox = document.querySelector("#editForm .discount-box");
    if (discBox) discBox.hidden = hideOld;
    /* نمایاں مصنوعات میں ہنٹ اور "رعایتی قیمت" لفظ ختم */
    var hint = $("editHint");
    var newPriceLabel = $("editPrice") ? $("editPrice").closest("label") : null;
    var catLabel = $("editCat") ? $("editCat").closest("label") : null;
    if (hideOld) {
      if (hint) hint.hidden = true;
      if (newPriceLabel && newPriceLabel.childNodes[0]) { newPriceLabel.childNodes[0]._origUr = "قیمت\n            "; newPriceLabel.childNodes[0].textContent = isEN() ? "Price\n            " : "قیمت\n            "; }
      if (catLabel) catLabel.hidden = true;
      if ($("editSaveMsg")) $("editSaveMsg").textContent = "";
      if ($("editDiscount")) $("editDiscount").textContent = "0%";
    } else {
      if (hint) { hint.hidden = false; hint.textContent = isEN() ? "Discount will be calculated automatically when you enter old and new price." : "پرانی اور نئی قیمت لکھتے ہی رعایتی فیصد خود بخود حساب ہو جائے گا۔"; }
      if (newPriceLabel && newPriceLabel.childNodes[0]) { newPriceLabel.childNodes[0]._origUr = "نئی قیمت (رعایتی قیمت)\n            "; newPriceLabel.childNodes[0].textContent = isEN() ? "New price (discounted)\n            " : "نئی قیمت (رعایتی قیمت)\n            "; }
      if (catLabel) catLabel.hidden = false;
      updateEditDiscount();
    }
    fillEditPreview(null);
    if ($("editImageAdjust")) $("editImageAdjust").hidden = false;
    $("editNote").textContent = isOwner
      ? (isEN() ? "You are the Web Developer — the change is saved instantly." : "آپ ویب ڈویلپر ہیں — تبدیلی فوراً محفوظ ہو جائے گی۔")
      : (isEN() ? "You can change text, price and image — the change goes into pending approval and goes live for everyone after the Developer's approval." : "آپ متن، قیمت اور تصویر بدل سکتے ہیں — تبدیلی پینڈنگ اپروول میں جائے گی اور ویب ڈویلپر کی اپروول کے بعد سب لوگوں کے لیے لائیو ہوگی۔");
    $("editSaveBtn").textContent = isOwner
      ? (isEN() ? "✅ Save Now" : "✅ فوراً محفوظ کریں")
      : (isEN() ? "📤 Submit Request (For Approval)" : "📤 درخواست جمع کریں (اپروول کے لیے)");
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
    var isOwner = session.role === "owner";
    var oldPrice = Number($("editOldPrice").value) || 0;
    var price = Number($("editPrice").value);
    if (!name || !price || price <= 0) {
      toast("نام اور درست نئی قیمت لازمی ہے!");
      return;
    }
    var urlVal = $("editImageURL").value.trim();
    var image = editPendingImage || urlVal || null;
    var pct = discountPercent(oldPrice, price);

    if (isOwner) {
      // اونر: فوراً محفوظ — صرف اُس سیکشن کے نشان بدلیں جہاں سے ایڈٹ کھلا تھا
      var products = getProducts();
      var idx = products.findIndex(function (x) { return x.id === editProductId; });
      if (idx === -1) return;
      products[idx].name = name;
      products[idx].price = price;
      /* نمایاں مصنوعات کی ترمیم خصوصی رعایت (پرانی قیمت / deal نشان) کو بالکل نہ چھوئے */
      if (editSource === "deal") {
        products[idx].oldPrice = oldPrice;
        products[idx].deal = true; /* ڈیل سیکشن کا کارڈ صرف ڈیل ہی رہے */
      } else if (editSource !== "featured") {
        products[idx].oldPrice = oldPrice; /* سیٹنگز فہرست میں پرانی_price نظر آتی ہے */
      }
      if ($("editCat") && $("editCat").value) products[idx].cat = $("editCat").value;
      delete products[idx].sample; /* ترمیم کے بعد یہ نارمل پروڈکٹ ہے */
      if (image) products[idx].image = image;
      if (image) dropCardTexts("product", editProductId);
      saveProducts(products);
      closeModal("editModal");
      renderAllProducts();
      renderSettingsProducts();
      toast(editSource === "featured"
        ? "✅ محفوظ ہو گیا۔"
        : ("✅ محفوظ ہو گیا — رعایت " + pct + "% اب کارڈ پر نظر آئے گی۔"));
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
      source: editSource,
      changes: {
        name: name, price: price,
        oldPrice: editSource === "featured" ? undefined : oldPrice,
        image: image,
        cat: ($("editCat") && $("editCat").value) || "",
        featured: editSource === "deal" ? undefined : ($("editFeatured") ? $("editFeatured").checked : undefined)
      },
      discount: editSource === "featured" ? 0 : pct,
      by: session.name,
      byUser: session.user,
      status: "pending",
      at: Date.now()
    });
    saveRequests(reqs);
    closeModal("editModal");
    toast("📤 درخواست جمع — پینڈنگ اپروول میں ہے (" + pct + "% رعایت)۔");
    if (!$("staffModal").hidden) renderMyRequests();
  }

  /* ========================= Staff panel ========================= */
  function openStaffPanel(session) {
    var en = isEN();
    $("staffTitle").textContent = (en ? "Management Panel — " : "انتظامیہ پینل — ") + session.name;
    fillProductSelect();
    purgeDecidedRequests(); /* پرانی فیصلہ شدہ درخواستیں حذف */
    renderMyRequests();
    /* اوقات: موجودہ سیٹنگز بھریں + چھٹیوں کی فہرست */
    var st = getSettings();
    if ($("hoursOpen")) $("hoursOpen").value = st.hoursOpen || "";
    if ($("hoursClose")) $("hoursClose").value = st.hoursClose || "";
    if ($("hoursClosed")) $("hoursClosed").checked = !!st.closed;
    if ($("hoursNotice")) $("hoursNotice").value = st.closedNotice || "";
    if ($("hoursHeroNotice")) $("hoursHeroNotice").value = st.heroNotice || "";
    wireFestivals();
    var isOwner = session.role === "owner";
    if ($("hoursNote")) $("hoursNote").innerHTML = isOwner
      ? (en ? "For developer, changes will go <strong>live immediately</strong>." : "ڈویلپر کے لیے تبدیلی <strong>فوراً لائیو</strong> ہوگی۔")
      : (en ? "Your change will go live after <strong>Developer approval</strong>. (Emergency photo is live immediately)" : "آپ کی تبدیلی <strong>ڈویلپر اپروول</strong> کے بعد لائیو ہوگی۔ (ہنگامی تصویر فوری لائیو ہے)");
    if ($("hoursSaveBtn")) $("hoursSaveBtn").textContent = isOwner ? (en ? "✅ Save Now (Live)" : "✅ فوراً محفوظ کریں (لائیو)") : (en ? "📤 Submit Request (For Approval)" : "📤 درخواست جمع کریں (اپروول کے لیے)");
    openModal("staffModal");
    applyDataLang($("staffModal"));
    if (window.UES_applyLanguage) window.UES_applyLanguage();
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

    var isOwner = session.role === "owner";
    if (isOwner) {
      /* ڈویلپر: اوقات فوراً لائیو */
      var st = getSettings();
      st.hoursOpen = open;
      st.hoursClose = close;
      st.closed = closed;
      st.closedNotice = notice;
      st.heroNotice = $("hoursHeroNotice") ? $("hoursHeroNotice").value.trim() : (st.heroNotice || "");
      st.festivals = festivals.slice();
      saveSettings(st);
      applySettings();
      renderFestivalList();
      toast("🕐 اوقات محفوظ — اب سب لوگوں کے لیے لائیو ہیں۔");
      return;
    }

    /* CEO/Manager: درخواست → ڈویلپر اپروول → لائیو */
    var reqs = getRequests();
    reqs.unshift({
      id: "r" + Date.now(),
      type: "hours",
      hoursOpen: open,
      hoursClose: close,
      closed: closed,
      notice: notice,
      heroNotice: $("hoursHeroNotice") ? $("hoursHeroNotice").value.trim() : "",
      festivals: festivals.slice(),
      by: session.name,
      byUser: session.user,
      status: "pending",
      at: Date.now()
    });
    saveRequests(reqs);
    renderMyRequests();
    toast("📤 اوقات کی درخواست جمع ہو گئی — ڈویلپر کی اپروول کے بعد لائیو ہوگی۔");
  }

  /* ---- چھٹیوں / تہواروں کے دن (انتظامیہ پینل + سیٹنگز دونوں) ---- */
  var festivals = [];

  function festivalChipsHTML(attr) {
    if (!festivals.length) return '<span class="form-note">' + (isEN()
      ? "No holiday selected."
      : "کوئی چھٹی منتخب نہیں۔") + '</span>';
    return festivals.map(function (d, i) {
      return '<span class="festival-chip">' + esc(d) +
        ' <button type="button" data-' + attr + '="' + i + '" aria-label="' + (isEN() ? "Delete" : "حذف") + '">✕</button></span>';
    }).join("");
  }

  function renderFestivalList() {
    var a = $("festivalList");
    if (a) a.innerHTML = festivalChipsHTML("festdel");
    var b = $("setFestList");
    if (b) b.innerHTML = festivalChipsHTML("setfestdel");
  }

  function loadFestivals() {
    festivals = (getSettings().festivals || []).slice();
    renderFestivalList();
  }

  var festivalsWired = false;
  function wireFestivals() {
    loadFestivals();
    if (festivalsWired) return;
    festivalsWired = true;
    function addFrom(inputId) {
      var inp = $(inputId);
      var v = inp ? inp.value : "";
      if (!v) { toast("پہلے تاریخ منتخب کریں!"); return; }
      if (festivals.indexOf(v) === -1) festivals.push(v);
      inp.value = "";
      renderFestivalList();
    }
    on($("festivalAdd"), "click", function () { addFrom("festivalDate"); });
    on($("setFestAdd"), "click", function () { addFrom("setFestDate"); });
    [["festivalList", "festdel"], ["setFestList", "setfestdel"]].forEach(function (pair) {
      var wrap = $(pair[0]);
      if (!wrap) return;
      wrap.addEventListener("click", function (e) {
        var b = e.target.closest("[data-" + pair[1] + "]");
        if (!b) return;
        festivals.splice(Number(b.getAttribute("data-" + pair[1])), 1);
        renderFestivalList();
      });
    });
  }

  function requestCardHTML(r, withActions) {
    var en = isEN();
    var statusClass = r.status === "pending" ? "st-pending" : r.status === "approved" ? "st-approved" : "st-rejected";
    var statusText = r.status === "pending" ? (en ? "Pending" : "پینڈنگ") : r.status === "approved" ? (en ? "Approved" : "منظور شدہ") : (en ? "Rejected" : "مسترد");
    var detail;
    if (r.type === "change") {
      detail = (en ? "Product" : "پروڈکٹ") + ": <b>" + esc(r.productName) + "</b> | " + (en ? "Field" : "فیلڈ") + ": <b>" + esc(r.fieldLabel) + "</b><br>" +
        (en ? "Old" : "پرانی") + ": <b>" + esc(r.oldValue) + "</b> → " + (en ? "New" : "نئی") + ": <b>" + esc(r.newValue) + "</b>";
    } else if (r.type === "edit") {
      var c = r.changes || {};
      detail = (en ? "Product" : "پروڈکٹ") + ": <b>" + esc(r.productName) + "</b><br>" +
        (en ? "Name" : "نام") + ": <b>" + esc(c.name) + "</b> | " + (en ? "New price" : "نئی قیمت") + ": <b>" + formatPrice(c.price) + "</b>" +
        (c.oldPrice ? " | " + (en ? "Old price" : "پرانی قیمت") + ": <b>" + formatPrice(c.oldPrice) + "</b>" : "") +
        (r.discount ? " | " + (en ? "Discount" : "رعایت") + ": <b>" + r.discount + "%</b>" : "") +
        (c.image ? "<br>🖼️ " + (en ? "New image included" : "نئی تصویر بھی شامل ہے") : "");
    } else if (r.type === "cardImage") {
      detail = (en ? "Item" : "آئٹم") + ": <b>" + esc(r.label || "") + "</b><br>🖼️ " + (en ? "New image (cropped/adjusted) is ready for approval" : "نئی تصویر (کروپ / روشنی / زوم کے ساتھ) منظوری کے لیے موجود ہے");
    } else if (r.type === "hours") {
      detail = (en ? "Shop hours change" : "دکان کے اوقات کی تبدیلی") + "<br>" +
        (en ? "Open time" : "کھلنے کا وقت") + ": <b>" + esc(r.hoursOpen) + "</b> | " + (en ? "Close time" : "بند ہونے کا وقت") + ": <b>" + esc(r.hoursClose) + "</b><br>" +
        (en ? "Closed" : "بند ہونا") + ": <b>" + (r.closed ? (en ? "Yes — with visible notice" : "ہاں — نمایاں اطلاع کے ساتھ") : (en ? "No" : "نہیں")) + "</b>" +
        (r.notice ? "<br>" + (en ? "Notice" : "نوٹس") + ": <b>" + esc(r.notice) + "</b>" : "");
    } else {
      detail = (en ? "New item" : "نیا آئٹم") + ": <b>" + esc(r.name) + "</b> | " + (en ? "Price" : "قیمت") + ": <b>" + formatPrice(r.price) + "</b>" +
        (r.oldPrice ? " | " + (en ? "Old" : "پرانی") + ": <b>" + formatPrice(r.oldPrice) + "</b>" : "") +
        (r.discount ? " | " + (en ? "Discount" : "رعایت") + ": <b>" + r.discount + "%</b>" : "") +
        "<br>" + (en ? "Category" : "زمرہ") + ": <b>" + esc(CAT_NAMES[r.cat] || r.cat) + "</b>" +
        (r.image ? " | 🖼️ " + (en ? "Image included" : "تصویر موجود") : "");
    }
    var actions = "";
    if (withActions && r.status === "pending") {
      actions = '<div class="req-actions">' +
        '<button type="button" class="btn-approve" data-approve="' + esc(r.id) + '">' + (en ? "✅ Approve" : "✅ اپروو کریں") + '</button>' +
        '<button type="button" class="btn-reject" data-reject="' + esc(r.id) + '">' + (en ? "❌ Reject" : "❌ ریجیکٹ کریں") + '</button>' +
        '</div>';
    }
    var title = r.type === "change" ? (en ? "📝 Change Request" : "📝 تبدیلی کی درخواست")
      : r.type === "edit" ? (en ? "✏️ Product Edit Request" : "✏️ پروڈکٹ ایڈٹ درخواست")
      : r.type === "cardImage" ? (en ? "🖼️ Image Change" : "🖼️ تصویر کی تبدیلی")
      : r.type === "hours" ? (en ? "🕐 Shop Hours Request" : "🕐 دکان کے اوقات کی درخواست")
      : (en ? "🆕 New Item" : "🆕 نیا آئٹم");
    return '<div class="req-card ' + (r.status !== "pending" ? r.status : "") + '">' +
      '<div class="req-title">' + title + '</div>' +
      '<div class="req-detail">' + detail + '</div>' +
      '<div class="req-detail">' + (en ? "Submitted by" : "بھیجنے والا") + ': <b>' + esc(r.by) + '</b> • ' +
        new Date(r.at).toLocaleString(en ? "en-PK" : "ur-PK") + '</div>' +
      '<span class="req-status ' + statusClass + '">' + statusText + '</span>' +
      actions +
      '</div>';
  }

  function renderMyRequests() {
    var wrap = $("myReqList");
    if (!wrap) return;
    var session = getSession();
    if (!session) return;
    try { purgeDecidedRequests(); } catch (e) {}
    var list = getRequests().filter(function (r) { return r.byUser === session.user && reqVisible(r); });
    if (!list.length) {
      wrap.innerHTML = '<div class="req-empty">' + (isEN() ? "You have no requests." : "آپ کی کوئی درخواست موجود نہیں۔") + '</div>';
      return;
    }
    wrap.innerHTML = list.map(function (r) { return requestCardHTML(r, false); }).join("");
  }

  /* ========================= Owner dashboard ========================= */
  /* data-en / data-ur والے ٹیکسٹ زبان کے مطابق دکھائیں */
  function applyDataLang(root) {
    try {
      var scope = root && root.querySelectorAll ? root : document;
      var en = isEN();
      var els = scope.querySelectorAll("[data-en]");
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        var ur = el.getAttribute("data-ur");
        if (ur === null) continue;
        var next = en ? el.getAttribute("data-en") : ur;
        var hasCtrl = el.querySelector("input,select,textarea,button,a,img,canvas,video");
        if (!hasCtrl) {
          /* صاف ٹیکسٹ عنصر — مکمل innerHTML بدل دیں (strong وغیرہ data-en میں موجود ہوتے ہیں) */
          if (el.innerHTML !== next) el.innerHTML = next;
        } else {
          /* فارم کنٹرول والے لیبل — صرف براہِ راست ٹیکسٹ نوڈ بدلیں تاکہ input/select برقرار رہیں */
          var kids = el.childNodes, textNodes = [];
          for (var k = 0; k < kids.length; k++) {
            if (kids[k].nodeType === 3 && /\S/.test(kids[k].nodeValue)) textNodes.push(kids[k]);
          }
          if (textNodes.length === 1) {
            var t = textNodes[0].nodeValue;
            var lead = (t.match(/^\s*/) || [""])[0];
            var trail = (t.match(/\s*$/) || [""])[0];
            var val = lead + String(next).trim() + trail;
            if (textNodes[0].nodeValue !== val) textNodes[0].nodeValue = val;
          } else if (textNodes.length === 0 && el.firstChild && el.firstChild.nodeType === 3) {
            el.firstChild.nodeValue = String(next);
          }
        }
      }
    } catch (e) { /* ignore */ }
  }

  function openOwnerDashboard() {
    purgeDecidedRequests(); /* پرانی فیصلہ شدہ درخواستیں حذف */
    renderOwnerStats();
    renderPending();
    renderBackups();
    renderBugs();
    drawTrafficChart("daily");
    applyDataLang($("ownerModal"));
    openModal("ownerModal");
  }

  function renderOwnerStats() {
    var wrap = $("ownerStats");
    if (!wrap) return;
    var en = isEN();
    var reqs = getRequests();
    var pending = reqs.filter(function (r) { return r.status === "pending"; }).length;
    /* منظور شدہ درخواستیں حذف ہو جاتی ہیں — کاؤنٹر سے کل شمار دکھائیں */
    var approved = Math.max(Number(lsGet("ues_approved_total", 0)) || 0,
      reqs.filter(function (r) { return r.status === "approved"; }).length);
    var traffic = lsGet(LS_TRAFFIC, {});
    var today = traffic[todayKey()] || 0;
    var totalVisits = Object.keys(traffic).reduce(function (sum, k) { return sum + traffic[k]; }, 0);
    wrap.innerHTML =
      '<div class="stat-box"><b>' + getProducts().length + '</b><span>' + (en ? "Total products" : "کل مصنوعات") + '</span></div>' +
      '<div class="stat-box"><b>' + pending + '</b><span>' + (en ? "Pending requests" : "پینڈنگ درخواستیں") + '</span></div>' +
      '<div class="stat-box"><b>' + approved + '</b><span>' + (en ? "Approved" : "منظور شدہ") + '</span></div>' +
      '<div class="stat-box"><b>' + today + '</b><span>' + (en ? "Today's visits" : "آج کی وزٹس") + '</span></div>' +
      '<div class="stat-box"><b>' + totalVisits + '</b><span>' + (en ? "Total visits" : "کل وزٹس") + '</span></div>';
  }

  function renderPending() {
    var wrap = $("pendingList");
    if (!wrap) return;
    try { purgeDecidedRequests(); } catch (e) {}
    var list = getRequests().filter(reqVisible);
    if (!list.length) {
      wrap.innerHTML = '<div class="req-empty">' + (isEN() ? "No requests found." : "کوئی درخواست موجود نہیں۔") + '</div>';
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
      if (typeof req.heroNotice === "string") st.heroNotice = req.heroNotice;
      if (Array.isArray(req.festivals)) st.festivals = req.festivals.slice();
      saveSettings(st);
      applySettings();
      renderFestivalList();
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
        dropCardTexts("product", req.productId);
      } else {
        products[idx].name = req.newValue;
      }
      delete products[idx].sample;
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
      /* صرف ڈیل سیکشن کی منظوری پرانی قیمت بدلے — نمایاں مصنوعات کی منظوری ڈیل کو نہ چھوئے */
      if (c.oldPrice !== undefined) products[eidx].oldPrice = Number(c.oldPrice) || 0;
      if (req.source === "deal") products[eidx].deal = true;
      if (c.image) { products[eidx].image = c.image; dropCardTexts("product", req.productId); }
      if (c.cat) products[eidx].cat = c.cat;
      if (c.featured !== undefined && req.source !== "deal") products[eidx].featured = !!c.featured;
      delete products[eidx].sample;
      saveProducts(products);
    } else if (req.type === "cardImage") {
      dropCardTexts(req.target, req.targetId); /* پرانا اسنیپ شٹ — منظوری پر نئی تصویر مستقل رہے */
      var ok = false;
      if (req.target === "product") {
        var pl = getProducts(); var pi = pl.findIndex(function (x) { return x.id === req.targetId; });
        if (pi !== -1) { pl[pi].image = req.image; delete pl[pi].sample; saveProducts(pl); ok = true; }
      } else if (req.target === "dealer") {
        var dl = getDealers(); var di = dl.findIndex(function (x) { return x.id === req.targetId; });
        if (di !== -1) { dl[di].image = req.image; saveDealers(dl); ok = true; }
      } else if (req.target === "category") {
        var cl = getCategories(); var ci = cl.findIndex(function (x) { return x.id === req.targetId; });
        if (ci !== -1) { cl[ci].image = req.image; saveCategories(cl); ok = true; }
      } else if (req.target === "occasion") {
        var ol = getOccasions(); var oi = ol.findIndex(function (x) { return x.id === req.targetId; });
        if (oi !== -1) { ol[oi].image = req.image; saveOccasions(ol); ok = true; }
      } else if (req.target === "electrician") {
        var wl = getElectricians(); var wi = wl.findIndex(function (x) { return x.id === req.targetId; });
        if (wi !== -1) { wl[wi].image = req.image; saveElectricians(wl); ok = true; }
      } else if (req.target === "policy") {
        var sPol = getSettings();
        sPol.policyIcons = sPol.policyIcons || {};
        sPol.policyIcons[req.targetId] = req.image;
        saveSettings(sPol);
        applyPolicyIcons();
        ok = true;
      }
      if (!ok) { toast("منتخب آئٹم نہیں ملا!"); return; }
    } else {
      products.unshift({
        id: "p" + Date.now(),
        name: req.name,
        price: req.price,
        oldPrice: Number(req.oldPrice) || 0,
        cat: req.cat,
        icon: "⚡",
        featured: true,
        deal: req.deal === true,
        image: req.image || ""
      });
      saveProducts(products);
    }

    req.status = "approved";
    req.decidedAt = Date.now();
    markReqDone(req.id); /* فیصلہ شدہ — دوبارہ کبھی پینڈنگ بن کر نہ آئے */
    saveRequests(reqs);
    lsSet("ues_approved_total", (Number(lsGet("ues_approved_total", 0)) || 0) + 1);
    createBackup("منظور شدہ تبدیلی: " + (req.type === "hours" ? "دکان کے اوقات" :
      req.type === "change" ? (req.productName + " — " + req.fieldLabel) :
      req.type === "edit" ? (req.productName + " ایڈٹ") : "نیا آئٹم"), session.name);
    renderPending();
    renderBackups();
    renderAllProducts();
    fillProductSelect();
    /* کارڈ تصویر کی درخواست منظور ہو تو اسی سیکشن کا کارڈ بھی فوراً تازہ ہو —
       ورنہ کیٹیگری/ڈیلر/مواقع/کاریگر کی منظور شدہ تصویر ری لوڈ تک نظر نہیں آتی تھی */
    if (req.type === "cardImage") {
      if (req.target === "category") renderCategories();
      else if (req.target === "dealer") renderDealers();
      else if (req.target === "occasion") { renderOccasions(); renderOccasionsList(); }
      else if (req.target === "electrician") renderElectricians();
    }
    toast("✅ درخواست منظور ہو گئی — تبدیلی ویب سائٹ پر محفوظ ہو گئی۔");
    notifyDecision(req, "approved"); /* مینیجر/سی ای او کو اگلی لاگ ان پر اطلاع ملے */
    scheduleRequestCleanup(); /* 3 سیکنڈ بعد درخواست خودبخود حذف */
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
    markReqDone(req.id); /* فیصلہ شدہ — دوبارہ کبھی پینڈنگ بن کر نہ آئے */
    saveRequests(reqs);
    renderPending();
    toast("❌ درخواست مسترد کر دی گئی۔");
    notifyDecision(req, "rejected"); /* مینیجر/سی ای او کو اگلی لاگ ان پر اطلاع ملے */
    scheduleRequestCleanup(); /* 3 سیکنڈ بعد درخواست خودبخود حذف */
  }

  /* ========================= Traffic chart (canvas) ========================= */
  var chartRange = "daily";

  function drawTrafficChart(range, canvasId) {
    var canvas = $(canvasId || "trafficChart");
    if (!canvas || !canvas.getContext) return;
    if (range) canvas._range = range;
    chartRange = canvas._range || range || "daily";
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
        labels.push((isEN() ? "W" : "ہ") + (8 - w) + " (" + weekLabel + ")");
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
    var padTop = 50, padBottom = 44, padRight = 22, padLeft = 50;
    var chartH = H - padTop - padBottom;
    var chartW = W - padRight - padLeft;

    /* گنتی صاف/خوبصورت (1223 → 1250 جیسے گھرے ہوئے اعداد) */
    function niceStep(x) {
      if (!isFinite(x) || x <= 0) return 1;
      var exp = Math.pow(10, Math.floor(Math.log10(x)));
      var f = x / exp;
      var nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
      return nice * exp;
    }
    function roundRectPath(c, x, y, w, h, r) {
      r = Math.max(0, Math.min(r, w / 2, h / 2));
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }
    function roundTopRect(c, x, y, w, h, r) {
      r = Math.max(0, Math.min(r, w / 2, h));
      c.beginPath();
      c.moveTo(x, y + h);
      c.lineTo(x, y + r);
      c.arcTo(x, y, x + r, y, r);
      c.lineTo(x + w - r, y);
      c.arcTo(x + w, y, x + w, y + r, r);
      c.lineTo(x + w, y + h);
      c.closePath();
    }

    var rawMax = Math.max.apply(null, values.concat([0]));
    var tickStep = niceStep(rawMax / 5);
    var maxVal = Math.max(tickStep * 5, tickStep);
    var ticks = 5;

    ctx.clearRect(0, 0, W, H);

    /* ہلکا پینل پس منظر + بارڈر */
    ctx.fillStyle = "#fbfcff";
    roundRectPath(ctx, 1, 1, W - 2, H - 2, 10);
    ctx.fill();
    ctx.strokeStyle = "#e7ecf7";
    ctx.lineWidth = 1;
    ctx.stroke();

    /* افقی گرڈ + بائیں طرف گنتی */
    for (var g = 0; g <= ticks; g++) {
      var gy = padTop + (chartH / ticks) * g;
      ctx.strokeStyle = (g === ticks) ? "#c9d2e6" : "#e8ecf5";
      ctx.lineWidth = (g === ticks) ? 1.4 : 1;
      ctx.setLineDash(g === ticks ? [] : [4, 4]);
      ctx.beginPath();
      ctx.moveTo(padLeft, gy);
      ctx.lineTo(W - padRight, gy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#8a93ad";
      ctx.font = "10px Poppins, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(String(Math.round(maxVal - tickStep * g)), padLeft - 8, gy + 3.5);
    }

    var barCount = values.length;
    var slot = chartW / Math.max(barCount, 1);
    var barW = Math.max(Math.min(slot * 0.58, 42), 8);
    var maxIdx = values.indexOf(Math.max.apply(null, values));

    values.forEach(function (v, i) {
      var barH = maxVal > 0 ? (v / maxVal) * chartH : 0;
      var x = padLeft + slot * i + (slot - barW) / 2;
      var y = padTop + chartH - barH;

      /* نیچے نیلا ← اوپر سنہری برانڈ گرڈیئنٹ */
      var grad = ctx.createLinearGradient(0, padTop + chartH, 0, y);
      grad.addColorStop(0, "#1e5bd6");
      grad.addColorStop(1, "#ffb300");
      ctx.fillStyle = grad;
      if (i === maxIdx && barH > 6) {
        ctx.save();
        ctx.shadowColor = "rgba(255,179,0,.45)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
      }
      roundTopRect(ctx, x, y, barW, Math.max(barH, 4), Math.min(7, barW / 2));
      ctx.fill();
      if (i === maxIdx && barH > 6) ctx.restore();

      /* اوپر شمار — ہمیشہ پینل کے اندر، عنوان سے کبھی نہ ملے */
      var lx = x + barW / 2;
      if (v > 0) {
        var label = String(v);
        ctx.font = (i === maxIdx ? "bold 11px" : "10px") + " Poppins, sans-serif";
        var tw = ctx.measureText(label).width;
        var ly = Math.max(y - 8, padTop + 15);
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";
        roundRectPath(ctx, lx - tw / 2 - 5, ly - 10, tw + 10, 15, 7.5);
        ctx.fill();
        ctx.strokeStyle = "#e3e8f4";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#0d1b3e";
        ctx.fillText(label, lx, ly + 1);
      }

      /* نیچے تاریخ / دن */
      ctx.fillStyle = "#5c647f";
      ctx.font = (barCount > 10 ? "9px" : "10px") + " Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(labels[i], lx, H - padBottom + 20);
    });

    /* عنوان — سب سے اوپر، بار اور شمار سے مکمل الگ */
    var titles = isEN() ? {
      daily: "Daily Visitors (14 days)",
      weekly: "Weekly Visitors (8 weeks)",
      monthly: "Monthly Visitors (12 months)",
      yearly: "Yearly Visitors (5 years)"
    } : {
      daily: "روزانہ زائرین (14 دن)",
      weekly: "ہفتہ وار زائرین (8 ہفتے)",
      monthly: "ماہانہ زائرین (12 ماہ)",
      yearly: "سالانہ زائرین (5 سال)"
    };
    ctx.textAlign = "center";
    ctx.fillStyle = "#0d1b3e";
    ctx.font = "bold 14px Poppins, sans-serif";
    ctx.fillText(titles[chartRange] || titles.daily, W / 2, 21);
    /* عنوان کے نیچے چھوٹی سنہری لکیر */
    ctx.fillStyle = "#ffb300";
    roundRectPath(ctx, W / 2 - 26, 28, 52, 4, 2);
    ctx.fill();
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
  /* ---------- انگلش موڈ میں سیٹنگز فارم کی محفوظ اردو تحریریں بھی انگلیش میں دکھائیں ---------- */
  function showSettingsFormEnglish() {
    if (!isEN() || !window.UES_trEn) return;
    document.querySelectorAll("#settingsForm input, #settingsForm textarea").forEach(function (el) {
      /* صرف تحریری خانے — نمبر/رنگ/فائل/چیک باکس نہیں */
      if (el.tagName === "INPUT" && el.type !== "text") return;
      el._uesOrigVal = undefined;
      el._uesDispEn = undefined;
      var v = el.value || "";
      if (!/[\u0600-\u06FF]/.test(v)) return;
      var tr = "";
      try { tr = window.UES_trEn(v); } catch (e) { tr = v; }
      if (tr && tr !== v) {
        el._uesOrigVal = v;
        el._uesDispEn = tr;
        el.value = tr;
      }
    });
  }

  /* سیو کے وقت ویلیو: اگر انگلیش ڈسپلے والی قیمت نہیں بدلی تو محفوظ اصل ڈیٹا ہی سیو ہو */
  function formValue(id) {
    var el = $(id);
    if (!el) return "";
    if (el._uesDispEn !== undefined && el.value === el._uesDispEn && el._uesOrigVal !== undefined) return el._uesOrigVal;
    return el.value;
  }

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
    if ($("setPassOwner")) $("setPassOwner").value = s.passwords.owner || "";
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
    if ($("setHeroNotice")) $("setHeroNotice").value = s.heroNotice || "";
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
    renderElectriciansList();
    resetElecForm();
    resetDealerForm();
    updateSpDiscount();
    showSettingsFormEnglish();
  }

  function openSettings() {
    var session = getSession();
    if (!session || (session.role !== "owner" && session.role !== "ceo" && session.role !== "manager")) {
      toast("یہ سیٹنگز صرف انتظامیہ کے لیے ہیں!");
      return;
    }
    var isOwner = session.role === "owner";
    /* چیف ایگزیکیوٹو / مینیجر: اوقات/چھٹیاں، تصاویر اور کاریگر کارڈ (ایڈ / حذف) */
    var allowed = ["hours", "occasions", "electricians"];
    document.querySelectorAll("#settingsTabs .tab-btn").forEach(function (b) {
      var t = b.getAttribute("data-stab");
      var ok = isOwner || allowed.indexOf(t) !== -1;
      b.hidden = !ok;
      var pane = $("stab-" + t);
      if (pane && !ok) pane.hidden = true;
    });
    if (!isOwner) {
      document.querySelectorAll("#settingsModal .stab-pane").forEach(function (p) {
        if (allowed.indexOf(p.id.replace("stab-", "")) === -1) p.hidden = true;
      });
    } else {
      document.querySelectorAll("#settingsModal .stab-pane").forEach(function (p) { p.hidden = false; });
    }
    fillSettingsForm();
    wireFestivals();
    openModal("settingsModal");
    if (window.UES_applyLanguage) window.UES_applyLanguage();
  }

  function saveSettingsFromForm() {
    var session = getSession();
    if (!session || (session.role !== "owner" && session.role !== "ceo" && session.role !== "manager")) return;
    /* 💾 Save دبانے کے بعد ہنگامی نوٹس اس ٹیب میں واپس نہ آئے */
    emergencyHoldOff = true;
    try { sessionStorage.setItem("ues_emg_hold", "1"); } catch (eEmgHold) {}
    /* "تمام تبدیلیاں محفوظ کریں" دبانے پر بھری ہوئی نئی پروڈکٹ / مواقع کی تصویر /
       کاریگر / ڈیلر فارم بھی خودکار طور پر جمع ہو جائے — ورنہ صارف بڑا Save دبا کر
       سمجھتا رہتا تھا کہ نیا کارڈ/تصویر محفوظ ہو گئی ہے مگر وہ نہیں بنتی تھی */
    try {
      if ($("spName") && $("spName").value.trim()) settingsAddProduct();
      if ($("occTitle") && $("occTitle").value.trim()) occasionsAdd();
      if ($("elecName") && $("elecName").value.trim()) electriciansSave();
      if ($("dlrTitle") && $("dlrTitle").value.trim()) dealersSave();
    } catch (eFlush) { /* فارم خالی ہو تو کچھ نہیں */ }
    var s = getSettings();
    s.storeName = formValue("setStoreName").trim() || s.storeName;
    s.heroTitle = formValue("setHeroTitle").trim();
    s.heroHighlight = formValue("setHeroHighlight").trim();
    s.heroSub = formValue("setHeroSub").trim();
    s.commission = formValue("setCommission").trim();
    s.chinaNote = formValue("setChina").trim();
    s.wholesale = formValue("setWholesale").trim();
    s.address = formValue("setAddress").trim();
    if ($("setPassOwner")) s.passwords.owner = $("setPassOwner").value || s.passwords.owner;
    s.passwords.ceo = $("setPassCeo").value || s.passwords.ceo;
    s.passwords.manager = $("setPassMgr").value || s.passwords.manager;
    s.ceoName = formValue("setCeoName").trim();
    s.ceoNumber = formValue("setCeoNumber").trim();
    s.ceoWa = formValue("setCeoWa").trim();
    s.mgrName = formValue("setMgrName").trim();
    s.mgrNumber = formValue("setMgrNumber").trim();
    s.mgrWa = formValue("setMgrWa").trim();
    s.colors.navy = $("setColorNavy").value;
    s.colors.blue = $("setColorBlue").value;
    s.colors.amber = $("setColorAmber").value;
    s.colors.bg = $("setColorBg").value;
    s.jazzTitle = formValue("setJazzTitle").trim();
    s.jazzNumber = formValue("setJazzNumber").trim();
    s.hoursOpen = formValue("setHoursOpen").trim() || s.hoursOpen;
    s.hoursClose = formValue("setHoursClose").trim() || s.hoursClose;
    s.closed = $("setClosed").checked;
    s.closedNotice = formValue("setClosedNotice").trim();
    s.heroNotice = $("setHeroNotice") ? formValue("setHeroNotice").trim() : (s.heroNotice || "");
    s.festivals = festivals.slice();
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
    createBackup("سیٹنگز کی تبدیلی", session.name);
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
        '<button type="button" class="sp-edit" data-imgtarget="product" data-imgid="' + esc(p.id) + '">🖼️ تصویر</button>' +
        '<button type="button" class="sp-edit" data-spedit="' + esc(p.id) + '">✏️ ایڈٹ</button>' +
        '<button type="button" class="sp-del" data-spdel="' + esc(p.id) + '">🗑 حذف</button>' +
        '</div>';
    }).join("");
  }

  function settingsAddProduct() {
    var name = $("spName").value.trim();
    var price = Number($("spPrice").value);
    if (!name || !price || price <= 0) { toast("نام اور درست قیمت لازمی ہے!"); return; }
    /* پرانی قیمت صرف خصوصی رعایت (deal) موڈ میں — نمایاں مصنوعات میں ہرگز نہیں */
    var oldPrice = spDealMode ? (Number($("spOldPrice").value) || 0) : 0;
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
        deal: !!spDealMode, /* صرف خصوصی رعایت کے ➕ سے شامل کردہ ہی ڈیل سیکشن میں */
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
      var pctNew = spDealMode ? discountPercent(oldPrice, price) : 0;
      toast(pctNew > 0
        ? (isEN() ? ("✅ Product added — " + pctNew + "% discount") : ("✅ پروڈکٹ شامل ہو گیا — رعایت " + pctNew + "%"))
        : (isEN() ? "✅ Product added!" : "✅ پروڈکٹ شامل ہو گیا!"));
    }

    if (file) {
      resizeImage(file, function (dataUrl) {
        if (dataUrl === null) {
          toast(isEN() ? "⚠️ Image could not be read — try another file." : "⚠️ تصویر لوڈ نہیں ہو سکی — دوسری فائل آزمائیں۔");
          return;
        }
        add(dataUrl);
      });
    } else {
      add("");
    }
  }

  function settingsDeleteProduct(id) {
    var session = getSession();
    if (!session || session.role !== "owner") return;
    if (!window.confirm(isEN() ? "Are you sure you want to delete this product?" : "کیا آپ واقعی یہ پروڈکٹ حذف کرنا چاہتے ہیں؟")) return;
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
    $("numPopTitle").textContent = number + (isEN() ? " — Choose option" : " — آپشن منتخب کریں");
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
      if (editModeOn) return; /* ایڈٹ موڈ میں کیٹیگری فلٹر نہ بدلے (🖼️ بٹن کام کرے) */
      var card = e.target.closest(".category-card");
      if (!card) return;
      activeCat = card.getAttribute("data-cat");
      syncChips();
      renderProducts();
      document.getElementById("products").scrollIntoView({ behavior: "smooth" });
    });
    on($("categoryGrid"), "keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (editModeOn) return;
      var card = e.target.closest(".category-card");
      if (!card) return;
      e.preventDefault();
      activeCat = card.getAttribute("data-cat");
      syncChips();
      renderProducts();
      document.getElementById("products").scrollIntoView({ behavior: "smooth" });
    });

    on($("filterBar"), "click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      var cat = chip.getAttribute("data-cat");
      /* ایڈٹ موڈ: غیر منتخب ٹیب پر کلک = وہی ٹیب منتخب (اس سیکشن کا فلٹر بدلے)؛
         منتخب ٹیب پر کلک = نام ایڈٹ (کیرٹ) — نمایاں اور رعایت الگ الگ آزاد ہیں */
      if (editModeOn) {
        if (cat === activeCat) return; /* منتخب ٹیب: نام ایڈٹ ہو سکتا ہے */
        activeCat = cat;
        if (document.activeElement === chip) { try { chip.blur(); } catch (errBlur) {} }
        syncChips();
        renderProducts();
        /* انگلش موڈ: نئی رینڈر ہونے والی پروڈکٹ کارڈز فوراً انگلش میں (Urdu flash نہ ہو) */
        if (isEN() && window.UES_applyLanguage) { try { window.UES_applyLanguage(); } catch (eL) {} }
        return;
      }
      activeCat = cat;
      syncChips();
      renderProducts();
    });

    /* خصوصی رعایت کا اپنا الگ کٹریگری فلٹر */
    on($("dealFilterBar"), "click", function (e) {
      var chip = e.target.closest(".chip");
      if (!chip) return;
      var cat = chip.getAttribute("data-cat");
      if (editModeOn) {
        if (cat === dealCat) return; /* منتخب ٹیب: نام ایڈٹ ہو سکتا ہے */
        dealCat = cat;
        if (document.activeElement === chip) { try { chip.blur(); } catch (errBlur) {} }
        syncChips();
        renderDeals();
        if (isEN() && window.UES_applyLanguage) { try { window.UES_applyLanguage(); } catch (eL) {} }
        return;
      }
      dealCat = cat;
      syncChips();
      renderDeals();
    });

    /* Space کلید: ایڈٹ موڈ میں چپ/نام کے اندر خالی جگہ لکھی جائے۔
       چپ <button> ہوتا ہے اس لیے Space اسے دبا کر فلٹر بدل دیتا تھا
       (ٹیب کا رنگ + "کوئی مصنوعات نہیں" + نام میں خالی جگہ نہیں لکھی جاتی تھی) */
    document.addEventListener("keydown", function (e) {
      if (e.key !== " " && e.code !== "Space") return;
      if (e.isComposing) return;
      var el = e.target;
      if (!el || !el.isContentEditable) return;
      e.preventDefault();
      try { document.execCommand("insertText", false, " "); } catch (err) { }
    });

    /* کٹریگری بٹن +/− (صرف ڈویلپر) — شامل کرنے کا مینو + آخری بٹن ہٹانا */
    document.addEventListener("click", function (e) {
      if (!e.target.closest) return;
      var add = e.target.closest("[data-chipadd]");
      if (add) {
        e.stopPropagation();
        if (add.hidden) return;
        if (catChooser) { closeCatChooser(); return; }
        openCatChooser(add.getAttribute("data-chipadd"), add);
        return;
      }
      var del = e.target.closest("[data-chipdel]");
      if (del) {
        e.stopPropagation();
        if (del.hidden) return;
        openCatRemoveChooser(del.getAttribute("data-chipdel"), del);
        return;
      }
      if (catChooser && !e.target.closest(".cat-chooser")) closeCatChooser();
    });

    /* ڈیزائن بار بنائیں (کٹریگری بٹن + بلینکنگ +/−) */
    renderFilterBars();

    /* ونڈو کی سائز بدلے تو ایڈٹ بار کی بلندی کے مطابق فوٹر کی جگہ دوبارہ ہو */
    window.addEventListener("resize", function () { if (editModeOn) applyEditBarPad(); });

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

    /* Modal close buttons — capture phase تاکہ ہر ماڈل کا ✕ فوری طور پر کلک پر بند ہو */
    document.addEventListener("click", function (e) {
      var closeBtn = e.target.closest ? e.target.closest("[data-close]") : null;
      if (closeBtn) closeModal(closeBtn.getAttribute("data-close"));
    }, true);

    on($("overlay"), "click", function () {
      closeCart();
      ["loginModal", "staffModal", "ownerModal", "settingsModal", "editModal", "imgEditorModal"].forEach(closeModal);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (editModeOn) { stopEditMode(true); toast("❌ ایڈٹ موڈ بند — تبدیلیاں منسوخ۔"); return; }
        if ($("occLightbox") && !$("occLightbox").hidden) { closeOccasion(); return; }
        closeCart();
        ["loginModal", "staffModal", "ownerModal", "settingsModal", "editModal", "imgEditorModal"].forEach(closeModal);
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
        if (btn.getAttribute("data-tab") === "chartTab") {
          try { drawTrafficChart("daily", "visitorChart"); } catch (e) {}
        }
      });
    });

    on($("changeForm"), "submit", submitChangeRequest);
    on($("hoursForm"), "submit", submitHoursRequest);

    /* ایڈٹ ماڈل */
    document.addEventListener("click", function (e) {
      var editBtn = e.target.closest("[data-edit]");
      if (editBtn) openEditModal(editBtn.getAttribute("data-edit"), editBtn.getAttribute("data-editsrc") || "");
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
        /* ڈریکٹ ٹیب کلک = نمایاں مصنوعات والا فارم (بغیر پرانی قیمت) */
        if (btn.getAttribute("data-stab") === "products") setSpDealMode(false);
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

    /* ایڈٹ موڈ میں لنکس / بٹنز پر کلک سائٹ نہ کھلے (پینل اور ماڈل کے بٹن چلیں)
       کٹریگری چپس، +/− بٹن اور کٹریگری مینو کو چھوڑا — ڈویلپر ایڈٹ موڈ میں بھی
       کٹریگری منتخب/شامل/ہٹا سکے */
    document.addEventListener("click", function (e) {
      if (!editModeOn) return;
      if (e.target.closest &&
        (e.target.closest("#editBar") || e.target.closest("#designPanel") || e.target.closest(".modal") ||
         e.target.closest("#emergencyOverlay") ||
         e.target.closest("#filterBar") || e.target.closest("#dealFilterBar") ||
         e.target.closest(".cat-chooser") ||
         /* پروڈکٹ کارڈ کے کنٹرول + ✏️ ایڈٹ پنسل ایڈٹ موڈ میں بھی چلیں (دیگر صفحے کے بٹن بند) */
         e.target.closest(".card-ctrls") || e.target.closest(".btn-edit") ||
         e.target.closest(".ues-img-edit-btn"))) return;
      var a = e.target.closest ? e.target.closest("a") : null;
      if (a) { e.preventDefault(); e.stopPropagation(); return; }
      var b = e.target.closest ? e.target.closest("button") : null;
      if (b) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    /* ڈیزائن موڈ: کلک سے منتخب + کھینچ کر جگہ تبدیلی */
    document.addEventListener("pointerdown", onDesignPointerDown);
    /* ڈیزائن پینل صرف ڈبل کلک پر کھلے (صرف ڈویلپر لاگ اِن) */
    document.addEventListener("dblclick", function (e) {
      if (!designModeOn || !editModeOn) return;
      if (!isDeveloper()) return;
      if (e.target.closest && (e.target.closest("#designPanel") || e.target.closest("#editBar"))) return;
      if (e.target.closest && e.target.closest('[data-tx="1"]')) return;
      lastRawTarget = e.target;
      var el = (e.target.closest && e.target.closest(BLOCK_SELECTOR)) || e.target;
      if (!el || el === document.body || el === document.documentElement) return;
      selectDesignEl(el, true);
      e.preventDefault();
      e.stopPropagation();
    }, true);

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
      dpVal("dpWV", dsState.w === 100 ? (isEN() ? "Auto" : "خودکار") : dsState.w + "%");
      updateDesignLive();
    });
    dp("dpH", function () {
      if (!dsState) return;
      dsState.h = Number(this.value);
      dpVal("dpHV", dsState.h ? dsState.h + "px" : (isEN() ? "Auto" : "خودکار"));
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
    dp("dpMl", function () {
      if (!dsState) return;
      dsState.ml = Number(this.value);
      dpVal("dpMlV", dsState.ml + "px");
      updateDesignLive();
    });
    dp("dpMr", function () {
      if (!dsState) return;
      dsState.mr = Number(this.value);
      dpVal("dpMrV", dsState.mr + "px");
      updateDesignLive();
    });
    dp("dpMt", function () {
      if (!dsState) return;
      dsState.mt = Number(this.value);
      dpVal("dpMtV", dsState.mt + "px");
      updateDesignLive();
    });
    dp("dpMb", function () {
      if (!dsState) return;
      dsState.mb = Number(this.value);
      dpVal("dpMbV", dsState.mb + "px");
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
      /* چوڑائی 0 ہو تو رنگ بدلنے سے کچھ نظر نہیں آتا — فوراً 2px کر دیں تاکہ براہِ راست نظر آئے */
      if (!dsState.borderW) {
        dsState.borderW = 2;
        var _bw = $("dpBorderW"); if (_bw) _bw.value = 2;
        dpVal("dpBorderWV", "2px");
        toast(isEN()
          ? "🟧 Border width set to 2px — use the slider to make it thicker or thinner"
          : "🟧 بارڈر چوڑائی 2px کر دی — سلائیڈر سے اور موٹا/پتلا کریں");
      }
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
      dpVal("dpLineHV", dsState.lh ? String(dsState.lh) : (isEN() ? "Auto" : "خودکار"));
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
        selectDesignEl(dsSelected.parentElement, true);
      }
    });
    on($("dpExact"), "click", function () {
      if (lastRawTarget && lastRawTarget.nodeType === 1) selectDesignEl(lastRawTarget, true);
    });
    on($("dpReset"), "click", function () {
      if (!dsSelected || !dsPathSel) return;
      if (!dpHistory.length) dpHistPush();
      dsState = defaultDesignState();
      dsSelected.style.cssText = "";
      dsSelected.style.display = "";
      pendingDesign[dsPathSel] = { css: "", hidden: false, deleted: false, label: dsLabel(dsSelected) };
      dpHistPush(); /* ری سیٹ بھی ہیسٹری میں — Undo واپس لے جائے */
      propagateTextColor(dsSelected, "");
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
    /* ---- ڈیزائن پینل میں فوری محفوظ کریں (پنل بند نہ ہو) ---- */
    on($("dpSave"), "click", function () {
      /* ✏️ "متن بدلیں" سے بدلی گئی متن بھی یہیں محفوظ ہو — ورنہ صارف نے صرف
         پینل والا سیو دبایا اور تبدیلی غائب ہو جاتی تھی */
      var txChanged = 0;
      try { txChanged = collectLineEdit(); } catch (e) {}
      var design = getDesign();
      var changed = 0;
      Object.keys(pendingDesign).forEach(function (path) {
        var st = pendingDesign[path];
        if (!st.css && !st.hidden && !st.deleted) { delete design[path]; return; }
        design[path] = st;
        changed++;
      });
      if (changed > 0) {
        saveDesign(design);
        var _sess = getSession ? getSession() : null;
        createBackup("ڈیزائن پینل سے فوری محفوظ کیا", (_sess && _sess.name) || "system");
      }
      if (changed + txChanged > 0) {
        toast(isEN()
          ? "✅ Saved (design" + (txChanged ? " + text" : "") + ") — panel stays open."
          : "✅ محفوظ ہو گیا (ڈیزائن" + (txChanged ? " + متن" : "") + ") — پینل کھلا رہے گا۔");
      } else {
        toast(isEN() ? "No pending design changes to save." : "محفوظ کرنے کے لیے کوئی ڈیزائن تبدیلی موجود نہیں ہے۔");
      }
    });
    /* ---- ڈیزائن ہیستری: واپس / دوبارہ ---- */
    on($("dpUndo"), "click", dpHistUndo);
    on($("dpRedo"), "click", dpHistRedo);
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
      if (kid) selectDesignEl(kid, true);
    });
    dp("setLineH", function () {
      if ($("setLineHVal")) $("setLineHVal").textContent = String((Number(this.value) || 170) / 100);
    });

    /* ---- خاص مواقع کی تصاویر ---- */
    on($("occAdd"), "click", occasionsAdd);
    on($("occPrev"), "click", function () { occGo(-1); });
    on($("occNext"), "click", function () { occGo(1); });
    /* ہاتھ سے اسکرول کرنے پر انڈیکس اپ ڈیٹ + درمیان والا کارڈ بڑا */
    on($("occGrid"), "scroll", function () {
      var cards = this.querySelectorAll(".occ-card");
      if (!cards.length) return;
      var idx = occCurrentIdx(this);
      if (idx !== occView.idx) { occView.idx = idx; updateOccNav(); }
      else occMarkCenter();
    });
    on($("occList"), "click", function (e) {
      var ed = e.target.closest("[data-occedit]");
      if (ed) { occasionsRename(ed.getAttribute("data-occedit")); return; }
      var dt = e.target.closest("[data-occdate]");
      if (dt) { occasionEditField(dt.getAttribute("data-occdate"), "date"); return; }
      var ds = e.target.closest("[data-occdesc]");
      if (ds) { occasionEditField(ds.getAttribute("data-occdesc"), "desc"); return; }
      var dl = e.target.closest("[data-occdel]");
      if (dl) occasionsDelete(dl.getAttribute("data-occdel"));
    });
    on($("occGrid"), "click", function (e) {
      if (editModeOn) return; // ایڈٹ موڈ میں بڑی شکل نہ کھلے
      /* پٹیوں کے ✏️ / خالی پٹی / کنٹرول بٹن پر لائٹ باکس نہ کھلے (وہ capture میں پہلے ہی روک دیے جاتے ہیں) */
      if (e.target.closest("[data-occft],[data-occfd],[data-occfx],[data-cardadd],[data-carddel],[data-cardeye],[data-imgtarget]")) return;
      var card = e.target.closest("[data-occ-open]");
      if (card) openOccasion(card.getAttribute("data-occ-open"));
    });
    on($("occGrid"), "keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var addCard = e.target.closest && e.target.closest("[data-cardadd]");
      if (addCard) {
        e.preventDefault();
        cardAdd(addCard.getAttribute("data-cardadd"));
        return;
      }
      if (e.key !== "Enter") return;
      var card = e.target.closest && e.target.closest("[data-occ-open]");
      if (card && !e.target.closest("[data-occft],[data-occfd],[data-occfx]")) {
        e.preventDefault();
        openOccasion(card.getAttribute("data-occ-open"));
      }
    });
    /* پٹیوں کی تبدیلی: نام / تاریخ / تفصیل — capture تاکہ لائٹ باکس نہ کھلے */
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-occft],[data-occfd],[data-occfx]");
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      if (t.hasAttribute("data-occft")) occasionEditField(t.getAttribute("data-occft"), "title");
      else if (t.hasAttribute("data-occfd")) occasionEditField(t.getAttribute("data-occfd"), "date");
      else occasionEditField(t.getAttribute("data-occfx"), "desc");
    }, true);
    on($("occLbClose"), "click", closeOccasion);
    on($("occLightbox"), "click", function (e) {
      if (e.target === this || e.target === $("lbStage") || e.target === $("lbTopbar")) closeOccasion();
    });

    /* ---- کاریگرز (الیکٹریشنز) ---- */
    on($("elecAdd"), "click", electriciansSave);
    on($("elecCancel"), "click", function () { resetElecForm(); toast("✖ ایڈٹ منسوخ۔"); });
    on($("elecList"), "click", function (e) {
      var ed = e.target.closest("[data-elecedit]");
      if (ed) { electriciansEdit(ed.getAttribute("data-elecedit")); return; }
      var dl = e.target.closest("[data-elecdel]");
      if (dl) { electriciansDelete(dl.getAttribute("data-elecdel")); return; }
    });
    on($("elecGrid"), "click", function (e) {
      var ct = e.target.closest("[data-eleccontact]");
      if (ct) { toggleElectricianContact(ct.getAttribute("data-eleccontact")); }
    });

    /* ---- ہر کارڈ/تصویر پر 🖼️ بٹن → تصویر ایڈیٹر (کروپ، روشنی، زوم) ---- */
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-imgtarget]");
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      startImageEdit(b.getAttribute("data-imgtarget"), b.getAttribute("data-imgid"));
    }, true);

    /* ---- ٹوٹی/خراب تصویر پر ایموجی جایہ (مثال: نمایاں مصنوعات کا تیسرا کارڈ) ----
       error ببل نہیں کرتا اس لیے capture میں سننے والا ہینڈلر */
    document.addEventListener("error", function (e) {
      var t = e.target;
      if (!t || t.tagName !== "IMG" || !t.hasAttribute || !t.hasAttribute("data-fb")) return;
      var s = document.createElement("span");
      s.textContent = t.getAttribute("data-fb") || "⚡";
      if (t.parentNode) t.parentNode.replaceChild(s, t);
    }, true);

    /* ---- ہر کارڈ پر ➕ نیا کارڈ / ✕ مستقل حذف / 👁 چھپائیں-دکھائیں ---- */
    document.addEventListener("click", handleCardCtrlClick, true);

    /* ---- بیک اپ ڈاؤن لوڈ ---- */
    on($("backupDownload"), "click", downloadBackup);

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

    /* چارٹ range (owner + visitor دونوں) — ہر chart-controls گروپ الگ */
    document.querySelectorAll("[data-range]").forEach(function (btn) {
      on(btn, "click", function () {
        var group = btn.closest(".chart-controls");
        if (group) group.querySelectorAll("[data-range]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        var cid = btn.closest("#visitorChartBox") ? "visitorChart" : "trafficChart";
        drawTrafficChart(btn.getAttribute("data-range"), cid);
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
    document.querySelectorAll("#dealFilterBar .chip").forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-cat") === dealCat);
    });
    document.querySelectorAll(".category-card").forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-cat") === activeCat);
    });
  }

  /* ========================= کٹریگری بٹن بر (نمایاں + رعایت — الگ الگ) =========================
     ہر سیکشن کے اپنے کٹریگری بٹن، اپنی محفوظ فہرست، اپنا فلٹر۔
     + بٹن: نئی کٹریگری شامل کریں، − بٹن: آخری کٹریگری ہٹائیں (صرف ڈویلپر کو نظر آئیں) */
  var LS_CATBARS = "ues_catbars_v1";
  var CAT_EN = {
    all: "All", fans: "Fans", lights: "Lights", wiring: "Wiring",
    appliances: "Home Appliances", switches: "Switches & Plugs", cooling: "Cooling"
  };
  var catChooser = null;

  function catBarId(sec) { return sec === "products" ? "filterBar" : "dealFilterBar"; }

  /* موجودہ کٹریگریوں کی آئیڈیاں (سیٹنگز سے نئی/حذف ہو سکتی ہیں) */
  function catAvail() {
    var list = getCategories();
    return list.map(function (c) { return c.id; }).filter(Boolean);
  }

  /* ہر سیکشن کی اپنی محفوظ کٹریگری فہرست:
     - نئی کیٹیگری "کیٹیگریز" سے بنتے ہی نمایاں مصنوعات (Featured Products) کے بار سے جڑ جائے
     - خصوصی رعایت (Deals) کے بار سے اس کا کوئی خودکار تعلق نہ ہو (صرف + سے شامل کریں)
     - حذف کردہ کٹریگری برز سے اٹھ جائے، − سے ہٹائی گئی دوبارہ خودکار واپس نہ آئے */
  function getCatBars(avail) {
    if (!Array.isArray(avail)) avail = catAvail();
    var b = lsGet(LS_CATBARS, null);
    if (!b || typeof b !== "object") b = {};
    var before = JSON.stringify(b);
    if (!Array.isArray(b.seen)) b.seen = [];
    if (!Array.isArray(b.seenProducts)) b.seenProducts = b.seen.slice();
    var arrP = Array.isArray(b.products) ? b.products.slice() : ["all"].concat(avail);
    arrP = arrP.filter(function (c) { return c === "all" || avail.indexOf(c) !== -1; });
    avail.forEach(function (id) {
      if (b.seenProducts.indexOf(id) === -1) {
        b.seenProducts.push(id);
        if (arrP.indexOf(id) === -1) arrP.push(id); /* کیٹیگریز → نمایاں مصنوعات کنکشن */
      }
    });
    if (arrP.indexOf("all") === -1) arrP.unshift("all");
    b.products = arrP.length ? arrP : ["all"];
    var arrD = Array.isArray(b.deals) ? b.deals.slice() : ["all"].concat(avail);
    arrD = arrD.filter(function (c) { return c === "all" || avail.indexOf(c) !== -1; });
    if (arrD.indexOf("all") === -1) arrD.unshift("all");
    b.deals = arrD.length ? arrD : ["all"];
    avail.forEach(function (id) { if (b.seen.indexOf(id) === -1) b.seen.push(id); });
    if (JSON.stringify(b) !== before) { try { lsSet(LS_CATBARS, b); } catch (e) {} }
    return b;
  }

  function saveCatBars(b) { lsSet(LS_CATBARS, b); }

  function catBtnsHTML(sec) {
    return '<button type="button" class="cat-btn cat-add" data-chipadd="' + sec + '" hidden ' +
      'title="کٹریگری بٹن شامل کریں" aria-label="کٹریگری بٹن شامل کریں">＋</button>' +
      '<button type="button" class="cat-btn cat-del" data-chipdel="' + sec + '" hidden ' +
      'title="کٹریگری بٹن ہٹائیں" aria-label="کٹریگری بٹن ہٹائیں">－</button>';
  }

  function renderFilterBars() {
    var list = getCategories();
    var avail = list.map(function (c) { return c.id; }).filter(Boolean);
    var bars = getCatBars(avail);
    ["products", "deals"].forEach(function (sec) {
      var bar = document.getElementById(catBarId(sec));
      if (!bar) return;
      var cur = sec === "products" ? activeCat : dealCat;
      var chips = bars[sec].map(function (cat) {
        /* data-ed کلیدیں وہی رہیں جو پہلے تھیں (chipAll / cat1.. / dealChipAll / dealCat1..) */
        var idx = avail.indexOf(cat) + 1;
        var ed = cat === "all"
          ? (sec === "products" ? "chipAll" : "dealChipAll")
          : (sec === "products" ? "cat" : "dealCat") + idx;
        var label = null;
        if (cat !== "all") {
          for (var j = 0; j < list.length; j++) {
            if (list[j].id === cat) { label = list[j].name; break; }
          }
        }
        if (!label) label = cat === "all" ? "سب" : (CAT_NAMES[cat] || cat);
        /* انگلش موڈ میں ایڈٹ موڈ کے دوران بھی چپ کا نام انگلش میں دکھے:
           contenteditable ہونے کی وجہ سے applyLanguage کا واکر انہیں ترجمہ نہیں کرتا،
           اس لیے +/− یا دوبارہ رینڈر پر اردو رہ جاتے تھے۔ اصل ڈیٹا (اردو) محفوظ رہتا ہے۔ */
        if (isEN()) {
          if (cat === "all") label = "All";
          else if (window.UES_trEn) {
            var trLabel = "";
            try { trLabel = window.UES_trEn(label); } catch (eTr) {}
            label = trLabel || CAT_EN[cat] || label;
          } else {
            label = CAT_EN[cat] || label;
          }
        }
        return '<button class="chip' + (cat === cur ? " active" : "") + '" data-cat="' + esc(cat) +
          '" type="button" data-ed="' + ed + '">' + esc(label) + "</button>";
      }).join("");
      bar.innerHTML = chips + catBtnsHTML(sec);
    });
    if (editModeOn) {
      assignEditUids();
      document.querySelectorAll("#filterBar [data-ed], #dealFilterBar [data-ed]").forEach(function (el) {
        el.setAttribute("contenteditable", "true");
        el.setAttribute("spellcheck", "false");
      });
    } else {
      applyPageEdits();
    }
    syncChips();
    syncCatBarBtns();
    try { if (window.UES_applyLanguage) window.UES_applyLanguage(); } catch (e) {}
  }

  function syncCatBarBtns() {
    var s = getSession();
    var show = !!(s && s.role === "owner");
    document.querySelectorAll(".cat-btn").forEach(function (b) { b.hidden = !show; });
    if (!show) closeCatChooser();
  }

  function closeCatChooser() {
    if (!catChooser) return;
    try { catChooser.remove(); } catch (e) {}
    catChooser = null;
    window.removeEventListener("scroll", closeCatChooser, true);
    window.removeEventListener("resize", closeCatChooser, true);
  }

  function openCatChooser(sec, anchor) {
    closeCatChooser();
    var avail = catAvail();
    var bars = getCatBars(avail);
    var have = bars[sec] || ["all"];
    var missing = avail.filter(function (c) { return have.indexOf(c) === -1; });
    var menu = document.createElement("div");
    menu.className = "cat-chooser";
    menu.innerHTML = '<div class="cc-head">' + (isEN() ? "Add category button" : "کٹریگری بٹن شامل کریں") + "</div>" +
      missing.map(function (c) {
        var label = isEN() ? (CAT_EN[c] || c) : (c === "all" ? "سب" : (CAT_NAMES[c] || c));
        return '<button type="button" data-pick="' + c + '">' + label + "</button>";
      }).join("") +
      /* نئی کیٹیگری بنانے کا آپشن — نمایاں مصنوعات اور رعایت دونوں ٹیب بار میں */
      '<button type="button" class="cc-newcat" data-newcat="1">➕ ' +
      (isEN() ? "Add New Category" : "نئی کیٹیگری شامل کریں") + "</button>";
    document.body.appendChild(menu);
    var r = anchor.getBoundingClientRect();
    var left = Math.max(8, Math.min(window.innerWidth - menu.offsetWidth - 8, r.left));
    var top = r.bottom + 8;
    if (top + menu.offsetHeight > window.innerHeight - 8) top = Math.max(8, r.top - menu.offsetHeight - 8);
    menu.style.left = left + "px";
    menu.style.top = top + "px";
    catChooser = menu;
    window.addEventListener("scroll", closeCatChooser, true);
    window.addEventListener("resize", closeCatChooser, true);
    menu.addEventListener("click", function (ev) {
      ev.stopPropagation();
      /* نئی کیٹیگری بنائیں + اسی بار میں اس کا بٹن بھی شامل کریں */
      if (ev.target.closest && ev.target.closest("[data-newcat]")) {
        createCategoryFromBar(sec);
        return;
      }
      var b = ev.target.closest("[data-pick]");
      if (!b) return;
      var cat = b.getAttribute("data-pick");
      var all = getCatBars(catAvail());
      if (all[sec].indexOf(cat) === -1) all[sec].push(cat);
      saveCatBars(all);
      closeCatChooser();
      renderFilterBars();
      renderProducts();
      renderDeals();
      var name = isEN() ? (CAT_EN[cat] || cat) : (cat === "all" ? "سب" : (CAT_NAMES[cat] || cat));
      toast(isEN() ? ("Category button added: " + name) : ("کٹریگری بٹن شامل ہو گیا: " + name));
    });
  }

  /* ٹیب بار (نمایاں مصنوعات / رعایت) سے نئی کیٹیگری بنائیں اور اسی بار میں
     اس کا بٹن بھی فوراً شامل کر دیں */
  function createCategoryFromBar(sec) {
    var session = getSession();
    if (!session || session.role !== "owner") {
      toast(isEN() ? "Only the developer can add categories." : "کیٹیگری شامل کرنا صرف ویب ڈویلپر کے لیے ہے!");
      return;
    }
    var name = window.prompt(isEN() ? "New category name:" : "نئی کیٹیگری کا نام:", "");
    if (name === null) { closeCatChooser(); return; }
    name = String(name).trim();
    if (!name) { toast(isEN() ? "Category name is required!" : "کیٹیگری کا نام لازمی ہے!"); return; }
    var icon = window.prompt(isEN() ? "Icon emoji (optional):" : "آئیکن ایموجی (اختیاری):", "⚡");
    if (icon !== null && String(icon).trim()) icon = String(icon).trim();
    else icon = "⚡";
    var list = getCategories();
    var nc = { id: "c" + Date.now(), name: name, icon: icon, sampleSeeded: true };
    list.push(nc);
    saveCategories(list);
    addSampleProductForCategory(nc, sec === "deals" ? "deals" : "featured");
    var all = getCatBars(catAvail());
    if (!all[sec]) all[sec] = ["all"];
    if (all[sec].indexOf(nc.id) === -1) all[sec].push(nc.id);
    /* رعایت کے بار سے بنائی گئی کیٹیگری نمایاں مصنوعات کے بار میں خودکار نہ جائے */
    if (sec === "deals") all.products = all.products.filter(function (c) { return c !== nc.id; });
    saveCatBars(all);
    closeCatChooser();
    renderCategories(); /* کیٹیگری کارڈ + ٹیب بار دونوں تازہ */
    renderProducts();
    renderDeals();
    toast(isEN() ? ("Category added: " + name) : ("🗂 نئی کیٹیگری شامل ہو گئی: " + name));
  }

  /* "-" بٹن: اب ایک کلک میں خودکار حذف نہیں — پہلے کیٹیگری منتخب کریں، پھر تصدیق
     اور واضح طور پر بتایا جائے کہ صرف اس پٹی کا بٹن ہٹے گا، کیٹیگری محفوظ رہے گی */
  function openCatRemoveChooser(sec, anchor) {
    var session = getSession();
    if (!session || session.role !== "owner") return;
    closeCatChooser();
    var all = getCatBars(catAvail());
    var arr = Array.isArray(all[sec]) ? all[sec] : [];
    var removable = arr.filter(function (c) { return c && c !== "all"; });
    if (!removable.length) {
      toast(isEN() ? "No category button left to remove." : "ہٹانے کے لیے کوئی کٹریگری بٹن باقی نہیں۔");
      return;
    }
    var cats = getCategories();
    function labelOf(id) {
      var label = "";
      for (var i = 0; i < cats.length; i++) {
        if (cats[i].id === id) { label = cats[i].name; break; }
      }
      if (!label) label = CAT_NAMES[id] || id;
      if (isEN()) {
        var tr = "";
        try { tr = window.UES_trEn ? window.UES_trEn(label) : ""; } catch (e) {}
        return tr || CAT_EN[id] || label;
      }
      return label;
    }
    var menu = document.createElement("div");
    menu.className = "cat-chooser";
    menu.innerHTML = '<div class="cc-head">' +
      (isEN() ? "Remove a category button" : "کیٹیگری بٹن ہٹائیں") + "</div>" +
      removable.map(function (c) {
        return '<button type="button" data-unpick="' + esc(c) + '">🗑 ' + esc(labelOf(c)) + "</button>";
      }).join("") +
      '<div style="color:#9fd4ff;font-size:.72rem;line-height:1.45;text-align:center;margin:8px 2px 0;">' +
      (isEN()
        ? "Only the button is removed from this bar. To delete the category itself, use ✕ on its card or Settings."
        : "صرف اس پٹی کا بٹن ہٹے گا۔ کیٹیگری خود حذف کرنے کے لیے اس کے کارڈ کا ✕ یا سیٹنگز استعمال کریں۔") +
      "</div>";
    document.body.appendChild(menu);
    var r = anchor.getBoundingClientRect();
    var left = Math.max(8, Math.min(window.innerWidth - menu.offsetWidth - 8, r.left));
    var top = r.bottom + 8;
    if (top + menu.offsetHeight > window.innerHeight - 8) top = Math.max(8, r.top - menu.offsetHeight - 8);
    menu.style.left = left + "px";
    menu.style.top = top + "px";
    catChooser = menu;
    window.addEventListener("scroll", closeCatChooser, true);
    window.addEventListener("resize", closeCatChooser, true);
    menu.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var b = ev.target.closest && ev.target.closest("[data-unpick]");
      if (!b) return;
      var id = b.getAttribute("data-unpick");
      var name = labelOf(id);
      var ok = window.confirm(isEN()
        ? 'Remove "' + name + '" button from this bar? The category and its products will remain.'
        : '"' + name + '" کا بٹن اس پٹی سے ہٹائیں؟ کیٹیگری اور اس کے پروڈکٹس محفوظ رہیں گے۔');
      if (!ok) return;
      closeCatChooser();
      var bars = getCatBars(catAvail());
      if (!Array.isArray(bars[sec])) return;
      bars[sec] = bars[sec].filter(function (c) { return c !== id; });
      if (bars[sec].indexOf("all") === -1) bars[sec].unshift("all");
      saveCatBars(bars);
      if (sec === "products" && activeCat === id) activeCat = "all";
      if (sec === "deals" && dealCat === id) dealCat = "all";
      renderFilterBars();
      renderProducts();
      renderDeals();
      toast(isEN() ? ("Category button removed: " + name) : ("کٹریگری بٹن ہٹا دیا گیا: " + name));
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
    var t = el.querySelector(".product-name, .occ-title, .occ-cap, .dlr-title, .cat-name, .policy-title, h3, strong");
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
    /* کوئی بھی فارمیٹ (JPG/PNG/GIF/BMP/WebP) → WebP آؤٹ پٹ، کوالٹی بصری طور پر یکساں */
    var maxOut = 1200;
    var w = canvas.width, h = canvas.height;
    var scale = Math.max(w, h) > maxOut ? (maxOut / Math.max(w, h)) : 1;
    out.width = Math.max(1, Math.round(w * scale));
    out.height = Math.max(1, Math.round(h * scale));
    var ctx = out.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0, out.width, out.height);

    function toWebp(c, q) {
      var d = "";
      try { d = c.toDataURL("image/webp", q); } catch (e) { d = ""; }
      if (!d || d.indexOf("data:image/webp") !== 0) {
        try { d = c.toDataURL("image/jpeg", q); } catch (e2) { d = ""; }
      }
      return d;
    }
    function shrinkCanvas(src, maxSide, q) {
      var c = document.createElement("canvas");
      var sc = Math.max(src.width, src.height) > maxSide ? (maxSide / Math.max(src.width, src.height)) : 1;
      c.width = Math.max(1, Math.round(src.width * sc));
      c.height = Math.max(1, Math.round(src.height * sc));
      var x = c.getContext("2d");
      x.fillStyle = "#ffffff";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(src, 0, 0, c.width, c.height);
      return toWebp(c, q);
    }

    var data;
    try {
      /* پہلے اعلیٰ کوالٹی (ویزولی یکساں) — پھر ضرورت پڑے تو سائز کم */
      data = toWebp(out, 0.92);
      if (data && data.length > 480000) {
        var d2 = toWebp(out, 0.84);
        if (d2 && d2.length < data.length) data = d2;
      }
      if (data && data.length > 480000) {
        var d3 = shrinkCanvas(out, 1000, 0.82);
        if (d3 && d3.length < data.length) data = d3;
      }
      if (data && data.length > 480000) {
        var d4 = shrinkCanvas(out, 800, 0.78);
        if (d4 && d4.length < data.length) data = d4;
      }
      if (!data) throw new Error("no data");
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

  /* ========================= Storage maintenance (page load par خودکار صفائی) ========================= */
  function lsTotalBytes() {
    var total = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        var v = localStorage.getItem(k) || "";
        total += (k.length + v.length) * 2;
      }
    } catch (e) { /* ignore */ }
    return total;
  }

  /* ایک کلید میں بڑی base64 تصاویر خودکار چھوٹی کر کے دوبارہ محفوظ */
  function shrinkKeyImages(key, maxLen, done) {
    var data = lsGet(key, null);
    if (!data) { done(false); return; }
    var slots = [];
    collectImgSlots(data, maxLen, slots);
    if (!slots.length) { done(false); return; }
    var changed = false, i = 0;
    (function nextSlot() {
      if (i >= slots.length) {
        if (changed) lsSet(key, data, true);
        done(changed);
        return;
      }
      var slot = slots[i++];
      var tries = 0;
      (function shrinkOnce() {
        var cur = slot.arr ? slot.arr[slot.idx] : slot.obj[slot.key];
        if (!cur || cur.length <= maxLen || tries >= 4) { nextSlot(); return; }
        tries++;
        shrinkDataUrl(cur, function (next) {
          if (next && next.length < cur.length) {
            if (slot.arr) slot.arr[slot.idx] = next; else slot.obj[slot.key] = next;
            changed = true;
            shrinkOnce();
          } else {
            nextSlot();
          }
        });
      })();
    })();
  }

  function collectImgSlots(v, minLen, out) {
    if (!v || typeof v !== "object") return out;
    var i, k, val;
    if (Array.isArray(v)) {
      for (i = 0; i < v.length; i++) {
        val = v[i];
        if (typeof val === "string" && val.indexOf("data:image") === 0 && val.length > minLen) {
          out.push({ arr: v, idx: i, len: val.length });
        } else if (val && typeof val === "object") collectImgSlots(val, minLen, out);
      }
      return out;
    }
    for (k in v) {
      if (!Object.prototype.hasOwnProperty.call(v, k)) continue;
      val = v[k];
      if (typeof val === "string" && val.indexOf("data:image") === 0 && val.length > minLen) {
        out.push({ obj: v, key: k, len: val.length });
      } else if (val && typeof val === "object") collectImgSlots(val, minLen, out);
    }
    return out;
  }

  function storageMaintenance() {
    var before = 0;
    try {
      /* 0) پرانی تصاویر/ویڈیوز کا مواد محفوظ اسنیپ شٹس/بیک اپ سے خودکار ختم */
      cleanupStaleImageSnapshots();
      /* 1) فیصلہ شدہ / پرانی درخواستیں حذف (decided 3 سیکنڈ بعد، پرانی pending بھی) */
      var reqs = lsGet(LS_REQUESTS, null);
      if (!Array.isArray(reqs)) reqs = [];
      var rdone = getDoneReqMap();
      var keepReq = reqs.filter(function (r) { return reqKeepForStorage(r, rdone); });
      if (keepReq.length !== reqs.length) lsSet(LS_REQUESTS, keepReq, true);

      /* 2) پرانی ٹریفک (90 دن سے زیادہ) خودکار حذف */
      var tr = lsGet(LS_TRAFFIC, {});
      var trKeys = Object.keys(tr);
      if (trKeys.length) {
        var minKey = (function () {
          var d = new Date();
          d.setDate(d.getDate() - 90);
          return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        })();
        var dirty = false;
        trKeys.forEach(function (k) { if (k < minKey) { delete tr[k]; dirty = true; } });
        if (dirty) lsSet(LS_TRAFFIC, tr, true);
      }

      /* 3) بیک اپ 5 سے زیادہ نہ رہیں، اطلاعات/باگ لاگ کیپ */
      getBackups();

      before = lsTotalBytes();
      /* 4) زیادہ جگہ لینے والی بڑی تصاویر خودکار چھوٹی (صرف بھری ہوئی اسٹوریج پر) */
      if (before > 1500 * 1024) {
        var IMG_KEYS = [LS_PRODUCTS, LS_DEALERS, LS_ELECTRICIANS, LS_OCCASIONS,
                        LS_SETTINGS, LS_TEXTS, LS_DESIGN, LS_EDITS, LS_BACKUP, LS_LOGO];
        var ki = 0;
        (function nextKey() {
          if (ki >= IMG_KEYS.length) {
            try { applySettings(); } catch (e1) {}
            try { applyEmergencyNotice(); } catch (e1) {}
            try { loadLogo(); } catch (e1) {}
            try { renderAllProducts(); } catch (e1) {}
            try { renderElectricians(); } catch (e1) {}
            try { renderDealers(); } catch (e1) {}
            try { renderOccasions(); } catch (e1) {}
            return;
          }
          shrinkKeyImages(IMG_KEYS[ki++], 160000, nextKey);
        })();
      }
    } catch (e) { /* صفائی میں مسئلہ ہو تو صفحہ نہ رکے */ }
  }

  /* ---------- اسٹوریج بھری ہو تو فوری خودکار صفائی + رکی ہوئی محفوظ کاری دوبارہ ---------- */
  var cleanupAttempts = 0;
  function scheduleStorageCleanup() {
    if (cleanupRunning) return;
    if (cleanupAttempts >= 6) { cleanupAttempts = 0; return; } /* زیادہ کوششیں روکیں — انفینٹ لوپ سے بچاؤ */
    cleanupRunning = true;
    cleanupAttempts++;
    setTimeout(function () {
      try { purgeJunkSync(); } catch (e1) {}
      /* سب سے بڑی تصاویر پہلے چھوٹی کرو — جب تک 2MB سے کم نہ ہو یا تصاویر ختم نہ ہوں */
      var IMG_KEYS = [LS_PRODUCTS, LS_DEALERS, LS_ELECTRICIANS, LS_OCCASIONS,
                      LS_SETTINGS, LS_TEXTS, LS_DESIGN, LS_EDITS, LS_BACKUP, LS_LOGO, LS_REQUESTS];
      var ki = 0;
      /* بیک اپ/اسنیپ شٹس صاف کرنے کے بعد بھی فوری دوبارہ کوشش — اکثر یہی کافی ہوتا ہے */
      (function retryAfterPurge() {
        if (!pendingWrites.length) return;
        var retry = pendingWrites.slice();
        pendingWrites = [];
        var still = false;
        retry.forEach(function (w) {
          try { localStorage.setItem(w.key, w.json); }
          catch (e) { still = true; pendingWrites.push(w); }
        });
        if (!still) {
          cleanupRunning = false;
          cleanupAttempts = 0;
          try { refreshAfterCleanup(); } catch (eR) {}
          try { toast(isEN() ? "✅ Old data cleaned — your changes are saved!" : "✅ پرانا ڈیٹا صاف ہو گیا — آپ کی تبدیلیاں محفوظ ہو گئیں!"); } catch (eT) {}
        }
      })();
      if (!pendingWrites.length) { cleanupRunning = false; cleanupAttempts = 0; return; }
      (function nextKey() {
        var doneAll = function () {
          /* رکی ہوئی محفوظ کاریاں دوبارہ */
          var retry = pendingWrites.slice();
          pendingWrites = [];
          var stillFailing = false;
          retry.forEach(function (w) {
            try { localStorage.setItem(w.key, w.json); }
            catch (e) { stillFailing = true; pendingWrites.push(w); }
          });
          cleanupRunning = false;
          if (!stillFailing) cleanupAttempts = 0; /* کامیابی — کامیاب */
          try { refreshAfterCleanup(); } catch (e2) {}
          /* جو فارم بھرا ہوا رہ گیا تھا اور اب محفوظ ہو گیا — اسے صاف کریں (دوہری اینٹری سے بچاؤ) */
          retry.forEach(function (w) {
            try {
              var arr = JSON.parse(w.json);
              if (!Array.isArray(arr) || !arr.length) return;
              var last = arr[arr.length - 1];
              var nm = String(last.name || last.title || "");
              if (w.key === LS_ELECTRICIANS && nm && $("elecName") && $("elecName").value.trim() === nm) resetElecForm();
              if (w.key === LS_OCCASIONS && nm && $("occTitle") && $("occTitle").value.trim() === nm) {
                if ($("occTitle")) $("occTitle").value = "";
                if ($("occDate")) $("occDate").value = "";
                if ($("occDesc")) $("occDesc").value = "";
                if ($("occFile")) $("occFile").value = "";
              }
              if (w.key === LS_PRODUCTS && nm && $("spName") && $("spName").value.trim() === nm) {
                ["spName", "spPrice", "spOldPrice", "spDesc", "spURL", "spIcon"].forEach(function (id) {
                  if ($(id)) $(id).value = "";
                });
                if ($("spImageFile")) $("spImageFile").value = "";
              }
            } catch (eForm) {}
          });
          if (retry.length && !stillFailing) {
            try { toast(isEN() ? "✅ Old data cleaned — your changes are saved!" : "✅ پرانا ڈیٹا صاف ہو گیا — آپ کی تبدیلیاں محفوظ ہو گئیں!"); } catch (e3) {}
          } else if (stillFailing) {
            try { console.warn("[UES storage] save still pending after cleanup"); } catch (e4) {}
          }
          /* ابھی بھی جگہ کم ہو تو ایک بار مزید صفائی */
          if (stillFailing && pendingWrites.length) setTimeout(scheduleStorageCleanup, 1500);
        };
        if (ki >= IMG_KEYS.length) { doneAll(); return; }
        var key = IMG_KEYS[ki++];
        if (lsTotalBytes() <= 2 * 1024 * 1024) { doneAll(); return; } /* 2MB سے کم ہو گئی — کافی */
        shrinkKeyImages(key, 80000, function () { nextKey(); });
      })();
    }, 100);
  }

  function refreshAfterCleanup() {
    try { applySettings(); } catch (e) {}
    try { applyEmergencyNotice(); } catch (e) {}
    try { loadLogo(); } catch (e) {}
    try { renderAllProducts(); } catch (e) {}
    try { renderElectricians(); } catch (e) {}
    try { renderDealers(); } catch (e) {}
    try { renderOccasions(); } catch (e) {}
    try { renderElectriciansList(); } catch (e) {}
    try { renderDealersList(); } catch (e) {}
    try { renderOccasionsList(); } catch (e) {}
    try { renderCatsList(); } catch (e) {}
  }

  /* ========================= Init ========================= */
  function init() {
    /* پرانی تصویروں کا بچا ہوا مواد (بیک اپ/اسنیپ شٹس) صفحہ کھلتے ہی ختم */
    try { cleanupStaleImageSnapshots(); } catch (eClean) {}
    getProducts(); // ensure defaults saved
    getSettings(); // ensure settings defaults saved
    try { ensureIndependentSectionFlags(); } catch (eFlags) {} /* دونوں سیکشنز کے نشان الگ الگ */
    try { ensureCategorySamples(); } catch (eSamples) {} /* خالی نئی کیٹیگریز کے لیے نمونہ کارڈ */
    applySettings();
    applyEmergencyNotice();
    loadLogo();
    trackVisit();
    /* اسٹوریج صفائی: پرانی درخواستیں/ٹریفک ہٹائیں + بڑی تصاویر خودکار چھوٹی (صفحہ کھلنے کے بعد) */
    setTimeout(function () { try { storageMaintenance(); } catch (e) {} }, 2500);
    updateCartBadge();
    renderCart();
    renderCategories(); // ڈائنامک کیٹیگری کارڈز
    renderAllProducts();
    updateAuthUI();
    wireEvents();
    wireEmergencyControls();
    /* کلاؤڈ sync ناکام/بہت بڑا ہو تو خاموشی نہ ہو — صارف کو واضح پیغام */
    var lastSyncErrToast = 0;
    window.addEventListener("ues:sync-error", function (e) {
      var now = Date.now();
      if (now - lastSyncErrToast < 3500) return;
      lastSyncErrToast = now;
      var d = (e && e.detail) || {};
      if (d.reason === "too_large") {
        toast(isEN()
          ? "⚠️ Data is too large to save live — remove some large images or use image/video links."
          : "⚠️ ڈیٹا لائیو محفوظ کرنے کے لیے بہت بڑا ہے — کچھ بڑی تصاویر ہٹائیں یا تصویر/ویڈیو لنک استعمال کریں۔", 5200);
      } else {
        toast(isEN()
          ? "⚠️ Could not save to the cloud — check internet and try again."
          : "⚠️ کلاؤڈ پر محفوظ نہیں ہو سکا — انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔", 5200);
      }
    });
    /* لاگ ان شدہ مینیجر/سی ای او کو فیصلے کی اطلاعات اگلی بار صفحہ کھلنے پر بھی ملیں */
    setTimeout(function () {
      try { showDecisionNotifications(getSession()); } catch (e) {}
    }, 1800);
    /* بنیادی کاپی/ڈاؤن لوڈ روک تھام (صرف تصاویر/ویڈیو) — ہنگامی میڈیا پر ڈاؤن لوڈ کی اجازت */
    document.addEventListener("contextmenu", function (e) {
      if (e.target && e.target.closest("#emergencyOverlay img, #emergencyOverlay video")) return;
      if (e.target && e.target.closest("img, video")) e.preventDefault();
    });
    document.addEventListener("dragstart", function (e) {
      if (e.target && e.target.closest("#emergencyOverlay img, #emergencyOverlay video")) return;
      if (e.target && e.target.closest("img, video")) e.preventDefault();
    });
    /* زبان بدلنے پر گھڑی/تاریخ/اوقات/شمار فوراً تازہ ہوں + نئی زبان میں کارڈ دوبارہ */
    window.addEventListener("ues:langchange", function (e) {
      if (!e || !e.detail || !e.detail.lang) return; /* غیر مکمل واقعہ — مسترد */
      /* تبدیلی کے دوران اگر غیر درست زبان آ جائے تو فوراً واپس درست زبان پر + کاشن */
      var lockedL = window._uesEditLang;
      if (lockedL && e.detail && e.detail.lang !== lockedL) {
        toast(lockedL === "ur"
          ? "⚠️ اردو زبان منتخب کریں — تبدیلی کے دوران زبان تبدیل نہیں ہو سکتی۔"
          : "⚠️ انگلش منتخب کریں — تبدیلی کے دوران زبان تبدیل نہیں ہو سکتی۔");
        window._uesReverting = true;
        var _tb = document.getElementById("uesLangToggleBtn");
        if (_tb) _tb.click(); /* واپس درست زبان پر */
        return;
      }
      setAppLang(e.detail.lang);
      /* نئی پروڈکٹ فارم کا قیمت لیبل بھی نئی زبان میں (قیمت / Price) */
      try { setSpDealMode(spDealMode); } catch (eSp) {}
      /* لاگ ان بٹن کا متن بھی نئی زبان میں (پینل: ڈویلپر / Panel: Developer) */
      try {
        var _lb2 = $("loginBtn");
        if (_lb2) {
          var _se2 = getSession();
          _lb2.textContent = _se2
            ? (isEN()
                ? ("Panel: " + (_se2.role === "owner" ? "Developer" : _se2.role === "ceo" ? "CEO" : "Manager"))
                : ("پینل: " + (_se2.role === "owner" ? "ڈویلپر" : _se2.role === "ceo" ? "چیف" : "مینیجر")))
            : (isEN() ? "Login" : "لاگ ان");
        }
      } catch (eLb) {}
      updateHoursText();
      updateOccNav();
      try { refreshReactionLabels(); } catch (eRl) {}
      renderFestivalList();
      renderAllProducts(); /* پٹیاں/تاریخ/ریعائت نئی زبان میں درست لکھی جائیں */
      renderElectricians();
      applyPolicyIcons();
      try { renderMyRequests(); } catch (err) {}
      try { renderPending(); } catch (err) {}
      try { renderOwnerStats(); } catch (err) {}
      try { renderBackups(); } catch (err) {}
      try { renderBugs(); } catch (err) {}
      applyDataLang(document);
      try { renderFestivalList(); } catch (err) {}
      if ($("ownerModal") && !$("ownerModal").hidden) {
        try { drawTrafficChart(); } catch (err) {}
      }
      if ($("staffModal") && !$("staffModal").hidden) {
        try { drawTrafficChart(null, "visitorChart"); } catch (err) {}
      }
      var session = getSession();
      if (session && $("staffModal") && !$("staffModal").hidden) {
        try { openStaffPanel(session); } catch (err) {}
      }
      if (window.UES_applyLanguage) window.UES_applyLanguage();
    });
    /* ڈیفالٹ زبان انگلش ہے — صفحہ کھلتے ہی data-en/data-ur والے عناصر (ڈیش بورڈ/پینل سرخیاں) بھی اپنی زبان میں چلیں */
    try { applyDataLang(document); } catch (e) {}
    /* رینڈر شدہ کارڈز/ٹیکسٹ بھی پہلے پینٹ سے پہلے انگلش میں — ابتدا میں اردو کا کوئی جھماکہ نہ ہو */
    if (isEN() && window.UES_applyLanguage) { try { window.UES_applyLanguage(); } catch (eLangInit) {} }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
