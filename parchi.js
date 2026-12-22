(function () {
  const ICONS_BASE = "./assets/icons/";

  const ICON_MAP = {
    "ڈبل پاکٹ ٹراؤزر": "pocket_trouser.png",
    "پاکٹ ٹراؤزر": "pocket_trouser.png",
    "ٹراؤزر": "pocket_trouser.png",
    "کالر": "999.png",
    "گول کف": "cuf1.png",
    "فرنٹ پاکٹ": "pk1.png",
    "ڈبل کف": "cuf3.png",
    "کف دو بٹن": "cuf4.png",
    "فل بین گول": "b1.png",
    "فل بین چورس": "b2.png",
    "گول کالر": "gk1.png",
    "کالر کاج": "kb1.png",
    "عام پٹی": "pt1.png",
    "نوکدار پٹی": "pt2.png",
    "گول پٹی": "pt3.png",
    "ڈبل پٹی": "pt4.png",
    "فرنچ کالر": "fk.png",
    "ہاف بین گول": "b3.png",
    "ہاف بین چورس": "b4.png",
    "2درز": "sh1.png",
    "6درز": "sh2.png",
    "دو درز": "sh1.png",
    "چھ درز": "sh2.png",
    "سائیڈ1": "sj1.png",
    "سائیڈ2": "sj2.png",
    "سائیڈ 1": "sj1.png",
    "سائیڈ 2": "sj2.png",
    "سائیڈ 1 پاکٹ": "sj1.png",
    "سائیڈ 2 پاکٹ": "sj2.png",
    "سائیڈ پاکٹ": "sj1.png",
    "گول": "d1.png",
    "چورس": "d2.png",
    "گول بازو": "gb1.png",
    "کنی بازو": "gb2.png",
    "بازو بٹن": "gb3.png",
    "ہاف بازو": "half_bazu.png",
    "کٹ کف": "cuf5.png",
    "فٹ کف چورس": "cuf2.png",
    "فٹ کف گول": "cuf1.png",
    "فٹ ڈبل کف": "cuf3.png",
    "شلوار پاکٹ": "55.png",
    "چورس کف": "cuf2.png",
    "فٹ شلوار": "sh1.png",
    "فل بر شلوار": "sh_full_bar.png",
    "بلوچی شلوار": "sh_full_bar.png",
    "کراس شلوار": "sh_cross.png",
    "سائیڈ": "sj_none.png",
    "بغیر سائیڈ پاکٹ": "sj_none.png",
    "چاک پٹی کاج نہ ہو": "chak_patti_no_kaj.png",
    "چاک پٹی کاج": "chak_patti_single_kaj.png",
    "چاک پٹی ڈبل کاج": "chak_patti_double_kaj.png",
    "پاکٹ": "pk1.png",
    "فرنٹ پاکٹ بٹن": "pk2.png",
    "چورس پاکٹ": "pk4.png",
    "چورس پاکٹ بٹن": "pk5.png",
    "مسواک پاکٹ": "pk6.png",
    "مسواک جیب": "pk6.png",
    "ڈبل فرنٹ پاکٹ": "pk7.png",
    "اندر جیب": "pk8.png",
    "نوکدار جیب": "pk9.png",
    "نوکدار پاکٹ": "pk9.png",
    "کٹ پاکٹ": "pk10.png",
    "فلیپ پاکٹ": "shirt_flap_pocket.png",
    "ڈبل فلیپ پاکٹ": "shirt_double_flap_pocket.png",
    "بغیر پاکٹ": "pk3.png",
    "کندھے پر شولڈر": "shoulder_epaulets.png",
    "ایک کندھے پر بٹن": "preview_shoulder_1.png",
    "دونوں کندھے پر بٹن": "preview_shoulder_2.png",
    "کندھے شولڈر": "shoulder_epaulets.png",
    "وردی": "vardi_uniform.png",
    "ڈبل فلاب اور کندھے پر شولڈر": "vardi_uniform.png",
    "ڈبل فلاب": "shirt_double_flap_pocket.png",
    "سادہ پٹی": "kameez_plain_patti.png",
    "انگلش پٹی": "shirt_english_patti.png",
    "کرتا": "kurta_darz.png",
    "عام کرتا": "kurta_darz.png",
    "سموسے والا کرتا": "kurta_samosa.png",
    "سموسہ کرتا": "kurta_samosa.png",
    "قاسمی گلا": "qasmi_gala.png",
    "مغزی والا گلا": "magzi_gala.png",
    "لوپس والا گلا": "loop_gala.png",
    "لوپ گلا": "loop_gala.png",
    "بیک پلیٹ": "back_pleat.png",
    "گلا بند": "w_bain_gala.png",
    "گلا بین": "w_bain_gala.png",
    "بین گلا": "w_bain_gala.png",
    "وی گلا": "v_gala.png",
    "وی گلا واسکٹ": "w_v_gala.png",
    "گول گلا": "w_gol_gala.png",
    "تھری پیس یو": "w_u_pointed.png",
    "یو گلا نوکدار دامن": "w_u_pointed.png",
    "یو گلا نوکدار": "w_u_pointed.png",
    "یو گلا": "w_u_gala.png",
    "شال کالر واسکٹ": "w_shawl_collar.png",
    "شال کالر": "w_shawl_collar.png",
    "کوٹ کالر واسکٹ": "w_coat_collar.png",
    "کوٹ کالر": "w_coat_collar.png",
    "کالر واسکٹ": "w_coat_collar.png",
    "ڈبل بریسٹ": "w_cross_bain.png",
    "کراس پٹی واسکٹ": "w_cross_bain.png",
    "کراس پٹی": "w_cross_bain.png",
    "پرنس واسکٹ": "w_cross_bain.png",
    "انگرکھا واسکٹ": "w_angrakha.png",
    "انگرکھا": "w_angrakha.png",
    "فلیپ پاکٹ واسکٹ": "w_flap_pocket.png",
    "فلیپ واسکٹ": "w_flap_pocket.png",
    "پیچ پاکٹ": "w_patch_pocket.png",
    "پیچ پاکٹ واسکٹ": "w_patch_pocket.png",
    "بون پاکٹ": "bone_pocket.png",
    "کراس بون پاکٹ": "cross_bone_pocket.png",
    "2 کراس زپ": "two_cross_zip.png",
    "دو کراس زپ": "two_cross_zip.png",
    "4 پاکٹ زپ": "four_pocket_zip.png",
    "چار پاکٹ زپ": "four_pocket_zip.png",
    "بند والٹ": "band_welt.png",
    "بند والٹ پاکٹ": "band_welt.png",
    "کندھے میں پاکٹ": "shoulder_pocket.png",
    "کندھا پاکٹ": "shoulder_pocket.png",
    "تھری پیس وی": "w_three_piece.png",
    "تھری پیس واسکٹ": "w_three_piece.png",
    "تھری پیس": "w_three_piece.png",
    "گول دامن": "w_gol_daman.png",
    "ایک بٹن": "coat_1_button.png",
    "دو بٹن": "coat_2_button.png",
    "تین بٹن": "coat_3_button.png",
    "شال ایک بٹن": "coat_shawl_1_button.png",
    "شال دو بٹن": "coat_shawl_2_button.png",
    "شال تین بٹن": "coat_shawl_3_button.png",
    "ڈبل بریسٹ کوٹ": "coat_double_breast.png",
    "پرنس کوٹ": "coat_prince.png",
    "شیروانی": "coat_sherwani.png",
    "سادہ فرنٹ": "pant_plain_front.png",
    "سنگل پلیٹ": "pant_single_pleat.png",
    "ڈبل پلیٹ": "pant_double_pleat.png",
    "کرلی پلیٹ": "pant_karli_pleat.png",
    "کر لی پلیٹ": "pant_karli_pleat.png"
  };

  const IGNORED_KEYS = new Set([
    "entry_type", "is_update", "update", "booking", "quantity", "qty", "m_by",
    "return_date", "return", "delivery_date", "delivery", "book_number", "date", "visit_date",
    "booking_date", "base_price", "extra_charges", "fabric_price", "previous_dues", "discount",
    "total_amount", "advance_amount", "balance_amount", "price", "advance", "balance", "total",
    "phone", "name", "serial_no", "category", "status"
  ]);

  function esc(val) {
    return String(val || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normLegacyText(val) {
    return String(val || "")
      .replace(/(?<!\d)6\s*درز/g, "چھ درز")
      .replace(/(?<!\d)2\s*درز/g, "دو درز");
  }

  function splitNote(val) {
    const s = normLegacyText(String(val || "").trim());
    const m = s.match(/\s*\[([^\[\]]+)\]\s*$/);
    if (m) {
      return [s.slice(0, m.start()).trim(), m[1].trim()];
    }
    return [s, ""];
  }

  function fmtFrac(raw) {
    let s = String(raw || "").trim();
    if (!s) return "";
    s = s.replace(/(^|\s)0?\.50?(?!\d)/g, "$1½")
      .replace(/(^|\s)0?\.25(?!\d)/g, "$1¼")
      .replace(/(^|\s)0?\.75(?!\d)/g, "$1¾")
      .replace(/(\d+)\s*\.50?(?!\d)/g, "$1 ½")
      .replace(/(\d+)\s*\.25(?!\d)/g, "$1 ¼")
      .replace(/(\d+)\s*\.75(?!\d)/g, "$1 ¾")
      .replace(/1\/2/g, "½").replace(/1\/4/g, "¼").replace(/3\/4/g, "¾");
    return s.replace(/\s+/g, " ").trim();
  }

  function parseDesignText(rawVal) {
    const [sRaw] = splitNote(rawVal);
    if (!sRaw || ["منتخب کریں", "no", "None", ""].includes(sRaw)) return ["", "", ""];
    const low = sRaw.toLowerCase();
    if (["booking", "is_update", "entry_type"].some((x) => low.includes(x)) || ["true", "false", "update"].includes(low)) {
      return ["", "", ""];
    }
    let s = sRaw.replace(/[\u200e\u200f\u202a\u202b\u202c]/g, "").trim();
    if (ICON_MAP[s] || ICON_MAP[s.replace(/\s+/g, "")]) {
      return [s, "", ""];
    }
    let rightNum = "";
    let leftNum = "";
    const pre = s.match(/^([\d.\s\u00bd\u00bc\u00be/x*]+)/i);
    if (pre && /[\d\u00bd\u00bc\u00be]/.test(pre[1])) {
      const rem = s.slice(pre[0].length).trim();
      if (rem && (ICON_MAP[rem] || rem.length >= 2)) {
        rightNum = pre[1].trim();
        s = rem;
      }
    }
    if (ICON_MAP[s] || ICON_MAP[s.replace(/\s+/g, "")]) {
      return [s, fmtFrac(rightNum), ""];
    }
    const suf = s.match(/([\d.\s\u00bd\u00bc\u00be/x*]+)$/i);
    if (suf && /[\d\u00bd\u00bc\u00be]/.test(suf[1])) {
      const rem = s.slice(0, suf.index).trim();
      if (rem && (ICON_MAP[rem] || rem.length >= 2)) {
        leftNum = suf[1].trim();
        s = rem;
      }
    }
    if (/[x*]/i.test(rightNum) && !leftNum) {
      const parts = rightNum.split(/[x*]/i);
      if (parts.length === 2) {
        rightNum = fmtFrac(parts[0]);
        leftNum = fmtFrac(parts[1]);
      } else {
        rightNum = fmtFrac(rightNum);
      }
    } else {
      rightNum = fmtFrac(rightNum);
    }
    leftNum = fmtFrac(leftNum);
    return [s.replace(/^[\s:\-_/|]+|[\s:\-_/|]+$/g, ""), rightNum, leftNum];
  }

  function getDesignRowAndCol(itemKey, dispVal, catStr) {
    const cat = String(catStr || "");
    const k = String(itemKey || "").replace("_sec", "").trim();
    const v = String(dispVal || "").trim();
    const kl = k.toLowerCase();
    const vl = v.toLowerCase();
    if (IGNORED_KEYS.has(kl) || ["entry_type", "is_update", "update", "booking"].some((x) => kl.includes(x)) ||
      kl.startsWith("entry_") || kl.startsWith("is_") || ["booking", "update", "true", "false"].some((x) => vl.includes(x))) {
      return [-1, -1];
    }

    if (cat.includes("پینٹ")) {
      if (["فرنٹ پلیٹس", "فرنٹ"].includes(k) || ["سادہ فرنٹ", "سنگل پلیٹ", "ڈبل پلیٹ", "کرلی پلیٹ", "کر لی پلیٹ"].some((x) => v.includes(x))) return [0, 0];
      if (["سائیڈ پاکٹ", "سائیڈ"].includes(k) || ["کراس پاکٹ", "سیدھی پاکٹ", "جینز پاکٹ"].some((x) => v.includes(x))) return [0, 1];
      if (["بیک پاکٹ", "بیک"].includes(k) || v.includes("بیک")) return [0, 2];
      if (["باٹم انداز", "باٹم"].includes(k) || ["باٹم", "ٹرن اپ"].some((x) => v.includes(x))) return [1, 0];
      if (["بیلٹ لوپس", "بیلٹ", "لوپ"].includes(k) || ["لوپ", "گرپ"].some((x) => v.includes(x))) return [1, 1];
      if (["واچ پاکٹ", "واچ"].includes(k) || v.includes("واچ")) return [1, 2];
      if (k === "اضافی" || ["ہک اور بٹن", "اندرونی گرپ"].some((x) => v.includes(x))) return [2, 0];
      return [2, 1];
    }

    if (cat.includes("واسکٹ")) {
      if (k === "سٹائل" || ["گلا", "بین", "کالر", "ڈبل بریسٹ", "انگرکھا", "تھری پیس", "یو"].some((x) => v.includes(x))) return [0, 0];
      if (k === "پاکٹ" || ["بون", "زپ", "والٹ"].some((x) => v.includes(x))) return [0, 1];
      if (k === "بٹن" || v.includes("بٹن")) return [0, 2];
      if (k === "اضافی" || ["دامن", "درز", "چاک"].some((x) => v.includes(x))) return [1, 0];
      return [1, 1];
    }

    if (cat.includes("کوٹ")) {
      if (k === "سٹائل" || ["ایک بٹن", "دو بٹن", "تین بٹن", "شال ایک بٹن", "شال دو بٹن", "شال تین بٹن", "ڈبل بریسٹ", "پرنس کوٹ", "شیروانی"].some((x) => v.includes(x))) return [0, 0];
      if (k === "چاک" || v.includes("چاک")) return [0, 1];
      if (k === "پاکٹ" || ["فلیپ", "کراس", "موبائل", "لوپ"].some((x) => v.includes(x))) return [0, 2];
      if (k === "بٹن" || ["بازو", "اوورلیپ", "فینسی", "بٹن"].some((x) => v.includes(x))) return [1, 0];
      return [1, 1];
    }

    if (["گلا", "کالر"].includes(k)) return [0, 0];
    if (k === "پٹی") return [0, 1];
    if (["F پاکٹ", "پاکٹ", "فرنٹ پاکٹ"].includes(k)) return [0, 2];
    if (k === "کف") return [1, 0];
    if (k === "دامن") return [1, 1];
    if (["S پاکٹ", "سائیڈ پاکٹ", "فٹنگ"].includes(k)) return [1, 2];
    if (k === "سلائی") return [2, 0];
    if (k === "شلوار") return [2, 1];
    if (["SH پاکٹ", "شلوار پاکٹ"].includes(k)) return [2, 2];
    if (k === "اضافی") return [3, 0];
    if (["چاک پٹی", "چکپٹی"].includes(k)) return [3, 1];
    if (k === "بٹن") return [3, 2];

    if (v.includes("شلوار پاکٹ")) return [2, 2];
    if (["شلوار", "ٹراؤزر", "2درز", "6درز", "دو درز", "چھ درز", "کراس شلوار", "فٹ شلوار", "فل بر شلوار"].some((s) => v.includes(s))) return [2, 1];
    if (["چاک پٹی", "چکپٹی"].some((s) => v.includes(s))) return [3, 1];
    if (v.includes("پٹی")) return [0, 1];
    if (["قاسمی", "مغزی", "لوپ", "کالر", "بین", "گلا"].some((s) => v.includes(s))) return [0, 0];
    if (["کف", "بازو"].some((s) => v.includes(s))) return [1, 0];
    if (v.includes("سائیڈ")) return [1, 2];
    if (v === "گول" || v === "چورس") return [1, 1];
    if (["کندھے پر شولڈر", "وردی", "ڈبل فلاب", "بیک پلیٹ", "سائیڈ کٹ", "کرتا", "سموسے والا کرتا", "سموسہ کرتا", "عام کرتا", "ایک کندھے پر بٹن", "دونوں کندھے پر بٹن", "جیب بغیر لیبل", "بغیر لیبل"].some((s) => v.includes(s))) return [3, 0];
    if (["سلائی", "دھاگہ", "فاصلہ", "ٹانکہ"].some((s) => v.includes(s))) return [2, 0];
    if (["بٹن", "کاج"].some((s) => v.includes(s))) return [3, 2];
    if (v.includes("پاکٹ") || v.includes("جیب")) return [0, 2];

    return [0, 0];
  }

  function getDesignIconFile(itemKey, txt, catStr) {
    const t = String(txt || "").trim();
    const kClean = String(itemKey || "").replace("_sec", "").trim();
    const cat = String(catStr || "");
    if (!t || t.includes("جیب بغیر لیبل") || t.includes("بغیر لیبل")) return "";

    if (cat.includes("کوٹ")) {
      if (t.includes("ڈبل بریسٹ")) return "coat_double_breast.png";
      if (t.includes("شال")) {
        if (t.includes("1") || t.includes("ایک")) return "coat_shawl_1_button.png";
        if (t.includes("2") || t.includes("دو")) return "coat_shawl_2_button.png";
        if (t.includes("3") || t.includes("تین")) return "coat_shawl_3_button.png";
      }
    }
    if (cat.includes("واسکٹ") || (kClean === "سٹائل" && ["فلیپ", "پیچ", "انگرکھا", "تھری پیس", "یو گلا", "وی گلا", "گلا بند"].some((x) => t.includes(x)))) {
      if (t.includes("فلیپ")) return "w_flap_pocket.png";
      if (t.includes("پیچ")) return "w_patch_pocket.png";
      if (t.includes("گول دامن")) return "w_gol_daman.png";
    }
    if (t.includes("وی گلا")) {
      if (cat.includes("واسکٹ") || cat.includes("کوٹ") || kClean === "سٹائل") return "w_v_gala.png";
      return "v_gala.png";
    }
    if (t.includes("سموسے والا کرتا") || t.includes("سموسہ کرتا")) return "kurta_samosa.png";
    if (t.includes("عام کرتا") || t.includes("کرتا")) return "kurta_darz.png";
    if (["ڈبل پاکٹ ٹراؤزر", "پاکٹ ٹراؤزر", "ٹراؤزر"].some((x) => t.includes(x))) return "pocket_trouser.png";
    if (t.includes("شلوار پاکٹ") || ["SH پاکٹ", "شلوار پاکٹ"].includes(kClean)) return "55.png";
    if (t.includes("چکپٹی ڈبل ٹچ") || t.includes("چاک پٹی ڈبل ٹچ")) return "chak_patti_double_kaj.png";
    if (t.includes("چکپٹی کاج نہیں کرنا") || t.includes("چاک پٹی کاج نہیں کرنا")) return "chak_patti_no_kaj.png";

    if (ICON_MAP[t]) return ICON_MAP[t];
    const noSp = t.replace(/\s+/g, "");
    if (ICON_MAP[noSp]) return ICON_MAP[noSp];

    const keys = Object.keys(ICON_MAP).sort((a, b) => b.length - a.length);
    for (const mk of keys) {
      if (!t.includes(mk)) continue;
      if (cat.includes("پینٹ") && (mk === "پاکٹ" || mk === "جیب")) continue;
      const escaped = mk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`(?:^|\\s|[^\\w\\u0600-\\u06FF])${escaped}(?:$|\\s|[^\\w\\u0600-\\u06FF])`);
      if (re.test(t)) return ICON_MAP[mk];
    }
    return "";
  }

  function buildGridData(desObj, catStr) {
    const rawItems = [];
    const seen = new Set();
    Object.entries(desObj || {}).forEach(([k, v]) => {
      const ks = String(k || "").trim();
      const vs = String(v || "").trim();
      const kl = ks.toLowerCase();
      if (ks.startsWith("_") || IGNORED_KEYS.has(kl)) return;
      if (["entry_", "is_", "booking", "update"].some((x) => kl.includes(x))) return;
      if (["true", "false", "booking", "update"].some((x) => vs.toLowerCase().includes(x))) return;
      if (["برائے", "کاریگر", "کٹر", "note", "cutter", "worker"].some((w) => ks.includes(w) || vs.includes(w))) return;
      if (["منتخب کریں", "no", "None", ""].includes(vs)) return;

      if (vs.includes(",")) {
        vs.split(",").map((s) => s.trim()).filter(Boolean).forEach((sv) => {
          if (!seen.has(sv)) {
            seen.add(sv);
            rawItems.push([ks, sv]);
          }
        });
      } else {
        const disp = vs !== ks ? vs : ks;
        if (!seen.has(disp)) {
          seen.add(disp);
          rawItems.push([ks, disp]);
        }
      }
    });

    const slots = {};
    const cat = String(catStr || "");
    rawItems.forEach(([ik, dv]) => {
      const [baseDisp, itemNote] = splitNote(dv);
      const [rIdx, cIdx] = getDesignRowAndCol(ik, baseDisp || dv, cat);
      if (rIdx < 0 || cIdx < 0) return;
      const [cleanU, rNum, lNum] = parseDesignText(dv);
      const txtForIcon = cleanU || baseDisp;
      let iconFile = getDesignIconFile(ik, txtForIcon, cat);
      if (cat.includes("پینٹ")) {
        const pfKeys = ["سادہ فرنٹ", "سنگل پلیٹ", "ڈبل پلیٹ", "کرلی پلیٹ", "کر لی پلیٹ"];
        if (ik.replace("_sec", "") !== "فرنٹ پلیٹس" && ![cleanU, txtForIcon, ik].some((x) => pfKeys.some((pk) => String(x).includes(pk)))) {
          iconFile = "";
        }
      } else if (cat.includes("کوٹ")) {
        const coatAllowed = ["ایک بٹن", "دو بٹن", "تین بٹن", "شال ایک بٹن", "شال دو بٹن", "شال تین بٹن", "ڈبل بریسٹ", "پرنس کوٹ", "شیروانی", "کراس بون پاکٹ"];
        if (![cleanU, txtForIcon, ik].some((st) => coatAllowed.some((ck) => String(st).includes(ck)))) {
          iconFile = "";
        }
      }
      const key = `${rIdx},${cIdx}`;
      if (!slots[key]) slots[key] = [];
      slots[key].push({ txt: txtForIcon, iconFile, rightNum: rNum, leftNum: lNum, note: itemNote, rIdx, cIdx });
    });
    return slots;
  }

  function renderParchiHtml(rec, opts = {}) {
    const shopTitle = opts.shopTitle || "لباسِ خاص ٹیلرز";
    const dispSer = opts.dispSerial || rec.serial_no || "نیا";
    const bookDate = opts.bookingDate || "-";
    const dObj = rec.designs || {};
    const retDate = opts.returnDate || rec.return_date || dObj.__return_date__ || dObj.return_date || "-";
    const cat = String(rec.category_name || "سوٹ").trim() || "سوٹ";
    const qty = rec.quantity || dObj.quantity || 1;
    const mBy = rec.m_by || dObj.m_by || "ماسٹر";

    // Ordered Measurements (right side panel)
    const baseCat = cat.includes("بچگانہ") || cat === "شلوار قمیض" ? "سوٹ" : cat;
    const catDef = (window.TAILOR_CATEGORIES && (window.TAILOR_CATEGORIES[cat] || window.TAILOR_CATEGORIES[baseCat] || window.TAILOR_CATEGORIES["سوٹ"]));
    const baseFields = (catDef && catDef.fields) || [];
    const meas = rec.measurements || {};
    const orderedKeys = [];
    baseFields.forEach((f) => orderedKeys.push(f));
    Object.keys(meas).forEach((k) => {
      if (String(k).trim() && !orderedKeys.includes(k) && String(meas[k] || "").trim()) orderedKeys.push(k);
    });
    const minRows = Math.max(orderedKeys.length, 7);
    let mRows = "";
    for (let i = 0; i < minRows; i++) {
      const k = orderedKeys[i] || "";
      const v = k ? String(meas[k] || "").trim() : "";
      if (k) {
        mRows += `<tr><td class="pk-m-val-td"><div class="pk-m-val">${esc(v)}</div></td><td class="pk-m-key" dir="rtl">${esc(k)} :</td></tr>`;
      } else {
        mRows += `<tr><td class="pk-m-val-td"><div class="pk-m-val-dummy">&nbsp;</div></td><td class="pk-m-key">&nbsp;</td></tr>`;
      }
    }

    // Design 4x3 Icons Grid (left side panel)
    const gridData = buildGridData(dObj, cat);
    const maxR = Math.max(2, ...Object.keys(gridData).map((k) => parseInt(k.split(",")[0], 10)));
    let sRows = "";
    for (let r = 0; r <= maxR; r++) {
      sRows += "<tr>";
      for (let c = 0; c < 3; c++) {
        const items = gridData[`${r},${c}`] || [];
        const isMulti = items.length > 1;
        let inner = "";
        items.forEach((it) => {
          const bName = (it.iconFile || "").toLowerCase();
          const isWStyle = it.iconFile && (cat.includes("واسکٹ") || cat.includes("کوٹ")) && (
            (r === 0 && c === 0) ||
            ["w_bain", "w_v_", "w_gol_gala", "w_u_", "w_three", "w_coat_collar", "w_shawl", "w_angrakha", "w_cross", "coat_1", "coat_2", "coat_3", "coat_shawl", "coat_double", "coat_prince", "coat_sherwani"].some((x) => bName.includes(x))
          );
          const isPStyle = it.iconFile && cat.includes("پینٹ") && (
            (r === 0 && c === 0) ||
            ["pant_plain_front", "pant_single_pleat", "pant_double_pleat", "pant_karli_pleat"].some((x) => bName.includes(x))
          );
          let szStyle = "width:28px; height:28px;";
          if (isWStyle) szStyle = "width:66px; height:76px;";
          else if (isPStyle) szStyle = "width:42px; height:84px;";
          else if (isMulti) szStyle = (it.rightNum || it.leftNum) ? "width:21px; height:21px;" : "width:24px; height:24px;";

          const imgTag = it.iconFile ? `<img src="${ICONS_BASE}${encodeURIComponent(it.iconFile)}" class="pk-icon-img" style="${szStyle}" alt="${esc(it.txt)}" />` : "";
          const rn = it.rightNum ? esc(it.rightNum).replace(/[/#_]/g, "<br>") : "";
          const ln = it.leftNum ? esc(it.leftNum).replace(/[/#_]/g, "<br>") : "";
          const rowContent = (rn || ln)
            ? `<div class="pk-icon-num-row"><div class="pk-num">${ln}</div>${imgTag}<div class="pk-num">${rn}</div></div>`
            : imgTag;
          const noteHtml = it.note ? `<div class="pk-item-note">${esc(it.note)}</div>` : "";
          inner += `<div class="pk-item-box"><div class="pk-icon-txt">${esc(it.txt)}</div>${rowContent}${noteHtml}</div>`;
        });
        sRows += isMulti
          ? `<td class="pk-icon-cell pk-icon-cell-multi"><div class="pk-cell-multi">${inner}</div></td>`
          : `<td class="pk-icon-cell">${inner}</td>`;
      }
      sRows += "</tr>";
    }

    const cNote = String(dObj.__cutter_note__ || "").trim();
    const wNote = String(dObj.__tailor_note__ || "").trim();
    const trk = rec.tracking_status || dObj.__tracking__ || null;
    const cutterTag = (trk && trk.cutter) ? ` <span style="color:#1e3a8a;">(${esc(trk.cutter)}${trk.cutting_status ? " — " + esc(trk.cutting_status) : ""})</span>` : "";
    const karigarTag = (trk && trk.karigar) ? ` <span style="color:#1e3a8a;">(${esc(trk.karigar)}${trk.stitching_status ? " — " + esc(trk.stitching_status) : ""})</span>` : "";
    const cNoteHtml = cNote ? esc(cNote).replace(/\r?\n/g, "<br>") : "—";
    const wNoteHtml = wNote ? esc(wNote).replace(/\r?\n/g, "<br>") : "—";
    const notesBlock = `<div class="pk-worker-notes">
      <div><b>برائے کٹر:</b> ${cNoteHtml}${cutterTag}</div>
      <div><b>برائے کاریگر:</b> ${wNoteHtml}${karigarTag}</div>
    </div>`;

    return `
      <div class="tk-parchi">
        <div class="pk-hdr" dir="ltr">
          <div class="pk-title-en">LIBAS E KHAS</div>
          <div class="pk-title-ur" dir="rtl">${esc(shopTitle)}</div>
        </div>
        <table class="pk-info-tbl" dir="rtl">
          <tr>
            <td style="width:40%; text-align:right;"><span class="pk-lbl">نام :</span> <span class="pk-val">${esc(rec.cust_name)}</span></td>
            <td style="width:30%; text-align:center;"><span class="pk-lbl">سیریل :</span> <span class="pk-val" dir="ltr">${esc(dispSer)}</span></td>
            <td style="width:30%; text-align:left;"><span class="pk-lbl">${esc(cat)} :</span> <span class="pk-val" dir="ltr">${esc(qty)}</span></td>
          </tr>
          <tr>
            <td style="text-align:right;"><span class="pk-lbl">بکنگ :</span> <span class="pk-val" dir="ltr">${esc(bookDate)}</span></td>
            <td style="text-align:center;"><span class="pk-lbl">واپسی :</span> <span class="pk-val" dir="ltr">${esc(retDate)}</span></td>
            <td style="text-align:left;"><span class="pk-lbl">ناپ : ${esc(mBy)}</span></td>
          </tr>
        </table>
        <div class="pk-main-area" dir="ltr">
          <div class="pk-icons-panel">
            <img src="./assets/collar_watermark.png" class="pk-watermark-img" alt="" />
            <table class="pk-icon-table" dir="ltr">${sRows}</table>
            ${notesBlock}
          </div>
          <div class="pk-meas-panel">
            <table class="pk-m-table" dir="ltr">${mRows}</table>
          </div>
        </div>
      </div>
    `;
  }

  async function renderShareSlipPngBlob(rec, opts = {}) {
    const shopTitle = String(opts.shopTitle || "لباسِ خاص ٹیلرز").trim();
    const shopPhone = String(opts.shopPhone || "0345-9684102").trim();
    const dispSer = String(opts.dispSerial || rec.serial_no || "نیا").trim();
    const dObj = rec.designs || {};
    const cat = String(rec.category_name || "سوٹ").trim() || "سوٹ";
    const qty = String(rec.quantity || dObj.quantity || 1);

    const baseCat = cat.includes("بچگانہ") || cat === "شلوار قمیض" ? "سوٹ" : cat;
    const catDef = window.TAILOR_CATEGORIES && (window.TAILOR_CATEGORIES[cat] || window.TAILOR_CATEGORIES[baseCat] || window.TAILOR_CATEGORIES["سوٹ"]);
    const baseFields = (catDef && catDef.fields) || [];
    const meas = rec.measurements || {};
    const orderedKeys = [];
    baseFields.forEach((f) => orderedKeys.push(f));
    Object.keys(meas).forEach((k) => {
      if (String(k).trim() && !orderedKeys.includes(k) && String(meas[k] || "").trim()) orderedKeys.push(k);
    });
    const measRowsCount = Math.max(orderedKeys.length, 7);

    const gridData = buildGridData(dObj, cat);
    const maxR = Math.max(2, ...Object.keys(gridData).map((k) => parseInt(k.split(",")[0], 10)));
    const gridRowsCount = maxR + 1;

    // Preload icon images & optional personal logo watermark cleanly with timeout fallback
    const iconCache = {};
    const iconFiles = new Set();
    Object.values(gridData).forEach((arr) => (arr || []).forEach((it) => { if (it.iconFile) iconFiles.add(it.iconFile); }));
    let wmImg = null;
    await Promise.all([
      ...Array.from(iconFiles).map((fName) => new Promise((resolve) => {
        const img = new Image();
        let done = false;
        const fin = () => { if (!done) { done = true; resolve(); } };
        const tm = setTimeout(fin, 1800);
        img.onload = () => { clearTimeout(tm); iconCache[fName] = img; fin(); };
        img.onerror = () => { clearTimeout(tm); fin(); };
        img.src = ICONS_BASE + encodeURIComponent(fName);
      })),
      new Promise((resolve) => {
        const img = new Image();
        let done = false;
        const fin = () => { if (!done) { done = true; resolve(); } };
        const tm = setTimeout(fin, 1200);
        img.onload = () => { clearTimeout(tm); wmImg = img; fin(); };
        img.onerror = () => { clearTimeout(tm); fin(); };
        img.src = "./assets/collar_watermark.png";
      }),
    ]);

    const cNote = String(dObj.__cutter_note__ || "").trim();
    const wNote = String(dObj.__tailor_note__ || "").trim();
    const W = 760;
    const pad = 18;
    const hdrH = 148;
    const footH = 26;
    const measColW = 240;
    const gapCols = 10;
    const gridWEst = (W - pad - 10 - measColW) - gapCols - (pad + 10);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const noteFont = 'bold 17px "Jameel Noori Nastaleeq", Arial, sans-serif';
    ctx.font = noteFont;
    const wrapNoteLine = (prefix, rawTxt) => {
      const out = [];
      const maxW = gridWEst - 20;
      const paras = String(rawTxt || "").split(/\r?\n/);
      paras.forEach((p, idxP) => {
        const clean = p.trim();
        if (!clean && idxP > 0) return;
        const words = (idxP === 0 ? `${prefix} ${clean}` : clean).split(/\s+/).filter(Boolean);
        let cur = "";
        for (const wd of words) {
          const cand = cur ? `${cur} ${wd}` : wd;
          if (cur && ctx.measureText(cand).width > maxW) {
            out.push(cur);
            cur = wd;
          } else {
            cur = cand;
          }
        }
        if (cur) out.push(cur);
      });
      return out;
    };
    const noteLines = [];
    if (cNote) noteLines.push(...wrapNoteLine("برائے کٹر:", cNote));
    if (wNote) noteLines.push(...wrapNoteLine("برائے کاریگر:", wNote));
    const notesBoxH = noteLines.length ? (noteLines.length * 25 + 14) : 0;

    const rowHMeas = 44;
    const rowHGrid = 124;
    const bodyH = Math.max(measRowsCount * rowHMeas + 24, gridRowsCount * rowHGrid + notesBoxH + 16);
    const H = pad * 2 + hdrH + bodyH + footH;

    canvas.width = W;
    canvas.height = H;

    // White sheet background & crisp border
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

    // Header row: LIBAS E KHAS (left) & Shop Urdu Title (right)
    const innerL = pad + 14;
    const innerR = W - pad - 14;
    ctx.fillStyle = "#000000";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = "900 28px Arial, sans-serif";
    ctx.fillText("LIBAS E KHAS", innerL, pad + 32);

    ctx.textAlign = "right";
    ctx.font = 'bold 34px "Jameel Noori Nastaleeq", "Noto Nastaliq Urdu", Arial, sans-serif';
    ctx.fillText(shopTitle, innerR, pad + 30);

    // Divider 1
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, pad + 60);
    ctx.lineTo(W - pad, pad + 60);
    ctx.stroke();

    // Shop Phone Bar (no booking/return dates)
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(innerL, pad + 68, innerR - innerL, 30);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(innerL, pad + 68, innerR - innerL, 30);
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.font = "bold 17px Arial, sans-serif";
    ctx.fillText(`WhatsApp / Call: ${shopPhone}`, W / 2, pad + 83);

    // Customer Info row: Name, Serial, Category(Qty)
    const infoY = pad + 124;
    ctx.fillStyle = "#000000";
    ctx.textAlign = "right";
    ctx.font = 'bold 22px "Jameel Noori Nastaleeq", Arial, sans-serif';
    ctx.fillText(`نام: ${String(rec.cust_name || "").trim()}`, innerR, infoY);

    ctx.textAlign = "center";
    ctx.font = "bold 20px Arial, sans-serif";
    ctx.fillText(`سیریل: ${dispSer}`, W / 2 - 20, infoY);

    ctx.textAlign = "left";
    ctx.font = 'bold 20px "Jameel Noori Nastaleeq", Arial, sans-serif';
    ctx.fillText(`${cat}`, innerL, infoY);

    // Divider 2
    const bodyTop = pad + hdrH;
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pad, bodyTop);
    ctx.lineTo(W - pad, bodyTop);
    ctx.stroke();

    // Main columns: Left = Design Icons Grid, Right = Ordered Measurements
    const measX = W - pad - 10 - measColW;
    const gridX = pad + 10;
    const gridW = measX - gapCols - gridX;
    const panelTop = bodyTop + 10;
    const panelH = bodyH - 18;
    const iconsAreaH = panelH - notesBoxH;

    ctx.lineWidth = 2;
    ctx.strokeRect(gridX, panelTop, gridW, panelH);
    ctx.strokeRect(measX, panelTop, measColW, panelH);

    // Subtle personal logo watermark centered behind design icons & notes panel
    if (wmImg && wmImg.naturalWidth > 0 && wmImg.naturalHeight > 0) {
      const maxWmW = gridW * 0.92;
      const maxWmH = panelH * 0.92;
      const scale = Math.min(maxWmW / wmImg.naturalWidth, maxWmH / wmImg.naturalHeight);
      const dw = wmImg.naturalWidth * scale;
      const dh = wmImg.naturalHeight * scale;
      const dx = gridX + (gridW - dw) / 2;
      const dy = panelTop + (panelH - dh) / 2;
      ctx.save();
      ctx.globalAlpha = 0.11;
      ctx.drawImage(wmImg, dx, dy, dw, dh);
      ctx.restore();
    }

    // Draw ordered measurement rows on Right
    for (let i = 0; i < measRowsCount; i++) {
      const k = orderedKeys[i] || "";
      const v = k ? String(meas[k] || "").trim() : "";
      const cy = panelTop + 14 + i * rowHMeas + rowHMeas / 2;
      if (k) {
        ctx.fillStyle = "#000000";
        ctx.textAlign = "right";
        ctx.font = 'bold 21px "Jameel Noori Nastaleeq", Arial, sans-serif';
        ctx.fillText(`${k} :`, measX + measColW - 12, cy);

        const boxW = 92;
        const boxH = 32;
        const boxX = measX + 12;
        const boxY = cy - boxH / 2;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        ctx.fillStyle = "#000000";
        ctx.textAlign = "center";
        ctx.font = "bold 20px Arial, sans-serif";
        ctx.fillText(v, boxX + boxW / 2, cy + 1);
      }
    }

    // Draw 4x3 Design Icons Grid on Left
    const cellW = gridW / 3;
    const cellH = iconsAreaH / gridRowsCount;
    for (let r = 0; r < gridRowsCount; r++) {
      for (let c = 0; c < 3; c++) {
        const cx = gridX + c * cellW;
        const cy = panelTop + r * cellH;
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1;
        ctx.strokeRect(cx, cy, cellW, cellH);

        const items = gridData[`${r},${c}`] || [];
        if (!items.length) continue;
        const isMulti = items.length > 1;
        const subW = cellW / items.length;
        items.forEach((it, idx) => {
          const sx = cx + idx * subW + subW / 2;
          ctx.fillStyle = "#000000";
          ctx.textAlign = "center";
          ctx.font = isMulti
            ? 'bold 15px "Jameel Noori Nastaleeq", Arial, sans-serif'
            : 'bold 19px "Jameel Noori Nastaleeq", Arial, sans-serif';
          ctx.fillText(String(it.txt || ""), sx, cy + 20, subW - 6);

          const img = it.iconFile ? iconCache[it.iconFile] : null;
          if (img) {
            const bName = it.iconFile.toLowerCase();
            const isWStyle = (cat.includes("واسکٹ") || cat.includes("کوٹ")) && (
              (r === 0 && c === 0) ||
              ["w_bain", "w_v_", "w_gol_gala", "w_u_", "w_three", "w_coat_collar", "w_shawl", "w_angrakha", "w_cross", "coat_1", "coat_2", "coat_3", "coat_shawl", "coat_double", "coat_prince", "coat_sherwani"].some((x) => bName.includes(x))
            );
            const isPStyle = cat.includes("پینٹ") && (
              (r === 0 && c === 0) ||
              ["pant_plain_front", "pant_single_pleat", "pant_double_pleat", "pant_karli_pleat"].some((x) => bName.includes(x))
            );
            const iw = isWStyle ? 72 : (isPStyle ? 46 : (isMulti ? 32 : 46));
            const ih = isWStyle ? 78 : (isPStyle ? 84 : (isMulti ? 32 : 46));
            ctx.drawImage(img, sx - iw / 2, cy + 36, iw, ih);
          }

          const numParts = [it.leftNum, it.rightNum].filter(Boolean).join(" / ");
          if (numParts) {
            ctx.fillStyle = "#0f172a";
            ctx.font = "bold 14px Arial, sans-serif";
            ctx.fillText(numParts, sx, cy + cellH - 22, subW - 6);
          }
          if (it.note) {
            ctx.fillStyle = "#334155";
            ctx.font = 'bold 13px "Jameel Noori Nastaleeq", Arial, sans-serif';
            ctx.fillText(String(it.note), sx, cy + cellH - 8, subW - 6);
          }
        });
      }
    }

    // Conditional cutter & tailor notes inside the measurement/design panel (above footer credit)
    if (noteLines.length) {
      const notesY = panelTop + iconsAreaH;
      ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
      ctx.fillRect(gridX + 2, notesY + 1, gridW - 4, notesBoxH - 3);
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gridX, notesY);
      ctx.lineTo(gridX + gridW, notesY);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.font = noteFont;
      noteLines.forEach((ln, idxL) => {
        ctx.fillText(ln, gridX + gridW - 10, notesY + 18 + idxL * 25, gridW - 20);
      });
    }

    // Subtle developer credit footer at the bottom of shared slip
    const devCredit = String(opts.footerCredit || "App Developed By: Hasham Khan 0345-9684102").trim();
    if (devCredit) {
      const footY = pad + hdrH + bodyH;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(innerL, footY + 3);
      ctx.lineTo(innerR, footY + 3);
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 12px Arial, sans-serif";
      ctx.fillText(devCredit, W / 2, footY + 15);
    }

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("تصویر نہیں بن سکی"));
      }, "image/png");
    });
  }

  window.ParchiRenderer = { renderParchiHtml, renderShareSlipPngBlob, buildGridData, parseDesignText };
})();
