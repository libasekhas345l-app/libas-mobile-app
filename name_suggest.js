// Bilingual English <-> Urdu customer name transliteration + live suggestion dropdown (1:1 Desktop parity)
(function () {
  const BILINGUAL_NAME_PAIRS = [
    ["Muhammad", "محمد"], ["Mohammad", "محمد"], ["Ahmad", "احمد"], ["Ahmed", "احمد"],
    ["Ali", "علی"], ["Bilal", "بلال"], ["Usman", "عثمان"], ["Osman", "عثمان"],
    ["Umar", "عمر"], ["Omar", "عمر"], ["Umer", "عمر"], ["Zaid", "زید"],
    ["Tariq", "طارق"], ["Khalid", "خالد"], ["Salman", "سلمان"], ["Imran", "عمران"],
    ["Irfan", "عرفان"], ["Adnan", "عدنان"], ["Kamran", "کامران"], ["Waqar", "وقار"],
    ["Waqas", "وقاص"], ["Shahid", "شاہد"], ["Zahid", "زاہد"], ["Majid", "ماجد"],
    ["Sajid", "ساجد"], ["Rashid", "راشد"], ["Haris", "حارث"], ["Hamza", "حمزہ"],
    ["Hasan", "حسن"], ["Hassan", "حسن"], ["Hussain", "حسین"], ["Hashim", "ہاشم"],
    ["Hasham", "ہاشم"], ["Hisham", "ہشام"], ["Huzaifa", "حذیفہ"], ["Saad", "سعد"],
    ["Faisal", "فیصل"], ["Farhan", "فرحان"], ["Furqan", "فرقان"], ["Faizan", "فیضان"],
    ["Noman", "نعمان"], ["Nouman", "نعمان"], ["Nauman", "نعمان"], ["Awais", "اویس"],
    ["Owais", "اویس"], ["Junaid", "جنید"], ["Jawad", "جواد"], ["Asad", "اسد"],
    ["Arsalan", "ارسلان"], ["Aamir", "عامر"], ["Aqib", "عاقب"], ["Atif", "عاطف"],
    ["Adil", "عادل"], ["Asif", "آصف"], ["Kashif", "کاشف"], ["Wasim", "وسیم"],
    ["Waseem", "وسیم"], ["Taimoor", "تیمور"], ["Taimur", "تیمور"], ["Zeeshan", "ذیشان"],
    ["Suleman", "سلیمان"], ["Sulaiman", "سلیمان"], ["Sohail", "سہیل"], ["Shoaib", "شعیب"],
    ["Shahzad", "شہزاد"], ["Sheraz", "شیراز"], ["Shafiq", "شفیق"], ["Shakeel", "شکیل"],
    ["Naveed", "نوید"], ["Nadeem", "ندیم"], ["Nasir", "ناصر"], ["Nisar", "نثار"],
    ["Niaz", "نیاز"], ["Qaiser", "قیصر"], ["Qasim", "قاسم"], ["Raza", "رضا"],
    ["Rehan", "ریحان"], ["Rizwan", "رضوان"], ["Riaz", "ریاض"], ["Roohullah", "روح اللہ"],
    ["Ibrahim", "ابراہیم"], ["Ismail", "اسماعیل"], ["Ishaq", "اسحاق"], ["Yousaf", "یوسف"],
    ["Yusuf", "یوسف"], ["Yasin", "یاسین"], ["Yahya", "یحییٰ"], ["Zain", "زین"],
    ["Zubair", "زبیر"], ["Zafar", "ظفر"], ["Zulfiqar", "ذوالفقار"], ["Gul", "گل"],
    ["Fazal", "فضل"], ["Azam", "اعظم"], ["Akram", "اکرم"], ["Ikram", "اکرام"],
    ["Aslam", "اسلم"], ["Ashraf", "اشرف"], ["Akbar", "اکبر"], ["Anwar", "انور"],
    ["Aftab", "آفتاب"], ["Ayaz", "ایاز"], ["Babar", "بابر"], ["Basit", "باسط"],
    ["Danish", "دانش"], ["Dawood", "داؤد"], ["Daud", "داؤد"], ["Ehsan", "احسان"],
    ["Ejaz", "اعجاز"], ["Fawad", "فواد"], ["Ghulam", "غلام"], ["Habib", "حبیب"],
    ["Hafeez", "حفیظ"], ["Haider", "حیدر"], ["Hameed", "حمید"], ["Haroon", "ہارون"],
    ["Hidayat", "ہدایت"], ["Iftikhar", "افتخار"], ["Ijaz", "اعجاز"], ["Inam", "انعام"],
    ["Iqbal", "اقبال"], ["Israr", "اسرار"], ["Jabar", "جبار"], ["Jalal", "جلال"],
    ["Jamil", "جمیل"], ["Javed", "جاوید"], ["Kabeer", "کبیر"], ["Kamil", "کامل"],
    ["Kareem", "کریم"], ["Khursheed", "خورشید"], ["Luqman", "لقمان"], ["Mahmood", "محمود"],
    ["Mansoor", "منصور"], ["Maqsood", "مقصود"], ["Masood", "مسعود"], ["Mazhar", "مظہر"],
    ["Mehboob", "محبوب"], ["Mehmood", "محمود"], ["Mobeen", "مبین"], ["Mubeen", "مبین"],
    ["Mohsin", "محسن"], ["Mubashir", "مبشر"], ["Mudassir", "مدثر"], ["Mujahid", "مجاہد"],
    ["Mukhtar", "مختار"], ["Muneeb", "منیب"], ["Munir", "منیر"], ["Murtaza", "مرتضیٰ"],
    ["Mushtaq", "مشتاق"], ["Mustafa", "مصطفیٰ"], ["Mujtaba", "مجتبیٰ"], ["Muzammil", "مزمل"],
    ["Nabeel", "نبیل"], ["Naeem", "نعیم"], ["Najeeb", "نجیب"], ["Naqeeb", "نقیب"],
    ["Nawaz", "نواز"], ["Nazeer", "نذیر"], ["Obaid", "عبید"], ["Qadeer", "قدیر"],
    ["Qamar", "قمر"], ["Qurban", "قربان"], ["Rafique", "رفیق"], ["Raheel", "راحیل"],
    ["Rahim", "رحیم"], ["Rahman", "رحمان"], ["Rehman", "رحمان"], ["Rameez", "رمیز"],
    ["Rauf", "رؤف"], ["Sadiq", "صادق"], ["Saeed", "سعید"], ["Safdar", "صفدر"],
    ["Saqib", "ثاقب"], ["Sarfaraz", "سرفراز"], ["Sarmad", "سرمد"], ["Shabbir", "شبیر"],
    ["Shabir", "شبیر"], ["Shafqat", "شفقت"], ["Shahab", "شہاب"], ["Shaheen", "شاہین"],
    ["Shahbaz", "شہباز"], ["Shakoor", "شکور"], ["Shamim", "شمیم"], ["Shams", "شمس"],
    ["Shaukat", "شوکت"], ["Sher", "شیر"], ["Siddique", "صدیق"], ["Subhan", "سبحان"],
    ["Sufyan", "سفیان"], ["Tahir", "طاہر"], ["Taj", "تاج"], ["Talha", "طلحہ"],
    ["Tanveer", "تنویر"], ["Touqeer", "توقیر"], ["Umair", "عمیر"], ["Usama", "اسامہ"],
    ["Osama", "اسامہ"], ["Waheed", "وحید"], ["Wajid", "واجد"], ["Waleed", "ولید"],
    ["Wali", "ولی"], ["Yaseen", "یاسین"], ["Yasir", "یاسر"], ["Younas", "یونس"],
    ["Zahoor", "ظہور"], ["Zakaullah", "ذکا اللہ"], ["Zakir", "ذاکر"], ["Zaman", "زمان"],
    ["Zia", "ضیاء"], ["Abdul", "عبدال"], ["Abdullah", "عبداللہ"], ["Haji", "حاجی"],
    ["Hafiz", "حافظ"], ["Qazi", "قاضی"], ["Mufti", "مفتی"], ["Maulana", "مولانا"],
    ["Sardar", "سردار"], ["Mian", "میاں"], ["Mirza", "مرزا"], ["Khan", "خان"],
    ["Misal", "مثل"], ["Masal", "مثل"], ["Misli", "مثلی"], ["Mashal", "مشال"],
    ["Akhtar", "اختر"], ["Asghar", "اصغر"], ["Aziz", "عزیز"], ["Bashir", "بشیر"],
    ["Ahsan", "احسن"], ["Ameen", "امین"], ["Amin", "امین"], ["Arman", "ارمان"],
    ["Farman", "فرمان"], ["Ghafoor", "غفور"], ["Ghaus", "غوث"], ["Latif", "لطیف"],
    ["Majeed", "مجید"], ["Maqbool", "مقبول"], ["Mateen", "متین"], ["Momin", "مومن"],
    ["Mubarak", "مبارک"], ["Munawar", "منور"], ["Murad", "مراد"], ["Musharraf", "مشرف"],
    ["Nadir", "نادر"], ["Naseer", "نصیر"], ["Noor", "نور"], ["Pervez", "پرویز"],
    ["Rasheed", "رشید"], ["Razzaq", "رزاق"], ["Razaq", "رزاق"], ["Sabir", "صابر"],
    ["Sajjad", "سجاد"], ["Saleem", "سلیم"], ["Salim", "سلیم"], ["Sarwar", "سرور"],
    ["Sattar", "ستار"], ["Shafi", "شفیع"], ["Shakir", "شاکر"], ["Sharif", "شریف"],
    ["Tajamul", "تجمل"], ["Tawab", "تواب"], ["Wahab", "وہاب"], ["Wakeel", "وکیل"],
    ["Waris", "وارث"], ["Yamin", "یامین"], ["Yameen", "یامین"], ["Yaqoob", "یعقوب"],
    ["Yaqub", "یعقوب"], ["Zahir", "ظاہر"], ["Zaheer", "ظہیر"], ["Zameer", "ضمیر"],
    ["Zabi", "ذبیح"], ["Zakariya", "زکریا"], ["Idrees", "ادریس"], ["Ilyas", "الیاس"],
    ["Imtiaz", "امتیاز"], ["Mumtaz", "ممتاز"], ["Fayaz", "فیاض"], ["Sagheer", "صغیر"],
    ["Khaleeq", "خلیق"], ["Khaliq", "خالق"], ["Khizar", "خضر"], ["Jibran", "جبران"],
    ["Sami", "سمیع"], ["Shuja", "شجاع"], ["Ghazi", "غازی"], ["Fida", "فدا"],
    ["Wafa", "وفا"], ["Aman", "امان"], ["Hamd", "حمد"], ["Qudrat", "قدرت"],
    ["Maaz", "معاذ"], ["Inayat", "عنایت"], ["Kifayat", "کفایت"], ["Niamat", "نعمت"],
    ["Barkat", "برکت"], ["Rahmat", "رحمت"], ["Rehmat", "رحمت"], ["Hashmat", "حشمت"],
    ["Azmat", "عظمت"], ["Asmat", "عصمت"], ["Liaqat", "لیاقت"], ["Sadaqat", "صداقت"],
    ["Wajahat", "وجاہت"], ["Nawab", "نواب"], ["Badshah", "بادشاہ"], ["Sultan", "سلطان"],
    ["Sikandar", "سکندر"], ["Khushal", "خوشحال"], ["Mirwais", "میرویس"], ["Miran", "میران"],
    ["Atal", "اتل"], ["Watan", "وطن"], ["Salar", "سالار"], ["Sangeen", "سنگین"],
    ["Rooh", "روح"], ["Roshan", "روشن"], ["Gulab", "گلاب"], ["Gulzar", "گلزار"],
    ["Gohar", "گوہر"], ["Mir", "میر"], ["Pir", "پیر"], ["Sahib", "صاحب"],
    ["Zada", "زادہ"], ["Lala", "لالہ"], ["Lal", "لال"], ["Kaka", "کاکا"],
    ["Baba", "بابا"], ["Malang", "ملنگ"], ["Qalandar", "قلندر"], ["Darwesh", "درویش"],
    ["Sherdil", "شیردل"], ["Shamsher", "شمشیر"], ["Dilawar", "دلاور"], ["Dildar", "دلدار"],
    ["Bahadar", "بہادر"], ["Bahadur", "بہادر"], ["Shahzada", "شہزادہ"], ["Asfandyar", "اسفندیار"],
    ["Isfandiar", "اسفندیار"], ["Afrasiab", "افراسیاب"], ["Sohrab", "سہراب"], ["Rustam", "رستم"],
    ["Behram", "بہرام"], ["Arbab", "ارباب"], ["Changaiz", "چنگیز"], ["Feroz", "فیروز"],
    ["Aurangzeb", "اورنگزیب"], ["Alamzeb", "عالمزیب"], ["Jehanzeb", "جہانزیب"], ["Shahzeb", "شہزیب"],
    ["Shahryar", "شہریار"], ["Shehryar", "شہریار"], ["Jahangir", "جہانگیر"], ["Alamgir", "عالمگیر"],
    ["Dastagir", "دستگیر"], ["Tor", "طور"], ["Toor", "طور"], ["Spin", "سپین"],
    ["Zarin", "زرین"], ["Zarak", "زرق"], ["Zaryab", "زریاب"], ["Zar", "زر"],
    ["Zmarai", "زمرے"], ["Baz", "باز"], ["Torabaz", "طورہ باز"], ["Bahlol", "بہلول"],
    ["Diyar", "دیار"], ["Khyal", "خیال"], ["Khayal", "خیال"],
    ["Afridi", "آفریدی"], ["Khattak", "خٹک"], ["Yousafzai", "یوسفزئی"], ["Marwat", "مروت"],
    ["Wazir", "وزیر"], ["Mehsud", "محسود"], ["Bangash", "بنگش"], ["Swati", "سواتی"],
    ["Shinwari", "شنواری"], ["Mohmand", "مہمند"], ["Momand", "مہمند"], ["Orakzai", "اورکزئی"],
    ["Turi", "طوری"], ["Awan", "اعوان"], ["Malik", "ملک"], ["Qureshi", "قریشی"],
    ["Sheikh", "شیخ"], ["Siddiqui", "صدیقی"], ["Chaudhary", "چوہدری"], ["Bhatti", "بھٹی"],
    ["Butt", "بٹ"], ["Rana", "رانا"], ["Cheema", "چیمہ"], ["Rajput", "راجپوت"],
    ["Mughal", "مغل"], ["Abbasi", "عباسی"], ["Hashmi", "ہاشمی"], ["Syed", "سید"],
    ["Bukhari", "بخاری"], ["Gilani", "گیلانی"], ["Shah", "شاہ"], ["Jan", "جان"],
    ["Ullah", "اللہ"], ["Alam", "عالم"]
  ];

  const EN_TO_UR = {};
  const UR_TO_EN = {};
  BILINGUAL_NAME_PAIRS.forEach(([en, ur]) => {
    const k = en.toLowerCase();
    if (!(k in EN_TO_UR)) EN_TO_UR[k] = ur;
    if (!(ur in UR_TO_EN)) UR_TO_EN[ur] = en;
  });

  const PHONETIC_PREFIX_MAP = {
    moh: ["muh"], os: ["us"], om: ["um"], aw: ["ow"], ow: ["aw"],
    zu: ["zo"], suh: ["soh"], soh: ["suh"], yo: ["yu"], yu: ["yo"],
    kh: ["q"], q: ["k"], k: ["q"], ph: ["f"], f: ["ph"]
  };

  const EN_DIGRAPH_UR = [
    ["sh", "ش"], ["ch", "چ"], ["kh", "خ"], ["gh", "غ"], ["zh", "ژ"],
    ["bh", "بھ"], ["ph", "ف"], ["th", "تھ"], ["dh", "دھ"], ["jh", "جھ"],
    ["oo", "و"], ["uu", "و"], ["ee", "ی"], ["ii", "ی"], ["aa", "ا"],
    ["ai", "ی"], ["ay", "ی"], ["ei", "ی"], ["au", "و"], ["aw", "و"],
    ["ou", "و"], ["ow", "و"]
  ];

  const EN_CHAR_UR = {
    b: "ب", c: "ک", d: "د", f: "ف", g: "گ", h: "ہ", j: "ج", k: "ک",
    l: "ل", m: "م", n: "ن", p: "پ", q: "ق", r: "ر", s: "س", t: "ت",
    v: "و", w: "و", x: "کس", y: "ی", z: "ز"
  };

  const UR_CHAR_EN = {
    "آ": "aa", "ا": "a", "أ": "a", "إ": "i", "ب": "b", "پ": "p", "ت": "t", "ٹ": "t",
    "ث": "s", "ج": "j", "چ": "ch", "ح": "h", "خ": "kh", "د": "d", "ڈ": "d", "ذ": "z",
    "ر": "r", "ڑ": "r", "ز": "z", "ژ": "zh", "س": "s", "ش": "sh", "ص": "s", "ض": "z",
    "ط": "t", "ظ": "z", "ع": "a", "غ": "gh", "ف": "f", "ق": "q", "ک": "k", "گ": "g",
    "ل": "l", "م": "m", "ن": "n", "ں": "n", "و": "o", "ہ": "h", "ھ": "h", "ۃ": "h",
    "ء": "", "ئ": "i", "ی": "y", "ے": "e", "ٰ": "a"
  };

  function hasUrdu(s) {
    return /[\u0600-\u06FF]/.test(String(s || ""));
  }

  function transliterateEnToUr(text) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    return words.map((rawW) => {
      const w = rawW.toLowerCase();
      if (EN_TO_UR[w]) return EN_TO_UR[w];
      if (hasUrdu(rawW)) return rawW;
      const res = [];
      let i = 0;
      const n = w.length;
      while (i < n) {
        let matched = false;
        for (const [dg, urDg] of EN_DIGRAPH_UR) {
          if (w.startsWith(dg, i)) {
            if (i === 0 && ["oo", "uu", "au", "aw", "ou", "ow"].includes(dg)) res.push("او");
            else if (i === 0 && ["ee", "ii", "ai", "ay", "ei"].includes(dg)) res.push("ای");
            else if (i === 0 && dg === "aa") res.push("آ");
            else res.push(urDg);
            i += dg.length;
            matched = true;
            break;
          }
        }
        if (matched) continue;
        const ch = w[i];
        if (!/[a-z]/.test(ch)) { i++; continue; }
        if (i + 1 < n && w[i + 1] === ch && EN_CHAR_UR[ch]) {
          res.push(EN_CHAR_UR[ch]);
          i += 2;
          continue;
        }
        if ("aeiou".includes(ch)) {
          if (i === 0) res.push({ a: "ا", e: "ا", i: "ا", o: "او", u: "ا" }[ch]);
          else if (i === n - 1) res.push({ a: "ہ", e: "ہ", i: "ی", o: "و", u: "و" }[ch]);
          else if (ch === "o" || ch === "u") res.push("و");
          else if (ch === "i") res.push("ی");
          else if (ch === "a" && i === n - 2 && "nrmdl".includes(w[n - 1])) res.push("ا");
        } else {
          res.push(EN_CHAR_UR[ch] || ch);
        }
        i++;
      }
      return res.join("").trim() || rawW;
    }).join(" ");
  }

  function transliterateUrToEn(text) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    return words.map((w) => {
      if (UR_TO_EN[w]) return UR_TO_EN[w];
      if (!hasUrdu(w)) return w.charAt(0).toUpperCase() + w.slice(1);
      const out = Array.from(w).map((ch) => UR_CHAR_EN[ch] ?? "").join("").replace(/aa+/g, "a");
      return out ? (out.charAt(0).toUpperCase() + out.slice(1)) : w;
    }).join(" ");
  }

  function toBilingualNamePair(text) {
    const clean = String(text || "").trim().replace(/\s+/g, " ");
    if (!clean) return { en: "", ur: "" };
    const tokens = clean.split(" ");
    if (tokens.length === 1) {
      return hasUrdu(clean)
        ? { en: transliterateUrToEn(clean), ur: clean }
        : { en: clean.charAt(0).toUpperCase() + clean.slice(1), ur: transliterateEnToUr(clean) };
    }
    const enParts = [];
    const urParts = [];
    tokens.forEach((tok) => {
      if (hasUrdu(tok)) {
        enParts.push(transliterateUrToEn(tok));
        urParts.push(tok);
      } else {
        enParts.push(tok.charAt(0).toUpperCase() + tok.slice(1));
        urParts.push(transliterateEnToUr(tok));
      }
    });
    return { en: enParts.join(" "), ur: urParts.join(" ") };
  }

  function getBilingualNameSuggestions(typedText, dbNames = [], limit = 6) {
    const raw = String(typedText || "");
    const stripped = raw.trim();
    if (!stripped) return [];
    const hasTrailingSpace = raw.endsWith(" ");
    const parts = stripped.split(/\s+/);
    const prefixWords = hasTrailingSpace ? (stripped + " ") : (parts.length > 1 ? parts.slice(0, -1).join(" ") + " " : "");
    const curToken = hasTrailingSpace ? "" : (parts[parts.length - 1] || "");
    const prefixPair = prefixWords.trim() ? toBilingualNamePair(prefixWords.trim()) : { en: "", ur: "" };
    const isCurUrdu = hasUrdu(curToken || stripped);
    const qLow = stripped.toLowerCase();
    const tokLow = curToken.toLowerCase();
    const seen = new Set();
    const results = [];

    function addPair(enVal, urVal) {
      let enC = String(enVal || "").trim().replace(/\s+/g, " ");
      let urC = String(urVal || "").trim().replace(/\s+/g, " ");
      if (!enC && !urC) return;
      if (!enC) enC = urC;
      if (!urC) urC = enC;
      const key = `${enC.toLowerCase()}||${urC}`;
      if (seen.has(key)) return;
      seen.add(key);
      results.push({ en: enC, ur: urC });
    }

    function combineDict(enW, urW) {
      const enFull = prefixPair.en ? `${prefixPair.en} ${enW}` : enW;
      const urFull = prefixPair.ur ? `${prefixPair.ur} ${urW}` : urW;
      addPair(enFull, urFull);
    }

    const dbPairs = [];
    for (const rawN of (dbNames || [])) {
      const cleanN = String(rawN || "").trim();
      if (!cleanN) continue;
      const p = toBilingualNamePair(cleanN);
      dbPairs.push([cleanN, p]);
      if (cleanN.toLowerCase().startsWith(qLow) || p.en.toLowerCase().startsWith(qLow) || p.ur.startsWith(stripped)) {
        addPair(p.en, p.ur);
        if (results.length >= limit) return results;
      }
    }

    if (tokLow) {
      for (const [enW, urW] of BILINGUAL_NAME_PAIRS) {
        const matched = isCurUrdu ? urW.startsWith(curToken) : enW.toLowerCase().startsWith(tokLow);
        if (matched) {
          combineDict(enW, urW);
          if (results.length >= limit) return results;
        }
      }
      if (!isCurUrdu) {
        const altPrefixes = [];
        for (const [src, targets] of Object.entries(PHONETIC_PREFIX_MAP)) {
          if (tokLow.startsWith(src)) {
            targets.forEach((t) => altPrefixes.push(t + tokLow.slice(src.length)));
          }
        }
        for (const altP of altPrefixes) {
          for (const [enW, urW] of BILINGUAL_NAME_PAIRS) {
            if (enW.toLowerCase().startsWith(altP)) {
              combineDict(enW, urW);
              if (results.length >= limit) return results;
            }
          }
        }
      }
    }

    for (const [cleanN, p] of dbPairs) {
      if (cleanN.toLowerCase().includes(qLow) || p.en.toLowerCase().includes(qLow) || p.ur.includes(stripped)) {
        addPair(p.en, p.ur);
        if (results.length >= limit) return results;
      }
    }

    if (tokLow.length >= 2) {
      for (const [enW, urW] of BILINGUAL_NAME_PAIRS) {
        const matched = isCurUrdu ? urW.includes(curToken) : enW.toLowerCase().includes(tokLow);
        if (matched) {
          combineDict(enW, urW);
          if (results.length >= limit) return results;
        }
      }
    }

    if (!isCurUrdu && curToken.length >= 2 && results.length < limit) {
      const liveEn = curToken.charAt(0).toUpperCase() + curToken.slice(1);
      const livePair = toBilingualNamePair(liveEn);
      addPair(
        prefixPair.en ? `${prefixPair.en} ${livePair.en}` : livePair.en,
        prefixPair.ur ? `${prefixPair.ur} ${livePair.ur}` : livePair.ur
      );
    }

    return results.slice(0, limit);
  }

  function attachNameAutocomplete(inputEl, getDbNamesFn, onPickCb) {
    if (!inputEl || inputEl.dataset.nameSugAttached === "1") return;
    inputEl.dataset.nameSugAttached = "1";
    inputEl.removeAttribute("list");

    const wrap = document.createElement("div");
    wrap.className = "name-sug-wrap";
    inputEl.parentNode.insertBefore(wrap, inputEl);
    wrap.appendChild(inputEl);

    const box = document.createElement("div");
    box.className = "name-sug-box hidden";
    wrap.appendChild(box);

    let suppressNext = false;
    function hideBox() {
      box.classList.add("hidden");
    }

    function applyChoice(val) {
      suppressNext = true;
      hideBox();
      inputEl.value = val;
      inputEl.dispatchEvent(new Event("input", { bubbles: true }));
      inputEl.dispatchEvent(new Event("change", { bubbles: true }));
      if (typeof onPickCb === "function") onPickCb(val);
    }

    function render() {
      if (suppressNext) {
        suppressNext = false;
        return;
      }
      const dbNames = typeof getDbNamesFn === "function" ? getDbNamesFn() : [];
      const sugs = getBilingualNameSuggestions(inputEl.value, dbNames, 6);
      if (!sugs.length) {
        hideBox();
        return;
      }
      box.innerHTML = `<div class="name-sug-hdr"><span dir="ltr">English</span><span>اردو (کلک کریں)</span></div>` +
        sugs.map((s) => {
          const enEsc = s.en.replace(/"/g, "&quot;");
          const urEsc = s.ur.replace(/"/g, "&quot;");
          return `<div class="name-sug-row">` +
            `<button type="button" class="name-sug-btn en" data-val="${enEsc}">${s.en}</button>` +
            `<button type="button" class="name-sug-btn ur" data-val="${urEsc}">${s.ur}</button>` +
            `</div>`;
        }).join("");
      box.querySelectorAll(".name-sug-btn").forEach((btn) => {
        btn.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          applyChoice(btn.dataset.val || "");
        });
      });
      box.classList.remove("hidden");
    }

    inputEl.addEventListener("input", render);
    inputEl.addEventListener("focus", () => { if (inputEl.value.trim()) render(); });
    inputEl.addEventListener("blur", () => { setTimeout(hideBox, 180); });
  }

  window.NameSuggest = {
    transliterateEnToUr,
    transliterateUrToEn,
    toBilingualNamePair,
    getBilingualNameSuggestions,
    attachNameAutocomplete
  };
})();
