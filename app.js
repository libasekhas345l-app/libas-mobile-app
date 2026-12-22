(function () {
  const CFG_KEY = "libas_mobile_config_v1";
  const SHOP_PRESETS = {
    "LIBAS_E_KHAS": "لباسِ خاص ٹیلرز",
    "WORLD_CLASS_TAILORS": "ورلڈ کلاس ٹیلرز"
  };

  const DEFAULT_CLOUD_SB_URL = "https://ugucgjvuslkxorhtabfx.supabase.co";
  const DEFAULT_CLOUD_SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVndWNnanZ1c2xreG9yaHRhYmZ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0MDUzNzYsImV4cCI6MjExMjk4MTM3Nn0.iCOpHkWBfVrBRfY1ZLrBPKE2QBM5p2z4JRpxuBsPJSc";

  function loadCfg() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if ((parsed.shopCode || "LIBAS_E_KHAS") === "LIBAS_E_KHAS") {
          if (!parsed.sbUrl) parsed.sbUrl = DEFAULT_CLOUD_SB_URL;
          if (!parsed.sbKey) parsed.sbKey = DEFAULT_CLOUD_SB_KEY;
          if (!parsed.accessToken) parsed.accessToken = "LIBAS2026";
        }
        if (!parsed.waApp) parsed.waApp = "w4b";
        return parsed;
      }
    } catch (_) {}
    return {
      shopCode: "LIBAS_E_KHAS",
      shopName: "لباسِ خاص ٹیلرز",
      pin: "1234",
      accessToken: "LIBAS2026",
      waApp: "w4b",
      sbUrl: DEFAULT_CLOUD_SB_URL,
      sbKey: DEFAULT_CLOUD_SB_KEY
    };
  }

  function normalizeMeasurementsOrder(measObj, catName) {
    const src = (measObj && typeof measObj === "object") ? measObj : {};
    const rawCat = String(catName || "سوٹ").trim() || "سوٹ";
    const baseCat = (rawCat.includes("بچگانہ") || rawCat === "شلوار قمیض") ? "سوٹ" : rawCat;
    const defs = window.TAILOR_CATEGORIES || {};
    const fields = ((defs[rawCat] || defs[baseCat] || defs["سوٹ"]) || {}).fields || [];
    const out = {};
    fields.forEach((f) => {
      if (Object.prototype.hasOwnProperty.call(src, f) && String(src[f] ?? "").trim() !== "") {
        out[f] = src[f];
      }
    });
    Object.keys(src).forEach((k) => {
      const ks = String(k || "").trim();
      if (ks && !Object.prototype.hasOwnProperty.call(out, ks) && String(src[k] ?? "").trim() !== "") {
        out[ks] = src[k];
      }
    });
    return out;
  }

  function buildWhatsAppLaunchUrl(waNum, msgText) {
    const num = String(waNum || "").replace(/\D+/g, "");
    const encoded = encodeURIComponent(String(msgText || ""));
    const httpsUrl = `https://wa.me/${num}?text=${encoded}`;
    const mode = (cfg && cfg.waApp) || "w4b";
    const isAndroid = /Android/i.test(navigator.userAgent || "");
    if (isAndroid && (mode === "w4b" || mode === "whatsapp")) {
      const pkg = mode === "whatsapp" ? "com.whatsapp" : "com.whatsapp.w4b";
      return {
        url: `intent://send?phone=${num}&text=${encoded}#Intent;scheme=whatsapp;package=${pkg};S.browser_fallback_url=${encodeURIComponent(httpsUrl)};end`,
        isIntent: true,
        fallback: httpsUrl
      };
    }
    return { url: httpsUrl, isIntent: false, fallback: httpsUrl };
  }

  function openWhatsAppUrl(waNum, msgText) {
    const num = String(waNum || "").replace(/\D+/g, "");
    if (!num) {
      showToast("کسٹمر کا موبائل نمبر درج نہیں ہے!", true);
      return null;
    }
    const launch = buildWhatsAppLaunchUrl(num, msgText);
    if (launch.isIntent) {
      const a = document.createElement("a");
      a.href = launch.url;
      a.rel = "noopener";
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { try { a.remove(); } catch (_) {} }, 150);
    } else {
      window.open(launch.url, "_blank");
    }
    return launch;
  }

  function saveCfg(cfg) {
    localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  }

  let cfg = loadCfg();
  let currentCat = "سوٹ";
  let currentView = "Home";
  let isUnlocked = false;
  let isUpdateMode = false;
  let totalManuallyEdited = false;
  let deferredInstallPrompt = null;
  let cachedMergedRecords = [];
  let activeDetailRec = null;
  let activePreviewRec = null;
  let activeStatusRec = null;
  let statusFilterMode = "all";
  let previewHideBilling = false;
  let editingClientUid = null;
  let parchiZoomLevel = 1.0;
  let activeBatchId = null;
  let currentFamilyBatch = [];
  let cachedUdhaarActions = [];
  let counterSettledSession = {};

  function resetBatchSession() {
    activeBatchId = `${cfg.shopCode}_B_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    currentFamilyBatch = [];
  }

  const DEFAULT_BILLING_CFG = {
    rates: {
      "سوٹ": 1700,
      "بچگانہ سوٹ": 1300,
      "شرٹ": 1300,
      "واسکٹ": 4500,
      "کوٹ": 9000,
      "پینٹ": 3500
    },
    extra_rates_customer: {
      "گم سلائی": 1000,
      "سنگل چمک دھاگہ": 50,
      "ڈبل چمک دھاگہ": 100,
      "ڈبل عام دھاگہ": 100,
      "زنجیر سلائی": 300,
      "کینکر فاصلہ": 100,
      "ٹانکہ پہ ٹانکہ": 100,
      "چمک دھاگہ 3×3": 300,
      "چمک دھاگہ 4×4": 400,
      "زنجیر سلائی 3×3": 350,
      "زنجیر سلائی 6×6": 500
    },
    kids_length_threshold: 34.0
  };

  function getBillingCfg() {
    const c = cfg.billingConfig || {};
    return {
      rates: { ...DEFAULT_BILLING_CFG.rates, ...(c.rates || {}) },
      extra_rates_customer: { ...DEFAULT_BILLING_CFG.extra_rates_customer, ...(c.extra_rates_customer || {}) },
      kids_length_threshold: Number(c.kids_length_threshold || DEFAULT_BILLING_CFG.kids_length_threshold),
      season_mode_enabled: Boolean(c.season_mode_enabled),
      season_return_date: String(c.season_return_date || "")
    };
  }

  const NUMERIC_DESIGN_OPTS = new Set([
    "کالر", "گلا", "پٹی", "کف", "F پاکٹ", "پاکٹ", "فرنٹ پاکٹ", "شلوار", "SH پاکٹ", "شلوار پاکٹ"
  ]);

  const $ = (id) => document.getElementById(id);

  function showToast(msg, isErr = false) {
    const el = $("toastBox");
    el.textContent = msg;
    el.className = "toast" + (isErr ? " err" : "");
    setTimeout(() => el.classList.add("hidden"), 2600);
  }

  // Matches desktop fraction formatting (ساڑھے / سوا / پونے + .5 / .25 / .75 -> ½ / ¼ / ¾)
  function formatFraction(raw) {
    let s = String(raw || "").trim();
    if (!s) return "";
    // Urdu spoken voice forms on mobile keyboard
    const wMatch = s.match(/(ساڑھے|ساڑے|سوا|پونے|پونا)\s*(\d+)/);
    if (wMatch) {
      const word = wMatch[1];
      const num = parseInt(wMatch[2], 10);
      if (word.startsWith("ساڑ") || word.startsWith("ساڑھ")) return `${num} ½`;
      if (word === "سوا") return `${num} ¼`;
      if (word.startsWith("پون")) return num > 1 ? `${num - 1} ¾` : "¾";
    }
    s = s.replace(/(^|\s)0?\.50?(?!\d)/g, "$1½")
         .replace(/(^|\s)0?\.25(?!\d)/g, "$1¼")
         .replace(/(^|\s)0?\.75(?!\d)/g, "$1¾")
         .replace(/(\d+)\s*\.50?(?!\d)/g, "$1 ½")
         .replace(/(\d+)\s*\.25(?!\d)/g, "$1 ¼")
         .replace(/(\d+)\s*\.75(?!\d)/g, "$1 ¾")
         .replace(/1\/2/g, "½").replace(/1\/4/g, "¼").replace(/3\/4/g, "¾");
    return s.replace(/\s+/g, " ").trim();
  }

  function applyLiveFraction(inp, onChange) {
    const raw = inp.value;
    const formatted = formatFraction(raw);
    if (formatted !== raw.trim()) {
      inp.value = formatted;
    }
    if (onChange) onChange();
  }

  function todayStr() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yy = String(d.getFullYear()).slice(-2);
    const hh = d.getHours();
    const ampm = hh >= 12 ? "PM" : "AM";
    const h12 = hh % 12 || 12;
    const min = String(d.getMinutes()).padStart(2, "0");
    return `${dd}-${mm}-${yy} • ${String(h12).padStart(2, "0")}:${min} ${ampm}`;
  }

  function getDefaultReturnDateIso() {
    const bc = getBillingCfg();
    if (bc.season_mode_enabled && bc.season_return_date) {
      const m = bc.season_return_date.replace(/-/g, "/").match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
      if (m) {
        const dd = m[1].padStart(2, "0");
        const mm = m[2].padStart(2, "0");
        const yyyy = m[3].length === 2 ? `20${m[3]}` : m[3];
        const iso = `${yyyy}-${mm}-${dd}`;
        const todayIso = new Date().toISOString().slice(0, 10);
        if (iso >= todayIso) return iso;
      }
    }
    const d = new Date();
    d.setDate(d.getDate() + 7);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function isoToDdmmyy(iso) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return "";
    return `${m[3]}/${m[2]}/${m[1].slice(-2)}`;
  }

  function ddmmyyToIso(str) {
    const m = String(str || "").replace(/-/g, "/").match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (!m) return getDefaultReturnDateIso();
    const dd = m[1].padStart(2, "0");
    const mm = m[2].padStart(2, "0");
    const yyyy = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${yyyy}-${mm}-${dd}`;
  }

  function computeBillingParts() {
    const bc = getBillingCfg();
    const effCat = isAutoKidsLength() ? "بچگانہ سوٹ" : currentCat;
    const baseRate = Number(bc.rates[effCat] ?? bc.rates["سوٹ"] ?? 1700);
    let extraUnit = 0;
    const silaiSel = document.querySelector('#designFieldsGrid select[data-opt="سلائی"]');
    if (silaiSel && silaiSel.value) {
      const sv = silaiSel.value.trim();
      if (bc.extra_rates_customer[sv] !== undefined) {
        extraUnit = Number(bc.extra_rates_customer[sv] || 0);
      } else {
        for (const [k, v] of Object.entries(bc.extra_rates_customer)) {
          if (k && (sv.includes(k) || k.includes(sv))) {
            extraUnit = Number(v || 0);
            break;
          }
        }
      }
    }
    const qty = Math.max(1, parseInt(($("fQty") && $("fQty").value) || "1", 10) || 1);
    const basePrice = Math.round(baseRate * qty);
    const extraCharges = Math.round(extraUnit * qty);
    const prevDues = Math.max(0, Math.round(parseFloat(($("fPrevDues") && $("fPrevDues").value) || "0") || 0));
    return { baseRate, basePrice, extraCharges, prevDues, autoTotal: basePrice + extraCharges };
  }

  function recalcBilling(forceTotal = false) {
    if (!$("fTotal") || !$("fAdvance") || !$("fBalance")) return;
    const parts = computeBillingParts();
    if (!totalManuallyEdited || forceTotal) {
      $("fTotal").value = String(Math.round(parts.autoTotal));
    }
    const tot = Math.max(0, parseFloat($("fTotal").value || "0") || 0);
    const disc = Math.max(0, parseFloat(($("fDiscount") && $("fDiscount").value) || "0") || 0);
    const adv = Math.max(0, parseFloat($("fAdvance").value || "0") || 0);
    $("fBalance").value = String(Math.max(0, Math.round(tot - disc - adv)));
  }

  function parseMeasLength(valStr) {
    const t = formatFraction(valStr);
    if (!t) return 0;
    let offset = 0;
    if (t.includes("½")) offset = 0.5;
    else if (t.includes("¼")) offset = 0.25;
    else if (t.includes("¾")) offset = 0.75;
    const m = t.match(/\d+(\.\d+)?/);
    if (!m) return offset;
    const base = parseFloat(m[0]);
    return m[0].includes(".") ? base : base + offset;
  }

  function isAutoKidsLength() {
    if (currentCat !== "سوٹ") return false;
    const lenInp = document.querySelector('#measFieldsGrid input[data-field="لمبائی"]');
    if (!lenInp) return false;
    const val = parseMeasLength(lenInp.value);
    const thresh = getBillingCfg().kids_length_threshold || 34.0;
    return val > 0 && val < thresh;
  }

  function updateKidsBadge() {
    const badge = $("kidsAutoBadge");
    if (badge) badge.classList.toggle("hidden", !isAutoKidsLength());
    recalcBilling();
  }

  function applyHeader() {
    $("topShopName").textContent = cfg.shopName || SHOP_PRESETS[cfg.shopCode] || "ٹیلر ایپ";
    $("topShopSub").textContent = `${cfg.shopCode} • ${navigator.onLine ? "آن لائن" : "آف لائن"}`;
    if ($("lockShopName")) $("lockShopName").textContent = cfg.shopName || "لباسِ خاص ٹیلرز";
    $("lockShopCode").value = cfg.shopCode || "LIBAS_E_KHAS";
  }

  function parseDesignOptionValue(rawVal, choices = []) {
    let s = String(rawVal || "").trim();
    let note = "";
    const noteMatch = s.match(/\s*\[(.*?)\]\s*$/);
    if (noteMatch) {
      note = noteMatch[1].trim();
      s = s.slice(0, noteMatch.index).trim();
    }
    if (!s || choices.includes(s)) {
      return { base: s, right: "", left: "", note };
    }
    let right = "";
    let left = "";
    const pre = s.match(/^([\d.\s\u00bd\u00bc\u00be/x*]+)/i);
    if (pre && /[\d\u00bd\u00bc\u00be]/.test(pre[1])) {
      const rem = s.slice(pre[0].length).trim();
      if (rem && (choices.includes(rem) || rem.length >= 2)) {
        right = pre[1].trim();
        s = rem;
      }
    }
    if (!choices.includes(s)) {
      const suf = s.match(/([\d.\s\u00bd\u00bc\u00be/x*]+)$/i);
      if (suf && /[\d\u00bd\u00bc\u00be]/.test(suf[1])) {
        const rem = s.slice(0, suf.index).trim();
        if (rem && (choices.includes(rem) || rem.length >= 2)) {
          left = suf[1].trim();
          s = rem;
        }
      }
    }
    return { base: s, right, left, note };
  }

  function switchView(name, opts = {}) {
    const { fromPop = false } = opts;
    if (isUnlocked && !fromPop && window.history && window.history.pushState && name !== currentView) {
      window.history.pushState({ unlocked: true, view: name, detail: false }, "");
    }
    currentView = name;
    if (name !== "Search") {
      $("recordDetailCard").classList.add("hidden");
    }
    if (name !== "Status" && $("statusInspectorCard")) {
      $("statusInspectorCard").classList.add("hidden");
    }
    ["Home", "Measure", "Search", "Status", "Udhaar", "Settings", "Preview"].forEach((v) => {
      if ($("view" + v)) $("view" + v).classList.toggle("hidden", v !== name);
    });
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === name);
    });
    if (name === "Home") refreshDashboard();
    if (name === "Search") renderSearchResults();
    if (name === "Status") renderStatusCounter();
    if (name === "Udhaar") renderUdhaarView();
    if (name === "Settings") populateSettingsInputs();
  }

  function renderCategoryPills() {
    const wrap = $("catSelector");
    wrap.innerHTML = "";
    Object.keys(window.TAILOR_CATEGORIES).forEach((cat) => {
      const def = window.TAILOR_CATEGORIES[cat];
      const div = document.createElement("div");
      div.className = "cat-chip" + (cat === currentCat ? " active" : "");
      if (def.img) {
        const im = document.createElement("img");
        im.className = "cat-img";
        im.src = def.img;
        im.alt = cat;
        div.appendChild(im);
      }
      const sp = document.createElement("span");
      sp.textContent = cat;
      div.appendChild(sp);
      div.onclick = () => {
        currentCat = cat;
        renderCategoryPills();
        renderCategoryFieldsAndDesigns();
      };
      wrap.appendChild(div);
    });
  }

  function renderCategoryFieldsAndDesigns(savedMeas = {}, savedDesigns = {}) {
    const def = window.TAILOR_CATEGORIES[currentCat] || window.TAILOR_CATEGORIES["سوٹ"];
    const mGrid = $("measFieldsGrid");
    mGrid.innerHTML = "";

    def.fields.forEach((f, idx) => {
      const box = document.createElement("div");
      box.className = "meas-box";
      const lbl = document.createElement("label");
      lbl.textContent = f;
      const inp = document.createElement("input");
      inp.dataset.field = f;
      inp.value = savedMeas[f] || "";
      inp.placeholder = "-";
      inp.setAttribute("inputmode", "decimal");
      inp.setAttribute("enterkeyhint", idx < def.fields.length - 1 ? "next" : "done");
      const kidsCb = f === "لمبائی" ? updateKidsBadge : null;
      inp.addEventListener("input", () => applyLiveFraction(inp, kidsCb));
      inp.addEventListener("blur", () => {
        inp.value = formatFraction(inp.value);
        if (kidsCb) kidsCb();
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          inp.value = formatFraction(inp.value);
          if (kidsCb) kidsCb();
          const allMeas = Array.from(document.querySelectorAll("#measFieldsGrid input"));
          const pos = allMeas.indexOf(inp);
          if (pos >= 0 && pos < allMeas.length - 1) {
            allMeas[pos + 1].focus();
          } else {
            inp.blur();
          }
        }
      });
      box.appendChild(lbl);
      box.appendChild(inp);
      mGrid.appendChild(box);
    });

    const dGrid = $("designFieldsGrid");
    dGrid.innerHTML = "";
    const extraCatOpts = (cfg.billingConfig && cfg.billingConfig.categories_options && cfg.billingConfig.categories_options[currentCat]) || {};
    Object.entries(def.options).forEach(([optKey, baseChoices]) => {
      const mergedChoices = Array.from(new Set([...(baseChoices || []), ...((extraCatOpts[optKey]) || [])]));
      const choices = mergedChoices;
      const item = document.createElement("div");
      item.className = "design-item";
      const lbl = document.createElement("label");
      lbl.textContent = optKey;
      const sel = document.createElement("select");
      sel.dataset.opt = optKey;
      const defOpt = document.createElement("option");
      defOpt.value = "";
      defOpt.textContent = "منتخب کریں";
      sel.appendChild(defOpt);
      choices.forEach((ch) => {
        const o = document.createElement("option");
        o.value = ch;
        o.textContent = ch;
        sel.appendChild(o);
      });

      const parsed = parseDesignOptionValue(savedDesigns[optKey], choices);
      if (parsed.base) sel.value = parsed.base;
      if (parsed.note) item.dataset.note = parsed.note;

      if (optKey === "سلائی") {
        sel.addEventListener("change", () => recalcBilling());
      }

      item.appendChild(lbl);
      item.appendChild(sel);

      if (NUMERIC_DESIGN_OPTS.has(optKey)) {
        const subRow = document.createElement("div");
        subRow.className = "des-sub-row" + (sel.value ? "" : " hidden");

        const inpRight = document.createElement("input");
        inpRight.className = "des-sub-inp des-right";
        inpRight.placeholder = "دائیں";
        inpRight.value = parsed.right;
        inpRight.setAttribute("inputmode", "decimal");
        inpRight.setAttribute("enterkeyhint", "next");

        const inpLeft = document.createElement("input");
        inpLeft.className = "des-sub-inp des-left";
        inpLeft.placeholder = "بائیں";
        inpLeft.value = parsed.left;
        inpLeft.setAttribute("inputmode", "decimal");
        inpLeft.setAttribute("enterkeyhint", "done");

        [inpRight, inpLeft].forEach((subInp, sIdx) => {
          subInp.addEventListener("input", () => applyLiveFraction(subInp));
          subInp.addEventListener("blur", () => { subInp.value = formatFraction(subInp.value); });
          subInp.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter") {
              ev.preventDefault();
              subInp.value = formatFraction(subInp.value);
              if (sIdx === 0) inpLeft.focus();
              else subInp.blur();
            }
          });
        });

        sel.addEventListener("change", () => {
          subRow.classList.toggle("hidden", !sel.value);
          if (!sel.value) {
            inpRight.value = "";
            inpLeft.value = "";
          }
        });

        subRow.appendChild(inpRight);
        subRow.appendChild(inpLeft);
        item.appendChild(subRow);
      }

      dGrid.appendChild(item);
    });
    updateKidsBadge();
  }

  function recordUniqueKey(r) {
    const s = String(r.serial_no || "").trim().toUpperCase();
    return s || String(r.client_uid || r.cust_name || "NEW").trim();
  }

  function parseVisitDateMs(dtStr) {
    const base = String(dtStr || "").split("•")[0].trim().replace(/\//g, "-");
    const m = base.match(/^(\d{1,2})-(\d{1,2})-(\d{2,4})$/);
    if (!m) return 0;
    const dd = parseInt(m[1], 10);
    const mm = parseInt(m[2], 10) - 1;
    const yy = m[3].length === 2 ? 2000 + parseInt(m[3], 10) : parseInt(m[3], 10);
    const ms = new Date(yy, mm, dd).getTime();
    return Number.isFinite(ms) ? ms : 0;
  }

  function recordSortMs(r) {
    const u = Number((r && r.updated_ms) || 0);
    if (u >= 100000000000) return u;
    return parseVisitDateMs(r && r.visit_date) + u;
  }

  async function loadMergedData() {
    const mobileRecs = await window.MobileStore.getRecordsByShop(cfg.shopCode);
    const snapCusts = await window.MobileStore.getCustomersByShop(cfg.shopCode);

    const byKey = new Map();
    const syncedClientUids = new Set();
    const pendingUdhaar = [];
    for (const s of snapCusts) {
      if (s.client_uid) syncedClientUids.add(s.client_uid);
      const k = `${recordUniqueKey(s)}::${s.category_name || "سوٹ"}`;
      byKey.set(k, { ...s, source: "desktop", sync_status: "synced" });
    }
    const udhaarSyncedMs = Number((cfg.billingConfig && cfg.billingConfig.udhaar_synced_ms) || 0);
    for (const m of mobileRecs) {
      if (m.category_name === "__UDHAAR__") {
        if (m.sync_status !== "synced" || Number(m.updated_ms || 0) > udhaarSyncedMs) {
          pendingUdhaar.push(m);
        }
        continue;
      }
      if (m.sync_status === "synced" && m.client_uid && syncedClientUids.has(m.client_uid)) {
        continue;
      }
      const k = `${recordUniqueKey(m)}::${m.category_name || "سوٹ"}`;
      const prev = byKey.get(k);
      if (!prev) {
        byKey.set(k, { ...m, source: "mobile" });
      } else if (m.sync_status !== "synced") {
        byKey.set(k, { ...m, source: "mobile" });
      } else {
        const syncedMs = Number(prev.synced_mobile_ms || 0);
        if (syncedMs === 0 && !prev.tracking_status && recordSortMs(m) > recordSortMs(prev)) {
          byKey.set(k, { ...m, source: "mobile" });
        } else if (syncedMs > 0 && Number(m.updated_ms || 0) > syncedMs) {
          byKey.set(k, { ...m, source: "mobile" });
        }
      }
    }
    cachedUdhaarActions = pendingUdhaar;
    cachedMergedRecords = Array.from(byKey.values()).sort((a, b) => recordSortMs(b) - recordSortMs(a));
    cachedMergedRecords.forEach((r) => {
      if (r && r.measurements) {
        r.measurements = normalizeMeasurementsOrder(r.measurements, r.category_name);
      }
    });
    return { mobileRecs, snapCusts, merged: cachedMergedRecords };
  }

  async function refreshDashboard() {
    const { mobileRecs, merged } = await loadMergedData();
    const pendingCnt = mobileRecs.filter((r) => r.sync_status !== "synced").length;

    const pill = $("syncStatusPill");
    if (pendingCnt > 0) {
      pill.className = "sync-pill pending";
      pill.textContent = `🔄 سنک باقی: ${pendingCnt}`;
    } else if (cfg.sbUrl && navigator.onLine) {
      pill.className = "sync-pill online";
      pill.textContent = "✅ سنک شدہ";
    } else {
      pill.className = "sync-pill offline";
      pill.textContent = navigator.onLine ? "📱 محفوظ" : "✈️ آف لائن";
    }

    // Datalist suggestions
    const dl = $("custSuggestions");
    dl.innerHTML = "";
    const seenNames = new Set();
    merged.slice(0, 150).forEach((r) => {
      if (r.cust_name && !seenNames.has(r.cust_name)) {
        seenNames.add(r.cust_name);
        const opt = document.createElement("option");
        opt.value = r.cust_name;
        dl.appendChild(opt);
      }
    });

    if (currentView === "Udhaar") renderUdhaarView();
    if (currentView === "Search" && ($("searchQuery") && $("searchQuery").value.trim())) renderSearchResults();
    if (currentView === "Status" && ($("statusSearch") && $("statusSearch").value.trim())) renderStatusCounter();
  }

  function buildRecCard(r) {
    const div = document.createElement("div");
    div.className = "rec-item";
    const pendingTag = r.sync_status !== "synced"
      ? `<span class="badge-sync pending">⏳ سنک باقی</span>`
      : "";
    const dispSer = formatSerialDisplay(r.serial_no) || "نیا";
    div.innerHTML = `
      <div class="rec-top">
        <span class="rec-name">${escHtml(r.cust_name || "نامعلوم")}</span>
        <span class="rec-serial">${escHtml(dispSer)}</span>
      </div>
      <div class="rec-meta" style="align-items:center;">
        <span class="ltr" style="color:#b8c7d9; font-size:13px;">📞 ${escHtml(r.phone || "-")}</span>
        ${pendingTag}
      </div>
    `;
    div.onclick = () => openRecordDetail(r);
    return div;
  }

  function formatSerialDisplay(sNo) {
    const sClean = String(sNo || "").trim().toUpperCase();
    if (!sClean) return "";
    if (sClean.includes("-")) return sClean;
    const m = sClean.match(/^([A-Z]+)(\d+)$/);
    if (m) return `${m[1]}-${parseInt(m[2], 10)}`;
    return sClean;
  }

  function parseShortSerialQuery(qStr) {
    const s = String(qStr || "").trim().toUpperCase().replace(/[\s\-]+/g, "");
    if (!s) return [null, null];
    const m = s.match(/^([A-Z]+)(\d+)$/);
    if (m) return [m[1], parseInt(m[2], 10)];
    if (/^\d+$/.test(s) && !s.startsWith("03")) return [null, parseInt(s, 10)];
    return [null, null];
  }

  function matchOrderSerial(qStr, orderId, exactOnly = false) {
    if (!qStr || !orderId) return false;
    const qClean = String(qStr).trim().toUpperCase().replace(/[\s\-]+/g, "");
    const oClean = String(orderId).trim().toUpperCase().replace(/[\s\-]+/g, "");
    const sClean = formatSerialDisplay(orderId).replace(/[\s\-]+/g, "");
    if (qClean === oClean || qClean === sClean) return true;
    const [qp, qn] = parseShortSerialQuery(qStr);
    const [op, on] = parseShortSerialQuery(orderId);
    if (qp && qn !== null && op && on !== null && qp === op && qn === on) return true;
    if (!exactOnly) {
      if (qClean.length >= 2 && (oClean.includes(qClean) || sClean.includes(qClean))) return true;
      if (qp === null && qn !== null && on !== null && qn === on) return true;
    }
    return false;
  }

  function normalizePhoneKey(phone) {
    return String(phone || "").replace(/[\s\-()]+/g, "").trim();
  }

  function findFamilyRecords(phone) {
    const pKey = normalizePhoneKey(phone);
    if (!pKey) return [];
    return cachedMergedRecords.filter((m) => normalizePhoneKey(m.phone) === pKey);
  }

  function populateFamilyDropdown(boxEl, selEl, currentRec, onPick) {
    if (!boxEl || !selEl) return;
    const members = findFamilyRecords(currentRec && currentRec.phone);
    if (members.length <= 1) {
      boxEl.classList.add("hidden");
      selEl.innerHTML = "";
      selEl.onchange = null;
      return;
    }
    const curKey = `${recordUniqueKey(currentRec)}::${currentRec.category_name || "سوٹ"}`;
    selEl.innerHTML = "";
    members.forEach((m, idx) => {
      const mKey = `${recordUniqueKey(m)}::${m.category_name || "سوٹ"}`;
      const opt = document.createElement("option");
      opt.value = String(idx);
      const serDisp = formatSerialDisplay(m.serial_no);
      const ser = serDisp ? ` (${serDisp})` : "";
      opt.textContent = `${m.cust_name || "نامعلوم"} — ${m.category_name || "سوٹ"}${ser}`;
      if (mKey === curKey) opt.selected = true;
      selEl.appendChild(opt);
    });
    selEl.onchange = () => {
      const picked = members[parseInt(selEl.value, 10)];
      if (picked && onPick) onPick(picked);
    };
    boxEl.classList.remove("hidden");
  }

  function toUrduNumWordMobile(n) {
    const words = { 1: "ایک", 2: "دو", 3: "تین", 4: "چار", 5: "پانچ", 6: "چھ", 7: "سات", 8: "آٹھ", 9: "نو", 10: "دس" };
    const v = parseInt(n, 10);
    return words[v] || String(n);
  }

  function getOrderTracking(r) {
    const dObj = r.designs || {};
    const t = r.tracking_status || dObj.__tracking__ || null;
    const qtyFallback = Math.max(1, Number(r.quantity || dObj.quantity || 1));
    if (t && typeof t === "object") {
      const isDelivered = Boolean(t.is_delivered);
      const isReady = Boolean(!isDelivered && t.is_ready);
      const qtyTotal = Math.max(1, Number(t.qty || qtyFallback));
      const delQty = Math.max(0, Number(t.delivered_qty ?? r.delivered_qty ?? (isDelivered ? qtyTotal : 0)));
      const readyToDeliver = isDelivered ? 0 : Math.max(0, Number(t.ready_to_deliver ?? (isReady ? Math.max(1, qtyTotal - delQty) : 0)));
      const kStatus = String(t.stitching_status || "").trim();
      const cStatus = String(t.cutting_status || "").trim();
      let badgeText = "📝 بکڈ";
      let badgeCls = "booked";
      let bucket = "progress";
      if (isDelivered) {
        badgeText = "✅ ڈلیورڈ";
        badgeCls = "delivered";
        bucket = "delivered";
      } else if (isReady) {
        badgeText = (qtyTotal > 1 && readyToDeliver > 0 && readyToDeliver < qtyTotal)
          ? `🟡 تیار (${readyToDeliver}/${qtyTotal})`
          : "🟡 تیار ہے";
        badgeCls = "ready";
        bucket = "ready";
      } else if (delQty > 0 && delQty < qtyTotal) {
        badgeText = `🟡 جزوی (${delQty}/${qtyTotal})`;
        badgeCls = "stitching";
        bucket = "progress";
      } else if (t.karigar || (kStatus && kStatus !== "باقی")) {
        badgeText = `🧵 سلائی${t.karigar ? " (" + t.karigar + ")" : ""}`;
        badgeCls = "stitching";
        bucket = "progress";
      } else if (t.cutter || (cStatus && cStatus !== "باقی")) {
        badgeText = `✂️ کٹنگ${t.cutter ? " (" + t.cutter + ")" : ""}`;
        badgeCls = "cutting";
        bucket = "progress";
      }
      let deliveryText = "ابھی تیاری جاری ہے (الٹ باقی)";
      if (isDelivered) {
        deliveryText = `ڈلیور ہو چکا${t.delivered_date ? " (" + t.delivered_date + ")" : ""}`;
      } else if (isReady && delQty > 0) {
        const remU = Math.max(0, qtyTotal - delQty - readyToDeliver);
        deliveryText = `دکان پر ${readyToDeliver} تیار، ${delQty} وصول شدہ` + (remU > 0 ? `، ${remU} زیرِ تیاری` : "");
      } else if (isReady) {
        const remU = Math.max(0, qtyTotal - readyToDeliver);
        deliveryText = (remU > 0) ? `دکان پر ${readyToDeliver} تیار، ${remU} زیرِ تیاری` : "دکان پر تیار (ریڈی) ہے — کسٹمر واپسی باقی";
      } else if (delQty > 0) {
        deliveryText = `${delQty} وصول شدہ، باقی ${Math.max(0, qtyTotal - delQty)} زیرِ تیاری`;
      }
      return {
        bucket,
        badgeText,
        badgeCls,
        cutterText: t.cutter ? `${t.cutter} — ${cStatus || "کٹنگ"}` : (cStatus || "ابھی کٹنگ کو الاٹ نہیں ہوا"),
        cutterDate: t.cutting_date || "",
        cutterDone: Boolean(t.cutting_done),
        karigarText: t.karigar ? `${t.karigar} — ${kStatus || "سلائی"}` : (kStatus || "ابھی کاریگر کو الاٹ نہیں ہوا"),
        karigarDate: t.stitching_date || "",
        karigarDone: Boolean(t.stitching_done || isReady || isDelivered),
        deliveryText,
        isDelivered,
        isReady,
        qtyTotal,
        delQty,
        readyToDeliver
      };
    }

    const synced = r.sync_status === "synced";
    const prtReq = Boolean(r.print_requested || dObj.__print_requested__);
    return {
      bucket: "progress",
      badgeText: synced ? (prtReq ? "🖨️ پرنٹ بھیجا گیا" : "📝 نیا بکڈ") : "⏳ سنک باقی",
      badgeCls: "booked",
      cutterText: synced ? "لیپ ٹاپ پر موصول (کٹنگ باقی)" : "موبائل میں محفوظ — لیپ ٹاپ سنک باقی",
      cutterDate: "",
      cutterDone: false,
      karigarText: "ابھی کاریگر کو نہیں دیا گیا",
      karigarDate: "",
      karigarDone: false,
      deliveryText: "تیاری / پرنٹ باقی",
      isDelivered: false,
      isReady: false,
      qtyTotal: qtyFallback,
      delQty: 0,
      readyToDeliver: 0
    };
  }

  function filterRecordsList(qStr) {
    const q = String(qStr || "").trim().toLowerCase();
    const qPhone = normalizePhoneKey(q);
    return cachedMergedRecords.filter((r) => {
      if (!q) return true;
      return (
        String(r.cust_name || "").toLowerCase().includes(q) ||
        String(r.phone || "").toLowerCase().includes(q) ||
        (qPhone && normalizePhoneKey(r.phone).includes(qPhone)) ||
        matchOrderSerial(q, r.serial_no, false)
      );
    });
  }

  function cleanDateOnly(dtStr) {
    return String(dtStr || "-").split("•")[0].trim() || "-";
  }

  function applyParchiZoom(z) {
    const clamped = Math.max(0.75, Math.min(2.25, Number(z || 1.0)));
    parchiZoomLevel = Math.round(clamped * 100) / 100;
    const stage = $("detParchiStage");
    const parchi = stage ? stage.querySelector(".tk-parchi") : null;
    const lbl = $("lblParchiZoom");
    if (lbl) lbl.textContent = `${Math.round(parchiZoomLevel * 100)}%`;
    if (stage && parchi) {
      parchi.style.transform = `scale(${parchiZoomLevel})`;
      stage.style.width = `${Math.round(parchi.offsetWidth * parchiZoomLevel)}px`;
      stage.style.height = `${Math.round(parchi.offsetHeight * parchiZoomLevel)}px`;
    }
  }

  function openRecordDetail(r, fromPop = false) {
    activeDetailRec = r;
    switchView("Search", { fromPop });
    if (isUnlocked && !fromPop && window.history && window.history.pushState) {
      window.history.pushState({ unlocked: true, view: "Search", detail: true }, "");
    }
    const dispSer = formatSerialDisplay(r.serial_no);
    $("detTitle").textContent = `${r.cust_name}${dispSer ? " (" + dispSer + ")" : ""}`;
    populateFamilyDropdown($("detFamilyBox"), $("detFamilySelect"), r, (picked) => {
      openRecordDetail(picked, true);
    });
    const trk = getOrderTracking(r);
    const shopTitle = cfg.shopName || SHOP_PRESETS[cfg.shopCode] || "لباسِ خاص ٹیلرز";
    const dObj = r.designs || {};
    const retDate = r.return_date || dObj.__return_date__ || dObj.return_date || "-";
    const parchiHtml = window.ParchiRenderer
      ? window.ParchiRenderer.renderParchiHtml(r, {
          shopTitle,
          dispSerial: dispSer || "نیا",
          bookingDate: cleanDateOnly(r.visit_date),
          returnDate: cleanDateOnly(retDate)
        })
      : "";

    $("detBody").innerHTML = `
      <div class="parchi-toolbar">
        <span class="st-pill ${trk.badgeCls}">📍 ${escHtml(trk.badgeText)}</span>
        <div class="parchi-zoom-grp" dir="ltr">
          <button type="button" id="btnParchiZoomOut" class="parchi-z-btn">🔍−</button>
          <span id="lblParchiZoom" class="parchi-z-lbl">100%</span>
          <button type="button" id="btnParchiZoomIn" class="parchi-z-btn">🔍+</button>
        </div>
      </div>
      <div id="detParchiViewport" class="parchi-viewport" dir="ltr">
        <div id="detParchiStage" class="parchi-scale-stage">${parchiHtml}</div>
      </div>
    `;
    $("recordDetailCard").classList.remove("hidden");
    $("recordDetailCard").scrollIntoView({ behavior: "smooth", block: "start" });

    const vp = $("detParchiViewport");
    const fitZoom = vp && vp.clientWidth > 100
      ? Math.min(1.0, Math.max(0.82, Math.floor(((vp.clientWidth - 16) / 344) * 20) / 20))
      : 1.0;
    requestAnimationFrame(() => applyParchiZoom(fitZoom));

    if ($("btnParchiZoomOut")) {
      $("btnParchiZoomOut").onclick = () => applyParchiZoom(parchiZoomLevel - 0.2);
    }
    if ($("btnParchiZoomIn")) {
      $("btnParchiZoomIn").onclick = () => applyParchiZoom(parchiZoomLevel + 0.2);
    }
    if (vp) {
      let lastTap = 0;
      vp.addEventListener("click", () => {
        const now = Date.now();
        if (now - lastTap < 320) {
          applyParchiZoom(parchiZoomLevel > 1.25 ? fitZoom : 1.5);
          lastTap = 0;
        } else {
          lastTap = now;
        }
      });
    }
  }

  async function renderSearchResults() {
    if (!cachedMergedRecords.length) await loadMergedData();
    const box = $("searchResults");
    const qRaw = ($("searchQuery").value || "").trim();
    box.innerHTML = "";
    if (!qRaw) {
      box.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:18px; font-size:14px;">تلاش کے لیے اوپر نام، موبائل نمبر یا سیریل نمبر لکھیں...</div>`;
      return;
    }
    const filtered = filterRecordsList(qRaw).slice(0, 100);
    if (!filtered.length) {
      box.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:18px;">کوئی ریکارڈ نہیں ملا۔</div>`;
      return;
    }
    filtered.forEach((r) => box.appendChild(buildRecCard(r)));
  }

  async function renderStatusCounter() {
    if (!cachedMergedRecords.length) await loadMergedData();
    const box = $("statusResults");
    if (!box) return;
    box.innerHTML = "";
    const qRaw = ($("statusSearch") ? $("statusSearch").value : "").trim();

    if (!qRaw && statusFilterMode === "all") {
      if ($("statusInspectorCard")) $("statusInspectorCard").classList.add("hidden");
      box.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:18px; font-size:14px;">آرڈر اسٹیٹس دیکھنے کے لیے اوپر سیریل ID (مثلاً H-5)، نام یا موبائل نمبر لکھیں...</div>`;
      return;
    }

    let list = filterRecordsList(qRaw)
      .filter((r) => {
        if (statusFilterMode === "all") return true;
        return getOrderTracking(r).bucket === statusFilterMode;
      })
      .sort((a, b) => recordSortMs(b) - recordSortMs(a));

    // When searching returning customers in Status Counter, keep only their newest fresh record (hide old past records)
    if (statusFilterMode === "all" && list.length > 1) {
      const custHasActive = new Set();
      list.forEach((r) => {
        if (!getOrderTracking(r).isDelivered) {
          const cKey = `${String(r.cust_name || "").trim().toLowerCase()}|${normalizePhoneKey(r.phone)}`;
          custHasActive.add(cKey);
        }
      });
      const seenCustCat = new Set();
      list = list.filter((r) => {
        const cKey = `${String(r.cust_name || "").trim().toLowerCase()}|${normalizePhoneKey(r.phone)}`;
        const isDel = getOrderTracking(r).isDelivered;
        if (isDel && custHasActive.has(cKey)) return false;
        const ccKey = `${cKey}|${r.category_name || "سوٹ"}`;
        if (seenCustCat.has(ccKey)) return false;
        seenCustCat.add(ccKey);
        return true;
      });
    }
    list = list.slice(0, 50);

    if (!list.length) {
      if ($("statusInspectorCard")) $("statusInspectorCard").classList.add("hidden");
      box.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:18px;">اس تلاش یا فلٹر میں کوئی آرڈر نہیں ملا۔</div>`;
      return;
    }

    // Desktop-like instant tracking: exact serial ID match or single search result opens Inspector immediately!
    if (qRaw) {
      const exactSerialHit = list.find((r) => matchOrderSerial(qRaw, r.serial_no, true));
      const directHit = exactSerialHit || (list.length === 1 ? list[0] : null);
      if (directHit) {
        openStatusInspector(directHit, true);
        return;
      }
    }

    if ($("statusInspectorCard")) $("statusInspectorCard").classList.add("hidden");
    list.forEach((r) => {
      const trk = getOrderTracking(r);
      const dObj = r.designs || {};
      const retDate = r.return_date || dObj.__return_date__ || "-";
      const dispSer = formatSerialDisplay(r.serial_no) || "نیا";
      const div = document.createElement("div");
      div.className = "rec-item";
      div.innerHTML = `
        <div class="rec-top">
          <span class="rec-name">${escHtml(r.cust_name || "نامعلوم")}</span>
          <span class="rec-serial">${escHtml(dispSer)}</span>
        </div>
        <div class="rec-meta" style="align-items:center;">
          <span>${escHtml(r.category_name || "سوٹ")} (${r.quantity || 1}) • واپسی: <span class="ltr">${escHtml(retDate)}</span></span>
          <span class="st-pill ${trk.badgeCls}">${escHtml(trk.badgeText)}</span>
        </div>
      `;
      div.onclick = () => openStatusInspector(r);
      box.appendChild(div);
    });
  }

  function openStatusInspector(r, fromPop = false) {
    activeStatusRec = r;
    if (!fromPop) {
      switchView("Status", { fromPop: false });
      if (isUnlocked && window.history && window.history.pushState) {
        window.history.pushState({ unlocked: true, view: "Status", statusDetail: true }, "");
      }
    }
    const trk = getOrderTracking(r);
    const dObj = r.designs || {};
    const retDate = r.return_date || dObj.__return_date__ || "-";
    const dispSer = formatSerialDisplay(r.serial_no);

    $("stTitle").textContent = `${r.cust_name}${dispSer ? " (" + dispSer + ")" : ""}`;
    const totVal = Math.round(Number(r.total ?? dObj.__total__ ?? 0));
    const advVal = Math.round(Number(r.advance ?? dObj.__advance__ ?? 0));
    const discVal = Math.round(Number(r.discount ?? dObj.__discount__ ?? 0));
    const balVal = trk.isDelivered ? 0 : Math.round(Number(r.balance ?? dObj.__balance__ ?? Math.max(0, totVal - discVal - advVal)));
    const totMetaNote = (!trk.isDelivered && totVal > 0) ? ` • <b>کل:</b> <span class="ltr">Rs. ${totVal.toLocaleString()}</span>` : "";

    $("stTitle").textContent = `${r.cust_name}${dispSer ? " (" + dispSer + ")" : ""}`;
    $("stMeta").innerHTML = `
      <div><b>کیٹیگری:</b> ${escHtml(r.category_name || "سوٹ")} (${r.quantity || 1} عدد${totMetaNote}) &nbsp;|&nbsp; <b>فون:</b> <span class="ltr">${escHtml(r.phone || "-")}</span></div>
      <div><b>بکنگ تاریخ:</b> <span class="ltr">${escHtml(cleanDateOnly(r.visit_date))}</span> &nbsp;|&nbsp; <b>واپسی تاریخ:</b> <span class="ltr">${escHtml(retDate)}</span></div>
    `;
    const dueInfo = lookupFamilyPendingDuesInfo(r.cust_name, r.phone, r.serial_no);
    const prevDuesVal = dueInfo.indivDue;
    const famDuesVal = dueInfo.familyDue;
    const balBadge = (balVal <= 0 && totVal > 0)
      ? `<span class="st-pay-val" style="color:#6ee7b7;">✅ مکمل (0)</span>`
      : (balVal <= 0
        ? `<span class="st-pay-val" style="color:#6ee7b7;">Rs. 0</span>`
        : `<span class="st-pay-val" style="color:#ffd700;">Rs. ${balVal.toLocaleString()}</span>`);
    const dueColor = prevDuesVal > 0 ? "#fca5a5" : (famDuesVal > 0 ? "#fbbf24" : "#94a3b8");
    const famDueLine = (famDuesVal > prevDuesVal)
      ? `<div style="font-size:12px; color:#fbbf24; margin-top:2px;">👨‍👩‍👦 فیملی کل بقایا (دیگر ممبرز سمیت): <span class="ltr">Rs. ${famDuesVal.toLocaleString()}</span></div>`
      : "";

    if ($("stAddDueBox")) $("stAddDueBox").classList.add("hidden");
    if ($("stSettleDueBox")) $("stSettleDueBox").classList.add("hidden");
    if ($("stPaymentStrip")) {
      const canSettle = (famDuesVal > 0 || prevDuesVal > 0);
      const orderPayGridHtml = trk.isDelivered ? "" : `
        <div class="st-pay-grid">
          <div class="st-pay-cell"><span class="st-pay-lbl">💰 کل بل</span><span class="st-pay-val">Rs. ${totVal.toLocaleString()}</span></div>
          <div class="st-pay-cell"><span class="st-pay-lbl">💵 ایڈوانس</span><span class="st-pay-val" style="color:#7dd3fc;">Rs. ${advVal.toLocaleString()}</span></div>
          <div class="st-pay-cell"><span class="st-pay-lbl">📌 آرڈر بقایا</span>${balBadge}</div>
        </div>`;
      $("stPaymentStrip").innerHTML = `
        ${orderPayGridHtml}
        <div class="st-pay-due-row">
          <div>
            <div style="font-weight:bold; color:${dueColor};">📒 کھاتہ بقایا (ادھار): <span class="ltr">Rs. ${prevDuesVal.toLocaleString()}</span></div>
            ${famDueLine}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${canSettle ? `<button type="button" id="btnStOpenSettle" class="btn btn-green" style="width:auto; padding:5px 9px; font-size:12px;">💰 وصول کریں</button>` : ""}
            <button type="button" id="btnStOpenDue" class="btn btn-gold" style="width:auto; padding:5px 9px; font-size:12px;">💳 بقایا درج کریں</button>
          </div>
        </div>
      `;
      const openDueBtn = $("btnStOpenDue");
      if (openDueBtn) {
        openDueBtn.onclick = () => {
          if ($("stSettleDueBox")) $("stSettleDueBox").classList.add("hidden");
          const box = $("stAddDueBox");
          if (!box) return;
          const opening = box.classList.contains("hidden");
          box.classList.toggle("hidden", !opening);
          if (opening) {
            $("stDueAmount").value = balVal > 0 ? String(balVal) : "";
            if ($("stDueCollector")) $("stDueCollector").value = "";
            $("stDueNote").value = `سوٹ بقایا (${dispSer || r.cust_name})`;
            $("stDueAmount").focus();
          }
        };
      }
      const openSettleBtn = $("btnStOpenSettle");
      if (openSettleBtn) {
        openSettleBtn.onclick = () => {
          if ($("stAddDueBox")) $("stAddDueBox").classList.add("hidden");
          const sBox = $("stSettleDueBox");
          if (!sBox) return;
          const opening = sBox.classList.contains("hidden");
          sBox.classList.toggle("hidden", !opening);
          if (opening) {
            const defPay = prevDuesVal > 0 ? prevDuesVal : famDuesVal;
            $("stSettleAmount").value = defPay > 0 ? String(defPay) : "";
            if ($("stSettleFamRow") && $("stSettleFamChk")) {
              if (famDuesVal > prevDuesVal) {
                $("stSettleFamRow").classList.remove("hidden");
                $("stSettleFamLbl").textContent = `فیملی کا پورا بقایا (Rs. ${famDuesVal.toLocaleString()}) بھی ساتھ کلیئر کریں`;
                $("stSettleFamChk").checked = (prevDuesVal <= 0);
              } else {
                $("stSettleFamRow").classList.add("hidden");
                $("stSettleFamChk").checked = false;
              }
            }
            $("stSettleAmount").focus();
          }
        };
      }
    }

    $("stStages").innerHTML = `
      <div class="stage-card ${trk.cutterDone ? "done" : "active"}">
        <div class="st-hdr">✂️ کٹنگ: ${trk.cutterDone ? "✅" : "⏳"}</div>
        <div class="st-sub">${escHtml(trk.cutterText)}${trk.cutterDate ? ` <span class="ltr">(${escHtml(trk.cutterDate)})</span>` : ""}</div>
      </div>
      <div class="stage-card ${trk.karigarDone ? "done" : (trk.cutterDone ? "active" : "")}">
        <div class="st-hdr">🧵 سلائی (کاریگر): ${trk.karigarDone ? "✅" : "⏳"}</div>
        <div class="st-sub">${escHtml(trk.karigarText)}${trk.karigarDate ? ` <span class="ltr">(${escHtml(trk.karigarDate)})</span>` : ""}</div>
      </div>
      <div class="stage-card ${trk.isDelivered ? "done" : (trk.isReady ? "ready" : "")}">
        <div class="st-hdr">🛍️ ڈلیوری و تیاری: ${trk.isDelivered ? "✅" : (trk.isReady ? "🟡" : "⏳")}</div>
        <div class="st-sub">${escHtml(trk.deliveryText)}</div>
      </div>
    `;

    // Button visibility & dim state: if delivered -> both dimmed; else -> both bright/active!
    const waBtn = $("btnStatusWhatsapp");
    const delBtn = $("btnStatusDeliver");
    if (waBtn && delBtn) {
      if (trk.isDelivered) {
        waBtn.disabled = true;
        delBtn.disabled = true;
        delBtn.textContent = "✅ وصول شدہ (ڈلیورڈ)";
      } else {
        waBtn.disabled = false;
        delBtn.disabled = false;
        delBtn.textContent = "🛍️ ڈلیور کریں";
      }
    }
    $("statusInspectorCard").classList.remove("hidden");
  }

  function formatDisplayDateClean(dStr) {
    if (!dStr || dStr === "-") {
      const d = new Date();
      return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
    }
    const clean = String(dStr).split("•")[0].trim().replace(/-/g, "/");
    const parts = clean.split("/");
    if (parts.length === 3) {
      let [p0, p1, p2] = parts;
      if (p0.length === 4) return `${p2.padStart(2, "0")}/${p1.padStart(2, "0")}/${p0}`;
      if (p2.length === 2) p2 = `20${p2}`;
      return `${p0.padStart(2, "0")}/${p1.padStart(2, "0")}/${p2}`;
    }
    return clean;
  }

  function formatPaymentFooter() {
    const bc = getBillingCfg();
    const sPhone = bc.shop_phone || "0345-9684102";
    return `🟢 *easypaisa*  |  🔴 *JazzCash*\n📱 ${sPhone} (Hashim Khan)`;
  }

  function openStatusWhatsapp(r, partialMeta = null) {
    const waNum = formatWaNumber(r && r.phone);
    if (!waNum) {
      showToast("کسٹمر کا موبائل نمبر درج نہیں ہے!", true);
      return;
    }
    const trk = getOrderTracking(r);
    const meta = partialMeta || (r.designs && r.designs.__partial_deliver_meta__) || null;
    if (!trk.isReady && !trk.isDelivered && !meta) {
      openWhatsappForRecord(r);
      return;
    }
    const shop = cfg.shopName || SHOP_PRESETS[cfg.shopCode] || "لباسِ خاص ٹیلرز";
    const cName = r.cust_name || "معزز کسٹمر";
    const serDisp = formatSerialDisplay(r.serial_no) || "نیا آرڈر";
    const cat = r.category_name || "سوٹ";
    const qty = Number(r.quantity || 1);
    const todayFmt = formatDisplayDateClean("");

    let msg = "";
    if (trk.isDelivered || meta) {
      const dueInfo = lookupFamilyPendingDuesInfo(r.cust_name, r.phone, r.serial_no);
      const curOrdBalWa = trk.isDelivered ? 0 : Math.max(0, Math.round(Number(r.balance ?? (r.designs && r.designs.__balance__) ?? 0)));
      const indivDue = Math.round(Number(dueInfo.indivDue || 0)) + curOrdBalWa;
      const famDue = Math.max(indivDue, Math.round(Number(dueInfo.familyDue || 0)) + curOrdBalWa);
      const colName = dueInfo.collectorName;
      const serKey = String(r.serial_no || "").toUpperCase();
      const settledInf = counterSettledSession[serKey] || null;
      const settledVal = settledInf ? Number(settledInf.paid || 0) : 0;
      const ppVal = meta ? Math.round(Number(meta.partialPaid || 0)) : 0;

      const qtyNow = meta ? Number(meta.deliverNow || 1) : qty;
      const readyTot = meta ? Number(meta.readyTotal || 0) : 0;
      const totOrd = meta ? Number(meta.totalQty || qty) : qty;
      const prevDel = meta ? Number(meta.prevDelivered || 0) : 0;
      const remSuits = meta ? Math.max(0, Number(meta.remSuits ?? (totOrd - prevDel - qtyNow))) : 0;
      const qtyWord = toUrduNumWordMobile(qtyNow);
      const remReady = readyTot > 0 ? Math.max(0, readyTot - qtyNow) : 0;
      const remUnderway = Math.max(0, remSuits - remReady);

      let introLine = `✨ *${shop}* سے اپنے تیار شدہ ${cat} کی وصولی کا بے حد شکریہ!`;
      let qtyLine = `✂️ *تعداد وصولی:* ${qtyWord} ${cat}`;
      const isPartialNow = (totOrd > 1 && (prevDel > 0 || qtyNow < totOrd)) || (readyTot > qtyNow);
      if (isPartialNow) {
        if (prevDel > 0 && remSuits === 0 && totOrd > 1) {
          introLine = `✨ *${shop}* سے اپنے باقی ماندہ *${qtyWord} ${cat}* کی وصولی کا بے حد شکریہ! (کل *${toUrduNumWordMobile(totOrd)} ${cat}* مکمل وصول)`;
          qtyLine = `✂️ *آج وصولی:* ${qtyWord} ${cat} (مجموعی وصولی: ${toUrduNumWordMobile(prevDel + qtyNow)} از ${toUrduNumWordMobile(totOrd)})`;
        } else if (readyTot > qtyNow) {
          const refTot = (totOrd > readyTot) ? readyTot : (totOrd > qtyNow ? totOrd : readyTot);
          const refWord = toUrduNumWordMobile(refTot);
          if (totOrd > readyTot) {
            introLine = `✨ *${shop}* سے اپنے تیار شدہ *${refWord} ${cat}* میں سے *${qtyWord} ${cat}* کی وصولی کا بے حد شکریہ!`;
            qtyLine = `✂️ *تعداد وصولی:* تیار ${refWord} میں سے ${qtyWord} ${cat} (کل آرڈر: ${toUrduNumWordMobile(totOrd)} ${cat})`;
          } else {
            introLine = `✨ *${shop}* سے اپنے *${refWord} ${cat}* میں سے *${qtyWord} ${cat}* کی وصولی کا بے حد شکریہ!`;
            qtyLine = `✂️ *تعداد وصولی:* ${refWord} میں سے ${qtyWord} ${cat}`;
          }
        } else if (totOrd > qtyNow) {
          const totWord = toUrduNumWordMobile(totOrd);
          introLine = `✨ *${shop}* سے اپنے *${totWord} ${cat}* میں سے *${qtyWord} ${cat}* کی وصولی کا بے حد شکریہ!`;
          qtyLine = `✂️ *تعداد وصولی:* ${totWord} میں سے ${qtyWord} ${cat}`;
        }
      }

      const remParts = [];
      if (remReady > 0) remParts.push(`${toUrduNumWordMobile(remReady)} ${cat} دکان پر تیار موجود ہے`);
      if (remUnderway > 0) remParts.push(`${toUrduNumWordMobile(remUnderway)} ${cat} زیرِ تیاری ہیں`);
      const remLine = remParts.length ? `📌 *باقی ماندہ:* ${remParts.join(" اور ")}\n` : "";

      let colLine = "";
      if (colName) {
        const colDisp = (colName.includes("کسٹمر") || (serDisp && colName.includes(serDisp)))
          ? colName
          : `کسٹمر ${cName} (${serDisp}) کا سوٹ ${colName} لے گیا`;
        colLine = `🤝 *وصول کنندہ:* ${colDisp}\n`;
      }
      const ppLine = ppVal > 0 ? `💵 *آج وصول شدہ رقم:* Rs. ${ppVal.toLocaleString()}\n` : "";
      const settledLine = settledVal > 0 ? `💰 *وصول شدہ بقایا:* Rs. ${settledVal.toLocaleString()}\n` : "";
      let dueLine = "";
      if (settledVal > 0 || ppVal > 0) {
        dueLine = `💳 *باقی ماندہ بقایا:* ${indivDue <= 0 ? "مکمل کلیئر (صفر)" : `Rs. ${indivDue.toLocaleString()}`}\n`;
      } else if (indivDue > 0) {
        dueLine = `💳 *واجب الادا بقایا:* Rs. ${indivDue.toLocaleString()}\n`;
      }
      const famLine = (indivDue > 0 && famDue > indivDue) ? `👨‍👩‍👦 *مجموعی فیملی بقایا:* Rs. ${famDue.toLocaleString()}\n` : "";
      const payTail = indivDue > 0 ? `\n\n${formatPaymentFooter()}` : "";

      msg =
        `🌸 *محترم ${cName} صاحب!*\n` +
        `السلام علیکم ورحمۃ اللہ وبرکاتہ\n\n` +
        `${introLine}\n\n` +
        `📋 *تفصیلات وصولی:*\n` +
        `━━━━━━━━━━━━━━━\n` +
        `📌 *سیریل نمبر:* ${serDisp}\n` +
        `${qtyLine}\n` +
        `${remLine}` +
        `${colLine}` +
        `📅 *تاریخ وصولی:* ${todayFmt}\n` +
        `${ppLine}` +
        `${settledLine}` +
        `${dueLine}` +
        `${famLine}` +
        `━━━━━━━━━━━━━━━\n` +
        `ہماری دلی کوشش ہوتی ہے کہ آپ کو بہترین نفاست اور شاندار فٹنگ فراہم کریں۔ امید ہے کہ آپ کو ہمارا کام پسند آئے گا۔\n\n` +
        `کسی بھی قسم کی تبدیلی یا رائے کے لیے ہم ہمیشہ حاضر ہیں۔ دوبارہ تشریف آوری کے منتظر!\n\n` +
        `جزاکم اللہ خیراً،\n` +
        `*${shop}* ✨${payTail}`;
    } else {
      const itemText = qty > 1
        ? `آپ کے تمام *${qty} ${cat}* (سیریل نمبر: *${serDisp}*) سل کر مکمل تیار اور پریس ہو چکے ہیں۔`
        : `آپ کا ${cat} (سیریل نمبر: *${serDisp}*) سل کر مکمل تیار اور پریس ہو چکا ہے۔`;
      const recText = `آپ تشریف لا کر اپنا تیار شدہ ${cat} وصول فرما سکتے ہیں۔`;
      msg =
        `🌸 *محترم ${cName} صاحب!*\n\n` +
        `✨ ${itemText}\n\n` +
        `${recText}\n\n` +
        `شکریہ! *${shop}*`;
    }
    openWhatsAppUrl(waNum, msg);
  }

  function escHtml(val) {
    return String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderPreviewPaper(rec) {
    const shopTitle = cfg.shopName || SHOP_PRESETS[cfg.shopCode] || "لباسِ خاص ٹیلرز";
    const orderedMeas = normalizeMeasurementsOrder(rec.measurements || {}, rec.category_name);
    const mEntries = Object.entries(orderedMeas).filter(([, v]) => String(v || "").trim() !== "");
    const mCells = mEntries.map(([k, v]) => `
      <div class="preview-meas-cell">
        <div class="lbl">${escHtml(k)}</div>
        <div class="val">${escHtml(v)}</div>
      </div>
    `).join("");

    const dObj = rec.designs || {};
    const dItems = Object.entries(dObj)
      .filter(([k, v]) => !k.startsWith("__") && !["entry_type", "is_update", "quantity", "m_by"].includes(k) && String(v || "").trim())
      .map(([k, v]) => `<span><b>${escHtml(k)}:</b> ${escHtml(v)}</span>`);
    if (dObj.__cutter_note__) dItems.push(`<span><b>کٹر نوٹ:</b> ${escHtml(dObj.__cutter_note__)}</span>`);
    if (dObj.__tailor_note__) dItems.push(`<span><b>کاریگر نوٹ:</b> ${escHtml(dObj.__tailor_note__)}</span>`);

    const isPrintSent = Boolean(rec.print_requested || dObj.__print_requested__);
    const dispSer = formatSerialDisplay(rec.serial_no);
    const serLabel = dispSer ? escHtml(dispSer) : "نیا (لیپ ٹاپ نمبر باقی)";
    const retDate = rec.return_date || dObj.__return_date__ || "-";
    const isBatchMode = (!previewHideBilling && currentFamilyBatch.length > 1 && rec.designs && rec.designs.__batch_id__ === activeBatchId);
    const batchHtml = isBatchMode
      ? `<div style="background:#dbeafe; border:1.5px solid #2563eb; border-radius:8px; padding:7px 10px; margin-bottom:8px; font-size:12.5px; color:#1e3a8a;">
           <div style="font-weight:bold; margin-bottom:4px;">👨‍👩‍👦 مشترکہ فیملی / ملٹیپل بل (${currentFamilyBatch.length} آئٹمز شامل ہیں):</div>
           ${currentFamilyBatch.map((b, i) => `<div>${i + 1}. <b>${escHtml(b.cust_name)}</b> — ${escHtml(b.category_name)} (${escHtml(b.quantity || 1)}) | بل: Rs. ${Number(b.total || 0).toLocaleString()}</div>`).join("")}
         </div>`
      : "";

    const totVal = Number(rec.total ?? dObj.__total__ ?? 0);
    const advVal = Number(rec.advance ?? dObj.__advance__ ?? 0);
    const discVal = Number(rec.discount ?? dObj.__discount__ ?? 0);
    const prevDuesVal = Number(rec.previous_dues ?? dObj.__previous_dues__ ?? 0);
    const balVal = Number(rec.balance ?? dObj.__balance__ ?? Math.max(0, totVal - discVal - advVal));
    const billHtml = (!previewHideBilling && totVal > 0)
      ? `<div style="background:#fef9c3; border:1px solid #facc15; border-radius:8px; padding:6px 10px; margin-bottom:8px; font-size:13px; color:#0f172a;">
           ${prevDuesVal > 0 ? `<div style="color:#9a3412; font-weight:bold; margin-bottom:2px;">⏳ سابقہ بقایا شامل: Rs. ${prevDuesVal.toLocaleString()}</div>` : ""}
           <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
             <span><b>کل رقم:</b> ${totVal.toLocaleString()}</span>
             ${discVal > 0 ? `<span><b>ڈسکاؤنٹ:</b> ${discVal.toLocaleString()}</span>` : ""}
             <span><b>ایڈوانس:</b> ${advVal.toLocaleString()}</span>
             <span><b>بقایا:</b> ${balVal.toLocaleString()}</span>
           </div>
         </div>`
      : "";
    const retSpan = (!previewHideBilling && retDate && retDate !== "-")
      ? `<div><b>واپسی تاریخ:</b> <span class="ltr">${escHtml(retDate)}</span> &nbsp;|&nbsp; <b>سیریل:</b> <span class="ltr">${serLabel}</span></div>`
      : `<div><b>بکنگ تاریخ:</b> <span class="ltr">${escHtml(cleanDateOnly(rec.visit_date || todayStr()))}</span> &nbsp;|&nbsp; <b>سیریل:</b> <span class="ltr">${serLabel}</span></div>`;

    $("previewPaper").innerHTML = `
      <div class="preview-hdr">
        <div class="preview-shop">${escHtml(shopTitle)}</div>
        <div style="font-size:12px; color:#475569;">ناپ پرنٹ پریویو • <span class="ltr">${escHtml(cleanDateOnly(rec.visit_date || todayStr()))}</span></div>
      </div>
      ${batchHtml}
      <div class="preview-meta">
        <div><b>کسٹمر:</b> ${escHtml(rec.cust_name)}</div>
        <div><b>فون:</b> <span class="ltr">${escHtml(rec.phone || "-")}</span></div>
        <div><b>کیٹیگری:</b> ${escHtml(rec.category_name || "سوٹ")}${!previewHideBilling ? ` (تعداد: ${escHtml(rec.quantity || 1)})` : ""}</div>
        ${retSpan}
      </div>
      ${billHtml}
      ${mCells ? `<div class="preview-meas-grid">${mCells}</div>` : `<div style="text-align:center; color:#64748b; padding:10px;">ناپ کے خانے خالی ہیں</div>`}
      ${dItems.length ? `<div class="preview-designs">${dItems.join(" &nbsp;|&nbsp; ")}</div>` : ""}
      ${isPrintSent ? `<div class="print-sent-pill">🖨️ پرنٹ کمانڈ لیپ ٹاپ کو بھیج دی گئی ہے${isBatchMode ? " (تمام فیملی پرچیاں + مشترکہ بل)" : ""}</div>` : ""}
    `;
  }

  function openPrintPreview(rec, fromPop = false, hideBilling = false) {
    if (!rec) return;
    previewHideBilling = Boolean(hideBilling);
    activePreviewRec = rec;
    renderPreviewPaper(rec);
    switchView("Preview", { fromPop });
  }

  function formatWaNumber(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("00")) return digits.slice(2);
    if (digits.startsWith("0")) return "92" + digits.slice(1);
    if (digits.startsWith("3") && digits.length === 10) return "92" + digits;
    return digits;
  }

  function formatSingleBookingWaText(rec) {
    const shop = cfg.shopName || SHOP_PRESETS[cfg.shopCode] || "لباس خاص ٹیلرز";
    const dObj = rec.designs || {};
    const custName = rec.cust_name || "معزز کسٹمر";
    const serDisp = formatSerialDisplay(rec.serial_no);
    const cat = rec.category_name || "سوٹ";
    const qty = Number(rec.quantity || dObj.quantity || 1);
    const bDate = formatDisplayDateClean(rec.visit_date);
    const rDate = formatDisplayDateClean(rec.return_date || dObj.__return_date__ || "");
    const baseP = Number(dObj.__base_price__ ?? dObj.base_price ?? 0);
    const unitP = qty > 0 && baseP > 0 ? Math.round(baseP / qty) : 0;
    const prevD = Number(rec.previous_dues ?? dObj.__previous_dues__ ?? 0);
    const totVal = Number(rec.total ?? dObj.__total__ ?? 0);
    const discVal = Number(rec.discount ?? dObj.__discount__ ?? 0);
    const advVal = Number(rec.advance ?? dObj.__advance__ ?? 0);
    const balVal = Number(rec.balance ?? dObj.__balance__ ?? Math.max(0, totVal - discVal - advVal));

    const serLine = serDisp ? `📌 *سیریل نمبر:* ${serDisp}\n` : "";
    const priceLine = unitP > 0 ? `💵 *قیمت:* Rs. ${unitP}\n` : "";
    const prevLine = prevD > 0 ? `⏳ *سابقہ کھاتہ بقایا (الگ):* Rs. ${prevD}\n` : "";
    const discLine = `🏷️ *ڈسکاؤنٹ:* Rs. ${discVal}\n`;

    return (
      `🌸 *محترم ${custName} صاحب!*\n` +
      `*${shop}* پر تشریف آوری کا بے حد شکریہ۔\n\n` +
      `📋 *آرڈر بکنگ تفصیلات:*\n` +
      `━━━━━━━━━━━━━━━\n` +
      serLine +
      `✂️ *تعداد:* ${qty} ${cat}\n` +
      `📅 *بکنگ تاریخ:* ${bDate}\n` +
      `📅 *واپسی تاریخ:* ${rDate}\n` +
      priceLine +
      prevLine +
      `💰 *ٹوٹل بل:* Rs. ${totVal}\n` +
      discLine +
      `💵 *ایڈوانس:* Rs. ${advVal}\n` +
      `💳 *بقایا رقم:* Rs. ${balVal}\n` +
      `━━━━━━━━━━━━━━━\n` +
      `⚠️ *ضروری نوٹ و ہدایات:*\n` +
      `• کپڑے وصول کرتے وقت رسید دکھانا لازمی ہے۔\n` +
      `• بجلی نہ ہونے کی صورت میں تاخیر ممکن ہے۔\n` +
      `• 15 دن کے اندر اندر اپنا آرڈر وصول کریں۔\n` +
      `• ہفتہ وار چھٹی بروز اتوار۔\n\n` +
      `*${shop}* ✨`
    );
  }

  function formatFamilyBookingWaText(items) {
    if (!items || !items.length) return "";
    if (items.length === 1) return formatSingleBookingWaText(items[0]);

    const shop = cfg.shopName || SHOP_PRESETS[cfg.shopCode] || "لباس خاص ٹیلرز";
    const namesSet = new Set(items.map((m) => String(m.cust_name || "").trim().toLowerCase()).filter(Boolean));
    const isSingleCust = namesSet.size <= 1;
    const firstName = items[0].cust_name || "معزز کسٹمر";
    const firstSer = formatSerialDisplay(items[0].serial_no);
    const bDate = formatDisplayDateClean(items[0].visit_date);
    let rDate = "";

    let grandSuits = 0, grandTotal = 0, grandAdv = 0, grandBal = 0, grandDisc = 0;
    const allCats = new Set();
    const custPrevMap = new Map();
    const memberLines = [];

    items.forEach((mem, i) => {
      const dObj = mem.designs || {};
      const mName = mem.cust_name || "";
      const mSer = formatSerialDisplay(mem.serial_no);
      const mCat = mem.category_name || "سوٹ";
      allCats.add(mCat);
      const mQty = Number(mem.quantity || dObj.quantity || 1);
      const mTot = Number(mem.total ?? dObj.__total__ ?? 0);
      const mDisc = Number(mem.discount ?? dObj.__discount__ ?? 0);
      const mAdv = Number(mem.advance ?? dObj.__advance__ ?? 0);
      const mBal = Number(mem.balance ?? dObj.__balance__ ?? Math.max(0, mTot - mDisc - mAdv));
      const baseP = Number(dObj.__base_price__ ?? dObj.base_price ?? 0);
      const mUnit = mQty > 0 && baseP > 0 ? Math.round(baseP / mQty) : 0;
      const mRet = mem.return_date || dObj.__return_date__ || "";
      if (!rDate && mRet) rDate = formatDisplayDateClean(mRet);

      grandSuits += mQty;
      grandTotal += mTot;
      grandAdv += mAdv;
      grandBal += mBal;
      grandDisc += mDisc;

      const mPrev = Number(mem.previous_dues ?? dObj.__previous_dues__ ?? 0);
      const cKey = `${mName.trim().toLowerCase()}|${mSer}`;
      if (!custPrevMap.has(cKey) || mPrev > custPrevMap.get(cKey)) {
        custPrevMap.set(cKey, mPrev);
      }

      const unitNote = mUnit > 0 ? ` (قیمت: Rs. ${mUnit})` : "";
      if (isSingleCust) {
        memberLines.push(`✂️ *${i + 1}. ${mQty} ${mCat}*${unitNote} | بل: Rs. ${mTot}`);
      } else {
        const serTxt = mSer ? ` (سیریل: ${mSer})` : "";
        memberLines.push(`👤 *${i + 1}. ${mName}${serTxt}*\n   ✂️ ${mQty} ${mCat}${unitNote} | بل: Rs. ${mTot}`);
      }
    });

    let grandPrevDues = 0;
    custPrevMap.forEach((v) => { grandPrevDues += v; });
    const catUnit = allCats.size === 1 ? Array.from(allCats)[0] : "آئٹمز";
    const suitsLbl = isSingleCust ? `✂️ *کل ${catUnit}:*` : `✂️ *کل فیملی ${catUnit}:*`;
    const prevLine = grandPrevDues > 0 ? `⏳ *سابقہ کھاتہ بقایا (الگ):* Rs. ${grandPrevDues}\n` : "";
    const discLine = `🏷️ *ڈسکاؤنٹ:* Rs. ${grandDisc}\n`;
    const serHdr = firstSer ? ` (سیریل: ${firstSer})` : "";
    const headerSalutation = isSingleCust
      ? `🌸 *محترم ${firstName}${serHdr}*!`
      : `🌸 *محترم فیملی ممبرز (${shop})*!`;
    const orderHeader = isSingleCust ? "📋 *آرڈر بکنگ تفصیلات:*" : "📋 *فیملی آرڈر بکنگ تفصیلات:*";
    const billLbl = isSingleCust ? "💰 *کل ٹوٹل بل:*" : "💰 *کل فیملی بل:*";

    return (
      `${headerSalutation}\n` +
      `*${shop}* پر تشریف آوری اور اعتماد کا بے حد شکریہ۔\n\n` +
      `${orderHeader}\n` +
      `━━━━━━━━━━━━━━━\n` +
      `${memberLines.join("\n\n")}\n` +
      `━━━━━━━━━━━━━━━\n` +
      `${suitsLbl} ${grandSuits}\n` +
      `📅 *بکنگ تاریخ:* ${bDate}\n` +
      `📅 *واپسی تاریخ:* ${rDate || bDate}\n` +
      prevLine +
      `${billLbl} Rs. ${grandTotal}\n` +
      discLine +
      `💵 *کل ایڈوانس:* Rs. ${grandAdv}\n` +
      `💳 *کل بقایا رقم:* Rs. ${grandBal}\n` +
      `━━━━━━━━━━━━━━━\n` +
      `⚠️ *ضروری نوٹ و ہدایات:*\n` +
      `• کپڑے وصول کرتے وقت رسید دکھانا لازمی ہے۔\n` +
      `• بجلی نہ ہونے کی صورت میں تاخیر ممکن ہے۔\n` +
      `• 15 دن کے اندر اندر اپنا آرڈر وصول کریں۔\n` +
      `• ہفتہ وار چھٹی بروز اتوار۔\n\n` +
      `*${shop}* ✨`
    );
  }

  function openWhatsappForRecord(rec, batchItems = null) {
    const waNum = formatWaNumber(rec && rec.phone);
    if (!waNum) {
      showToast("کسٹمر کا موبائل نمبر درج نہیں ہے!", true);
      return;
    }
    const text = (Array.isArray(batchItems) && batchItems.length > 1)
      ? formatFamilyBookingWaText(batchItems)
      : formatSingleBookingWaText(rec);
    openWhatsAppUrl(waNum, text);
  }

  function getEffectiveUdhaarList() {
    const baseList = ((cfg.billingConfig && cfg.billingConfig.udhaar_dues) || []).map((d) => ({ ...d }));
    const byId = [...baseList];
    (cachedUdhaarActions || []).forEach((act) => {
      const des = act.designs || {};
      const actType = String(des.__udhaar_action__ || "").toLowerCase();
      const amt = Number(des.__udhaar_amount__ || 0);
      if (!amt) return;
      if (actType === "add") {
        byId.unshift({
          id: act.client_uid,
          cust_name: act.cust_name || "",
          phone: act.phone || "",
          serial_no: act.serial_no || "",
          amount: Math.round(amt),
          date: des.__udhaar_date__ || cleanDateOnly(act.visit_date),
          note: des.__udhaar_note__ || "موبائل ادھار (سنک باقی)",
          pending_sync: true
        });
      } else if (actType === "settle") {
        let rem = amt;
        const incFam = Boolean(des.__udhaar_include_family__);
        const actPhone = normalizePhoneKey(act.phone);
        for (const item of byId) {
          if (rem <= 0) break;
          if (udhaarRowMatches(item, act.cust_name, act.phone, act.serial_no)) {
            const take = Math.min(item.amount, rem);
            item.amount = Math.max(0, item.amount - take);
            rem -= take;
          }
        }
        if (incFam && rem > 0 && actPhone.length >= 7) {
          for (const item of byId) {
            if (rem <= 0) break;
            if (item.amount > 0 && normalizePhoneKey(item.phone) === actPhone) {
              const take = Math.min(item.amount, rem);
              item.amount = Math.max(0, item.amount - take);
              rem -= take;
            }
          }
        }
      }
    });
    return byId.filter((d) => Number(d.amount || 0) > 0);
  }

  function udhaarRowMatches(row, custName, phone, serialNo) {
    const sRow = formatSerialDisplay(row.serial_no);
    const sIn = formatSerialDisplay(serialNo);
    if (sRow && sIn && sRow === sIn) return true;
    const pRow = normalizePhoneKey(row.phone);
    const pIn = normalizePhoneKey(phone);
    const nRow = String(row.cust_name || "").trim().toLowerCase();
    const nIn = String(custName || "").trim().toLowerCase();
    if (pRow && pIn && pRow === pIn && nRow && nIn && nRow === nIn) return true;
    if (!pRow && !pIn && !sIn && nRow && nIn && nRow === nIn) return true;
    return false;
  }

  function lookupCustomerPendingDues(custName, phone, serialNo) {
    const list = getEffectiveUdhaarList();
    let sum = 0;
    list.forEach((row) => {
      if (udhaarRowMatches(row, custName, phone, serialNo)) {
        sum += Number(row.amount || 0);
      }
    });
    if (sum > 0) return Math.round(sum);
    // Fallback to snapshot record previous_dues if present
    const hit = cachedMergedRecords.find((r) => udhaarRowMatches(r, custName, phone, serialNo) && Number(r.previous_dues || 0) > 0);
    return hit ? Math.round(Number(hit.previous_dues || 0)) : 0;
  }

  function lookupFamilyPendingDuesInfo(custName, phone, serialNo) {
    const indivDue = lookupCustomerPendingDues(custName, phone, serialNo);
    const list = getEffectiveUdhaarList();
    const pIn = normalizePhoneKey(phone);
    let famSum = 0;
    let collectorName = "";

    list.forEach((row) => {
      const amt = Number(row.amount || 0);
      if (amt <= 0) return;
      const pRow = normalizePhoneKey(row.phone);
      const isSameMember = udhaarRowMatches(row, custName, phone, serialNo);
      if (isSameMember || (pIn && pIn.length >= 7 && pRow === pIn)) {
        famSum += amt;
      }
      if (isSameMember && !collectorName && row.note && (String(row.note).includes("وصول کنندہ:") || String(row.note).includes("لے گیا"))) {
        let head = String(row.note).split("—")[0].split("|")[0].trim();
        if (head.includes("وصول کنندہ:")) head = head.split("وصول کنندہ:")[1].trim();
        collectorName = head;
      }
    });

    return {
      indivDue,
      familyDue: Math.max(indivDue, Math.round(famSum)),
      collectorName
    };
  }

  function applyAutoPrevDuesToForm() {
    if (!$("fPrevDues")) return;
    const prev = lookupCustomerPendingDues($("fName").value, $("fPhone").value, $("fSerial").value);
    $("fPrevDues").value = prev > 0 ? String(prev) : "";
    recalcBilling();
  }

  function renderUdhaarView() {
    const listBox = $("udhaarList");
    const totPill = $("udhaarTotalPill");
    if (!listBox) return;
    const q = String(($("udhaarSearch") && $("udhaarSearch").value) || "").trim().toLowerCase();
    const qPhone = normalizePhoneKey(q);
    const allDues = getEffectiveUdhaarList();
    const grandTot = allDues.reduce((acc, d) => acc + Number(d.amount || 0), 0);
    if (totPill) totPill.textContent = `کل: Rs. ${grandTot.toLocaleString()}`;

    const filtered = allDues.filter((d) => {
      if (!q) return true;
      return (
        String(d.cust_name || "").toLowerCase().includes(q) ||
        String(d.phone || "").toLowerCase().includes(q) ||
        (qPhone && normalizePhoneKey(d.phone).includes(qPhone)) ||
        matchOrderSerial(q, d.serial_no, false)
      );
    });

    listBox.innerHTML = "";
    if (!filtered.length) {
      listBox.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:18px;">کوئی واجب الادا بقایا نہیں ملا۔</div>`;
      return;
    }

    filtered.forEach((d) => {
      const card = document.createElement("div");
      card.className = "rec-item";
      const serDisp = formatSerialDisplay(d.serial_no);
      card.innerHTML = `
        <div class="rec-top">
          <span class="rec-name">${escHtml(d.cust_name || "نامعلوم")}</span>
          <span class="rec-serial" style="background:#f59e0b;">Rs. ${Number(d.amount || 0).toLocaleString()}</span>
        </div>
        <div class="rec-meta" style="margin-bottom:8px;">
          <span class="ltr">${serDisp ? escHtml(serDisp) + " • " : ""}📞 ${escHtml(d.phone || "-")}</span>
          <span>${escHtml(d.date || "")} ${d.pending_sync ? "⏳" : ""}</span>
        </div>
        ${d.note ? `<div style="font-size:12.5px; color:#cbd5e1; margin-bottom:8px;">📝 ${escHtml(d.note)}</div>` : ""}
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <button type="button" class="btn btn-green btn-u-settle" style="font-size:13.5px; padding:7px;">💵 وصولی (جمع)</button>
          <button type="button" class="btn btn-outline btn-u-wa" style="font-size:13.5px; padding:7px;">💬 بقایا یاددہانی</button>
        </div>
      `;
      card.querySelector(".btn-u-settle").onclick = async () => {
        const inp = window.prompt(`${d.cust_name} سے کتنی رقم وصول ہوئی؟ (کل بقایا: ${d.amount})`, String(d.amount));
        if (inp === null) return;
        const paid = Math.max(0, Math.round(parseFloat(inp) || 0));
        if (paid <= 0) return;
        const remAfter = Math.max(0, Number(d.amount || 0) - paid);
        const rec = {
          client_uid: `${cfg.shopCode}_UDHAAR_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          shop_code: cfg.shopCode,
          cust_name: d.cust_name || "",
          phone: d.phone || "",
          serial_no: d.serial_no || "",
          category_name: "__UDHAAR__",
          quantity: 1,
          m_by: "ماسٹر",
          measurements: {},
          designs: {
            __udhaar_action__: "settle",
            __udhaar_amount__: paid,
            __udhaar_date__: formatDisplayDateClean("")
          },
          visit_date: todayStr(),
          updated_ms: Date.now(),
          sync_status: "pending"
        };
        await window.MobileStore.putRecord(rec);
        await loadMergedData();
        renderUdhaarView();
        showToast(`✅ Rs. ${paid.toLocaleString()} وصولی درج ہو گئی!`);
        if (navigator.onLine) runSyncNow(true);
        if (d.phone && window.confirm("کیا کسٹمر کو وصولی کا شکریہ واٹس ایپ میسج بھیجنا ہے؟")) {
          const shop = cfg.shopName || SHOP_PRESETS[cfg.shopCode] || "لباسِ خاص ٹیلرز";
          const remStr = remAfter > 0 ? `Rs. ${remAfter.toLocaleString()}` : "مکمل کلیئر (صفر)";
          const msg =
            `🌸 *محترم ${d.cust_name} صاحب!*\n` +
            `السلام علیکم ورحمۃ اللہ وبرکاتہ\n\n` +
            `*${shop}* پر آپ کی طرف سے بقایا رقم کی وصولی درج کر لی گئی ہے۔\n\n` +
            `💰 *وصول شدہ رقم:* Rs. ${paid.toLocaleString()}\n` +
            `💳 *باقی ماندہ بقایا:* ${remStr}\n` +
            `📅 *تاریخ وصولی:* ${formatDisplayDateClean("")}\n\n` +
            `بروقت ادائیگی اور اعتماد کا بے حد شکریہ! جزاکم اللہ خیراً۔\n\n` +
            `*${shop}* ✨\n\n${formatPaymentFooter()}`;
          openWhatsAppUrl(formatWaNumber(d.phone), msg);
        }
      };
      card.querySelector(".btn-u-wa").onclick = () => {
        const waNum = formatWaNumber(d.phone);
        if (!waNum) {
          showToast("کسٹمر کا موبائل نمبر موجود نہیں!", true);
          return;
        }
        const shop = cfg.shopName || SHOP_PRESETS[cfg.shopCode] || "لباسِ خاص ٹیلرز";
        const dtStr = formatDisplayDateClean(d.date);
        const msg =
          `🌸 *محترم ${d.cust_name} صاحب!*\n` +
          `السلام علیکم ورحمۃ اللہ وبرکاتہ\n\n` +
          `امید ہے آپ بخیریت ہوں گے۔ *${shop}* کے کھاتہ ریکارڈ کے مطابق آپ کی طرف سابقہ بقایا رقم درج ذیل ہے:\n\n` +
          `💳 *واجب الادا بقایا:* Rs. ${Number(d.amount || 0).toLocaleString()}\n` +
          `📅 *تاریخ:* ${dtStr}\n\n` +
          `براہِ کرم سہولت کے مطابق بقایا رقم جمع کروا کر کھاتہ کلیئر فرما لیں۔\n\n` +
          `بہت شکریہ،\n` +
          `*${shop}* ✨\n\n${formatPaymentFooter()}`;
        openWhatsAppUrl(waNum, msg);
      };
      listBox.appendChild(card);
    });
  }

  function clearMeasureForm(keepCustomer = false, keepBatch = false) {
    if (!keepBatch) resetBatchSession();
    isUpdateMode = false;
    totalManuallyEdited = false;
    editingClientUid = null;
    $("measFormTitle").textContent = "➕ نیا ناپ فارم";
    if ($("measFamilyBox") && !keepCustomer) {
      $("measFamilyBox").classList.add("hidden");
    }
    if (!keepCustomer) {
      $("fName").value = "";
      $("fPhone").value = "";
      $("fSerial").value = "";
    }
    $("fQty").value = "1";
    $("fCutterNote").value = "";
    $("fTailorNote").value = "";
    if ($("fReturnDate")) $("fReturnDate").value = getDefaultReturnDateIso();
    if ($("fPrevDues")) $("fPrevDues").value = "";
    if ($("fDiscount")) $("fDiscount").value = "";
    if ($("fAdvance")) $("fAdvance").value = "";
    renderCategoryPills();
    renderCategoryFieldsAndDesigns();
    if (keepCustomer) applyAutoPrevDuesToForm();
    else recalcBilling(true);
  }

  async function saveMeasurement() {
    const custName = ($("fName").value || "").trim();
    if (!custName) {
      showToast("براہِ کرم کسٹمر کا نام درج کریں!", true);
      $("fName").focus();
      return;
    }
    if (!activeBatchId) resetBatchSession();
    const measObj = {};
    document.querySelectorAll("#measFieldsGrid input").forEach((inp) => {
      const val = formatFraction(inp.value);
      inp.value = val;
      if (val) measObj[inp.dataset.field] = val;
    });
    const desObj = {};
    document.querySelectorAll("#designFieldsGrid .design-item").forEach((item) => {
      const sel = item.querySelector("select");
      if (!sel || !sel.value) return;
      let val = sel.value.trim();
      const rInp = item.querySelector(".des-right");
      const lInp = item.querySelector(".des-left");
      const rVal = rInp ? formatFraction(rInp.value) : "";
      const lVal = lInp ? formatFraction(lInp.value) : "";
      if (rVal) val = `${rVal} ${val}`;
      if (lVal) val = `${val} ${lVal}`;
      const note = (item.dataset.note || "").trim();
      if (note) val = `${val} [${note}]`;
      desObj[sel.dataset.opt] = val;
    });
    const cNote = ($("fCutterNote").value || "").trim();
    const wNote = ($("fTailorNote").value || "").trim();
    if (cNote) desObj.__cutter_note__ = cNote;
    if (wNote) desObj.__tailor_note__ = wNote;
    desObj.quantity = String(Math.max(1, parseInt($("fQty").value || "1", 10) || 1));
    desObj.m_by = "ماسٹر";
    desObj.entry_type = isUpdateMode ? "update" : "booking";
    desObj.is_update = isUpdateMode;

    const serialNo = ($("fSerial").value || "").trim().toUpperCase();
    const finalCategory = isAutoKidsLength() ? "بچگانہ سوٹ" : currentCat;
    const retDate = isoToDdmmyy($("fReturnDate") ? $("fReturnDate").value : "") || isoToDdmmyy(getDefaultReturnDateIso());
    const parts = computeBillingParts();
    const prevDuesNum = Math.max(0, Math.round(parseFloat(($("fPrevDues") && $("fPrevDues").value) || "0") || 0));
    const discNum = Math.max(0, Math.round(parseFloat(($("fDiscount") && $("fDiscount").value) || "0") || 0));
    const totNum = Math.max(0, Math.round(parseFloat(($("fTotal") && $("fTotal").value) || "0") || 0));
    const advNum = Math.max(0, Math.round(parseFloat(($("fAdvance") && $("fAdvance").value) || "0") || 0));
    const balNum = Math.max(0, totNum - discNum - advNum);
    desObj.__return_date__ = retDate;
    desObj.__base_price__ = parts.basePrice;
    desObj.__extra_charges__ = parts.extraCharges;
    desObj.__previous_dues__ = prevDuesNum;
    desObj.__discount__ = discNum;
    desObj.__total__ = totNum;
    desObj.__advance__ = advNum;
    desObj.__balance__ = balNum;
    desObj.__batch_id__ = activeBatchId;

    const uidToSave = editingClientUid || `${cfg.shopCode}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const wasUpdate = isUpdateMode;

    const rec = {
      client_uid: uidToSave,
      shop_code: cfg.shopCode,
      cust_name: custName,
      phone: normalizePhoneKey($("fPhone").value),
      serial_no: serialNo,
      category_name: finalCategory,
      quantity: parseInt(desObj.quantity, 10),
      m_by: desObj.m_by,
      measurements: measObj,
      designs: desObj,
      return_date: retDate,
      previous_dues: prevDuesNum,
      discount: discNum,
      total: totNum,
      advance: advNum,
      balance: balNum,
      is_update: wasUpdate,
      print_requested: false,
      visit_date: todayStr(),
      updated_ms: Date.now(),
      sync_status: "pending"
    };

    const existingIdx = currentFamilyBatch.findIndex((b) => b.client_uid === rec.client_uid);
    if (existingIdx >= 0) currentFamilyBatch[existingIdx] = rec;
    else currentFamilyBatch.push(rec);

    await window.MobileStore.putRecord(rec);
    showToast("✅ ناپ محفوظ ہو گیا — پرنٹ پریویو چیک کریں!");
    clearMeasureForm(false, true);
    openPrintPreview(rec);

    // Silent background auto-sync if cloud configured & online
    if (navigator.onLine) {
      runSyncNow(true);
    }
  }

  async function runSyncNow(silent = false) {
    try {
      const res = await window.MobileStore.syncWithCloud(cfg);
      if (res.ok) {
        if (res.shopName) {
          cfg.shopName = res.shopName;
        }
        if (res.shopConfig && Object.keys(res.shopConfig).length) {
          cfg.billingConfig = {
            ...DEFAULT_BILLING_CFG,
            ...res.shopConfig,
            rates: { ...DEFAULT_BILLING_CFG.rates, ...(res.shopConfig.rates || {}) },
            extra_rates_customer: { ...DEFAULT_BILLING_CFG.extra_rates_customer, ...(res.shopConfig.extra_rates_customer || {}) }
          };
          if (res.shopConfig.shop_name) cfg.shopName = res.shopConfig.shop_name;
          if (!totalManuallyEdited && !editingClientUid) recalcBilling();
        }
        if (res.shopName || res.shopConfig) {
          saveCfg(cfg);
          applyHeader();
        }
        const msg = `سنک مکمل (${res.mode}): ↑${res.pushed} اپ لوڈ | ↓${res.pulled} ریکارڈز`;
        if ($("syncLogMsg")) $("syncLogMsg").textContent = "✅ " + msg;
        if (!silent) showToast("✅ " + msg);
      } else if (!silent) {
        $("syncLogMsg").textContent = "آف لائن محفوظ ہے (کلاؤڈ سیٹنگز درج کریں)۔";
        showToast("کلاؤڈ URL/Key سیٹ نہیں ہیں — آف لائن محفوظ ہے", true);
      }
    } catch (e) {
      if ($("syncLogMsg")) $("syncLogMsg").textContent = "⚠️ " + e.message;
      if (!silent) showToast(e.message, true);
    }
    refreshDashboard();
  }

  function populateSettingsInputs() {
    $("cfgShopName").value = cfg.shopName || "";
    $("cfgShopCode").value = cfg.shopCode || "LIBAS_E_KHAS";
    $("cfgPin").value = cfg.pin || "1234";
    $("cfgAccessToken").value = cfg.accessToken || "";
    $("cfgSbUrl").value = cfg.sbUrl || "";
    $("cfgSbKey").value = cfg.sbKey || "";
    if ($("cfgWaApp")) $("cfgWaApp").value = cfg.waApp || "w4b";
  }

  // Event Wiring
  $("btnUnlock").onclick = () => {
    const code = ($("lockShopCode").value || "LIBAS_E_KHAS").trim().toUpperCase();
    const pin = ($("lockPinInput").value || "").trim();
    if (pin !== String(cfg.pin || "1234")) {
      $("lockErr").textContent = "غلط PIN کوڈ! (ڈیفالٹ 1234 ہے)";
      return;
    }
    if (code !== cfg.shopCode) {
      cfg.shopCode = code;
      if (SHOP_PRESETS[code]) cfg.shopName = SHOP_PRESETS[code];
      saveCfg(cfg);
    }
    $("lockErr").textContent = "";
    $("lockPinInput").value = "";
    $("lockScreen").classList.add("hidden");
    $("appShell").classList.remove("hidden");
    isUnlocked = true;
    currentView = "Home";
    if (window.history && window.history.replaceState) {
      window.history.replaceState({ unlocked: true, view: "Home", detail: false }, "");
    }
    applyHeader();
    clearMeasureForm();
    refreshDashboard();
    if (navigator.onLine) runSyncNow(true);
  };

  $("btnLockApp").onclick = () => {
    isUnlocked = false;
    $("appShell").classList.add("hidden");
    $("lockScreen").classList.remove("hidden");
  };

  window.addEventListener("popstate", (e) => {
    if (!isUnlocked) return;
    const st = e.state || { unlocked: true, view: "Home", detail: false };
    if ($("noteModal") && !$("noteModal").classList.contains("hidden") && !st.noteModal) {
      $("noteModal").classList.add("hidden");
      activeNoteTargetId = null;
    }
    switchView(st.view || "Home", { fromPop: true });
    if (st.detail && activeDetailRec && (st.view || "Home") === "Search") {
      $("recordDetailCard").classList.remove("hidden");
    $("recordDetailCard").scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      $("recordDetailCard").classList.add("hidden");
    }
    if (st.statusDetail && activeStatusRec && (st.view || "Home") === "Status") {
      $("statusInspectorCard").classList.remove("hidden");
    } else if ($("statusInspectorCard")) {
      $("statusInspectorCard").classList.add("hidden");
    }
  });

  $("goNewBtn").onclick = () => { clearMeasureForm(false, false); switchView("Measure"); };
  $("goSearchBtn").onclick = () => switchView("Search");
  $("goStatusBtn").onclick = () => switchView("Status");
  if ($("goUdhaarBtn")) $("goUdhaarBtn").onclick = () => switchView("Udhaar");
  $("goSyncBtn").onclick = () => switchView("Settings");

  if ($("udhaarSearch")) $("udhaarSearch").addEventListener("input", renderUdhaarView);
  if ($("uAddName")) {
    $("uAddName").addEventListener("change", () => {
      const val = ($("uAddName").value || "").trim().toLowerCase();
      const hit = cachedMergedRecords.find((r) => String(r.cust_name || "").trim().toLowerCase() === val);
      if (hit) {
        if ($("uAddPhone") && !$("uAddPhone").value) $("uAddPhone").value = hit.phone || "";
        if ($("uAddSerial") && hit.serial_no) $("uAddSerial").value = hit.serial_no;
      }
    });
  }
  if ($("btnAddUdhaar")) {
    $("btnAddUdhaar").onclick = async () => {
      const name = ($("uAddName") && $("uAddName").value || "").trim();
      const phone = normalizePhoneKey($("uAddPhone") && $("uAddPhone").value);
      const serial = ($("uAddSerial") && $("uAddSerial").value || "").trim().toUpperCase();
      const amount = Math.max(0, Math.round(parseFloat(($("uAddAmount") && $("uAddAmount").value) || "0") || 0));
      const note = ($("uAddNote") && $("uAddNote").value || "").trim() || "موبائل ادھار اندراج";
      if (!name || amount <= 0) {
        showToast("کسٹمر کا نام اور درست رقم درج کریں!", true);
        return;
      }
      const rec = {
        client_uid: `${cfg.shopCode}_UDHAAR_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        shop_code: cfg.shopCode,
        cust_name: name,
        phone,
        serial_no: serial,
        category_name: "__UDHAAR__",
        quantity: 1,
        m_by: "ماسٹر",
        measurements: {},
        designs: {
          __udhaar_action__: "add",
          __udhaar_amount__: amount,
          __udhaar_note__: note,
          __udhaar_date__: formatDisplayDateClean("")
        },
        visit_date: todayStr(),
        updated_ms: Date.now(),
        sync_status: "pending"
      };
      await window.MobileStore.putRecord(rec);
      await loadMergedData();
      $("uAddName").value = "";
      $("uAddPhone").value = "";
      $("uAddSerial").value = "";
      $("uAddAmount").value = "";
      $("uAddNote").value = "";
      renderUdhaarView();
      showToast(`✅ Rs. ${amount.toLocaleString()} بقایا درج ہو گیا!`);
      if (navigator.onLine) runSyncNow(true);
    };
  }

  if ($("statusSearch")) {
    $("statusSearch").addEventListener("input", renderStatusCounter);
  }
  document.querySelectorAll("#statusFilterBar .status-chip").forEach((ch) => {
    ch.onclick = () => {
      statusFilterMode = ch.dataset.st || "all";
      document.querySelectorAll("#statusFilterBar .status-chip").forEach((b) => b.classList.toggle("active", b === ch));
      renderStatusCounter();
    };
  });
  $("btnCloseStatusInsp").onclick = () => {
    if (window.history && window.history.state && window.history.state.statusDetail) {
      window.history.back();
    } else {
      $("statusInspectorCard").classList.add("hidden");
    }
  };
  $("btnStatusWhatsapp").onclick = () => {
    if (activeStatusRec && !getOrderTracking(activeStatusRec).isDelivered) {
      openStatusWhatsapp(activeStatusRec);
    }
  };
  function showActionModal({ title = "تصدیق", msg = "", yesLabel = "ہاں", noLabel = "نہیں", yesClass = "btn-green" }) {
    return new Promise((resolve) => {
      const modal = $("actionModal");
      if (!modal) {
        resolve(window.confirm(msg));
        return;
      }
      $("actionModalTitle").textContent = title;
      $("actionModalMsg").textContent = msg;
      const yBtn = $("btnActionYes");
      const nBtn = $("btnActionNo");
      yBtn.textContent = yesLabel;
      nBtn.textContent = noLabel;
      yBtn.className = `btn ${yesClass}`;
      modal.classList.remove("hidden");

      const finish = (ans) => {
        modal.classList.add("hidden");
        yBtn.onclick = null;
        nBtn.onclick = null;
        modal.onclick = null;
        resolve(ans);
      };
      yBtn.onclick = () => finish(true);
      nBtn.onclick = () => finish(false);
      modal.onclick = (e) => { if (e.target === modal) finish(false); };
    });
  }

  if ($("btnStDueCancel")) {
    $("btnStDueCancel").onclick = () => {
      if ($("stAddDueBox")) $("stAddDueBox").classList.add("hidden");
    };
  }
  if ($("btnStDueSave")) {
    $("btnStDueSave").onclick = async () => {
      if (!activeStatusRec) return;
      const amount = Number($("stDueAmount").value || 0);
      if (amount <= 0) {
        showToast("براہ کرم درست بقایا رقم درج کریں!", true);
        return;
      }
      const dispSer = formatSerialDisplay(activeStatusRec.serial_no);
      const colName = ($("stDueCollector") && $("stDueCollector").value || "").trim();
      const baseNote = ($("stDueNote").value || "").trim() || `سوٹ بقایا (${dispSer || activeStatusRec.cust_name})`;
      const note = colName
        ? `کسٹمر ${activeStatusRec.cust_name} (${dispSer || "آرڈر"}) کا سوٹ ${colName} لے گیا — ${baseNote}`
        : baseNote;
      const rec = {
        client_uid: `${cfg.shopCode}_UDHAAR_ADD_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        shop_code: cfg.shopCode,
        serial_no: activeStatusRec.serial_no || "",
        cust_name: activeStatusRec.cust_name || "",
        phone: normalizePhoneKey(activeStatusRec.phone || ""),
        category_name: "__UDHAAR__",
        quantity: 1,
        m_by: "ماسٹر",
        measurements: {},
        designs: {
          __udhaar_action__: "add",
          __udhaar_amount__: Math.round(amount),
          __udhaar_note__: note,
          __udhaar_date__: todayStr()
        },
        visit_date: todayStr(),
        updated_ms: Date.now(),
        sync_status: "pending"
      };
      await window.MobileStore.putRecord(rec);
      // صفر آرڈر بقایا تاکہ دوہری گنتی نہ ہو
      activeStatusRec = {
        ...activeStatusRec,
        balance: 0,
        designs: { ...(activeStatusRec.designs || {}), __balance__: 0 }
      };
      if (activeStatusRec.serial_no) {
        await window.MobileStore.upsertCustomerSnapshots(cfg.shopCode, [activeStatusRec]);
      }
      delete counterSettledSession[String(activeStatusRec.serial_no || "").toUpperCase()];
      await loadMergedData();
      $("stAddDueBox").classList.add("hidden");
      openStatusInspector(activeStatusRec, true);
      renderUdhaarView();
      showToast(`✅ Rs. ${Math.round(amount).toLocaleString()} بقایا کھاتہ میں شامل ہو گیا!`);
      if (navigator.onLine) runSyncNow(true);
    };
  }

  if ($("btnStSettleCancel")) {
    $("btnStSettleCancel").onclick = () => {
      if ($("stSettleDueBox")) $("stSettleDueBox").classList.add("hidden");
    };
  }
  if ($("btnStSettleSave")) {
    $("btnStSettleSave").onclick = async () => {
      if (!activeStatusRec) return;
      const dueInfoBefore = lookupFamilyPendingDuesInfo(activeStatusRec.cust_name, activeStatusRec.phone, activeStatusRec.serial_no);
      const incFam = Boolean(($("stSettleFamChk") && $("stSettleFamChk").checked) || dueInfoBefore.indivDue <= 0);
      const cap = incFam ? dueInfoBefore.familyDue : dueInfoBefore.indivDue;
      const rawAmt = Number($("stSettleAmount").value || 0);
      if (rawAmt <= 0 || cap <= 0) {
        showToast("براہ کرم درست وصول شدہ رقم درج کریں!", true);
        return;
      }
      const paid = Math.min(Math.round(rawAmt), Math.round(cap));
      const rec = {
        client_uid: `${cfg.shopCode}_UDHAAR_SET_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        shop_code: cfg.shopCode,
        serial_no: activeStatusRec.serial_no || "",
        cust_name: activeStatusRec.cust_name || "",
        phone: normalizePhoneKey(activeStatusRec.phone || ""),
        category_name: "__UDHAAR__",
        quantity: 1,
        m_by: "ماسٹر",
        measurements: {},
        designs: {
          __udhaar_action__: "settle",
          __udhaar_amount__: paid,
          __udhaar_include_family__: incFam,
          __udhaar_note__: incFam ? "فیملی بقایا وصولی (اسٹیٹس کاؤنٹر)" : "وصولی (اسٹیٹس کاؤنٹر)",
          __udhaar_date__: todayStr()
        },
        visit_date: todayStr(),
        updated_ms: Date.now(),
        sync_status: "pending"
      };
      await window.MobileStore.putRecord(rec);
      await loadMergedData();
      const dueAfter = lookupFamilyPendingDuesInfo(activeStatusRec.cust_name, activeStatusRec.phone, activeStatusRec.serial_no);
      counterSettledSession[String(activeStatusRec.serial_no || "").toUpperCase()] = {
        paid,
        rem: dueAfter.indivDue,
        famRem: dueAfter.familyDue
      };
      $("stSettleDueBox").classList.add("hidden");
      openStatusInspector(activeStatusRec, true);
      renderUdhaarView();
      showToast(`✅ Rs. ${paid.toLocaleString()} بقایا وصول ہو گیا!`);
      if (navigator.onLine) runSyncNow(true);
    };
  }

  function showPartialDeliverModal(rec, trk, curOrdBal) {
    return new Promise((resolve) => {
      const modal = $("partialDeliverModal");
      if (!modal) {
        resolve(null);
        return;
      }
      const totOrd = Math.max(1, Number(trk.qtyTotal || rec.quantity || 1));
      const prevDel = Math.max(0, Number(trk.delQty || 0));
      const effReady = trk.readyToDeliver > 0 ? trk.readyToDeliver : Math.max(1, totOrd - prevDel);
      const serDisp = formatSerialDisplay(rec.serial_no);
      const cat = rec.category_name || "سوٹ";

      $("pdInfoLine").textContent = `کسٹمر: ${rec.cust_name}${serDisp ? " (" + serDisp + ")" : ""}  |  تیار: ${toUrduNumWordMobile(effReady)} ${cat} (از ${toUrduNumWordMobile(totOrd)})`;
      const qInp = $("pdQtyInput");
      const pInp = $("pdPaidInput");
      const qWrap = $("pdQtyWrap");
      const qBtnsBox = $("pdQuickBtns");
      const paidBox = $("pdPaidBox");
      const balHint = $("pdBalHint");
      const sumLine = $("pdSummaryLine");

      qInp.value = String(effReady);
      pInp.value = "0";
      if (balHint) balHint.textContent = `Order Bal: Rs. ${Math.round(curOrdBal).toLocaleString()}`;

      const pillMap = new Map();
      qBtnsBox.innerHTML = "";
      if (effReady > 1) {
        qWrap.classList.remove("hidden");
        const maxQ = Math.min(effReady, 8);
        for (let i = 1; i <= maxQ; i++) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn btn-outline";
          btn.style.fontSize = "13px";
          btn.style.padding = "7px 4px";
          btn.textContent = `${toUrduNumWordMobile(i)} (${i})` + (i === effReady ? " - تمام" : "");
          btn.onclick = () => {
            qInp.value = String(i);
            refreshPdPreview();
          };
          qBtnsBox.appendChild(btn);
          pillMap.set(i, btn);
        }
      } else {
        qWrap.classList.add("hidden");
      }

      function refreshPdPreview() {
        const nVal = parseInt(String(qInp.value || "").trim(), 10) || 0;
        pillMap.forEach((b, k) => {
          b.style.background = (k === nVal) ? "#ffd700" : "";
          b.style.color = (k === nVal) ? "#0f172a" : "";
          b.style.borderColor = (k === nVal) ? "#ffffff" : "";
        });
        if (nVal < 1 || nVal > effReady) {
          sumLine.style.color = "#f87171";
          sumLine.textContent = `براہِ کرم 1 سے ${effReady} کے درمیان تعداد درج کریں!`;
          return;
        }
        const remR = effReady - nVal;
        const remTot = Math.max(0, totOrd - (prevDel + nVal));
        const remU = Math.max(0, remTot - remR);
        if (remTot > 0 && curOrdBal > 0) {
          paidBox.classList.remove("hidden");
        } else {
          paidBox.classList.add("hidden");
        }
        const rawPaid = String(pInp.value || "").trim();
        const paidV = rawPaid === "" ? 0 : Math.max(0, Math.min(curOrdBal, Number(rawPaid) || 0));
        if (rawPaid !== "" && (Number.isNaN(Number(rawPaid)) || Number(rawPaid) < 0)) {
          sumLine.style.color = "#f87171";
          sumLine.textContent = "براہِ کرم وصولی کی درست رقم درج کریں (یا 0 رہنے دیں)!";
          return;
        }
        const parts = [`آج ڈلیوری: ${toUrduNumWordMobile(nVal)} ${cat}`];
        if (remR > 0) parts.push(`دکان پر ${toUrduNumWordMobile(remR)} تیار رہے گا`);
        if (remU > 0) parts.push(`${toUrduNumWordMobile(remU)} زیرِ تیاری`);
        else if (remTot === 0) parts.push("مکمل آرڈر ڈلیور ہو جائے گا");
        if (remTot > 0 && curOrdBal > 0 && paidV > 0) {
          const remAfter = Math.max(0, Math.round(curOrdBal - paidV));
          parts.push(`آج وصول: Rs. ${Math.round(paidV).toLocaleString()} | باقی: Rs. ${remAfter.toLocaleString()}`);
        }
        sumLine.style.color = "#86efac";
        sumLine.textContent = parts.join("  •  ");
      }

      qInp.oninput = refreshPdPreview;
      pInp.oninput = refreshPdPreview;
      refreshPdPreview();
      modal.classList.remove("hidden");

      const finish = (val) => {
        modal.classList.add("hidden");
        resolve(val);
      };
      $("btnPdConfirm").onclick = () => {
        const nVal = parseInt(String(qInp.value || "").trim(), 10) || 0;
        if (nVal < 1 || nVal > effReady) return;
        const rawPaid = String(pInp.value || "").trim();
        if (rawPaid !== "" && (Number.isNaN(Number(rawPaid)) || Number(rawPaid) < 0)) return;
        const remTot = Math.max(0, totOrd - (prevDel + nVal));
        const paidV = (remTot > 0 && curOrdBal > 0)
          ? Math.max(0, Math.min(curOrdBal, Number(rawPaid || 0) || 0))
          : 0;
        finish({ deliverNow: nVal, partialPaid: paidV, effReady, totOrd, prevDel, remSuits: remTot });
      };
      $("btnPdCancel").onclick = () => finish(null);
    });
  }

  $("btnStatusDeliver").onclick = async () => {
    if (!activeStatusRec || getOrderTracking(activeStatusRec).isDelivered) return;
    const rec = { ...activeStatusRec };
    const trk = getOrderTracking(rec);
    const dObjCur = rec.designs || {};
    const totVal = Math.round(Number(rec.total ?? dObjCur.__total__ ?? 0));
    const discVal = Math.round(Number(rec.discount ?? dObjCur.__discount__ ?? 0));
    const advCur = Math.round(Number(rec.advance ?? dObjCur.__advance__ ?? 0));
    const balCur = Math.max(0, Math.round(Number(rec.balance ?? dObjCur.__balance__ ?? Math.max(0, totVal - discVal - advCur))));

    const totOrd = Math.max(1, Number(trk.qtyTotal || rec.quantity || 1));
    const prevDel = Math.max(0, Number(trk.delQty || 0));
    const effReady = trk.readyToDeliver > 0 ? trk.readyToDeliver : Math.max(1, totOrd - prevDel);
    const isPartialModal = (effReady > 1) || (totOrd > 1 && (prevDel + effReady) < totOrd);

    let deliverNow = effReady;
    let partialPaid = 0;
    let remSuits = Math.max(0, totOrd - (prevDel + deliverNow));

    if (isPartialModal) {
      const pdRes = await showPartialDeliverModal(rec, trk, balCur);
      if (!pdRes) return;
      deliverNow = pdRes.deliverNow;
      partialPaid = pdRes.partialPaid;
      remSuits = pdRes.remSuits;
    } else {
      const confirmed = await showActionModal({
        title: "ڈلیوری تصدیق",
        msg: `کیا کسٹمر '${rec.cust_name}' کا سوٹ/آرڈر حوالے کر کے ڈلیور مارک کرنا ہے؟`,
        yesLabel: "ہاں، ڈلیور کریں 📦",
        noLabel: "منسوخ",
        yesClass: "btn-gold"
      });
      if (!confirmed) return;
    }

    if (!rec.client_uid) {
      rec.client_uid = `${cfg.shopCode}_DELIV_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    }
    const delDt = cleanDateOnly(todayStr());
    const newDelTotal = Math.min(totOrd, prevDel + deliverNow);
    const allDoneNow = (newDelTotal >= totOrd);
    const effPaidNow = (!allDoneNow && partialPaid > 0) ? Math.min(balCur, Math.round(partialPaid)) : 0;
    const newBal = allDoneNow ? 0 : Math.max(0, balCur - effPaidNow);
    const newAdv = allDoneNow
      ? (totVal > 0 ? Math.max(0, totVal - discVal) : advCur)
      : (advCur + effPaidNow);
    const remReadyNow = Math.max(0, effReady - deliverNow);

    const prevTrk = (rec.designs && rec.designs.__tracking__) || rec.tracking_status || {};
    const newTrk = {
      ...prevTrk,
      qty: totOrd,
      delivered_qty: newDelTotal,
      ready_to_deliver: allDoneNow ? 0 : remReadyNow,
      is_ready: (!allDoneNow && remReadyNow > 0),
      is_delivered: allDoneNow,
      delivered_date: delDt
    };
    const partialMeta = {
      deliverNow,
      readyTotal: effReady,
      totalQty: totOrd,
      prevDelivered: prevDel,
      partialPaid: effPaidNow,
      remSuits
    };
    rec.designs = {
      ...(rec.designs || {}),
      __tracking__: newTrk,
      __deliver_requested__: true,
      __delivered_qty__: newDelTotal,
      __partial_paid__: effPaidNow,
      __partial_deliver_meta__: partialMeta,
      __balance__: newBal,
      __advance__: newAdv
    };
    rec.tracking_status = newTrk;
    rec.delivered_qty = newDelTotal;
    rec.partial_paid = effPaidNow;
    rec.balance = newBal;
    rec.advance = newAdv;
    rec.deliver_requested = true;
    rec.updated_ms = Date.now();
    rec.sync_status = "pending";
    await window.MobileStore.putRecord(rec);
    await loadMergedData();
    activeStatusRec = rec;
    openStatusInspector(rec, true);
    showToast(allDoneNow ? "✅ آرڈر ڈلیورڈ مارک ہو گیا!" : `✅ ${toUrduNumWordMobile(deliverNow)} سوٹ ڈلیور ہو گئے (${remSuits} باقی)`);
    if (navigator.onLine) runSyncNow(true);

    if (formatWaNumber(rec.phone)) {
      const sendWa = await showActionModal({
        title: "واٹس ایپ ڈلیوری رسید",
        msg: `🎉 ${toUrduNumWordMobile(deliverNow)} ${rec.category_name || "سوٹ"} کامیابی سے کسٹمر کے حوالے ہو گئے!\n\nکیا کسٹمر '${rec.cust_name}' کو وصولی و شکریہ کا واٹس ایپ میسج بھیجنا ہے؟`,
        yesLabel: "ہاں، میسج بھیجیں 📱",
        noLabel: "صرف محفوظ کریں ✔️",
        yesClass: "btn-green"
      });
      if (sendWa) {
        openStatusWhatsapp(rec, partialMeta);
      }
      delete counterSettledSession[String(rec.serial_no || "").toUpperCase()];
    } else {
      delete counterSettledSession[String(rec.serial_no || "").toUpperCase()];
    }
  };
  $("syncStatusPill").onclick = () => runSyncNow(false);
  $("btnSyncNow").onclick = () => runSyncNow(false);
  $("btnClearForm").onclick = () => clearMeasureForm();
  $("btnSaveMeas").onclick = saveMeasurement;

  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.onclick = () => switchView(b.dataset.view);
  });

  let activeNoteTargetId = null;

  function openNoteModal(targetId, titleText) {
    const targetEl = $(targetId);
    const modal = $("noteModal");
    const ta = $("noteModalTextarea");
    if (!targetEl || !modal || !ta) return;
    activeNoteTargetId = targetId;
    if ($("noteModalTitle")) $("noteModalTitle").textContent = titleText;
    ta.value = targetEl.value || "";
    modal.classList.remove("hidden");
    if (isUnlocked && window.history && window.history.pushState && !(window.history.state && window.history.state.noteModal)) {
      window.history.pushState({ unlocked: true, view: currentView, noteModal: true }, "");
    }
    setTimeout(() => {
      ta.focus();
      const len = ta.value.length;
      ta.setSelectionRange(len, len);
    }, 30);
  }

  function closeNoteModal(saveChanges = false) {
    const modal = $("noteModal");
    const ta = $("noteModalTextarea");
    if (saveChanges && activeNoteTargetId && $(activeNoteTargetId) && ta) {
      $(activeNoteTargetId).value = ta.value.trim();
    }
    activeNoteTargetId = null;
    if (modal) modal.classList.add("hidden");
    if (window.history && window.history.state && window.history.state.noteModal) {
      window.history.back();
    }
  }

  if ($("fCutterNote")) {
    $("fCutterNote").addEventListener("click", () => openNoteModal("fCutterNote", "✂️ برائے کٹر نوٹ لکھیں"));
  }
  if ($("fTailorNote")) {
    $("fTailorNote").addEventListener("click", () => openNoteModal("fTailorNote", "🧵 برائے کاریگر نوٹ لکھیں"));
  }
  if ($("btnNoteSave")) $("btnNoteSave").onclick = () => closeNoteModal(true);
  if ($("btnNoteClose")) $("btnNoteClose").onclick = () => closeNoteModal(false);
  if ($("btnNoteClear")) {
    $("btnNoteClear").onclick = () => {
      if ($("noteModalTextarea")) {
        $("noteModalTextarea").value = "";
        $("noteModalTextarea").focus();
      }
    };
  }
  if ($("noteModal")) {
    $("noteModal").addEventListener("click", (e) => {
      if (e.target === $("noteModal")) closeNoteModal(false);
    });
  }

  $("fQty").addEventListener("input", () => recalcBilling());
  $("fQty").addEventListener("change", () => recalcBilling());
  if ($("fPrevDues")) $("fPrevDues").addEventListener("input", () => recalcBilling());
  if ($("fDiscount")) $("fDiscount").addEventListener("input", () => recalcBilling());
  $("fTotal").addEventListener("input", () => {
    totalManuallyEdited = true;
    recalcBilling();
  });
  $("fAdvance").addEventListener("input", () => recalcBilling());

  $("fName").addEventListener("change", () => applyAutoPrevDuesToForm());
  $("fPhone").addEventListener("input", () => {
    const clean = normalizePhoneKey($("fPhone").value);
    if (clean !== $("fPhone").value) $("fPhone").value = clean;
  });
  $("fPhone").addEventListener("change", () => applyAutoPrevDuesToForm());
  if ($("uAddPhone")) {
    $("uAddPhone").addEventListener("input", () => {
      const clean = normalizePhoneKey($("uAddPhone").value);
      if (clean !== $("uAddPhone").value) $("uAddPhone").value = clean;
    });
  }

  $("searchQuery").addEventListener("input", renderSearchResults);
  $("btnCloseDetail").onclick = () => {
    if (window.history && window.history.state && window.history.state.detail) {
      window.history.back();
    } else {
      $("recordDetailCard").classList.add("hidden");
    }
  };

  function loadRecordIntoUpdateForm(r, keepClientUid = false) {
    if (!r) return;
    currentCat = (r.category_name === "بچگانہ سوٹ")
      ? "سوٹ"
      : (window.TAILOR_CATEGORIES[r.category_name] ? r.category_name : "سوٹ");
    switchView("Measure");
    isUpdateMode = keepClientUid ? Boolean(r.is_update) : true;
    editingClientUid = keepClientUid ? (r.client_uid || null) : null;
    $("measFormTitle").textContent = keepClientUid ? "✏️ ناپ میں ترمیم کریں" : "✏️ پرانا ناپ اپڈیٹ (تعداد = 1)";
    $("fName").value = r.cust_name || "";
    $("fPhone").value = r.phone || "";
    $("fSerial").value = r.serial_no || "";
    $("fQty").value = keepClientUid ? String(r.quantity || 1) : "1";
    renderCategoryPills();
    renderCategoryFieldsAndDesigns(r.measurements || {}, r.designs || {});
    $("fCutterNote").value = (r.designs && r.designs.__cutter_note__) || "";
    $("fTailorNote").value = (r.designs && r.designs.__tailor_note__) || "";
    const dObj = r.designs || {};
    if (keepClientUid) {
      $("fReturnDate").value = ddmmyyToIso(r.return_date || dObj.__return_date__);
      const prevD = Number(r.previous_dues ?? dObj.__previous_dues__ ?? 0);
      const discV = Number(r.discount ?? dObj.__discount__ ?? 0);
      if ($("fPrevDues")) $("fPrevDues").value = prevD > 0 ? String(prevD) : "";
      if ($("fDiscount")) $("fDiscount").value = discV > 0 ? String(discV) : "";
      const prevTot = Number(r.total ?? dObj.__total__ ?? 0);
      totalManuallyEdited = prevTot > 0;
      if (prevTot > 0) $("fTotal").value = String(prevTot);
      $("fAdvance").value = String(Number(r.advance ?? dObj.__advance__ ?? 0) || "");
      recalcBilling(!totalManuallyEdited);
    } else {
      resetBatchSession();
      totalManuallyEdited = false;
      $("fReturnDate").value = getDefaultReturnDateIso();
      if ($("fDiscount")) $("fDiscount").value = "";
      $("fAdvance").value = "";
      applyAutoPrevDuesToForm();
      recalcBilling(true);
    }
    populateFamilyDropdown($("measFamilyBox"), $("measFamilySelect"), r, (picked) => {
      loadRecordIntoUpdateForm(picked, false);
    });
    $("recordDetailCard").classList.add("hidden");
  }

  $("btnUpdateFromRec").onclick = () => loadRecordIntoUpdateForm(activeDetailRec, false);
  $("btnDetailPreview").onclick = () => {
    if (!activeDetailRec) return;
    $("recordDetailCard").classList.add("hidden");
    openPrintPreview(activeDetailRec, false, true);
  };
  if ($("btnShareParchiImg")) {
    $("btnShareParchiImg").onclick = async () => {
      if (!activeDetailRec || !window.ParchiRenderer || !window.ParchiRenderer.renderShareSlipPngBlob) return;
      const r = activeDetailRec;
      const btn = $("btnShareParchiImg");
      const origTxt = btn.textContent;
      btn.disabled = true;
      btn.textContent = "تیاری...";
      try {
        const shopTitle = cfg.shopName || SHOP_PRESETS[cfg.shopCode] || "لباسِ خاص ٹیلرز";
        const shopPhone = (cfg.billingConfig && cfg.billingConfig.shop_phone) || "0345-9684102";
        const dispSer = formatSerialDisplay(r.serial_no) || "نیا";
        const blob = await window.ParchiRenderer.renderShareSlipPngBlob(r, { shopTitle, shopPhone, dispSerial: dispSer });
        const safeName = String(r.cust_name || "naap").replace(/[^\w\u0600-\u06FF-]+/g, "_").slice(0, 28) || "naap";
        const fileName = `slip_${dispSer || "ID"}_${safeName}.png`;
        const file = new File([blob], fileName, { type: "image/png" });

        let shared = false;
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: shopTitle,
              text: `${shopTitle} (${shopPhone}) — ${r.cust_name || ""}`
            });
            shared = true;
            showToast("✅ پرچی تصویر شیئر ہو گئی!");
          } catch (e) {
            if (e && e.name === "AbortError") {
              return;
            }
          }
        }
        if (!shared) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            try { a.remove(); URL.revokeObjectURL(url); } catch (_) {}
          }, 1000);
          showToast("✅ پرچی تصویر ڈاؤن لوڈ ہو گئی — واٹس ایپ میں اٹیچ کر کے بھیجیں!");
        }
      } catch (err) {
        showToast("تصویر بنانے میں خرابی: " + ((err && err.message) || err), true);
      } finally {
        btn.disabled = false;
        btn.textContent = origTxt;
      }
    };
  }

  $("btnSendPrintToLaptop").onclick = async () => {
    if (!activePreviewRec) return;
    const isBatch = (currentFamilyBatch.length > 1 && activePreviewRec.designs && activePreviewRec.designs.__batch_id__ === activeBatchId);
    const itemsToPrint = isBatch ? currentFamilyBatch : [activePreviewRec];
    const nowTs = Date.now();

    for (let i = 0; i < itemsToPrint.length; i++) {
      const rec = { ...itemsToPrint[i] };
      if (!rec.client_uid) {
        rec.client_uid = `${cfg.shopCode}_PRINT_${nowTs}_${i}_${Math.random().toString(36).slice(2, 5)}`;
        rec.is_update = true;
      }
      rec.designs = {
        ...(rec.designs || {}),
        __print_requested__: true,
        __print_requested_at__: nowTs,
        ...(isBatch ? { __print_batch_id__: activeBatchId } : {})
      };
      rec.print_requested = true;
      rec.updated_ms = nowTs + i;
      rec.sync_status = "pending";
      await window.MobileStore.putRecord(rec);
      itemsToPrint[i] = rec;
      if (rec.client_uid === activePreviewRec.client_uid) activePreviewRec = rec;
    }
    renderPreviewPaper(activePreviewRec);
    if (navigator.onLine) {
      await runSyncNow(true);
      showToast(isBatch ? "🖨️ فیملی / ملٹیپل پرچیاں + مشترکہ بل لیپ ٹاپ کو بھیج دی گئیں!" : "🖨️ پرنٹ کمانڈ لیپ ٹاپ کو بھیج دی گئی!");
    } else {
      showToast("آف لائن محفوظ — نیٹ/Wi-Fi پر آتے ہی لیپ ٹاپ پر پرنٹ جائے گا!");
    }
  };

  $("btnPreviewWhatsapp").onclick = () => {
    if (!activePreviewRec) return;
    const isBatch = (!previewHideBilling && currentFamilyBatch.length > 1 && activePreviewRec.designs && activePreviewRec.designs.__batch_id__ === activeBatchId);
    openWhatsappForRecord(activePreviewRec, isBatch ? currentFamilyBatch : null);
  };

  $("btnPreviewEdit").onclick = () => {
    if (activePreviewRec) loadRecordIntoUpdateForm(activePreviewRec, true);
  };

  $("btnPreviewNewSamePhone").onclick = () => {
    const samePhone = (activePreviewRec && activePreviewRec.phone) || "";
    switchView("Measure");
    clearMeasureForm(false, true);
    $("fPhone").value = samePhone;
    $("fName").focus();
  };

  $("btnPreviewHome").onclick = () => { resetBatchSession(); switchView("Home"); };

  $("btnNewItemFromRec").onclick = () => {
    if (!activeDetailRec) return;
    const r = activeDetailRec;
    switchView("Measure");
    clearMeasureForm(true, false);
    $("fName").value = r.cust_name || "";
    $("fPhone").value = r.phone || "";
    $("fSerial").value = r.serial_no || "";
    $("fQty").value = "1";
    applyAutoPrevDuesToForm();
    $("recordDetailCard").classList.add("hidden");
  };

  $("btnSaveCfg").onclick = () => {
    cfg.shopName = ($("cfgShopName").value || "").trim() || cfg.shopName;
    cfg.shopCode = ($("cfgShopCode").value || "LIBAS_E_KHAS").trim().toUpperCase();
    cfg.pin = ($("cfgPin").value || "1234").trim();
    cfg.accessToken = ($("cfgAccessToken").value || "").trim();
    cfg.sbUrl = ($("cfgSbUrl").value || "").trim();
    cfg.sbKey = ($("cfgSbKey").value || "").trim();
    cfg.waApp = $("cfgWaApp") ? ($("cfgWaApp").value || "w4b") : (cfg.waApp || "w4b");
    saveCfg(cfg);
    applyHeader();
    refreshDashboard();
    showToast("✅ سیٹنگز محفوظ ہو گئیں!");
  };

  $("btnExportJson").onclick = async () => {
    const recs = await window.MobileStore.getRecordsByShop(cfg.shopCode);
    const blob = new Blob([JSON.stringify({ shop_code: cfg.shopCode, exported_at: new Date().toISOString(), records: recs }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${cfg.shopCode}_mobile_backup.json`;
    a.click();
    showToast(`✅ ${recs.length} ریکارڈز ایکسپورٹ ہو گئے!`);
  };

  $("inpImportJson").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const obj = JSON.parse(await file.text());
      const list = Array.isArray(obj) ? obj : (obj.customers || obj.records || []);
      await window.MobileStore.upsertCustomerSnapshots(cfg.shopCode, list);
      await refreshDashboard();
      showToast(`✅ ${list.length} کسٹمر ریکارڈز امپورٹ ہو گئے!`);
    } catch (_) {
      showToast("غلط JSON فائل!", true);
    }
  };

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    $("btnInstallPwa").classList.remove("hidden");
  });

  $("btnInstallPwa").onclick = async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    $("btnInstallPwa").classList.add("hidden");
  };

  window.addEventListener("online", () => { applyHeader(); runSyncNow(true); });
  window.addEventListener("offline", () => { applyHeader(); refreshDashboard(); });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  if (window.NameSuggest && typeof window.NameSuggest.attachNameAutocomplete === "function") {
    const getKnownNames = () => {
      const seen = new Set();
      const out = [];
      (cachedMergedRecords || []).forEach((r) => {
        const n = String((r && r.cust_name) || "").trim();
        if (n && n !== "کسٹمر" && !seen.has(n)) {
          seen.add(n);
          out.push(n);
        }
      });
      return out;
    };
    window.NameSuggest.attachNameAutocomplete($("fName"), getKnownNames, () => applyAutoPrevDuesToForm());
    window.NameSuggest.attachNameAutocomplete($("uAddName"), getKnownNames);
    window.NameSuggest.attachNameAutocomplete($("stDueCollector"), getKnownNames);
  }

  applyHeader();
})();
