(function () {
  'use strict';
  if (typeof ed === 'undefined' || typeof S === 'undefined') return;

  // ========================================================================
  // 0. DEFAULT STATE FIELDS FOR NEW FEATURES
  // ========================================================================
  function ensureV20Defaults() {
    if (!S.fnam) S.fnam = 'num';       // System A numbering: 'num' | 'heb'
    if (!S.fnas) S.fnas = 'plain';     // System A ref style: plain | paren | bracket | dot | star
    if (S.fnbm === undefined || S.fnbm === '') S.fnbm = 'heb'; // System B numbering: 'heb' | 'num'
    if (!S.fnbs) S.fnbs = 'paren';     // System B ref style: paren | bracket | plain | dot | star
    if (S.fnat === undefined) S.fnat = ''; // System A separate title
    if (S.fnbt === undefined) S.fnbt = ''; // System B separate title
    if (!S.fnal) S.fnal = 'right';     // Footnote title alignment: right | center | left
    if (S.colBal === undefined) S.colBal = true; // Auto column alignment/balancing
    if (S.colForce === undefined) S.colForce = false; // Forced two-column flush bottom alignment ("יישור כפוי של טורים")
    if (S.idxOn === undefined) S.idxOn = false;  // Subject Index enabled
    if (!S.idxTitle) S.idxTitle = 'מפתח עניינים';
    if (!S.idxCols) S.idxCols = 2;
    if (!Array.isArray(S.idxTerms)) S.idxTerms = [];
    if (S.ftrR === undefined) S.ftrR = '';       // Optional bottom-right footer text (supports {pg})
    if (S.ftrL === undefined) S.ftrL = '';       // Optional bottom-left footer text
    if (S.noFront === undefined) S.noFront = false; // Cancel all covers/haskamot/hakdama/TOC in 1 click
    if (!S.fontSort) S.fontSort = 'torah'; // Font list sort: 'torah' (recommended Torah typesetting) | 'az'
    if (S.smt === undefined) S.smt = 8;    // Heading 2 margin-top (pt)
    if (S.smb === undefined) S.smb = 8;    // Heading 2 margin-bottom (pt)
    if (S.fnColBal === undefined) S.fnColBal = true; // Balance footnote columns
    if (S.pfrImg === undefined) S.pfrImg = '';       // Custom imported page frame image (data URL)
    if (S.pfrImgOp === undefined) S.pfrImgOp = 1;    // Custom page frame opacity
    if (S.fnRuleImg === undefined) S.fnRuleImg = ''; // Custom imported footnote divider image
    if (S.fnRuleH === undefined) S.fnRuleH = 18;     // Footnote divider image height (pt)
    if (S.fnRuleW === undefined) S.fnRuleW = 100;    // Footnote divider image width (%)
    if (S.rhImg === undefined) S.rhImg = '';         // Custom imported running header image
    if (S.rhImgH === undefined) S.rhImgH = 22;       // Running header image height (pt)
    if (!S.rhImgMode) S.rhImgMode = 'below';         // 'below' | 'above' | 'bg' | 'replace'
    // V25 Phase B, Print Controls, Citations, Indexes, Proofing, Endnotes, TOC extras (ALL OFF / existing defaults)
    if (S.mirrorMargins === undefined) S.mirrorMargins = false;
    if (S.mInner === undefined) S.mInner = null;
    if (S.mOuter === undefined) S.mOuter = null;
    if (S.keepWidowsOrphans === undefined) S.keepWidowsOrphans = false;
    if (S.keepHeadingsNext === undefined) S.keepHeadingsNext = false;
    if (S.spreadView === undefined) S.spreadView = false;
    if (S.spreadSingleCover === undefined) S.spreadSingleCover = true;
    if (S.dynRhOn === undefined) S.dynRhOn = false;
    if (!S.dynRhMode) S.dynRhMode = 'title-sub';     // 'title-sub' | 'page-title'
    if (!S.dynRhTitlePick) S.dynRhTitlePick = 'first'; // 'first' | 'last'
    if (!S.dynRhSubPick) S.dynRhSubPick = 'first';     // 'first' | 'last'
    if (!S.dynRhEmpty) S.dynRhEmpty = 'carry';         // 'carry' | 'blank'
    if (S.pureBlackPrint === undefined) S.pureBlackPrint = false;
    if (!Number.isFinite(Number(S.padBlankPages))) S.padBlankPages = 0;
    if (!S.fnPlaceMode) S.fnPlaceMode = 'bottom';      // 'bottom' | 'chapter' | 'book'
    if (S.fnResetChap === undefined) S.fnResetChap = false;
    if (S.tocDots === undefined) S.tocDots = true;
    if (S.tocInd1 === undefined) S.tocInd1 = null;
    if (S.tocInd2 === undefined) S.tocInd2 = null;
    if (S.tocInd3 === undefined) S.tocInd3 = null;
    if (!Array.isArray(S.proofNotes)) S.proofNotes = [];
    if (S.srcIdxOn === undefined) S.srcIdxOn = false;
    if (!S.srcIdxOrder) S.srcIdxOrder = 'shas';        // 'shas' | 'ab'
    if (S.srcIdxIncFn === undefined) S.srcIdxIncFn = true;
    if (!Array.isArray(S.srcIdxSkip)) S.srcIdxSkip = [];
    if (!Array.isArray(S.srcIdxManual)) S.srcIdxManual = [];
    if (S.abbrIdxOn === undefined) S.abbrIdxOn = false;
    if (!S.abbrPos) S.abbrPos = 'end';                 // 'end' | 'front'
    if (!Array.isArray(S.abbrList)) S.abbrList = [];
    if (!Array.isArray(S.abbrIgnored)) S.abbrIgnored = [];
    if (!['mark', 'word', 'fixed'].includes(S.fnHangMode)) S.fnHangMode = 'fixed';
    if (!Number.isFinite(Number(S.fnHangPt))) S.fnHangPt = 18;
    if (!Number.isFinite(Number(S.fnNoteGap))) S.fnNoteGap = 2;
    if (!Number.isFinite(Number(S.fnParaGap))) S.fnParaGap = 1.2;
    if (S.hkOn === undefined) S.hkOn = true;
    if (!['num', 'after', 'both'].includes(S.fwNumMode)) {
      S.fwNumMode = S.fwNum ? 'both' : 'num';
    }
    if (!['auto', 'body1', 'from-cover', 'custom'].includes(S.tocStartMode)) S.tocStartMode = 'auto';
    if (!Number.isFinite(Number(S.tocStartNum)) || Number(S.tocStartNum) < 1) S.tocStartNum = 1;
    if (S.tocExcludeBody === undefined) S.tocExcludeBody = false;
    if (!S.lastOlFmt) S.lastOlFmt = 'num';
    if (S.fnbOn === undefined) S.fnbOn = true;
    if (S.fnbFont === undefined) S.fnbFont = '';
    if (S.fnbSz === undefined) S.fnbSz = '';
    if (S.fnColorA === undefined) S.fnColorA = '';
    if (S.fnColorB === undefined) S.fnColorB = '';
    if (S.fnbl === undefined) S.fnbl = 'dot';
    if (S.fnblp === undefined) S.fnblp = (S.fnbt && String(S.fnbt).trim()) ? 'below' : 'none';
    if (!S.fnbal) S.fnbal = 'right';
    if (S.fnbRuleImg === undefined) S.fnbRuleImg = '';
    if (!Number.isFinite(Number(S.fnbRuleH))) S.fnbRuleH = 18;
    if (!Number.isFinite(Number(S.fnbRuleW))) S.fnbRuleW = 100;
    if (S.fnbDot === undefined) S.fnbDot = false;
    if (S.fnbc === undefined) S.fnbc = '';
    if (S.fnbr === undefined) S.fnbr = '';
    if (S.fnbColBal === undefined) S.fnbColBal = true;
    if (S.fnbh === undefined) S.fnbh = '';
    if (!['mark', 'word', 'fixed'].includes(S.fnbHangMode)) S.fnbHangMode = 'fixed';
    if (!Number.isFinite(Number(S.fnbHangPt))) S.fnbHangPt = 18;
    if (!Number.isFinite(Number(S.fnbNoteGap))) S.fnbNoteGap = 2;
    if (!Number.isFinite(Number(S.fnbParaGap))) S.fnbParaGap = 1.2;
    if (S.fnbi === undefined) S.fnbi = false;
    if (S.fnbPlaceMode === undefined) S.fnbPlaceMode = '';
    if (S.fnFullWidth === undefined) S.fnFullWidth = false;
    if (S.fnLblBoldA === undefined) S.fnLblBoldA = true;
    if (!Number.isFinite(Number(S.fnLblSizeA))) S.fnLblSizeA = 100;
    if (S.fnLblColorA === undefined) S.fnLblColorA = '';
    if (S.fnLblBoldB === undefined) S.fnLblBoldB = true;
    if (!Number.isFinite(Number(S.fnLblSizeB))) S.fnLblSizeB = 100;
    if (S.fnLblColorB === undefined) S.fnLblColorB = '';
    if (S.h1Banner === undefined) S.h1Banner = '';
    if (S.h2Banner === undefined) S.h2Banner = '';
    if (S.h3Banner === undefined) S.h3Banner = '';
    if (!Number.isFinite(Number(S.h1BannerScale))) S.h1BannerScale = 100;
    if (!Number.isFinite(Number(S.h2BannerScale))) S.h2BannerScale = 100;
    if (!Number.isFinite(Number(S.h3BannerScale))) S.h3BannerScale = 100;
    if (!S.divHeadOrn) S.divHeadOrn = 'classic';
    if (!Number.isFinite(Number(S.divHeadSz))) S.divHeadSz = 10.5;
    if (S.fnsB && typeof S.fnsB === 'object' && (!S.fnb || !Object.keys(S.fnb).length)) {
      S.fnb = Object.assign({}, S.fnsB);
      delete S.fnsB;
    }
    // Task 7: System A dedicated footnote headings (fh1, fh2, fh3)
    if (S.fh1Font === undefined) S.fh1Font = '';
    if (!Number.isFinite(Number(S.fh1Sz))) S.fh1Sz = 10.5;
    if (S.fh1Bold === undefined) S.fh1Bold = true;
    if (S.fh1Color === undefined) S.fh1Color = '#111111';
    if (!['right', 'left', 'center', 'justify'].includes(S.fh1Align)) S.fh1Align = 'center';
    if (!Number.isFinite(Number(S.fh1Mt))) S.fh1Mt = 5;
    if (!Number.isFinite(Number(S.fh1Mb))) S.fh1Mb = 2.5;
    if (S.fh1Deco === undefined) S.fh1Deco = '❖';
    if (S.fh2Font === undefined) S.fh2Font = '';
    if (!Number.isFinite(Number(S.fh2Sz))) S.fh2Sz = 9.5;
    if (S.fh2Bold === undefined) S.fh2Bold = true;
    if (S.fh2Color === undefined) S.fh2Color = '#111111';
    if (!['right', 'left', 'center', 'justify'].includes(S.fh2Align)) S.fh2Align = 'center';
    if (!Number.isFinite(Number(S.fh2Mt))) S.fh2Mt = 3.5;
    if (!Number.isFinite(Number(S.fh2Mb))) S.fh2Mb = 1.5;
    if (S.fh3Font === undefined) S.fh3Font = '';
    if (!Number.isFinite(Number(S.fh3Sz))) S.fh3Sz = 8.5;
    if (S.fh3Bold === undefined) S.fh3Bold = false;
    if (S.fh3Color === undefined) S.fh3Color = '#333333';
    if (!['right', 'left', 'center', 'justify'].includes(S.fh3Align)) S.fh3Align = 'right';
    if (!Number.isFinite(Number(S.fh3Mt))) S.fh3Mt = 2;
    if (!Number.isFinite(Number(S.fh3Mb))) S.fh3Mb = 1;
    // Task 7: System B dedicated footnote headings (fbh1, fbh2, fbh3) — defaults mirror normal footnote paragraph
    if (S.fbh1Font === undefined) S.fbh1Font = '';
    if (S.fbh1Sz === undefined) S.fbh1Sz = '';
    if (S.fbh1Bold === undefined) S.fbh1Bold = false;
    if (S.fbh1Color === undefined) S.fbh1Color = '';
    if (!['right', 'left', 'center', 'justify'].includes(S.fbh1Align)) S.fbh1Align = 'right';
    if (!Number.isFinite(Number(S.fbh1Mt))) S.fbh1Mt = 1.5;
    if (!Number.isFinite(Number(S.fbh1Mb))) S.fbh1Mb = 1;
    if (S.fbh1Deco === undefined) S.fbh1Deco = '';
    if (S.fbh2Font === undefined) S.fbh2Font = '';
    if (S.fbh2Sz === undefined) S.fbh2Sz = '';
    if (S.fbh2Bold === undefined) S.fbh2Bold = false;
    if (S.fbh2Color === undefined) S.fbh2Color = '';
    if (!['right', 'left', 'center', 'justify'].includes(S.fbh2Align)) S.fbh2Align = 'right';
    if (!Number.isFinite(Number(S.fbh2Mt))) S.fbh2Mt = 1.5;
    if (!Number.isFinite(Number(S.fbh2Mb))) S.fbh2Mb = 1;
    if (S.fbh3Font === undefined) S.fbh3Font = '';
    if (S.fbh3Sz === undefined) S.fbh3Sz = '';
    if (S.fbh3Bold === undefined) S.fbh3Bold = false;
    if (S.fbh3Color === undefined) S.fbh3Color = '';
    if (!['right', 'left', 'center', 'justify'].includes(S.fbh3Align)) S.fbh3Align = 'right';
    if (!Number.isFinite(Number(S.fbh3Mt))) S.fbh3Mt = 1.5;
    if (!Number.isFinite(Number(S.fbh3Mb))) S.fbh3Mb = 1;
    // Task 7: Automatic internal footnote rules (OFF by default for backward compatibility)
    if (S.fnLeadBold === undefined) S.fnLeadBold = false;
    if (!['colon', 'words'].includes(S.fnLeadMode)) S.fnLeadMode = 'colon';
    if (!Number.isFinite(Number(S.fnLeadWords))) S.fnLeadWords = 2;
    if (S.fnLeadColor === undefined) S.fnLeadColor = '';
    if (S.fnParSmall === undefined) S.fnParSmall = false;
    if (!Number.isFinite(Number(S.fnParSmallPct))) S.fnParSmallPct = 80;
    if (S.fnbLeadBold === undefined) S.fnbLeadBold = false;
    if (!['colon', 'words'].includes(S.fnbLeadMode)) S.fnbLeadMode = 'colon';
    if (!Number.isFinite(Number(S.fnbLeadWords))) S.fnbLeadWords = 2;
    if (S.fnbLeadColor === undefined) S.fnbLeadColor = '';
    if (S.fnbParSmall === undefined) S.fnbParSmall = false;
    if (!Number.isFinite(Number(S.fnbParSmallPct))) S.fnbParSmallPct = 80;
    S.au = false; // Auto style switch on Enter removed per user request
  }
  ensureV20Defaults();

  // ========================================================================
  // 0B. SHARED STANDARD HEBREW GEMATRIA, ROMAN NUMERALS, PAGE NUMBERING,
  //     ORDERED LISTS, SIGNATURE CALCULATOR & TRACTATE TABLE
  // ========================================================================
  window.toHebrewGematria = function toHebrewGematria(num, withMarks) {
    const n0 = Math.floor(Number(num));
    if (!Number.isFinite(n0) || n0 <= 0) return String(num == null ? '' : num);
    if (n0 > 999) return String(n0);
    const H = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'];
    const T = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
    const U = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
    let n = n0;
    let s = H[Math.floor(n / 100)];
    n %= 100;
    if (n === 15) s += 'טו';
    else if (n === 16) s += 'טז';
    else s += T[Math.floor(n / 10)] + U[n % 10];
    if (!withMarks) return s;
    if (s.length === 1) return s + '׳';
    return s.slice(0, -1) + '״' + s.slice(-1);
  };

  window.fromHebrewGematria = function fromHebrewGematria(str) {
    const cleanS = String(str || '').replace(/[\u0591-\u05C7'"׳״”“\s]/g, '');
    if (!cleanS) return NaN;
    if (/^\d+$/.test(cleanS)) {
      const v = parseInt(cleanS, 10);
      return v > 0 && v <= 999 ? v : NaN;
    }
    const vals = {
      'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9,
      'י': 10, 'כ': 20, 'ך': 20, 'ל': 30, 'מ': 40, 'ם': 40, 'נ': 50, 'ן': 50,
      'ס': 60, 'ע': 70, 'פ': 80, 'ף': 80, 'צ': 90, 'ץ': 90,
      'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400
    };
    let sum = 0;
    for (let i = 0; i < cleanS.length; i++) {
      const v = vals[cleanS[i]];
      if (!v) return NaN;
      sum += v;
    }
    return sum > 0 && sum <= 999 ? sum : NaN;
  };

  window.toRomanNumeral = function toRomanNumeral(num) {
    let n = Math.floor(Number(num));
    if (!Number.isFinite(n) || n <= 0 || n > 3999) return String(num == null ? '' : num);
    const map = [
      [1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'],
      [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'],
      [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']
    ];
    let out = '';
    for (const [val, sym] of map) {
      while (n >= val) { out += sym; n -= val; }
    }
    return out;
  };

  window.toHebrewWords = function toHebrewWords(num) {
    const n = Math.floor(Number(num));
    if (!Number.isFinite(n) || n <= 0) return String(num == null ? '' : num);
    const units = ['', 'אחד', 'שניים', 'שלושה', 'ארבעה', 'חמישה', 'שישה', 'שבעה', 'שמונה', 'תשעה'];
    const teens = ['עשרה', 'אחד עשר', 'שנים עשר', 'שלושה עשר', 'ארבעה עשר', 'חמישה עשר', 'שישה עשר', 'שבעה עשר', 'שמונה עשר', 'תשעה עשר'];
    const tens = ['', 'עשרה', 'עשרים', 'שלושים', 'ארבעים', 'חמישים', 'שישים', 'שבעים', 'שמונים', 'תשעים'];
    const hundreds = ['', 'מאה', 'מאתיים', 'שלוש מאות', 'ארבע מאות', 'חמש מאות', 'שש מאות', 'שבע מאות', 'שמונה מאות', 'תשע מאות'];
    const under1000 = (x) => {
      const h = Math.floor(x / 100);
      const rem = x % 100;
      const parts = [];
      if (h > 0) parts.push(hundreds[h]);
      if (rem > 0) {
        if (rem < 10) {
          parts.push((h > 0 ? 'ו' : '') + units[rem]);
        } else if (rem < 20) {
          parts.push((h > 0 ? 'ו' : '') + teens[rem - 10]);
        } else {
          const t = Math.floor(rem / 10);
          const u = rem % 10;
          if (u === 0) parts.push((h > 0 ? 'ו' : '') + tens[t]);
          else parts.push(tens[t] + ' ו' + units[u]);
        }
      }
      return parts.join(' ');
    };
    if (n < 1000) return under1000(n);
    const th = Math.floor(n / 1000);
    const rest = n % 1000;
    const thTxt = th === 1 ? 'אלף' : th === 2 ? 'אלפיים' : (under1000(th) + ' אלפים');
    if (!rest) return thTxt;
    return thTxt + ' ' + (rest < 100 ? 'ו' : '') + under1000(rest);
  };

  window.fromHebrewGematria = function fromHebrewGematria(str) {
    const cleaned = String(str || '').replace(/['"׳״\s\-.,()]/g, '');
    if (!cleaned) return 0;
    const vals = {
      'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9,
      'י': 10, 'כ': 20, 'ך': 20, 'ל': 30, 'מ': 40, 'ם': 40, 'נ': 50, 'ן': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'ף': 80, 'צ': 90, 'ץ': 90,
      'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400
    };
    let sum = 0;
    for (const ch of cleaned) {
      if (!vals[ch]) return 0;
      sum += vals[ch];
    }
    return sum;
  };

  window.formatPageNumber = function formatPageNumber(num, fmt) {
    const f = fmt || (typeof S !== 'undefined' && S.nt) || 'he';
    const n = Math.floor(Number(num));
    if (!Number.isFinite(n) || n <= 0) return String(num == null ? '' : num);
    if (f === 'he') return window.toHebrewGematria(n, true);
    if (f === 'words') return window.toHebrewWords(n);
    if (f === 'rom') return window.toRomanNumeral(n);
    return String(n);
  };

  window.__v25FormatOl = function __v25FormatOl(n, fmt) {
    const num = Math.max(1, Math.floor(Number(n) || 1));
    if (fmt === 'nump') return num + ')';
    if (fmt === 'numpar') return '(' + num + ')';
    if (fmt === 'heb') return window.toHebrewGematria(num, false) + '.';
    if (fmt === 'hebp') return window.toHebrewGematria(num, false) + ')';
    if (fmt === 'hebpar') return '(' + window.toHebrewGematria(num, false) + ')';
    if (fmt === 'alpha') {
      let x = num, s = '';
      while (x > 0) {
        x--;
        s = String.fromCharCode(97 + (x % 26)) + s;
        x = Math.floor(x / 26);
      }
      return s + '.';
    }
    if (fmt === 'rom') return window.toRomanNumeral(num).toUpperCase() + '.';
    return num + '.';
  };

  window.renumberListsV25 = function renumberListsV25(root) {
    if (!root) return;
    let cnt = [0, 0, 0];
    const lastClosed = [0, 0, 0];
    const kids = root.children ? [...root.children] : [];
    for (let i = 0; i < kids.length; i++) {
      const el = kids[i];
      if (el.tagName === 'P' && el.classList.contains('s-ol')) {
        const lvl = Math.max(0, Math.min(2, parseInt(el.getAttribute('data-ol-lvl') || '0', 10) || 0));
        for (let j = lvl + 1; j < 3; j++) cnt[j] = 0;
        const stRaw = el.getAttribute('data-ol-start');
        const stVal = stRaw ? parseInt(stRaw, 10) : NaN;
        if (Number.isFinite(stVal) && stVal >= 1) {
          cnt[lvl] = stVal;
        } else if (el.getAttribute('data-ol-cont') === '1' && cnt[lvl] === 0) {
          cnt[lvl] = lastClosed[lvl] + 1;
        } else {
          cnt[lvl]++;
        }
        lastClosed[lvl] = cnt[lvl];
        const fmt = el.getAttribute('data-ol-fmt') || 'num';
        el.setAttribute('data-ol-n', window.__v25FormatOl(cnt[lvl], fmt));
      } else {
        cnt = [0, 0, 0];
      }
    }
  };

  window.calcSignaturePadding = function calcSignaturePadding(totalPages) {
    const t = Math.max(0, Math.floor(Number(totalPages) || 0));
    return [4, 8, 16, 32].map((mult) => {
      const rem = t % mult;
      const add = rem === 0 ? 0 : (mult - rem);
      return { mult, total: t, target: t + add, add };
    });
  };

  window.V25_DEFAULT_TRACTATES = [
    { full: 'ברכות', short: 'ברכ׳', aliases: ['ברכ', 'ברכ׳'] },
    { full: 'שבת', short: 'שבת', aliases: [] },
    { full: 'עירובין', short: 'עירו׳', aliases: ['ערובין', 'עירוב׳'] },
    { full: 'פסחים', short: 'פסח׳', aliases: ['פסחי׳'] },
    { full: 'שקלים', short: 'שקל׳', aliases: [] },
    { full: 'יומא', short: 'יומא', aliases: [] },
    { full: 'סוכה', short: 'סוכה', aliases: [] },
    { full: 'ביצה', short: 'ביצה', aliases: [] },
    { full: 'ראש השנה', short: 'ר״ה', aliases: ['ר"ה', 'ר״ה'] },
    { full: 'תענית', short: 'תענ׳', aliases: ['תעני׳'] },
    { full: 'מגילה', short: 'מגי׳', aliases: ['מגיל׳'] },
    { full: 'מועד קטן', short: 'מו״ק', aliases: ['מו"ק', 'מ״ק', 'מ"ק'] },
    { full: 'חגיגה', short: 'חגי׳', aliases: ['חגיג׳'] },
    { full: 'יבמות', short: 'יבמ׳', aliases: ['יבמו׳'] },
    { full: 'כתובות', short: 'כתו׳', aliases: ['כתוב׳'] },
    { full: 'נדרים', short: 'נדר׳', aliases: ['נדרי׳'] },
    { full: 'נזיר', short: 'נזיר', aliases: [] },
    { full: 'סוטה', short: 'סוטה', aliases: [] },
    { full: 'גיטין', short: 'גיט׳', aliases: ['גטין', 'גיטי׳'] },
    { full: 'קידושין', short: 'קידו׳', aliases: ['קדושין', 'קידוש׳'] },
    { full: 'בבא קמא', short: 'ב״ק', aliases: ['ב"ק'] },
    { full: 'בבא מציעא', short: 'ב״מ', aliases: ['ב"מ'] },
    { full: 'בבא בתרא', short: 'ב״ב', aliases: ['ב"ב'] },
    { full: 'סנהדרין', short: 'סנה׳', aliases: ['סנהד׳'] },
    { full: 'מכות', short: 'מכות', aliases: ['מכו׳'] },
    { full: 'שבועות', short: 'שבו׳', aliases: ['שבוע׳'] },
    { full: 'עבודה זרה', short: 'ע״ז', aliases: ['ע"ז'] },
    { full: 'הוריות', short: 'הור׳', aliases: ['הוריו׳'] },
    { full: 'זבחים', short: 'זבח׳', aliases: ['זבחי׳'] },
    { full: 'מנחות', short: 'מנח׳', aliases: ['מנחו׳'] },
    { full: 'חולין', short: 'חול׳', aliases: ['חולי׳'] },
    { full: 'בכורות', short: 'בכו׳', aliases: ['בכור׳'] },
    { full: 'ערכין', short: 'ערכ׳', aliases: ['ערכי׳'] },
    { full: 'תמורה', short: 'תמו׳', aliases: ['תמור׳'] },
    { full: 'כריתות', short: 'כרי׳', aliases: ['כרית׳'] },
    { full: 'מעילה', short: 'מעי׳', aliases: ['מעיל׳'] },
    { full: 'תמיד', short: 'תמיד', aliases: [] },
    { full: 'נדה', short: 'נדה', aliases: ['נידה'] }
  ];

  // Wrap hkPages & pfPages so S.noFront, S.hkOn, and Theme v2 frontMatter hide Haskamot & Hakdama without erasing user's saved text
  if (typeof window.hkPages === 'function') {
    const _origHkPages = window.hkPages;
    window.hkPages = function hkPagesV21() {
      if (S.noFront || S.hkOn === false || (S.themeFrontHide && S.themeFrontHide.approbations === true)) return { n: 0, h: '' };
      return _origHkPages.apply(this, arguments);
    };
  }
  if (typeof window.pfPages === 'function') {
    const _origPfPages = window.pfPages;
    window.pfPages = function pfPagesV21() {
      if (S.noFront || (S.themeFrontHide && S.themeFrontHide.preface === true)) return { n: 0, h: '' };
      return _origPfPages.apply(this, arguments);
    };
  }

  function setNoFrontMatter(enable, silent) {
    ensureV20Defaults();
    commit();
    if (enable) {
      if (!S.noFront) {
        S._frontSnap = {
          cv: !!S.cv,
          pg: !!S.pg,
          dd: !!S.dd,
          ddn: S.ddn !== undefined ? Math.max(0, Math.min(5, +S.ddn || 0)) : (S.dd ? 1 : 0),
          hkOn: S.hkOn !== false,
          toc: !!S.toc,
          pfOn: !!(S.pf && S.pf.on)
        };
      }
      S.noFront = true;
      S.cv = false;
      S.pg = false;
      S.dd = false;
      S.hkOn = false;
      S.toc = false;
      if (S.pf && typeof S.pf === 'object') S.pf.on = false;
    } else {
      S.noFront = false;
      const snap = S._frontSnap || { cv: true, pg: true, dd: false, ddn: 0, hkOn: true, toc: true, pfOn: true };
      S.cv = !!snap.cv;
      S.pg = !!snap.pg;
      S.dd = !!snap.dd;
      if (snap.ddn !== undefined) S.ddn = Math.max(0, Math.min(5, +snap.ddn || 0));
      S.hkOn = snap.hkOn !== false;
      S.toc = !!snap.toc;
      if (S.pf && typeof S.pf === 'object') S.pf.on = !!snap.pfOn;
    }
    setUI();
    syncV20UI();
    try { if (typeof ddUI === 'function') ddUI(); } catch (e) {}
    try { if (typeof hkUI === 'function') hkUI(); } catch (e) {}
    render();
    sched();
    commit();
    try { if ($('gal') && !$('gal').hidden && window.galSel) window.galSel(); } catch (e) {}
    if (!silent) {
      say(enable
        ? 'בוטלו כל השערים (שער, זכויות, הקדשה, הסכמות, הקדמה ותוכן עניינים) — הספר מתחיל ישירות מהתוכן שלך.'
        : 'השערים, ההקדמה ותוכן העניינים הוחזרו.');
    }
  }

  // ========================================================================
  // 0B. UPGRADE hdrTx & rhSrcHtml (adapt cleanly when there is NO Heading 1 — only Book Title!)
  //     AND fwdDo (supports letter + opening word e.g. "א. האם" in tm2)
  // ========================================================================
  window.hdrTx = function hdrTxV23(odd, sec, ht, bn, mode) {
    const rawBn = String(bn || '').trim();
    let ch = [sec, ht].map((x) => String(x || '').trim()).filter(Boolean).join(' ◆ ');
    if (ch && rawBn && ch === rawBn) ch = '';
    const m = mode || S.hct || 'alt';
    if (m === 'book') return rawBn;
    if (m === 'chap') return ch || rawBn;
    if (m === 'both') return [rawBn, ch].filter(Boolean).join(' ◆ ');
    return odd ? (rawBn || ch) : (ch || rawBn);
  };

  window.rhSrcHtml = function rhSrcHtmlV21(st, odd, pnTxt, bookTxt, headTxt, attr, opts) {
    const o = opts || {};
    const showPg = o.preview ? true : (o.showPg !== undefined ? o.showPg : (S.rhShowPg !== false));
    const showBook = o.preview ? true : (o.showBook !== undefined ? o.showBook : (S.rhShowBook !== false));
    const showChap = o.preview ? true : (o.showChap !== undefined ? o.showChap : (S.rhShowChap !== false));
    const extraCls = o.extraCls || '';
    const extraStyle = o.extraStyle || '';
    const rawBook = showBook ? String(bookTxt || '').trim() : '';
    let rawHead = showChap ? String(headTxt || '').trim() : '';
    if (rawHead && rawBook && rawHead === rawBook) rawHead = '';
    const noHead = !rawHead;
    const b = esc(rawBook);
    const c = esc(rawHead);
    const pn = showPg ? ('<span class="rp v26-rh-num">' + esc(String(pnTxt)) + '</span>') : '';
    if (st === 'bc') {
      const bk = rawBook ? '<span class="rb v26-rh-book"' + (attr || '') + '>' + b + '</span>' : '';
      if (noHead || !rawBook) {
        const only = bk || (rawHead ? '<span class="rc v26-rh-chap' + (odd ? '' : ' e') + '">' + c + '</span>' : '');
        return '<div class="rh rh-src rh-bc rh-nohead' + extraCls + '"' + extraStyle + '>' + (odd ? only + pn : pn + only) + '</div>';
      }
      const dot = '<span class="rd">●</span>';
      const ch = '<span class="rc v26-rh-chap' + (odd ? '' : ' e') + '">' + c + '</span>';
      return '<div class="rh rh-src rh-bc' + extraCls + '"' + extraStyle + '>' + (odd ? bk + dot + ch + pn : pn + ch + dot + bk) + '</div>';
    }
    if (st === 'sl') {
      const bk = rawBook ? '<span class="rb v26-rh-book"' + (attr || '') + '>' + b + '</span>' : '';
      if (noHead || !rawBook) {
        const only = bk || (rawHead ? '<span class="rc v26-rh-chap' + (odd ? '' : ' e') + '">' + c + '</span>' : '');
        return '<div class="rh rh-src rh-sl rh-nohead' + extraCls + '"' + extraStyle + '>' + (odd ? only + pn : pn + only) + '</div>';
      }
      const sep = '<span class="rd">/</span>';
      const ch = '<span class="rc v26-rh-chap' + (odd ? '' : ' e') + '">' + c + '</span>';
      return '<div class="rh rh-src rh-sl' + extraCls + '"' + extraStyle + '>' + (odd ? bk + sep + ch + pn : pn + ch + sep + bk) + '</div>';
    }
    if (st === 'bg') {
      const big = rawBook ? '<span class="rg1 v26-rh-book"' + (attr || '') + '>' + b + '</span>' : '';
      if (noHead || !rawBook) {
        const only = big || (rawHead ? '<span class="rsb v26-rh-chap">' + c + '</span>' : '');
        return '<div class="rh rh-src rh-bg rh-nohead' + extraCls + '"' + extraStyle + '>' + (odd ? only + pn : pn + only) + '</div>';
      }
      const sym = '<span class="rsy">&#10087;</span>';
      const sub = '<span class="rsb v26-rh-chap">' + c + '</span>';
      return '<div class="rh rh-src rh-bg' + extraCls + '"' + extraStyle + '>' + (odd ? big + sym + sub + pn : pn + sub + sym + big) + '</div>';
    }
    if (st === 'orn') {
      const txt = c || b;
      const cls = c ? 'ro v26-rh-chap' : 'ro v26-rh-book';
      const ch = txt ? '<span class="' + cls + '"' + (attr || '') + '>' + txt + '</span>' : '';
      return '<div class="rh rh-src rh-orn' + extraCls + '"' + extraStyle + '>' + (odd ? ch + pn : pn + ch) + '</div>';
    }
    // daf / split: 4-region traditional Torah print running header
    const isSplit = st === 'split';
    const splitCls = isSplit ? 'rh-daf rh-split' : 'rh-daf';
    if (noHead) {
      const full = rawBook ? '<span class="rw rw-full v26-rh-book"' + (attr || '') + '>' + b + '</span>' : '';
      const spc = showPg ? '<span class="rp rp-sp" aria-hidden="true">' + esc(String(pnTxt)) + '</span>' : '';
      return '<div class="rh rh-src ' + splitCls + ' rh-nohead' + extraCls + '"' + extraStyle + '>' + (odd ? spc + full + pn : pn + full + spc) + '</div>';
    }
    const sp = !rawBook
      ? ['', '']
      : isSplit
        ? (() => {
            const parts = rawBook.split(/\s+/).filter(Boolean);
            if (parts.length <= 1) return [rawBook, ''];
            return [parts[0], parts.slice(1).join(' ')];
          })()
        : rhSplit(rawBook, rawBook);
    const w1 = sp[0], w2 = sp[1];
    const mid = '<span class="rm v26-rh-chap">' + c + '</span>';
    const a = w1 ? '<span class="rw rw-1 v26-rh-book"' + (attr || '') + '>' + esc(w1) + '</span>' : '';
    const z = w2 ? '<span class="rw rw-2 v26-rh-book">' + esc(w2) + '</span>' : '';
    if (isSplit) {
      return '<div class="rh rh-src ' + splitCls + extraCls + '"' + extraStyle + '>' + (odd ? pn + a + mid + z : a + mid + z + pn) + '</div>';
    }
    return '<div class="rh rh-src ' + splitCls + extraCls + '"' + extraStyle + '>' + (odd ? a + mid + z + pn : pn + a + mid + z) + '</div>';
  };

  // Numbered/lettered opening matcher: e.g. "א) והנה", "א. והנה", "(א) והנה", "[א] והנה", "1) והנה", "12. והנה"
  // Supports 3 modes via S.fwNumMode: 'num' (mark only), 'after' (word after mark only), 'both' (mark + word together)
  const V26_NUM_PREFIX_RE = /^(\s*)((?:\([א-ת0-9]{1,3}\)|\[[א-ת0-9]{1,3}\]|(?:[א-ת]{1,3}[׳']?|[0-9]{1,3})\s*[.)\]:]))(\s+)(\S+)/;

  function getFwNumMode() {
    if (S && ['num', 'after', 'both'].includes(S.fwNumMode)) {
      if (S.fwNum && S.fwNumMode === 'num' && S.bktype === 'tm2') return 'both';
      return S.fwNumMode;
    }
    if (S && (S.fwNum || S.bktype === 'tm2')) return 'both';
    return 'num';
  }

  function trimOpeningWord(raw) {
    let tok = String(raw || '');
    const cut = tok.search(/[־—–\/]/);
    if (cut > 0 && cut < tok.length - 1) tok = tok.slice(0, cut + 1);
    return tok;
  }

  function matchOpeningToken(text) {
    const mn = V26_NUM_PREFIX_RE.exec(text);
    if (mn) {
      const lead = mn[1], prefix = mn[2], sepSpace = mn[3], nextWord = trimOpeningWord(mn[4]);
      const mode = getFwNumMode();
      if (mode === 'both') {
        const tok = prefix + sepSpace + nextWord;
        return { lead, pre: '', token: tok, consumeLen: lead.length + tok.length, isNumbered: true, mode };
      }
      if (mode === 'after') {
        const pre = prefix + sepSpace;
        return { lead, pre, token: nextWord, consumeLen: lead.length + pre.length + nextWord.length, isNumbered: true, mode };
      }
      return { lead, pre: '', token: prefix, consumeLen: lead.length + prefix.length, isNumbered: false, mode: 'num' };
    }
    const m = /^(\s*)(\S+)/.exec(text);
    if (!m) return null;
    const tok = trimOpeningWord(m[2]);
    return { lead: m[1], pre: '', token: tok, consumeLen: m[1].length + tok.length, isNumbered: false, mode: 'plain' };
  }

  window.fwdDo = function fwdDoV26(p) {
    if (!p || p.nodeType !== 1 || !fwdOn(p)) return false;
    const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && n.parentElement.closest('sup.fnref'))
        ? NodeFilter.FILTER_REJECT
        : (n.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)
    });
    const n = w.nextNode();
    if (!n) return false;
    const matched = matchOpeningToken(n.data);
    if (!matched || !matched.token) return false;
    const maxLen = matched.isNumbered ? 28 : 18;
    if (matched.token.length > maxLen) return false;
    const wantBold = typeof fwOn === 'function' ? fwOn(p) : !!(S && S.fwb && !p.classList.contains('nf'));
    const sp = document.createElement('span');
    if (matched.pre) {
      sp.className = 'fwd fwd-split';
      const sPre = document.createElement('span');
      sPre.className = 'fwd-pre';
      sPre.textContent = matched.pre;
      const sMain = document.createElement('span');
      sMain.className = wantBold ? 'fwd-main fwd-bold' : 'fwd-main';
      sMain.textContent = matched.token;
      sp.append(sPre, sMain);
    } else {
      sp.className = wantBold ? 'fwd fwd-bold' : 'fwd';
      sp.textContent = matched.token;
    }
    n.data = n.data.slice(matched.consumeLen).replace(/^[ \t]+/, '');
    if (n.parentNode !== p && !n.data && n.parentNode.childNodes.length === 1 && n.parentNode.parentNode === p) {
      const wrapEl = n.parentNode;
      p.insertBefore(sp, wrapEl);
      wrapEl.remove();
    } else {
      n.parentNode.insertBefore(sp, n);
    }
    const pFwSz = parseFloat(p.getAttribute('data-fwsz') || '');
    if (Number.isFinite(pFwSz) && pFwSz > 0) {
      p.style.setProperty('--fwsz', pFwSz + 'pt');
    }
    p.classList.add('fwdp');
    return true;
  };

  window.fwDo = function fwDoV26(p, force) {
    if (!p || p.nodeType !== 1) return p;
    const pFwSz = parseFloat(p.getAttribute('data-fwsz') || '');
    if (Number.isFinite(pFwSz) && pFwSz > 0) {
      p.style.setProperty('--fwsz', pFwSz + 'pt');
    }
    const hasCustomFwFontOrSize = (Number.isFinite(pFwSz) && pFwSz > 0) || (+S.fwsz > 0) || !!((S.fo && S.fo.fw) || S.fwf);
    const wantBold = force ? fwShown(p) : fwOn(p);
    const shouldWrap = wantBold || (hasCustomFwFontOrSize && (p.classList.contains('s-body') || p.classList.contains('s-quote')));
    if (!shouldWrap) return p;
    const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && n.parentElement.closest('sup.fnref'))
        ? NodeFilter.FILTER_REJECT
        : (n.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)
    });
    const n = w.nextNode();
    if (!n) return p;
    if (n.parentElement && n.parentElement.closest('b,strong')) {
      const bEl = n.parentElement.closest('b,strong');
      if (bEl && !bEl.hasAttribute('data-auto')) {
        bEl.setAttribute('data-auto', '1');
        bEl.setAttribute('data-manual-b', '1');
      }
      return p;
    }
    const matched = matchOpeningToken(n.data);
    if (!matched || !matched.token) return p;
    const b = document.createElement('b');
    b.setAttribute('data-auto', '1');
    if (!wantBold) b.style.fontWeight = '400';
    b.textContent = matched.token;
    n.data = n.data.slice(matched.consumeLen);
    n.parentNode.insertBefore(b, n);
    const prefixText = (matched.lead || '') + (matched.pre || '');
    if (prefixText) n.parentNode.insertBefore(document.createTextNode(prefixText), b);
    return p;
  };

  // ========================================================================
  // 1. FOOTNOTE LABEL FORMATTING (SYSTEM A & SYSTEM B INDEPENDENT)
  // ========================================================================
  function formatMark(rawNum, mode, style) {
    const n = Math.max(1, parseInt(rawNum, 10) || 1);
    if (style === 'stars') return '*'.repeat(Math.min(6, ((n - 1) % 4) + 1));
    const base = mode === 'heb' ? gem(n) : String(n);
    switch (style) {
      case 'paren': return '(' + base + ')';
      case 'rparen': return base + ')';
      case 'bracket': return '[' + base + ']';
      case 'dot': return base + '.';
      case 'star': return base + '*';
      default: return base;
    }
  }

  window.fal = function fal(id) {
    ensureV20Defaults();
    return formatMark(id, S.fnam || 'num', S.fnas || 'plain');
  };

  window.fbl = function fbl(id) {
    ensureV20Defaults();
    const mode = S.fnbm === 'num' ? 'num' : 'heb';
    let style = S.fnbs || 'paren';
    // Guarantee distinct appearance if both systems use same numbering AND same plain style
    if ((S.fnam || 'num') === mode && (S.fnas || 'plain') === style && !S._fnbsExplicit) {
      style = style === 'paren' ? 'bracket' : 'paren';
    }
    return formatMark(id, mode, style);
  };

  // Section 10: Strip redundant leading footnote numbers / letters / stray dots
  window.stripLeadingFnMarker = function stripLeadingFnMarker(txt) {
    let s = String(txt == null ? '' : txt).replace(/^\uFEFF/, '');
    // Strip leading parenthesized/bracketed number or 1-3 Hebrew letters, or number/letter + . / ) / : / -, or stray leading dots
    s = s.replace(/^\s*(?:[(\[]\s*(?:\d+|[א-ת]{1,3}['׳"]?)\s*[)\]]\s*[.:–—-]?|(?:\d+|[א-ת]{1,2}['׳]?)\s*[.):]|[.,;:–—-]+)\s*/u, '');
    s = s.replace(/^\s*\.+\s*/, '');
    return s;
  };

  function fnBottomLabel(rawNum, mode, style, isB) {
    const m = formatMark(rawNum, mode, style);
    const addDot = isB ? !!S.fnbDot : (S.fnDot !== false);
    if (style === 'plain' && addDot && !/\.$/.test(m)) return m + '.';
    return m;
  }

  // Task 4: In-text footnote reference styling (independent per System A / System B, backward-compatible with S.fnam/S.fnas & S.fnbm/S.fnbs)
  window.getEffectiveFnRefCfg = function getEffectiveFnRefCfg(isB) {
    ensureV20Defaults();
    const pre = isB ? 'fnbRef' : 'fnRef';
    const legMode = isB ? (S.fnbm === 'num' ? 'num' : 'heb') : (S.fnam || 'num');
    let legStyle = isB ? (S.fnbs || 'paren') : (S.fnas || 'plain');
    if (isB && (S.fnam || 'num') === legMode && (S.fnas || 'plain') === legStyle && !S._fnbsExplicit) {
      legStyle = legStyle === 'paren' ? 'bracket' : 'paren';
    }
    const rawType = S[pre + 'Type'];
    const rawBr = S[pre + 'Br'];
    const hasExplicitMark = (rawType !== undefined && rawType !== '') || (rawBr !== undefined && rawBr !== '');
    const type = ['num', 'heb', 'star', 'custom'].includes(rawType)
      ? rawType
      : (legStyle === 'stars' ? 'star' : (legMode === 'heb' ? 'heb' : 'num'));
    const br = ['none', 'paren', 'bracket', 'brace'].includes(rawBr)
      ? rawBr
      : (legStyle === 'paren' ? 'paren' : (legStyle === 'bracket' ? 'bracket' : 'none'));
    const pos = ['sup', 'sub', 'inline'].includes(S[pre + 'Pos']) ? S[pre + 'Pos'] : 'sup';
    const font = String(S[pre + 'Font'] || '').replace(/^s:/, '').trim();
    const szNum = parseFloat(S[pre + 'Sz']);
    const sz = Number.isFinite(szNum) ? Math.max(5, Math.min(18, szNum)) : 8;
    const bold = !!S[pre + 'Bold'];
    const colRaw = String(S[pre + 'Color'] || '').trim();
    const color = /^#[0-9a-f]{3,8}$/i.test(colRaw) ? colRaw : '';
    const custom = String(S[pre + 'Custom'] || '').trim();
    return { type, br, pos, font, sz, bold, color, custom, hasExplicitMark, legMode, legStyle };
  };

  window.formatFnInTextMark = function formatFnInTextMark(rawNum, isB, overrideCfg) {
    const cfg = overrideCfg || window.getEffectiveFnRefCfg(isB);
    const n = Math.max(1, parseInt(rawNum, 10) || 1);
    if (!overrideCfg && !cfg.hasExplicitMark && ['rparen', 'dot', 'star', 'stars'].includes(cfg.legStyle)) {
      return formatMark(n, cfg.legMode, cfg.legStyle);
    }
    let base;
    if (cfg.type === 'heb') base = gem(n);
    else if (cfg.type === 'star') base = '*';
    else if (cfg.type === 'custom') base = cfg.custom || '*';
    else base = String(n);
    if (cfg.br === 'paren') return '(' + base + ')';
    if (cfg.br === 'bracket') return '[' + base + ']';
    if (cfg.br === 'brace') return '{' + base + '}';
    return base;
  };

  function syncAllFnSupMarkers(root) {
    const scope = root || ed;
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll('sup.fnref[data-fn]').forEach((el) => {
      el.textContent = window.formatFnInTextMark(el.getAttribute('data-fn'), false);
    });
    scope.querySelectorAll('sup.fnref[data-fb]').forEach((el) => {
      el.textContent = window.formatFnInTextMark(el.getAttribute('data-fb'), true);
    });
  }
  window.syncAllFnSupMarkers = syncAllFnSupMarkers;

  // ========================================================================
  // 1B. TASK 7: RICH FOOTNOTES SANITIZER, PARAGRAPH PARSER, HEADING CONFIG & AUTO-RULES
  // ========================================================================
  window.getEffectiveFnHeadCfg = function getEffectiveFnHeadCfg(isB, level) {
    ensureV20Defaults();
    const lv = (level === 1 || level === 2 || level === 3) ? level : 1;
    const pre = (isB ? 'fbh' : 'fh') + lv;
    const font = String(S[pre + 'Font'] || '').replace(/^s:/, '').replace(/["'\\;{}<>&]/g, '').trim();
    const rawSz = S[pre + 'Sz'];
    const numSz = (rawSz === '' || rawSz === null || rawSz === undefined) ? NaN : parseFloat(rawSz);
    const hasExplicitSz = Number.isFinite(numSz) && numSz > 0;
    const baseFnSz = Math.max(5, Math.min(24, parseFloat(isB ? (S.fnbSz || S.fnsz) : S.fnsz) || 7.5));
    const sz = hasExplicitSz ? Math.max(5, Math.min(24, numSz)) : baseFnSz;
    const bold = !!S[pre + 'Bold'];
    const rawCol = String(S[pre + 'Color'] || '').trim();
    const color = /^#[0-9a-f]{3,8}$/i.test(rawCol) ? rawCol : '';
    const align = ['right', 'left', 'center', 'justify'].includes(S[pre + 'Align']) ? S[pre + 'Align'] : 'right';
    const mt = Math.max(0, Math.min(40, parseFloat(S[pre + 'Mt'] ?? (isB ? 1.5 : (lv === 1 ? 5 : lv === 2 ? 3.5 : 2))) || 0));
    const mb = Math.max(0, Math.min(40, parseFloat(S[pre + 'Mb'] ?? (isB ? 1 : (lv === 1 ? 2.5 : lv === 2 ? 1.5 : 1))) || 0));
    const deco = lv === 1 ? String(S[pre + 'Deco'] ?? (isB ? '' : '❖')).trim().slice(0, 8) : '';
    return { lv, font, sz, hasExplicitSz, bold, color, align, mt, mb, deco };
  };

  window.getEffectiveFnAutoCfg = function getEffectiveFnAutoCfg(isB) {
    ensureV20Defaults();
    const p = isB ? 'fnb' : 'fn';
    const leadBold = !!S[p + 'LeadBold'];
    const leadMode = S[p + 'LeadMode'] === 'words' ? 'words' : 'colon';
    const leadWords = Math.max(1, Math.min(6, parseInt(S[p + 'LeadWords'], 10) || 2));
    const rawCol = String(S[p + 'LeadColor'] || '').trim();
    const leadColor = /^#[0-9a-f]{3,8}$/i.test(rawCol) ? rawCol : '';
    const parSmall = !!S[p + 'ParSmall'];
    const parSmallPct = Math.max(50, Math.min(100, parseFloat(S[p + 'ParSmallPct']) || 80));
    return { leadBold, leadMode, leadWords, leadColor, parSmall, parSmallPct };
  };

  function _cssColorToHex(val) {
    const s = String(val || '').trim();
    if (!s || s === 'inherit' || s === 'initial' || s === 'transparent') return '';
    if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase();
    if (/^#[0-9a-f]{3}$/i.test(s)) {
      return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
    }
    const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(s);
    if (!m) return '';
    const toH = (v) => Math.max(0, Math.min(255, parseInt(v, 10) || 0)).toString(16).padStart(2, '0');
    return '#' + toH(m[1]) + toH(m[2]) + toH(m[3]);
  }

  function _parseFnPt(val, min, max, allowUnitless) {
    const s = String(val == null ? '' : val).trim().toLowerCase();
    if (!s || s === 'auto' || s === 'normal' || s === 'inherit' || s === 'initial' || s === 'unset') return '';
    let n = NaN, unit = '';
    const cm = /^calc\(\s*([0-9]+(?:\.[0-9]+)?)\s*(pt|px)?\b/i.exec(s);
    if (cm) {
      n = parseFloat(cm[1]);
      unit = (cm[2] || 'pt').toLowerCase();
    } else {
      const m = /^([0-9]+(?:\.[0-9]+)?)\s*(pt|px)?(?:\s|$|;)/i.exec(s);
      if (!m) return '';
      n = parseFloat(m[1]);
      unit = (m[2] || '').toLowerCase();
    }
    if (!Number.isFinite(n) || n < 0) return '';
    if (!unit && allowUnitless === false) return '';
    const pt = unit === 'px' ? n * 0.75 : n;
    const lo = min != null ? min : 0;
    const hi = max != null ? max : 80;
    if (pt < lo || pt > hi) return '';
    return String(Math.round(pt * 100) / 100);
  }

  function _cssSizeToPt(val) {
    const r = _parseFnPt(val, 4.5, 36, true);
    if (!r) return 0;
    return Math.round(parseFloat(r) * 10) / 10;
  }

  function _fnParaStyleStr(p, omitTextAlign) {
    if (!p) return '';
    const st = [];
    if (!omitTextAlign && p.align) st.push('text-align:' + p.align);
    if (p.mt !== '' && p.mt != null) st.push('margin-top:' + p.mt + 'pt');
    if (p.mb !== '' && p.mb != null) st.push('margin-bottom:' + p.mb + 'pt');
    if (p.lh !== '' && p.lh != null) st.push('line-height:' + p.lh + 'pt');
    if (p.z !== '' && p.z != null) st.push('font-size:' + p.z + 'pt');
    return st.join(';');
  }

  function _appendSanitizedInline(node, targetFrag) {
    if (!node) return;
    if (node.nodeType === 3) {
      const nv = node.nodeValue ? node.nodeValue.replace(/\u200B/g, '') : '';
      if (nv) targetFrag.appendChild(document.createTextNode(nv));
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IMG' || tag === 'IFRAME' || tag === 'SVG' || tag === 'OBJECT' || tag === 'EMBED') return;
    if (tag === 'BR') {
      targetFrag.appendChild(document.createElement('br'));
      return;
    }
    if (node.hasAttribute && node.hasAttribute('data-fn-auto')) {
      [...node.childNodes].forEach((c) => _appendSanitizedInline(c, targetFrag));
      return;
    }
    const childFrag = document.createDocumentFragment();
    [...node.childNodes].forEach((c) => _appendSanitizedInline(c, childFrag));
    if (tag === 'B' || tag === 'STRONG') {
      const el = document.createElement('b');
      el.appendChild(childFrag);
      targetFrag.appendChild(el);
      return;
    }
    if (tag === 'I' || tag === 'EM') {
      const el = document.createElement('i');
      el.appendChild(childFrag);
      targetFrag.appendChild(el);
      return;
    }
    if (tag === 'U' || tag === 'INS') {
      const el = document.createElement('u');
      el.appendChild(childFrag);
      targetFrag.appendChild(el);
      return;
    }
    if (tag === 'SMALL') {
      const el = document.createElement('small');
      el.appendChild(childFrag);
      targetFrag.appendChild(el);
      return;
    }
    if (tag === 'SPAN' || tag === 'FONT') {
      const hex = _cssColorToHex(node.getAttribute('data-c') || (node.style && node.style.color) || node.getAttribute('color'));
      const pt = _cssSizeToPt(node.getAttribute('data-z') || (node.style && node.style.fontSize));
      const fw = node.style ? String(node.style.fontWeight || '').toLowerCase() : '';
      const fst = node.style ? String(node.style.fontStyle || '').toLowerCase() : '';
      const td = node.style ? String(node.style.textDecoration || '').toLowerCase() : '';
      let wrap = childFrag;
      if (hex || pt) {
        const sp = document.createElement('span');
        if (hex) {
          sp.setAttribute('data-c', hex);
          sp.style.color = hex;
        }
        if (pt) {
          sp.setAttribute('data-z', pt + 'pt');
          sp.style.fontSize = pt + 'pt';
        }
        sp.appendChild(wrap);
        wrap = sp;
      }
      if (td.includes('underline')) {
        const u = document.createElement('u');
        u.appendChild(wrap);
        wrap = u;
      }
      if (fst === 'italic') {
        const iEl = document.createElement('i');
        iEl.appendChild(wrap);
        wrap = iEl;
      }
      if (fw === 'bold' || (+fw >= 600)) {
        const b = document.createElement('b');
        b.appendChild(wrap);
        wrap = b;
      }
      targetFrag.appendChild(wrap);
      return;
    }
    targetFrag.appendChild(childFrag);
  }

  function _trimTrailingBr(el) {
    while (el.lastChild && ((el.lastChild.nodeType === 1 && el.lastChild.tagName === 'BR') || (el.lastChild.nodeType === 3 && !el.lastChild.nodeValue))) {
      el.removeChild(el.lastChild);
    }
  }

  const _FN_ESC_TAG_RE = /&(?:amp;)*(?:lt|#0*60|#x0*3c);(\/?)(p|div|br|b|i|u|strong|em|small|span)(?=[\s\/]|&(?:amp;)*(?:gt|#0*62|#x0*3e);)((?:(?!&(?:amp;)*(?:lt|#0*60|#x0*3c);|<|>|\n)[\s\S]){0,400}?)\s*(\/?)\s*&(?:amp;)*(?:gt|#0*62|#x0*3e);/gi;

  function _unescapeFnHtmlTags(raw) {
    const s = String(raw == null ? '' : raw);
    if (!s || !/&(?:amp;)*(?:lt|#0*60|#x0*3c);/i.test(s)) return s;
    let prev = s;
    for (let pass = 0; pass < 3; pass++) {
      const next = prev.replace(_FN_ESC_TAG_RE, (_m, slash1, tag, attrs, slash2) => {
        const t = String(tag || '').toLowerCase();
        if (slash1) return '</' + t + '>';
        let cleanAttrs = '';
        if (attrs && attrs.trim()) {
          cleanAttrs = ' ' + attrs
            .replace(/&(?:amp;)*quot;/gi, '"')
            .replace(/&(?:amp;)*(?:#0*39|#x0*27|apos);/gi, "'")
            .replace(/&(?:amp;)+/gi, '&')
            .trim();
        }
        const selfClose = (t === 'br' && slash2) ? '/' : '';
        return '<' + t + cleanAttrs + selfClose + '>';
      });
      if (next === prev) break;
      prev = next;
    }
    return prev;
  }
  window._unescapeFnHtmlTags = _unescapeFnHtmlTags;

  window.sanitizeFnRichHtml = function sanitizeFnRichHtml(rawHtml) {
    const src = _unescapeFnHtmlTags(String(rawHtml == null ? '' : rawHtml).replace(/\r\n?/g, '\n'));
    if (!src.trim()) return '';
    const tpl = document.createElement('template');
    tpl.innerHTML = src;
    const blocks = [];
    let curInline = [];
    const flushInline = () => {
      if (!curInline.length) return;
      const p = document.createElement('p');
      curInline.forEach((nd) => _appendSanitizedInline(nd, p));
      _trimTrailingBr(p);
      curInline = [];
      if (p.textContent.trim() || p.querySelector('br')) blocks.push(p);
    };
    const pushBlockEl = (el) => {
      const p = document.createElement('p');
      let cls = '';
      if (el.classList) {
        if (el.classList.contains('fh1')) cls = 'fh1';
        else if (el.classList.contains('fh2') || el.classList.contains('fn-subh')) cls = 'fh2';
        else if (el.classList.contains('fh3')) cls = 'fh3';
      }
      if (cls) p.className = cls;
      const al = (el.getAttribute && el.getAttribute('data-al')) || (el.style && el.style.textAlign) || '';
      if (['right', 'left', 'center', 'justify'].includes(al)) p.setAttribute('data-al', al);
      const mtAttr = el.getAttribute && (el.getAttribute('data-mt') || el.getAttribute('data-pmt'));
      let mt = mtAttr != null && mtAttr !== '' ? _parseFnPt(mtAttr, 0, 80, true) : '';
      if (!mt && !(el.hasAttribute && el.hasAttribute('data-fn-bal-mt')) && el.style && el.style.marginTop) {
        const stMt = _parseFnPt(el.style.marginTop, 0.01, 80, false);
        if (stMt) mt = stMt;
      }
      const mbAttr = el.getAttribute && (el.getAttribute('data-mb') || el.getAttribute('data-pmb'));
      let mb = mbAttr != null && mbAttr !== '' ? _parseFnPt(mbAttr, 0, 80, true) : '';
      if (!mb && el.style && el.style.marginBottom) {
        const stMb = _parseFnPt(el.style.marginBottom, 0.01, 80, false);
        if (stMb) mb = stMb;
      }
      const lhAttr = el.getAttribute && (el.getAttribute('data-lh') || el.getAttribute('data-plh'));
      let lh = lhAttr != null && lhAttr !== '' ? _parseFnPt(lhAttr, 6, 40, true) : '';
      if (!lh && el.style && el.style.lineHeight) {
        const stLh = _parseFnPt(el.style.lineHeight, 6, 40, false);
        if (stLh) lh = stLh;
      }
      const zAttr = el.getAttribute && el.getAttribute('data-z');
      let z = zAttr != null && zAttr !== '' ? _parseFnPt(zAttr, 4.5, 36, true) : '';
      if (!z && el.style && el.style.fontSize) {
        const stZ = _parseFnPt(el.style.fontSize, 4.5, 36, false);
        if (stZ) z = stZ;
      }
      if (mt) { p.setAttribute('data-mt', mt); p.style.marginTop = mt + 'pt'; }
      if (mb) { p.setAttribute('data-mb', mb); p.style.marginBottom = mb + 'pt'; }
      if (lh) { p.setAttribute('data-lh', lh); p.style.lineHeight = lh + 'pt'; }
      if (z) { p.setAttribute('data-z', z); p.style.fontSize = z + 'pt'; }
      [...el.childNodes].forEach((c) => _appendSanitizedInline(c, p));
      _trimTrailingBr(p);
      if (p.textContent.trim() || p.querySelector('br')) blocks.push(p);
    };
    const walkNodes = (container) => {
      [...container.childNodes].forEach((ch) => {
        if (ch.nodeType === 1) {
          const t = ch.tagName.toUpperCase();
          if (t === 'SCRIPT' || t === 'STYLE' || t === 'IMG' || t === 'IFRAME' || t === 'SVG') return;
          if (t === 'P' || t === 'DIV' || t === 'H1' || t === 'H2' || t === 'H3' || t === 'H4' || t === 'H5' || t === 'H6' || t === 'LI' || t === 'BLOCKQUOTE') {
            flushInline();
            // If block wraps inner <p>/<div> blocks (e.g. .fn-keep-group), recurse instead of flattening
            if (ch.querySelector && ch.querySelector(':scope > p, :scope > div.fn-p, :scope > div.fn-keep-group')) {
              walkNodes(ch);
            } else {
              pushBlockEl(ch);
            }
            return;
          }
        }
        curInline.push(ch);
      });
      flushInline();
    };
    walkNodes(tpl.content);
    if (!blocks.length) return '';
    return blocks.map((p) => p.outerHTML).join('');
  };

  window.fnPlainText = function fnPlainText(rawVal) {
    const s = _unescapeFnHtmlTags(String(rawVal == null ? '' : rawVal));
    if (!s) return '';
    if (!/<(?:p|b|i|u|small|br|span|div|strong|em)\b/i.test(s)) return s;
    const tpl = document.createElement('template');
    tpl.innerHTML = s
      .replace(/<\/(p|div)\s*>/gi, '\n')
      .replace(/<br\s*\/?>/gi, '\n');
    return String(tpl.content.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  };

  window.fnValueToParagraphs = function fnValueToParagraphs(rawVal) {
    const s = _unescapeFnHtmlTags(String(rawVal == null ? '' : rawVal));
    if (!s.trim()) return [];
    const hasRich = /<(?:p|b|i|u|small|br|span|div|strong|em)\b/i.test(s);
    if (!hasRich) {
      const normalized = s.replace(/\r\n?/g, '\n').replace(/===([^=\n]+)===/g, '\n## $1\n');
      const lines = normalized.split(/\n+/).map((l) => l.trim()).filter(Boolean);
      return lines.map((ln) => {
        if (ln.startsWith('## ')) return { cls: 'fh2', align: 'center', mt: '', mb: '', lh: '', z: '', html: esc(ln.slice(3).trim()) };
        return { cls: '', align: '', mt: '', mb: '', lh: '', z: '', html: esc(ln) };
      });
    }
    const clean = window.sanitizeFnRichHtml(s);
    if (!clean) return [];
    const tpl = document.createElement('template');
    tpl.innerHTML = clean;
    const out = [];
    [...tpl.content.querySelectorAll('p')].forEach((p) => {
      let cls = '';
      if (p.classList.contains('fh1')) cls = 'fh1';
      else if (p.classList.contains('fh2')) cls = 'fh2';
      else if (p.classList.contains('fh3')) cls = 'fh3';
      const al = p.getAttribute('data-al') || '';
      const align = ['right', 'left', 'center', 'justify'].includes(al) ? al : '';
      const mt = _parseFnPt(p.getAttribute('data-mt'), 0, 80, true);
      const mb = _parseFnPt(p.getAttribute('data-mb'), 0, 80, true);
      const lh = _parseFnPt(p.getAttribute('data-lh'), 6, 40, true);
      const z = _parseFnPt(p.getAttribute('data-z'), 4.5, 36, true);
      if (p.textContent.trim() || p.querySelector('br')) {
        out.push({ cls, align, mt, mb, lh, z, html: p.innerHTML });
      }
    });
    return out;
  };

  function _wrapInlineRange(root, startChar, endChar, mkWrapper) {
    if (endChar <= startChar) return;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const hits = [];
    let pos = 0;
    let nd;
    while ((nd = tw.nextNode())) {
      const len = nd.nodeValue.length;
      const s = pos, e = pos + len;
      if (e > startChar && s < endChar) {
        hits.push({ nd, from: Math.max(0, startChar - s), to: Math.min(len, endChar - s) });
      }
      pos = e;
      if (pos >= endChar) break;
    }
    hits.forEach((h) => {
      if (h.to <= h.from || !h.nd.parentNode) return;
      let target = h.nd;
      if (h.to < target.nodeValue.length) target.splitText(h.to);
      if (h.from > 0) target = target.splitText(h.from);
      if (!target.nodeValue) return;
      const w = mkWrapper();
      target.parentNode.insertBefore(w, target);
      w.appendChild(target);
    });
  }

  window.applyFnAutoRulesToHtml = function applyFnAutoRulesToHtml(inlineHtml, autoCfg) {
    const html = String(inlineHtml || '');
    if (!html || !autoCfg || (!autoCfg.leadBold && !autoCfg.parSmall)) return html;
    const tpl = document.createElement('template');
    tpl.innerHTML = html;

    if (autoCfg.leadBold) {
      const txt = tpl.content.textContent || '';
      const leadWs = (txt.match(/^\s*/) || [''])[0].length;
      let endOff = -1;
      if (autoCfg.leadMode === 'words') {
        const wordsN = Math.max(1, Math.min(6, parseInt(autoCfg.leadWords, 10) || 2));
        const rest = txt.slice(leadWs);
        const reW = /\S+/g;
        let cnt = 0, m;
        while ((m = reW.exec(rest)) && cnt < wordsN) {
          cnt++;
          endOff = leadWs + m.index + m[0].length;
        }
      } else {
        const rest = txt.slice(leadWs);
        const ci = rest.indexOf(':');
        if (ci > 0 && ci <= 85) endOff = leadWs + ci + 1;
      }
      if (endOff > leadWs) {
        _wrapInlineRange(tpl.content, leadWs, endOff, () => {
          const b = document.createElement('b');
          b.className = 'fn-auto-lead';
          b.setAttribute('data-fn-auto', '1');
          if (autoCfg.leadColor) b.style.color = autoCfg.leadColor;
          return b;
        });
      }
    }

    if (autoCfg.parSmall) {
      const txt = tpl.content.textContent || '';
      const spans = [];
      const stack = [];
      for (let i = 0; i < txt.length; i++) {
        const ch = txt[i];
        if (ch === '(' || ch === '[') {
          stack.push({ ch, i });
        } else if (ch === ')' || ch === ']') {
          const want = ch === ')' ? '(' : '[';
          for (let k = stack.length - 1; k >= 0; k--) {
            if (stack[k].ch === want) {
              const openIdx = stack[k].i;
              stack.length = k;
              if (k === 0 && i > openIdx + 1) spans.push([openIdx, i + 1]);
              break;
            }
          }
        }
      }
      const pct = Math.max(50, Math.min(100, parseFloat(autoCfg.parSmallPct) || 80));
      for (let si = spans.length - 1; si >= 0; si--) {
        _wrapInlineRange(tpl.content, spans[si][0], spans[si][1], () => {
          const sp = document.createElement('span');
          sp.className = 'fn-auto-parsmall';
          sp.setAttribute('data-fn-auto', '1');
          sp.style.fontSize = pct + '%';
          return sp;
        });
      }
    }

    const tmp = document.createElement('div');
    tmp.appendChild(tpl.content.cloneNode(true));
    return tmp.innerHTML;
  };

  function _fnRawToEditorInnerHtml(rawVal) {
    const paras = window.fnValueToParagraphs(rawVal);
    if (!paras.length) return '<p><br></p>';
    return paras.map((p) => {
      const clsAttr = p.cls ? ' class="' + p.cls + '"' : '';
      const alAttr = p.align ? ' data-al="' + p.align + '"' : '';
      const mtAttr = p.mt ? ' data-mt="' + p.mt + '"' : '';
      const mbAttr = p.mb ? ' data-mb="' + p.mb + '"' : '';
      const lhAttr = p.lh ? ' data-lh="' + p.lh + '"' : '';
      const zAttr = p.z ? ' data-z="' + p.z + '"' : '';
      const stStr = _fnParaStyleStr(p, false);
      const stAttr = stStr ? ' style="' + stStr + '"' : '';
      return '<p' + clsAttr + alAttr + mtAttr + mbAttr + lhAttr + zAttr + stAttr + '>' + (p.html || '<br>') + '</p>';
    }).join('');
  }

  let _fnRenderDebTimer = null;
  let _activeFnEd = null;
  let _lastFnRange = null;

  function _isPageFnEl(el) {
    return !!(el && el.nodeType === 1 && el.dataset && (el.dataset.cv === 'fna' || el.dataset.cv === 'fnb') && el.classList && el.classList.contains('fntxt'));
  }

  function _getActivePageFnEl() {
    try {
      const sel = window.getSelection();
      if (sel && sel.anchorNode) {
        const ancEl = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
        const hit = ancEl && ancEl.closest ? ancEl.closest('#pages .footnotes .fntxt[data-cv].liveedit') : null;
        if (hit) return hit;
      }
      if (typeof CV_EL !== 'undefined' && CV_EL && document.body.contains(CV_EL) &&
          CV_EL.classList && CV_EL.classList.contains('liveedit') && _isPageFnEl(CV_EL)) {
        return CV_EL;
      }
    } catch (_) {}
    return null;
  }

  function _getFnCaretTextOffset(fnEl) {
    if (!fnEl) return 0;
    try {
      const sel = window.getSelection();
      let r = (sel && sel.rangeCount && fnEl.contains(sel.startContainer)) ? sel.getRangeAt(0) : null;
      if (!r && _lastFnRange && fnEl.contains(_lastFnRange.startContainer)) r = _lastFnRange;
      if (!r && typeof CV_RANGE !== 'undefined' && CV_RANGE && fnEl.contains(CV_RANGE.startContainer)) r = CV_RANGE;
      if (!r) return 0;
      const node = r.startContainer, offset = r.startOffset;
      const cmp = document.createRange();
      cmp.selectNodeContents(fnEl);
      cmp.setEnd(node, offset);
      const w = document.createTreeWalker(fnEl, NodeFilter.SHOW_TEXT);
      let n, acc = 0;
      while ((n = w.nextNode())) {
        if (n.parentElement && n.parentElement.closest('.fnno,[contenteditable="false"]')) continue;
        if (n === node) return acc + Math.min(offset, n.data.length);
        if (cmp.comparePoint(n, 0) > 0) break;
        if (cmp.comparePoint(n, n.data.length) <= 0) acc += n.data.length;
        else if (n === cmp.endContainer) acc += Math.max(0, Math.min(n.data.length, cmp.endOffset));
      }
      return acc;
    } catch (_) {
      return 0;
    }
  }

  window._setActivePageFnCaret = function (fnEl) {
    if (!_isPageFnEl(fnEl)) return;
    _activeFnEd = fnEl;
    const sel = window.getSelection();
    if (sel && sel.rangeCount && fnEl.contains(sel.anchorNode)) {
      _lastFnRange = sel.getRangeAt(0).cloneRange();
    } else if (typeof CV_RANGE !== 'undefined' && CV_RANGE && fnEl.contains(CV_RANGE.commonAncestorContainer)) {
      _lastFnRange = CV_RANGE.cloneRange();
    }
    _syncFnToolbarState();
  };

  function _scheduleFnLiveRender() {
    clearTimeout(_fnRenderDebTimer);
    _fnRenderDebTimer = setTimeout(() => {
      try { (window.renderKeepScroll || render)(); sched(); } catch (e) {}
    }, 150);
  }

  function _commitFnEdValue(fnEd, opts) {
    if (!fnEd) return;
    if (_isPageFnEl(fnEd)) {
      const k = fnEd.dataset.cv;
      const idx = +(fnEd.dataset.cvIdx || 0);
      const savedOff = _getFnCaretTextOffset(fnEd);
      if (typeof commit === 'function') commit();
      if (typeof cvSetLine === 'function') cvSetLine(k, idx, fnEd.innerHTML);
      if (typeof commit === 'function') commit();
      try { localStorage.setItem('bk3', JSON.stringify({ S, html: ed.innerHTML })); } catch (e) {}
      if (opts && opts.reRenderNow) {
        if (typeof window._cancelCvEdit === 'function') window._cancelCvEdit();
        (window.renderKeepScroll || render)();
        if (typeof window._reopenFnCv === 'function') window._reopenFnCv(k, idx, savedOff, true);
      } else {
        try { if (typeof syncCT === 'function') syncCT(); } catch (_) {}
      }
      return;
    }
    const ser = fnEd.getAttribute('data-fn-rich');
    const id = fnEd.getAttribute('data-fn-id');
    if (!id) return;
    const clean = window.sanitizeFnRichHtml(fnEd.innerHTML);
    if (ser === 'b') {
      S.fnb = S.fnb || {};
      S.fnb[id] = clean;
    } else {
      S.fns = S.fns || {};
      S.fns[id] = clean;
    }
    try { sched(); } catch (e) {}
    _scheduleFnLiveRender();
    // Sync Gallery mini-list mirror if not focused there
    const galMirror = document.querySelector((ser === 'b' ? '#fnlistb' : '#fnlist') + ' .fn-rich-ed[data-fn-id="' + id + '"]');
    if (galMirror && galMirror !== fnEd && document.activeElement !== galMirror) {
      galMirror.innerHTML = _fnRawToEditorInnerHtml(clean);
    }
    const barMirror = document.querySelector('#fnEditorItems .fn-rich-ed[data-fn-rich="' + ser + '"][data-fn-id="' + id + '"]');
    if (barMirror && barMirror !== fnEd && document.activeElement !== barMirror) {
      barMirror.innerHTML = _fnRawToEditorInnerHtml(clean);
    }
  }

  function _saveFnCaret(fnEd) {
    try {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && fnEd && fnEd.contains(sel.anchorNode)) {
        _activeFnEd = fnEd;
        _lastFnRange = sel.getRangeAt(0).cloneRange();
      }
    } catch (_) {}
  }

  function _restoreFnCaret() {
    const pageFn = _getActivePageFnEl();
    let fnEd = _activeFnEd;
    if (pageFn && (!fnEd || !document.body.contains(fnEd) || _isPageFnEl(fnEd) || !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.fn-rich-ed')))) {
      fnEd = pageFn;
      _activeFnEd = pageFn;
    }
    if (!fnEd || !document.body.contains(fnEd)) {
      fnEd = pageFn || document.querySelector('#fnEditorItems .fn-rich-ed');
      if (!fnEd) return null;
      _activeFnEd = fnEd;
    }
    fnEd.focus({ preventScroll: true });
    try {
      const sel = window.getSelection();
      if (_lastFnRange && fnEd.contains(_lastFnRange.commonAncestorContainer)) {
        sel.removeAllRanges();
        sel.addRange(_lastFnRange);
      } else if (_isPageFnEl(fnEd) && typeof CV_RANGE !== 'undefined' && CV_RANGE && fnEd.contains(CV_RANGE.commonAncestorContainer)) {
        sel.removeAllRanges();
        sel.addRange(CV_RANGE);
      } else {
        const lastP = fnEd.querySelector('.fn-p:last-of-type') || fnEd.lastElementChild || fnEd;
        const r = document.createRange();
        r.selectNodeContents(lastP);
        r.collapse(false);
        sel.removeAllRanges();
        sel.addRange(r);
      }
    } catch (_) {}
    return fnEd;
  }

  function _getSelectedFnParagraphs(fnEd) {
    const isPage = _isPageFnEl(fnEd);
    const pSel = isPage ? '.fn-p' : ':scope > p';
    const ps = [...fnEd.querySelectorAll(pSel)];
    if (!ps.length) {
      const p = document.createElement(isPage ? 'div' : 'p');
      if (isPage) p.className = 'fn-p fn-p-inline0';
      [...fnEd.childNodes].forEach((ch) => {
        if (isPage && ch.nodeType === 1 && ch.classList && ch.classList.contains('fnno')) return;
        p.appendChild(ch);
      });
      if (!p.childNodes.length) p.innerHTML = '<br>';
      fnEd.appendChild(p);
      return [p];
    }
    const sel = window.getSelection();
    let rng = (sel && sel.rangeCount && fnEd.contains(sel.anchorNode)) ? sel.getRangeAt(0) : null;
    if (!rng && _lastFnRange && fnEd.contains(_lastFnRange.commonAncestorContainer)) rng = _lastFnRange;
    if (!rng && isPage && typeof CV_RANGE !== 'undefined' && CV_RANGE && fnEd.contains(CV_RANGE.commonAncestorContainer)) rng = CV_RANGE;
    if (!rng) return [ps[0]];
    const hit = ps.filter((p) => {
      try { return rng.intersectsNode(p); } catch (_) { return false; }
    });
    if (hit.length) return hit;
    const anc = rng.startContainer.nodeType === 1 ? rng.startContainer : rng.startContainer.parentElement;
    const pAnc = anc && anc.closest ? anc.closest(isPage ? '.fn-p' : 'p') : null;
    return (pAnc && fnEd.contains(pAnc)) ? [pAnc] : [ps[0]];
  }

  function _getFnCaretParagraph(fnEd) {
    if (!fnEd) return null;
    const isPage = _isPageFnEl(fnEd);
    const sel = window.getSelection();
    let anc = (sel && sel.rangeCount && fnEd.contains(sel.anchorNode)) ? sel.anchorNode : null;
    if (!anc && _lastFnRange && fnElContains(_lastFnRange)) anc = _lastFnRange.startContainer;
    if (!anc && isPage && typeof CV_RANGE !== 'undefined' && CV_RANGE && fnEd.contains(CV_RANGE.startContainer)) anc = CV_RANGE.startContainer;
    function fnElContains(rg) {
      try { return !!(rg && fnEd.contains(rg.startContainer)); } catch (_) { return false; }
    }
    const el = anc ? (anc.nodeType === 1 ? anc : anc.parentElement) : null;
    const hitP = el && el.closest ? el.closest(isPage ? '.fn-p' : 'p') : null;
    if (hitP && fnEd.contains(hitP)) return hitP;
    return fnEd.querySelector(isPage ? '.fn-p' : ':scope > p');
  }

  function _syncFnToolbarState() {
    const tb = $('fnRichToolbar');
    if (!tb) return;
    let fnEd = _getActivePageFnEl() || _activeFnEd;
    const sel = window.getSelection();
    if (sel && sel.anchorNode) {
      const el = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
      const hitEd = el && el.closest ? (el.closest('.fn-rich-ed') || el.closest('#pages .footnotes .fntxt[data-cv].liveedit')) : null;
      if (hitEd) fnEd = hitEd;
    }
    if (!fnEd || !document.body.contains(fnEd)) return;
    const setAct = (selStr, on) => {
      const b = tb.querySelector(selStr);
      if (b) b.classList.toggle('on', !!on);
    };
    const isPage = _isPageFnEl(fnEd);
    const hasSelInside = document.activeElement === fnEd || (sel && sel.anchorNode && fnEd.contains(sel.anchorNode)) || (_lastFnRange && fnEd.contains(_lastFnRange.startContainer));
    if (hasSelInside) {
      const refNode = (sel && sel.anchorNode && fnEd.contains(sel.anchorNode))
        ? sel.anchorNode
        : (_lastFnRange && fnEd.contains(_lastFnRange.startContainer) ? _lastFnRange.startContainer : null);
      const ancEl = refNode ? (refNode.nodeType === 1 ? refNode : refNode.parentElement) : null;
      setAct('[data-fncmd="bold"]', !!(ancEl && ancEl.closest('b,strong')));
      setAct('[data-fncmd="italic"]', !!(ancEl && ancEl.closest('i,em')));
      setAct('[data-fncmd="underline"]', !!(ancEl && ancEl.closest('u,ins')));
      setAct('[data-fncmd="small"]', !!(ancEl && ancEl.closest('small')));
      const p = _getFnCaretParagraph(fnEd);
      const al = (p && fnEd.contains(p)) ? (p.getAttribute('data-al') || '') : '';
      const defAl = isPage ? ((fnEd.dataset.cv === 'fnb' ? S.fnbal : S.fnal) || 'right') : 'right';
      tb.querySelectorAll('[data-fnal]').forEach((btn) => {
        btn.classList.toggle('on', btn.getAttribute('data-fnal') === (al || defAl));
      });
      const stCls = (p && fnEd.contains(p))
        ? (p.classList.contains('fh1') ? 'fh1' : p.classList.contains('fh2') ? 'fh2' : p.classList.contains('fh3') ? 'fh3' : '')
        : '';
      tb.querySelectorAll('[data-fnst]').forEach((btn) => {
        btn.classList.toggle('on', btn.getAttribute('data-fnst') === stCls);
      });
    }
  }
  window._syncFnToolbarState = _syncFnToolbarState;
  window._getFnParaStyleKeyAtCaret = function () {
    const fnEl = _getActivePageFnEl();
    if (!fnEl) return null;
    const p = _getFnCaretParagraph(fnEl);
    if (!p) return 'body';
    if (p.classList.contains('fh1')) return 'title';
    if (p.classList.contains('fh2')) return 'sub';
    if (p.classList.contains('fh3')) return 'h3';
    return 'body';
  };

  function _applyFnInlineWrapper(fnEd, mode, value) {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !fnEd.contains(sel.anchorNode)) return;
    const r = sel.getRangeAt(0);
    const isPage = _isPageFnEl(fnEd);
    const pClosest = (el) => (el && el.closest ? el.closest(isPage ? '.fn-p' : 'p') : null);
    if (mode === 'bold' || mode === 'italic' || mode === 'underline') {
      try { document.execCommand('styleWithCSS', false, false); } catch (_) {}
      document.execCommand(mode, false, null);
      _commitFnEdValue(fnEd);
      _saveFnCaret(fnEd);
      _syncFnToolbarState();
      return;
    }
    const ancEl = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
    if (mode === 'small') {
      const exSmall = ancEl && ancEl.closest ? ancEl.closest('small') : null;
      if (exSmall && fnEd.contains(exSmall) && r.collapsed) {
        const frag = document.createDocumentFragment();
        while (exSmall.firstChild) frag.appendChild(exSmall.firstChild);
        exSmall.replaceWith(frag);
        _commitFnEdValue(fnEd);
        _saveFnCaret(fnEd);
        _syncFnToolbarState();
        return;
      }
      if (!r.collapsed) {
        const frag = r.extractContents();
        const hasSm = frag.querySelector && frag.querySelector('small');
        if (exSmall && fnEd.contains(exSmall)) {
          // unwrap if inside existing small
          r.insertNode(frag);
          const unwrapTarget = exSmall;
          if (!unwrapTarget.textContent) unwrapTarget.remove();
        } else if (hasSm && !frag.textContent.replace(hasSm.textContent, '').trim()) {
          frag.querySelectorAll('small').forEach((s) => s.replaceWith(...s.childNodes));
          r.insertNode(frag);
        } else {
          const sm = document.createElement('small');
          sm.appendChild(frag);
          r.insertNode(sm);
          r.selectNodeContents(sm);
        }
      } else {
        const sm = document.createElement('small');
        sm.appendChild(document.createTextNode('\u200B'));
        r.insertNode(sm);
        r.selectNodeContents(sm);
        r.collapse(false);
      }
      sel.removeAllRanges();
      sel.addRange(r);
      _commitFnEdValue(fnEd);
      _saveFnCaret(fnEd);
      _syncFnToolbarState();
      return;
    }
    if (mode === 'size' || mode === 'color' || mode === 'clearFmt') {
      if (mode === 'clearFmt') {
        if (!r.collapsed) {
          const frag = r.extractContents();
          frag.querySelectorAll('b,strong,i,em,u,ins,small,span').forEach((el) => el.replaceWith(...el.childNodes));
          r.insertNode(frag);
        } else {
          const sp = ancEl && ancEl.closest ? ancEl.closest('span[data-c],span[data-z]') : null;
          if (sp && fnEd.contains(sp)) sp.replaceWith(...sp.childNodes);
          const curP = pClosest(ancEl);
          if (curP && fnEd.contains(curP) && curP.hasAttribute('data-z')) {
            curP.removeAttribute('data-z');
            curP.style.removeProperty('font-size');
          }
        }
      } else if (mode === 'color') {
        const hex = String(value || '').trim();
        if (!hex && ancEl && ancEl.closest) {
          const sp = ancEl.closest('span[data-c]');
          if (sp && fnEd.contains(sp)) sp.replaceWith(...sp.childNodes);
        } else if (hex) {
          if (r.collapsed) {
            const p = pClosest(ancEl);
            if (p && fnEd.contains(p)) r.selectNodeContents(p);
          }
          const frag = r.extractContents();
          frag.querySelectorAll('span[data-c]').forEach((s) => {
            s.removeAttribute('data-c');
            s.style.removeProperty('color');
            if (!s.getAttribute('data-z')) s.replaceWith(...s.childNodes);
          });
          const sp = document.createElement('span');
          sp.setAttribute('data-c', hex);
          sp.style.color = hex;
          sp.appendChild(frag);
          r.insertNode(sp);
          r.selectNodeContents(sp);
          sel.removeAllRanges();
          sel.addRange(r);
        }
      } else if (mode === 'size') {
        const pt = parseFloat(value);
        if (!Number.isFinite(pt) || pt <= 0) {
          if (ancEl && ancEl.closest) {
            const sp = ancEl.closest('span[data-z]');
            if (sp && fnEd.contains(sp)) sp.replaceWith(...sp.childNodes);
            const curP = pClosest(ancEl);
            if (curP && fnEd.contains(curP) && curP.hasAttribute('data-z')) {
              curP.removeAttribute('data-z');
              curP.style.removeProperty('font-size');
            }
          }
        } else {
          const clamped = Math.round(Math.max(4.5, Math.min(36, pt)) * 100) / 100;
          if (r.collapsed) {
            const ps = _getSelectedFnParagraphs(fnEd);
            ps.forEach((p) => {
              p.querySelectorAll('span[data-z]').forEach((s) => {
                if (s.textContent === p.textContent) {
                  s.removeAttribute('data-z');
                  s.style.removeProperty('font-size');
                  if (!s.getAttribute('data-c')) s.replaceWith(...s.childNodes);
                }
              });
              p.setAttribute('data-z', String(clamped));
              p.style.fontSize = clamped + 'pt';
            });
          } else {
            const frag = r.extractContents();
            frag.querySelectorAll('span[data-z]').forEach((s) => {
              s.removeAttribute('data-z');
              s.style.removeProperty('font-size');
              if (!s.getAttribute('data-c')) s.replaceWith(...s.childNodes);
            });
            const sp = document.createElement('span');
            sp.setAttribute('data-z', clamped + 'pt');
            sp.style.fontSize = clamped + 'pt';
            sp.appendChild(frag);
            r.insertNode(sp);
            r.selectNodeContents(sp);
            sel.removeAllRanges();
            sel.addRange(r);
          }
        }
      }
      _commitFnEdValue(fnEd, { reRenderNow: isPage });
      _saveFnCaret(fnEd);
      _syncFnToolbarState();
    }
  }

  function _bindRichFnEdEvents(fnEd) {
    if (!fnEd || fnEd._fnRichBound) return;
    fnEd._fnRichBound = true;
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (_) {}

    fnEd.addEventListener('focus', () => {
      _activeFnEd = fnEd;
      try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (_) {}
      const pv = $('fnEditorPreview');
      if (pv) pv.querySelectorAll('.fn-editor-item.active').forEach((it) => it.classList.remove('active'));
      const item = fnEd.closest('.fn-editor-item');
      if (item) item.classList.add('active');
      _saveFnCaret(fnEd);
      _syncFnToolbarState();
    });

    fnEd.addEventListener('mouseup', () => { _saveFnCaret(fnEd); _syncFnToolbarState(); });
    fnEd.addEventListener('keyup', () => { _saveFnCaret(fnEd); _syncFnToolbarState(); });

    fnEd.addEventListener('keydown', (e) => {
      const k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        if (k === 'b' || e.code === 'KeyB') {
          e.preventDefault(); e.stopPropagation();
          _applyFnInlineWrapper(fnEd, 'bold');
          return;
        }
        if (k === 'i' || e.code === 'KeyI') {
          e.preventDefault(); e.stopPropagation();
          _applyFnInlineWrapper(fnEd, 'italic');
          return;
        }
        if (k === 'u' || e.code === 'KeyU') {
          e.preventDefault(); e.stopPropagation();
          _applyFnInlineWrapper(fnEd, 'underline');
          return;
        }
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (_) {}
        const sel = window.getSelection();
        const anc = sel && sel.anchorNode ? (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement) : null;
        const curP = anc && anc.closest ? anc.closest('p') : null;
        const wasHeading = !!(curP && fnEd.contains(curP) && (curP.classList.contains('fh1') || curP.classList.contains('fh2') || curP.classList.contains('fh3')));
        setTimeout(() => {
          if (!fnEd.querySelector(':scope > p')) {
            const p = document.createElement('p');
            while (fnEd.firstChild) p.appendChild(fnEd.firstChild);
            if (!p.childNodes.length) p.innerHTML = '<br>';
            fnEd.appendChild(p);
          }
          if (wasHeading) {
            const selNow = window.getSelection();
            const ancNow = selNow && selNow.anchorNode ? (selNow.anchorNode.nodeType === 1 ? selNow.anchorNode : selNow.anchorNode.parentElement) : null;
            const newP = ancNow && ancNow.closest ? ancNow.closest('p') : null;
            if (newP && newP !== curP && fnEd.contains(newP)) {
              newP.classList.remove('fh1', 'fh2', 'fh3');
              newP.removeAttribute('data-al');
              newP.style.removeProperty('text-align');
            }
          }
          _commitFnEdValue(fnEd);
          _saveFnCaret(fnEd);
          _syncFnToolbarState();
        }, 0);
      }
    });

    fnEd.addEventListener('paste', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const dt = e.clipboardData;
      const htmlPaste = dt ? dt.getData('text/html') : '';
      const txtPaste = dt ? dt.getData('text/plain') : '';
      let insHtml = '';
      if (htmlPaste) {
        insHtml = window.sanitizeFnRichHtml(htmlPaste);
      }
      if (!insHtml && txtPaste) {
        const cleanTxt = typeof flipS === 'function' ? flipS(txtPaste) : txtPaste;
        const unescTxt = _unescapeFnHtmlTags(cleanTxt);
        if (/<(?:p|b|i|u|small|br|span|div|strong|em)\b/i.test(unescTxt)) {
          const prepped = /<(?:p|div)\b/i.test(unescTxt)
            ? unescTxt
            : unescTxt.replace(/\r\n?/g, '\n').split(/\n+/).map((ln) => '<p>' + ln + '</p>').join('');
          insHtml = window.sanitizeFnRichHtml(prepped);
        } else {
          const lines = cleanTxt.replace(/\r\n?/g, '\n').split(/\n+/);
          insHtml = lines.map((ln) => '<p>' + esc(ln) + '</p>').join('');
        }
      }
      if (!insHtml) return;
      const tpl = document.createElement('template');
      tpl.innerHTML = insHtml;
      const ps = [...tpl.content.querySelectorAll('p')];
      if (ps.length === 1) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount && fnEd.contains(sel.anchorNode)) {
          const r = sel.getRangeAt(0);
          r.deleteContents();
          const frag = document.createDocumentFragment();
          while (ps[0].firstChild) frag.appendChild(ps[0].firstChild);
          r.insertNode(frag);
          r.collapse(false);
          sel.removeAllRanges();
          sel.addRange(r);
        }
      } else if (ps.length > 1) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount && fnEd.contains(sel.anchorNode)) {
          const r = sel.getRangeAt(0);
          r.deleteContents();
          const anc = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
          const curP = anc && anc.closest ? anc.closest('p') : null;
          if (curP && fnEd.contains(curP)) {
            let ref = curP;
            const firstFrag = document.createDocumentFragment();
            while (ps[0].firstChild) firstFrag.appendChild(ps[0].firstChild);
            r.insertNode(firstFrag);
            for (let i = 1; i < ps.length; i++) {
              ref.after(ps[i]);
              ref = ps[i];
            }
          } else {
            document.execCommand('insertHTML', false, insHtml);
          }
        }
      }
      _commitFnEdValue(fnEd);
      _saveFnCaret(fnEd);
    });

    fnEd.addEventListener('input', () => {
      _saveFnCaret(fnEd);
      _commitFnEdValue(fnEd);
      _syncFnToolbarState();
    });

    fnEd.addEventListener('blur', () => {
      const ser = fnEd.getAttribute('data-fn-rich');
      const id = fnEd.getAttribute('data-fn-id');
      const clean = window.sanitizeFnRichHtml(fnEd.innerHTML);
      if (ser === 'b') { S.fnb = S.fnb || {}; S.fnb[id] = clean; }
      else { S.fns = S.fns || {}; S.fns[id] = clean; }
      fnEd.innerHTML = _fnRawToEditorInnerHtml(clean);
      try { v2Commit(); } catch (e) {}
    });
  }

  function _ensureFnRichToolbar() {
    const pv = $('fnEditorPreview'), items = $('fnEditorItems');
    if (!pv || !items) return null;
    let tb = $('fnRichToolbar');
    if (tb) return tb;
    tb = document.createElement('div');
    tb.id = 'fnRichToolbar';
    tb.className = 'fn-rich-toolbar';
    tb.innerHTML =
      '<div class="fn-rtb-grp">' +
      '  <button type="button" class="btn fn-rtb-btn" data-fncmd="bold" title="מודגש (Ctrl+B)"><b>B</b></button>' +
      '  <button type="button" class="btn fn-rtb-btn" data-fncmd="italic" title="נטוי (Ctrl+I)"><i>I</i></button>' +
      '  <button type="button" class="btn fn-rtb-btn" data-fncmd="underline" title="קו תחתון (Ctrl+U)"><u>U</u></button>' +
      '  <button type="button" class="btn fn-rtb-btn" data-fncmd="small" title="הקטנת טקסט מסומן">א׳<small>ק</small></button>' +
      '  <label class="fn-rtb-lbl" title="גודל מילים מסומנות (נק׳)">גודל:<input type="number" id="fnRtbSize" min="5" max="24" step="0.5" placeholder="pt" class="fn-rtb-num"></label>' +
      '  <button type="button" class="btn fn-rtb-btn" id="fnRtbSizeApply" title="החל גודל">החל</button>' +
      '  <label class="fn-rtb-lbl" title="צבע מילים מסומנות">צבע:<input type="color" id="fnRtbColor" value="#111111" class="fn-rtb-col"></label>' +
      '  <button type="button" class="btn fn-rtb-btn" id="fnRtbColorReset" title="נקה צבע / עיצוב מילים">איפוס</button>' +
      '</div>' +
      '<span class="fn-rtb-sep"></span>' +
      '<div class="fn-rtb-grp" title="יישור הפסקה שבה עומד הסמן">' +
      '  <button type="button" class="btn fn-rtb-btn" data-fnal="right" title="יישור פסקה לימין">ימין</button>' +
      '  <button type="button" class="btn fn-rtb-btn" data-fnal="center" title="מרכוז פסקה">מרכז</button>' +
      '  <button type="button" class="btn fn-rtb-btn" data-fnal="left" title="יישור פסקה לשמאל">שמאל</button>' +
      '  <button type="button" class="btn fn-rtb-btn" data-fnal="justify" title="יישור דו-צדדי">דו-צדדי</button>' +
      '</div>' +
      '<span class="fn-rtb-sep"></span>' +
      '<div class="fn-rtb-grp" title="סגנון הפסקה בהערה (מופרד מכותרות הספר)">' +
      '  <button type="button" class="btn fn-rtb-btn" data-fnst="" title="פסקת הערה רגילה">רגיל</button>' +
      '  <button type="button" class="btn fn-rtb-btn" data-fnst="fh1" title="כותרת הערה 1 (צמודה לפסקה שאחריה)">כותרת 1</button>' +
      '  <button type="button" class="btn fn-rtb-btn" data-fnst="fh2" title="כותרת הערה 2 (צמודה לפסקה שאחריה)">כותרת 2</button>' +
      '  <button type="button" class="btn fn-rtb-btn" data-fnst="fh3" title="כותרת הערה 3 (צמודה לפסקה שאחריה)">כותרת 3</button>' +
      '</div>' +
      '<span class="fn-rtb-sep"></span>' +
      '<div class="fn-rtb-grp">' +
      '  <button type="button" class="btn fn-rtb-btn pri" id="fnRtbAddA" title="הוסף הערת שוליים א׳ במיקום הסמן במסמך">+ א׳</button>' +
      '  <button type="button" class="btn fn-rtb-btn" id="fnRtbAddB" title="הוסף הערת שוליים ב׳ במיקום הסמן במסמך">+ ב׳</button>' +
      '</div>';

    pv.insertBefore(tb, items);

    tb.addEventListener('mousedown', (e) => {
      if (e.target.tagName !== 'INPUT') e.preventDefault();
    });

    tb.querySelectorAll('[data-fncmd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fnEd = _restoreFnCaret();
        if (!fnEd) return;
        _applyFnInlineWrapper(fnEd, btn.getAttribute('data-fncmd'));
      });
    });

    const szBtn = $('fnRtbSizeApply'), szInp = $('fnRtbSize');
    if (szBtn && szInp) {
      szBtn.addEventListener('click', () => {
        const fnEd = _restoreFnCaret();
        if (!fnEd) return;
        _applyFnInlineWrapper(fnEd, 'size', szInp.value);
      });
    }
    const colInp = $('fnRtbColor');
    if (colInp) {
      colInp.addEventListener('input', () => {
        const fnEd = _restoreFnCaret();
        if (!fnEd) return;
        _applyFnInlineWrapper(fnEd, 'color', colInp.value);
      });
      colInp.addEventListener('change', () => {
        const fnEd = _restoreFnCaret();
        if (!fnEd) return;
        _applyFnInlineWrapper(fnEd, 'color', colInp.value);
      });
    }
    const colReset = $('fnRtbColorReset');
    if (colReset) {
      colReset.addEventListener('click', () => {
        const fnEd = _restoreFnCaret();
        if (!fnEd) return;
        _applyFnInlineWrapper(fnEd, 'clearFmt');
      });
    }

    tb.querySelectorAll('[data-fnal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fnEd = _restoreFnCaret();
        if (!fnEd) return;
        const al = btn.getAttribute('data-fnal');
        const ps = _getSelectedFnParagraphs(fnEd);
        ps.forEach((p) => {
          if (al === 'right' || !al) {
            p.setAttribute('data-al', 'right');
            p.style.textAlign = 'right';
          } else {
            p.setAttribute('data-al', al);
            p.style.textAlign = al;
          }
        });
        _commitFnEdValue(fnEd, { reRenderNow: _isPageFnEl(fnEd) });
        _saveFnCaret(fnEd);
        _syncFnToolbarState();
      });
    });

    tb.querySelectorAll('[data-fnst]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fnEd = _restoreFnCaret();
        if (!fnEd) return;
        const st = btn.getAttribute('data-fnst');
        const ser = fnEd.getAttribute('data-fn-rich') === 'b' || (fnEd.dataset && fnEd.dataset.cv === 'fnb');
        const ps = _getSelectedFnParagraphs(fnEd);
        ps.forEach((p) => {
          const wasHead = p.classList.contains('fh1') || p.classList.contains('fh2') || p.classList.contains('fh3');
          p.classList.remove('fh1', 'fh2', 'fh3');
          if (st) {
            p.classList.add(st);
            const lv = st === 'fh1' ? 1 : st === 'fh2' ? 2 : 3;
            const cfg = window.getEffectiveFnHeadCfg(ser, lv);
            p.setAttribute('data-al', cfg.align);
            p.style.textAlign = cfg.align;
          } else if (wasHead) {
            p.removeAttribute('data-al');
            p.style.removeProperty('text-align');
          }
        });
        _commitFnEdValue(fnEd, { reRenderNow: _isPageFnEl(fnEd) });
        _saveFnCaret(fnEd);
        _syncFnToolbarState();
      });
    });

    if ($('fnRtbAddA')) $('fnRtbAddA').onclick = () => { if (typeof window.addFootnote === 'function') window.addFootnote(); };
    if ($('fnRtbAddB')) $('fnRtbAddB').onclick = () => { if (typeof window.addFootnoteB === 'function') window.addFootnoteB(); };

    // Override toggle button cleanly (replaces legacy ai-gemini.js handler)
    const tog = $('fnTog');
    if (tog) {
      tog.onclick = () => {
        pv.classList.toggle('shut');
        tog.textContent = 'הערות שוליים ' + (pv.classList.contains('shut') ? '▸' : '▾');
      };
    }

    if (!window.__v20FnEdClickWired && ed) {
      window.__v20FnEdClickWired = true;
      ed.addEventListener('click', (e) => {
        const ref = e.target && e.target.closest ? e.target.closest('sup.fnref') : null;
        if (!ref) return;
        const idA = ref.getAttribute('data-fn');
        const idB = ref.getAttribute('data-fb');
        const ser = idB ? 'b' : 'a';
        const id = idB || idA;
        if (!id) return;
        e.stopImmediatePropagation();
        pv.classList.add('show');
        pv.classList.remove('shut');
        if (tog) tog.textContent = 'הערות שוליים ▾';
        updateFnEditorBottomPreview();
        const edBox = pv.querySelector('.fn-rich-ed[data-fn-rich="' + ser + '"][data-fn-id="' + id + '"]');
        if (edBox) {
          const item = edBox.closest('.fn-editor-item');
          if (item) {
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            item.style.outline = '2px solid #2563eb';
            setTimeout(() => { item.style.outline = ''; }, 900);
          }
          edBox.focus({ preventScroll: true });
        }
      }, true);
    }

    return tb;
  }

  function updateFnEditorBottomPreview() {
    const pv = $('fnEditorPreview'), items = $('fnEditorItems');
    if (!items || !pv) return;
    _ensureFnRichToolbar();
    const fA = (S.fnOn !== false && S.fns) ? S.fns : {};
    const ksA = Object.keys(fA).sort((a, b) => +a - +b);
    const fB = (S.fnOn !== false && S.fnbOn !== false && S.fnb) ? S.fnb : {};
    const ksB = Object.keys(fB).sort((a, b) => +a - +b);
    pv.classList.toggle('show', ksA.length > 0 || ksB.length > 0);
    const addB = $('fnRtbAddB');
    if (addB) addB.style.display = S.fnbOn === false ? 'none' : '';

    // Never wipe DOM while the user is actively typing inside a rich note box
    if (document.activeElement && items.contains(document.activeElement)) {
      ksA.forEach((n) => {
        const row = items.querySelector('.fn-editor-item[data-fn-series="a"][data-fn-id="' + n + '"] .fn-editor-no');
        if (row) row.textContent = window.fal(n);
      });
      ksB.forEach((n) => {
        const row = items.querySelector('.fn-editor-item[data-fn-series="b"][data-fn-id="' + n + '"] .fn-editor-no');
        if (row) row.textContent = window.fbl(n);
      });
      return;
    }

    const renderGroup = (keys, mapObj, isB) => keys.map((n) => {
      const lbl = isB ? window.fbl(n) : window.fal(n);
      const ser = isB ? 'b' : 'a';
      return '<div class="fn-editor-item' + (isB ? ' fn-editor-item-b' : '') + '" data-fn-series="' + ser + '" data-fn-id="' + esc(n) + '">' +
        '<span class="fn-editor-no"' + (isB ? ' style="color:#0d5a8a"' : '') + '>' + esc(lbl) + '</span>' +
        '<div class="fn-rich-ed" contenteditable="true" spellcheck="false" data-fn-rich="' + ser + '" data-fn-id="' + esc(n) + '">' + _fnRawToEditorInnerHtml(mapObj[n]) + '</div>' +
        '<button type="button" class="btn fn-ed-del" data-fn-bar-del="' + ser + ':' + esc(n) + '" title="מחק הערה">✕</button>' +
        '</div>';
    }).join('');

    const htmlA = renderGroup(ksA, fA, false);
    const htmlB = renderGroup(ksB, fB, true);
    items.innerHTML = htmlA + (htmlA && htmlB ? '<hr class="fn-ed-sep">' : '') + htmlB;

    items.querySelectorAll('.fn-rich-ed').forEach(_bindRichFnEdEvents);
    items.querySelectorAll('[data-fn-bar-del]').forEach((b) => {
      b.onclick = () => {
        const parts = String(b.getAttribute('data-fn-bar-del') || '').split(':');
        const ser = parts[0], id = parts[1];
        if (!id) return;
        commit();
        if (ser === 'b') {
          if (S.fnb) delete S.fnb[id];
          ed.querySelectorAll('sup.fnref[data-fb="' + id + '"]').forEach((x) => x.remove());
        } else {
          if (S.fns) delete S.fns[id];
          ed.querySelectorAll('sup.fnref[data-fn="' + id + '"]').forEach((x) => x.remove());
        }
        if (typeof window.renumberFootnotesByOrder === 'function') window.renumberFootnotesByOrder(true);
        v2Commit();
        refreshFnListA();
        refreshFnListB();
      };
    });
  }

  window.refreshFnListA = function refreshFnListA() {
    ensureV20Defaults();
    const box = $('fnlist');
    const f = S.fns || {}, ks = Object.keys(f).sort((a, b) => +a - +b);
    if (box) {
      box.innerHTML = ks.length
        ? '<div style="font-weight:700;margin:6px 0 3px">' + esc((S.fnat || '').trim() || 'הערות מערכת א׳') + '</div>' +
          ks.map((n) =>
            '<div class="fn-list-row" style="display:flex;gap:5px;align-items:flex-start;margin:4px 0"><b style="padding-top:5px">' + esc(window.fal(n)) + '</b>' +
            '<div class="fn-rich-ed fn-rich-mini" contenteditable="true" spellcheck="false" data-fn-rich="a" data-fn-id="' + esc(n) + '">' + _fnRawToEditorInnerHtml(f[n]) + '</div>' +
            '<button class="btn" type="button" data-fn-del="' + esc(n) + '">מחק</button></div>'
          ).join('')
        : '<span style="color:var(--mut);font-size:.8rem">אין עדיין הערות במערכת א׳.</span>';
      box.querySelectorAll('.fn-rich-ed').forEach(_bindRichFnEdEvents);
      box.querySelectorAll('[data-fn-del]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.fnDel;
          commit();
          delete S.fns[id];
          ed.querySelectorAll('sup.fnref[data-fn="' + id + '"]').forEach((x) => x.remove());
          if (typeof window.renumberFootnotesByOrder === 'function') window.renumberFootnotesByOrder(true);
          v2Commit();
          refreshFnList();
          if (typeof window.__v26RefreshGalleryFnLists === 'function') window.__v26RefreshGalleryFnLists();
        };
      });
    }
    updateFnEditorBottomPreview();
    if (typeof window.__v26RefreshGalleryFnLists === 'function') window.__v26RefreshGalleryFnLists();
  };

  window.refreshFnListB = function refreshFnListB() {
    ensureV20Defaults();
    const box = $('fnlistb');
    const f = S.fnb || {}, ks = Object.keys(f).sort((a, b) => +a - +b);
    if (box) {
      box.innerHTML = ks.length
        ? '<div style="font-weight:700;margin:10px 0 3px">' + esc((S.fnbt || '').trim() || 'הערות מערכת ב׳') + '</div>' +
          ks.map((n) =>
            '<div class="fn-list-row" style="display:flex;gap:5px;align-items:flex-start;margin:4px 0"><b style="padding-top:5px">' + esc(window.fbl(n)) + '</b>' +
            '<div class="fn-rich-ed fn-rich-mini" contenteditable="true" spellcheck="false" data-fn-rich="b" data-fn-id="' + esc(n) + '">' + _fnRawToEditorInnerHtml(f[n]) + '</div>' +
            '<button class="btn" type="button" data-fb-del="' + esc(n) + '">מחק</button></div>'
          ).join('')
        : '<span style="color:var(--mut);font-size:.8rem">אין עדיין הערות במערכת ב׳.</span>';
      box.querySelectorAll('.fn-rich-ed').forEach(_bindRichFnEdEvents);
      box.querySelectorAll('[data-fb-del]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.fbDel;
          commit();
          delete S.fnb[id];
          ed.querySelectorAll('sup.fnref[data-fb="' + id + '"]').forEach((x) => x.remove());
          if (typeof window.renumberFootnotesByOrder === 'function') window.renumberFootnotesByOrder(true);
          v2Commit();
          refreshFnListB();
          if (typeof window.__v26RefreshGalleryFnLists === 'function') window.__v26RefreshGalleryFnLists();
        };
      });
    }
    updateFnEditorBottomPreview();
    if (typeof window.__v26RefreshGalleryFnLists === 'function') window.__v26RefreshGalleryFnLists();
  };

  // Package 8: Automatic footnote renumbering by book order of appearance
  window.renumberFootnotesByOrder = function renumberFootnotesByOrder(silent) {
    if (!ed) return false;
    let changed = false;
    const renumSys = (attr, clsSel, storeKey, labelFn) => {
      const store = S[storeKey] || {};
      const sups = [...ed.querySelectorAll(clsSel)];
      const map = Object.create(null);
      let nextNum = 0;
      sups.forEach((sp) => {
        const oldId = sp.getAttribute(attr);
        if (!oldId) return;
        if (!map[oldId]) {
          nextNum++;
          map[oldId] = String(nextNum);
        }
        const newId = map[oldId];
        const newLbl = labelFn ? labelFn(newId) : newId;
        if (oldId !== newId || sp.textContent !== newLbl) {
          sp.setAttribute(attr, newId);
          sp.textContent = newLbl;
          changed = true;
        }
      });
      const nextStore = {};
      Object.keys(map).forEach((oldId) => {
        if (store[oldId] != null) nextStore[map[oldId]] = store[oldId];
      });
      // Keep any unreferenced notes after referenced ones so text isn't silently discarded
      Object.keys(store).sort((a, b) => (+a || 0) - (+b || 0)).forEach((oldId) => {
        if (!map[oldId] && store[oldId] != null && window.fnPlainText(store[oldId]).trim()) {
          nextNum++;
          nextStore[String(nextNum)] = store[oldId];
          if (String(nextNum) !== String(oldId)) changed = true;
        }
      });
      const oldKeys = Object.keys(store), newKeys = Object.keys(nextStore);
      if (oldKeys.length !== newKeys.length || newKeys.some((k) => nextStore[k] !== store[k])) changed = true;
      S[storeKey] = nextStore;
    };
    renumSys('data-fn', 'sup.fnref[data-fn]', 'fns', (id) => window.formatFnInTextMark(id, false));
    renumSys('data-fb', 'sup.fnref[data-fb]', 'fnb', (id) => window.formatFnInTextMark(id, true));
    if (changed) {
      try { refreshFnList(); } catch (e) {}
      try { refreshFnListB(); } catch (e) {}
      if (!silent) {
        try { (window.renderKeepScroll || render)(); sched(); } catch (e) {}
      }
    }
    return changed;
  };
  (function wireAutoFnOrderListeners() {
    if (window.__v26FnOrderWired || !ed) return;
    window.__v26FnOrderWired = true;
    let fnOrdTimer = null;
    const checkOrder = () => {
      clearTimeout(fnOrdTimer);
      fnOrdTimer = setTimeout(() => {
        if (window.renumberFootnotesByOrder(true)) {
          try { (window.renderKeepScroll || render)(); sched(); } catch (e) {}
        }
      }, 260);
    };
    ed.addEventListener('input', checkOrder);
    ed.addEventListener('paste', checkOrder);
  })();

  function prepareFnCaretBeforePrompt() {
    try {
      const g = getSelection();
      const pagesEl = $('pages');
      if (g && g.rangeCount > 0) {
        const r0 = g.getRangeAt(0);
        // If selection is in #pages live-edit paragraph, collapse to end and map to #ed
        if (pagesEl && pagesEl.contains(r0.commonAncestorContainer)) {
          if (!r0.collapsed) {
            r0.collapse(false);
            g.removeAllRanges();
            g.addRange(r0);
          }
          if (typeof window._flushLiveEdit === 'function') window._flushLiveEdit();
          if (typeof window._mapSel === 'function') window._mapSel(true);
        }
      }
      if (g && g.rangeCount > 0 && ed.contains(g.anchorNode)) {
        const r = g.getRangeAt(0);
        if (!r.collapsed) {
          r.collapse(false);
        }
        const ancEl = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
        const supEl = ancEl && ancEl.closest ? ancEl.closest('sup.fnref') : null;
        if (supEl && ed.contains(supEl)) {
          r.setStartAfter(supEl);
          r.collapse(true);
        }
        g.removeAllRanges();
        g.addRange(r);
        try { if (typeof LASTR !== 'undefined') LASTR = r.cloneRange(); } catch (_) {}
      } else if (typeof LASTR !== 'undefined' && LASTR && ed.contains(LASTR.commonAncestorContainer)) {
        const r = LASTR.cloneRange();
        if (!r.collapsed) r.collapse(false);
        const ancEl = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
        const supEl = ancEl && ancEl.closest ? ancEl.closest('sup.fnref') : null;
        if (supEl && ed.contains(supEl)) {
          r.setStartAfter(supEl);
          r.collapse(true);
        }
        LASTR = r.cloneRange();
        ed.focus({ preventScroll: true });
        if (g) {
          g.removeAllRanges();
          g.addRange(r);
        }
      }
    } catch (_) {}
  }

  window.addFootnote = async function addFootnote() {
    ensureV20Defaults();
    if (S.fnOn === false) {
      say('הערות השוליים כבויות כעת. ניתן להפעילן בגלריה ← הערות שוליים.');
      return;
    }
    prepareFnCaretBeforePrompt();
    const n = v2NextFn(), back = keepSel(), txt = await uiPrompt('טקסט הערה (מערכת א׳):', '');
    if (txt === null) return;
    back();
    prepareFnCaretBeforePrompt();
    S.fns = S.fns || {};
    S.fns[n] = window.stripLeadingFnMarker(txt).trim();
    v2InsertAtCaret('<sup class="fnref" data-fn="' + n + '">' + esc(window.formatFnInTextMark(n, false)) + '</sup>');
    window.renumberFootnotesByOrder(true);
    refreshFnList();
    try { (window.renderKeepScroll || render)(); sched(); } catch (e) {}
    say('הערה (מערכת א׳) נוספה והמספור עודכן לפי הסדר');
  };

  window.addFootnoteB = async function addFootnoteB() {
    ensureV20Defaults();
    if (S.fnOn === false || S.fnbOn === false) {
      say("הערות סוג ב' כבויות, אפשר להפעיל בהגדרות");
      return;
    }
    prepareFnCaretBeforePrompt();
    const n = String(Math.max(0, ...Object.keys(S.fnb || {}).map(Number).filter(Number.isFinite)) + 1);
    const back = keepSel(), txt = await uiPrompt('טקסט הערה (מערכת ב׳ — למשל שינויי נוסחאות / מקורות):', '');
    if (txt === null) return;
    back();
    prepareFnCaretBeforePrompt();
    S.fnb = S.fnb || {};
    S.fnb[n] = window.stripLeadingFnMarker(txt).trim();
    v2InsertAtCaret('<sup class="fnref fb" data-fb="' + n + '">' + esc(window.formatFnInTextMark(n, true)) + '</sup>');
    window.renumberFootnotesByOrder(true);
    refreshFnListB();
    try { (window.renderKeepScroll || render)(); sched(); } catch (e) {}
    say('הערה (מערכת ב׳) נוספה והמספור עודכן לפי הסדר');
  };

  if ($('v2fn')) $('v2fn').onclick = window.addFootnote;
  if ($('v2fn2')) $('v2fn2').onclick = window.addFootnote;
  if ($('v2fnb')) $('v2fnb').onclick = window.addFootnoteB;
  if ($('v2fnb_tb')) { $('v2fnb_tb').onclick = null; $('v2fnb_tb').addEventListener('click', () => window.addFootnoteB()); }

  // Upgraded footHtml supporting full independent styling, divider rules/images, captions, columns, flow, hanging indents & gaps for System A & System B
  window.footHtml = function footHtml(fns, t, pg, fbArr) {
    ensureV20Defaults();
    const aArr = Array.isArray(fns) ? fns : [];
    const bArr = (S.fnbOn !== false && Array.isArray(fbArr)) ? fbArr : [];
    if (!aArr.length && !bArr.length) return '';

    const modeA = S.fnam || 'num', styleA = S.fnas || 'plain';
    const modeB = S.fnbm === 'num' ? 'num' : 'heb';
    let styleB = S.fnbs || 'paren';
    if (modeA === modeB && styleA === styleB && !S._fnbsExplicit) {
      styleB = styleB === 'paren' ? 'bracket' : 'paren';
    }

    const renderFnParagraphsHtml = (rawText, lbl, lblStyle, isB) => {
      const autoCfg = window.getEffectiveFnAutoCfg(isB);
      let paras = window.fnValueToParagraphs(rawText);
      if (paras.length && !paras[0].cls) {
        let h0 = window.stripLeadingFnMarker(paras[0].html);
        if (/\.$/.test(lbl)) h0 = h0.replace(/^\s*\.+\s*/, '');
        paras[0] = Object.assign({}, paras[0], { cls: '', html: h0 });
      }
      const makeP = (p, idx) => {
        const isHead = !!(p.cls === 'fh1' || p.cls === 'fh2' || p.cls === 'fh3');
        const processed = isHead ? p.html : window.applyFnAutoRulesToHtml(p.html, autoCfg);
        const inline0 = idx === 0 && !isHead && p.align !== 'center' && p.align !== 'left' && !p.mt && !p.mb;
        const clsList = 'fn-p' + (p.cls ? ' ' + p.cls : '') + (inline0 ? ' fn-p-inline0' : '');
        const alAttr = p.align ? ' data-al="' + p.align + '"' : '';
        const mtAttr = p.mt ? ' data-mt="' + p.mt + '"' : '';
        const mbAttr = p.mb ? ' data-mb="' + p.mb + '"' : '';
        const lhAttr = p.lh ? ' data-lh="' + p.lh + '"' : '';
        const zAttr = p.z ? ' data-z="' + p.z + '"' : '';
        const stStr = _fnParaStyleStr(p, true);
        const stAttr = stStr ? ' style="' + stStr + '"' : '';
        return '<div class="' + clsList + '"' + alAttr + mtAttr + mbAttr + lhAttr + zAttr + stAttr + '>' + processed + '</div>';
      };

      const lblHtml = '<span class="fnno"' + (lblStyle ? ' style="' + lblStyle + '"' : '') + '>' + esc(lbl) + '</span>';
      if (!paras.length) return { firstIsHead: false, firstAlign: '', inner: lblHtml + '<span class="fntxt" data-cv="' + (isB ? 'fnb' : 'fna') + '" data-cv-ph="טקסט ההערה" title="לחצו לעריכת הערת השוליים"></span>' };

      const firstIsHead = !!(paras[0].cls === 'fh1' || paras[0].cls === 'fh2' || paras[0].cls === 'fh3');
      const firstAlign = paras[0].align || '';

      // Group heading chains with immediately following paragraph for keep-with-next across columns & pages
      let parts = [];
      let i = 0;
      while (i < paras.length) {
        const p = paras[i];
        if (p.cls) {
          let grp = makeP(p, i);
          let j = i + 1;
          while (j < paras.length && paras[j].cls) {
            grp += makeP(paras[j], j);
            j++;
          }
          if (j < paras.length) {
            grp += makeP(paras[j], j);
            j++;
          }
          parts.push('<div class="fn-keep-group">' + grp + '</div>');
          i = j;
        } else {
          parts.push(makeP(p, i));
          i++;
        }
      }

      if (firstIsHead) {
        // Bind note number directly with the kept first heading group so label is never orphaned
        const firstPart = parts.shift() || '';
        const mergedFirst = firstPart.startsWith('<div class="fn-keep-group">')
          ? '<div class="fn-keep-group fn-keep-first">' + lblHtml + firstPart.slice('<div class="fn-keep-group">'.length)
          : (lblHtml + firstPart);
        return { firstIsHead: true, firstAlign, inner: mergedFirst + parts.join('') };
      }
      return { firstIsHead: false, firstAlign, inner: parts.join(''), lblHtml };
    };

    const buildRuleHtml = (ruleMode, textStr, alignMode, imgUrl, imgH, imgW) => {
      if (imgUrl) {
        return '<img class="v20-fnrule-img" src="' + imgUrl + '" style="height:' + Math.max(4, Math.min(100, +imgH || 18)) + 'pt;width:' + Math.max(10, Math.min(100, +imgW || 100)) + '%" alt="">';
      }
      const md = ruleMode || 'full';
      if (md === 'none') return '';
      const cleanTxt = String(textStr || '').trim();
      if (md === 'glow' || md === 'classic') {
        const halfC = S.fnRuleHalf ? ' half' : '';
        const sc = Math.max(0.45, Math.min(2.2, (parseFloat(imgH) || 18) / 18)).toFixed(3);
        const wPct = Math.max(20, Math.min(100, parseFloat(imgW) || 100));
        const wingCls = md === 'glow' ? 'bm-wing' : 'fn-wing';
        const titleCls = md === 'glow' ? 'bm-title' : 'footnotes-title';
        const emptyC = cleanTxt ? '' : ' orn-div-empty';
        return '<div class="fnrule ornament-divider-' + md + ' orn-has-wings fnal-' + (alignMode || 'right') + halfC + emptyC + '" style="--fn-scale:' + sc + ';--fn-rule-w:' + wPct + '%">' +
          '<span class="' + wingCls + ' ' + wingCls + '-right" aria-hidden="true"></span>' +
          (cleanTxt ? '<span class="' + titleCls + '">' + esc(cleanTxt) + '</span>' : '') +
          '<span class="' + wingCls + ' ' + wingCls + '-left" aria-hidden="true"></span>' +
          '</div>';
      }
      if (md === 'orn') {
        const cap = cleanTxt || '❖  ❖  ❖';
        return '<div class="fnorn"><i></i><b>' + esc(cap) + '</b><i></i></div>';
      }
      if (md === 'dbl') return '<div class="fnrule dbl"></div>';
      if (md === 'dot') return '<div class="fnrule dot"></div>';
      if (md === 'half' || md === 'short' || md === 'right') return '<div class="fnrule half"></div>';
      return '<div class="fnrule"></div>';
    };

    const getSeriesStyleStr = (isB) => {
      const st = [];
      if (isB) {
        if (S.fnbFont) {
          const cleanFont = String(S.fnbFont).replace(/^[a-z]:/, '').replace(/["'\\;{}<>&]/g, '').trim();
          if (cleanFont) st.push("font-family:'" + cleanFont + "',serif!important");
        }
        const szB = parseFloat(S.fnbSz);
        if (Number.isFinite(szB) && szB >= 4 && szB <= 24) {
          st.push('font-size:' + szB + 'pt!important');
          st.push('line-height:' + (szB * 1.32).toFixed(2) + 'pt!important');
        }
        if (S.fnColorB && /^#[0-9a-f]{3,8}$/i.test(S.fnColorB.trim())) {
          st.push('color:' + S.fnColorB.trim() + '!important');
        }
      } else {
        if (S.fnColorA && /^#[0-9a-f]{3,8}$/i.test(S.fnColorA.trim())) {
          st.push('color:' + S.fnColorA.trim() + '!important');
        }
      }
      return st.join(';');
    };

    const getLabelStyleStr = (isB) => {
      const bold = isB ? (S.fnLblBoldB !== false) : (S.fnLblBoldA !== false);
      const szPct = Math.max(50, Math.min(200, Number(isB ? S.fnLblSizeB : S.fnLblSizeA) || 100));
      const clr = String((isB ? S.fnLblColorB : S.fnLblColorA) || '').trim();
      const st = ['font-weight:' + (bold ? '700' : '400') + '!important'];
      if (szPct !== 100) st.push('font-size:' + szPct + '%!important');
      if (clr && /^#[0-9a-f]{3,8}$/i.test(clr)) st.push('color:' + clr + '!important');
      return st.join(';');
    };

    const buildGroup = (arr, cls, mode, style, isB) => {
      if (!arr.length) return '';
      const ruleMode = isB ? (S.fnbl || 'dot') : (S.fnl || 'full');
      const imgUrl = isB ? (S.fnbRuleImg || '') : (S.fnRuleImg || '');
      const imgH = isB ? (S.fnbRuleH ?? 18) : (S.fnRuleH ?? 18);
      const imgW = isB ? (S.fnbRuleW ?? 100) : (S.fnRuleW ?? 100);
      const al = isB ? (S.fnbal || 'right') : (S.fnal || 'right');
      const capPos = isB ? (S.fnblp || 'none') : (S.fnlp || 'none');
      const rawCap = isB
        ? String(S.fnbt || '').trim()
        : String(S.fnlt || S.fnat || '').trim();
      const isOrnDiv = (ruleMode === 'glow' || ruleMode === 'classic') && !imgUrl;
      const isOrnCenter = ruleMode === 'orn' && !imgUrl;
      const effCapText = (capPos !== 'none')
        ? (rawCap || (isOrnDiv ? 'הערות וביאורים' : ''))
        : '';
      const ruleText = isOrnDiv
        ? (capPos === 'center' ? effCapText : '')
        : (isOrnCenter && capPos !== 'none' ? effCapText : '');
      const effCapPos = (!isOrnDiv && !isOrnCenter && capPos === 'center') ? 'above' : capPos;
      const showExtCap = (effCapPos === 'above' || effCapPos === 'below') && !!effCapText && !isOrnCenter;
      const capHtml = showExtCap
        ? '<div class="fncap fncap-sys fncap-' + cls + '" style="text-align:' + al + '">' + esc(effCapText) + '</div>'
        : '';
      const ruleHtml = buildRuleHtml(ruleMode, ruleText, al, imgUrl, imgH, imgW);

      const colsN = Math.max(1, Math.min(4, parseInt(isB ? S.fnbc : S.fnc, 10) || 1));
      const colCls = colsN >= 2 ? (' cols' + colsN) : ' cols1';
      const isRun = !!(isB ? S.fnbr : S.fnr);
      const isBal = isB ? (S.fnbColBal !== false) : (S.fnColBal !== false);
      const isHang = !isRun && ((isB ? S.fnbh : S.fnh) === 'hang');
      const isFi = !isRun && !!(isB ? S.fnbi : S.fni);
      const nGap = Math.max(0, parseFloat((isB ? S.fnbNoteGap : S.fnNoteGap) ?? 2) || 0);
      const pGap = Math.max(0, parseFloat((isB ? S.fnbParaGap : S.fnParaGap) ?? 1.2) || 0);

      const wrapCls = 'fng-wrap ' + cls + '-wrap fnal-' + al +
        (isRun ? ' fng-run' : ' fng-new') +
        (isBal ? ' fng-bal' : '') +
        (isHang ? ' fng-hang' : '') +
        (isFi ? ' fng-fi' : '');
      const wrapStyle = '--fn-note-gap:' + nGap + 'pt;--fn-para-gap:' + pGap + 'pt;';

      const serStyle = getSeriesStyleStr(isB);
      const lblStyle = getLabelStyleStr(isB);
      const body = '<div class="fng ' + cls + colCls + '"' + (serStyle ? ' style="' + serStyle + '"' : '') + '>' +
        arr.map((x) => {
          const lbl = fnBottomLabel(x.no, mode, style, isB);
          const built = renderFnParagraphsHtml(x.text, lbl, lblStyle, isB);
          const al0Attr = (!built.firstIsHead && built.firstAlign) ? ' data-fn-al0="' + built.firstAlign + '"' : '';
          const cvAttr = 'data-cv="' + (cls === 'fb' ? 'fnb' : 'fna') + '" data-cv-idx="' + esc(x.no) + '" data-cv-ph="טקסט ההערה" title="לחצו לעריכת הערת השוליים"';
          if (built.firstIsHead) {
            return '<span class="fn fn-head-start"' + al0Attr + '><span class="fntxt" ' + cvAttr + '>' + built.inner + '</span></span>';
          }
          return '<span class="fn"' + al0Attr + '>' + (built.lblHtml || '<span class="fnno"' + (lblStyle ? ' style="' + lblStyle + '"' : '') + '>' + esc(lbl) + '</span>') +
            '<span class="fntxt" ' + cvAttr + '>' + built.inner + '</span></span>';
        }).join('') +
        '</div>';

      return '<div class="' + wrapCls + '" style="' + wrapStyle + '" data-fn-sys="' + (isB ? 'b' : 'a') + '">' +
        (effCapPos === 'above' ? capHtml : '') +
        ruleHtml +
        (effCapPos === 'below' ? capHtml : '') +
        body +
        '</div>';
    };

    const A = buildGroup(aArr, 'fa', modeA, styleA, false);
    const B = buildGroup(bArr, 'fb', modeB, styleB, true);

    const al = S.fnal || 'right';
    const fwCls = S.fnFullWidth ? ' fn-fullwidth' : '';
    const gapStyle = '--fn-note-gap:' + Math.max(0, parseFloat(S.fnNoteGap ?? 2) || 0) + 'pt;--fn-para-gap:' + Math.max(0, parseFloat(S.fnParaGap ?? 1.2) || 0) + 'pt;';

    return '<div class="footnotes fnx fn-dual-indep fnal-' + al + fwCls + '" style="' + gapStyle + '">' +
      (S.fnord === 'ba' ? B + A : A + B) +
      '</div>';
  };

  window.applyFootnoteHangingIndents = function applyFootnoteHangingIndents(root) {
    ensureV20Defaults();
    const scope = root || $('pages');
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll('.footnotes .fng-wrap.fng-hang:not(.fng-run) .fn, .footnotes.hang:not(.run):not(.fn-dual-indep) .fn').forEach((fn) => {
      const wrap = fn.closest('.fng-wrap');
      const isB = !!(wrap && wrap.getAttribute('data-fn-sys') === 'b');
      const hMode = (isB ? S.fnbHangMode : S.fnHangMode) || 'fixed';
      const fixPt = Math.max(4, Math.min(120, parseFloat(isB ? S.fnbHangPt : S.fnHangPt) || 18));
      const fnSzPt = Math.max(6, parseFloat(isB ? (S.fnbSz || S.fnsz) : S.fnsz) || 7.5);
      if (fn.classList.contains('fn-head-start')) return;
      const fnno = fn.querySelector(':scope > .fnno');
      const fntxt = fn.querySelector(':scope > .fntxt');
      if (!fnno || !fntxt) return;
      fnno.style.removeProperty('min-width');
      fn.style.removeProperty('--fn-hang-w');
      fn.style.removeProperty('--fn-pull-w');

      const pageBox = fn.closest('.page') || fn.closest('.footnotes') || fn;
      const pr = pageBox.getBoundingClientRect();
      const ch = pageBox.clientHeight || pr.height || 1;
      const zoomScale = pr.height > 10 ? (pr.height / ch) : 1;
      const pxToPt = (px) => (px / (zoomScale || 1)) * 72 / 96;

      const noRect = fnno.getBoundingClientRect();
      const markWpt = Math.max(6, pxToPt(noRect.width));
      const fnRect = fn.getBoundingClientRect();
      const colWpt = Math.max(36, pxToPt(fnRect.width));

      let hangPt = markWpt;
      if (hMode === 'fixed') {
        hangPt = Math.min(colWpt * 0.65, fixPt);
        if (hangPt > markWpt) {
          fnno.style.setProperty('min-width', hangPt.toFixed(2) + 'pt', 'important');
        }
      } else if (hMode === 'word') {
        let wordSpanPt = 0;
        const tw = document.createTreeWalker(fntxt, NodeFilter.SHOW_TEXT, {
          acceptNode: (nd) => (nd.parentElement && nd.parentElement.closest('.fn-psep,.fn-subh,.fh1,.fh2,.fh3'))
            ? NodeFilter.FILTER_REJECT
            : (nd.data && nd.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)
        });
        const tn = tw.nextNode();
        if (tn) {
          const m = /^(\s*)(\S+)(\s*)([\s\S]*)/.exec(tn.data);
          if (m) {
            const wordEnd = m[1].length + m[2].length;
            if (m[4].length > 0 && m[3].length > 0) {
              const rNext = document.createRange();
              rNext.setStart(tn, wordEnd + m[3].length);
              rNext.setEnd(tn, wordEnd + m[3].length + 1);
              const nr = rNext.getBoundingClientRect();
              if (nr.width > 0 && noRect.right > nr.right) {
                wordSpanPt = pxToPt(noRect.right - nr.right);
              }
            }
            if (!wordSpanPt) {
              const rWord = document.createRange();
              rWord.setStart(tn, m[1].length);
              rWord.setEnd(tn, wordEnd);
              const wr = rWord.getBoundingClientRect();
              wordSpanPt = markWpt + pxToPt(wr.width) + fnSzPt * 0.28;
            }
          }
        }
        hangPt = Math.min(colWpt * 0.65, Math.max(markWpt, wordSpanPt || markWpt));
      } else {
        hangPt = Math.min(colWpt * 0.55, markWpt);
      }

      fn.style.setProperty('--fn-hang-w', hangPt.toFixed(2) + 'pt');
      fn.style.setProperty('--fn-pull-w', hangPt.toFixed(2) + 'pt');
    });
  };

  window.balanceFootnoteColumns = function balanceFootnoteColumns(scope) {
    ensureV20Defaults();
    const pagesEl = scope || $('pages');
    if (!pagesEl) return;

    const fnRoots = pagesEl.classList && pagesEl.classList.contains('page')
      ? pagesEl.querySelectorAll('.footnotes')
      : pagesEl.querySelectorAll('.page .footnotes');
    fnRoots.forEach((fnRoot) => {
      const pgEl = fnRoot.closest('.page');
      const pRect = pgEl ? pgEl.getBoundingClientRect() : fnRoot.getBoundingClientRect();
      const zoomScale = pgEl && pgEl.clientHeight ? (pRect.height / pgEl.clientHeight) : 1;
      const pxToPt = (px) => (px / (zoomScale || 1)) * 72 / 96;
      const clip = pgEl && pgEl.querySelector('.clip');
      let maxSlackScreen = 28 * zoomScale;
      if (clip) {
        const cr = clip.getBoundingClientRect();
        const fnR0 = fnRoot.getBoundingClientRect();
        // Find lowest actual body line bottom inside clip
        let bodyLow = cr.top;
        const tailPs = clip.querySelectorAll('.mc p');
        for (let pi = Math.max(0, tailPs.length - 4); pi < tailPs.length; pi++) {
          const rg = document.createRange();
          rg.selectNodeContents(tailPs[pi]);
          const rcs = rg.getClientRects();
          for (let ri = 0; ri < rcs.length; ri++) {
            if (rcs[ri].width > 1 && rcs[ri].height > 2 && rcs[ri].bottom > bodyLow) bodyLow = rcs[ri].bottom;
          }
        }
        const freeAbove = fnR0.top - bodyLow;
        if (freeAbove > 2 * zoomScale) maxSlackScreen = Math.min(maxSlackScreen, freeAbove - 2 * zoomScale);
        else maxSlackScreen = Math.max(0, freeAbove);
      }

      fnRoot.querySelectorAll('.fng').forEach((fng) => {
        const wrap = fng.closest('.fng-wrap');
        const isBal = wrap ? wrap.classList.contains('fng-bal') : fnRoot.classList.contains('fn-bal');
        if (!isBal) return;
        const numCols = fng.classList.contains('cols4') ? 4
          : fng.classList.contains('cols3') ? 3
          : fng.classList.contains('cols2') ? 2 : 1;
        if (numCols < 2) return;
        const isB = !!(wrap && wrap.getAttribute('data-fn-sys') === 'b');
        const baseNoteGap = Math.max(0, parseFloat((isB ? S.fnbNoteGap : S.fnNoteGap) ?? 2) || 0);
        const baseParaGap = Math.max(0, parseFloat((isB ? S.fnbParaGap : S.fnParaGap) ?? 1.2) || 0);
        const fns = [...fng.querySelectorAll(':scope > .fn')];
        if (!fns.length) return;
        const pseps = [...fng.querySelectorAll('.fn-psep, .fntxt > .fn-p:not(.fn-p-inline0):not([data-mt]), .fntxt > .fn-keep-group > .fn-p:not(.fh1):not(.fh2):not(.fh3):not([data-mt])')];
        const fntxts = [...fng.querySelectorAll(':scope > .fn > .fntxt')];

        // Clear prior adjustments
        fns.forEach((fn) => {
          fn.style.removeProperty('margin-bottom');
          fn.style.removeProperty('word-spacing');
          fn.style.removeProperty('letter-spacing');
        });
        pseps.forEach((sp) => {
          if (sp.classList.contains('fn-psep')) sp.style.removeProperty('height');
          else { sp.style.removeProperty('margin-top'); sp.removeAttribute('data-fn-bal-mt'); }
        });
        fntxts.forEach((ft) => {
          ft.style.removeProperty('word-spacing');
          ft.style.removeProperty('letter-spacing');
        });

        const measureFngCols = () => {
          const fr = fng.getBoundingClientRect();
          const cols = Array.from({ length: numCols }, () => ({ lines: [], top: fr.top, bot: fr.top, fns: [], pseps: [] }));
          if (fr.width < 30 || fr.height < 6) return { fr, cols, active: [], bots: [], spread: 0, h: fr.height, overflow: false };
          const lineTol = Math.max(2.5, 3.5 * zoomScale);
          const colLineBuckets = Array.from({ length: numCols }, () => []);
          const fnColSpan = new Map();

          fns.forEach((fn) => {
            const rg = document.createRange();
            rg.selectNodeContents(fn);
            const rects = rg.getClientRects();
            const hitCols = new Set();
            for (let i = 0; i < rects.length; i++) {
              const r = rects[i];
              if (r.width < 1 || r.height < 3 * zoomScale) continue;
              const cx = (r.left + r.right) / 2;
              const ci = Math.max(0, Math.min(numCols - 1, Math.floor(((fr.right - cx) / fr.width) * numCols)));
              hitCols.add(ci);
              colLineBuckets[ci].push({ top: r.top, bot: r.bottom });
            }
            fnColSpan.set(fn, [...hitCols]);
          });

          for (let ci = 0; ci < numCols; ci++) {
            const arr = colLineBuckets[ci].sort((a, b) => a.top - b.top);
            const lines = [];
            for (let i = 0; i < arr.length; i++) {
              const cur = arr[i], prev = lines[lines.length - 1];
              if (prev && Math.abs((cur.top + cur.bot) / 2 - (prev.top + prev.bot) / 2) <= lineTol) {
                if (cur.top < prev.top) prev.top = cur.top;
                if (cur.bot > prev.bot) prev.bot = cur.bot;
              } else {
                lines.push({ top: cur.top, bot: cur.bot });
              }
            }
            cols[ci].lines = lines;
            cols[ci].top = lines.length ? lines[0].top : fr.top;
            cols[ci].bot = lines.length ? lines[lines.length - 1].bot : fr.top;
          }

          fns.forEach((fn) => {
            const hc = fnColSpan.get(fn) || [];
            if (hc.length === 1) cols[hc[0]].fns.push(fn);
          });
          pseps.forEach((sp) => {
            const sr = sp.getBoundingClientRect();
            const cx = sr.width > 0 ? (sr.left + sr.right) / 2 : (sp.parentElement.getBoundingClientRect().right - 2);
            const ci = Math.max(0, Math.min(numCols - 1, Math.floor(((fr.right - cx) / fr.width) * numCols)));
            cols[ci].pseps.push(sp);
          });

          const active = cols.filter((c) => c.lines.length > 0);
          const bots = active.map((c) => c.bot);
          const spread = bots.length >= 2 ? (Math.max(...bots) - Math.min(...bots)) : 0;
          return { fr, cols, active, bots, spread, h: fr.height, overflow: fng.scrollWidth > fng.clientWidth + 1.5 };
        };

        const m0 = measureFngCols();
        const totalLines = m0.cols.reduce((a, c) => a + c.lines.length, 0);
        const tolScreen = Math.max(1.2, 1.8 * zoomScale);
        if (totalLines < numCols || m0.active.length < 2 || m0.spread <= tolScreen) return;

        const maxAllowedH = m0.h + Math.max(0, maxSlackScreen);

        if (fns.length > 1 || pseps.length > 0) {
          // Case A: Multiple footnotes or multiple paragraphs -> balance by tuning inter-note & inter-paragraph gaps!
          let bestNoteDelta = 0, bestSpread = m0.spread;
          const setGap = (sp, valPt) => {
            if (sp.classList.contains('fn-psep')) sp.style.setProperty('height', valPt, 'important');
            else { sp.style.setProperty('margin-top', valPt, 'important'); sp.setAttribute('data-fn-bal-mt', '1'); }
          };
          for (let d = -Math.min(baseNoteGap, 2.0); d <= 4.5; d += 0.3) {
            const ng = Math.max(0, baseNoteGap + d);
            const pg = Math.max(0, baseParaGap + d * 0.65);
            fns.slice(0, -1).forEach((fn) => fn.style.setProperty('margin-bottom', ng.toFixed(2) + 'pt', 'important'));
            pseps.forEach((sp) => setGap(sp, pg.toFixed(2) + 'pt'));
            const m = measureFngCols();
            if (!m.overflow && m.h <= maxAllowedH + 0.5 && m.active.length === m0.active.length && m.spread < bestSpread - 0.1) {
              bestSpread = m.spread;
              bestNoteDelta = d;
            }
          }
          const applyUniform = (d) => {
            const ng = Math.max(0, baseNoteGap + d);
            const pg = Math.max(0, baseParaGap + d * 0.65);
            fns.slice(0, -1).forEach((fn) => fn.style.setProperty('margin-bottom', ng.toFixed(2) + 'pt', 'important'));
            pseps.forEach((sp) => setGap(sp, pg.toFixed(2) + 'pt'));
          };
          applyUniform(bestNoteDelta);

          // Second pass: column-local gap fine-tuning so bottoms align flush to the pixel!
          for (let pass = 0; pass < 3; pass++) {
            const mc = measureFngCols();
            if (mc.spread <= tolScreen || mc.active.length < 2) break;
            const targetBot = Math.max(...mc.bots);
            let changed = false;
            mc.active.forEach((col) => {
              const deficit = targetBot - col.bot;
              if (deficit <= tolScreen) return;
              // Gaps inside this column excluding the final block in the column
              const internalNotes = col.fns.slice(0, Math.max(0, col.fns.length - 1));
              const colGaps = [...internalNotes, ...col.pseps];
              if (!colGaps.length) return;
              const addEachPt = Math.min(8, pxToPt(deficit) / colGaps.length);
              if (addEachPt <= 0.05) return;
              colGaps.forEach((gEl) => {
                if (gEl.classList.contains('fn')) {
                  const curPt = parseFloat(gEl.style.marginBottom) || Math.max(0, baseNoteGap + bestNoteDelta);
                  gEl.style.setProperty('margin-bottom', (curPt + addEachPt).toFixed(2) + 'pt', 'important');
                } else {
                  const curPt = parseFloat(gEl.classList.contains('fn-psep') ? gEl.style.height : gEl.style.marginTop) || Math.max(0, baseParaGap + bestNoteDelta * 0.65);
                  setGap(gEl, (curPt + addEachPt).toFixed(2) + 'pt');
                }
              });
              const after = measureFngCols();
              if (after.spread < mc.spread - 0.1 && after.h <= maxAllowedH + 1) {
                changed = true;
              }
            });
            if (!changed) break;
          }
          // If still slightly mismatched (e.g. shorter col had 1 note and taller col had multiple gaps), shrink taller col gaps slightly
          const mPost = measureFngCols();
          if (mPost.spread > tolScreen && mPost.active.length >= 2) {
            const minBot = Math.min(...mPost.bots);
            mPost.active.forEach((col) => {
              const excess = col.bot - minBot;
              if (excess <= tolScreen) return;
              const colGaps = [...col.fns.slice(0, Math.max(0, col.fns.length - 1)), ...col.pseps];
              if (!colGaps.length) return;
              const subPt = Math.min(baseNoteGap, pxToPt(excess) / colGaps.length);
              if (subPt > 0.05) {
                colGaps.forEach((gEl) => {
                  if (gEl.classList.contains('fn')) {
                    const curPt = parseFloat(gEl.style.marginBottom) || baseNoteGap;
                    gEl.style.setProperty('margin-bottom', Math.max(0, curPt - subPt).toFixed(2) + 'pt', 'important');
                  } else {
                    const curPt = parseFloat(gEl.classList.contains('fn-psep') ? gEl.style.height : gEl.style.marginTop) || baseParaGap;
                    setGap(gEl, Math.max(0, curPt - subPt).toFixed(2) + 'pt');
                  }
                });
              }
            });
          }
        } else {
          // Case B: Single single-paragraph footnote -> adjust word-spacing so column bottoms align flush!
          let bestWs = 0, bestLs = 0, bestSpread = m0.spread, bestScore = m0.spread * 1000;
          const trySpacing = (ws, ls) => {
            fntxts.forEach((ft) => {
              if (Math.abs(ws) > 0.0005) ft.style.setProperty('word-spacing', ws.toFixed(3) + 'em', 'important');
              else ft.style.removeProperty('word-spacing');
              if (Math.abs(ls) > 0.0005) ft.style.setProperty('letter-spacing', ls.toFixed(4) + 'em', 'important');
              else ft.style.removeProperty('letter-spacing');
            });
            const m = measureFngCols();
            if (m.overflow || m.active.length < 2 || m.h > maxAllowedH + 1) return null;
            return m;
          };

          for (let ws = -0.14; ws <= 0.26; ws += 0.02) {
            const m = trySpacing(ws, 0);
            if (!m) continue;
            const score = m.spread * 1000 + Math.abs(ws) * 20;
            if (m.spread < bestSpread - 0.1 || (Math.abs(m.spread - bestSpread) <= 0.2 && score < bestScore)) {
              bestSpread = m.spread;
              bestWs = ws;
              bestLs = 0;
              bestScore = score;
            }
          }
          // Subtle letter-spacing assist ONLY if word-spacing alone left unequal column line counts
          if (bestSpread > tolScreen) {
            for (const ls of [-0.015, 0.015, -0.025, 0.025]) {
              for (let ws = -0.12; ws <= 0.24; ws += 0.03) {
                const m = trySpacing(ws, ls);
                if (!m) continue;
                const score = m.spread * 1000 + Math.abs(ws) * 20 + Math.abs(ls) * 200;
                if (m.spread < bestSpread - 0.2 && score < bestScore) {
                  bestSpread = m.spread;
                  bestWs = ws;
                  bestLs = ls;
                  bestScore = score;
                }
              }
              if (bestSpread <= tolScreen) break;
            }
          }
          trySpacing(bestWs, bestLs);
        }
      });
    });
  };

  window.fnMeasure = function fnMeasure(a, b) {
    const h = window.footHtml(a, null, 0, b);
    if (!h) return 0;
    const w = document.createElement('div');
    w.innerHTML = h;
    const f = w.firstChild;
    const mw = marg().w;
    f.style.cssText = 'position:static!important;max-height:none!important;overflow:visible!important;width:' + mw + 'pt;box-sizing:border-box;margin:0;background:none;display:block;--fn-note-gap:' + Math.max(0, parseFloat(S.fnNoteGap ?? 2) || 0) + 'pt;--fn-para-gap:' + Math.max(0, parseFloat(S.fnParaGap ?? 1.2) || 0) + 'pt;';
    const host = $('meas');
    host.append(f);
    try { window.applyFootnoteHangingIndents(host); } catch (e) {}
    const rectH = f.getBoundingClientRect().height * 72 / 96;
    f.remove();
    return Math.ceil(rectH + 4);
  };

  window.fnPlace = function fnPlace(a, b, cap) {
    const h0 = window.fnMeasure(a, b);
    if (h0 <= cap || (a.length + b.length) <= 1) {
      return { a: a.slice(), b: b.slice(), ra: [], rb: [], h: h0 };
    }
    const A = a.slice(), B = b.slice(), RA = [], RB = [];
    while ((A.length + B.length) > 1 && window.fnMeasure(A, B) > cap) {
      if (S.fnord === 'ba') {
        if (A.length) RA.unshift(A.pop());
        else RB.unshift(B.pop());
      } else {
        if (B.length) RB.unshift(B.pop());
        else RA.unshift(A.pop());
      }
    }
    return { a: A, b: B, ra: RA, rb: RB, h: window.fnMeasure(A, B) };
  };

  // ========================================================================
  // 2. PRESERVE INLINE INDEX MARKERS <span class="idxm" data-idx="...">
  //    AND NUMBERED LIST CLASSES (.s-num) IN clean() / inl()
  // ========================================================================
  if (typeof OK !== 'undefined' && OK.add) {
    OK.add('s-num');
    OK.add('s-divhead');
  }

  const origInl = window.inl;
  window.inl = function inlV20(n) {
    let o = '';
    n.childNodes.forEach((c) => {
      if (c.nodeType === 3) {
        o += esc(c.textContent);
      } else if (c.nodeName === 'B' || c.nodeName === 'STRONG') {
        o += '<b>' + inlV20(c) + '</b>';
      } else if (c.nodeName === 'I' || c.nodeName === 'EM') {
        o += '<i>' + inlV20(c) + '</i>';
      } else if (c.nodeName === 'U') {
        o += '<u>' + inlV20(c) + '</u>';
      } else if (c.nodeName === 'SUP' && c.hasAttribute('data-fb')) {
        const id = c.getAttribute('data-fb');
        o += '<sup class="fnref fb" data-fb="' + esc(id) + '">' + esc(window.fbl(id)) + '</sup>';
      } else if (c.nodeName === 'SUP' && c.classList.contains('fnref')) {
        const id = c.getAttribute('data-fn') || c.textContent.trim();
        o += '<sup class="fnref" data-fn="' + esc(id) + '">' + esc(window.fal(id)) + '</sup>';
      } else if (c.nodeName === 'BR') {
        o += '<br>';
      } else if (c.nodeName === 'IMG' && c.classList.contains('book-image')) {
        const src = c.getAttribute('src') || '';
        if (/^data:image\/(png|jpeg|webp);base64,/i.test(src)) {
          const w = Math.max(10, Math.min(100, Math.round(parseFloat(c.getAttribute('data-width') || '70') || 70)));
          const hRaw = parseFloat(c.getAttribute('data-height') || '0');
          const h = Number.isFinite(hRaw) && hRaw >= 10 && hRaw <= 700 ? Math.round(hRaw * 10) / 10 : 0;
          const a = ['right', 'center', 'left'].includes(c.getAttribute('data-align')) ? c.getAttribute('data-align') : 'center';
          const wrap = ['block', 'float-right', 'float-left'].includes(c.getAttribute('data-wrap')) ? c.getAttribute('data-wrap') : 'block';
          const rot = ((Math.round(parseFloat(c.getAttribute('data-rot') || '0') || 0) % 360) + 360) % 360;
          const fh = c.getAttribute('data-fliph') === '1' ? '1' : '0';
          const fv = c.getAttribute('data-flipv') === '1' ? '1' : '0';
          const cropRaw = String(c.getAttribute('data-crop') || '0,0,0,0').split(',').slice(0, 4).map((v) => Math.max(0, Math.min(45, Math.round(parseFloat(v) || 0))));
          while (cropRaw.length < 4) cropRaw.push(0);
          const crop = cropRaw.join(',');
          const imgId = String(c.getAttribute('data-img-id') || '').replace(/[^a-zA-Z0-9_-]/g, '');
          let st = 'width:' + w + '%;max-width:100%;' + (h ? 'height:' + h + 'pt;object-fit:fill;' : 'height:auto;');
          if (wrap === 'float-right') st += 'float:right;display:inline-block;margin:2pt 0 6pt 10pt;';
          else if (wrap === 'float-left') st += 'float:left;display:inline-block;margin:2pt 10pt 6pt 0;';
          else st += 'display:block;float:none;margin:' + (a === 'center' ? '4pt auto' : a === 'left' ? '4pt auto 4pt 0' : '4pt 0 4pt auto') + ';';
          o += '<img class="book-image" src="' + src + '"' +
            (imgId ? ' data-img-id="' + imgId + '"' : '') +
            ' data-width="' + w + '"' +
            (h ? ' data-height="' + h + '"' : '') +
            ' data-align="' + a + '" data-wrap="' + wrap + '"' +
            (rot ? ' data-rot="' + rot + '"' : '') +
            (fh === '1' ? ' data-fliph="1"' : '') +
            (fv === '1' ? ' data-flipv="1"' : '') +
            (crop !== '0,0,0,0' ? ' data-crop="' + crop + '"' : '') +
            ' style="' + st + '" alt="">';
        }
      } else if (c.nodeName === 'SPAN' && c.classList.contains('idxm') && c.hasAttribute('data-idx')) {
        const term = c.getAttribute('data-idx') || '';
        const sub = c.getAttribute('data-idx-sub') || '';
        o += '<span class="idxm" data-idx="' + esc(term) + '"' + (sub ? ' data-idx-sub="' + esc(sub) + '"' : '') + '>' + inlV20(c) + '</span>';
      } else if (c.nodeName === 'SPAN' && c.classList.contains('v20-list-num')) {
        o += '<span class="v20-list-num">' + inlV20(c) + '</span>';
      } else if (c.nodeName === 'SPAN' && (c.hasAttribute('data-al') || c.hasAttribute('data-ls') || c.hasAttribute('data-lm')) && !(c.getAttribute('data-f') || c.getAttribute('data-z') || c.getAttribute('data-c'))) {
        o += lnWrap(c.getAttribute('data-al'), c.getAttribute('data-ls'), c.getAttribute('data-lm'), inlV20(c));
      } else if (c.nodeName === 'SPAN' && (c.getAttribute('data-f') || c.getAttribute('data-z') || c.getAttribute('data-c') || (c.style && c.style.color))) {
        const clrRaw = c.getAttribute('data-c') || (c.style && c.style.color) || '';
        const clr = /^(?:#[0-9a-f]{3,8}|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\))$/i.test(clrRaw.trim()) ? clrRaw.trim() : '';
        const f = c.getAttribute('data-f'), z = c.getAttribute('data-z');
        let inner = inlV20(c);
        if (f || z) inner = spn(f, z, inner);
        if (clr) o += '<span data-c="' + esc(clr) + '" style="color:' + esc(clr) + '!important">' + inner + '</span>';
        else o += inner;
      } else {
        o += inlV20(c);
      }
    });
    return o;
  };

  // ========================================================================
  // 3. WORD (.docx) IMPORT FIX: ROBUST UNZIP (WITH PURE-JS INFLATE FALLBACK),
  //    TRANSITIONAL & STRICT OPENXML, NUMBERED LISTS & TABLES
  // ========================================================================
  function inflateRawFallbackV26(src) {
    let pos = 0, bitBuf = 0, bitCnt = 0;
    const need = (n) => {
      while (bitCnt < n) {
        if (pos >= src.length) throw new Error('EOF');
        bitBuf |= src[pos++] << bitCnt;
        bitCnt += 8;
      }
    };
    const bits = (n) => { need(n); const v = bitBuf & ((1 << n) - 1); bitBuf >>>= n; bitCnt -= n; return v; };
    const align = () => {
      const drop = bitCnt & 7;
      bitBuf >>>= drop;
      bitCnt -= drop;
      while (bitCnt >= 8) { pos--; bitCnt -= 8; }
      bitBuf = 0;
      bitCnt = 0;
    };
    const buildTree = (lens) => {
      const maxL = 15, cnt = new Int32Array(maxL + 1);
      for (let i = 0; i < lens.length; i++) if (lens[i]) cnt[lens[i]]++;
      const offs = new Int32Array(maxL + 1);
      let sum = 0;
      for (let i = 1; i <= maxL; i++) { offs[i] = sum; sum += cnt[i]; }
      const syms = new Int32Array(sum);
      for (let i = 0; i < lens.length; i++) if (lens[i]) syms[offs[lens[i]]++] = i;
      return { cnt, syms };
    };
    const decSym = (tree) => {
      let code = 0, first = 0, idx = 0;
      for (let len = 1; len <= 15; len++) {
        code |= bits(1);
        const c = tree.cnt[len];
        if (code - c < first) return tree.syms[idx + (code - first)];
        idx += c; first = (first + c) << 1; code <<= 1;
      }
      throw new Error('Bad Huffman');
    };
    const fixedLitLens = new Uint8Array(288);
    fixedLitLens.fill(8, 0, 144); fixedLitLens.fill(9, 144, 256); fixedLitLens.fill(7, 256, 280); fixedLitLens.fill(8, 280, 288);
    const fixedLit = buildTree(fixedLitLens);
    const fixedDist = buildTree(new Uint8Array(32).fill(5));
    const lenBase = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
    const lenExtra = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
    const distBase = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
    const distExtra = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
    const clOrd = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
    const out = [];
    let bfinal = 0;
    while (!bfinal) {
      bfinal = bits(1);
      const btype = bits(2);
      if (btype === 0) {
        align();
        if (pos + 4 > src.length) throw new Error('EOF');
        const len = src[pos] | (src[pos + 1] << 8);
        pos += 4;
        if (pos + len > src.length) throw new Error('EOF');
        for (let i = 0; i < len; i++) out.push(src[pos++]);
      } else if (btype === 3) {
        throw new Error('Bad block');
      } else {
        let litT = fixedLit, distT = fixedDist;
        if (btype === 2) {
          const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
          const clLens = new Uint8Array(19);
          for (let i = 0; i < hclen; i++) clLens[clOrd[i]] = bits(3);
          const clTree = buildTree(clLens);
          const allLens = new Uint8Array(hlit + hdist);
          let k = 0;
          while (k < allLens.length) {
            const sym = decSym(clTree);
            if (sym < 16) allLens[k++] = sym;
            else if (sym === 16) { const rep = bits(2) + 3, prev = allLens[k - 1]; for (let r = 0; r < rep; r++) allLens[k++] = prev; }
            else if (sym === 17) { const rep = bits(3) + 3; k += rep; }
            else { const rep = bits(7) + 11; k += rep; }
          }
          litT = buildTree(allLens.subarray(0, hlit));
          distT = buildTree(allLens.subarray(hlit));
        }
        while (true) {
          const sym = decSym(litT);
          if (sym < 256) out.push(sym);
          else if (sym === 256) break;
          else {
            const li = sym - 257;
            const l = lenBase[li] + (lenExtra[li] ? bits(lenExtra[li]) : 0);
            const di = decSym(distT);
            const dist = distBase[di] + (distExtra[di] ? bits(distExtra[di]) : 0);
            for (let i = 0; i < l; i++) out.push(out[out.length - dist]);
          }
        }
      }
    }
    return new Uint8Array(out);
  }

  window.unzip = async function unzipV20(buf) {
    if (!buf) throw 1;
    const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    if (u.byteLength < 22) throw 1;
    const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
    const td = new TextDecoder('utf-8');
    const getU64 = (off) => dv.getUint32(off, true) + dv.getUint32(off + 4, true) * 4294967296;
    const normPath = (s) => String(s || '').replace(/\\/g, '/').replace(/^(?:\.\/|\/)+/, '').replace(/\/+/g, '/').toLowerCase();

    const decodeEntry = async (m, rawBytes) => {
      if (m === 0) return td.decode(rawBytes);
      if (m !== 8) throw new Error('Unsupported ZIP method ' + m);
      if (typeof DecompressionStream !== 'undefined') {
        try {
          const ab = await new Response(new Blob([rawBytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
          return td.decode(ab);
        } catch (_) {}
      }
      return td.decode(inflateRawFallbackV26(rawBytes));
    };

    const entries = new Map();

    // 1. Standard & ZIP64 Central Directory scan
    let e = -1;
    for (let i = u.length - 22; i >= Math.max(0, u.length - 70000); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    }
    if (e >= 0) {
      let n = dv.getUint16(e + 10, true);
      let p = dv.getUint32(e + 16, true);
      if ((n === 0xFFFF || p === 0xFFFFFFFF) && e >= 20 && dv.getUint32(e - 20, true) === 0x07064b50) {
        const z64Off = getU64(e - 12);
        if (z64Off >= 0 && z64Off + 56 <= u.length && dv.getUint32(z64Off, true) === 0x06064b50) {
          n = getU64(z64Off + 32);
          p = getU64(z64Off + 48);
        }
      }
      for (let k = 0; k < n && p + 46 <= u.length; k++) {
        if (dv.getUint32(p, true) !== 0x02014b50) break;
        const m = dv.getUint16(p + 10, true);
        let cs = dv.getUint32(p + 20, true);
        let us = dv.getUint32(p + 24, true);
        const nl = dv.getUint16(p + 28, true);
        const el = dv.getUint16(p + 30, true);
        const cl = dv.getUint16(p + 32, true);
        let lo = dv.getUint32(p + 42, true);
        const rawName = td.decode(u.subarray(p + 46, p + 46 + nl));
        const extraStart = p + 46 + nl;
        const extraEnd = Math.min(u.length, extraStart + el);
        if (cs === 0xFFFFFFFF || us === 0xFFFFFFFF || lo === 0xFFFFFFFF) {
          let ep = extraStart;
          while (ep + 4 <= extraEnd) {
            const eid = dv.getUint16(ep, true);
            const esz = dv.getUint16(ep + 2, true);
            ep += 4;
            if (eid === 0x0001) {
              let zp = ep;
              if (us === 0xFFFFFFFF && zp + 8 <= ep + esz) { us = getU64(zp); zp += 8; }
              if (cs === 0xFFFFFFFF && zp + 8 <= ep + esz) { cs = getU64(zp); zp += 8; }
              if (lo === 0xFFFFFFFF && zp + 8 <= ep + esz) { lo = getU64(zp); zp += 8; }
              break;
            }
            ep += esz;
          }
        }
        p += 46 + nl + el + cl;
        const normName = normPath(rawName);
        if (lo + 30 > u.length) continue;
        const a = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
        if (a <= u.length) entries.set(normName, { m, dataStart: a, cs });
      }
    }

    // 2. Fallback: Local File Header scan if EOCD/CD missing or empty
    if (!entries.size) {
      let pos = 0;
      while (pos + 30 <= u.length) {
        if (dv.getUint32(pos, true) !== 0x04034b50) { pos++; continue; }
        const flags = dv.getUint16(pos + 6, true);
        const m = dv.getUint16(pos + 8, true);
        let cs = dv.getUint32(pos + 18, true);
        const nl = dv.getUint16(pos + 26, true);
        const el = dv.getUint16(pos + 28, true);
        const rawName = td.decode(u.subarray(pos + 30, pos + 30 + nl));
        const dataStart = pos + 30 + nl + el;
        if (dataStart > u.length) break;
        if ((flags & 8) && cs === 0) {
          let scan = dataStart;
          while (scan + 4 <= u.length) {
            const sig = dv.getUint32(scan, true);
            if (sig === 0x08074b50 || sig === 0x04034b50 || sig === 0x02014b50) break;
            scan++;
          }
          cs = Math.max(0, scan - dataStart);
        }
        entries.set(normPath(rawName), { m, dataStart, cs });
        pos = dataStart + cs;
      }
    }

    const files = {};
    const decodeIfPresent = async (key, targetKey) => {
      const ent = entries.get(key);
      if (!ent) return false;
      const d = u.subarray(ent.dataStart, Math.min(u.length, ent.dataStart + ent.cs));
      files[targetKey || key] = await decodeEntry(ent.m, d);
      return true;
    };

    // Resolve main document via _rels/.rels if present (supports custom document paths like word/document2.xml)
    let mainDocPath = 'word/document.xml';
    if (entries.has('_rels/.rels')) {
      try {
        await decodeIfPresent('_rels/.rels');
        const relTxt = files['_rels/.rels'] || '';
        const relMatch = relTxt.match(/<Relationship\b[^>]*Type="[^"]*\/officeDocument"[^>]*Target="([^"]+)"/i) ||
          relTxt.match(/<Relationship\b[^>]*Target="([^"]+)"[^>]*Type="[^"]*\/officeDocument"/i);
        if (relMatch && relMatch[1]) {
          const cand = normPath(relMatch[1]);
          if (entries.has(cand)) mainDocPath = cand;
        }
      } catch (_) {}
    }
    if (!entries.has(mainDocPath)) {
      for (const k of entries.keys()) {
        if (/^word\/document\d*\.xml$/.test(k)) { mainDocPath = k; break; }
      }
    }

    await decodeIfPresent(mainDocPath, 'word/document.xml');
    for (const aux of ['word/styles.xml', 'word/footnotes.xml', 'word/endnotes.xml', 'word/numbering.xml', 'word/theme/theme1.xml']) {
      await decodeIfPresent(aux);
    }

    if (!files['word/document.xml']) throw 1;
    return files;
  };

  function toRoman(num, upper) {
    const vals = [[1000,'m'],[900,'cm'],[500,'d'],[400,'cd'],[100,'c'],[90,'xc'],[50,'l'],[40,'xl'],[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']];
    let n = Math.max(1, num), s = '';
    for (const [v, sym] of vals) { while (n >= v) { s += sym; n -= v; } }
    return upper ? s.toUpperCase() : s;
  }

  function toAlpha(num, upper) {
    let n = Math.max(1, num), s = '';
    while (n > 0) {
      n--;
      s = String.fromCharCode((upper ? 65 : 97) + (n % 26)) + s;
      n = Math.floor(n / 26);
    }
    return s;
  }

  function formatWordListNum(val, fmt) {
    const f = String(fmt || 'decimal').toLowerCase();
    if (f === 'hebrew1' || f === 'hebrew2') return gem(val);
    if (f === 'lowerletter') return toAlpha(val, false);
    if (f === 'upperletter') return toAlpha(val, true);
    if (f === 'lowerroman') return toRoman(val, false);
    if (f === 'upperroman') return toRoman(val, true);
    if (f === 'bullet') return '•';
    if (f === 'none') return '';
    return String(val);
  }

  window.docxToHtml = function docxToHtmlV20(files) {
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const W2 = 'http://purl.oclc.org/ooxml/wordprocessingml/main';
    const P = new DOMParser();
    const parseXml = (str) => {
      const cleanStr = String(str || '')
        .replace(/^\uFEFF/, '')
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
      let doc = P.parseFromString(cleanStr, 'application/xml');
      if (doc && doc.getElementsByTagName && doc.getElementsByTagName('parsererror').length) {
        const repaired = cleanStr.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;');
        doc = P.parseFromString(repaired, 'application/xml');
      }
      return doc;
    };
    const kid = (el, t) => el && [...el.children].find((c) => c.localName === t);
    const byLocal = (root, t) => {
      if (!root) return [];
      const out = [];
      const all = root.getElementsByTagName('*');
      for (let i = 0; i < all.length; i++) if (all[i].localName === t) out.push(all[i]);
      return out;
    };
    const at = (el, a) => {
      if (!el) return null;
      return el.getAttributeNS(W, a) ?? el.getAttributeNS(W2, a) ?? el.getAttribute('w:' + a) ?? el.getAttribute(a);
    };
    const num = (el) => el ? parseInt(at(el, 'left') || at(el, 'start') || at(el, 'leftChars') || 0, 10) : 0;
    const escTxt = (s) => esc(String(s || ''));

    // Theme fonts
    const th = {};
    if (files['word/theme/theme1.xml']) {
      const td = parseXml(files['word/theme/theme1.xml']);
      [['major', 'majorFont'], ['minor', 'minorFont']].forEach(([k, tag]) => {
        const el = byLocal(td, tag)[0];
        if (!el) return;
        const lat = byLocal(el, 'latin')[0], cs = byLocal(el, 'cs')[0];
        let he = '';
        for (const f of byLocal(el, 'font')) {
          if (f.getAttribute('script') === 'Hebr') he = f.getAttribute('typeface') || '';
        }
        th[k] = { latin: lat ? lat.getAttribute('typeface') || '' : '', cs: he || (cs ? cs.getAttribute('typeface') || '' : '') };
      });
    }
    const fontOf = (rf) => {
      if (!rf) return '';
      let n = at(rf, 'cs');
      const ct = at(rf, 'cstheme'), it = at(rf, 'asciiTheme');
      if (!n && ct) n = (th[/major/i.test(ct) ? 'major' : 'minor'] || {}).cs;
      if (!n) n = at(rf, 'ascii');
      if (!n && it) n = (th[/major/i.test(it) ? 'major' : 'minor'] || {}).latin;
      if (!n) n = at(rf, 'hAnsi');
      n = String(n || '').trim();
      return n && n[0] !== '+' ? n : '';
    };

    // Styles (including style-inherited numPr!)
    const SI = {};
    let defF = '', normId = null;
    if (files['word/styles.xml']) {
      const sd = parseXml(files['word/styles.xml']);
      const dd = byLocal(sd, 'rPrDefault')[0];
      if (dd) defF = fontOf(kid(kid(dd, 'rPr'), 'rFonts'));
      for (const st of byLocal(sd, 'style')) {
        if (at(st, 'type') !== 'paragraph') continue;
        const id = at(st, 'styleId');
        const pPr = kid(st, 'pPr');
        const ol = kid(pPr, 'outlineLvl'), ov = ol ? parseInt(at(ol, 'val'), 10) : NaN;
        const np = kid(pPr, 'numPr');
        const nId = np ? at(kid(np, 'numId'), 'val') : null;
        const ilv = np ? at(kid(np, 'ilvl'), 'val') : null;
        SI[id] = {
          nm: at(kid(st, 'name'), 'val') || '',
          bo: at(kid(st, 'basedOn'), 'val'),
          ol: Number.isFinite(ov) && ov < 9 ? ov : null,
          f: fontOf(kid(kid(st, 'rPr'), 'rFonts')),
          numId: nId,
          ilvl: ilv != null ? parseInt(ilv, 10) : null
        };
        if (at(st, 'default') === '1') normId = id;
      }
    }

    const memo = {};
    const kindOf = (id, d = 0) => {
      if (!id || !SI[id] || d > 8) return null;
      if (id in memo) return memo[id];
      const s = SI[id];
      let r = null, m;
      if ((m = /^(?:heading|כותרת)\s*(\d)$/i.exec(s.nm))) r = { k: 'h', n: +m[1] };
      else if (/^(?:title|כותרת)$/i.test(s.nm)) r = { k: 'h', n: 1 };
      else if (/^(?:subtitle|כותרת משנה)$/i.test(s.nm)) r = { k: 'h', n: 2 };
      else if (/quote|ציטוט|block\s*text/i.test(s.nm)) r = { k: 'q' };
      else if (s.ol != null) r = { k: 'h', n: s.ol + 1 };
      else r = kindOf(s.bo, d + 1);
      return (memo[id] = r);
    };
    const sfont = (id, d = 0) => (!id || !SI[id] || d > 8) ? '' : (SI[id].f || sfont(SI[id].bo, d + 1));
    const snumPr = (id, d = 0) => {
      if (!id || !SI[id] || d > 8) return null;
      if (SI[id].numId != null) return { numId: SI[id].numId, ilvl: SI[id].ilvl || 0 };
      return snumPr(SI[id].bo, d + 1);
    };
    const baseF = sfont(normId) || defF;
    const cnt = {}, hcnt = {};

    // Parse word/numbering.xml for numbered & bulleted lists!
    const absNums = {};
    const numMap = {};
    if (files['word/numbering.xml']) {
      const nd = parseXml(files['word/numbering.xml']);
      for (const an of byLocal(nd, 'abstractNum')) {
        const aid = at(an, 'abstractNumId');
        const lvls = {};
        for (const lv of byLocal(an, 'lvl')) {
          const ilvl = parseInt(at(lv, 'ilvl') || '0', 10) || 0;
          const start = parseInt(at(kid(lv, 'start'), 'val') || '1', 10);
          const numFmt = at(kid(lv, 'numFmt'), 'val') || 'decimal';
          const lvlText = at(kid(lv, 'lvlText'), 'val') || ('%' + (ilvl + 1) + '.');
          lvls[ilvl] = { start: Number.isFinite(start) ? start : 1, numFmt, lvlText };
        }
        absNums[aid] = lvls;
      }
      for (const nm of byLocal(nd, 'num')) {
        const nid = at(nm, 'numId');
        const aid = at(kid(nm, 'abstractNumId'), 'val');
        const overrides = {};
        for (const ov of byLocal(nm, 'lvlOverride')) {
          const ilvl = parseInt(at(ov, 'ilvl') || '0', 10) || 0;
          const so = kid(ov, 'startOverride');
          if (so) overrides[ilvl] = parseInt(at(so, 'val') || '1', 10);
        }
        numMap[nid] = { aid, overrides };
      }
    }

    const listCounters = {};
    function nextListPrefix(numId, ilvl) {
      if (!numId || numId === '0') return null;
      const nm = numMap[numId];
      const lvls = nm ? absNums[nm.aid] : null;
      const lvlDef = (lvls && lvls[ilvl]) || { start: 1, numFmt: 'decimal', lvlText: '%' + (ilvl + 1) + '.' };
      if (!listCounters[numId]) listCounters[numId] = {};
      const cs = listCounters[numId];
      if (cs[ilvl] === undefined) {
        const startVal = (nm && nm.overrides[ilvl] != null) ? nm.overrides[ilvl] : lvlDef.start;
        cs[ilvl] = startVal;
      } else {
        cs[ilvl] += 1;
      }
      for (const k in cs) {
        if (+k > ilvl) delete cs[k];
      }
      if (lvlDef.numFmt === 'bullet') return { isBullet: true, text: '•' };
      if (lvlDef.numFmt === 'none') return { isBullet: false, text: '' };
      let out = lvlDef.lvlText || ('%' + (ilvl + 1) + '.');
      out = out.replace(/%(\d)/g, (_, idxStr) => {
        const lvIdx = parseInt(idxStr, 10) - 1;
        const lvInfo = (lvls && lvls[lvIdx]) || lvlDef;
        const v = cs[lvIdx] !== undefined ? cs[lvIdx] : (lvInfo.start || 1);
        return formatWordListNum(v, lvInfo.numFmt);
      });
      return { isBullet: false, text: out.trim() };
    }

    // Footnotes (word/footnotes.xml -> Type A) & Endnotes (word/endnotes.xml -> Type B)
    const fns = {}, fnb = {};
    const parseNotesXml = (xmlStr, tagName, targetMap) => {
      if (!xmlStr) return;
      const fd = parseXml(xmlStr);
      for (const fp of byLocal(fd, tagName)) {
        const id = parseInt(at(fp, 'id'), 10);
        const tp = String(at(fp, 'type') || '').toLowerCase();
        if (!Number.isFinite(id) || id < 1 || tp === 'separator' || tp === 'continuationseparator') continue;
        const parts = [];
        for (const pp of byLocal(fp, 'p')) {
          let t = '';
          for (const r of byLocal(pp, 'r')) {
            let skipTextInRun = false;
            for (const c of r.children) {
              if (c.localName === 'footnoteRef' || c.localName === 'endnoteRef') continue;
              if (c.localName === 'footnoteReference' || c.localName === 'endnoteReference') {
                const cmf = at(c, 'customMarkFollows');
                if (cmf === '1' || cmf === 'true') skipTextInRun = true;
                continue;
              }
              if (c.localName === 't') {
                if (!skipTextInRun) t += c.textContent;
              } else if (c.localName === 'tab' || c.localName === 'br') {
                t += ' ';
              }
            }
          }
          if (t.trim()) parts.push(t.trim());
        }
        let txt = parts.join(' ').replace(/\s+/g, ' ').trim();
        if (typeof window.stripLeadingFnMarker === 'function') {
          txt = window.stripLeadingFnMarker(txt).trim();
        }
        targetMap[id] = txt || '';
      }
    };
    parseNotesXml(files['word/footnotes.xml'], 'footnote', fns);
    parseNotesXml(files['word/endnotes.xml'], 'endnote', fnb);

    const dx = parseXml(files['word/document.xml']);
    const bodyEl = byLocal(dx, 'body')[0] || dx.documentElement;
    let o = '';
    const importedFnOrder = [];
    const importedFbOrder = [];

    const extractPara = (p) => {
      const pr = kid(p, 'pPr');
      const sid = at(kid(pr, 'pStyle'), 'val');
      const ind = kid(pr, 'ind');
      const bidi = !!kid(pr, 'bidi');
      const pf = sfont(sid || normId) || baseF;
      const pfs = {};

      let np = kid(pr, 'numPr');
      let pNumId = np ? at(kid(np, 'numId'), 'val') : null;
      let pIlvl = np ? parseInt(at(kid(np, 'ilvl'), 'val') || '0', 10) : 0;
      if (pNumId == null && sid) {
        const snp = snumPr(sid);
        if (snp) { pNumId = snp.numId; pIlvl = snp.ilvl || 0; }
      }

      let ht = '', pt = '', refs = [];
      for (const r of byLocal(p, 'r')) {
        const rPr = kid(r, 'rPr');
        const rf = fontOf(kid(rPr, 'rFonts')) || pf;
        const b = kid(rPr, 'b'), bv = at(b, 'val');
        const isBold = !!(b && bv !== '0' && bv !== 'false');
        let skipCustomMark = false;
        let runText = '';
        const flushRunText = () => {
          if (!runText) return;
          pt += runText;
          if (runText.trim()) pfs[rf] = (pfs[rf] || 0) + runText.trim().length;
          ht += isBold ? '<b>' + escTxt(runText) + '</b>' : escTxt(runText);
          runText = '';
        };
        for (const c of r.children) {
          if (c.localName === 'footnoteReference') {
            flushRunText();
            const cmf = at(c, 'customMarkFollows');
            if (cmf === '1' || cmf === 'true') skipCustomMark = true;
            const id = parseInt(at(c, 'id'), 10);
            if (Number.isFinite(id) && id >= 1 && (id in fns)) {
              let n = importedFnOrder.indexOf(id) + 1;
              if (n === 0) { importedFnOrder.push(id); n = importedFnOrder.length; }
              refs.push({ kind: 'fn', id, n });
              ht += '<sup class="fnref" data-fn="' + n + '">' + esc(window.fal(n)) + '</sup>';
            }
          } else if (c.localName === 'endnoteReference') {
            flushRunText();
            const cmf = at(c, 'customMarkFollows');
            if (cmf === '1' || cmf === 'true') skipCustomMark = true;
            const id = parseInt(at(c, 'id'), 10);
            if (Number.isFinite(id) && id >= 1 && (id in fnb)) {
              let n = importedFbOrder.indexOf(id) + 1;
              if (n === 0) { importedFbOrder.push(id); n = importedFbOrder.length; }
              refs.push({ kind: 'fb', id, n });
              ht += '<sup class="fnref fb" data-fb="' + n + '">' + esc(window.fbl(n)) + '</sup>';
            }
          } else if (c.localName === 't') {
            if (skipCustomMark) {
              skipCustomMark = false;
            } else {
              runText += c.textContent;
            }
          } else if (c.localName === 'tab' || c.localName === 'br') {
            runText += ' ';
          }
        }
        flushRunText();
      }
      ht = ht.replace(/<\/b><b>/g, '').trim();
      const tt = pt.trim();
      if (!tt && !refs.length) return '';

      const listInfo = (pNumId && pNumId !== '0') ? nextListPrefix(pNumId, pIlvl) : null;
      const hk = sid ? kindOf(sid) : null;
      const dol = kid(pr, 'outlineLvl'), dv = dol ? parseInt(at(dol, 'val'), 10) : NaN;
      const lv = dol ? (Number.isFinite(dv) && dv < 9 ? dv + 1 : 0) : (hk && hk.k === 'h' ? hk.n : 0);
      let m, c, x = ht;
      if ((m = /^\*{4}\s*(.*?)\s*\*{4}$/.exec(tt))) {
        c = 'title'; x = escTxt(m[1]);
      } else if ((m = /^\*{3}\s*(.*?)\s*\*{3}$/.exec(tt))) {
        c = 'h3'; x = escTxt(m[1]);
      } else if (lv > 0) {
        c = lv === 1 ? 'title' : lv === 2 ? 'sub' : 'h3';
        const prefix = (listInfo && !listInfo.isBullet && listInfo.text) ? (escTxt(listInfo.text) + ' ') : '';
        x = prefix + ht.replace(/<\/?b>/g, '');
      } else if (listInfo) {
        if (listInfo.isBullet) {
          c = 'bullet';
          x = '• ' + ht;
        } else {
          c = 'num';
          x = (listInfo.text ? '<span class="v20-list-num">' + escTxt(listInfo.text) + '</span> ' : '') + ht;
        }
      } else if (hk && hk.k === 'q') {
        c = 'quote';
      } else if (num(ind) > 0 || (bidi && ind && parseInt(at(ind, 'right') || at(ind, 'end') || 0, 10) > 0)) {
        c = 'quote';
      } else {
        c = 'body';
      }

      const tgt = (c === 'title' || c === 'sub' || c === 'h3') ? hcnt : cnt;
      for (const k in pfs) tgt[k] = (tgt[k] || 0) + pfs[k];
      return '<p class="s-' + c + '">' + x + '</p>';
    };

    const extractTable = (tbl) => {
      const trs = [...tbl.children].filter((c) => c.localName === 'tr');
      if (!trs.length) return '';
      const tblId = 'tbl_' + Math.random().toString(36).slice(2, 9);
      let thHtml = '', tbHtml = '';
      trs.forEach((tr, ri) => {
        const tcs = [...tr.children].filter((c) => c.localName === 'tc');
        const cellTag = ri === 0 ? 'th' : 'td';
        const rowHtml = '<tr>' + tcs.map((tc) => {
          const tcPr = kid(tc, 'tcPr');
          const gs = tcPr ? parseInt(at(kid(tcPr, 'gridSpan'), 'val') || '1', 10) : 1;
          const ps = [...tc.children].filter((c) => c.localName === 'p').map((pp) => {
            let txt = '';
            for (const r of byLocal(pp, 'r')) {
              const b = kid(kid(r, 'rPr'), 'b'), bv = at(b, 'val');
              const isBold = !!(b && bv !== '0' && bv !== 'false');
              let skipCustomMark = false;
              let runT = '';
              const flushT = () => {
                if (!runT) return;
                txt += isBold ? '<b>' + escTxt(runT) + '</b>' : escTxt(runT);
                runT = '';
              };
              for (const c of r.children) {
                if (c.localName === 'footnoteReference') {
                  flushT();
                  const cmf = at(c, 'customMarkFollows');
                  if (cmf === '1' || cmf === 'true') skipCustomMark = true;
                  const id = parseInt(at(c, 'id'), 10);
                  if (Number.isFinite(id) && id >= 1 && (id in fns)) {
                    let n = importedFnOrder.indexOf(id) + 1;
                    if (n === 0) { importedFnOrder.push(id); n = importedFnOrder.length; }
                    txt += '<sup class="fnref" data-fn="' + n + '">' + esc(window.fal(n)) + '</sup>';
                  }
                } else if (c.localName === 'endnoteReference') {
                  flushT();
                  const cmf = at(c, 'customMarkFollows');
                  if (cmf === '1' || cmf === 'true') skipCustomMark = true;
                  const id = parseInt(at(c, 'id'), 10);
                  if (Number.isFinite(id) && id >= 1 && (id in fnb)) {
                    let n = importedFbOrder.indexOf(id) + 1;
                    if (n === 0) { importedFbOrder.push(id); n = importedFbOrder.length; }
                    txt += '<sup class="fnref fb" data-fb="' + n + '">' + esc(window.fbl(n)) + '</sup>';
                  }
                } else if (c.localName === 't') {
                  if (skipCustomMark) skipCustomMark = false;
                  else runT += c.textContent;
                } else if (c.localName === 'tab' || c.localName === 'br') {
                  runT += ' ';
                }
              }
              flushT();
            }
            return txt.replace(/<\/b><b>/g, '').trim();
          }).filter(Boolean).join('<br>');
          return '<' + cellTag + (gs > 1 ? ' colspan="' + gs + '"' : '') + '>' + (ps || '<br>') + '</' + cellTag + '>';
        }).join('') + '</tr>';
        if (ri === 0) thHtml += rowHtml;
        else tbHtml += rowHtml;
      });
      return '<table class="bk-tbl tbl-t-grid tbl-hdr" data-tbl-id="' + tblId + '">' + (thHtml ? '<thead>' + thHtml + '</thead>' : '') + (tbHtml ? '<tbody>' + tbHtml + '</tbody>' : '') + '</table>';
    };

    const walkBody = (node) => {
      if (!node) return;
      [...node.children].forEach((ch) => {
        if (ch.localName === 'p') o += extractPara(ch);
        else if (ch.localName === 'tbl') o += extractTable(ch);
        else if (ch.localName === 'sdt') {
          const sc = kid(ch, 'sdtContent');
          if (sc) walkBody(sc);
        }
      });
    };
    walkBody(bodyEl);

    const orderedFns = {};
    importedFnOrder.forEach((oldId, i) => { orderedFns[i + 1] = fns[oldId] != null ? fns[oldId] : ''; });
    const orderedFnb = {};
    importedFbOrder.forEach((oldId, i) => { orderedFnb[i + 1] = fnb[oldId] != null ? fnb[oldId] : ''; });
    const top = (q) => (Object.entries(q).sort((a, b) => b[1] - a[1])[0] || [''])[0];
    const fonts = { body: top(cnt) || baseF, head: top(hcnt) };
    return { html: o, fns: orderedFns, fnb: orderedFnb, fonts };
  };

  // ========================================================================
  // 4. OVERRIDE marg() & applyV9(): REMOVE GLOBAL FIXED FOOTNOTE HEIGHT
  //    AND FIX ZERO-BLANK-PAGES PRINT CSS
  // ========================================================================
  function hasActivePageFrame() {
    const cssStr = String((typeof S !== 'undefined' && S && S.css) || '');
    return !!(S && S.pfrImg) || /\.page(?::not\([^)]+\))*::(?:after|before)\s*\{[^}]*border/i.test(cssStr);
  }

  window.marg = function margV20() {
    const rhLineActive = typeof window.__v26GetRhLineId === 'function' ? window.__v26GetRhLineId(S) : (S.rhBarStyle || 'thin');
    const defaultTop = S.hs === 'no' ? 70
      : (rhLineActive === 'logo' ? 88
      : (rhLineActive === 'silver' ? 80 : 70));
    const d = { t: defaultTop, b: 73.6, l: 76.4, r: 77.4 };
    let t = nv(S.mt, d.t, 0, 400);
    let b = nv(S.mb, d.b, 0, 400);
    let l = nv(S.ml, d.l, 0, 300);
    let r = nv(S.mr, d.r, 0, 300);
    if (S.mirrorMargins) {
      r = nv(S.mInner, r, 0, 300);
      l = nv(S.mOuter, l, 0, 300);
    }
    const cg = nv(S.cg, 20, 0, 60);
    if (hdrSet()) {
      const g = hdrGeo(), ho = nv(S.hto, g.top, 0, 200), dg = d.t - (g.top + g.h);
      t = ho + g.h + nv(S.hgap, dg, 0, 200);
    }
    // Ensure large running-header line gaps (top/bottom) never overlap body text on pages or PDF
    if (S.hs !== 'no' && rhLineActive !== 'none' && rhLineActive !== 'logo') {
      const gBot = (S.rhBarGap !== undefined && S.rhBarGap !== null && S.rhBarGap !== '' && Number.isFinite(parseFloat(S.rhBarGap)))
        ? Math.max(0, Math.min(30, parseFloat(S.rhBarGap))) : 3;
      const hasTopGap = rhLineActive === 'topbot' || rhLineActive === 'capsule';
      const gTop = hasTopGap
        ? ((S.rhBarGapTop !== undefined && S.rhBarGapTop !== null && S.rhBarGapTop !== '' && Number.isFinite(parseFloat(S.rhBarGapTop)))
          ? Math.max(0, Math.min(30, parseFloat(S.rhBarGapTop))) : 2.5)
        : 0;
      const topBase = hdrSet() ? nv(S.hto, hdrGeo().top, 0, 200) : 34;
      const minTopForRhGap = topBase + 17 + gBot + gTop + (rhLineActive === 'silver' ? 12 : 0) + 10;
      if (t < minTopForRhGap) t = minTopForRhGap;
    }
    // Extra clearance when imported running header image sits above/below header text
    if (S.rhImg && (S.rhImgMode === 'below' || S.rhImgMode === 'above' || S.rhImgMode === 'replace') && S.hs !== 'no') {
      const rhImgExtra = Math.max(10, Math.min(80, +S.rhImgH || 22));
      const minTopForRhImg = (hdrSet() ? nv(S.hto, hdrGeo().top, 0, 200) : 34) + rhImgExtra + (S.rhImgMode === 'replace' ? 14 : 28);
      if (t < minTopForRhImg) t = minTopForRhImg;
    }
    // Enforce clean non-overlapping clearance whenever CSS or imported image Page Frame is active
    if (hasActivePageFrame()) {
      const insetPt = Math.max(6, Math.min(20, Number((S && S.pfrInset) || 10) || 10));
      const minSide = insetPt + 16;
      const minBot = insetPt + 24;
      const minTop = S.hs === 'no' ? (insetPt + 18) : (insetPt + 42);
      if (l < minSide) l = minSide;
      if (r < minSide) r = minSide;
      if (b < minBot) b = minBot;
      if (t < minTop) t = minTop;
    }
    let e = PW - l - r - 120;
    if (e < 0) { l += e / 2; r += e / 2; }
    e = PH - t - b - 150;
    if (e < 0) { t += e / 2; b += e / 2; }
    // CRITICAL FIX: Do NOT shrink every page globally by window.__fnR!
    // Each page dynamically reserves the exact height of its own footnotes.
    return { t, b, b0: b, l, r, cg, w: PW - l - r, h: PH - t - b, d };
  };

  const origApplyV9 = window.applyV9;
  window.applyV9 = function applyV9V20() {
    window.__fnR = 0;
    if (origApplyV9) origApplyV9();
    try {
      const e = document.getElementById('pgsz');
      if (e) {
        e.textContent = e.textContent.replace(
          /\.page:not\(\.cvr\)(?::not\(\.cvw\))?\{height:calc\(var\(--ph,653\.622pt\) - [\d.]+pt\)!important\}/g,
          '#pages>.page:not(.cvr):not(.cvw){height:calc(var(--ph,653.622pt) - .8pt)!important;max-height:calc(var(--ph,653.622pt) - .8pt)!important;overflow:hidden!important;box-sizing:border-box!important}#pages>.page.cvw,#pages>.page.cvr{height:calc(var(--ph,653.622pt) - .8pt)!important;max-height:calc(var(--ph,653.622pt) - .8pt)!important;overflow:hidden!important;box-sizing:border-box!important}#pages>.page:last-child{break-after:auto!important;page-break-after:auto!important}'
        );
      }
      document.body.classList.toggle('tpl-kuntres-iyun', S.bktype === 'kuntres_iyun');
      document.body.classList.toggle('tpl-tm1', S.bktype === 'tm1');
      document.body.classList.toggle('tpl-tm2', S.bktype === 'tm2');
      document.body.classList.toggle('tpl-tm3', S.bktype === 'tm3');
      document.body.classList.toggle('tpl-tm4', S.bktype === 'tm4');
      document.body.dataset.h1Banner = S.h1Banner || '';
      document.body.dataset.h2Banner = S.h2Banner || '';
      document.body.dataset.h3Banner = S.h3Banner || '';
      document.body.classList.toggle('fnb-off', S.fnbOn === false);
      document.body.classList.toggle('fn-fullwidth', !!S.fnFullWidth);
      const fnbOff = S.fnOn === false || S.fnbOn === false;
      if ($('v2fnb_tb')) $('v2fnb_tb').style.display = fnbOff ? 'none' : '';
      if ($('v2fnb')) $('v2fnb').style.display = fnbOff ? 'none' : '';
      const M = marg();
      const frameFloor = hasActivePageFrame() ? (Math.max(6, Math.min(20, Number(S.pfrInset) || 10)) + 16) : 14;
      document.documentElement.style.setProperty('--mb0', M.b0 + 'pt');
      document.documentElement.style.setProperty('--v20-fb', Math.max(frameFloor, M.b0 - 30) + 'pt');
      document.documentElement.style.setProperty('--fn-note-gap', Math.max(0, parseFloat(S.fnNoteGap ?? 2) || 0) + 'pt');
      document.documentElement.style.setProperty('--fn-para-gap', Math.max(0, parseFloat(S.fnParaGap ?? 1.2) || 0) + 'pt');
      if (+S.fwsz > 0) {
        document.documentElement.style.setProperty('--fwsz', (+S.fwsz) + 'pt');
        document.body.style.setProperty('--fwsz', (+S.fwsz) + 'pt');
        document.body.classList.add('has-fwsz');
      } else {
        document.documentElement.style.removeProperty('--fwsz');
        document.body.style.removeProperty('--fwsz');
        document.body.classList.remove('has-fwsz');
      }
      if (!S.fwd) {
        document.body.style.setProperty('--fwdk', '1');
      } else {
        document.body.style.setProperty('--fwdk', String(+S.fwd > 0 ? +S.fwd : 1));
      }
    } catch (err) {}
  };

  // ========================================================================
  // 5. TRUE PER-PAGE DYNAMIC PAGINATOR (NON-OVERLAPPING FOOTNOTES + SYNC)
  // ========================================================================
  function collectFootnoteRefsInElements(els) {
    const fnIds = [], fbIds = [];
    if (S && S.fnOn === false) return { fnIds, fbIds };
    const seenA = new Set(), seenB = new Set();
    const allowB = !(S && S.fnbOn === false);
    for (const el of els) {
      if (!el || !el.querySelectorAll) continue;
      el.querySelectorAll('sup.fnref[data-fn]').forEach((sp) => {
        const id = sp.getAttribute('data-fn');
        if (id && S.fns && S.fns[id] != null && !seenA.has(id)) {
          seenA.add(id);
          fnIds.push({ no: id, text: S.fns[id] });
        }
      });
      if (allowB) {
        el.querySelectorAll('sup.fnref[data-fb]').forEach((sp) => {
          const id = sp.getAttribute('data-fb');
          if (id && S.fnb && S.fnb[id] != null && !seenB.has(id)) {
            seenB.add(id);
            fbIds.push({ no: id, text: S.fnb[id], l: window.fbl(id) });
          }
        });
      }
    }
    return { fnIds, fbIds };
  }

  function hasBoxOverflow(box, lastEl) {
    const bRect = box.getBoundingClientRect();
    const isSpanAll = !!(lastEl && lastEl.classList && (lastEl.classList.contains('v20-span-all') || lastEl.classList.contains('w1')));
    const hasSpanInBox = isSpanAll || !!(box && box.querySelector && box.querySelector('.v20-span-all, .w1'));
    const tolW = hasSpanInBox ? 18 : 1.5;
    if (box.scrollWidth > box.clientWidth + tolW) return true;
    if (box.scrollHeight > box.clientHeight + 2) return true;
    if (!lastEl) return false;
    const hTol = isSpanAll ? 14 : (hasSpanInBox ? 4 : 1);
    const range = document.createRange();
    range.selectNodeContents(lastEl);
    const rects = range.getClientRects();
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (r.width === 0 && r.height === 0) continue;
      if (r.left < bRect.left - hTol) return true;
      if (r.right > bRect.right + hTol) return true;
      if (r.bottom > bRect.bottom + 2) return true;
    }
    // Also check images or empty blocks
    const lr = lastEl.getBoundingClientRect();
    if (lr.height > 0 && lr.width > 0) {
      if (lr.left < bRect.left - hTol || lr.bottom > bRect.bottom + 2) return true;
    }
    return false;
  }

  // Tokenize a paragraph element into atomic pieces (words + inline atomic elements like <sup>, <img>, <br>)
  // preserving formatting tags (<b>, <i>, <u>, <span ...>)
  function flattenParagraphToUnits(pEl) {
    const units = [];
    function walk(node, wrappers) {
      if (node.nodeType === 3) {
        const text = node.data || '';
        const parts = text.match(/(\S+|\s+)/g);
        if (!parts) return;
        for (const part of parts) {
          units.push({ kind: 'text', text: part, isSpace: /^\s+$/.test(part), wrappers: wrappers.slice() });
        }
      } else if (node.nodeType === 1) {
        const tag = node.nodeName;
        if (tag === 'SUP' || tag === 'IMG' || tag === 'BR') {
          units.push({ kind: 'node', html: node.outerHTML, isSpace: false, wrappers: wrappers.slice() });
        } else {
          // Capture opening/closing wrapper tag
          const clone = node.cloneNode(false);
          const wrapHtml = clone.outerHTML;
          const idx = wrapHtml.indexOf('></');
          if (idx > 0) {
            const open = wrapHtml.slice(0, idx + 1);
            const close = wrapHtml.slice(idx + 1);
            wrappers.push({ open, close });
            for (const ch of node.childNodes) walk(ch, wrappers);
            wrappers.pop();
          } else {
            for (const ch of node.childNodes) walk(ch, wrappers);
          }
        }
      }
    }
    for (const ch of pEl.childNodes) walk(ch, []);
    return units;
  }

  function applyParaSpacingStyle(el) {
    if (!el || !el.getAttribute) return;
    const ls = el.getAttribute('data-ls');
    if (ls !== null && /^-?0?\.\d{1,4}$|^-?0$/.test(ls)) {
      el.style.letterSpacing = ls + 'em';
    }
    const ws = el.getAttribute('data-ws');
    if (ws !== null && /^-?0?\.\d{1,4}$|^-?0$/.test(ws)) {
      el.style.wordSpacing = ws + 'em';
    }
    const pmt = el.getAttribute('data-pmt');
    if (pmt !== null && /^\d+(?:\.\d{1,2})?$/.test(pmt) && !el.classList.contains('v20-tail')) {
      el.style.marginTop = pmt + 'pt';
    }
    const pmb = el.getAttribute('data-pmb');
    if (pmb !== null && /^\d+(?:\.\d{1,2})?$/.test(pmb) && !el.classList.contains('v20-cont')) {
      el.style.marginBottom = pmb + 'pt';
    }
    const plh = el.getAttribute('data-plh');
    if (plh !== null && /^\d+(?:\.\d{1,2})?$/.test(plh)) {
      el.style.lineHeight = plh + 'pt';
    }
  }

  function countRenderedLinesInBox(el) {
    try {
      const r = document.createRange();
      r.selectNodeContents(el);
      const rects = r.getClientRects();
      const tops = [];
      for (let i = 0; i < rects.length; i++) {
        const rc = rects[i];
        if (rc.width < 1 || rc.height < 3) continue;
        if (!tops.some((t) => Math.abs(t - rc.top) <= 3)) tops.push(rc.top);
      }
      return tops.length;
    } catch (e) {
      return 2;
    }
  }

  function buildParagraphFromUnits(templateP, units, isHeadSplit, isTailSplit) {
    const p = templateP.cloneNode(false);
    p.classList.remove('v20-cont', 'v20-tail');
    p.removeAttribute('data-split-sp');
    if (isHeadSplit) p.classList.add('v20-cont');
    if (isTailSplit) {
      p.classList.add('v20-tail', 'ni');
    }
    applyParaSpacingStyle(p);
    let html = '';
    for (const u of units) {
      let piece = u.kind === 'node' ? u.html : esc(u.text);
      for (let i = u.wrappers.length - 1; i >= 0; i--) {
        // Strip auto-bold opening word wrapper on split continuation tail!
        if (isTailSplit && /data-auto=|class="fwd\b/.test(u.wrappers[i].open)) continue;
        piece = u.wrappers[i].open + piece + u.wrappers[i].close;
      }
      html += piece;
    }
    p.innerHTML = html || '<br>';
    return p;
  }

  function trimEdgeSpaces(units, trimStart, trimEnd) {
    let s = 0, e = units.length;
    if (trimStart) while (s < e && units[s].isSpace) s++;
    if (trimEnd) while (e > s && units[e - 1].isSpace) e--;
    return units.slice(s, e);
  }

  function isHeadingEl(el) {
    if (!el || !el.classList) return false;
    return el.classList.contains('s-title') ||
           el.classList.contains('s-sub') ||
           el.classList.contains('s-h3') ||
           el.classList.contains('s-divhead') ||
           el.classList.contains('s-label') ||
           el.classList.contains('s-boxt') ||
           el.classList.contains('ornament-banner');
  }

  function isKeepNextEl(el) {
    if (!el || !el.classList) return false;
    if (el.getAttribute && el.getAttribute('data-kn') === '1') return true;
    if (S.keepHeadingsNext && (el.classList.contains('s-title') || el.classList.contains('s-sub'))) return true;
    return isHeadingEl(el);
  }

  function fitParagraphsInHeight(queue, bodyH, two, cls, M) {
    const meas = $('meas');
    meas.innerHTML = '';
    const box = document.createElement('div');
    box.className = cls + (two ? ' two' : '');
    box.style.cssText =
      'width:' + M.w + 'pt;height:' + bodyH + 'pt;' +
      (two ? 'column-count:2;column-width:auto;column-gap:' + M.cg + 'pt;' : 'column-count:1;column-width:auto;') +
      'column-fill:auto;direction:rtl;overflow:hidden;box-sizing:border-box;position:relative;';
    meas.appendChild(box);

    const placed = [];
    let consumed = 0;
    let remainderEl = null;

    while (consumed < queue.length) {
      const srcEl = queue[consumed];
      // Explicit page break
      if (srcEl.classList.contains('s-pb')) {
        consumed++;
        if (placed.length > 0) break;
        continue;
      }
      // Chapter starts on new page (if enabled)
      if (S.cn && srcEl.classList.contains('s-title') && placed.length > 0) {
        break;
      }

      // Table row-by-row pagination with repeated <thead> header on continuation pages
      if (srcEl.tagName === 'TABLE' && srcEl.classList.contains('bk-tbl')) {
        const wholeTbl = srcEl.cloneNode(true);
        box.appendChild(wholeTbl);
        if (!hasBoxOverflow(box, wholeTbl)) {
          placed.push(wholeTbl);
          consumed++;
          continue;
        }
        box.removeChild(wholeTbl);

        const theadSrc = srcEl.querySelector('thead');
        const colSrc = srcEl.querySelector('colgroup');
        const tbodySrc = srcEl.querySelector('tbody') || srcEl;
        const allRows = [...tbodySrc.children].filter((r) => r.tagName === 'TR');

        if (allRows.length <= 1) {
          if (placed.length > 0) break;
          box.appendChild(wholeTbl);
          placed.push(wholeTbl);
          consumed++;
          break;
        }

        const candTbl = srcEl.cloneNode(false);
        candTbl.style.height = '';
        if (colSrc) candTbl.appendChild(colSrc.cloneNode(true));
        if (theadSrc) candTbl.appendChild(theadSrc.cloneNode(true));
        const candBody = document.createElement('tbody');
        candTbl.appendChild(candBody);
        box.appendChild(candTbl);

        let splitRowIdx = allRows.length;
        for (let ri = 0; ri < allRows.length; ri++) {
          const rClone = allRows[ri].cloneNode(true);
          candBody.appendChild(rClone);
          if (hasBoxOverflow(box, candTbl)) {
            if (candBody.children.length === 1 && placed.length > 0) {
              // Not even 1 data row fits alongside existing content: push entire table to next page
              candBody.removeChild(rClone);
              splitRowIdx = 0;
              break;
            }
            if (candBody.children.length === 1 && placed.length === 0) {
              // Empty page: force at least 1 row so pagination always progresses
              splitRowIdx = ri + 1;
              break;
            }
            candBody.removeChild(rClone);
            splitRowIdx = ri;
            break;
          }
        }

        if (splitRowIdx === 0) {
          box.removeChild(candTbl);
          break;
        }
        if (splitRowIdx < allRows.length) {
          placed.push(candTbl);
          const remTbl = srcEl.cloneNode(false);
          remTbl.setAttribute('data-tbl-cont', '1');
          if (colSrc) remTbl.appendChild(colSrc.cloneNode(true));
          if (theadSrc) remTbl.appendChild(theadSrc.cloneNode(true));
          const remBody = document.createElement('tbody');
          for (let rj = splitRowIdx; rj < allRows.length; rj++) {
            remBody.appendChild(allRows[rj].cloneNode(true));
          }
          remTbl.appendChild(remBody);
          remainderEl = remTbl;
          consumed++;
          break;
        }
        placed.push(candTbl);
        consumed++;
        continue;
      }

      const clone = srcEl.cloneNode(true);
      applyParaSpacingStyle(clone);
      box.appendChild(clone);

      if (!hasBoxOverflow(box, clone)) {
        placed.push(clone);
        consumed++;
      } else {
        box.removeChild(clone);
        // Headings, separators, images, or data-kt="1" (Keep Together) should not split if page already has content
        const noSplit = isHeadingEl(clone) ||
                        clone.classList.contains('s-sep') ||
                        clone.getAttribute('data-kt') === '1' ||
                        clone.querySelector('img.book-image');
        if (noSplit && placed.length > 0) {
          break;
        }

        // Binary-search exact word boundary inside this paragraph
        const units = flattenParagraphToUnits(srcEl);
        const splitPoints = [];
        for (let u = 0; u < units.length; u++) {
          if (!units[u].isSpace) splitPoints.push(u + 1);
        }

        let lo = 0, hi = splitPoints.length - 1, bestIdx = -1, bestSpIdx = -1;
        while (lo <= hi) {
          const mid = Math.floor((lo + hi) / 2);
          const cut = splitPoints[mid];
          const headUnits = trimEdgeSpaces(units.slice(0, cut), false, true);
          if (!headUnits.length) { lo = mid + 1; continue; }
          const candP = buildParagraphFromUnits(srcEl, headUnits, true, srcEl.classList.contains('v20-tail'));
          box.appendChild(candP);
          const ov = hasBoxOverflow(box, candP);
          box.removeChild(candP);
          if (!ov) {
            bestIdx = cut;
            bestSpIdx = mid;
            lo = mid + 1;
          } else {
            hi = mid - 1;
          }
        }

        if (bestIdx > 0 && bestIdx < units.length) {
          const cutHadSpace = (cutPos) =>
            (cutPos > 0 && units[cutPos - 1] && units[cutPos - 1].isSpace) ||
            (cutPos < units.length && units[cutPos] && units[cutPos].isSpace);
          let headUnits = trimEdgeSpaces(units.slice(0, bestIdx), false, true);
          let tailUnits = trimEdgeSpaces(units.slice(bestIdx), true, false);
          if (headUnits.length && tailUnits.length) {
            let headP = buildParagraphFromUnits(srcEl, headUnits, true, srcEl.classList.contains('v20-tail'));
            headP.setAttribute('data-split-sp', cutHadSpace(bestIdx) ? '1' : '0');
            let tailP = buildParagraphFromUnits(srcEl, tailUnits, false, true);

            // Widows & Orphans guard (min 2 lines at bottom and top when enabled)
            if (S.keepWidowsOrphans && placed.length > 0) {
              box.appendChild(headP);
              const hLines = countRenderedLinesInBox(headP);
              box.removeChild(headP);
              if (hLines < 2) {
                // Orphan line at bottom: move entire paragraph to next page
                break;
              }
              // Check widow (single line on next page) using temporary single-box measurement
              const tBox = document.createElement('div');
              tBox.className = cls + (two ? ' two' : '');
              tBox.style.cssText = 'width:' + (two ? ((M.w - M.cg) / 2) : M.w) + 'pt;direction:rtl;position:relative;';
              tBox.appendChild(tailP.cloneNode(true));
              meas.appendChild(tBox);
              const tLines = countRenderedLinesInBox(tBox.firstChild);
              meas.removeChild(tBox);
              if (tLines < 2 && hLines >= 3 && bestSpIdx > 1) {
                // Pull back split point to move 1 line to next page so both halves have >= 2 lines
                let pull = bestSpIdx - 1;
                let guardW = 0;
                while (pull > 0 && guardW++ < 24) {
                  const cut2 = splitPoints[pull];
                  const hu2 = trimEdgeSpaces(units.slice(0, cut2), false, true);
                  const tu2 = trimEdgeSpaces(units.slice(cut2), true, false);
                  if (!hu2.length || !tu2.length) break;
                  const hp2 = buildParagraphFromUnits(srcEl, hu2, true, srcEl.classList.contains('v20-tail'));
                  hp2.setAttribute('data-split-sp', cutHadSpace(cut2) ? '1' : '0');
                  const tp2 = buildParagraphFromUnits(srcEl, tu2, false, true);
                  box.appendChild(hp2);
                  const hl2 = countRenderedLinesInBox(hp2);
                  box.removeChild(hp2);
                  if (hl2 < 2) break;
                  const tBox2 = document.createElement('div');
                  tBox2.className = cls;
                  tBox2.style.cssText = 'width:' + (two ? ((M.w - M.cg) / 2) : M.w) + 'pt;direction:rtl;position:relative;';
                  tBox2.appendChild(tp2.cloneNode(true));
                  meas.appendChild(tBox2);
                  const tl2 = countRenderedLinesInBox(tBox2.firstChild);
                  meas.removeChild(tBox2);
                  if (tl2 >= 2) {
                    headP = hp2;
                    tailP = tp2;
                    break;
                  }
                  pull--;
                }
              }
            }

            placed.push(headP);
            remainderEl = tailP;
            consumed++;
            break;
          }
        }

        if (placed.length === 0) {
          // Force place at least 1 element so we never loop infinitely
          placed.push(clone);
          consumed++;
        }
        break;
      }
    }

    // UNIVERSAL ORPHAN HEADING & KEEP-WITH-NEXT GUARD:
    // Never leave ANY heading or data-kn="1" paragraph stranded at the bottom of a page!
    if (placed.length > 1 && (consumed < queue.length || remainderEl !== null)) {
      let tailKeep = 0;
      for (let i = placed.length - 1; i >= 0; i--) {
        if (isKeepNextEl(placed[i]) || (tailKeep > 0 && placed[i].classList.contains('s-sep'))) tailKeep++;
        else break;
      }
      if (tailKeep > 0 && tailKeep < placed.length) {
        for (let k = 0; k < tailKeep; k++) {
          placed.pop();
          consumed--;
        }
        remainderEl = null;
      }
    }

    meas.innerHTML = '';
    return { placed, consumed, remainderEl };
  }

  // Section 13: Segment-level pagination cache keyed by layout metrics + segment HTML + carry footnotes
  const _v20SegCache = new Map();
  const _V20_SEG_CACHE_MAX = 320;
  window.__v20ClearSegCache = function () { _v20SegCache.clear(); };
  function _getSegLayoutKey(M, two, cls, endnotesMode) {
    return [
      PW.toFixed(2), PH.toFixed(2), M.t, M.b0, M.w, M.cg,
      two ? 2 : 1, cls, endnotesMode ? 1 : 0,
      S.bs, S.bl, S.wsp, S.lsp, S.pmt, S.pmb, S.ta, S.ind, S.indv, S.fwd, S.fwsz, S.fwValign, S.fwVoff, S.wmode, S.fwf, S.fwb, S.bw, S.lcb,
      S.tmt, S.tmb, S.smt, S.smb, S.cmt, S.cmb,
      S.ht, S.hb, S.hc, S.tst, S.sbs, S.chs, S.htFrame, S.hbFrame, S.hcFrame,
      S.h1Banner, S.h2Banner, S.h3Banner, S.h1BannerScale, S.h2BannerScale, S.h3BannerScale, S.divHeadOrn, S.divHeadSz,
      S.h1b, S.h2b, S.h3b, S.h1a, S.h2a, S.h3a, S.h3t,
      S.fnsz, S.fnbSz, S.fnbFont, S.fnColorA, S.fnColorB, S.fnmh, S.fnc, S.fnr, S.fnh, S.fnl, S.fnbl, S.fnlp, S.fnlt, S.fnat, S.fnbt, S.fnal, S.fnord,
      S.fnblp, S.fnbal, S.fnbRuleImg ? S.fnbRuleImg.length : 0, S.fnbRuleH, S.fnbRuleW, S.fnRuleImg ? S.fnRuleImg.length : 0, S.fnRuleH, S.fnRuleW,
      S.fnbDot, S.fnbc, S.fnbr, S.fnbColBal, S.fnbh, S.fnbHangMode, S.fnbHangPt, S.fnbNoteGap, S.fnbParaGap, S.fnbi, S.fnColBal, S.fnHangMode, S.fnHangPt, S.fni,
      S.fnNoteGap, S.fnParaGap, S.fnDot, S.fnam, S.fnas, S.fnbm, S.fnbs, S.fnOn, S.fnbOn, S.fnFullWidth, S.fnPlaceMode, S.fnbPlaceMode,
      S.fnLblBoldA, S.fnLblSizeA, S.fnLblColorA, S.fnLblBoldB, S.fnLblSizeB, S.fnLblColorB,
      S.fnRefType, S.fnRefCustom, S.fnRefPos, S.fnRefBr, S.fnRefFont, S.fnRefSz, S.fnRefBold, S.fnRefColor,
      S.fnbRefType, S.fnbRefCustom, S.fnbRefPos, S.fnbRefBr, S.fnbRefFont, S.fnbRefSz, S.fnbRefBold, S.fnbRefColor,
      S.fh1Font, S.fh1Sz, S.fh1Bold, S.fh1Color, S.fh1Align, S.fh1Mt, S.fh1Mb, S.fh1Deco,
      S.fh2Font, S.fh2Sz, S.fh2Bold, S.fh2Color, S.fh2Align, S.fh2Mt, S.fh2Mb,
      S.fh3Font, S.fh3Sz, S.fh3Bold, S.fh3Color, S.fh3Align, S.fh3Mt, S.fh3Mb,
      S.fbh1Font, S.fbh1Sz, S.fbh1Bold, S.fbh1Color, S.fbh1Align, S.fbh1Mt, S.fbh1Mb, S.fbh1Deco,
      S.fbh2Font, S.fbh2Sz, S.fbh2Bold, S.fbh2Color, S.fbh2Align, S.fbh2Mt, S.fbh2Mb,
      S.fbh3Font, S.fbh3Sz, S.fbh3Bold, S.fbh3Color, S.fbh3Align, S.fbh3Mt, S.fbh3Mb,
      S.fnLeadBold, S.fnLeadMode, S.fnLeadWords, S.fnLeadColor, S.fnParSmall, S.fnParSmallPct,
      S.fnbLeadBold, S.fnbLeadMode, S.fnbLeadWords, S.fnbLeadColor, S.fnbParSmall, S.fnbParSmallPct,
      S.rsh, S.rshf, S.rshSize, S.rhVertPos, S.rhBg, S.rhBgAll, S.rhBgBleed, S.pfr, S.pfrInset,
      S.chNumOn, S.chNumPre, S.chNumFmt, S.chNumPos, S.chNumSize,
      S.divOn, S.covOn, S.hkOn,
      S.fo && S.fo.body, S.fo && S.fo.head, S.fo && S.fo.em, S.fo && S.fo.fn,
      (S.css || '').length
    ].join('|');
  }
  function _fnFingerprintForSeg(segHtml, carryAIn, carryBIn) {
    const idsA = new Set((carryAIn || []).map((x) => String(x.no)));
    const idsB = new Set((carryBIn || []).map((x) => String(x.no)));
    let m;
    const reA = /data-fn="([^"]+)"/g;
    while ((m = reA.exec(segHtml))) idsA.add(m[1]);
    const reB = /data-fb="([^"]+)"/g;
    while ((m = reB.exec(segHtml))) idsB.add(m[1]);
    let fp = 'A:';
    idsA.forEach((id) => { fp += id + '=' + (S.fns && S.fns[id] != null ? S.fns[id] : '') + '\x1f'; });
    fp += '|B:';
    idsB.forEach((id) => { fp += id + '=' + (S.fnb && S.fnb[id] != null ? S.fnb[id] : '') + '\x1f'; });
    return fp;
  }

  function paginateSegmentDynamic(segHtml, two, cls, M, carryAIn, carryBIn, opts) {
    const endnotesMode = !!(opts && opts.endnotesMode);
    const cacheKey = _getSegLayoutKey(M, two, cls, endnotesMode) + '||' +
      (carryAIn || []).map((x) => x.no).join(',') + ';' +
      (carryBIn || []).map((x) => x.no).join(',') + '||' +
      _fnFingerprintForSeg(segHtml, carryAIn, carryBIn) + '||' + segHtml;
    const cached = _v20SegCache.get(cacheKey);
    if (cached) {
      return {
        pages: cached.pages.map((p) => Object.assign({}, p)),
        carryA: cached.carryA.slice(),
        carryB: cached.carryB.slice()
      };
    }

    const tp = document.createElement('template');
    tp.innerHTML = segHtml;
    const queue = [...tp.content.children].filter((el) => {
      if (el.tagName === 'TABLE' && el.classList.contains('bk-tbl')) return true;
      if (el.classList.contains('s-pb') || el.classList.contains('s-sep')) return true;
      if (el.tagName === 'P' && el.querySelector('br')) return true;
      return !!(el.textContent.trim() || el.querySelector('sup,img.book-image'));
    });

    const pages = [];
    let carryA = carryAIn.slice();
    let carryB = carryBIn.slice();
    const bottomRhReserve = (S.rhVertPos === 'bottom' && S.hs !== 'no') ? 26 : 0;
    const fullH = Math.max(120, PH - M.t - M.b0 - bottomRhReserve);
    const frameFloor = hasActivePageFrame() ? (Math.max(6, Math.min(20, Number(S.pfrInset) || 10)) + 16) : 14;
    const fnBottom = Math.max(frameFloor, M.b0 - 30) + bottomRhReserve;
    const fnGap = 9; // guaranteed gap between body text and footnote line
    const hasExplicitFnMax = +S.fnmh > 0;
    const userCap = hasExplicitFnMax ? +S.fnmh : Math.round(fullH * 0.78);
    const maxFnCap = Math.max(48, Math.min(userCap, fullH - 36));
    const MAX_PGS = 400;

    while (queue.length > 0 && pages.length < MAX_PGS) {
      if (queue[0].classList.contains('s-pb')) {
        queue.shift();
        continue;
      }

      let bodyH = fullH;
      let bestFit = null;
      let bestFns = [], bestFbs = [], bestRemA = [], bestRemB = [], bestFnH = 0;
      let collectedA = [], collectedB = [];

      if (endnotesMode) {
        bestFit = fitParagraphsInHeight(queue, bodyH, two, cls, M);
        const refs = collectFootnoteRefsInElements(bestFit.placed);
        collectedA = refs.fnIds;
        collectedB = refs.fbIds;
        bestRemA = carryA;
        bestRemB = carryB;
      } else {
        const modeA = S.fnPlaceMode || 'bottom';
        const modeB = S.fnbPlaceMode || modeA;
        const bottomA = modeA === 'bottom';
        const bottomB = modeB === 'bottom';
        const carryASet = new Set(carryA.map((x) => x.no));
        const carryBSet = new Set(carryB.map((x) => x.no));

        const evalAtHeight = (trialH) => {
          const fit = fitParagraphsInHeight(queue, trialH, two, cls, M);
          const refs = collectFootnoteRefsInElements(fit.placed);
          const allA = bottomA ? carryA.slice() : [];
          if (bottomA) refs.fnIds.forEach((x) => { if (!allA.some((y) => y.no === x.no)) allA.push(x); });
          const allB = bottomB ? carryB.slice() : [];
          if (bottomB) refs.fbIds.forEach((x) => { if (!allB.some((y) => y.no === x.no)) allB.push(x); });

          let fns = [], fbs = [], remA = [], remB = [], fnH = 0;
          if (allA.length + allB.length > 0) {
            const pl = window.fnPlace(allA, allB, maxFnCap);
            fns = pl.a; fbs = pl.b; remA = pl.ra; remB = pl.rb; fnH = pl.h;
          }
          const neededBottomFromEdge = fnH > 0 ? (fnBottom + fnH + fnGap) : M.b0;
          const availBodyH = Math.max(48, Math.floor((PH - M.t - Math.max(M.b0, neededBottomFromEdge)) * 10) / 10);
          const pushedNewFn = remA.some((x) => !carryASet.has(x.no)) || remB.some((x) => !carryBSet.has(x.no));
          const fitsHeight = trialH <= availBodyH + 0.5;
          return { trialH, fit, refs, fns, fbs, remA, remB, fnH, availBodyH, pushedNewFn, fitsHeight };
        };

        let chosen = evalAtHeight(fullH);
        if (!chosen.fitsHeight || chosen.pushedNewFn) {
          let lo = 48;
          let hi = fullH;
          let bestValid = null;
          let bestSafe = null;
          const record = (ev) => {
            if (ev.fitsHeight) {
              if (!ev.pushedNewFn && (!bestValid || ev.trialH > bestValid.trialH)) {
                bestValid = ev;
              }
              if (!bestSafe || ev.trialH > bestSafe.trialH) {
                bestSafe = ev;
              }
            }
          };
          record(chosen);

          let probe = chosen;
          let convergedAtBound = false;
          for (let step = 0; step < 3 && !probe.fitsHeight && probe.availBodyH < probe.trialH - 0.5; step++) {
            hi = Math.min(hi, probe.trialH);
            const nextH = Math.max(lo, probe.availBodyH);
            probe = evalAtHeight(nextH);
            record(probe);
            if (probe.fitsHeight && !probe.pushedNewFn) {
              lo = Math.max(lo, probe.trialH);
              if (probe.availBodyH - probe.trialH <= 1.5) convergedAtBound = true;
              break;
            }
            if (!probe.fitsHeight || probe.pushedNewFn) {
              hi = Math.min(hi, probe.trialH);
            }
          }

          if (!convergedAtBound && (!bestValid || (hi - bestValid.trialH > 3))) {
            if (bestValid) lo = Math.max(lo, bestValid.trialH);
            for (let b = 0; b < 9 && (hi - lo) > 1.8; b++) {
              const mid = Math.round(((lo + hi) / 2) * 10) / 10;
              if (mid <= lo || mid >= hi) break;
              const ev = evalAtHeight(mid);
              record(ev);
              if (ev.fitsHeight && !ev.pushedNewFn) {
                lo = mid;
              } else {
                hi = mid;
              }
            }
          }

          if (bestValid) {
            chosen = bestValid;
          } else if (bestSafe) {
            chosen = bestSafe;
          } else {
            chosen = evalAtHeight(48);
          }
        }

        bodyH = Math.max(48, Math.min(chosen.trialH, chosen.availBodyH));
        bestFit = chosen.fit;
        collectedA = chosen.refs.fnIds;
        collectedB = chosen.refs.fbIds;
        bestFns = chosen.fns;
        bestFbs = chosen.fbs;
        bestRemA = chosen.remA;
        bestRemB = chosen.remB;
        bestFnH = chosen.fnH;
      }

      if (bestFit.consumed > 0) {
        queue.splice(0, bestFit.consumed);
      }
      if (bestFit.remainderEl) {
        queue.unshift(bestFit.remainderEl);
      }

      const hasContent = bestFit.placed.some((el) =>
        el.tagName === 'TABLE' || el.textContent.trim() || el.querySelector('sup,img.book-image,br') || el.classList.contains('s-sep')
      );
      if (!hasContent && bestFns.length === 0 && bestFbs.length === 0) {
        if (queue.length === 0) break;
        continue;
      }

      carryA = bestRemA;
      carryB = bestRemB;

      const pageTitles = [];
      const pageSubs = [];
      const paraIdxs = [];
      bestFit.placed.forEach((el) => {
        if (el.dataset && el.dataset.i !== undefined) paraIdxs.push(+el.dataset.i);
        if (el.classList.contains('s-title')) {
          const chLbl = (el.dataset && el.dataset.chLabel) ? el.dataset.chLabel.trim() : '';
          const origT = (el.dataset && el.dataset.origTitle) ? el.dataset.origTitle.trim() : '';
          pageTitles.push(chLbl ? (origT ? (chLbl + ' — ' + origT) : chLbl) : el.textContent.trim());
        }
        if (el.classList.contains('s-sub')) pageSubs.push(el.textContent.trim());
      });

      const isLastPageOfSeg = queue.length === 0 || (queue.length === 1 && queue[0].classList.contains('s-pb'));
      pages.push({
        html: bestFit.placed.map((el) => el.outerHTML).join(''),
        bodyH,
        fnH: bestFnH,
        fnBottom,
        fns: bestFns,
        fbs: bestFbs,
        collectedA,
        collectedB,
        two,
        isLastPageOfSeg,
        titles: pageTitles,
        subs: pageSubs,
        paraIdxs,
        plainText: bestFit.placed.map((el) => el.textContent || '').join(' '),
        idxMarkers: bestFit.placed.flatMap((el) =>
          [...el.querySelectorAll('span.idxm[data-idx]')].map((sp) => ({
            term: (sp.getAttribute('data-idx') || '').trim(),
            sub: (sp.getAttribute('data-idx-sub') || '').trim()
          }))
        )
      });
    }

    if (_v20SegCache.size >= _V20_SEG_CACHE_MAX) {
      const oldestKey = _v20SegCache.keys().next().value;
      if (oldestKey !== undefined) _v20SegCache.delete(oldestKey);
    }
    _v20SegCache.set(cacheKey, {
      pages: pages.map((p) => Object.assign({}, p)),
      carryA: carryA.slice(),
      carryB: carryB.slice()
    });
    return { pages, carryA, carryB };
  }

  // ========================================================================
  // 6. 100% TRUE FLUSH TWO-COLUMN VERTICAL JUSTIFICATION (יישור טורים מושלם)
  //    Zoom-independent, sub-pixel binary-search solver (paragraph spacing +
  //    micro-leading) for full pages, partial last pages, and pages with
  //    full-width (column-span: all) headings!
  // ========================================================================
  function balanceTwoColumnPages(scope) {
    ensureV20Defaults();
    const pagesEl = scope || $('pages');
    if (!pagesEl) return;

    const twoClips = pagesEl.classList && pagesEl.classList.contains('page')
      ? pagesEl.querySelectorAll('.clip > .mc.two')
      : pagesEl.querySelectorAll('.page.v20-dyn .clip > .mc.two');
    twoClips.forEach((mc) => {
      const clip = mc.parentElement;
      if (!clip) return;

      // Reset any prior vertical justification & forced-alignment styles cleanly
      mc.classList.remove('v20-bal-last', 'v26-col-widow1');
      mc.style.removeProperty('height');
      clip.querySelectorAll('.v26-col-orn').forEach((n) => n.remove());
      const allChildren = [...mc.children];
      allChildren.forEach((el) => {
        el.style.removeProperty('margin-bottom');
        el.style.removeProperty('line-height');
        el.style.removeProperty('letter-spacing');
        el.style.removeProperty('word-spacing');
        el.style.removeProperty('font-size');
      });

      if (!S.colBal && !S.colForce) return;

      const clipRect = clip.getBoundingClientRect();
      if (clipRect.height < 40 || clipRect.width < 60) return;

      // Exact unzoom ratio: converts screen getBoundingClientRect deltas -> unzoomed CSS px
      const zoomScale = clipRect.height / (clip.clientHeight || clipRect.height);
      const toCssPx = (screenPx) => screenPx / (zoomScale || 1);

      // Focus on the active 2-column run (elements after the last column-span: all heading, if any)
      let lastSpanIdx = -1;
      for (let i = 0; i < allChildren.length; i++) {
        if (allChildren[i].classList.contains('v20-span-all') || allChildren[i].classList.contains('w1')) lastSpanIdx = i;
      }
      const tailPs = allChildren.slice(lastSpanIdx + 1).filter((el) => el.tagName === 'P');
      if (!tailPs.length) return;

      const measureCols = () => {
        const cRect = clip.getBoundingClientRect();
        const midX = cRect.left + cRect.width / 2;
        const lineTol = Math.max(3, 4.5 * zoomScale);
        const col1Raw = [], col2Raw = [];
        const col1Ps = [], col2Ps = [];
        let straddleP = null;
        let rectOverflow = false;

        for (let pi = 0; pi < tailPs.length; pi++) {
          const p = tailPs[pi];
          const range = document.createRange();
          range.selectNodeContents(p);
          const rects = range.getClientRects();
          let in1 = false, in2 = false;
          for (let ri = 0; ri < rects.length; ri++) {
            const r = rects[ri];
            if (r.width < 1 || r.height < 4 * zoomScale) continue;
            if (r.left < cRect.left - 1.5 || r.bottom > cRect.bottom + 1.5) rectOverflow = true;
            const cx = (r.left + r.right) / 2;
            if (cx >= midX) {
              in1 = true;
              col1Raw.push({ top: r.top, bot: r.bottom });
            } else {
              in2 = true;
              col2Raw.push({ top: r.top, bot: r.bottom });
            }
          }
          if (in1 && in2) straddleP = p;
          else if (in1) col1Ps.push(p);
          else if (in2) col2Ps.push(p);
        }

        const clusterLines = (arr) => {
          arr.sort((a, b) => a.top - b.top);
          const lines = [];
          for (let i = 0; i < arr.length; i++) {
            const cur = arr[i];
            const prev = lines[lines.length - 1];
            if (prev && Math.abs((cur.top + cur.bot) / 2 - (prev.top + prev.bot) / 2) <= lineTol) {
              if (cur.top < prev.top) prev.top = cur.top;
              if (cur.bot > prev.bot) prev.bot = cur.bot;
            } else {
              lines.push({ top: cur.top, bot: cur.bot });
            }
          }
          return lines;
        };

        const col1Lines = clusterLines(col1Raw);
        const col2Lines = clusterLines(col2Raw);
        const col1Top = col1Lines.length ? col1Lines[0].top : cRect.top;
        const col1Bot = col1Lines.length ? col1Lines[col1Lines.length - 1].bot : cRect.top;
        const col2Top = col2Lines.length ? col2Lines[0].top : cRect.top;
        const col2Bot = col2Lines.length ? col2Lines[col2Lines.length - 1].bot : cRect.top;
        const overflowed = rectOverflow || mc.scrollWidth > mc.clientWidth + (lastSpanIdx >= 0 ? 18 : 1.5);

        return {
          cRect, col1Lines, col2Lines,
          col1Top, col1Bot, col2Top, col2Bot,
          col1Ps, col2Ps, straddleP, overflowed
        };
      };

      const justifySide = (side, targetBotScreen, maxCol2LinesAllowed, allowStraddle) => {
        const mInit = measureCols();
        const curBot = side === 'col1' ? mInit.col1Bot : mInit.col2Bot;
        const needScreen = targetBotScreen - curBot;
        if (needScreen <= 0.6) return;

        let sidePs = side === 'col1' ? mInit.col1Ps.slice() : mInit.col2Ps.slice();
        if (!sidePs.length && allowStraddle && mInit.straddleP) {
          sidePs = [mInit.straddleP];
        }
        if (!sidePs.length) return;

        // Gap targets: paragraphs inside this side whose margin-bottom pushes subsequent blocks in this column
        const gapPs = side === 'col1'
          ? sidePs.filter((p) => !p.classList.contains('v20-cont'))
          : sidePs.slice(0, Math.max(0, sidePs.length - 1)).filter((p) => !p.classList.contains('v20-cont'));

        const baseStates = sidePs.map((p) => {
          const cs = getComputedStyle(p);
          const lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) * 1.45) || 18;
          const mb = parseFloat(cs.marginBottom) || 0;
          return { p, lh, mb };
        });

        const avgLh = baseStates.reduce((a, b) => a + b.lh, 0) / baseStates.length;
        const lineCount = Math.max(1, side === 'col1' ? mInit.col1Lines.length : mInit.col2Lines.length);
        const needCss = Math.min(toCssPx(needScreen), Math.max(avgLh * 2.3, 36));
        if (needCss <= 0.4) return;

        // Typographic budget: prefer subtle paragraph gaps first, then smooth micro-leading (max +16%)
        const maxGapTotal = gapPs.length > 0 ? Math.min(needCss * 0.68, gapPs.length * 14) : 0;
        const perGapBase = gapPs.length > 0 ? (maxGapTotal / gapPs.length) : 0;
        const remForLeading = Math.max(0, needCss - maxGapTotal);
        const perLineBase = Math.min(avgLh * 0.16, remForLeading / Math.max(1, lineCount - 0.5));
        const maxPerLineBoost = avgLh * 0.18;

        const applyAlpha = (alpha) => {
          baseStates.forEach((st) => {
            const isGap = gapPs.indexOf(st.p) >= 0;
            if (isGap && perGapBase > 0) {
              const addMb = Math.min(18, perGapBase * alpha);
              st.p.style.setProperty('margin-bottom', (st.mb + addMb).toFixed(2) + 'px', 'important');
            } else {
              st.p.style.removeProperty('margin-bottom');
            }
            const addLh = Math.min(maxPerLineBoost, (perLineBase > 0 ? perLineBase : (needCss / lineCount)) * alpha);
            if (addLh > 0.04) {
              st.p.style.setProperty('line-height', (st.lh + addLh).toFixed(2) + 'px', 'important');
            } else {
              st.p.style.removeProperty('line-height');
            }
          });
        };

        let lo = 0, hi = 1.45, bestAlpha = 0, bestDist = Math.abs(targetBotScreen - curBot);
        for (let step = 0; step < 11; step++) {
          const mid = (lo + hi) / 2;
          applyAlpha(mid);
          const m = measureCols();
          const bot = side === 'col1' ? m.col1Bot : m.col2Bot;
          const spilledToCol2 = side === 'col1' && m.col2Lines.length > maxCol2LinesAllowed;
          const bad = m.overflowed || spilledToCol2 || bot > targetBotScreen + 0.8;
          if (!bad) {
            const dist = Math.abs(targetBotScreen - bot);
            if (dist < bestDist) {
              bestDist = dist;
              bestAlpha = mid;
            }
            lo = mid;
          } else {
            hi = mid;
          }
        }

        if (bestAlpha > 0.005) {
          applyAlpha(bestAlpha);
        } else {
          baseStates.forEach((st) => {
            st.p.style.removeProperty('margin-bottom');
            st.p.style.removeProperty('line-height');
          });
        }
      };

      const isLast = mc.dataset.v20Last === '1';
      const m0 = measureCols();

      // Case A: Partial last page -> balance columns evenly, then flush-align bottom lines!
      const availRunH = Math.max(40, m0.cRect.bottom - m0.col1Top);
      const col2FillRatio = m0.col2Lines.length ? ((m0.col2Bot - m0.col1Top) / availRunH) : 0;
      if (isLast && (!m0.col2Lines.length || col2FillRatio < 0.84)) {
        mc.classList.add('v20-bal-last');
        const mBal = measureCols();
        if (mBal.col1Lines.length >= 4 && mBal.col2Lines.length >= 4) {
          const diff = Math.abs(mBal.col1Bot - mBal.col2Bot);
          if (diff > 0.8) {
            const target = Math.max(mBal.col1Bot, mBal.col2Bot);
            const shorter = mBal.col1Bot < mBal.col2Bot ? 'col1' : 'col2';
            // Lock balanced box height cleanly before justifying shorter column
            const lockCssH = toCssPx(target - mBal.cRect.top) + 1.5;
            mc.style.setProperty('height', lockCssH.toFixed(2) + 'px', 'important');
            justifySide(shorter, target, mBal.col2Lines.length, true);
          }
        }
      } else if (m0.col1Lines.length > 0 && m0.col2Lines.length > 0) {
        // Case B: Full 2-column page -> align BOTH columns to the exact same flush bottom baseline!
        const estLhScreen = m0.col1Lines.length > 1
          ? (m0.col1Bot - m0.col1Top) / (m0.col1Lines.length - 1)
          : (18 * zoomScale);
        const maxBot = Math.max(m0.col1Bot, m0.col2Bot);
        const bothNearBottom = (m0.cRect.bottom - m0.col1Bot) <= estLhScreen * 1.65 &&
                               (m0.cRect.bottom - m0.col2Bot) <= estLhScreen * 1.65;
        const primaryTarget = bothNearBottom ? (m0.cRect.bottom - 0.8) : maxBot;

        // 1. Align Column 1 (right) cleanly without spilling any line into Column 2
        if (m0.col1Bot < primaryTarget - 0.7) {
          justifySide('col1', primaryTarget, m0.col2Lines.length, false);
        }

        // 2. Align Column 2 (left) flush to Column 1's exact bottom (or primaryTarget)
        const m1 = measureCols();
        const col2Target = Math.max(m1.col1Bot, primaryTarget);
        if (m1.col2Bot < col2Target - 0.7) {
          justifySide('col2', col2Target, m1.col2Lines.length, true);
        }

        // 3. Final micro-polish: if col1 is still slightly shorter than col2, match col2 exactly
        const m2 = measureCols();
        if (m2.col2Bot - m2.col1Bot > 0.9) {
          justifySide('col1', m2.col2Bot, m2.col2Lines.length, false);
        } else if (m2.col1Bot - m2.col2Bot > 0.9) {
          justifySide('col2', m2.col1Bot, m2.col2Lines.length, true);
        }
      }

      // ====================================================================
      // FORCED TWO-COLUMN FLUSH BOTTOM ALIGNMENT ("יישור כפוי של טורים")
      // Runs ONLY when S.colForce is enabled and a bottom gap still remains.
      // Stops immediately at the first stage that aligns both column bottoms!
      // ====================================================================
      if (S.colForce) {
        const alignTol = Math.max(2.2, 2.5 * zoomScale);
        const getEstLh = (m) => {
          if (m.col1Lines.length > 1) return (m.col1Bot - m.col1Top) / (m.col1Lines.length - 1);
          if (m.col2Lines.length > 1) return (m.col2Bot - m.col2Top) / (m.col2Lines.length - 1);
          return 18 * zoomScale;
        };
        const getGap = (m) => Math.abs(m.col1Bot - m.col2Bot);
        const isAligned = (m) => m.col1Lines.length > 0 && m.col2Lines.length > 0 && getGap(m) <= alignTol;

        const clearInlineStretch = (els) => {
          els.forEach((el) => {
            el.style.removeProperty('margin-bottom');
            el.style.removeProperty('line-height');
          });
        };

        const runStretchPolish = (allowHigher) => {
          const mCur = measureCols();
          if (isAligned(mCur) || !mCur.col1Lines.length || !mCur.col2Lines.length) return mCur;
          const target = Math.max(mCur.col1Bot, mCur.col2Bot);
          const shorter = mCur.col1Bot < mCur.col2Bot ? 'col1' : 'col2';
          const sidePs = shorter === 'col1' ? mCur.col1Ps.slice() : mCur.col2Ps.slice();
          if (!sidePs.length && shorter === 'col2' && mCur.straddleP) sidePs.push(mCur.straddleP);
          if (!sidePs.length) return mCur;

          const gapPs = shorter === 'col1'
            ? sidePs.filter((p) => !p.classList.contains('v20-cont'))
            : sidePs.slice(0, Math.max(0, sidePs.length - 1)).filter((p) => !p.classList.contains('v20-cont'));

          const bases = sidePs.map((p) => {
            const cs = getComputedStyle(p);
            const lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) * 1.45) || 18;
            const mb = parseFloat(cs.marginBottom) || 0;
            return { p, lh, mb };
          });
          const avgLh = bases.reduce((a, b) => a + b.lh, 0) / bases.length;
          const linesCnt = Math.max(1, shorter === 'col1' ? mCur.col1Lines.length : mCur.col2Lines.length);
          const needCss = Math.min(toCssPx(target - (shorter === 'col1' ? mCur.col1Bot : mCur.col2Bot)), avgLh * (allowHigher ? 3.2 : 2.2));
          if (needCss <= 0.5) return mCur;

          const maxGapTot = gapPs.length > 0 ? Math.min(needCss * 0.72, gapPs.length * (allowHigher ? 20 : 14)) : 0;
          const perGap = gapPs.length > 0 ? (maxGapTot / gapPs.length) : 0;
          const remLh = Math.max(0, needCss - maxGapTot);
          const maxLhBoost = avgLh * (allowHigher ? 0.24 : 0.16);
          const perLine = Math.min(maxLhBoost, remLh / Math.max(1, linesCnt - 0.5));
          const maxCol2Lines = mCur.col2Lines.length;

          const applyA = (a) => {
            bases.forEach((st) => {
              if (gapPs.indexOf(st.p) >= 0 && perGap > 0) {
                st.p.style.setProperty('margin-bottom', (st.mb + Math.min(22, perGap * a)).toFixed(2) + 'px', 'important');
              }
              const addLh = Math.min(maxLhBoost, (perLine > 0 ? perLine : (needCss / linesCnt)) * a);
              if (addLh > 0.04) st.p.style.setProperty('line-height', (st.lh + addLh).toFixed(2) + 'px', 'important');
            });
          };

          let lo = 0, hi = 1.5, bestA = 0, bestD = getGap(mCur);
          for (let step = 0; step < 11; step++) {
            const mid = (lo + hi) / 2;
            applyA(mid);
            const mt = measureCols();
            const bot = shorter === 'col1' ? mt.col1Bot : mt.col2Bot;
            const spilled = shorter === 'col1' && mt.col2Lines.length > maxCol2Lines;
            if (!mt.overflowed && !spilled && bot <= target + 1.0) {
              const d = Math.abs(target - bot);
              if (d < bestD) { bestD = d; bestA = mid; }
              lo = mid;
            } else {
              hi = mid;
            }
          }
          if (bestA > 0.005) applyA(bestA);
          else clearInlineStretch(sidePs);
          return measureCols();
        };

        let mf = measureCols();
        if (mf.col1Lines.length > 0 && mf.col2Lines.length > 0 && !isAligned(mf)) {
          const estLh = getEstLh(mf);

          // PRE-STEP 1: If gap >= 0.5 line, allow widows:1; orphans:1 ONLY on this page & re-balance!
          if (getGap(mf) >= estLh * 0.48) {
            const gapBefore = getGap(mf);
            mc.classList.add('v26-col-widow1');
            clearInlineStretch(tailPs);
            const mw = measureCols();
            if (!mw.overflowed && getGap(mw) < gapBefore - 1.5) {
              mf = runStretchPolish(false);
            } else {
              mc.classList.remove('v26-col-widow1');
              mf = runStretchPolish(false);
            }
          }

          // PRE-STEP 2: Before heavy stretching, if gap >= 0.48 line, gently tighten/expand
          // letter-spacing & word-spacing on a paragraph in the gapped column until line count matches!
          if (!isAligned(mf) && getGap(mf) >= estLh * 0.48) {
            const baseGap = getGap(mf);
            const shorter = mf.col1Bot < mf.col2Bot ? 'col1' : 'col2';
            const longer = shorter === 'col1' ? 'col2' : 'col1';
            const shortPs = (shorter === 'col1' ? mf.col1Ps : mf.col2Ps).slice().sort((a, b) => (b.textContent || '').length - (a.textContent || '').length);
            const longPs = (longer === 'col1' ? mf.col1Ps : mf.col2Ps).slice().sort((a, b) => (b.textContent || '').length - (a.textContent || '').length);

            let bestPre = null;
            const testTrack = (targets, lsEm, wsEm) => {
              if (!targets.length) return false;
              const prev = targets.map((p) => ({ p, ls: p.style.letterSpacing, ws: p.style.wordSpacing }));
              targets.forEach((p) => {
                p.style.setProperty('letter-spacing', lsEm.toFixed(4) + 'em', 'important');
                p.style.setProperty('word-spacing', wsEm.toFixed(4) + 'em', 'important');
              });
              const mt = measureCols();
              const g = getGap(mt);
              const ok = !mt.overflowed && mt.col1Lines.length > 0 && mt.col2Lines.length > 0;
              if (ok && g < (bestPre ? bestPre.gap : baseGap - estLh * 0.35)) {
                bestPre = { targets, lsEm, wsEm, gap: g };
              }
              prev.forEach((x) => {
                if (x.ls) x.p.style.letterSpacing = x.ls; else x.p.style.removeProperty('letter-spacing');
                if (x.ws) x.p.style.wordSpacing = x.ws; else x.p.style.removeProperty('word-spacing');
              });
              return bestPre && bestPre.gap <= alignTol;
            };

            const tightenSteps = [
              [-0.008, -0.025], [-0.014, -0.045], [-0.020, -0.065], [-0.026, -0.085]
            ];
            const expandSteps = [
              [0.008, 0.025], [0.015, 0.050], [0.022, 0.075], [0.030, 0.105]
            ];

            let hit = false;
            for (let i = 0; i < tightenSteps.length && !hit; i++) {
              const [ls, ws] = tightenSteps[i];
              if (longPs.length && testTrack([longPs[0]], ls, ws)) hit = true;
              if (!hit && longPs.length > 1 && testTrack(longPs, ls, ws)) hit = true;
            }
            for (let i = 0; i < expandSteps.length && !hit; i++) {
              const [ls, ws] = expandSteps[i];
              if (shortPs.length && testTrack([shortPs[0]], ls, ws)) hit = true;
              if (!hit && shortPs.length > 1 && testTrack(shortPs, ls, ws)) hit = true;
            }
            if (bestPre) {
              bestPre.targets.forEach((p) => {
                p.style.setProperty('letter-spacing', bestPre.lsEm.toFixed(4) + 'em', 'important');
                p.style.setProperty('word-spacing', bestPre.wsEm.toFixed(4) + 'em', 'important');
              });
              clearInlineStretch(tailPs);
              mf = runStretchPolish(false);
            }
          }

          // STAGE 1 & 2: Slightly stronger leading + paragraph gap stretch on the shorter column
          if (!isAligned(mf)) {
            mf = runStretchPolish(true);
          }

          // STAGE 3: Gentle tracking/word-spacing widening in the shorter column to add a line
          if (!isAligned(mf)) {
            const shorter = mf.col1Bot < mf.col2Bot ? 'col1' : 'col2';
            const shortPs = (shorter === 'col1' ? mf.col1Ps : mf.col2Ps).slice();
            if (!shortPs.length && shorter === 'col2' && mf.straddleP) shortPs.push(mf.straddleP);
            const startGap = getGap(mf);
            const maxCol2 = mf.col2Lines.length;
            let bestWiden = null;
            const steps = [
              [0.010, 0.030], [0.018, 0.060], [0.026, 0.090], [0.035, 0.125], [0.044, 0.155]
            ];
            for (let i = 0; i < steps.length; i++) {
              const [ls, ws] = steps[i];
              shortPs.forEach((p) => {
                p.style.setProperty('letter-spacing', ls.toFixed(4) + 'em', 'important');
                p.style.setProperty('word-spacing', ws.toFixed(4) + 'em', 'important');
              });
              const mt = measureCols();
              const spilled = shorter === 'col1' && mt.col2Lines.length > maxCol2;
              const g = getGap(mt);
              if (!mt.overflowed && !spilled && g < (bestWiden ? bestWiden.gap : startGap - 1.5)) {
                bestWiden = { ls, ws, gap: g };
                if (g <= alignTol) break;
              }
            }
            if (bestWiden) {
              shortPs.forEach((p) => {
                p.style.setProperty('letter-spacing', bestWiden.ls.toFixed(4) + 'em', 'important');
                p.style.setProperty('word-spacing', bestWiden.ws.toFixed(4) + 'em', 'important');
              });
              mf = runStretchPolish(true);
            } else {
              shortPs.forEach((p) => {
                p.style.removeProperty('letter-spacing');
                p.style.removeProperty('word-spacing');
              });
              mf = measureCols();
            }
          }

          // STAGE 4: Micro font-size increase in the shorter column (strictly <= 2%)
          if (!isAligned(mf)) {
            const shorter = mf.col1Bot < mf.col2Bot ? 'col1' : 'col2';
            const shortPs = (shorter === 'col1' ? mf.col1Ps : mf.col2Ps).slice();
            if (shortPs.length) {
              const baseFs = shortPs.map((p) => ({ p, fs: parseFloat(getComputedStyle(p).fontSize) || 14 }));
              const startGap = getGap(mf);
              const maxCol2 = mf.col2Lines.length;
              let bestMult = 1;
              let bestGap = startGap;
              for (const mult of [1.005, 1.010, 1.015, 1.020]) {
                baseFs.forEach((b) => {
                  b.p.style.setProperty('font-size', (b.fs * mult).toFixed(3) + 'px', 'important');
                });
                const mt = measureCols();
                const spilled = shorter === 'col1' && mt.col2Lines.length > maxCol2;
                const g = getGap(mt);
                if (!mt.overflowed && !spilled && g < bestGap - 1.0) {
                  bestGap = g;
                  bestMult = mult;
                  if (g <= alignTol) break;
                }
              }
              if (bestMult > 1) {
                baseFs.forEach((b) => {
                  b.p.style.setProperty('font-size', (b.fs * bestMult).toFixed(3) + 'px', 'important');
                });
                mf = runStretchPolish(true);
              } else {
                baseFs.forEach((b) => b.p.style.removeProperty('font-size'));
                mf = measureCols();
              }
            }
          }

          // STAGE 5: Subtle Torah filler ornament at the bottom of the shorter column so both end on the exact same line
          if (!isAligned(mf) && getGap(mf) >= Math.max(alignTol, estLh * 0.42)) {
            const shorter = mf.col1Bot < mf.col2Bot ? 'col1' : 'col2';
            const targetBot = Math.max(mf.col1Bot, mf.col2Bot);
            const colGapCss = parseFloat(getComputedStyle(mc).columnGap) || 18;
            const halfW = Math.max(40, (clip.clientWidth - colGapCss) / 2);
            const ornH = 11;
            const topCss = Math.max(0, toCssPx(targetBot - mf.cRect.top) - ornH);
            const orn = document.createElement('div');
            orn.className = 'v26-col-orn';
            orn.setAttribute('contenteditable', 'false');
            orn.setAttribute('aria-hidden', 'true');
            orn.innerHTML = '<i></i><span>❖</span><i></i>';
            orn.style.width = halfW.toFixed(1) + 'px';
            orn.style.height = ornH + 'px';
            orn.style.top = topCss.toFixed(2) + 'px';
            if (shorter === 'col1') {
              orn.style.right = '0px';
            } else {
              orn.style.left = '0px';
            }
            clip.appendChild(orn);
          }
        }
      }
    });
  }

  // ========================================================================
  // 7. SUBJECT INDEX (מפתח עניינים) BUILDER & PAGINATOR
  // ========================================================================
  function hebrewInitial(str) {
    const cleanStr = String(str || '').trim().replace(/^["'״׳(\[\-–—\s]+/, '');
    if (!cleanStr) return '#';
    const ch = cleanStr[0];
    const finals = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
    return finals[ch] || ch.toUpperCase();
  }

  function buildIndexPages(pageRecords, startK, lgp, bn, M) {
    ensureV20Defaults();
    if (!S.idxOn) return { html: '', count: 0 };

    // Map: "term||sub" -> { term, sub, pages: Set<number> }
    const map = new Map();
    const addHit = (term, sub, pageNumK) => {
      const t = String(term || '').trim();
      const s = String(sub || '').trim();
      if (!t) return;
      const key = t + '||' + s;
      if (!map.has(key)) map.set(key, { term: t, sub: s, pages: new Set() });
      map.get(key).pages.add(pageNumK);
    };

    // 1. Collect inline <span class="idxm"> markers
    pageRecords.forEach((rec) => {
      (rec.idxMarkers || []).forEach((m) => addHit(m.term, m.sub, rec.k));
    });

    // 2. Auto-scan S.idxTerms across all content pages
    const terms = Array.isArray(S.idxTerms) ? S.idxTerms : [];
    terms.forEach((item) => {
      const term = (item && item.term || '').trim();
      const sub = (item && item.sub || '').trim();
      if (!term) return;
      const key = term + '||' + sub;
      if (!map.has(key)) map.set(key, { term, sub, pages: new Set() });
      if (item.auto !== false) {
        const needle = term.replace(/[\u0591-\u05C7]/g, '');
        pageRecords.forEach((rec) => {
          const hay = (rec.plainText || '').replace(/[\u0591-\u05C7]/g, '');
          if (needle && hay.includes(needle)) {
            map.get(key).pages.add(rec.k);
          }
        });
      }
    });

    const entries = [...map.values()].filter((e) => e.pages.size > 0);
    if (!entries.length) return { html: '', count: 0 };

    // Sort alphabetically in Hebrew
    entries.sort((a, b) => {
      const c1 = a.term.localeCompare(b.term, 'he');
      if (c1 !== 0) return c1;
      return a.sub.localeCompare(b.sub, 'he');
    });

    const labelByK = new Map();
    pageRecords.forEach((rec) => {
      if (rec && rec.k != null) labelByK.set(rec.k, rec.pageLabel || label(rec.k));
    });

    // Build flat render rows grouped by Hebrew initial letter
    const rows = [];
    let lastLetter = '';
    entries.forEach((e) => {
      const let1 = hebrewInitial(e.term);
      if (let1 !== lastLetter) {
        lastLetter = let1;
        rows.push({ kind: 'letter', text: let1 });
      }
      const sortedPages = [...e.pages].sort((a, b) => a - b).map((pk) => labelByK.get(pk) || label(pk)).join(', ');
      rows.push({
        kind: e.sub ? 'sub' : 'entry',
        term: e.sub ? (e.term + ' — ' + e.sub) : e.term,
        pages: sortedPages
      });
    });

    const cols = +S.idxCols === 1 ? 1 : 2;
    const rowsPerPage = cols === 2 ? 46 : 24;
    const title = (S.idxTitle || 'מפתח עניינים').trim() || 'מפתח עניינים';
    let html = '';
    let count = 0;

    for (let i = 0; i < rows.length; i += rowsPerPage) {
      const chunk = rows.slice(i, i + rowsPerPage);
      const k = startK + count;
      const realN = (+S.st || 1) + k;
      const odd = realN % 2;
      const lbl = label(k);
      const oddCls = odd ? 'pg-odd page-odd' : 'pg-even page-even';
      const pn = '<span class="pn">' + (S.hbar === false ? lbl : (odd ? '| ' + lbl : lbl + ' |')) + '</span>';
      const rh = typeof window.__v26BuildRunningHeaderHtml === 'function'
        ? window.__v26BuildRunningHeaderHtml({ odd: !!odd, pageLabel: lbl, bookName: bn || title, chapName: title })
        : (S.hs === 'lg' || S.hs === 'no' ? '' :
          S.hs === 'nm' ? '<div class="rh nm"><span class="pn">' + lbl + '</span></div>' :
          '<div class="rh">' + (odd ? '<span class="rt">' + esc(title) + '</span>' + pn : pn + '<span class="rt e">' + esc(bn || title) + '</span>') + '</div>');

      const rowsHtml = chunk.map((r) => {
        if (r.kind === 'letter') return '<div class="idx-letter">' + esc(r.text) + '</div>';
        return '<div class="idx-row' + (r.kind === 'sub' ? ' sub' : '') + '">' +
          '<span class="idx-term">' + esc(r.term) + '</span>' +
          '<span class="idx-dots"></span>' +
          '<span class="idx-pgs">' + esc(r.pages) + '</span>' +
          '</div>';
      }).join('');

      html += '<section class="page idx-page ' + oddCls + '" data-page-num="' + realN + '">' + lgp + rh + '<div class="num">' + lbl + '</div>' +
        '<div class="idx-wrap">' +
        (count === 0 ? '<h2 class="idx-h">' + esc(title) + '</h2>' : '') +
        '<div class="idx-cols' + (cols === 1 ? ' c1' : '') + '">' + rowsHtml + '</div>' +
        '</div></section>';
      count++;
    }

    return { html, count };
  }

  // ========================================================================
  // 8. OVERRIDE render0() WITH DYNAMIC PER-PAGE PAGINATION, SECTIONS,
  //    DYNAMIC HEADERS, ENDNOTES, TOC EXTRAS, INDEXES & BLANK PADDING
  // ========================================================================
  window.render0 = function render0V20() {
    ensureV20Defaults();
    applyV9();
    try { applyTocStyle(); } catch (e) {}
    try { syncBookName(); } catch (e) {}
    migEd();
    applyLook();

    // Sync ordered lists & footnote numbering order in editor DOM before render
    try { window.renumberListsV25(ed); } catch (e) {}
    if (typeof window.renumberFootnotesByOrder === 'function') {
      try { window.renumberFootnotesByOrder(true); } catch (e) {}
    }

    const html = clean(ed.innerHTML);
    const cls = 'mc' + (S.cn ? ' brk' : '');
    const lg = logo(), lgp = logo(true);
    const t = document.createElement('template');
    t.innerHTML = html;
    [...t.content.children].forEach((p, i) => {
      p.dataset.i = i;
      // Strip editor-only proofing marker from rendered pages so it NEVER appears in preview/print/PDF
      if (p.hasAttribute('data-pnid')) p.removeAttribute('data-pnid');
      if (p.tagName === 'TABLE' && p.classList.contains('bk-tbl')) {
        if (!p.dataset.tblId) p.dataset.tblId = 'tbl_' + i;
        const srcTbl = ed.children[i];
        if (srcTbl && srcTbl.tagName === 'TABLE' && !srcTbl.dataset.tblId) srcTbl.dataset.tblId = p.dataset.tblId;
        let rowNum = 0;
        p.querySelectorAll('tr').forEach((tr) => {
          tr.dataset.r = String(rowNum++);
          let colNum = 0;
          [...tr.children].forEach((cell) => {
            if (cell.tagName === 'TD' || cell.tagName === 'TH') {
              cell.dataset.c = String(colNum++);
            }
          });
        });
      } else {
        applyParaSpacingStyle(p);
      }
    });
    window.renumberListsV25(t.content);
    [...t.content.children].forEach((p) => { if (p.tagName !== 'TABLE') { rshDo(p); if (!fwdDo(p)) fwDo(p); } });
    syncAllFnSupMarkers(t.content);
    // Section 16 & Task 3A: Automatic chapter numbering for Heading 1 (s-title), unified inside Siman Banner when active
    const isH1BannerStyle = (S.tst === 'banner' || S.h1Banner === 'banner');
    if (S.chNumOn) {
      let chN = 0;
      const pre = String(S.chNumPre !== undefined ? S.chNumPre : 'פרק').trim();
      const fmt = S.chNumFmt || 'he';
      const pos = S.chNumPos || 'inline';
      [...t.content.children].forEach((p) => {
        if (p.tagName === 'P' && p.classList.contains('s-title') && p.getAttribute('data-no-chnum') !== '1') {
          chN++;
          const numStr = typeof window.formatChapterNum === 'function' ? window.formatChapterNum(chN, fmt) : String(chN);
          const lbl = pre ? (pre + ' ' + numStr) : numStr;
          const origTitle = (p.textContent || '').trim();
          p.dataset.origTitle = origTitle;
          p.dataset.chLabel = lbl;
          const useBannerUnified = isH1BannerStyle || p.classList.contains('pd-t-banner') || p.classList.contains('ornament-banner');
          if (useBannerUnified) {
            const origHtml = p.innerHTML;
            p.classList.add('v26-banner-unified');
            p.innerHTML = '<span class="v26-chnum v26-chnum-banner">' + esc(lbl) + '</span>' +
              (origTitle ? '<span class="v26-banner-sub">' + origHtml + '</span>' : '');
          } else {
            const sp = document.createElement('span');
            sp.className = 'v26-chnum v26-chnum-' + pos;
            sp.textContent = pos === 'inline' ? (lbl + ' ') : lbl;
            p.insertBefore(sp, p.firstChild);
          }
        }
      });
    } else if (isH1BannerStyle) {
      [...t.content.children].forEach((p) => {
        if (p.tagName === 'P' && (p.classList.contains('s-title') || p.classList.contains('pd-t-banner') || p.classList.contains('ornament-banner'))) {
          const br = p.querySelector('br');
          if (br) {
            const rawHtml = p.innerHTML;
            const brIdx = rawHtml.search(/<br\s*\/?>/i);
            if (brIdx > 0) {
              const part1 = rawHtml.slice(0, brIdx).trim();
              const part2 = rawHtml.slice(brIdx).replace(/^<br\s*\/?>/i, '').trim();
              if (part1 && part2) {
                p.classList.add('v26-banner-unified');
                p.innerHTML = '<span class="v26-banner-main">' + part1 + '</span><span class="v26-banner-sub">' + part2 + '</span>';
              }
            }
          }
        }
      });
    }
    PM = [];
    const PM_LABEL = Object.create(null);

    const h1OrnOn = S.ornH1 !== undefined ? !!S.ornH1 : !!S.oe;
    const h2OrnOn = S.ornH2 !== undefined ? !!S.ornH2 : !!(S.oe && S.oel === '12');
    const h3OrnOn = !!S.ornH3;
    if (h1OrnOn || h2OrnOn || h3OrnOn) {
      const ks = [...t.content.children];
      const mkS = (forIdx) => {
        const e = document.createElement('p');
        e.className = 's-sep v26-auto-orn';
        if (S.ornShape) e.setAttribute('data-o', S.ornShape);
        if (forIdx !== undefined && forIdx !== null && forIdx !== '') {
          e.setAttribute('data-orn-for', String(forIdx));
          e.innerHTML = '<button type="button" class="v26-orn-del v20-ui-only" contenteditable="false" data-orn-del="' + String(forIdx) + '" title="הסר עיטור מעל כותרת זו">✕</button><br>';
        } else {
          e.innerHTML = '<br>';
        }
        return e;
      };
      ks.forEach((p, i) => {
        if (p.classList.contains('noorn')) return;
        const prev = i > 0 ? ks[i - 1] : null;
        if (prev && /s-(sep|pb|div)/.test(prev.className)) return;
        const isAtHardPageTop = i === 0 ||
          (prev && /s-(pb|div)/.test(prev.className)) ||
          (p.classList.contains('s-title') && (S.cn || S.h1Div || p.getAttribute('data-sec-new') === '1'));
        if (S.ornSkipTop && isAtHardPageTop) return;
        if ((h1OrnOn && p.classList.contains('s-title')) ||
            (h2OrnOn && p.classList.contains('s-sub')) ||
            (h3OrnOn && p.classList.contains('s-h3'))) {
          t.content.insertBefore(mkS(p.dataset.i), p);
        }
      });
      if (S.oe && !S.ornSkipTop) {
        const la = t.content.lastElementChild;
        if (la && !/s-(sep|div)/.test(la.className) && ks.some((p) => p.classList.contains('s-title'))) {
          t.content.appendChild(mkS(''));
        }
      }
    }

    const modeA = S.fnPlaceMode || 'bottom';
    const modeB = S.fnbPlaceMode || modeA;
    const endnotesMode = (modeA === 'chapter' || modeA === 'book') && (modeB === 'chapter' || modeB === 'book');
    const anyChapterEndnotes = modeA === 'chapter' || modeB === 'chapter';
    const segs = [];
    let cu = [];
    let pendingSec = null;
    const flush = (isChapEnd) => {
      if (cu.some((p) => p.tagName === 'TABLE' || p.textContent.trim() || p.querySelector('sup,img.book-image,br') || p.classList.contains('s-sep'))) {
        segs.push({ h: cu.map((p) => p.outerHTML).join(''), two: S.cols === 2, secStart: pendingSec, chapEnd: !!isChapEnd });
        pendingSec = null;
      }
      cu = [];
    };
    const allT = [...t.content.children];
    allT.forEach((p, ti) => {
      const divEnabled = S.divOn !== false && !(S.themeFrontHide && S.themeFrontHide.dividers === true);
      if (p.classList.contains('s-div')) {
        if (!divEnabled) return;
        flush(true);
        segs.push({ d: p.textContent.trim(), i: +p.dataset.i });
      } else {
        // Item 13: Automatic section divider page before every Heading 1 when S.h1Div is enabled
        if (divEnabled && S.h1Div && p.classList.contains('s-title')) {
          const prevEl = ti > 0 ? allT[ti - 1] : null;
          if (!(prevEl && prevEl.classList.contains('s-div'))) {
            if (cu.length && cu[cu.length - 1].classList.contains('v26-auto-orn')) {
              cu.pop();
            }
            flush(true);
            const divTitleTxt = (p.dataset && p.dataset.chLabel)
              ? (p.dataset.origTitle ? (p.dataset.chLabel + ' — ' + p.dataset.origTitle) : p.dataset.chLabel)
              : p.textContent.trim();
            segs.push({ d: divTitleTxt, i: +p.dataset.i, autoH1Div: true });
          }
        }
        // Book Section boundary on s-title[data-sec-new="1"]
        if (p.classList.contains('s-title') && p.getAttribute('data-sec-new') === '1') {
          flush(true);
          pendingSec = {
            fmt: p.getAttribute('data-sec-fmt') || S.nt || 'he',
            start: Math.max(1, parseInt(p.getAttribute('data-sec-start') || '1', 10) || 1),
            hideDiv: p.getAttribute('data-sec-hide-div') !== '0'
          };
        } else if (anyChapterEndnotes && p.classList.contains('s-title') && cu.length > 0) {
          flush(true);
        }

        if (S.cols === 2) {
          if (p.classList.contains('s-pb')) { flush(false); return; }
          if (S.cn && p.classList.contains('s-title')) flush(false);
          const nextEl = allT[ti + 1];
          const sepForW1 = p.classList.contains('s-sep') && nextEl && W1(nextEl);
          if (W1(p) || sepForW1) p.classList.add('v20-span-all');
          else p.classList.remove('v20-span-all');
        } else {
          if (p.classList.contains('s-pb')) { flush(false); return; }
          if (S.cn && p.classList.contains('s-title') && cu.length > 0) flush(false);
          p.classList.remove('v20-span-all');
        }
        cu.push(p);
      }
    });
    flush(true);

    const docHasRealContent = t.content.children.length > 1 || [...t.content.children].some((el) =>
      el.tagName === 'TABLE' ||
      el.classList.contains('s-div') ||
      el.classList.contains('s-sep') ||
      el.querySelector('img') ||
      (el.textContent || '').replace(/\u200B/g, '').trim().length > 0
    );
    if (!segs.length || !docHasRealContent) {
      segs.length = 0;
      segs.push({ h: '<p class="s-body" data-i="0"><br></p>', two: false, empty: true });
    }

    const noFront = !!S.noFront;
    const ddn = noFront ? 0 : ddCount();
    let out = noFront
      ? ''
      : ((S.cv ? coverPage(lg) : '') + (S.pg ? credPage() : ''));
    let k = 0;
    let tot = noFront ? 0 : ((S.cv ? 1 : 0) + (S.pg ? 1 : 0));
    let sec = '', chp = '', curSub = '';
    const bn = [S.l1, S.l2].map((x) => String(x || '').trim()).filter(Boolean).join(' ') ||
      [S.c1, S.c2].map((x) => String(x || '').trim()).filter(Boolean).join(' ');

    const tocEntries = [];
    if (!noFront && S.toc) {
      const all = [];
      segs.forEach((g) => {
        if (g.h) {
          const tp = document.createElement('template');
          tp.innerHTML = g.h;
          [...tp.content.children].forEach((p) => {
            if (p.getAttribute('data-toc-hide') === '1') return;
            if (p.classList.contains('s-title') || p.classList.contains('s-sub') || p.classList.contains('s-h3')) {
              const origT = p.dataset.origTitle;
              const chLbl = p.dataset.chLabel;
              let tocTxt = p.textContent.trim();
              if (p.classList.contains('s-title') && S.chNumOn && chLbl) {
                tocTxt = S.chNumToc !== false
                  ? (origT ? (chLbl + ' ' + origT) : chLbl)
                  : (origT || tocTxt);
              }
              all.push({
                text: tocTxt,
                kind: p.classList.contains('s-title') ? 'title' : p.classList.contains('s-sub') ? 'sub' : 'h3',
                idx: +p.dataset.i
              });
            }
          });
        }
      });
      tocEntries.push(...all.filter(e=>tocOK(e,S)));
    }

    if (!noFront) {
      { const _h = typeof hkPages === 'function' ? hkPages() : { n: 0 }; if (_h.n) { out += _h.h; tot += _h.n; } }
      if (ddn) {
        out += Array.from({ length: ddn }, (_, p) => dedPage(p)).join('');
        tot += ddn;
      }
      { const _p = typeof pfPages === 'function' ? pfPages() : { n: 0 }; if (_p.n) { out += _p.h; tot += _p.n; } }
      // Abbreviations Index after Preface if configured
      if (S.abbrIdxOn && S.abbrPos === 'front' && typeof window.__v25BuildAbbrIndexPages === 'function') {
        const abF = window.__v25BuildAbbrIndexPages(null, lgp, bn, M, false);
        if (abF && abF.count > 0) {
          out += abF.html;
          tot += abF.count;
        }
      }
    }

    const showToc = !noFront && S.toc && tocEntries.length > 0;
    const FRONTN = tot;
    const tocPgs = showToc ? tocSplit(tocEntries) : [];
    const tocCount = showToc ? Math.max(1, tocPgs.length) : 0;
    const tocMode = S.tocStartMode || 'auto';
    const tocExcl = !!S.tocExcludeBody || tocMode === 'body1';

    // Active section numbering state (default = global S.nt & S.st)
    let curSec = {
      fmt: S.nt || 'he',
      start: +S.st || 1,
      idxInSec: tocMode === 'from-cover' ? FRONTN : 0,
      hideDiv: false
    };
    const nextPageMeta = () => {
      const realNum = curSec.start + curSec.idxInSec;
      const pageLabel = window.formatPageNumber(realNum, curSec.fmt);
      const odd = realNum % 2;
      curSec.idxInSec++;
      return { realNum, pageLabel, odd, oddCls: odd ? 'pg-odd page-odd' : 'pg-even page-even' };
    };

    const _tocPgStyle = (typeof window.__v27NormalizeTocState === 'function')
      ? window.__v27NormalizeTocState(S).pgStyle
      : (S.tocDots === false ? 'side' : 'dots');
    const tocExtraCls = ((S.tocDots === false || _tocPgStyle === 'side') ? ' v25-toc-nodots' : '') +
      ((S.tocInd1 != null && S.tocInd1 !== '') || (S.tocInd2 != null && S.tocInd2 !== '') || (S.tocInd3 != null && S.tocInd3 !== '') ? ' v25-toc-ind' : '');
    const tocIndStyle = ((S.tocInd1 != null && S.tocInd1 !== '') ? '--toc-ind1:' + Number(S.tocInd1) + 'pt;' : '') +
      ((S.tocInd2 != null && S.tocInd2 !== '') ? '--toc-ind2:' + Number(S.tocInd2) + 'pt;' : '') +
      ((S.tocInd3 != null && S.tocInd3 !== '') ? '--toc-ind3:' + Number(S.tocInd3) + 'pt;' : '');

    if (showToc) {
      for (let z = 0; z < tocCount; z++) {
        const meta = tocExcl
          ? { realNum: z + 1, pageLabel: '', odd: (z + 1) % 2, oddCls: ((z + 1) % 2) ? 'pg-odd page-odd' : 'pg-even page-even' }
          : nextPageMeta();
        const tocHeadingHtml = z === 0
          ? '<h2 data-cv="toct" data-cv-idx="0" data-cv-ph="תוכן עניינים" title="לחצו לעריכת כותרת תוכן העניינים">' + esc(S.tocT || 'תוכן עניינים') + '</h2>'
          : '';
        out += '<section class="page toc-page ' + meta.oddCls + tocExtraCls + '"' + (tocIndStyle ? ' style="' + tocIndStyle + '"' : '') + ' data-page-num="' + meta.realNum + '"><div class="toc">' +
          tocHeadingHtml + tocBody(tocPgs[z] || []) + '</div></section>';
        k++;
        tot++;
      }
    }
    const bodyStartTot = tot;

    window.LZ = Object.create(null);
    const M = marg();
    let carryA = [], carryB = [];
    const pageRecords = [];
    const bookEndnotesA = [], bookEndnotesB = [];

    const makeHeader = (meta, curTitle, curSubTxt, pageTitles, pageSubs) => {
      const odd = meta.odd;
      const lbl = meta.pageLabel;
      if (typeof window.__v26MigrateRhState === 'function') window.__v26MigrateRhState(S);
      if (S.hs === 'no') return '';

      // Spec C: Dynamic Running Headers (OFF by default -> 100% existing behavior!)
      if (S.dynRhOn) {
        const hasT = pageTitles && pageTitles.length > 0;
        const hasS = pageSubs && pageSubs.length > 0;
        const tVal = hasT
          ? (S.dynRhTitlePick === 'last' ? pageTitles[pageTitles.length - 1] : pageTitles[0])
          : (S.dynRhEmpty === 'blank' ? '' : (curTitle || sec || ''));
        const sVal = hasS
          ? (S.dynRhSubPick === 'last' ? pageSubs[pageSubs.length - 1] : pageSubs[0])
          : (S.dynRhEmpty === 'blank' ? '' : (curSubTxt || ''));
        const pnHtml = '<span class="pn v26-rh-num">' + (S.hbar === false ? esc(lbl) : (odd ? '| ' + esc(lbl) : esc(lbl) + ' |')) + '</span>';
        let dynHtml = '';
        if (S.dynRhMode === 'page-title') {
          const headTxt = odd ? (tVal || bn) : (sVal || tVal || bn);
          dynHtml = '<div class="rh v25-dyn-rh">' +
            (odd ? '<span class="v25-rh-r">' + esc(headTxt) + '</span>' + pnHtml : pnHtml + '<span class="v25-rh-l">' + esc(headTxt) + '</span>') +
            '</div>';
        } else {
          dynHtml = '<div class="rh v25-dyn-rh">' +
            '<span class="v25-rh-r">' + esc(tVal) + '</span>' +
            pnHtml +
            '<span class="v25-rh-l">' + esc(sVal) + '</span>' +
            '</div>';
        }
        return dynHtml;
      }

      const normRhTxt = (v) => String(v || '').replace(/\s+/g, ' ').trim();
      const secClean = normRhTxt(sec);
      const curTitleClean = normRhTxt(curTitle);
      const chapRaw = (secClean && curTitleClean && secClean !== curTitleClean)
        ? (secClean + ' ◆ ' + curTitleClean)
        : (curTitleClean || secClean || '');
      const bkAttr = ' data-cv="hdr" data-cv-idx="0" data-cv-ph="שם הספר"' + (!bn.trim() ? ' data-empty="1"' : '') + ' title="לחצו לעריכת שם הספר בראש כל העמודים"';

      if (typeof window.__v26BuildRunningHeaderHtml === 'function') {
        return window.__v26BuildRunningHeaderHtml({
          odd: !!odd,
          pageLabel: lbl,
          bookName: bn,
          chapName: chapRaw,
          bkAttr,
          skipMigrate: true
        });
      }

      // Fallback if v26-enhancements.js is not loaded
      const pn = '<span class="pn v26-rh-num">' + (S.hbar === false ? esc(lbl) : (odd ? '| ' + esc(lbl) : esc(lbl) + ' |')) + '</span>';
      if (S.hs === 'nm') return '<div class="rh nm"><span class="pn v26-rh-num">' + esc(lbl) + '</span></div>';
      const tx = odd ? bn : (chapRaw || bn);
      return '<div class="rh">' + (odd ? '<span class="rt">' + esc(tx) + '</span>' + pn : pn + '<span class="rt e">' + esc(tx) + '</span>') + '</div>';
    };

    const makeFooter = (meta) => {
      const rTxt = String(S.ftrR || '').trim();
      const lTxt = String(S.ftrL || '').trim();
      if (!rTxt && !lTxt) return '';
      const pgStr = meta.pageLabel;
      const rOut = esc(rTxt.replace(/\{pg\}/g, pgStr));
      const lOut = esc(lTxt.replace(/\{pg\}/g, pgStr));
      return '<div class="v20-footer"><span>' + rOut + '</span><span>' + lOut + '</span></div>';
    };

    const emitEndnotePages = (listA, listB, headingTitle) => {
      const items = [];
      const seenA = new Set(), seenB = new Set();
      let chapSeq = 0;
      (listA || []).forEach((x) => {
        if (!x || seenA.has(x.no)) return;
        seenA.add(x.no);
        chapSeq++;
        const raw = (S.fns && S.fns[x.no]) || '';
        const disp = S.fnResetChap ? String(chapSeq) : (typeof window.fal === 'function' ? window.fal(x.no) : String(x.no));
        items.push({ disp, raw, isB: false });
      });
      if (S.fnbOn !== false) {
        (listB || []).forEach((x) => {
          if (!x || seenB.has(x.no)) return;
          seenB.add(x.no);
          const raw = (S.fnb && S.fnb[x.no]) || '';
          const disp = typeof window.fbl === 'function' ? window.fbl(x.no) : String(x.no);
          items.push({ disp, raw, isB: true });
        });
      }
      if (!items.length) return;
      const perPage = 24;
      for (let i = 0; i < items.length; i += perPage) {
        const chunk = items.slice(i, i + perPage);
        const meta = nextPageMeta();
        const rh = makeHeader(meta, headingTitle || 'הערות', '', [], []);
        const rowsHtml = chunk.map((it) => {
          const autoCfg = window.getEffectiveFnAutoCfg(it.isB);
          const paras = window.fnValueToParagraphs(it.raw);
          if (!paras.length) return '<p class="v25-endnote-item"><b class="en-no">' + esc(it.disp) + '.</b></p>';
          const partsHtml = paras.map((p, pi) => {
            const isHead = !!(p.cls === 'fh1' || p.cls === 'fh2' || p.cls === 'fh3');
            const inner = isHead ? p.html : window.applyFnAutoRulesToHtml(p.html, autoCfg);
            const alAttr = p.align ? ' data-al="' + p.align + '"' : '';
            const mtAttr = p.mt ? ' data-mt="' + p.mt + '"' : '';
            const mbAttr = p.mb ? ' data-mb="' + p.mb + '"' : '';
            const lhAttr = p.lh ? ' data-lh="' + p.lh + '"' : '';
            const zAttr = p.z ? ' data-z="' + p.z + '"' : '';
            const stStr = _fnParaStyleStr(p, false);
            const stAttr = stStr ? ' style="' + stStr + '"' : '';
            if (pi === 0 && !isHead) return '<p class="v25-endnote-item"' + alAttr + mtAttr + mbAttr + lhAttr + zAttr + stAttr + '><b class="en-no">' + esc(it.disp) + '.</b> ' + inner + '</p>';
            return '<p class="' + (isHead ? ('fn-p ' + p.cls) : 'v25-endnote-item') + '"' + alAttr + mtAttr + mbAttr + lhAttr + zAttr + stAttr + '>' + (pi === 0 ? ('<b class="en-no">' + esc(it.disp) + '.</b> ') : '') + inner + '</p>';
          }).join('');
          return '<div class="v25-endnote-block" data-fn-sys="' + (it.isB ? 'b' : 'a') + '">' + partsHtml + '</div>';
        }).join('');
        out += '<section class="page v25-endnotes-page ' + meta.oddCls + '" data-page-num="' + meta.realNum + '">' +
          lgp + rh + '<div class="num">' + esc(meta.pageLabel) + '</div>' +
          '<div class="v25-endnotes-wrap">' +
          (i === 0 ? '<h3 class="v25-endnotes-h">' + esc(headingTitle || 'הערות') + '</h3>' : '') +
          rowsHtml + '</div>' + makeFooter(meta) + '</section>';
        pageRecords.push({
          k,
          tot,
          realNum: meta.realNum,
          pageLabel: meta.pageLabel,
          plainText: chunk.map((it) => window.fnPlainText(it.raw || '')).join(' '),
          idxMarkers: [],
          isEndnotes: true
        });
        k++;
        tot++;
      }
    };

    const flushCarryFootnotes = () => {
      let guard = 0;
      while (!endnotesMode && (carryA.length > 0 || carryB.length > 0) && guard++ < 20) {
        const fullH = Math.max(120, PH - M.t - M.b0);
        const pl = window.fnPlace(carryA, carryB, fullH - 12);
        const meta = nextPageMeta();
        const rh = makeHeader(meta, chp, curSub, [], []);
        const foot = window.footHtml(pl.a, t, tot, pl.b);
        const frameFloor = hasActivePageFrame() ? (Math.max(6, Math.min(20, Number(S.pfrInset) || 10)) + 16) : 14;
        out += '<section class="page v20-dyn pg-regular ' + meta.oddCls + '" data-page-num="' + meta.realNum + '" style="--v20-fb:' + Math.max(frameFloor, M.b0 - 30).toFixed(1) + 'pt">' +
          lgp + rh + '<div class="num">' + esc(meta.pageLabel) + '</div>' + foot + '</section>';
        carryA = pl.ra;
        carryB = pl.rb;
        k++;
        tot++;
      }
    };

    segs.forEach((g) => {
      if (g.d !== undefined) {
        flushCarryFootnotes();
        PM[g.i] = tot;
        if (!(S.themeFrontHide && S.themeFrontHide.dividers === true)) {
          const meta = nextPageMeta();
          PM_LABEL[g.i] = meta.pageLabel;
          out += divPage(g.d, g.i);
          k++;
          tot++;
        }
        sec = g.d;
        chp = '';
        curSub = '';
      } else if (g.empty) {
        PM[0] = tot;
        const meta = nextPageMeta();
        PM_LABEL[0] = meta.pageLabel;
        const rh = makeHeader(meta, '', '', [], []);
        const emptyCta = '<div class="empty-cta" contenteditable="false" style="text-align:center;padding:28pt 16pt;border:1.5pt dashed #9ab3d9;border-radius:10pt;background:#f7faff;margin:14pt 0;font-family:var(--ui,sans-serif)"><div style="font-size:14pt;font-weight:700;color:#185abd;margin-bottom:5pt">הספר ריק ומוכן לעריכה</div><div style="font-size:10pt;color:#555;margin-bottom:12pt">ייבאו קובץ Word (.docx) או לחצו כאן כדי להתחיל להקליד ישירות בעמוד</div><div style="display:flex;gap:8pt;justify-content:center;flex-wrap:wrap"><button type="button" class="btn pri" onclick="event.stopPropagation();document.getElementById(\'imp\').click()" style="font-size:10.5pt;padding:6pt 14pt;cursor:pointer">📄 ייבוא קובץ Word (.docx)</button><button type="button" class="btn" onclick="event.stopPropagation();const p=this.closest(\'.page\').querySelector(\'.mc p\');this.closest(\'.empty-cta\').remove();if(p)p.click()" style="font-size:10pt;padding:6pt 12pt;cursor:pointer">✏️ התחל הקלדה בעמוד</button></div></div>';
        out += '<section class="page v20-dyn pg-regular ' + meta.oddCls + '" data-page-num="' + meta.realNum + '">' + lgp + rh + '<div class="num">' + esc(meta.pageLabel) + '</div><div class="clip" style="height:' + (PH - M.t - M.b0).toFixed(1) + 'pt">' + emptyCta + '<div class="' + cls + '">' + g.h + '</div></div>' + makeFooter(meta) + '</section>';
        k++;
        tot++;
      } else {
        if (g.secStart) {
          flushCarryFootnotes();
          curSec = {
            fmt: g.secStart.fmt || S.nt || 'he',
            start: g.secStart.start || 1,
            idxInSec: 0,
            hideDiv: !!g.secStart.hideDiv
          };
        }
        const res = paginateSegmentDynamic(g.h, g.two, cls, M, carryA, carryB, { endnotesMode });
        carryA = res.carryA;
        carryB = res.carryB;
        const chapEndA = [], chapEndB = [];

        res.pages.forEach((pg, pgIdxInSeg) => {
          const prevTitle = chp;
          const prevSub = curSub;
          if (pg.titles.length) chp = pg.titles[pg.titles.length - 1];
          if (pg.subs && pg.subs.length) curSub = pg.subs[pg.subs.length - 1];

          const meta = nextPageMeta();
          pg.paraIdxs.forEach((idx) => {
            if (PM[idx] === undefined) {
              PM[idx] = tot;
              PM_LABEL[idx] = meta.pageLabel;
            }
          });

          const hideSecRh = !!(g.secStart && g.secStart.hideDiv && pgIdxInSeg === 0);
          const rh = hideSecRh ? '' : makeHeader(meta, prevTitle || chp, prevSub || curSub, pg.titles, pg.subs);
          const mcClass = cls + (pg.two ? ' two' : '');
          const foot = endnotesMode ? '' : window.footHtml(pg.fns, t, tot, pg.fbs);
          if (S.ornSkipTop && pg.html) {
            pg.html = pg.html.replace(/^\s*(?:<p\b[^>]*class="[^"]*\bv26-auto-orn\b[^"]*"[^>]*>[\s\S]*?<\/p>\s*)+/, '');
          }
          const isChapFirst = /^\s*(?:<p\b[^>]*class="[^"]*\bs-sep\b[^"]*"[^>]*>[\s\S]*?<\/p>\s*)*<p\b[^>]*class="[^"]*\bs-title\b/.test(pg.html || '');
          const pgTypeCls = 'pg-regular ' + meta.oddCls + (isChapFirst ? ' pg-chapter-first' : '');

          if (modeA === 'chapter' || modeA === 'book') {
            (pg.collectedA || []).forEach((x) => {
              if (modeA === 'chapter') chapEndA.push(x);
              if (modeA === 'book') bookEndnotesA.push(x);
            });
          }
          if (S.fnbOn !== false && (modeB === 'chapter' || modeB === 'book')) {
            (pg.collectedB || []).forEach((x) => {
              if (modeB === 'chapter') chapEndB.push(x);
              if (modeB === 'book') bookEndnotesB.push(x);
            });
          }

          out += '<section class="page v20-dyn ' + pgTypeCls + '" data-page-num="' + meta.realNum + '" style="--v20-fb:' + pg.fnBottom.toFixed(1) + 'pt">' +
            lgp + rh +
            '<div class="num">' + esc(meta.pageLabel) + '</div>' +
            '<div class="clip" style="height:' + pg.bodyH.toFixed(1) + 'pt">' +
            '<div class="' + mcClass + '"' + (pg.isLastPageOfSeg ? ' data-v20-last="1"' : '') + '>' + pg.html + '</div>' +
            '</div>' +
            foot +
            makeFooter(meta) +
            '</section>';

          const fnTexts = (pg.fns || []).map((x) => window.fnPlainText((S.fns && S.fns[x.no]) || '')).concat(
            (pg.fbs || []).map((x) => window.fnPlainText((S.fnb && S.fnb[x.no]) || ''))
          ).join(' ');

          pageRecords.push({
            k,
            tot,
            realNum: meta.realNum,
            pageLabel: meta.pageLabel,
            plainText: pg.plainText,
            fnPlainText: fnTexts,
            idxMarkers: pg.idxMarkers
          });
          k++;
          tot++;
        });

        // Chapter-end Endnotes
        if ((chapEndA.length || chapEndB.length)) {
          emitEndnotePages(chapEndA, chapEndB, 'הערות' + (chp ? ' — ' + chp : ''));
        }
        if (g.chapEnd) flushCarryFootnotes();
      }
    });

    // Book-end Endnotes
    if ((bookEndnotesA.length || bookEndnotesB.length)) {
      emitEndnotePages(bookEndnotesA, bookEndnotesB, 'הערות');
    }

    // Never lose overflowing footnotes on the final page (bottom mode)
    flushCarryFootnotes();

    // Subject Index (מפתח עניינים) at the end of the book
    const idxBuilt = buildIndexPages(pageRecords, k, lgp, bn, M);
    if (idxBuilt.count > 0) {
      out += idxBuilt.html;
      k += idxBuilt.count;
      tot += idxBuilt.count;
    }

    // Auto Sources Index (מפתח מקורות) at the end of the book
    if (S.srcIdxOn && typeof window.__v25BuildSourcesIndexPages === 'function') {
      const srcBuilt = window.__v25BuildSourcesIndexPages(pageRecords, nextPageMeta, lgp, bn, M);
      if (srcBuilt && srcBuilt.count > 0) {
        out += srcBuilt.html;
        k += srcBuilt.count;
        tot += srcBuilt.count;
      }
    }

    // Auto Abbreviations Index (מפתח קיצורים) at the end of the book
    if (S.abbrIdxOn && S.abbrPos !== 'front' && typeof window.__v25BuildAbbrIndexPages === 'function') {
      const abBuilt = window.__v25BuildAbbrIndexPages(nextPageMeta, lgp, bn, M, true);
      if (abBuilt && abBuilt.count > 0) {
        out += abBuilt.html;
        k += abBuilt.count;
        tot += abBuilt.count;
      }
    }

    // Blank Padding Pages for Printing Signatures (unnumbered, no running header)
    const padN = Math.max(0, Math.min(31, parseInt(S.padBlankPages || 0, 10) || 0));
    for (let pi = 0; pi < padN; pi++) {
      out += '<section class="page v25-blank-pad" aria-label="עמוד ריק לקונטרס"><span class="v25-blank-tag">עמוד ריק להשלמת קונטרס (לא ממוספר)</span></section>';
      tot++;
    }

    // Update TOC page numbers using exact section-aware PM_LABEL + TOC start page mode!
    if (S.toc) {
      out = out.replace(
        /(<span class="toc-page-no" data-toc-i=")(\d+)(">)—(<\/span>)/g,
        (m, a1, idx, a3, a4) => {
          const p = PM[+idx];
          const lbl = PM_LABEL[+idx];
          if (tocMode === 'custom' && p != null) {
            const customStart = Math.max(1, parseInt(S.tocStartNum || 1, 10) || 1);
            const customNum = customStart + Math.max(0, p - bodyStartTot);
            return a1 + idx + a3 + esc(window.formatPageNumber(customNum, S.nt || 'he')) + a4;
          }
          return a1 + idx + a3 + (lbl != null ? esc(String(lbl)) : (p == null ? '—' : esc(String(label(Math.max(0, p - FRONTN)))))) + a4;
        }
      );
    }

    window.__v25LastPageRecords = pageRecords;
    window.__v25LastTotalPages = tot;
    window.__v25LastContentPages = k;

    $('pages').innerHTML = wrapSp(out);
    if (S.pfrImg) {
      const op = Math.max(0.15, Math.min(1, parseFloat(S.pfrImgOp) || 1));
      const sel = S.pfrCovers ? '#pages section.page' : '#pages section.page:not(.cvr):not(.v25-blank-pad)';
      document.querySelectorAll(sel).forEach((pgEl) => {
        if (pgEl.querySelector(':scope > img.v20-pfr-img')) return;
        const im = document.createElement('img');
        im.className = 'v20-pfr-img';
        im.src = S.pfrImg;
        im.alt = '';
        im.style.opacity = String(op);
        pgEl.appendChild(im);
      });
    }
    $('count').textContent = k === 1 ? 'עמוד אחד' : k + ' עמודים';
    fit();
    // Section 13: Lazy per-page post-layout hydration (eliminates synchronous 150-page DOM thrashing!)
    const hydratePage = (pgEl) => {
      if (!pgEl || pgEl.dataset.v20Hydrated === '1') return;
      pgEl.dataset.v20Hydrated = '1';
      try { if (typeof window.fixFwdWindowLines === 'function') window.fixFwdWindowLines(pgEl); } catch (e) {}
      try { balanceTwoColumnPages(pgEl); } catch (e) {}
      try { if (typeof window.applyFootnoteHangingIndents === 'function') window.applyFootnoteHangingIndents(pgEl); } catch (e) {}
      try { if (typeof window.balanceFootnoteColumns === 'function') window.balanceFootnoteColumns(pgEl); } catch (e) {}
    };
    window._hydrateAllPages = function _hydrateAllPages() {
      const host = $('pages');
      if (!host) return;
      host.querySelectorAll(':scope > .page.v20-dyn').forEach(hydratePage);
    };
    if (!window.__v20BeforePrintHydrateBound) {
      window.__v20BeforePrintHydrateBound = true;
      window.addEventListener('beforeprint', () => {
        try { if (typeof window._hydrateAllPages === 'function') window._hydrateAllPages(); } catch (e) {}
      });
    }
    if (window.__v20HydrateIO) {
      try { window.__v20HydrateIO.disconnect(); } catch (e) {}
      window.__v20HydrateIO = null;
    }
    const dynPages = [...$('pages').querySelectorAll(':scope > .page.v20-dyn')];
    if (dynPages.length <= 12 || typeof IntersectionObserver !== 'function') {
      dynPages.forEach(hydratePage);
    } else {
      // Hydrate visible & initial pages immediately, observe the rest lazily
      const sc = $('pages').closest('#preview,.pwrap') || null;
      const viewTop = sc ? sc.scrollTop : 0;
      const viewBot = viewTop + (sc ? sc.clientHeight : window.innerHeight) + 900;
      dynPages.forEach((pgEl, idx) => {
        if (idx < 4 || (pgEl.offsetTop >= viewTop - 900 && pgEl.offsetTop <= viewBot)) {
          hydratePage(pgEl);
        }
      });
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            hydratePage(entry.target);
            io.unobserve(entry.target);
          }
        });
      }, { root: sc, rootMargin: '900px 0px' });
      dynPages.forEach((pgEl) => {
        if (pgEl.dataset.v20Hydrated !== '1') io.observe(pgEl);
      });
      window.__v20HydrateIO = io;
    }
    syncPrev();
    try { if (typeof window.__v25UpdateSignatureCalc === 'function') window.__v25UpdateSignatureCalc(); } catch (e) {}
    _lastRenderTs = Date.now();
  };

  // Package 2: Collapse floating .fwd into inline on 1-line paragraphs or 2-line centered-last-line paragraphs
  // Only paragraphs with 3+ lines keep the float window on line 2!
  window.fixFwdWindowLines = function fixFwdWindowLines(root) {
    const scope = root || $('pages');
    if (!scope) return;
    const lcCheck = (el) => {
      if (!el || !el.classList) return false;
      if (el.classList.contains('nlc')) return false;
      if (el.classList.contains('lc')) return true;
      if (typeof window.lcOn === 'function' && window.lcOn(el)) return true;
      if (document.body.classList.contains('lcb') || !!(S && (S.lcb || S.lc))) {
        return el.classList.contains('s-body') || el.classList.contains('s-quote');
      }
      try { return getComputedStyle(el).textAlignLast === 'center'; } catch (_) { return false; }
    };
    const getVisualLineBands = (p, includeFwd) => {
      const range = document.createRange();
      const bands = [];
      const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.parentElement && n.parentElement.closest(includeFwd ? 'sup.fnref' : 'sup.fnref, .fwd'))
          ? NodeFilter.FILTER_REJECT
          : (n.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP)
      });
      let tn;
      while ((tn = w.nextNode())) {
        try {
          range.selectNodeContents(tn);
          const rs = range.getClientRects();
          for (let i = 0; i < rs.length; i++) {
            const r = rs[i];
            if (r.width < 1 || r.height < 1) continue;
            const cy = r.top + r.height * 0.5;
            const rTol = Math.max(2.5, r.height * 0.62);
            let band = bands.find((b) => Math.abs(b.cy - cy) <= rTol);
            if (!band) {
              band = { cy, minLeft: r.left, maxRight: r.right, widthSum: 0 };
              bands.push(band);
            } else {
              if (r.left < band.minLeft) band.minLeft = r.left;
              if (r.right > band.maxRight) band.maxRight = r.right;
            }
            band.widthSum += r.width;
          }
        } catch (e) {}
      }
      bands.sort((a, b) => a.cy - b.cy);
      return bands;
    };
    const countVisualLines = (p, includeFwd) => getVisualLineBands(p, includeFwd).length;
    const isRaisedCap = (typeof S !== 'undefined' && S && S.fwValign === 'bottom');
    scope.querySelectorAll('p.fwdp').forEach((p) => {
      const fwd = p.querySelector(':scope > .fwd');
      if (!fwd) return;
      p.classList.remove('v26-fwd-1line', 'v26-fwd-2line-lc');
      if (isRaisedCap) return;
      try {
        const pRect = p.getBoundingClientRect();
        const fwdRect = fwd.getBoundingClientRect();
        if (pRect.width > 10 && fwdRect.width > pRect.width * 0.55) {
          p.classList.add('v26-fwd-1line');
          return;
        }
        const bands = getVisualLineBands(p, false);
        if (bands.length <= 1) {
          p.classList.add('v26-fwd-1line');
          return;
        }
        // If line 2 is very short (e.g. a trailing 1-2 short word orphan forced by the float),
        // or the remaining width next to the window is too narrow, revert to normal paragraph without window break
        if (pRect.width > 10 && bands.length === 2) {
          const line2Span = Math.max(bands[1].maxRight - bands[1].minLeft, bands[1].widthSum);
          const availLine2W = Math.max(10, pRect.width - fwdRect.width);
          if (line2Span < Math.min(34, availLine2W * 0.25)) {
            p.classList.add('v26-fwd-1line');
            return;
          }
        }
      } catch (e) {
        if (countVisualLines(p, false) <= 1) {
          p.classList.add('v26-fwd-1line');
          return;
        }
      }
      if (lcCheck(p)) {
        // Test unfloated layout: if the full paragraph fits in <= 2 lines without the float window,
        // keep it unfloated (v26-fwd-2line-lc) so line 2 centers across 100% of the column width.
        // Only if it truly wraps to 3+ lines do we restore the float window!
        p.classList.add('v26-fwd-2line-lc');
        const unfloatedLines = countVisualLines(p, true);
        if (unfloatedLines <= 1) {
          p.classList.remove('v26-fwd-2line-lc');
          p.classList.add('v26-fwd-1line');
        } else if (unfloatedLines > 2) {
          p.classList.remove('v26-fwd-2line-lc');
        }
      }
    });
  };
  try {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        try { window.fixFwdWindowLines($('pages')); } catch (e) {}
      });
    }
  } catch (e) {}

  // ========================================================================
  // 9. WIRE UI CONTROLS:
  //    - Footnote System A & B independent type/style/title + Center Title
  //    - Gallery "קו הערות מעוטר" fix
  //    - Automatic Column Alignment toggle
  //    - Subject Index (מפתח עניינים) panel + toolbar button
  //    - "קונטרס עיון" template preset handler
  // ========================================================================
  // ========================================================================
  // 8B. REUSABLE IMAGE PICKER + DIRECT FONT DOWNLOADER & UNIFIED ZIP BUILDER
  // ========================================================================
  async function pickImageDataUrl(maxDim) {
    const picked = await pickIn(['png', 'jpg', 'jpeg', 'webp', 'svg'], false);
    if (!picked || !picked.buf) return null;
    const ext = (picked.name.split('.').pop() || '').toLowerCase();
    if (ext === 'svg') {
      const bytes = new Uint8Array(picked.buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return 'data:image/svg+xml;base64,' + btoa(bin);
    }
    const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'webp' ? 'image/webp' : 'image/png';
    const blob = new Blob([picked.buf], { type: mime });
    const objUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => rej(new Error('לא ניתן לקרוא את קובץ התמונה'));
        im.src = objUrl;
      });
      const limit = maxDim || 1600;
      let w = img.naturalWidth || img.width || 600;
      let h = img.naturalHeight || img.height || 600;
      if (w > limit || h > limit) {
        const sc = Math.min(limit / w, limit / h);
        w = Math.max(1, Math.round(w * sc));
        h = Math.max(1, Math.round(h * sc));
      }
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const cx = cv.getContext('2d');
      cx.drawImage(img, 0, 0, w, h);
      return mime === 'image/jpeg' ? cv.toDataURL('image/jpeg', 0.9) : cv.toDataURL('image/png');
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  }

  // Verified direct TTF font download catalog (CORS-enabled jsDelivr mirror of Google Fonts)
  const V20_DL_FONTS = [
    { key: 'Frank Ruhl Libre', he: 'פרנק ריהל ליברה (Frank Ruhl Libre)', file: 'FrankRuhlLibre.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/frankruhllibre/FrankRuhlLibre%5Bwght%5D.ttf', matchIds: ['FrankRuehl', 'Frank Ruhl Libre', 'Livorno', 'Guttman Mantova', 'Guttman Vilna'] },
    { key: 'Noto Serif Hebrew', he: 'נוטו סריף עברי — תחליף להדסה/שופר/כתר (Noto Serif Hebrew)', file: 'NotoSerifHebrew.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/notoserifhebrew/NotoSerifHebrew%5Bwdth%2Cwght%5D.ttf', matchIds: ['Hadassah Friedlaender', 'Shofar', 'Keter YG', 'Narkisim', 'Noto Serif Hebrew'] },
    { key: 'David Libre', he: 'דוד ליברה (David Libre)', file: 'DavidLibre-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/davidlibre/DavidLibre-Regular.ttf', matchIds: ['David', 'David Libre'] },
    { key: 'Noto Rashi Hebrew', he: 'כתב רש״י (Noto Rashi Hebrew)', file: 'NotoRashiHebrew.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/notorashihebrew/NotoRashiHebrew%5Bwght%5D.ttf', matchIds: ['Guttman Rashi', 'Noto Rashi Hebrew'] },
    { key: 'Cardo', he: 'קארדו — תורני מחקרי (Cardo)', file: 'Cardo-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/cardo/Cardo-Regular.ttf', matchIds: ['Cardo'] },
    { key: 'Suez One', he: 'סואץ — שערים וכותרות (Suez One)', file: 'SuezOne-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/suezone/SuezOne-Regular.ttf', matchIds: ['Suez One'] },
    { key: 'Bellefair', he: 'בלפייר — ליוורנו ספרדי (Bellefair)', file: 'Bellefair-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/bellefair/Bellefair-Regular.ttf', matchIds: ['Bellefair'] },
    { key: 'Karantina', he: 'קרנטינה — כותרות ושערים צרים (Karantina)', file: 'Karantina-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/karantina/Karantina-Regular.ttf', matchIds: ['Karantina'] },
    { key: 'Alef', he: 'אלף — הערות ומפתחות (Alef)', file: 'Alef-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/alef/Alef-Regular.ttf', matchIds: ['Alef', 'Miriam'] },
    { key: 'Bona Nova', he: 'בונה נובה — סריף קלאסי (Bona Nova)', file: 'BonaNova-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/bonanova/BonaNova-Regular.ttf', matchIds: ['Bona Nova'] },
    { key: 'Bona Nova SC', he: 'בונה נובה כותרות ושערים (Bona Nova SC)', file: 'BonaNovaSC-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/bonanovasc/BonaNovaSC-Regular.ttf', matchIds: ['Bona Nova SC'] },
    { key: 'Tinos', he: 'טינוס — ביאורים וחבורות (Tinos)', file: 'Tinos-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/tinos/Tinos-Regular.ttf', matchIds: ['Tinos'] },
    { key: 'Miriam Libre', he: 'מרים ליברה — הערות וכותרות (Miriam Libre)', file: 'MiriamLibre.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/miriamlibre/MiriamLibre%5Bwght%5D.ttf', matchIds: ['Miriam Libre', 'Miriam'] },
    { key: 'Secular One', he: 'סקולר — כותרות בולטות (Secular One)', file: 'SecularOne-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/secularone/SecularOne-Regular.ttf', matchIds: ['Secular One'] },
    { key: 'IBM Plex Sans Hebrew', he: 'IBM פלקס עברי — הלכה וטבלאות (IBM Plex Sans Hebrew)', file: 'IBMPlexSansHebrew-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/ibmplexsanshebrew/IBMPlexSansHebrew-Regular.ttf', matchIds: ['IBM Plex Sans Hebrew'] },
    { key: 'Noto Sans Hebrew', he: 'נוטו סנס עברי — תמיכת ניקוד (Noto Sans Hebrew)', file: 'NotoSansHebrew.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/notosanshebrew/NotoSansHebrew%5Bwdth%2Cwght%5D.ttf', matchIds: ['Noto Sans Hebrew'] },
    { key: 'Assistant', he: 'אסיסטנט — הערות ומראי מקומות (Assistant)', file: 'Assistant.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/assistant/Assistant%5Bwght%5D.ttf', matchIds: ['Assistant'] },
    { key: 'Heebo', he: 'היבו — כותרות רצות והערות (Heebo)', file: 'Heebo.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/heebo/Heebo%5Bwght%5D.ttf', matchIds: ['Heebo'] },
    { key: 'Rubik', he: 'רוביק — חוברות ומדריכים (Rubik)', file: 'Rubik.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/rubik/Rubik%5Bwght%5D.ttf', matchIds: ['Rubik'] },
    { key: 'Lunasima', he: 'לונסימה — ביאורים נקיים (Lunasima)', file: 'Lunasima-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/lunasima/Lunasima-Regular.ttf', matchIds: ['Lunasima'] },
    { key: 'Solitreo', he: 'סוליטריאו — חצי קולמוס ספרדי (Solitreo)', file: 'Solitreo-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/solitreo/Solitreo-Regular.ttf', matchIds: ['Solitreo'] },
    { key: 'Varela Round', he: 'וארלה עגול — עלונים ונוער (Varela Round)', file: 'VarelaRound-Regular.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/varelaround/VarelaRound-Regular.ttf', matchIds: ['Varela Round'] },
    { key: 'Arimo', he: 'ארימו — טבלאות ומפתחות (Arimo)', file: 'Arimo.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/arimo/Arimo%5Bwght%5D.ttf', matchIds: ['Arimo'] },
    { key: 'Open Sans', he: 'אופן סנס — הערות ומבואות (Open Sans)', file: 'OpenSans.ttf', url: 'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/opensans/OpenSans%5Bwdth%2Cwght%5D.ttf', matchIds: ['Open Sans'] }
  ];

  function isFontInstalledLocally(name) {
    try {
      const st = typeof fontStatus === 'function' ? fontStatus(name) : { kind: 'none' };
      return st.kind === 'local';
    } catch (e) {
      return false;
    }
  }

  function getMissingDownloadableFonts() {
    return V20_DL_FONTS.filter((f) => !isFontInstalledLocally(f.key));
  }

  function findDownloadEntryForCatalogItem(item) {
    if (!item) return null;
    const byDirect = V20_DL_FONTS.find((f) => f.key === item.id || (item.freeWeb && item.freeWeb.includes(f.key)));
    if (byDirect) return byDirect;
    return V20_DL_FONTS.find((f) => f.matchIds.includes(item.id)) || null;
  }

  const V20_COMMERCIAL_SHOPS = {
    'FrankRuehl': [
      { name: 'פונטביט', url: 'https://fontbit.co.il/', price: '~450 ₪ למשקל / חבילות מ-1,500 ₪ + מע״מ' },
      { name: 'פונטייפ (פלרון)', url: 'https://www.fontype.co.il/', price: '~190 ₪ למשקל / חבילה מ-950 ₪ + מע״מ' }
    ],
    'Hadassah Friedlaender': [
      { name: 'פונטביט', url: 'https://fontbit.co.il/', price: '~450 ₪ למשקל / חבילות מ-1,500 ₪ + מע״מ' },
      { name: 'הגילדה', url: 'https://hagilda.com/', price: 'תמחור משקלים/משפחה באתר' }
    ],
    'Narkisim': [
      { name: 'מאסטרפונט (MyFonts)', url: 'https://www.myfonts.com/collections/masterfont-foundry', price: '~$35–$60 למשקל' },
      { name: 'פונטביט', url: 'https://fontbit.co.il/', price: '~450 ₪ למשקל' }
    ],
    'Livorno': [
      { name: 'פונטביט', url: 'https://fontbit.co.il/', price: '~450 ₪ למשקל / חבילות מ-1,500 ₪ + מע״מ' },
      { name: 'פונטייפ', url: 'https://www.fontype.co.il/', price: '~190 ₪ למשקל / חבילה מ-950 ₪ + מע״מ' }
    ],
    'Shofar': [
      { name: 'קולמוס (חינם)', url: 'https://culmus.sourceforge.io/?page=download.html', price: '0 ₪ — חינמי' }
    ],
    'Keter YG': [
      { name: 'קולמוס (חינם)', url: 'https://culmus.sourceforge.io/?page=download.html', price: '0 ₪ — חינמי' }
    ],
    'Guttman Vilna': [
      { name: 'פונטייפ (פלרון וילנא)', url: 'https://www.fontype.co.il/', price: '~190 ₪ למשקל / חבילה מ-950 ₪ + מע״מ' },
      { name: 'בית אלף', url: 'https://beitalef.com/', price: 'לפי משקל/חבילה באתר (גוטמן כלול ב-Office)' }
    ],
    'Guttman Mantova': [
      { name: 'פונטייפ', url: 'https://www.fontype.co.il/', price: '~190 ₪ למשקל (גוטמן כלול ב-Office)' },
      { name: 'בית אלף', url: 'https://beitalef.com/', price: 'אותיות שער ותורני באתר' }
    ],
    'Guttman Rashi': [
      { name: 'פונטייפ (רש״י תורני)', url: 'https://www.fontype.co.il/', price: '~190 ₪ למשקל (גוטמן כלול ב-Office)' }
    ],
    'David': [
      { name: 'פונטביט', url: 'https://fontbit.co.il/', price: '~450 ₪ למשקל (דוד בסיסי כלול ב-Windows)' },
      { name: 'פונטייפ', url: 'https://www.fontype.co.il/', price: '~190 ₪ למשקל' }
    ],
    'Miriam': [
      { name: 'פונטביט', url: 'https://fontbit.co.il/', price: '~450 ₪ למשקל (מרים בסיסי כלול ב-Windows)' }
    ]
  };

  window._v20FontCardDlBtn = function (item) {
    let out = '';
    const entry = findDownloadEntryForCatalogItem(item);
    if (entry) {
      const installedLocal = isFontInstalledLocally(entry.key) ||
        (item.commercial && item.commercial.some((n) => isFontInstalledLocally(n))) ||
        (item.freeLocal && item.freeLocal.some((n) => isFontInstalledLocally(n)));
      if (!installedLocal) {
        out += '<button type="button" class="btn v20-font-dl-btn" data-v20-dlfont="' + esc(entry.key) + '" title="הורדה ישירה של קובץ הגופן החינמי למחשב להתקנה ב-Windows / Word">⬇ הורד חינמי (.ttf)</button>';
      }
    }
    const shops = item && V20_COMMERCIAL_SHOPS[item.id];
    if (shops && shops.length) {
      out += shops.map((sh) =>
        '<a class="btn v20-font-buy-btn" href="' + esc(sh.url) + '" target="_blank" rel="noopener noreferrer" title="' + esc(sh.name + ' — ' + sh.price) + '">🛒 ' + esc(sh.name) + ' (' + esc(sh.price) + ') ↗</a>'
      ).join('');
    }
    return out;
  };

  window._v20FontDownloadBarHtml = function () {
    const missing = getMissingDownloadableFonts();
    const total = V20_DL_FONTS.length;
    const label = missing.length
      ? '📦 הורד את כל הגופנים החסרים בקובץ ZIP אחד (' + missing.length + ' גופנים)'
      : '📦 הורד את כל חבילת הגופנים התורניים בקובץ ZIP אחד (' + total + ' גופנים)';
    return '<div class="v20-font-dl-bar">' +
      '<div class="v20-fdl-info">' +
      '<b>הורדה ישירה למחשב של גופנים תורניים מומלצים:</b><br>' +
      (missing.length
        ? 'זוהו <b>' + missing.length + '</b> גופנים תורניים מומלצים שאינם מותקנים מקומית במחשב זה. ניתן להוריד כל גופן בנפרד בכפתור «⬇ הורד למחשב» או להוריד את כולם יחד בקובץ ZIP אחד (לפתיחה והתקנה ב-Windows כדי שיופיעו גם ב-Word ובמצב אופליין).'
        : 'כל הגופנים התורניים המומלצים כבר זוהו במחשב! אפשר בכל זאת להוריד את החבילה המלאה לגיבוי או למחשב אחר.') +
      '<div id="v20FontDlProg" style="margin-top:4px;font-size:.82rem;color:#15438a;font-weight:600"></div>' +
      '</div>' +
      '<button type="button" class="btn pri" id="v20DlAllFontsZip">' + esc(label) + '</button>' +
      '</div>';
  };

  async function downloadSingleFont(fontKey, triggerBtn) {
    const entry = V20_DL_FONTS.find((f) => f.key === fontKey);
    if (!entry) return;
    const inOz = !!((typeof OZ !== 'undefined' && OZ) || window.Otzaria);
    if (inOz && typeof window.showOtzariaBlockPopup === 'function') {
      window.showOtzariaBlockPopup({
        mode: 'link',
        url: entry.url,
        title: 'קישור להורדת הגופן: ' + entry.he
      });
      return;
    }
    const origTxt = triggerBtn ? triggerBtn.textContent : '';
    if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = 'מוריד…'; }
    try {
      const resp = await fetch(entry.url);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const bytes = new Uint8Array(await resp.arrayBuffer());
      await saveOut(entry.file, 'font/ttf', bytes);
      say('הגופן «' + entry.key + '» ירד למחשב (' + entry.file + '). לחצו לחיצה כפולה על הקובץ ← «התקן» (Install).');
    } catch (e) {
      say('הורדת הגופן נכשלה (נדרש חיבור לאינטרנט): ' + (e && e.message || e));
    } finally {
      if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = origTxt; }
    }
  }

  async function downloadAllMissingFontsZip(triggerBtn) {
    const inOz = !!((typeof OZ !== 'undefined' && OZ) || window.Otzaria);
    if (inOz && typeof window.showOtzariaBlockPopup === 'function') {
      window.showOtzariaBlockPopup({
        mode: 'link',
        url: 'https://fonts.google.com/?subset=hebrew',
        title: 'הורדת גופנים עבריים בדפדפן'
      });
      return;
    }
    const missing = getMissingDownloadableFonts();
    const list = missing.length ? missing : V20_DL_FONTS;
    const prog = $('v20FontDlProg');
    const setP = (m) => { if (prog) prog.textContent = m; };
    const origTxt = triggerBtn ? triggerBtn.textContent : '';
    if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = 'מכין קובץ ZIP…'; }
    try {
      const files = [];
      let okCount = 0;
      const failed = [];
      for (let i = 0; i < list.length; i++) {
        const f = list[i];
        setP('מוריד גופן ' + (i + 1) + ' מתוך ' + list.length + ': ' + f.key + '…');
        try {
          const resp = await fetch(f.url);
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          const bytes = new Uint8Array(await resp.arrayBuffer());
          files.push([f.file, bytes]);
          okCount++;
        } catch (err) {
          failed.push(f.key);
        }
      }
      if (!okCount) {
        throw new Error('לא הצלחנו להוריד את הגופנים מהרשת. ודאו שיש חיבור אינטרנט פעיל.');
      }
      const readme =
        'הוראות התקנת הגופנים התורניים במחשב (Windows / Mac):\n' +
        '===================================================\n' +
        '1. חלצו את כל קבצי ה-.ttf מתיקיית ה-ZIP הזו.\n' +
        '2. סמנו את כל קבצי הגופנים (.ttf), לחצו עליהם קליק ימני ובחרו «התקן» (Install) או «התקן עבור כל המשתמשים».\n' +
        '3. לאחר ההתקנה, חזרו לעורך ולחצו בלשונית «גופנים» על «🔄 רענן בדיקת קריאות וטען גופנים מהמחשב».\n' +
        '4. הגופנים יעבדו מעכשיו גם ללא אינטרנט וגם בקבצי Word (.docx)!\n\n' +
        'גופנים הכלולים בחבילה זו (' + okCount + '):\n' +
        files.map(([fn]) => '- ' + fn).join('\n') + '\n';
      files.push(['הוראות_התקנת_גופנים.txt', readme]);
      setP('אורז ' + okCount + ' גופנים לקובץ ZIP אחד…');
      const rawZip = zipStore(files);
      const zipBlob = new Blob([rawZip], { type: 'application/zip' });
      const zipName = missing.length ? 'גופנים-תורניים-חסרים.zip' : 'חבילת-גופנים-תורניים.zip';
      await saveOut(zipName, 'application/zip', zipBlob);
      setP('✓ הושלם! נשמר הקובץ ' + zipName + ' (' + okCount + ' גופנים' + (failed.length ? ', ' + failed.length + ' נכשלו' : '') + ').');
      say('ירד קובץ ZIP מאוחד עם ' + okCount + ' גופנים תורניים (' + zipName + ').');
    } catch (e) {
      setP('שגיאה: ' + (e && e.message || e));
      say('שגיאה ביצירת חבילת הגופנים: ' + (e && e.message || e));
    } finally {
      if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = origTxt; }
    }
  }

  // Global delegated click handlers for font downloads & dedication templates
  document.addEventListener('click', (e) => {
    const dlOne = e.target && e.target.closest && e.target.closest('[data-v20-dlfont]');
    if (dlOne) {
      downloadSingleFont(dlOne.dataset.v20Dlfont, dlOne);
      return;
    }
    const dlZip = e.target && e.target.closest && e.target.closest('#v20DlAllFontsZip');
    if (dlZip) {
      downloadAllMissingFontsZip(dlZip);
      return;
    }
    const dedTpl = e.target && e.target.closest && e.target.closest('[data-ded-tpl]');
    if (dedTpl) {
      const kind = dedTpl.dataset.dedTpl;
      commit();
      S.dd = true;
      S.ddn = Math.max(1, typeof ddCount === 'function' ? ddCount() : 1);
      if (kind === 'memorial') {
        S.dds = 'lamp';
        S.dt = 'לעילוי נשמת';
        S.cz = 'לעילוי נשמת\n*השם המלא בן/בת ...\nנלב״ע ביום ...\nת.נ.צ.ב.ה.';
      } else if (kind === 'blessing') {
        S.dds = 'fil';
        S.dt = 'הקדשה';
        S.cz = 'מוקדש להצלחת, לבריאות ולרפואת\n*השם המלא\nוכל בני משפחתו שיחיו\nיזכו לרוב נחת, ברכה ושמחה';
      } else if (kind === 'dual') {
        S.dds = 'boxes';
        S.dt = 'לעילוי נשמת';
        S.cz = 'לעילוי נשמת\n*שם הנפטר הראשון\nת.נ.צ.ב.ה.\n\nלעילוי נשמת\n*שם הנפטר השני\nת.נ.צ.ב.ה.';
      }
      if ($('ddn')) $('ddn').value = String(S.ddn);
      try { if (typeof ddUI === 'function') ddUI(); } catch (err) {}
      setUI();
      render();
      sched();
      commit();
      try { if (window.galSel) window.galSel(); } catch (err) {}
      say('תבנית ההקדשה הוחלה! אפשר ללחוץ ישירות על הטקסט בעמוד ההקדשה ולערוך.');
      return;
    }
  });

  // ========================================================================
  // 9. WIRE UI CONTROLS:
  //    - Footnote System A & B, 1-4 columns, balanced cols, custom rule image, renumber
  //    - Custom Running Header image importer
  //    - Offline Developer Report modal ("דווח למפתח")
  //    - One-shot 5-minute subtle pulse on "איך לפרסם את הספר"
  //    - Factory Reset ("אפס הכול")
  // ========================================================================
  function injectV20UI() {
    ensureV20Defaults();

    // A. Fix Footnote Title Alignment + Custom Rule Image + Separate Titles + Independent Type/Style + Col Balance + Renumber
    const fnltEl = $('fnlt');
    if (fnltEl && !$('fnal')) {
      const wrap = document.createElement('div');
      wrap.innerHTML =
        '<label class="f" style="margin-top:6px">יישור כותרת ההערות' +
        '<select id="fnal">' +
        '<option value="right">לימין</option>' +
        '<option value="center">למרכז</option>' +
        '<option value="left">לשמאל</option>' +
        '</select></label>';
      fnltEl.closest('label.f').after(wrap.firstChild);
      $('fnal').onchange = () => {
        S.fnal = $('fnal').value;
        applyV9();
        sched();
      };
    }

    // Custom Footnote Rule Image importer right inside the footnote rule group
    if (fnltEl && !$('v20FnRuleImgBtn')) {
      const fnGrp = fnltEl.closest('.grp');
      if (fnGrp) {
        const imgBox = document.createElement('div');
        imgBox.className = 'v2-card';
        imgBox.style.marginTop = '8px';
        imgBox.innerHTML =
          '<h4>ייבוא פס / עיטור מעל הערות השוליים מהמחשב</h4>' +
          '<div class="frow" style="gap:6px;flex-wrap:wrap">' +
          '  <button type="button" class="btn pri" id="v20FnRuleImgBtn">🖼 ייבא תמונת קו הערות מהמחשב</button>' +
          '  <button type="button" class="btn" id="v20FnRuleImgClear">הסר תמונה</button>' +
          '</div>' +
          '<div class="grid2" style="margin-top:6px">' +
          '  <label class="f">גובה התמונה (נקודות)<input id="v20FnRuleH" type="number" min="6" max="80" step="1" value="18"></label>' +
          '  <label class="f">רוחב התמונה (%)<input id="v20FnRuleW" type="number" min="15" max="100" step="5" value="100"></label>' +
          '</div>' +
          '<div id="v20FnRuleImgPrev" class="hint" style="margin-top:4px"></div>';
        fnGrp.appendChild(imgBox);
        $('v20FnRuleImgBtn').onclick = async () => {
          try {
            const url = await pickImageDataUrl(1200);
            if (!url) return;
            commit();
            S.fnRuleImg = url;
            syncV20UI();
            if (typeof window.__v27SyncDualFnUi === 'function') window.__v27SyncDualFnUi();
            render();
            sched();
            commit();
            say('תמונת הפס מעל הערות השוליים יובאה בהצלחה.');
          } catch (err) {
            say('שגיאה בייבוא התמונה: ' + (err && err.message || err));
          }
        };
        $('v20FnRuleImgClear').onclick = () => {
          if (!S.fnRuleImg) return;
          commit();
          S.fnRuleImg = '';
          syncV20UI();
          if (typeof window.__v27SyncDualFnUi === 'function') window.__v27SyncDualFnUi();
          render();
          sched();
          commit();
          say('תמונת הפס מעל הערות השוליים הוסרה.');
        };
        $('v20FnRuleH').oninput = () => {
          S.fnRuleH = Math.max(6, Math.min(80, parseFloat($('v20FnRuleH').value) || 18));
          if (typeof window.__v27SyncDualFnUi === 'function') window.__v27SyncDualFnUi();
          render();
          sched();
        };
        $('v20FnRuleW').oninput = () => {
          S.fnRuleW = Math.max(15, Math.min(100, parseFloat($('v20FnRuleW').value) || 100));
          if (typeof window.__v27SyncDualFnUi === 'function') window.__v27SyncDualFnUi();
          render();
          sched();
        };
      }
    }

    // Add independent settings for System A & System B + column balancing + renumbering inside #gfa
    const gfa = $('gfa');
    if (gfa && !$('fnam')) {
      const box = document.createElement('div');
      box.className = 'v2-card';
      box.style.marginTop = '8px';
      box.innerHTML =
        '<h4>שתי מערכות הערות, אות ציון ויישור טורים</h4>' +
        '<label class="chk" style="margin:0 0 8px"><input type="checkbox" id="fnColBal"> יישור ואיזון טורים בהערות שוליים (מיישר שורות וטורים למראה אחיד)</label>' +
        '<div class="grid2">' +
        '  <label class="f">מערכת א׳ — סוג אות ציון' +
        '    <select id="fnam"><option value="num">מספרים (1, 2, 3)</option><option value="heb">אותיות (א, ב, ג)</option></select>' +
        '  </label>' +
        '  <label class="f">מערכת א׳ — עיצוב אות הציון' +
        '    <select id="fnas"><option value="plain">רגיל (1 / א)</option><option value="paren">סוגריים עגולים (1) / (א)</option><option value="rparen">חצי סוגר 1) / א)</option><option value="bracket">סוגריים מרובעים [1] / [א]</option><option value="dot">נקודה 1. / א.</option><option value="star">כוכבית 1* / א*</option><option value="stars">כוכביות (*, **, ***)</option></select>' +
        '  </label>' +
        '</div>' +
        '<label class="f" style="margin-top:6px">כותרת נפרדת למערכת הערות א׳ (אופציונלי)<input id="fnat" dir="rtl" placeholder="לדוגמה: ביאורים / הערות"></label>' +
        '<hr style="border:0;border-top:1px solid var(--bd);margin:8px 0">' +
        '<div class="grid2">' +
        '  <label class="f">מערכת ב׳ — סוג אות ציון' +
        '    <select id="fnbm2"><option value="heb">אותיות (א, ב, ג)</option><option value="num">מספרים (1, 2, 3)</option></select>' +
        '  </label>' +
        '  <label class="f">מערכת ב׳ — עיצוב אות הציון' +
        '    <select id="fnbs"><option value="paren">סוגריים עגולים (א) / (1)</option><option value="rparen">חצי סוגר א) / 1)</option><option value="bracket">סוגריים מרובעים [א] / [1]</option><option value="plain">רגיל א / 1</option><option value="dot">נקודה א. / 1.</option><option value="star">כוכבית א* / 1*</option><option value="stars">כוכביות (*, **, ***)</option></select>' +
        '  </label>' +
        '</div>' +
        '<label class="f" style="margin-top:6px">כותרת נפרדת למערכת הערות ב׳ (אופציונלי)<input id="fnbt" dir="rtl" placeholder="לדוגמה: שינויי נוסחאות / מקורות"></label>' +
        '<div class="frow" style="margin-top:8px"><button type="button" class="btn" id="v20FnRenumber">🔢 מספר מחדש את כל ההערות לפי הסדר בספר</button></div>';
      gfa.appendChild(box);

      // Hide legacy duplicate #fnbm label so UI stays super clean
      const oldFnbm = $('fnbm') && $('fnbm').closest('label.f');
      if (oldFnbm) oldFnbm.style.display = 'none';

      $('fnColBal').onchange = () => {
        S.fnColBal = $('fnColBal').checked;
        render();
        sched();
      };
      $('fnam').onchange = () => {
        S.fnam = $('fnam').value;
        syncAllFnSupMarkers(ed);
        refreshFnList();
        render();
        sched();
      };
      $('fnas').onchange = () => {
        S.fnas = $('fnas').value;
        syncAllFnSupMarkers(ed);
        refreshFnList();
        render();
        sched();
      };
      $('fnat').oninput = () => {
        S.fnat = $('fnat').value;
        refreshFnListA();
        sched();
      };
      $('fnbm2').onchange = () => {
        S.fnbm = $('fnbm2').value;
        if ($('fnbm')) $('fnbm').value = S.fnbm === 'num' ? 'num' : '';
        syncAllFnSupMarkers(ed);
        refreshFnListB();
        render();
        sched();
      };
      $('fnbs').onchange = () => {
        S.fnbs = $('fnbs').value;
        S._fnbsExplicit = true;
        syncAllFnSupMarkers(ed);
        refreshFnListB();
        render();
        sched();
      };
      $('fnbt').oninput = () => {
        S.fnbt = $('fnbt').value;
        refreshFnListB();
        sched();
      };
      $('v20FnRenumber').onclick = () => {
        if (window._flushLiveEdit) window._flushLiveEdit();
        commit();
        const newA = {}, newB = {};
        let ca = 0, cb = 0;
        ed.querySelectorAll('sup.fnref[data-fn]').forEach((sp) => {
          const oldId = sp.getAttribute('data-fn');
          if (S.fns && S.fns[oldId] != null) {
            ca++;
            const nid = String(ca);
            newA[nid] = S.fns[oldId];
            sp.setAttribute('data-fn', nid);
            sp.textContent = window.fal(nid);
          }
        });
        ed.querySelectorAll('sup.fnref[data-fb]').forEach((sp) => {
          const oldId = sp.getAttribute('data-fb');
          if (S.fnb && S.fnb[oldId] != null) {
            cb++;
            const nid = String(cb);
            newB[nid] = S.fnb[oldId];
            sp.setAttribute('data-fb', nid);
            sp.textContent = window.fbl(nid);
          }
        });
        S.fns = newA;
        S.fnb = newB;
        refreshFnList();
        refreshFnListB();
        render();
        sched();
        commit();
        say('ההערות מוספרו מחדש לפי הסדר בספר (' + ca + ' במערכת א׳' + (cb ? ', ' + cb + ' במערכת ב׳' : '') + ').');
      };
    }

    // A2. Custom Running Header Image importer inside Gallery -> כותרת עליונה
    const hdrCtl = ($('hbar') && $('hbar').closest('.gctl')) ||
      document.querySelector('#galpanes .gpane[data-id="hdr"] .gctl') ||
      document.querySelector('#rp-hdr .gctl');
    if (hdrCtl && !$('v20RhImgBtn')) {
      const rhCard = document.createElement('div');
      rhCard.className = 'grp';
      rhCard.innerHTML =
        '<h3>ייבוא כותרת עליונה (תמונה / עיטור) מהמחשב</h3>' +
        '<div class="frow" style="gap:6px;flex-wrap:wrap">' +
        '  <button type="button" class="btn pri" id="v20RhImgBtn">🖼 ייבא תמונת כותרת עליונה מהמחשב</button>' +
        '  <button type="button" class="btn" id="v20RhImgClear">הסר תמונה</button>' +
        '</div>' +
        '<div class="grid2" style="margin-top:6px">' +
        '  <label class="f">מיקום התמונה בכותרת העליונה' +
        '    <select id="v20RhImgMode">' +
        '      <option value="below">קו / עיטור מתחת לכותרת העליונה</option>' +
        '      <option value="above">עיטור מעל הכותרת העליונה</option>' +
        '      <option value="bg">רקע מאחורי טקסט הכותרת העליונה</option>' +
        '      <option value="replace">התמונה במקום טקסט הכותרת העליונה</option>' +
        '    </select>' +
        '  </label>' +
        '  <label class="f">גובה התמונה (נקודות)<input id="v20RhImgH" type="number" min="8" max="80" step="1" value="22"></label>' +
        '</div>' +
        '<div id="v20RhImgPrev" class="hint" style="margin-top:4px"></div>';
      rhCard.querySelector('h3').onclick = () => rhCard.classList.toggle('fold');
      hdrCtl.appendChild(rhCard);

      $('v20RhImgBtn').onclick = async () => {
        try {
          const url = await pickImageDataUrl(1400);
          if (!url) return;
          commit();
          S.rhImg = url;
          if (S.hs === 'no') S.hs = 'rh';
          syncV20UI();
          applyLook();
          render();
          sched();
          commit();
          say('תמונת הכותרת העליונה יובאה בהצלחה.');
        } catch (err) {
          say('שגיאה בייבוא תמונת הכותרת: ' + (err && err.message || err));
        }
      };
      $('v20RhImgClear').onclick = () => {
        if (!S.rhImg) return;
        commit();
        S.rhImg = '';
        syncV20UI();
        applyLook();
        render();
        sched();
        commit();
        say('תמונת הכותרת העליונה הוסרה.');
      };
      $('v20RhImgMode').onchange = () => {
        S.rhImgMode = $('v20RhImgMode').value;
        applyLook();
        render();
        sched();
      };
      $('v20RhImgH').oninput = () => {
        S.rhImgH = Math.max(8, Math.min(80, parseFloat($('v20RhImgH').value) || 22));
        applyLook();
        render();
        sched();
      };
    }

    // B. Fix Gallery "קו הערות מעוטר" card so clicking it actually centers the title!
    document.addEventListener('click', (e) => {
      const card = e.target && e.target.closest && e.target.closest('.gc[data-k="sample:footnotes"]');
      if (!card) return;
      S.fnl = 'orn';
      S.fnlp = 'above';
      S.fnal = 'center';
      if (!S.fnlt) S.fnlt = 'הערות והוספות';
      syncV20UI();
      applyV9();
      sched();
    }, false);

    // C. Automatic Column Alignment & Forced Column Flush Alignment toggles in Page Layout (#gps)
    const v2colsEl = $('v2cols');
    if (v2colsEl && !$('colBal')) {
      const lbl = document.createElement('label');
      lbl.className = 'chk';
      lbl.innerHTML = '<input type="checkbox" id="colBal"> יישור ואיזון טורים אוטומטי (תחתית שני הטורים מתיישרת)';
      v2colsEl.closest('label.f').after(lbl);
      $('colBal').onchange = () => {
        S.colBal = $('colBal').checked;
        sched();
      };
      const lblF = document.createElement('label');
      lblF.className = 'chk';
      lblF.innerHTML = '<input type="checkbox" id="colForce"> יישור כפוי של טורים (ריווח, widows:1, מתיחה עדינה, הגדלה עד 2% ועיטור בסוף טור קצר)';
      lbl.after(lblF);
      $('colForce').onchange = () => {
        S.colForce = $('colForce').checked;
        const btn = $('v26ColForceBtn');
        if (btn) btn.classList.toggle('on', !!S.colForce);
        render();
        sched();
      };
    }

    // D. Subject Index (מפתח עניינים) Panel inside TOC panel (#gtoc)
    const gtoc = $('gtoc');
    if (gtoc && !$('gidx')) {
      const gidx = document.createElement('div');
      gidx.className = 'grp';
      gidx.id = 'gidx';
      gidx.innerHTML =
        '<h3>מפתח עניינים</h3>' +
        '<label class="chk" style="margin-top:0"><input type="checkbox" id="idxOn"> הוסף מפתח עניינים אוטומטי בסוף הספר</label>' +
        '<div class="grid2" style="margin-top:6px">' +
        '  <label class="f">כותרת המפתח<input id="idxTitle" dir="rtl" placeholder="מפתח עניינים"></label>' +
        '  <label class="f">טורים במפתח<select id="idxCols"><option value="2">2 טורים</option><option value="1">טור אחד</option></select></label>' +
        '</div>' +
        '<div class="v2-card">' +
        '  <h4>הוספת ערכים למפתח</h4>' +
        '  <div class="grid2">' +
        '    <label class="f">ערך ראשי<input id="idxTermIn" dir="rtl" placeholder="לדוגמה: קניין כסף"></label>' +
        '    <label class="f">תת-ערך (אופציונלי)<input id="idxSubIn" dir="rtl" placeholder="לדוגמה: בקרקעות"></label>' +
        '  </div>' +
        '  <div class="v2-tools">' +
        '    <button type="button" class="btn pri" id="idxAddTerm">הוסף ערך (סריקה בכל הספר)</button>' +
        '    <button type="button" class="btn" id="idxMarkSel">סמן טקסט נבחר למפתח</button>' +
        '  </div>' +
        '  <div id="idxList" class="v20-idx-list"></div>' +
        '</div>' +
        '<p class="hint">ערכים שנוספים נסרקים אוטומטית בכל עמודי הספר ומקבלים מספרי עמודים מעודכנים לפי א״ב. אפשר גם לסמן מילה בטקסט ולהוסיפה למפתח.</p>';
      gtoc.after(gidx);

      $('idxOn').onchange = () => { S.idxOn = $('idxOn').checked; sched(); };
      $('idxTitle').oninput = () => { S.idxTitle = $('idxTitle').value; sched(); };
      $('idxCols').onchange = () => { S.idxCols = +$('idxCols').value || 2; sched(); };
      $('idxAddTerm').onclick = () => {
        const term = ($('idxTermIn').value || '').trim();
        const sub = ($('idxSubIn').value || '').trim();
        if (!term) return say('הקלידו ערך ראשי למפתח');
        S.idxTerms = S.idxTerms || [];
        if (!S.idxTerms.some((x) => x.term === term && (x.sub || '') === sub)) {
          S.idxTerms.push({ term, sub, auto: true });
        }
        S.idxOn = true;
        $('idxOn').checked = true;
        $('idxTermIn').value = '';
        $('idxSubIn').value = '';
        refreshIdxList();
        v2Commit();
        say('הערך «' + term + '» נוסף למפתח העניינים');
      };
      $('idxMarkSel').onclick = markSelectionForIndex;
    }

    // D2. Factory Reset ("אפס הכול — כמו הפעלה ראשונה") in #pgio
    const resetAllBtn = $('btnResetAll');
    if (resetAllBtn && !resetAllBtn.dataset.v20Wired) {
      resetAllBtn.dataset.v20Wired = '1';
      resetAllBtn.onclick = async () => {
        const ok = await uiConfirm('לאפס הכול לגמרי כמו בהפעלה הראשונה?\n\nפעולה זו תמחק את כל היסטוריית השמירה במחשב, ההגדרות, טיוטות הדיווחים ואחסון התוסף, ותטען את העורך מחדש כפעם ראשונה.');
        if (!ok) return;
        try { localStorage.clear(); } catch (e) {}
        try { sessionStorage.clear(); } catch (e) {}
        try {
          if (window.indexedDB && typeof indexedDB.databases === 'function') {
            const dbs = await indexedDB.databases();
            await Promise.all((dbs || []).map((d) => new Promise((res) => {
              if (!d || !d.name) return res();
              const req = indexedDB.deleteDatabase(d.name);
              req.onsuccess = req.onerror = req.onblocked = () => res();
            })));
          }
        } catch (e) {}
        if (typeof OZ !== 'undefined' && OZ && typeof ozCall === 'function') {
          const ozKeys = ['project', 'bk3', 'settings', 'state', 'history', 'v20_report_draft', 'v20_report_list', 'v20_tip_seen'];
          for (const k of ozKeys) {
            try {
              const r = await ozCall('storage.remove', { key: k });
              if (!r || !r.success) await ozCall('storage.set', { key: k, value: '' });
            } catch (e) {
              try { await ozCall('storage.set', { key: k, value: '' }); } catch (e2) {}
            }
          }
        }
        location.reload();
      };
    }

    // Add unobtrusive native "בטל שערים", "איך לפרסם את הספר" & "דווח למפתח" tabs inside #rtabs
    const rtabs = $('rtabs');
    if (rtabs && !$('v20NoFrontBtn')) {
      const nfb = document.createElement('button');
      nfb.type = 'button';
      nfb.className = 'rt';
      nfb.id = 'v20NoFrontBtn';
      nfb.title = 'ביטול כל השערים בלחיצה אחת (שער, זכויות, הקדשה, הסכמות, הקדמה ותוכן עניינים) כדי להתחיל ישר מהתוכן';
      nfb.textContent = 'בטל שערים';
      nfb.onclick = () => setNoFrontMatter(!S.noFront, false);
      const rsp = rtabs.querySelector('.rsp');
      if (rsp) rtabs.insertBefore(nfb, rsp);
      else rtabs.appendChild(nfb);
    }

    if (rtabs && !$('v20PubTabBtn')) {
      const pb = document.createElement('button');
      pb.type = 'button';
      pb.className = 'rt';
      pb.id = 'v20PubTabBtn';
      pb.title = 'מדריך אפשרויות לפרסום והפצת הספר התורני';
      pb.textContent = 'איך לפרסם את הספר';
      pb.onclick = () => openPublishPage(true);
      const rsp = rtabs.querySelector('.rsp');
      if (rsp) rtabs.insertBefore(pb, rsp);
      else rtabs.appendChild(pb);

      // Subtle ONE-TIME pulse after 5 minutes (slightly darker -> slightly lighter -> back to normal, NEVER repeats)
      if (!window.__v20PubPulseScheduled) {
        window.__v20PubPulseScheduled = true;
        setTimeout(() => {
          if (window.__v20PubPulseDone) return;
          window.__v20PubPulseDone = true;
          const btn = $('v20PubTabBtn');
          if (!btn) return;
          btn.classList.add('v20-pub-pulse');
          const cleanup = () => btn.classList.remove('v20-pub-pulse');
          btn.addEventListener('animationend', cleanup, { once: true });
          setTimeout(cleanup, 2700);
        }, 5 * 60 * 1000);
      }
    }

    if (rtabs && !$('btnReport')) {
      const rb = document.createElement('button');
      rb.type = 'button';
      rb.id = 'btnReport';
      rb.className = 'rt v20-report-blink';
      rb.title = 'כתיבת דיווח למפתח (עובד גם אופליין ללא אינטרנט, עם העתקה וקישור לעמוד התוסף באוצריא)';
      rb.textContent = 'דווח למפתח';
      rb.onclick = () => {
        rb.classList.remove('v20-report-blink');
        openReportModal();
      };
      const rsp = rtabs.querySelector('.rsp');
      if (rsp) rtabs.insertBefore(rb, rsp);
      else rtabs.appendChild(rb);
      // Blink gently during the first 2 minutes after launch, then stop
      if (!window.__v20ReportBlinkTimer) {
        window.__v20ReportBlinkTimer = setTimeout(() => {
          const btn = $('btnReport');
          if (btn) btn.classList.remove('v20-report-blink');
        }, 2 * 60 * 1000);
      }
    }

    // Build Offline Developer Report Modal (#v20ReportModal)
    function loadSavedReports() {
      try {
        const raw = localStorage.getItem('v20_report_list');
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    }
    function saveReportsList(list) {
      try { localStorage.setItem('v20_report_list', JSON.stringify(list)); } catch (e) {}
    }
    function loadDraftReport() {
      try {
        const raw = localStorage.getItem('v20_report_draft');
        return raw ? JSON.parse(raw) : { type: 'תקלה / באג', subject: '', body: '' };
      } catch (e) { return { type: 'תקלה / באג', subject: '', body: '' }; }
    }
    function saveDraftReport() {
      const d = {
        type: ($('v20RepType') && $('v20RepType').value) || 'תקלה / באג',
        subject: ($('v20RepSubj') && $('v20RepSubj').value) || '',
        body: ($('v20RepBody') && $('v20RepBody').value) || ''
      };
      try { localStorage.setItem('v20_report_draft', JSON.stringify(d)); } catch (e) {}
    }
    function formatReportText(item) {
      return '[' + (item.type || 'דיווח') + ']' +
        (item.subject ? ' ' + item.subject : '') +
        (item.date ? ' (' + item.date + ')' : '') +
        '\n' + (item.body || '').trim();
    }
    async function copyPlainText(txt) {
      if (!txt) return false;
      try {
        await navigator.clipboard.writeText(txt);
        return true;
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = txt;
        ta.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (e2) {}
        ta.remove();
        return ok;
      }
    }
    function renderSavedReportsList() {
      const host = $('v20RepSavedList');
      if (!host) return;
      const list = loadSavedReports();
      const copyAllBtn = $('v20RepCopyAll');
      if (copyAllBtn) copyAllBtn.hidden = list.length === 0;
      if (!list.length) {
        host.innerHTML = '<div style="color:#64748b;font-size:.82rem">אין עדיין דיווחים שמורים. ניתן לכתוב גם בלי חיבור אינטרנט, לשמור כאן ולהעתיק כשתתחברו.</div>';
        return;
      }
      host.innerHTML = list.map((it, idx) =>
        '<div class="rep-item">' +
        '  <div class="rep-item-meta"><span><b>' + esc(it.type || 'דיווח') + '</b>' + (it.subject ? ' — ' + esc(it.subject) : '') + ' · ' + esc(it.date || '') + '</span>' +
        '    <span style="display:flex;gap:5px"><button type="button" class="btn" data-rep-copy="' + idx + '" style="padding:2px 8px;font-size:.76rem">העתק</button><button type="button" class="btn" data-rep-del="' + idx + '" style="padding:2px 8px;font-size:.76rem">מחק</button></span>' +
        '  </div>' +
        '  <div style="white-space:pre-wrap;color:#1e293b">' + esc(it.body || '') + '</div>' +
        '</div>'
      ).join('');
      host.querySelectorAll('[data-rep-copy]').forEach((b) => {
        b.onclick = async () => {
          const arr = loadSavedReports();
          const it = arr[+b.dataset.repCopy];
          if (!it) return;
          await copyPlainText(formatReportText(it));
          say('הדיווח הועתק ללוח!');
        };
      });
      host.querySelectorAll('[data-rep-del]').forEach((b) => {
        b.onclick = () => {
          const arr = loadSavedReports();
          arr.splice(+b.dataset.repDel, 1);
          saveReportsList(arr);
          renderSavedReportsList();
        };
      });
    }
    function openReportModal() {
      let m = $('v20ReportModal');
      if (!m) {
        m = document.createElement('div');
        m.id = 'v20ReportModal';
        m.hidden = true;
        m.setAttribute('role', 'dialog');
        m.setAttribute('aria-modal', 'true');
        m.setAttribute('aria-label', 'דווח למפתח');
        m.innerHTML =
          '<div class="rep-box">' +
          '  <div class="rep-hd"><h3>דווח למפתח (עובד גם אופליין ללא אינטרנט)</h3><button type="button" class="btn" id="v20RepClose">✕ סגור</button></div>' +
          '  <p style="margin:0 0 10px;font-size:.86rem;color:#475569">אין חיבור לאינטרנט כרגע? כתבו כאן את הדיווח או ההצעה — הטיוטה נשמרת אוטומטית במחשב, ותוכלו להעתיק אותה בקליק ולהדביק בעמוד התוסף באוצריא כשתתחברו.</p>' +
          '  <div class="grid2" style="margin-bottom:8px">' +
          '    <label class="f">סוג הדיווח<select id="v20RepType"><option value="תקלה / באג">תקלה / באג</option><option value="הצעה לשיפור">הצעה לשיפור</option><option value="שאלה">שאלה</option></select></label>' +
          '    <label class="f">נושא קצר (אופציונלי)<input id="v20RepSubj" dir="rtl" placeholder="לדוגמה: הערות שוליים / ייצוא PDF"></label>' +
          '  </div>' +
          '  <label class="f">פירוט הדיווח<textarea id="v20RepBody" dir="rtl" placeholder="תארו מה קרה או מה תרצו לשפר… (נשמר אוטומטית במחשב גם במצב אופליין)"></textarea></label>' +
          '  <div class="frow" style="margin-top:10px;gap:8px;flex-wrap:wrap">' +
          '    <button type="button" class="btn pri" id="v20RepCopy">📋 העתק דיווח</button>' +
          '    <button type="button" class="btn" id="v20RepSave">💾 שמור לרשימה (אופליין)</button>' +
          '    <button type="button" class="btn" id="v20RepOpenPlugin">🌐 פתח עמוד התוסף באוצריא</button>' +
          '    <button type="button" class="btn" id="v20RepCopyLink">🔗 העתק קישור לעמוד באוצריא</button>' +
          '  </div>' +
          '  <div id="v20RepNotice" class="v20-rep-notice" hidden></div>' +
          '  <hr style="border:0;border-top:1px solid #e2e8f0;margin:14px 0 10px">' +
          '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">' +
          '    <b style="font-size:.9rem;color:#0f172a">דיווחים שמורים במחשב (אופליין)</b>' +
          '    <button type="button" class="btn" id="v20RepCopyAll" hidden>📋 העתק את כל הדיווחים</button>' +
          '  </div>' +
          '  <div id="v20RepSavedList" class="rep-list"></div>' +
          '</div>';
        document.body.appendChild(m);
        const repNotice = (msg, isErr) => {
          const n = $('v20RepNotice');
          if (!n) return;
          n.textContent = msg;
          n.classList.toggle('is-err', !!isErr);
          n.hidden = !msg;
        };
        m.addEventListener('click', (ev) => { if (ev.target === m) m.hidden = true; });
        $('v20RepClose').onclick = () => { m.hidden = true; };
        $('v20RepType').onchange = saveDraftReport;
        $('v20RepSubj').oninput = saveDraftReport;
        $('v20RepBody').oninput = saveDraftReport;
        $('v20RepOpenPlugin').onclick = async () => {
          const url = 'https://otzaria.org/plugins/6ae396c2cf10ac6e58b7b4b0';
          if (typeof window.openExternal === 'function') {
            await window.openExternal(url);
          } else {
            const a = document.createElement('a');
            a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
            document.body.appendChild(a); a.click(); a.remove();
          }
        };
        $('v20RepCopyLink').onclick = async () => {
          await copyPlainText('https://otzaria.org/plugins/6ae396c2cf10ac6e58b7b4b0');
          repNotice('הקישור לעמוד התוסף באוצריא הועתק ללוח!');
        };
        $('v20RepCopy').onclick = async () => {
          const body = ($('v20RepBody').value || '').trim();
          if (!body) return repNotice('כתבו קודם את תוכן הדיווח', true);
          const txt = formatReportText({ type: $('v20RepType').value, subject: $('v20RepSubj').value.trim(), body });
          await copyPlainText(txt);
          repNotice('הדיווח הועתק ללוח! אפשר להדביק אותו כעת בעמוד התוסף באוצריא.');
        };
        $('v20RepSave').onclick = () => {
          const body = ($('v20RepBody').value || '').trim();
          if (!body) return repNotice('כתבו קודם את תוכן הדיווח', true);
          const list = loadSavedReports();
          list.unshift({
            type: $('v20RepType').value,
            subject: ($('v20RepSubj').value || '').trim(),
            body,
            date: new Date().toLocaleString('he-IL')
          });
          saveReportsList(list);
          $('v20RepSubj').value = '';
          $('v20RepBody').value = '';
          saveDraftReport();
          renderSavedReportsList();
          repNotice('הדיווח נשמר במחשב (זמין גם במצב אופליין).');
        };
        $('v20RepCopyAll').onclick = async () => {
          const list = loadSavedReports();
          if (!list.length) return;
          const all = list.map((it, idx) => (idx + 1) + '. ' + formatReportText(it)).join('\n\n---\n\n');
          await copyPlainText(all);
          repNotice('כל ' + list.length + ' הדיווחים השמורים הועתקו ללוח!');
        };
      }
      const nEl = $('v20RepNotice');
      if (nEl) { nEl.hidden = true; nEl.textContent = ''; }
      const draft = loadDraftReport();
      $('v20RepType').value = draft.type || 'תקלה / באג';
      $('v20RepSubj').value = draft.subject || '';
      $('v20RepBody').value = draft.body || '';
      renderSavedReportsList();
      m.hidden = false;
      $('v20RepBody').focus();
    }

    // Build dedicated full-page "איך לפרסם את הספר" view
    if (!$('v20PubPage')) {
      const pub = document.createElement('div');
      pub.id = 'v20PubPage';
      pub.hidden = true;
      pub.innerHTML =
        '<div class="pub-hdr">' +
        '  <div>' +
        '    <h2>איך לפרסם את הספר</h2>' +
        '    <p>דרכים מרכזיות להפצה ופרסום של ספרים וקונטרסים תורניים לאחר העימוד</p>' +
        '  </div>' +
        '  <button type="button" class="btn pri" id="v20PubClose">← חזרה לעורך</button>' +
        '</div>' +
        '<div class="pub-body"><div class="pub-wrap">' +
        '  <div class="pub-intro">' +
        '    <b>לפני שמתחילים:</b> שמרו את הספר המוכן כקובץ <b>PDF</b> (באמצעות כפתור PDF למעלה) ובדקו את העמודים, הכותרות והערות השוליים. לאחר שיש בידכם קובץ PDF נקי ואיכותי, תוכלו להפיץ ולפרסם אותו בכל אחת מהפלטפורמות הבאות:' +
        '  </div>' +
        '  <div class="pub-list">' +
        '    <article class="pub-card">' +
        '      <div class="pub-card-top"><h3 class="pub-title"><span class="pub-num">1</span>אוצר החכמה</h3></div>' +
        '      <p class="pub-desc"><b>אוצר החכמה</b> הוא המאגר התורני הדיגיטלי הגדול בעולם, הנמצא בשימוש אלפי לומדים, ישיבות, כוללים וחוקרים בארץ ובעולם. מחברים ומוציאים לאור יכולים לפנות למערכת אוצר החכמה דרך האתר הרשמי (טופס «צור קשר» או כתובת המייל של המערכת) כדי להגיש קובץ PDF איכותי לבדיקת הכללתו בעדכונים הרשמיים של המאגר.</p>' +
        '      <p class="pub-tip">טיפ שימושי: למשתמשי התוכנה במחשב יש גם אפשרות לייבא קובץ PDF אישי ישירות למאגר הפרטי («יבוא קבצי PDF» תחת ספרי משתמש) כולל הפעלת חיפוש טקסטואלי.</p>' +
        '      <a class="pub-link" href="https://www.otzar.org" target="_blank" rel="noopener noreferrer">מעבר לאתר אוצר החכמה (otzar.org) ↗</a>' +
        '    </article>' +
        '    <article class="pub-card">' +
        '      <div class="pub-card-top"><h3 class="pub-title"><span class="pub-num">2</span>היברובוקס (HebrewBooks)</h3></div>' +
        '      <p class="pub-desc">ספרייה תורנית מקוונת וחינמית המאפשרת לכל לומד בעולם לצפות ולהוריד ספרי קודש וקונטרסים בקובץ PDF בחינם. ההגשה פשוטה ומהירה במיוחד — נכנסים לאתר, גוללים לתחתית העמוד ולוחצים על הכפתור <b>«שלח ספרים»</b> להעלאת קובץ הספר.</p>' +
        '      <p class="pub-tip">איפה מגישים? בתחתית העמוד באתר היברובוקס מופיע כפתור «שלח ספרים».</p>' +
        '      <a class="pub-link" href="https://beta.hebrewbooks.org/#gsc.tab=0" target="_blank" rel="noopener noreferrer">מעבר לאתר היברובוקס (למטה: שלח ספרים) ↗</a>' +
        '    </article>' +
        '    <article class="pub-card">' +
        '      <div class="pub-card-top"><h3 class="pub-title"><span class="pub-num">3</span>עיתון יתד נאמן — מדור «רשות הרבים»</h3></div>' +
        '      <p class="pub-desc">אפשר לפרסם הודעה על יציאת הספר או הקונטרס במדור <b>«רשות הרבים»</b> של עיתון יתד נאמן. פרסום במדור זה מגיע ישירות לקהל עצום של תלמידי חכמים ובני תורה — ומתאים במיוחד להפצת קונטרסים לזיכוי הרבים, לשליחת קובץ PDF במייל למבקשים, או להודעה על הוצאת הספר לאור.</p>' +
        '    </article>' +
        '    <article class="pub-card">' +
        '      <div class="pub-card-top"><h3 class="pub-title"><span class="pub-num">4</span>אוצריא (Otzaria) — הכנסת ספרי מחברי זמנינו לתוכנה</h3></div>' +
        '      <p class="pub-desc">ניתן להכניס ספרים וקונטרסים של מחברי זמנינו ישירות לתוך מאגר תוכנת <b>אוצריא</b> החינמית (הפועלת במחשב ובנייד עם חיפוש מהיר). בשרשור הרשמי בפורום אוצריא מפורט העדכון החדש וההנחיות להגשת ספרים להוספה לתוכנה.</p>' +
        '      <a class="pub-link" href="https://otzaria.org/forum/topic/3136/%D7%A2%D7%93%D7%9B%D7%95%D7%9F-%D7%97%D7%93%D7%A9-%D7%9C%D7%94%D7%9B%D7%A0%D7%A1%D7%94-%D7%A1%D7%A4%D7%A8%D7%99-%D7%9E%D7%97%D7%91%D7%A8%D7%99-%D7%96%D7%9E%D7%A0%D7%99%D7%A0%D7%95-%D7%9C%D7%AA%D7%95%D7%9B%D7%A0%D7%94/2" target="_blank" rel="noopener noreferrer">למדריך הכנסת ספרים לאוצריא (פורום אוצריא) ↗</a>' +
        '    </article>' +
        '    <article class="pub-card">' +
        '      <div class="pub-card-top"><h3 class="pub-title"><span class="pub-num">5</span>הספר התורני (hasefer.org.il)</h3></div>' +
        '      <p class="pub-desc">פלטפורמה ייעודית לפרסום, חשיפה והפצה של ספרים תורניים — עותקים דיגיטליים ומודפסים כאחד. נרשמים באתר כמחבר, נכנסים לאזור האישי ומעלים את הספר בצירוף פרטים ותקציר (באתר זמין גם מדריך למשתמש עם הדרכה מסודרת להעלאת ספרים).</p>' +
        '      <a class="pub-link" href="https://hasefer.org.il/" target="_blank" rel="noopener noreferrer">מעבר לאתר הספר התורני (hasefer.org.il) ↗</a>' +
        '    </article>' +
        '  </div>' +
        '</div></div>';
      document.body.appendChild(pub);
      $('v20PubClose').onclick = () => openPublishPage(false);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && $('v20PubPage') && !$('v20PubPage').hidden) {
          openPublishPage(false);
        }
      });
    }

    function openPublishPage(show) {
      const pub = $('v20PubPage');
      const btn = $('v20PubTabBtn');
      if (!pub) return;
      pub.hidden = !show;
      if (btn) btn.classList.toggle('on', !!show);
    }

    // Add Font Sort toggle ("★ תורני" vs "A–Z") right beside #cfont on main writing bar
    const cfontEl = $('cfont');
    if (cfontEl && !$('v20FontSortBtn')) {
      const fsb = document.createElement('button');
      fsb.type = 'button';
      fsb.className = 'btn';
      fsb.id = 'v20FontSortBtn';
      fsb.title = 'החלפת מיון רשימת הגופנים: לפי המלצה לעימוד תורני (כולל גופנים מסחריים) או לפי סדר א-ב (A–Z)';
      fsb.onclick = () => {
        S.fontSort = S.fontSort === 'az' ? 'torah' : 'az';
        buildFontsV22();
        syncV20UI();
        say(S.fontSort === 'torah'
          ? 'רשימת הגופנים מוינה לפי סדר מומלץ לעימוד תורני (מסחריים וחינמיים בראש)'
          : 'רשימת הגופנים מוינה לפי סדר אלפביתי (A–Z)');
      };
      cfontEl.insertAdjacentElement('afterend', fsb);
    }

    // Detailed Torah Typography Font Guide inside Gallery -> Fonts (#gal-fonts-wrap)
    function buildTorahFontGuideHtml() {
      return (
        '<div id="v20TorahFontGuide">' +
        '  <h4>מדריך מקיף: אילו גופנים מתאימים לעימוד תורני — גוף הטקסט, כותרות ושערים</h4>' +
        '  <p style="margin:0 0 8px;font-size:.86rem;color:var(--mut,#555)">בחירת הגופן קובעת את הקריאות, הכובד ההלכתי והיופי של הספר. להלן המלצות המעמדים התורניים — כולל גופנים מסחריים מובילים (פונטביט, מסטרפונט, פונטייפ, פלרון וגוטמן) לצד תחליפים חינמיים איכותיים עם קישורי הורדה ישירים.</p>' +
        '  <div class="tfg-sub">1. גופנים מומלצים לכתיבה רצה (גוף הספר)</div>' +
        '  <div class="tfg-grid">' +
        '    <div class="tfg-card"><b class="tfg-name">פרנקריהל (FrankRuehl / FbFrank / פלרון / מסטרפונט)</b>הגופן הקלאסי והנפוץ ביותר בעימוד תורני — מתאים להלכה, שו״ת, חבורות, קונטרסים ופירושים. קריא במיוחד לאורך מאות עמודים.<div class="tfg-alt">תחליף חינמי: <a href="https://culmus.sourceforge.io/?page=download.html" target="_blank" rel="noopener noreferrer">Frank Ruehl CLM (קולמוס)</a> · <a href="https://fonts.google.com/specimen/Frank+Ruhl+Libre" target="_blank" rel="noopener noreferrer">Frank Ruhl Libre (Google)</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">וילנא (Vilna / וילנא ישן / FbVilna / Guttman Vilna)</b>אות דפוס ראם המסורתית. הבחירה הקלאסית לספרי ש״ס, מדרשים, פירושי ראשונים וספרי קודש ישיבתיים.<div class="tfg-alt">תחליף חינמי: <a href="https://culmus.sourceforge.io/?page=download.html" target="_blank" rel="noopener noreferrer">Taamey Frank CLM / Keter YG (קולמוס)</a> · <a href="https://fonts.google.com/specimen/Frank+Ruhl+Libre" target="_blank" rel="noopener noreferrer">Frank Ruhl Libre</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">הדסה (Hadassah Friedlaender / הדסה החדשה — מסחרי)</b>אות אצילית, מיושבת ומכובדת במיוחד. מעולה לספרי מוסר, מחשבה, השקפה, אגדה ודרשות — בלי מראה כבד מדי.<div class="tfg-alt">תחליף חינמי: <a href="https://culmus.sourceforge.io/?page=download.html" target="_blank" rel="noopener noreferrer">Hadasim CLM (קולמוס)</a> · <a href="https://fonts.google.com/noto/specimen/Noto+Serif+Hebrew" target="_blank" rel="noopener noreferrer">Noto Serif Hebrew</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">ליוורנו (Livorno / FbLivorno / פונטייפ / פלרון)</b>אות ספרדית-איטלקית מפוארת ומסורתית. נפוצה בספרי הלכה ספרדיים, סידורים, פיוטים וספרי קבלה.<div class="tfg-alt">תחליף חינמי: <a href="https://fonts.google.com/specimen/Bellefair" target="_blank" rel="noopener noreferrer">Bellefair (Google)</a> · <a href="https://culmus.sourceforge.io/?page=download.html" target="_blank" rel="noopener noreferrer">Frank Ruehl CLM</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">נרקיסים / נרקיס תם (Narkisim / NarkisClassicMF)</b>אות רכה, בהירה וזורמת המתאימה לספרי מחשבה, חינוך, מוסר ומאמרים מודרניים.<div class="tfg-alt">תחליף חינמי: <a href="https://fonts.google.com/specimen/Tinos" target="_blank" rel="noopener noreferrer">Tinos (Google)</a> · <a href="https://fonts.google.com/noto/specimen/Noto+Serif+Hebrew" target="_blank" rel="noopener noreferrer">Noto Serif Hebrew</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">דוד וכתב רש״י (David / Guttman Rashi)</b>דוד מתאים לקונטרסים קצרים וציטוטים; כתב רש״י מצוין למראי מקומות בסוגריים, להערות שוליים משניות ולהבדלה בין פירושים.<div class="tfg-alt">תחליף חינמי: <a href="https://fonts.google.com/specimen/David+Libre" target="_blank" rel="noopener noreferrer">David Libre</a> · <a href="https://fonts.google.com/noto/specimen/Noto+Rashi+Hebrew" target="_blank" rel="noopener noreferrer">Noto Rashi Hebrew</a></div></div>' +
        '  </div>' +
        '  <div class="tfg-sub">2. גופנים מומלצים לכותרות, ראשי עמודים ושערי ספרים</div>' +
        '  <div class="tfg-grid">' +
        '    <div class="tfg-card"><b class="tfg-name">שערים וכותרות ראשיות (מסחריים)</b><b>הדסה (Hadassah)</b>, <b>ליוורנו (Livorno)</b>, <b>פנינה (Pnina)</b>, <b>קטיפה (Katifa)</b>, <b>מנטובה (Guttman Mantova)</b>, <b>סת״ם / אשכנזי (Guttman Stam)</b> ו<b>פרנקריהל כבד (Black/Bold)</b>.<div class="tfg-alt">תחליף חינמי: <a href="https://fonts.google.com/specimen/Suez+One" target="_blank" rel="noopener noreferrer">Suez One</a> · <a href="https://culmus.sourceforge.io/?page=download.html" target="_blank" rel="noopener noreferrer">Stam Ashkenaz CLM / Shofar CLM / Keter YG</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">כותרות סימן, פרק ומילות פתיחה</b>לספרי הלכה ועיון נהוג לשלב <b>פרנקריהל מודגש / 900</b> או <b>וילנא מודגש</b>; לחבורות ושיעורים מודרניים מתאים גם <b>מרים (Miriam / Miriam Libre)</b>.<div class="tfg-alt">תחליף חינמי: <a href="https://fonts.google.com/specimen/Frank+Ruhl+Libre" target="_blank" rel="noopener noreferrer">Frank Ruhl Libre 900</a> · <a href="https://fonts.google.com/specimen/Miriam+Libre" target="_blank" rel="noopener noreferrer">Miriam Libre</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">שילובים מנצחים (גוף + כותרות)</b>• <b>הלכה ושו״ת:</b> גוף פרנקריהל + כותרות פרנקריהל כבד / ליוורנו + סוגריים רש״י.<br>• <b>מוסר והגות:</b> גוף הדסה / נרקיסים + כותרות הדסה / Suez One.<br>• <b>חבורה וקונטרס:</b> גוף פרנקריהל / דוד + כותרות מרים / פרנקריהל 900.</div>' +
        '  </div>' +
        '  <div class="tfg-sub">3. קישורים ישירים להורדת תחליפים חינמיים</div>' +
        '  <div class="tfg-links">' +
        '    <a href="https://culmus.sourceforge.io/?page=download.html" target="_blank" rel="noopener noreferrer">פרויקט קולמוס CLM (Frank Ruehl, Hadasim, David, Shofar, Keter YG, Stam) ↗</a>' +
        '    <a href="https://fonts.google.com/specimen/Frank+Ruhl+Libre" target="_blank" rel="noopener noreferrer">Frank Ruhl Libre ↗</a>' +
        '    <a href="https://fonts.google.com/noto/specimen/Noto+Serif+Hebrew" target="_blank" rel="noopener noreferrer">Noto Serif Hebrew ↗</a>' +
        '    <a href="https://fonts.google.com/specimen/David+Libre" target="_blank" rel="noopener noreferrer">David Libre ↗</a>' +
        '    <a href="https://fonts.google.com/noto/specimen/Noto+Rashi+Hebrew" target="_blank" rel="noopener noreferrer">Noto Rashi Hebrew ↗</a>' +
        '    <a href="https://fonts.google.com/specimen/Suez+One" target="_blank" rel="noopener noreferrer">Suez One (כותרות) ↗</a>' +
        '    <a href="https://fonts.google.com/specimen/Miriam+Libre" target="_blank" rel="noopener noreferrer">Miriam Libre ↗</a>' +
        '    <a href="https://fonts.google.com/specimen/Tinos" target="_blank" rel="noopener noreferrer">Tinos ↗</a>' +
        '    <a href="https://fonts.google.com/specimen/Bellefair" target="_blank" rel="noopener noreferrer">Bellefair ↗</a>' +
        '    <a href="https://www.sbl-site.org/resources/fonts/" target="_blank" rel="noopener noreferrer">SBL Hebrew ↗</a>' +
        '    <a href="https://software.sil.org/ezra/" target="_blank" rel="noopener noreferrer">Ezra SIL ↗</a>' +
        '  </div>' +
        '  <div class="tfg-sub">4. איפה קונים גופנים מסחריים לעימוד תורני וכמה זה עולה? (מחירים משוערים לפני מע״מ)</div>' +
        '  <div class="tfg-grid">' +
        '    <div class="tfg-card"><b class="tfg-name">פונטביט (Fontbit)</b>פרנקריהל (FbFrank), הדסה, ליוורנו (FbLivorno), נרקיסים, וילנא, דוד ועוד.<div class="tfg-price">משקל בודד: ~450 ₪ · חבילות מעמדים (10–80 משקלים): ~1,500–2,500 ₪</div><div class="tfg-alt"><a href="https://fontbit.co.il/" target="_blank" rel="noopener noreferrer">🛒 מעבר לאתר פונטביט ↗</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">פונטייפ (Fontype — כולל סדרת פלרון לספרי קודש)</b>פלרון וילנא, פלרון פרנקריהל, ליוורנו, פנינה, כתב רש״י ועוד מאות גופנים תורניים.<div class="tfg-price">משקל בודד: ~190 ₪ · חבילת מעמדים מורחבת: החל מ-~950 ₪</div><div class="tfg-alt"><a href="https://www.fontype.co.il/" target="_blank" rel="noopener noreferrer">🛒 מעבר לאתר פונטייפ ↗</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">בית אלף (Beit Alef — איתמר נתן)</b>שחזורים מקצועיים של אותיות דפוס קודש, וילנא, כתבי יד, כותרות ושערי ספרים.<div class="tfg-price">תמחור לפי משקל בודד או חבילות מעמדים באתר</div><div class="tfg-alt"><a href="https://beitalef.com/" target="_blank" rel="noopener noreferrer">🛒 מעבר לאתר בית אלף ↗</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">מאסטרפונט (MasterFont / MyFonts)</b>פרנקריהל MF, הדסה MF, נרקיס תם / קלאסי MF, ליוורנו MF, דוד MF.<div class="tfg-price">משקל בודד: ~$35–$60 (או רישיון משפחה מלאה)</div><div class="tfg-alt"><a href="https://www.myfonts.com/collections/masterfont-foundry" target="_blank" rel="noopener noreferrer">🛒 מעבר לקטלוג MasterFont ב-MyFonts ↗</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">אאא (AlefAlefAlef) והגילדה (Hagilda)</b>גופנים עבריים מוקפדים לספרי עיון, כותרות מודרניות ומהדורות מחודשות (כולל הדסה).<div class="tfg-price">משקל בודד: ~250–450 ₪ (חבילות משפחה בהנחה)</div><div class="tfg-alt"><a href="https://alefalefalef.co.il/" target="_blank" rel="noopener noreferrer">🛒 אתר אאא ↗</a> · <a href="https://hagilda.com/" target="_blank" rel="noopener noreferrer">🛒 אתר הגילדה ↗</a></div></div>' +
        '    <div class="tfg-card"><b class="tfg-name">גוטמן (Guttman — Vilna / Mantova / Rashi / Frank)</b>גופני גוטמן המסורתיים מותקנים אוטומטית עם חבילת Microsoft Office בעברית.<div class="tfg-price">כלול ברישיון Microsoft Office (0 ₪ תוספת לבעלי Office)</div><div class="tfg-alt">תחליפים חינמיים (0 ₪): <a href="https://culmus.sourceforge.io/?page=download.html" target="_blank" rel="noopener noreferrer">קולמוס CLM ↗</a> או כפתור «הורד ZIP» למטה</div></div>' +
        '  </div>' +
        '</div>'
      );
    }

    function ensureRefreshFontsWrapped() {
      if (typeof window.refreshFontsGal === 'function' && !window.refreshFontsGal.__v22Wrapped) {
        const _orig = window.refreshFontsGal;
        const wrapped = function refreshFontsGalV22() {
          _orig.apply(this, arguments);
          injectTorahFontGuideIntoGallery();
        };
        wrapped.__v22Wrapped = true;
        window.refreshFontsGal = wrapped;
      }
    }

    function injectTorahFontGuideIntoGallery() {
      ensureRefreshFontsWrapped();
      const paneEx = document.querySelector('#galpanes .gpane[data-id="fonts"] .gex');
      const wrap = $('gal-fonts-wrap');
      // Safety net: if #gal-fonts-wrap somehow remained in hidden #galbody, relocate it into the visible Fonts pane
      if (paneEx && wrap && !paneEx.contains(wrap)) {
        const hdr = $('gal-fonts');
        if (hdr && !paneEx.contains(hdr)) paneEx.appendChild(hdr);
        paneEx.appendChild(wrap);
      }
      const host = wrap || paneEx;
      if (!host) return;
      // Avoid duplicates across paneEx and wrap
      const existing = document.querySelectorAll('#galpanes .gpane[data-id="fonts"] #v20TorahFontGuide');
      if (existing.length > 1) {
        for (let i = 1; i < existing.length; i++) existing[i].remove();
      }
      if (!host.querySelector('#v20TorahFontGuide')) {
        host.insertAdjacentHTML('afterbegin', buildTorahFontGuideHtml());
      }
    }

    if (typeof window.openGallery === 'function' && !window.openGallery.__v22Wrapped) {
      const _origOpenGallery = window.openGallery;
      const wrappedOpen = function openGalleryV22() {
        const res = _origOpenGallery.apply(this, arguments);
        injectTorahFontGuideIntoGallery();
        return res;
      };
      wrappedOpen.__v22Wrapped = true;
      window.openGallery = wrappedOpen;
    }

    function reorderFrontMatterGalleryTabs() {
      const tabs = $('galtabs');
      if (!tabs) return;
      const cov = tabs.querySelector('[data-id="cov"]');
      const hk = tabs.querySelector('[data-id="hk"]');
      const ded = tabs.querySelector('[data-id="ded"]');
      const pf = tabs.querySelector('[data-id="pf"]');
      if (!cov) return;
      let anchor = cov;
      [hk, ded, pf].forEach((tab) => {
        if (tab && anchor && tab !== anchor) {
          anchor.insertAdjacentElement('afterend', tab);
          anchor = tab;
        }
      });
    }
    reorderFrontMatterGalleryTabs();

    // Quick controls next to #fwd: windowMode + First-Word Font (#fo_fw) + Numbered-Paragraph Opening (#v20FwNum)
    const fwdSelEl = $('fwd');
    if (fwdSelEl && !$('v20Wmode')) {
      const fwdWrap = fwdSelEl.closest('label');
      if (fwdWrap) {
        const bRow = document.createElement('div');
        bRow.className = 'v26-fw-controls';
        bRow.style.marginTop = '6px';
        bRow.innerHTML =
          '<label class="f" style="margin-bottom:6px">מצב «חלון» מילת פתיחה' +
            '<select id="v20Wmode">' +
              '<option value="classic">קלאסי (שורה שנייה נכנסת מתחת לחלון)</option>' +
              '<option value="tight">דפוס תורני הדוק (וילנא — צמוד למילה הראשונה)</option>' +
              '<option value="drop">מוגדל לשתי שורות</option>' +
              '<option value="hang">בשורה הראשונה בלבד (ללא חלון בשורה השנייה)</option>' +
            '</select>' +
          '</label>' +
          '<label class="f" style="margin-bottom:6px">גופן המילה הראשונה בפסקה' +
            '<select id="fo_fw"><option value="">כמו גופן הטקסט</option></select>' +
          '</label>' +
          '<label class="f" style="margin-bottom:6px">גודל גופן המילה הראשונה (נקודות)' +
            '<input id="fwsz" type="number" min="6" max="48" step="0.5" placeholder="כמו גודל הטקסט הרגיל">' +
          '</label>' +
          '<label class="chk" style="margin:4px 0 6px">' +
            '<input type="checkbox" id="v20FwNum">' +
            '<span>כלול אות או מספר סעיף בהדגשת המילה הראשונה (למשל: א) והנה, 1. בדברי)</span>' +
          '</label>' +
          '<label class="f" style="margin-bottom:6px">פסקאות ממוספרות (למשל: א) והנה, 1. בדברי, (א) אמר)' +
            '<select id="v20FwNumMode">' +
              '<option value="num">הדגש את האות או המספר בלבד (א))</option>' +
              '<option value="after">הדגש את המילה שאחריה בלבד (והנה)</option>' +
              '<option value="both">הדגש שתיהן יחד (א) והנה)</option>' +
            '</select>' +
          '</label>';
        fwdWrap.insertAdjacentElement('afterend', bRow);
        const wmodeEl = $('v20Wmode');
        if (wmodeEl) {
          wmodeEl.value = S.wmode || 'classic';
          wmodeEl.onchange = () => {
            S.wmode = wmodeEl.value || 'classic';
            document.body.dataset.wmode = S.wmode;
            applyLook(); render(); sched(); commit();
          };
        }
        const fwszEl = $('fwsz');
        if (fwszEl) {
          fwszEl.placeholder = String(Math.round((+S.bs > 0 ? +S.bs : 11.333) * 100) / 100);
          fwszEl.value = (+S.fwsz > 0) ? String(+S.fwsz) : '';
          const onFwSzChange = () => {
            const raw = String(fwszEl.value || '').trim();
            const num = parseFloat(raw);
            if (Number.isFinite(num) && num >= 6 && num <= 48) {
              S.fwsz = Math.round(num * 100) / 100;
            } else {
              S.fwsz = null;
            }
            applyV9();
            applyLook();
            if (typeof refreshParPrev === 'function') { try { refreshParPrev(); } catch (e) {} }
            render();
            mark();
            sched();
            commit();
          };
          fwszEl.addEventListener('input', onFwSzChange);
          fwszEl.addEventListener('change', onFwSzChange);
        }
        const fwNumEl = $('v20FwNum');
        const fwNumModeEl = $('v20FwNumMode');
        if (fwNumEl) {
          fwNumEl.checked = !!S.fwNum;
          fwNumEl.onchange = () => {
            S.fwNum = !!fwNumEl.checked;
            S.fwNumMode = S.fwNum ? 'both' : 'num';
            if (fwNumModeEl) fwNumModeEl.value = S.fwNumMode;
            render(); sched(); commit();
            say(S.fwNum ? 'הופעלה הדגשת אות/מספר סעיף יחד עם המילה הראשונה.' : 'הודגש האות/מספר סעיף בלבד.');
          };
        }
        if (fwNumModeEl) {
          fwNumModeEl.value = getFwNumMode();
          fwNumModeEl.onchange = () => {
            S.fwNumMode = fwNumModeEl.value || 'num';
            S.fwNum = (S.fwNumMode === 'both');
            if (fwNumEl) fwNumEl.checked = !!S.fwNum;
            render(); sched(); commit();
            const modeMsg = {
              num: 'הוגדרה הדגשת האות או המספר בלבד בפסקאות ממוספרות.',
              after: 'הוגדרה הדגשת המילה שאחרי האות/מספר בלבד.',
              both: 'הוגדרה הדגשת האות/מספר והמילה שאחריה יחד.'
            };
            say(modeMsg[S.fwNumMode] || '');
          };
        }
      }
    }

    if (typeof window.galTabs === 'function' && !window.galTabs.__v22Wrapped) {
      const _origGalTabs = window.galTabs;
      const wrappedTabs = function galTabsV22() {
        const res = _origGalTabs.apply(this, arguments);
        reorderFrontMatterGalleryTabs();
        injectTorahFontGuideIntoGallery();
        return res;
      };
      wrappedTabs.__v22Wrapped = true;
      window.galTabs = wrappedTabs;
    }

    if (typeof window.galShow === 'function' && !window.galShow.__v22Wrapped) {
      const _origGalShow = window.galShow;
      const wrappedShow = function galShowV22(id) {
        const res = _origGalShow.apply(this, arguments);
        reorderFrontMatterGalleryTabs();
        if (id === 'fonts') injectTorahFontGuideIntoGallery();
        return res;
      };
      wrappedShow.__v22Wrapped = true;
      window.galShow = wrappedShow;
    }

    injectTorahFontGuideIntoGallery();
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#galbtn, #galtabs .gtab, [data-gal], [data-font-scan], [data-font-apply], [data-bkpreset]')) {
        setTimeout(injectTorahFontGuideIntoGallery, 30);
      }
    });

    // Smart Torah Typesetting Font Ranking (commercial + free) & Sort Mode ('torah' vs 'az')
    function torahFontRank(name) {
      const n = String(name || '').trim();
      const l = n.toLowerCase();
      // Exact priority patterns: lower = more recommended for Torah book typesetting!
      const rules = [
        // 1. Frank Ruhl (Commercial first, then CLM/Libre)
        [/^(frankruehl|frank\s*ruhl|fbfrank|frankruehlmf|guttman\s*frank|ftfrank|bn\s*frank|פרנקריהל)/i, 10],
        [/frank\s*ruehl\s*clm/i, 14],
        [/taamey\s*frank/i, 15],
        [/frank\s*ruhl\s*libre/i, 16],
        [/frank/i, 18],
        // 2. Vilna (Commercial & classic Gemara fonts)
        [/^(vilna|fbvilna|vilnamf|guttman\s*vilna|plvilna|וילנא)/i, 20],
        [/vilna/i, 24],
        // 3. Hadassah (Commercial then Hadasim CLM)
        [/^(hadassah\s*friedlaender|hadassah|fbhadassah|hadassahmf|hadassa|הדסה)/i, 30],
        [/hadasim\s*clm/i, 34],
        [/hadass/i, 36],
        // 4. Livorno
        [/^(livorno|fblivorno|livornomf|ליוורנו)/i, 40],
        [/livorno/i, 44],
        // 5. Classic Torah display & literary commercial fonts (Pnina, Katifa, Mantova, Narkisim, Keter, Shofar)
        [/^(pnina|fbpnina|פנינה|katifa|קטיפה|guttman\s*mantova|mantova|מנטובה)/i, 50],
        [/^(narkisim|narkisclassicmf|narkistammf|fbnarkis|נרקיס)/i, 53],
        [/^(keter\s*aram\s*tsova|keter\s*yg|shofar|ezra\s*sil|sbl\s*hebrew)/i, 56],
        // 6. David (Commercial then CLM/Libre)
        [/^(david|fbdavid|davidmf|guttman\s*david|דוד)$/i, 60],
        [/david\s*clm|taamey\s*david/i, 64],
        [/david\s*libre/i, 66],
        // 7. Rashi & Stam / Cover fonts
        [/^(guttman\s*rashi|rashi|רש"י)/i, 70],
        [/noto\s*rashi\s*hebrew/i, 72],
        [/^(guttman\s*stam|stam\s*ashkenaz|stam\s*sefarad|guttman\s*keren|guttman\s*aram|guttman\s*hodes)/i, 74],
        [/^(suez\s*one|bellefair)/i, 77],
        // 8. High-quality free serif & heading fonts
        [/^noto\s*serif\s*hebrew$/i, 80],
        [/^(tinos|liberation\s*serif|times\s*new\s*roman)$/i, 83],
        [/^(miriam|miriam\s*clm|miriam\s*libre|guttman\s*miryam)/i, 86],
        // 9. Other Hebrew foundry prefixes (Fontbit Fb*, Masterfont *MF, Fontype Ft*, Guttman *, CLM)
        [/^(fb[a-z]|ft[a-z]|guttman\s)|mf$|clm$/i, 92],
        // 10. Clean general Hebrew sans
        [/^(heebo|assistant|alef|rubik|noto\s*sans\s*hebrew|arial)$/i, 110]
      ];
      let base = 200;
      for (let i = 0; i < rules.length; i++) {
        if (rules[i][0].test(n)) { base = rules[i][1]; break; }
      }
      // If a font is genuinely installed locally on the user's machine (commercial/local), boost it slightly within its tier
      const isLocal = (typeof LOCAL_FONTS_SET !== 'undefined' && LOCAL_FONTS_SET.has(l)) ||
                      (typeof fontStatus === 'function' && fontStatus(n).kind === 'local');
      return base - (isLocal && base < 150 ? 0.5 : 0);
    }

    function buildFontsV22() {
      ensureV20Defaults();
      const HEL = {
        'Frank Ruhl Libre': 'פרנק רוהל ליברה (ספר תורני · תחליף פרנקריהל פונטביט)',
        'David Libre': 'דוד ליברה (קלאסי מסורתי · תחליף דוד הדסה)',
        'Cardo': 'קרדו (תחליף וילנא / ליבורנה צפוף למדרש)',
        'Tinos': 'טינוס (תחליף נרקיסים / טיימס עברי)',
        'Noto Serif Hebrew': 'נוטו סריף עברית (חד ומאוזן · תחליף שוקן)',
        'Bona Nova': 'בונה נובה (ספרותי מעודן · תחליף הדסה / פנינה)',
        'Bona Nova SC': 'בונה נובה שער (אותיות שער מונומנטליות · תחליף ליבורנה שער)',
        'Noto Rashi Hebrew': 'כתב רש״י נוטו (תחליף רש״י מסורתי למראי מקומות)',
        'Solitreo': 'סוליטראו (כתב יד ספרדי קליגרפי)',
        'Playpen Sans Hebrew': 'פלייפן עברית (כתב יד רהוט וחם לסיפורים וילדים)',
        'Miriam Libre': 'מרים ליברה (לוחות זמנים ומקורות · תחליף מרים)',
        'Cousine': 'קוזין מונוספייס (רוחב קבוע לטבלאות זמנים ומספור)',
        'Suez One': 'סואץ וואן (כותרת שער כבדה · תחליף ספרדי / קטיפה שער)',
        'Secular One': 'סקולר וואן (כותרות עבות ובאנרים · תחליף נרקיס בלוק)',
        'Bellefair': 'בלפייר (שער תורני אצילי · תחליף תהילה / ליבורנה)',
        'Karantina': 'קרנטינה (כותרת גבוהה וצרה · דפוס עיתונאי)',
        'Rubik Doodle Shadow': 'רוביק תלת-ממד (שער תלת-ממדי מוצלל לנוער וחגים)',
        'Rubik Vinyl': 'רוביק קו-מתאר (שער חלול בקו מתאר חד)',
        'Rubik Bubbles': 'רוביק בועות (כותרות שמחות למדורי ילדים וסיפורים)',
        'Fredoka': 'פרדוקה (כותרות עגולות רכות · תחליף עגול)',
        'Amatic SC': 'אמטיק (כתב יד גבוה להדגשות וסיפורים)',
        'Open Sans': 'אופן סאנס עברית (עריכתי צלול · תחליף פלוני / אורון)',
        'Assistant': 'אסיסטנט (סאנס רך וקריא · תחליף אלמוני)',
        'Heebo': 'היבו (סאנס גאומטרי מודרני · תחליף פלוני גאומטרי)',
        'Alef': 'אלף (סאנס ישראלי עיתונאי · תחליף נרקיס תם)',
        'IBM Plex Sans Hebrew': 'פלקס סנס עברית (מערכתי מדויק · תחליף ספייסר)',
        'Noto Sans Hebrew': 'נוטו סאנס עברית (נקי ורב-משקלים)',
        'Rubik': 'רוביק (סאנס בולט ומעוגל · תחליף קטיפה מודרני)',
        'M PLUS Rounded 1c': 'אם-פלוס מעוגל (סאנס עגול מעודן · תחליף עגול/ספייסר)',
        'Arimo': 'ארימו (תחליף אריאל נקי להדפסה)',
        'Lunasima': 'לונסימה (סאנס מודרני צלול)',
        'Varela Round': 'וארלה עגול (ידידותי לסיפורים וילדים)'
      };
      const o = (v, l) => '<option value="' + esc(v) + '">' + esc((String(v).slice(0, 2) === 's:' && HEL[String(v).slice(2)]) || l) + '</option>';
      S.cf = (S.cf || []).filter((f) => f && clnN(f.n)).map((f) =>
        f.k === 'f' && f.d ? ({ k: 'f', n: clnN(f.n), w: f.w === '700' ? '700' : '400', d: f.d }) : ({ k: f.k === 'g' ? 'g' : 's', n: clnN(f.n) })
      );
      if (typeof regCF === 'function') regCF();

      const rawSys = [...new Set([
        'FrankRuehl', 'Frank Ruehl CLM', 'Frank Ruhl Libre',
        'Guttman Vilna', 'Hadassah Friedlaender', 'Hadasim CLM',
        'Livorno', 'Narkisim', 'Shofar', 'Keter YG',
        'Guttman Mantova', 'Guttman Keren', 'Guttman Rashi', 'Guttman Aram',
        'David', 'David Libre', 'Noto Serif Hebrew', 'Noto Rashi Hebrew',
        'Suez One', 'Bellefair', 'Miriam Libre', 'Tinos', 'Arial',
        ...Object.keys(HEL),
        ...(typeof SYSF !== 'undefined' ? SYSF : [])
      ])];

      let opts = '';
      if (S.cf.length) {
        opts += '<optgroup label="הגופנים שהוספת">' + [...new Set(S.cf.map((f) => f.n))].map((n) => o('s:' + n, n)).join('') + '</optgroup>';
      }

      if (S.fontSort === 'az') {
        const sortedAZ = rawSys.slice().sort((a, b) => a.localeCompare(b, 'he', { sensitivity: 'base' }));
        opts += '<optgroup label="כל הגופנים (לפי A–Z)">' + sortedAZ.map((n) => o('s:' + n, n)).join('') + '</optgroup>';
      } else {
        const ranked = rawSys.map((n) => ({ n, r: torahFontRank(n) }));
        ranked.sort((a, b) => (a.r !== b.r ? a.r - b.r : a.n.localeCompare(b.n, 'he', { sensitivity: 'base' })));
        const topTorah = ranked.filter((x) => x.r < 100).map((x) => x.n);
        const others = ranked.filter((x) => x.r >= 100).map((x) => x.n);
        opts += '<optgroup label="★ מומלצים לעימוד תורני (מדורג)">' + topTorah.map((n) => o('s:' + n, n)).join('') + '</optgroup>';
        if (others.length) {
          opts += '<optgroup label="שאר הגופנים (A–Z)">' + others.map((n) => o('s:' + n, n)).join('') + '</optgroup>';
        }
      }

      const host = $('fontRoles');
      if (host && !$('fo_body')) {
        host.innerHTML = ROLES.map(([r, l]) =>
          '<div class="fr"><label class="f">' + l + '<select id="fo_' + r + '"></select></label><div class="fprev" id="fp_' + r + '">אבגד הוז חטי · כותרת 1 · 123 · Abc</div></div>'
        ).join('');
      }
      const ensureRoleFont = (val) => {
        const nm = typeof clnN === 'function' ? clnN(String(val || '').replace(/^s:/, '')) : String(val || '').replace(/^s:/, '').trim();
        if (!nm || typeof ensureG !== 'function') return;
        const isGoogle = (typeof GSUB !== 'undefined' && GSUB.has && GSUB.has(nm)) ||
          (typeof GF !== 'undefined' && Array.isArray(GF) && GF.includes(nm));
        if (isGoogle) {
          try { ensureG(nm); } catch (e) {}
        }
      };
      ROLES.forEach(([r]) => {
        const s = $('fo_' + r);
        if (!s) return;
        s.innerHTML = (['cv', 'ded', 'cred'].includes(r) ? '<option value="">כמו גופן הכותרות</option>' : '') + opts;
        const v = S.fo[r] ?? DEFFO[r];
        s.value = v;
        if (s.value !== v && v) {
          s.insertAdjacentHTML('beforeend', '<optgroup label="אחר">' + o(v, v.slice(2)) + '</optgroup>');
          s.value = v;
        }
        s.onchange = () => {
          S.fo[r] = s.value;
          ensureRoleFont(s.value);
          if (r === 'body') {
            if ($('cfont')) $('cfont').value = s.value;
            if ($('palFont')) $('palFont').value = s.value;
            if (S.themeExtra && S.themeExtra.bodyFont) delete S.themeExtra.bodyFont;
          }
          if (r === 'cv' && $('cvfont')) $('cvfont').value = s.value;
          applyLook();
          updFontPrev();
          if (typeof refreshParPrev === 'function') { try { refreshParPrev(); } catch (e) {} }
          render();
          sched();
        };
      });
      const fwSel = $('fo_fw');
      if (fwSel) {
        const curFw = (S.fo && S.fo.fw) || S.fwf || '';
        fwSel.innerHTML = '<option value="">כמו גופן הטקסט</option>' + opts;
        fwSel.value = curFw;
        if (fwSel.value !== curFw && curFw) {
          fwSel.insertAdjacentHTML('beforeend', '<optgroup label="אחר">' + o(curFw, curFw.replace(/^s:/, '')) + '</optgroup>');
          fwSel.value = curFw;
        }
        fwSel.onchange = () => {
          if (!S.fo) S.fo = Object.assign({}, DEFFO);
          S.fo.fw = fwSel.value;
          S.fwf = fwSel.value;
          ensureRoleFont(fwSel.value);
          applyLook();
          render();
          sched();
          commit();
        };
      }
      const c2 = $('cvfont');
      if (c2) {
        const cv = S.fo.cv || '';
        c2.innerHTML = '<option value="">כמו גופן הכותרות</option>' + opts;
        c2.value = cv;
        if (c2.value !== cv && cv) {
          c2.insertAdjacentHTML('beforeend', '<optgroup label="אחר">' + o(cv, cv.slice(2)) + '</optgroup>');
          c2.value = cv;
        }
        c2.onchange = () => { S.fo.cv = c2.value; ensureRoleFont(c2.value); const a = $('fo_cv'); if (a) a.value = c2.value; applyLook(); updFontPrev(); render(); sched(); };
      }
      const pf = $('palFont');
      if (pf) {
        pf.innerHTML = '<option value="" disabled selected hidden>גופן הטקסט</option>' + opts;
        pf.value = S.fo.body || DEFFO.body;
        pf.onchange = () => {
          S.fo.body = pf.value;
          ensureRoleFont(pf.value);
          if ($('cfont')) $('cfont').value = pf.value;
          if ($('fo_body')) $('fo_body').value = pf.value;
          if (S.themeExtra && S.themeExtra.bodyFont) delete S.themeExtra.bodyFont;
          applyLook();
          updFontPrev();
          if (typeof refreshParPrev === 'function') { try { refreshParPrev(); } catch (e) {} }
          render();
          sched();
        };
      }
      const fdl = $('fdl');
      if (fdl) fdl.innerHTML = rawSys.map((n) => '<option value="' + esc(n) + '">').join('');
      const xf = $('xfont');
      if (xf) { xf.innerHTML = '<option value="">גופן אחר…</option>' + opts; xf.value = ''; }

      // Force-sync #cfont immediately (even when option count hasn't changed!)
      const cf = $('cfont'), fb = $('fo_body');
      if (cf && fb) {
        const prevVal = cf.value || S.fo.body || DEFFO.body;
        cf.innerHTML = fb.innerHTML;
        cf.value = prevVal;
      }
      if (typeof updFontPrev === 'function') updFontPrev();
      if (typeof syncCT === 'function') syncCT();
    }

    window.buildFonts = buildFontsV22;
    buildFontsV22();

    // =========================================================================
    // F. Local AI (Ollama / LM Studio / OpenAI-compatible localhost) inside AI Assistant
    //    - Global engine switcher: Gemini (Cloud) vs Local AI (Ollama)
    //    - Dedicated "עריכה ושינוי לשון (AI מקומי)" tab with presets, streaming & 1-click replace
    //    - Also powers existing Design/Edit (#gsend) and OCR (#ogo) when Local AI is active
    // =========================================================================
    (function initLocalAiV23() {
      const aiRoot = document.querySelector('#rp-aip .ai-root, section[data-p="a"] .ai-root, .ai-root');
      if (!aiRoot || $('v20AiEngWrap')) return;

      const LS = {
        get(k, def) { try { const v = localStorage.getItem(k); return v === null ? def : v; } catch (e) { return def; } },
        set(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
      };

      const state = {
        engine: LS.get('v20_ai_engine', 'gemini') === 'local' ? 'local' : 'gemini',
        url: LS.get('v20_loc_url', 'http://localhost:11434'),
        model: LS.get('v20_loc_model', ''),
        kind: LS.get('v20_loc_kind', 'ollama'), // 'ollama' | 'openai'
        models: [],
        connected: false,
        abort: null,
        loadedMode: 'free', // 'range' | 'paras' | 'all' | 'free'
        loadedParaRange: null, // { startIdx, endIdx, classes }
        loadedRange: null,
        lastSelText: '',
        lastSelParas: null,
        lastSelRange: null,
        activePreset: 'proofread',
        localMode: 'design', // 'design' | 'text'
        load: ['low', 'medium', 'high'].includes(LS.get('v20_loc_load', 'medium')) ? LS.get('v20_loc_load', 'medium') : 'medium'
      };

      const HW_CORES = Math.max(2, Number(navigator.hardwareConcurrency) || 4);
      function getLoadProfile(level) {
        const lv = level || state.load || 'medium';
        if (lv === 'low') {
          return {
            threads: Math.max(1, Math.floor(HW_CORES * 0.25)),
            batch: 128,
            numCtx: 2048,
            keepAlive: '2m',
            chunkChars: 950,
            chunkPauseMs: 450
          };
        }
        if (lv === 'high') {
          return {
            threads: 0, // let Ollama use all available cores
            batch: 512,
            numCtx: 4096,
            keepAlive: '10m',
            chunkChars: 1500,
            chunkPauseMs: 0
          };
        }
        return {
          threads: Math.max(2, Math.floor(HW_CORES * 0.5)),
          batch: 256,
          numCtx: 4096,
          keepAlive: '5m',
          chunkChars: 1300,
          chunkPauseMs: 120
        };
      }

      function cleanBaseUrl(raw) {
        let u = String(raw || '').trim().replace(/\/+$/, '');
        if (!u) u = 'http://localhost:11434';
        if (!/^https?:\/\//i.test(u)) u = 'http://' + u;
        return u;
      }

      // Track last selection / active paragraph in #ed so switching to AI tab remembers it
      function captureEditorSelection() {
        try {
          const sel = window.getSelection();
          if (!sel || !sel.rangeCount) return;
          const r = sel.getRangeAt(0);
          if (!ed.contains(r.commonAncestorContainer)) return;
          const paras = [...ed.children].filter((n) => n.tagName === 'P');
          const findP = (node) => {
            let cur = node && node.nodeType === 1 ? node : node && node.parentElement;
            while (cur && cur !== ed) {
              if (cur.parentElement === ed && cur.tagName === 'P') return cur;
              cur = cur.parentElement;
            }
            return null;
          };
          const p1 = findP(r.startContainer);
          const p2 = findP(r.endContainer);
          const txt = sel.toString().trim();
          if (txt) {
            state.lastSelText = txt;
            state.lastSelRange = r.cloneRange();
            if (p1 && p2) {
              const i1 = paras.indexOf(p1), i2 = paras.indexOf(p2);
              if (i1 >= 0 && i2 >= 0) {
                state.lastSelParas = { startIdx: Math.min(i1, i2), endIdx: Math.max(i1, i2) };
              }
            }
          } else if (p1) {
            const i1 = paras.indexOf(p1);
            if (i1 >= 0) {
              state.lastSelParas = { startIdx: i1, endIdx: i1 };
            }
          }
        } catch (e) {}
      }
      document.addEventListener('selectionchange', captureEditorSelection);
      ed.addEventListener('mouseup', captureEditorSelection);
      ed.addEventListener('keyup', captureEditorSelection);

      // Score local models so Hebrew-capable models are picked first automatically
      function localModelRank(name) {
        const l = String(name || '').toLowerCase();
        if (/dictalm|dicta/.test(l)) return 10;
        if (/gemma3/.test(l)) return 20;
        if (/gemma2/.test(l)) return 25;
        if (/qwen3|qwen2\.5/.test(l)) return 30;
        if (/aya/.test(l)) return 35;
        if (/llama3|llama-3/.test(l)) return 40;
        if (/mistral|nemo|command-r/.test(l)) return 45;
        if (/embed|nomic|bge|mxbai|all-minilm/.test(l)) return 999; // skip embedding models
        return 60;
      }

      async function probeLocalServer(quiet) {
        const base = cleanBaseUrl(state.url);
        state.url = base;
        LS.set('v20_loc_url', base);
        setLocStatus(quiet ? '' : 'בודק חיבור אל ' + base + '…', '');

        // 1. Try Ollama native /api/tags
        try {
          const ac = new AbortController();
          const to = setTimeout(() => ac.abort(), 5000);
          const r = await fetch(base + '/api/tags', { method: 'GET', signal: ac.signal });
          clearTimeout(to);
          if (r.ok) {
            const j = await r.json().catch(() => null);
            if (j && Array.isArray(j.models)) {
              const names = j.models
                .map((m) => m && (m.name || m.model))
                .filter(Boolean)
                .filter((n) => localModelRank(n) < 900)
                .sort((a, b) => localModelRank(a) - localModelRank(b) || a.localeCompare(b));
              state.kind = 'ollama';
              state.models = names;
              state.connected = true;
              LS.set('v20_loc_kind', 'ollama');
              if (names.length && (!state.model || !names.includes(state.model))) {
                state.model = names[0];
                LS.set('v20_loc_model', state.model);
              }
              syncLocalUI();
              if (!names.length) {
                setLocStatus('✓ מחובר ל-Ollama, אך לא הותקנו עדיין מודלים. הריצו למשל: ollama pull gemma3:4b', 'err');
              } else {
                setLocStatus('✓ מחובר ל-Ollama (' + names.length + ' מודלים זמינים במחשב)', 'ok');
              }
              return true;
            }
          }
        } catch (e) {}

        // 2. Try OpenAI-compatible /v1/models (LM Studio / llama.cpp / LocalAI)
        try {
          const ac = new AbortController();
          const to = setTimeout(() => ac.abort(), 5000);
          const r = await fetch(base + '/v1/models', { method: 'GET', signal: ac.signal });
          clearTimeout(to);
          if (r.ok) {
            const j = await r.json().catch(() => null);
            const list = j && (Array.isArray(j.data) ? j.data : Array.isArray(j.models) ? j.models : null);
            if (list) {
              const names = list.map((m) => m && (m.id || m.name)).filter(Boolean);
              state.kind = 'openai';
              state.models = names;
              state.connected = true;
              LS.set('v20_loc_kind', 'openai');
              if (names.length && (!state.model || !names.includes(state.model))) {
                state.model = names[0];
                LS.set('v20_loc_model', state.model);
              }
              syncLocalUI();
              setLocStatus('✓ מחובר לשרת AI מקומי תואם OpenAI (' + names.length + ' מודלים)', 'ok');
              return true;
            }
          }
        } catch (e) {}

        state.connected = false;
        syncLocalUI();
        if (!quiet) {
          const isHttps = location.protocol === 'https:';
          setLocStatus(
            'לא הצלחנו להתחבר אל ' + base + '.\n' +
            '1) ודאו ש-Ollama (או LM Studio) פועל כרגע במחשב.\n' +
            (isHttps ? '2) כדי לאפשר לדפדפן לגשת ל-Ollama מאתר מאובטח, הריצו פעם אחת ב-PowerShell/CMD:\nsetx OLLAMA_ORIGINS "*"  ואז הפעילו את Ollama מחדש.' : '2) אם יש חסימת CORS, הגדירו OLLAMA_ORIGINS=* והפעילו מחדש.'),
            'err'
          );
        }
        return false;
      }

      function extractJsonObject(raw, soft) {
        let s = String(raw || '').trim();
        // Strip <think>...</think> reasoning blocks emitted by reasoning models (Qwen3/DeepSeek/custom)
        s = s.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
        // Pull out fenced json block anywhere in the text if present
        const fence = s.match(/\x60\x60\x60(?:json)?\s*([\s\S]*?)\x60\x60\x60/i);
        if (fence && fence[1]) s = fence[1].trim();
        else s = s.replace(/^\x60\x60\x60(?:json)?\s*/i, '').replace(/\x60\x60\x60\s*$/i, '').trim();

        const repair = (str) => {
          let t = String(str || '').trim();
          // Replace smart quotes with standard quotes
          t = t.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");
          // Escape/replace ASCII quotes inside Hebrew words like רש"י, שו"ע, חז"ל that break JSON.parse
          t = t.replace(/([\u0590-\u05FF])"([\u0590-\u05FF])/g, '$1\u05F4$2');
          // Remove trailing commas before } or ]
          t = t.replace(/,\s*([}\]])/g, '$1');
          // Balance missing closing braces if output was truncated slightly
          let openB = 0, inStr = false, escCh = false;
          for (let i = 0; i < t.length; i++) {
            const c = t[i];
            if (escCh) { escCh = false; continue; }
            if (c === '\\') { escCh = true; continue; }
            if (c === '"') { inStr = !inStr; continue; }
            if (!inStr) {
              if (c === '{') openB++;
              else if (c === '}') openB--;
            }
          }
          if (openB > 0 && openB <= 4) t = t.replace(/,\s*$/, '') + '}'.repeat(openB);
          return t;
        };

        const tryParse = (str) => {
          if (!str) return null;
          try { const v = JSON.parse(str); if (v && typeof v === 'object') return v; } catch (e) {}
          try { const v = JSON.parse(repair(str)); if (v && typeof v === 'object') return v; } catch (e) {}
          return null;
        };

        const direct = tryParse(s);
        if (direct) return direct;
        const first = s.indexOf('{');
        const last = s.lastIndexOf('}');
        if (first >= 0) {
          const candidate = last > first ? s.slice(first, last + 1) : s.slice(first);
          const sliced = tryParse(candidate);
          if (sliced) return sliced;
        }
        if (soft) return null;
        throw new Error('המודל המקומי לא החזיר JSON תקין. תגובת המודל: ' + (s.slice(0, 140) || '(תשובה ריקה)'));
      }

      async function callLocalAI({ system, prompt, images, jsonMode, temperature, maxTokens, signal, onToken }) {
        const base = cleanBaseUrl(state.url);
        const model = String(state.model || '').trim();
        if (!model) {
          throw new Error('לא נבחר מודל מקומי. לחצו על «בדוק וטען מודלים» או הזינו שם מודל.');
        }
        const temp = typeof temperature === 'number' ? temperature : 0.25;

        if (state.kind === 'openai') {
          const userContent = images && images.length
            ? [{ type: 'text', text: prompt }, ...images.map((b) => ({ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + b } }))]
            : prompt;
          const body = {
            model,
            messages: [
              ...(system ? [{ role: 'system', content: system }] : []),
              { role: 'user', content: userContent }
            ],
            temperature: temp,
            stream: !!onToken
          };
          if (maxTokens) body.max_tokens = maxTokens;
          const r = await fetch(base + '/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal
          });
          if (!r.ok) {
            const tx = await r.text().catch(() => '');
            throw new Error('שגיאת שרת מקומי (' + r.status + '): ' + tx.slice(0, 220));
          }
          if (!onToken || !r.body) {
            const j = await r.json();
            return String((j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '').trim();
          }
          const reader = r.body.getReader();
          const dec = new TextDecoder('utf-8');
          let buf = '', acc = '';
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            buf += dec.decode(value, { stream: true });
            const lines = buf.split('\n');
            buf = lines.pop() || '';
            for (const line of lines) {
              const t = line.trim();
              if (!t.startsWith('data:')) continue;
              const payload = t.slice(5).trim();
              if (payload === '[DONE]') continue;
              try {
                const obj = JSON.parse(payload);
                const delta = obj.choices && obj.choices[0] && obj.choices[0].delta && obj.choices[0].delta.content;
                if (delta) { acc += delta; onToken(acc); }
              } catch (e) {}
            }
          }
          return acc.trim();
        }

        // Default: Ollama native /api/chat
        const lp = getLoadProfile();
        const userMsg = { role: 'user', content: prompt };
        if (images && images.length) userMsg.images = images;
        const opts = { temperature: temp, num_batch: lp.batch, num_ctx: lp.numCtx };
        if (lp.threads > 0) opts.num_thread = lp.threads;
        if (maxTokens) opts.num_predict = maxTokens;
        const body = {
          model,
          messages: [
            ...(system ? [{ role: 'system', content: system }] : []),
            userMsg
          ],
          stream: !!onToken,
          keep_alive: lp.keepAlive,
          options: opts
        };
        if (jsonMode) body.format = 'json';

        const r = await fetch(base + '/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal
        });
        if (!r.ok) {
          const tx = await r.text().catch(() => '');
          throw new Error('שגיאת Ollama (' + r.status + '): ' + tx.slice(0, 220));
        }
        if (!onToken || !r.body) {
          const j = await r.json();
          return String((j.message && j.message.content) || j.response || '').trim();
        }
        const reader = r.body.getReader();
        const dec = new TextDecoder('utf-8');
        let buf = '', acc = '';
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() || '';
          for (const line of lines) {
            const t = line.trim();
            if (!t) continue;
            try {
              const obj = JSON.parse(t);
              const chunk = (obj.message && obj.message.content) || obj.response || '';
              if (chunk) { acc += chunk; onToken(acc); }
            } catch (e) {}
          }
        }
        return acc.trim();
      }

      // 1. Add Engine Switcher into .ai-top (right beside #aikeys) — single unified switch for Gemini vs Local AI (Ollama)
      const aiTop = aiRoot.querySelector('.ai-top');
      const aiKeysBtn = $('aikeys');
      const aiTabs = aiRoot.querySelector('.ai-tabs');
      const aiBody = aiRoot.querySelector('.ai-body');

      function syncActiveAiPane() {
        const activeTab = aiTabs && aiTabs.querySelector('.ai-tab.on');
        const tabKey = (activeTab && activeTab.dataset.aitab) || 'e';
        const allPanes = [...aiRoot.querySelectorAll('.ai-pane')];
        allPanes.forEach((p) => {
          if (tabKey === 'e') {
            p.classList.toggle('on', p.dataset.aipane === (state.engine === 'local' ? 'l' : 'e'));
          } else {
            p.classList.toggle('on', p.dataset.aipane === tabKey);
          }
        });
      }

      if (aiTop && aiKeysBtn) {
        const rightWrap = document.createElement('div');
        rightWrap.className = 'v20-ai-top-right';
        rightWrap.innerHTML =
          '<div class="v20-ai-eng" id="v20AiEngWrap" title="בחירת מנוע עוזר ה-AI: ענן (Gemini) או AI מקומי במחשב (Ollama / LM Studio)">' +
          '  <button type="button" data-eng="gemini">Gemini (ענן)</button>' +
          '  <button type="button" data-eng="local">AI מקומי (Ollama)</button>' +
          '</div>';
        aiTop.insertBefore(rightWrap, aiKeysBtn);
        rightWrap.appendChild(aiKeysBtn);
        rightWrap.querySelectorAll('[data-eng]').forEach((b) => {
          b.onclick = () => {
            state.engine = b.dataset.eng === 'local' ? 'local' : 'gemini';
            LS.set('v20_ai_engine', state.engine);
            if (state.engine === 'local' && aiTabs) {
              const curTab = aiTabs.querySelector('.ai-tab.on');
              // If user is on Audio Transcription (Gemini-only), switch to the main tab so Local AI appears immediately
              if (curTab && curTab.dataset.aitab === 't') {
                const eTab = aiTabs.querySelector('[data-aitab="e"]');
                if (eTab) eTab.click();
              }
            }
            syncLocalUI();
            if (state.engine === 'local') {
              if (!state.models.length) probeLocalServer(false);
              if (state.localMode === 'text' && $('v20LocSrc') && !$('v20LocSrc').value.trim() && state.lastSelText) {
                loadSelectedFromBook(true);
              }
            }
          };
        });
      }

      // 2. Unified Local AI pane (shown automatically inside "עיצוב ועריכה" whenever "AI מקומי (Ollama)" is selected — no duplicate tab!)
      const PRESETS = [
        {
          id: 'proofread',
          label: 'הגהה ופיסוק',
          prompt: 'בצע הגהה מדויקת בעברית: תקן שגיאות כתיב, הקלדה, דקדוק וסימני פיסוק בלבד. אל תשנה את הרעיונות, אל תמחק מקורות ומראי מקומות, ושמור על נאמנות מלאה ללשון המחבר.'
        },
        {
          id: 'torah',
          label: 'לשון תורנית קלאסית',
          prompt: 'ערוך ושכתב את הטקסט ללשון תורנית קלאסית, עשירה, בהירה ומכובדת (בסגנון ספרי הלכה ועיון תורניים). שמור בקפדנות על כל הרעיונות, הראיות, הפסוקים ומראי המקומות בלי להוסיף דברים שלא נאמרו.'
        },
        {
          id: 'spoken',
          label: 'מדיבור לכתב',
          prompt: 'הפוך את הטקסט משפה מדוברת / שיעור מתומלל ללשון כתובה מסודרת, רהוטה ונקייה המתאימה לספר מודפס. הסר חזרות מיותרות ומילות מילוי, סדר משפטים וחלק לפסקאות הגיוניות תוך שמירה מלאה על התוכן והמקורות.'
        },
        {
          id: 'clarify',
          label: 'פישוט והבהרה',
          prompt: 'פשט והבהר את הניסוח כך שיהיה קולח, ברור ונעים לקריאה, פרק משפטים ארוכים ומסורבלים למשפטים בהירים, בלי להשמיט שום רעיון או מקור.'
        },
        {
          id: 'concise',
          label: 'קיצור ותמצות',
          prompt: 'קצר ותמצת את הקטע בלשון תמציתית ומדויקת תוך שמירה על כל הנקודות המרכזיות, המקורות והמסקנות.'
        },
        {
          id: 'rashei',
          label: 'פתיחת ראשי תיבות',
          prompt: 'פתח ראשי תיבות וקיצורים נדירים או לא ברורים למילים מלאות (השאר ראשי תיבות מוכרים מאוד כגון רש״י, רמב״ם, חז״ל, שו״ע, גמ׳ לפי הצורך), בלי לשנות את שאר הניסוח.'
        },
        {
          id: 'nikud',
          label: 'ניקוד עזר',
          prompt: 'הוסף ניקוד חלקי (ניקוד עזר) רק למילים העלולות להיקרא בשגיאה או למונחים בארמית/לשון הקודש, בלי לשנות אף מילה בטקסט.'
        }
      ];

      if (aiTabs && aiBody && !aiBody.querySelector('.ai-pane[data-aipane="l"]')) {
        const DESIGN_CHIPS = [
          { label: 'גופן פרנקריהל', req: 'שנה את גופן הטקסט והכותרות לפרנקריהל (Frank Ruhl Libre)' },
          { label: 'גופן הדסה / מוסר', req: 'שנה את גופן הטקסט והכותרות לסגנון הדסה (Noto Serif Hebrew) בגודל 12pt ומרווח שורות 18pt' },
          { label: '2 טורים מיושרים', req: 'עבור לפריסה של 2 טורים עם יישור טורים אוטומטי וגודל כתב 11pt' },
          { label: 'טור אחד רחב', req: 'עבור לטור אחד רחב בגודל כתב 12.5pt ומרווח שורות 19pt' },
          { label: 'הגדל טקסט ורווח', req: 'הגדל את גודל הטקסט ל-13pt ואת מרווח השורות ל-20pt' },
          { label: 'שוליים רחבים', req: 'הגדל את שולי העמוד בצדדים ובחלק העליון והתחתון למראה מרווח יותר' },
          { label: 'מסגרת לעמוד', req: 'עשה מסגרת כפולה קלאסית מסביב לכל עמוד בספר' },
          { label: 'בטל שערים', req: 'בטל את כל השערים, ההקדשה ותוכן העניינים כך שהספר יתחיל מיד מהתוכן' }
        ];

        const pane = document.createElement('div');
        pane.className = 'ai-pane';
        pane.dataset.aipane = 'l';
        pane.innerHTML =
          '<div class="ai-in" style="overflow:auto">' +
          '  <div class="ai-head">' +
          '    <b>AI מקומי (Ollama) — עיצוב, עימוד ועריכת לשון</b>' +
          '    <span class="ai-q" tabindex="0" aria-label="הסבר">?<span class="ai-tip">אפשרות זו מיועדת רק למי שכבר יש לו מודל AI מקומי מותקן ופעיל במחשב (כגון Ollama או LM Studio), לצורך עיצוב ועימוד הספר (גופן, טורים, שוליים, מסגרות, כותרות) וגם הגהה ושינוי לשון ללא חיבור לענן וללא מפתח API.</span></span>' +
          '  </div>' +
          '  <div class="ai-tipbox"><b>שימו לב:</b> מצב זה מיועד <b>רק למי שכבר יש לו מודל AI מקומי מותקן ופעיל במחשב</b> (כגון Ollama או LM Studio). אם אין לכם מודל מקומי, עברו למעלה ל-<b>«Gemini (ענן)»</b>.</div>' +
          '  <div class="v20-loc-bar">' +
          '    <div class="v20-loc-row">' +
          '      <input id="v20LocUrl" type="text" dir="ltr" placeholder="http://localhost:11434" title="כתובת השרת המקומי (Ollama: 11434, LM Studio: 1234)">' +
          '      <button type="button" class="aib out" id="v20LocPing" style="padding:6px 10px;font-size:.82rem">בדוק וטען מודלים</button>' +
          '    </div>' +
          '    <div class="v20-loc-row">' +
          '      <select id="v20LocModel" title="בחירת מודל מותקן"><option value="">— לחצו «בדוק וטען מודלים» —</option></select>' +
          '      <input id="v20LocCustomModel" type="text" dir="ltr" placeholder="או הקלד שם מודל ידנית" style="max-width:220px">' +
          '    </div>' +
          '    <div class="v20-loc-row">' +
          '      <span style="font-size:.8rem;font-weight:700;color:#334155;white-space:nowrap">עומס על המחשב:</span>' +
          '      <select id="v20LocLoad" title="קביעת רמת העומס על המעבד והזיכרון (RAM) בעת הרצת Ollama">' +
          '        <option value="low">קל / שקט (~25% מעבד — ' + getLoadProfile('low').threads + ' ליבות, חסכוני ב-RAM)</option>' +
          '        <option value="medium">מאוזן (~50% מעבד — ' + getLoadProfile('medium').threads + ' ליבות, מומלץ)</option>' +
          '        <option value="high">מלא / מהיר (כל ' + HW_CORES + ' הליבות)</option>' +
          '      </select>' +
          '      <button type="button" class="aib out" id="v20LocUnload" style="padding:5px 9px;font-size:.78rem" title="פורק את המודל מהזיכרון (RAM/VRAM) מיד עם סיום העבודה">שחרר זיכרון</button>' +
          '    </div>' +
          '    <div class="v20-loc-status" id="v20LocStatus">לחצו «בדוק וטען מודלים» לזיהוי המודלים הפעילים במחשבכם.</div>' +
          '  </div>' +
          '  <div class="v20-ai-eng" id="v20LocModeBar" style="align-self:flex-start">' +
          '    <button type="button" data-locmode="design" class="on">עיצוב ועימוד (גופן, טורים, מסגרות…)</button>' +
          '    <button type="button" data-locmode="text">עריכת תוכן ושינוי לשון</button>' +
          '  </div>' +
          '  <div id="v20LocDesignBox">' +
          '    <div style="font-size:.8rem;font-weight:700;color:#334155">בקשות עימוד מהירות (לחיצה ממלאת את הבקשה):</div>' +
          '    <div class="v20-loc-presets" id="v20LocDesignChips">' +
          DESIGN_CHIPS.map((c) => '<button type="button" class="v20-loc-preset" data-dreq="' + esc(c.req) + '">' + esc(c.label) + '</button>').join('') +
          '    </div>' +
          '    <textarea id="v20LocDesignReq" dir="rtl" placeholder="מה לשנות בעיצוב או בעימוד? לדוגמה: שנה גופן לפרנקריהל, עשה מסגרת כפולה לעמוד, עבור ל-2 טורים, הגדל שוליים בצד ימין, צבע כותרות בכחול כהה…"></textarea>' +
          '    <label class="ai-chk" style="font-size:.82rem"><input type="checkbox" id="v20LocDesignCont"> שלח גם את תוכן הספר (לשינויי סגנונות פסקאות/כותרות או תיקון טקסט)</label>' +
          '  </div>' +
          '  <div id="v20LocTextBox" hidden>' +
          '    <div class="ai-row" style="align-items:center">' +
          '      <button type="button" class="aib out" id="v20LocLoadSel" style="padding:6px 10px;font-size:.82rem">טען טקסט מסומן מהספר</button>' +
          '      <button type="button" class="aib out" id="v20LocLoadPara" style="padding:6px 10px;font-size:.82rem">טען פסקה נוכחית</button>' +
          '      <button type="button" class="aib out" id="v20LocLoadAll" style="padding:6px 10px;font-size:.82rem">טען את כל הספר</button>' +
          '      <span id="v20LocSrcBadge" class="ai-info" style="font-size:.78rem"></span>' +
          '    </div>' +
          '    <textarea id="v20LocSrc" dir="rtl" placeholder="סמנו טקסט בעורך ולחצו «טען טקסט מסומן», או הדביקו כאן קטע לעריכה ושינוי לשון…"></textarea>' +
          '    <div style="font-size:.8rem;font-weight:700;color:#334155">פעולה מהירה (לחיצה בוחרת סגנון עריכה):</div>' +
          '    <div class="v20-loc-presets" id="v20LocPresets">' +
          PRESETS.map((p, i) => '<button type="button" class="v20-loc-preset' + (i === 0 ? ' on' : '') + '" data-preset="' + p.id + '">' + esc(p.label) + '</button>').join('') +
          '    </div>' +
          '    <input id="v20LocInstr" type="text" dir="rtl" placeholder="הנחיה נוספת או מותאמת אישית (לא חובה): לדוגמה — הפוך ללשון רבים, הוסף כותרת קצרה…">' +
          '  </div>' +
          '  <div class="ai-act">' +
          '    <button type="button" class="aib pri" id="v20LocRun">בצע עיצוב ועימוד עם AI מקומי</button>' +
          '    <button type="button" class="aib out" id="v20LocStop" disabled>עצירה</button>' +
          '  </div>' +
          '</div>' +
          '<div class="ai-out">' +
          '  <div class="ai-lbl" id="v20LocOutLbl">יומן ותוצאת העימוד</div>' +
          '  <textarea id="v20LocOut" dir="rtl" placeholder="פירוט השינויים שבוצעו בספר (או הטקסט הערוך) יופיע כאן…"></textarea>' +
          '  <div class="ai-st" id="v20LocLog"></div>' +
          '  <div class="ai-bar">' +
          '    <button type="button" class="aib ok" id="v20LocApplyReplace" hidden>החלף בספר</button>' +
          '    <button type="button" class="aib out" id="v20LocApplyInsert" hidden>הוסף בסמן</button>' +
          '    <button type="button" class="aib out" id="v20LocApplyEnd" hidden>הוסף בסוף</button>' +
          '    <button type="button" class="aib out" id="v20LocCopy">העתק</button>' +
          '    <button type="button" class="aib out" id="v20LocUndo">בטל שינוי אחרון</button>' +
          '    <button type="button" class="aib out" id="v20LocResetCss">אפס עיצוב מותאם</button>' +
          '  </div>' +
          '</div>';
        aiBody.appendChild(pane);

        // Bind existing .ai-tab clicks so "עיצוב ועריכה" seamlessly displays Gemini OR Local AI according to top switcher
        const allTabs = [...aiRoot.querySelectorAll('.ai-tab')];
        allTabs.forEach((b) => {
          b.onclick = () => {
            allTabs.forEach((t) => t.classList.toggle('on', t === b));
            syncActiveAiPane();
            if (b.dataset.aitab === 'e' && state.engine === 'local') {
              if (!state.models.length) probeLocalServer(true);
              if (state.localMode === 'text' && $('v20LocSrc') && !$('v20LocSrc').value.trim() && state.lastSelText) {
                loadSelectedFromBook(true);
              }
            }
          };
        });
      }

      function setLocStatus(msg, cls) {
        const el = $('v20LocStatus');
        if (!el) return;
        if (msg) el.textContent = msg;
        el.classList.remove('ok', 'err');
        if (cls) el.classList.add(cls);
      }

      function syncLocalUI() {
        const isLoc = state.engine === 'local';
        const wrap = $('v20AiEngWrap');
        if (wrap) {
          wrap.querySelectorAll('[data-eng]').forEach((b) => b.classList.toggle('on', b.dataset.eng === state.engine));
        }
        syncActiveAiPane();

        const locRun = $('v20LocRun');
        const isDesignMode = state.localMode === 'design';
        if ($('v20LocDesignBox')) $('v20LocDesignBox').hidden = !isDesignMode;
        if ($('v20LocTextBox')) $('v20LocTextBox').hidden = isDesignMode;
        if ($('v20LocApplyReplace')) $('v20LocApplyReplace').hidden = isDesignMode;
        if ($('v20LocApplyInsert')) $('v20LocApplyInsert').hidden = isDesignMode;
        if ($('v20LocApplyEnd')) $('v20LocApplyEnd').hidden = isDesignMode;
        if ($('v20LocResetCss')) $('v20LocResetCss').hidden = !isDesignMode;
        if ($('v20LocOutLbl')) {
          $('v20LocOutLbl').textContent = isDesignMode
            ? 'יומן ותוצאת העימוד (השינוי מוחל מיידית על הספר)'
            : 'הטקסט הערוך (מופיע בזמן אמת — ניתן לתקן ידנית לפני ההחלה בספר)';
        }
        const mBar = $('v20LocModeBar');
        if (mBar) {
          mBar.querySelectorAll('[data-locmode]').forEach((b) => b.classList.toggle('on', b.dataset.locmode === state.localMode));
        }
        if (locRun) {
          const verb = isDesignMode ? 'בצע עיצוב ועימוד' : 'ערוך טקסט';
          locRun.textContent = verb + ' עם AI מקומי' + (state.model ? ' (' + state.model + ')' : '');
        }
        const note = aiRoot.querySelector('.ai-note');
        if (note) {
          const NOTE_KEY = 'bk_ai_note_hidden';
          let isNoteHidden = false;
          try { isNoteHidden = localStorage.getItem(NOTE_KEY) === '1'; } catch (e) {}
          const otzWarn = '<div style="margin-bottom:6px;padding:6px 10px;border-radius:6px;background:#fef2f2;border:1.5px solid #dc2626;color:#b91c1c;font-weight:700;font-size:.84rem;line-height:1.45;">⚠ אזהרה: באוצריא עמוד זה אינו פעיל.</div>';
          const bodyMsg = isLoc
            ? '<b>מצב AI מקומי (Ollama):</b> מיועד רק למי שכבר יש לו מודל AI מקומי מותקן ופעיל במחשב. פועל מקומית ללא מפתח Gemini וללא שליחת הטקסט לענן.'
            : '<b>שימו לב:</b> עוזר ה-AI של Gemini דורש חיבור לאינטרנט ומפתח API. <b>טיפ:</b> למי שכבר יש לו מודל AI מקומי במחשב (כגון Ollama), ניתן להעביר למעלה ל-<b>«AI מקומי (Ollama)»</b>.';
          note.innerHTML = otzWarn + '<div>' + bodyMsg + '</div><div class="ai-note-bar"><span></span><button type="button" class="ai-note-hide" id="aiNoteHideBtn" title="הסתר הודעה זו">✕ הסתר הודעה</button></div>';
          note.hidden = isNoteHidden;
          const showBtn = $('aiNoteShowBtn');
          if (showBtn) showBtn.hidden = !isNoteHidden;
          const hideBtn = $('aiNoteHideBtn');
          if (hideBtn) {
            hideBtn.onclick = () => {
              note.hidden = true;
              try { localStorage.setItem(NOTE_KEY, '1'); } catch (e) {}
              const sb = $('aiNoteShowBtn');
              if (sb) sb.hidden = false;
            };
          }
        }

        const urlEl = $('v20LocUrl');
        if (urlEl && document.activeElement !== urlEl) urlEl.value = state.url;

        const optsHtml = state.models.length
          ? state.models.map((m) => '<option value="' + esc(m) + '">' + esc(m) + '</option>').join('')
          : (state.model ? '<option value="' + esc(state.model) + '">' + esc(state.model) + '</option>' : '<option value="">— אין מודלים טעונים (בדקו חיבור) —</option>');

        const sel = $('v20LocModel');
        if (sel) {
          sel.innerHTML = optsHtml;
          if (state.model) {
            sel.value = state.model;
            if (sel.value !== state.model) {
              sel.insertAdjacentHTML('afterbegin', '<option value="' + esc(state.model) + '">' + esc(state.model) + '</option>');
              sel.value = state.model;
            }
          }
        }
        const loadSel = $('v20LocLoad');
        if (loadSel) loadSel.value = state.load;
      }

      // Wire URL, Model, Ping, Copy-command controls
      ['v20LocUrl', 'v20EditLocUrl'].forEach((id) => {
        const el = $(id);
        if (!el) return;
        el.onchange = () => {
          state.url = cleanBaseUrl(el.value);
          LS.set('v20_loc_url', state.url);
          syncLocalUI();
        };
      });
      ['v20LocModel', 'v20EditLocModel'].forEach((id) => {
        const el = $(id);
        if (!el) return;
        el.onchange = () => {
          state.model = el.value.trim();
          LS.set('v20_loc_model', state.model);
          syncLocalUI();
        };
      });
      const customMod = $('v20LocCustomModel');
      if (customMod) {
        customMod.onchange = () => {
          const v = customMod.value.trim();
          if (!v) return;
          state.model = v;
          LS.set('v20_loc_model', v);
          if (!state.models.includes(v)) state.models.unshift(v);
          syncLocalUI();
          customMod.value = '';
        };
      }
      ['v20LocPing', 'v20EditLocPing'].forEach((id) => {
        const b = $(id);
        if (b) b.onclick = () => probeLocalServer(false);
      });
      const loadSelEl = $('v20LocLoad');
      if (loadSelEl) {
        loadSelEl.onchange = () => {
          const v = loadSelEl.value;
          state.load = ['low', 'medium', 'high'].includes(v) ? v : 'medium';
          LS.set('v20_loc_load', state.load);
          const lp = getLoadProfile();
          setLocStatus(
            state.load === 'low'
              ? '✓ הוגדר מצב קל/שקט (' + lp.threads + ' ליבות, זיכרון מצומצם ושחרור מהיר אחרי 2 דקות).'
              : state.load === 'high'
                ? '✓ הוגדר מצב מלא/מהיר (שימוש בכל ליבות המעבד).'
                : '✓ הוגדר מצב מאוזן (' + lp.threads + ' ליבות).',
            'ok'
          );
        };
      }
      const unloadBtn = $('v20LocUnload');
      if (unloadBtn) {
        unloadBtn.onclick = async () => {
          const base = cleanBaseUrl(state.url);
          const model = String(state.model || '').trim();
          if (!model) return setLocStatus('אין מודל נבחר לפריקה מהזיכרון.', 'err');
          if (state.kind === 'openai') {
            return setLocStatus('פריקת זיכרון מהירה זמינה ב-Ollama (ב-LM Studio ניתן לפרוק מתוך חלון התוכנה).', '');
          }
          unloadBtn.disabled = true;
          try {
            const r = await fetch(base + '/api/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ model, messages: [], keep_alive: 0 })
            });
            if (r.ok) {
              setLocStatus('✓ המודל ' + model + ' נפרק מהזיכרון — ה-RAM/VRAM שוחרר מיד.', 'ok');
            } else {
              setLocStatus('לא ניתן היה לפרוק את המודל (סטטוס ' + r.status + ').', 'err');
            }
          } catch (e) {
            setLocStatus('לא ניתן להתחבר ל-Ollama לשחרור זיכרון.', 'err');
          } finally {
            unloadBtn.disabled = false;
          }
        };
      }
      if ($('v20LocUseGemini')) {
        $('v20LocUseGemini').onchange = syncLocalUI;
      }

      // Copy command buttons inside help
      aiRoot.querySelectorAll('[data-copy-cmd]').forEach((b) => {
        b.onclick = async () => {
          const cmd = b.dataset.copyCmd || '';
          try { await navigator.clipboard.writeText(cmd); } catch (e) {
            const ta = document.createElement('textarea'); ta.value = cmd; document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); } catch (x) {} ta.remove();
          }
          const orig = b.textContent;
          b.textContent = 'הועתק ✓';
          setTimeout(() => { b.textContent = orig; }, 1400);
        };
      });

      // Preset buttons
      const presetsWrap = $('v20LocPresets');
      if (presetsWrap) {
        presetsWrap.querySelectorAll('[data-preset]').forEach((b) => {
          b.onclick = () => {
            state.activePreset = b.dataset.preset;
            presetsWrap.querySelectorAll('[data-preset]').forEach((x) => x.classList.toggle('on', x === b));
          };
        });
      }

      // Loading text from the book editor (#ed)
      function loadSelectedFromBook(silent) {
        const badge = $('v20LocSrcBadge');
        const src = $('v20LocSrc');
        if (!src) return;
        const paras = [...ed.children].filter((n) => n.tagName === 'P');
        if (state.lastSelText) {
          src.value = state.lastSelText;
          if (state.lastSelRange && ed.contains(state.lastSelRange.commonAncestorContainer)) {
            state.loadedMode = 'range';
            state.loadedRange = state.lastSelRange.cloneRange();
          } else if (state.lastSelParas) {
            const { startIdx, endIdx } = state.lastSelParas;
            state.loadedMode = 'paras';
            state.loadedParaRange = {
              startIdx,
              endIdx,
              classes: paras.slice(startIdx, endIdx + 1).map((p) => p.className || 's-body')
            };
          } else {
            state.loadedMode = 'free';
          }
          if (badge) badge.textContent = 'נטען קטע מסומן מהספר (' + src.value.length + ' תווים)';
          return;
        }
        if (!silent) loadCurrentParaFromBook();
      }

      function loadCurrentParaFromBook() {
        const badge = $('v20LocSrcBadge');
        const src = $('v20LocSrc');
        if (!src) return;
        const paras = [...ed.children].filter((n) => n.tagName === 'P');
        if (!paras.length) {
          if ($('v20LocLog')) $('v20LocLog').textContent = 'אין עדיין טקסט בספר.';
          return;
        }
        const idx = state.lastSelParas ? Math.min(state.lastSelParas.startIdx, paras.length - 1) : 0;
        const p = paras[idx];
        src.value = (p.textContent || '').trim();
        state.loadedMode = 'paras';
        state.loadedParaRange = { startIdx: idx, endIdx: idx, classes: [p.className || 's-body'] };
        state.loadedRange = null;
        if (badge) badge.textContent = 'נטענה פסקה #' + (idx + 1) + ' מהספר';
      }

      function loadAllFromBook() {
        const badge = $('v20LocSrcBadge');
        const src = $('v20LocSrc');
        if (!src) return;
        const paras = [...ed.children].filter((n) => n.tagName === 'P');
        if (!paras.length) {
          if ($('v20LocLog')) $('v20LocLog').textContent = 'אין עדיין טקסט בספר.';
          return;
        }
        src.value = paras.map((p) => (p.textContent || '').trim()).filter(Boolean).join('\n\n');
        state.loadedMode = 'all';
        state.loadedParaRange = { startIdx: 0, endIdx: paras.length - 1, classes: paras.map((p) => p.className || 's-body') };
        state.loadedRange = null;
        if (badge) badge.textContent = 'נטען כל הספר (' + paras.length + ' פסקאות)';
      }

      if ($('v20LocLoadSel')) $('v20LocLoadSel').onclick = () => loadSelectedFromBook(false);
      if ($('v20LocLoadPara')) $('v20LocLoadPara').onclick = loadCurrentParaFromBook;
      if ($('v20LocLoadAll')) $('v20LocLoadAll').onclick = loadAllFromBook;
      if ($('v20LocSrc')) {
        $('v20LocSrc').addEventListener('paste', () => {
          setTimeout(() => {
            if (!$('v20LocSrc').value.trim()) state.loadedMode = 'free';
          }, 10);
        });
      }

      // Chunk text cleanly into safe batches (even when a single paragraph is very long) so local 4K models never overflow context
      function splitTextChunks(text, maxChars) {
        const rawBlocks = String(text || '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
        if (!rawBlocks.length) return [];
        const blocks = [];
        for (const b of rawBlocks) {
          if (b.length <= maxChars) {
            blocks.push(b);
            continue;
          }
          const sents = b.split(/(?<=[.!?׃\n])\s+/);
          let part = '';
          for (const s of sents) {
            if (s.length > maxChars) {
              if (part) { blocks.push(part); part = ''; }
              for (let k = 0; k < s.length; k += maxChars) {
                blocks.push(s.slice(k, k + maxChars));
              }
            } else if (part && (part.length + s.length + 1) > maxChars) {
              blocks.push(part);
              part = s;
            } else {
              part = part ? (part + ' ' + s) : s;
            }
          }
          if (part) blocks.push(part);
        }
        const chunks = [];
        let cur = '';
        for (const b of blocks) {
          if (cur && (cur.length + b.length + 2) > maxChars) {
            chunks.push(cur);
            cur = b;
          } else {
            cur = cur ? (cur + '\n\n' + b) : b;
          }
        }
        if (cur) chunks.push(cur);
        return chunks;
      }

      // Mode switch & quick design chips inside "AI מקומי"
      const modeBar = $('v20LocModeBar');
      if (modeBar) {
        modeBar.querySelectorAll('[data-locmode]').forEach((b) => {
          b.onclick = () => {
            state.localMode = b.dataset.locmode === 'text' ? 'text' : 'design';
            syncLocalUI();
            if (state.localMode === 'text' && !$('v20LocSrc').value.trim() && state.lastSelText) {
              loadSelectedFromBook(true);
            }
          };
        });
      }
      const dChips = $('v20LocDesignChips');
      if (dChips) {
        dChips.querySelectorAll('[data-dreq]').forEach((b) => {
          b.onclick = () => {
            const box = $('v20LocDesignReq');
            if (box) { box.value = b.dataset.dreq || ''; box.focus(); }
          };
        });
      }
      if ($('v20LocResetCss')) {
        $('v20LocResetCss').onclick = () => {
          S.css = ''; render(); sched();
          locLog('העיצוב המותאם (CSS) אופס.');
        };
      }

      // Normalize Hebrew/raw font names from local models into exact "s:FontName" values
      function mapLocalFontName(raw) {
        const s = String(raw || '').trim();
        if (!s) return '';
        if (/^(b:(tl|hd)|[gs]:)/.test(s)) return s;
        const l = s.toLowerCase();
        const pick = (arr) => {
          if (typeof pickPrefFont === 'function') return 's:' + pickPrefFont(arr);
          return 's:' + arr[0];
        };
        if (/פרנק|frank/.test(l)) return pick(['FrankRuehl', 'Frank Ruehl CLM', 'Frank Ruhl Libre']);
        if (/וילנ|vilna/.test(l)) return pick(['Guttman Vilna', 'Frank Ruhl Libre']);
        if (/הדס|hadass/.test(l)) return pick(['Hadassah Friedlaender', 'Hadasim CLM', 'Noto Serif Hebrew']);
        if (/ליוורנ|livorn/.test(l)) return pick(['Livorno', 'Bellefair', 'Frank Ruhl Libre']);
        if (/נרקיס|narkis/.test(l)) return pick(['Narkisim', 'Tinos', 'Noto Serif Hebrew']);
        if (/דוד|david/.test(l)) return pick(['David', 'David Libre']);
        if (/רש.?י|rashi/.test(l)) return pick(['Guttman Rashi', 'Noto Rashi Hebrew']);
        if (/מרים|miriam/.test(l)) return pick(['Miriam Libre', 'Miriam']);
        if (/נוטו|noto/.test(l)) return 's:Noto Serif Hebrew';
        if (/אריאל|arial/.test(l)) return 's:Arial';
        return 's:' + s.replace(/["'<>;{}\\]/g, '').slice(0, 58);
      }

      function buildLocalDesignSystemPrompt() {
        return sysPrompt() +
          '\n\nEXTRA FONT & V20 LAYOUT RULES (important — follow strictly):\n' +
          '- SCOPE REMINDER: ONLY handle book layout/typesetting, editing book text, or questions about how to use this book editor. For any unrelated general question, output ONLY {"answer":"' + (window.__aiScopeRefusalMsg || 'אני עוזר AI ייעודי לעימוד, עיצוב ספרים, עריכת טקסט הספר והשימוש בתוכנה זו בלבד.') + '"} with NO settings/css/content.\n' +
          '- To change fonts, set settings.fo with keys "body", "head", "hdr", "em", "cv" using "s:FontName".\n' +
          '  Examples: FrankRuehl/פרנקריהל -> "s:Frank Ruhl Libre", David/דוד -> "s:David Libre", Hadassah/הדסה -> "s:Noto Serif Hebrew", Vilna/וילנא -> "s:Guttman Vilna", Rashi/רש\\"י -> "s:Noto Rashi Hebrew", Miriam/מרים -> "s:Miriam Libre", Suez One -> "s:Suez One", Bellefair -> "s:Bellefair", Tinos -> "s:Tinos".\n' +
          '  If user says "שנה גופן ל...", update BOTH fo.body and fo.head (and fo.hdr if appropriate).\n' +
          '- Extra V20 settings keys you may also set inside "settings":\n' +
          '  "noFront": true/false (cancel all cover/credits/dedication/TOC pages and start directly with text),\n' +
          '  "colBal": true/false (automatic flush two-column alignment),\n' +
          '  "psz": "a4"|"a5"|"b5" (page size),\n' +
          '  "rhStyle": "daf"|"sl"|"bg"|"bc"|"orn"|"classic"|"modern" (running header style),\n' +
          '  "fwb": true/false (bold opening word of each paragraph),\n' +
          '  "fnal": "right"|"center"|"left" (footnote heading alignment),\n' +
          '  "fnsz": number 6-13 (footnote font size pt),\n' +
          '  "fnc": 1|2 (footnote columns).\n' +
          '- Output ONLY ONE valid JSON object. No markdown, no explanations outside JSON.';
      }

      // Ultra-compact prompt for local models with FULL creative freedom (settings + custom CSS)
      function buildLocalDesignSystemPromptCompact() {
        const refusal = window.__aiScopeRefusalMsg || 'אני עוזר AI ייעודי לעימוד, עיצוב ספרים, עריכת טקסט הספר והשימוש בתוכנה זו בלבד. אינני עונה על שאלות כלליות שאינן קשורות לעימוד או לעורך.';
        return (
          'STRICT SCOPE: You ONLY handle book layout/typography/CSS/settings or usage of THIS Hebrew book editor.\n' +
          'If the user asks an unrelated general question (history, science, math, coding, weather, recipes, jokes, chitchat, etc.), DO NOT answer it and DO NOT change settings/css; reply ONLY: {"answer":"' + refusal + '"}\n\n' +
          'You edit design & layout of a Hebrew (RTL) book editor. NO LIMITS: you can apply ANY visual style (page frames, borders, colors, backgrounds, shadows, custom sizes, spacing) via "settings" AND/OR "css".\n' +
          'Reply ONLY with ONE valid JSON object (no markdown, no extra text, never put ASCII " inside Hebrew words — use ״):\n' +
          '{"note":"תיאור קצר בעברית","answer":"","settings":{},"css":""}\n' +
          'Settings keys:\n' +
          '- fo: {"body":"s:Font","head":"s:Font","hdr":"s:Font","em":"s:Font","cv":"s:Font"}\n' +
          '  Fonts: פרנקריהל="s:Frank Ruhl Libre", דוד="s:David Libre", הדסה="s:Noto Serif Hebrew", וילנא="s:Guttman Vilna", רש״י="s:Noto Rashi Hebrew", מרים="s:Miriam Libre", נרקיס="s:Tinos", ליוורנו="s:Bellefair", Suez One="s:Suez One".\n' +
          '- bs (body size pt 4-200), bl (line height pt 4-280), cols (1|2), cg (col gap pt), colBal (bool)\n' +
          '- ta ("justify"|"start"|"center"|"end"), ind (bool), indv (pt), fwb (bool bold 1st word)\n' +
          '- mt, mb, ml, mr (page margins pt), psz ("a4"|"a5"|"b5"), nt ("he"|"dig"), cn (bool)\n' +
          '- noFront (bool cancel covers/dedication/TOC), cv/pg/dd/toc (bool)\n' +
          '- tst (h1: ""|"flo"|"dbl"|"stripe"|"box"|"dbox"|"shade"|"dark"|"glow"|"dia"|"line"|"und2"|"corn"|"pill"), sbs (h2), chs (h3)\n' +
          '- hs ("rh"|"lg"|"nm"|"no"), rhStyle ("daf"|"sl"|"bg"|"bc"|"orn"|"classic"|"modern"), fnsz (pt), fnc (1|2), fnal ("right"|"center"|"left")\n' +
          '- c1, c2, ca, l1, l2 (titles/header)\n' +
          'Custom CSS (for frames, borders, colors, backgrounds, shadows — use !important when needed; never change .clip/.mc size; keep page frames at inset:10pt so they never cross the running header .rh):\n' +
          '- Page frame: .page:not(.cvr)::after{content:"";position:absolute;inset:10pt;border:2pt double #222;pointer-events:none;z-index:20}\n' +
          '- Page bg: .page{background:#fdfbf5!important} | Body: .mc p.s-body{...} | H1: .mc p.s-title{...} | H2: .mc p.s-sub{...} | Quote: .mc p.s-quote{...} | Header: .rh{...}\n' +
          'Examples:\n' +
          'שנה גופן לפרנקריהל -> {"note":"הגופן שונה לפרנקריהל","settings":{"fo":{"body":"s:Frank Ruhl Libre","head":"s:Frank Ruhl Libre","hdr":"s:Frank Ruhl Libre"}}}\n' +
          '2 טורים בגודל 11 עם יישור טורים -> {"note":"עברנו ל-2 טורים בגודל 11pt עם יישור טורים","settings":{"cols":2,"bs":11,"colBal":true}}\n' +
          'עשה מסגרת כפולה לעמוד -> {"note":"נוספה מסגרת כפולה לכל עמוד","css":".page:not(.cvr)::after{content:\\"\\";position:absolute;inset:10pt;border:2.5pt double #1f2937;outline:0.75pt solid #1f2937;outline-offset:-4.5pt;pointer-events:none;z-index:20}"}\n' +
          'מה מזג האוויר היום? -> {"answer":"' + refusal + '"}'
        );
      }

      // Deterministic Hebrew typesetting fallback for local models that answer in free prose instead of JSON
      function parseHebrewDesignFallback(rq, M) {
        const s = String(rq || '').trim();
        const l = s.toLowerCase();
        const st = {};
        const notes = [];

        // 1. Font detection
        const fontPatterns = [
          [/פרנק\s*ריהל|פרנקריהל|frank\s*r/i, 'פרנקריהל', 'Frank Ruhl Libre'],
          [/הדסה|הדסים|hadass/i, 'הדסה', 'Noto Serif Hebrew'],
          [/וילנ[אאה]|vilna/i, 'וילנא', 'Guttman Vilna'],
          [/ליוורנו|livorno/i, 'ליוורנו', 'Bellefair'],
          [/נרקיס|narkis/i, 'נרקיס', 'Tinos'],
          [/(?:גופן|פונט)\s*דוד|לדוד|david/i, 'דוד', 'David Libre'],
          [/רש["״׳']?י|rashi/i, 'רש״י', 'Noto Rashi Hebrew'],
          [/מרים|miriam/i, 'מרים', 'Miriam Libre'],
          [/נוטו|noto\s*serif/i, 'Noto Serif Hebrew', 'Noto Serif Hebrew'],
          [/סואץ|suez/i, 'Suez One', 'Suez One'],
          [/בלפייר|bellefair/i, 'Bellefair', 'Bellefair'],
          [/טינוס|tinos/i, 'Tinos', 'Tinos'],
          [/אריאל|arial/i, 'Arial', 'Arial']
        ];
        for (const [re, label, fname] of fontPatterns) {
          if (re.test(s)) {
            const mf = mapLocalFontName(label) || ('s:' + fname);
            const onlyHead = /כותרות|כותרת/.test(s) && !/טקסט|גוף|הכל|כל\s*הספר/.test(s);
            const onlyBody = /טקסט|גוף/.test(s) && !/כותרות|כותרת|הכל|כל\s*הספר/.test(s);
            st.fo = onlyHead ? { head: mf, hdr: mf } : (onlyBody ? { body: mf } : { body: mf, head: mf, hdr: mf });
            notes.push('שינוי גופן ל' + label);
            break;
          }
        }

        // 2. Columns & balancing
        if (/2\s*טורים|שני\s*טורים|דו[\s-]?טור|ל-?2\s*טור/.test(s)) {
          st.cols = 2;
          notes.push('מעבר ל-2 טורים');
        } else if (/טור\s*אחד|טור\s*בודד|1\s*טור|חד[\s-]?טור/.test(s)) {
          st.cols = 1;
          notes.push('מעבר לטור אחד');
        }
        if (/יישור\s*טורים|טורים\s*מיושרים|איזון\s*טורים/.test(s)) {
          st.colBal = !/בטל\s*יישור|בלי\s*יישור|ללא\s*יישור/.test(s);
          notes.push(st.colBal ? 'הפעלת יישור טורים' : 'ביטול יישור טורים');
        }

        // 3. Body font size & line height (support all natural Hebrew phrasings like "הגדל את גודל הגופן", "תגדיל טקסט", "גופן גדול יותר")
        const curBs = Number(S.bs) || 11.333;
        const curBl = Number(S.bl) || 17;
        const bsExplicit = s.match(/(?:גודל\s*(?:ה)?(?:כתב|טקסט|גופן|אות|פונט)?|בגודל|טקסט\s*ל-?|גופן\s*ל-?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:pt|נק)?/i)
          || s.match(/(\d+(?:\.\d+)?)\s*pt/i);
        const wantBiggerText = /(?:הגדל|תגדיל|להגדיל|הגדלת|הרחב|הוסף\s*גודל)[^\n]{0,20}(?:גודל|טקסט|כתב|גופן|אות|פונט)|(?:טקסט|כתב|גופן|אותיות?)\s*(?:יותר\s*גדול|גדול\s*יותר)/.test(s);
        const wantSmallerText = /(?:הקטן|תקטין|להקטין|הקטנת|צמצם)[^\n]{0,20}(?:גודל|טקסט|כתב|גופן|אות|פונט)|(?:טקסט|כתב|גופן|אותיות?)\s*(?:יותר\s*קטן|קטן\s*יותר)/.test(s);
        if (bsExplicit) {
          const v = parseFloat(bsExplicit[1]);
          if (v >= 6 && v <= 120) { st.bs = v; notes.push('גודל טקסט ' + v + 'pt'); }
        } else if (wantBiggerText) {
          st.bs = Math.min(120, Math.round((curBs + 2) * 2) / 2);
          notes.push('הגדלת טקסט ל-' + st.bs + 'pt');
        } else if (wantSmallerText) {
          st.bs = Math.max(6, Math.round((curBs - 1.5) * 2) / 2);
          notes.push('הקטנת טקסט ל-' + st.bs + 'pt');
        }

        const blExplicit = s.match(/(?:מרווח\s*שורות|רווח\s*בין\s*שורות|גובה\s*שורה|מרווח)\s*(?:ל-?|של\s*)?(\d+(?:\.\d+)?)\s*(?:pt|נק)?/i);
        if (blExplicit) {
          const v = parseFloat(blExplicit[1]);
          if (v >= 8 && v <= 160) { st.bl = v; notes.push('מרווח שורות ' + v + 'pt'); }
        } else if (/(?:הגדל|תגדיל|להגדיל)\s*(?:את\s*)?(?:ה)?(?:מרווח|רווח)|מרווח\s*יותר/.test(s) && /שור|רווח|טקסט/.test(s)) {
          st.bl = Math.min(160, Math.round(((st.bs ? st.bs * 1.5 : curBl + 2.5)) * 2) / 2);
          notes.push('הגדלת מרווח שורות ל-' + st.bl + 'pt');
        } else if (/צופף|(?:הקטן|תקטין)\s*(?:את\s*)?(?:ה)?מרווח\s*שורות/.test(s)) {
          st.bl = Math.max(8, Math.round((curBl - 2) * 2) / 2);
          notes.push('צמצום מרווח שורות');
        } else if (st.bs != null && st.bs > curBs && st.bs >= curBl - 3.5) {
          st.bl = Math.min(160, Math.round(st.bs * 1.45 * 2) / 2);
        }

        // 4. Margins
        if (/שוליים/.test(s)) {
          const curMt = M && M.t ? M.t : 52, curMb = M && M.b ? M.b : 52, curMl = M && M.l ? M.l : 48, curMr = M && M.r ? M.r : 48;
          const mNum = s.match(/שוליים[^\d]{0,18}(\d+(?:\.\d+)?)/);
          const wide = /רחבים|הגדל|מרווח/.test(s);
          const narrow = /צרים|הקטן|צמצם|קטנים/.test(s);
          const hasSide = /ימין|שמאל|עליון|למעלה|תחתון|למטה/.test(s);
          const target = mNum ? parseFloat(mNum[1]) : null;
          if (!hasSide) {
            if (target !== null) { st.mt = st.mb = st.ml = st.mr = target; }
            else if (wide) { st.mt = Math.min(120, Math.round(curMt + 18)); st.mb = Math.min(120, Math.round(curMb + 18)); st.ml = Math.min(110, Math.round(curMl + 16)); st.mr = Math.min(110, Math.round(curMr + 16)); }
            else if (narrow) { st.mt = Math.max(24, Math.round(curMt - 14)); st.mb = Math.max(24, Math.round(curMb - 14)); st.ml = Math.max(24, Math.round(curMl - 12)); st.mr = Math.max(24, Math.round(curMr - 12)); }
          } else {
            if (/ימין/.test(s)) st.mr = target !== null ? target : (narrow ? Math.max(24, curMr - 14) : Math.min(120, curMr + 18));
            if (/שמאל/.test(s)) st.ml = target !== null ? target : (narrow ? Math.max(24, curMl - 14) : Math.min(120, curMl + 18));
            if (/עליון|למעלה/.test(s)) st.mt = target !== null ? target : (narrow ? Math.max(24, curMt - 14) : Math.min(120, curMt + 18));
            if (/תחתון|למטה/.test(s)) st.mb = target !== null ? target : (narrow ? Math.max(24, curMb - 14) : Math.min(120, curMb + 18));
          }
          if (st.mt != null || st.mb != null || st.ml != null || st.mr != null) notes.push('התאמת שוליים');
        }

        // 5. Covers / Front matter
        if (/(?:בטל|הסר|בלי|ללא|הסתר)\s*(?:את\s*)?(?:כל\s*)?(?:ה)?שער/.test(s)) {
          st.noFront = true;
          notes.push('ביטול שערים ודפי פתיחה');
        } else if (/(?:החזר|הוסף|הצג|הפעל)\s*(?:את\s*)?(?:ה)?שער/.test(s)) {
          st.noFront = false;
          notes.push('החזרת שערים');
        }

        // 6. Page size
        if (/\ba4\b/i.test(l)) { st.psz = 'a4'; notes.push('גודל עמוד A4'); }
        else if (/\ba5\b/i.test(l)) { st.psz = 'a5'; notes.push('גודל עמוד A5'); }
        else if (/\bb5\b/i.test(l)) { st.psz = 'b5'; notes.push('גודל עמוד B5'); }

        // 7. Heading 1 style
        if (/כותרת\s*1|כותרות\s*ראשיות|כותרת\s*ראשית/.test(s)) {
          if (/מסגרת\s*כפולה/.test(s)) { st.tst = 'dbox'; notes.push('כותרת 1 במסגרת כפולה'); }
          else if (/מסגרת/.test(s)) { st.tst = 'box'; notes.push('כותרת 1 במסגרת'); }
          else if (/קו\s*כפול/.test(s)) { st.tst = 'und2'; notes.push('כותרת 1 עם קו כפול'); }
          else if (/קו\s*תחתון|קו/.test(s)) { st.tst = 'line'; notes.push('כותרת 1 עם קו תחתון'); }
          else if (/אפור|מוצלל|רקע/.test(s)) { st.tst = 'shade'; notes.push('כותרת 1 עם רקע מוצלל'); }
          else if (/כהה|שחור/.test(s)) { st.tst = 'dark'; notes.push('כותרת 1 כהה'); }
          else if (/פס\s*צד/.test(s)) { st.tst = 'stripe'; notes.push('כותרת 1 עם פס צד'); }
          else if (/גלולה|עגול/.test(s)) { st.tst = 'pill'; notes.push('כותרת 1 בסגנון גלולה'); }
          else if (/מעוין/.test(s)) { st.tst = 'dia'; notes.push('כותרת 1 עם מעוין'); }
          else if (/נקי|פשוט|ללא/.test(s)) { st.tst = ''; notes.push('כותרת 1 נקייה'); }
        }

        // 8. Alignment, first word bold, indent, new page, page numbers
        if (/יישור\s*דו[\s-]?צדדי|מיושר\s*לשני/.test(s)) { st.ta = 'justify'; notes.push('יישור דו-צדדי'); }
        else if (/יישור\s*לימין/.test(s)) { st.ta = 'start'; notes.push('יישור לימין'); }
        else if (/יישור\s*למרכז|ממורכז/.test(s)) { st.ta = 'center'; notes.push('יישור למרכז'); }
        if (/מילה\s*ראשונה\s*מודגשת/.test(s)) { st.fwb = !/בטל|ללא|בלי/.test(s); notes.push('מילה ראשונה מודגשת'); }
        if (/כניסת\s*שורה|הזחה/.test(s)) { st.ind = !/בטל|ללא|בלי/.test(s); notes.push('כניסת שורה ראשונה'); }
        if (/עמוד\s*חדש\s*(?:לכל\s*)?(?:כותרת|פרק)/.test(s)) { st.cn = !/בטל|ללא|בלי/.test(s); notes.push('עמוד חדש לכל כותרת 1'); }
        if (/מספור\s*(?:עברי|באותיות)/.test(s)) { st.nt = 'he'; notes.push('מספור עמודים עברי'); }
        else if (/מספור\s*(?:ספרות|מספרים|רגיל)/.test(s)) { st.nt = 'dig'; notes.push('מספור עמודים בספרות'); }

        // 9. Unrestricted Visual CSS Styling (page frames, borders, colors, backgrounds, quote frames, reset)
        const cssParts = [];
        let cssReplace = false;
        const detectHeColor = (txt) => {
          if (/כחול\s*כהה|נייבי|navy/i.test(txt)) return '#1e3a8a';
          if (/כחול|blue/i.test(txt)) return '#1d4ed8';
          if (/תכלת/i.test(txt)) return '#0284c7';
          if (/בורדו|יין|maroon|burgundy/i.test(txt)) return '#7f1d1d';
          if (/אדום|red/i.test(txt)) return '#b91c1c';
          if (/ירוק\s*כהה/i.test(txt)) return '#14532d';
          if (/ירוק|green/i.test(txt)) return '#15803d';
          if (/זהב|מוזהב|gold/i.test(txt)) return '#a16207';
          if (/חום|brown/i.test(txt)) return '#6b3f1d';
          if (/סגול|purple/i.test(txt)) return '#6b21a8';
          if (/אפור|gray|grey/i.test(txt)) return '#475569';
          if (/שחור|black/i.test(txt)) return '#111827';
          const hex = txt.match(/#[0-9a-f]{3,6}\b/i);
          return hex ? hex[0] : '';
        };

        if (/(?:אפס|בטל|נקה)\s*(?:את\s*)?(?:כל\s*)?(?:ה)?עיצוב\s*(?:ה)?מותאם/.test(s)) {
          cssReplace = true;
          notes.push('איפוס עיצוב מותאם');
          return { note: notes.join(' • '), settings: st, css: '', cssReplace: true };
        }

        const isCancelFrame = /(?:בטל|הסר|מחק|ללא|בלי|הורד)\s*(?:את\s*)?(?:ה)?מסגרת/.test(s);
        if (isCancelFrame) {
          if (/כותרת|כותרות/.test(s)) {
            st.tst = '';
            notes.push('הסרת מסגרת מהכותרות');
          } else {
            const cleaned = String(S.css || '').replace(/\/\*ai-frame\*\/[\s\S]*?\/\*\/ai-frame\*\//g, '').replace(/\.page(?::not\([^)]+\))*::after\s*\{[^}]*\}/g, '').trim();
            return { note: 'המסגרת הוסרה מהעמודים', settings: st, css: cleaned, cssReplace: true };
          }
        } else if (/מסגרת/.test(s)) {
          const col = detectHeColor(s) || '#1f2937';
          const isDouble = /כפול|קלאס|תורנ|מעוטר|מפואר/.test(s);
          const isRound = /עגול|מעוגל/.test(s);
          const isDashed = /מקווקו/.test(s);
          const isDotted = /מנוקד/.test(s);
          const bStyle = isDashed ? 'dashed' : (isDotted ? 'dotted' : (isDouble ? 'double' : 'solid'));
          if (/ציטוט/.test(s)) {
            cssParts.push('/*ai-quote*/.mc p.s-quote{border:' + (isDouble ? '3pt double ' : '1.2pt ' + bStyle + ' ') + col + '!important;padding:6pt 10pt!important;border-radius:' + (isRound ? '6pt' : '2pt') + '!important;background:#fafafa!important}/*/ai-quote*/');
            notes.push('נוספה מסגרת לציטוטים');
          } else if (/פסקא|פסקות|טקסט/.test(s) && !/עמוד|דף|כל\s*הספר/.test(s)) {
            cssParts.push('/*ai-para*/.mc p.s-body{border:' + (isDouble ? '2.5pt double ' : '1pt ' + bStyle + ' ') + col + '!important;padding:5pt 8pt!important;margin-bottom:6pt!important}/*/ai-para*/');
            notes.push('נוספה מסגרת לפסקאות');
          } else if (/כותרת|כותרות/.test(s) && !/עמוד|דף/.test(s)) {
            st.tst = isDouble ? 'dbox' : 'box';
            if (col !== '#1f2937' || isRound) {
              cssParts.push('/*ai-h1*/.mc p.s-title{border-color:' + col + '!important;' + (isRound ? 'border-radius:8pt!important;' : '') + '}/*/ai-h1*/');
            }
            notes.push(isDouble ? 'נוספה מסגרת כפולה לכותרות' : 'נוספה מסגרת לכותרות');
          } else {
            // Full page frame (default whenever user asks "עשה מסגרת" / "מסגרת לעמוד" / "מסגרת מסביב")
            const bw = isDouble ? '2.5pt' : '1.5pt';
            const inner = isDouble ? 'outline:0.75pt solid ' + col + ';outline-offset:-4.5pt;' : '';
            const rad = isRound ? 'border-radius:10pt;' : '';
            cssParts.push('/*ai-frame*/.page:not(.cvr)::after{content:"";position:absolute;inset:10pt;border:' + bw + ' ' + bStyle + ' ' + col + ';' + inner + rad + 'pointer-events:none;z-index:20}/*/ai-frame*/');
            notes.push(isDouble ? 'נוספה מסגרת כפולה לכל עמוד' : 'נוספה מסגרת לכל עמוד');
          }
        }

        // Page background color (cream/parchment/white)
        if (/רקע/.test(s) && !/כותרת|כותרות/.test(s)) {
          if (/שמנת|קרם|קלף|צהבהב|עתיק/.test(s)) {
            cssParts.push('/*ai-bg*/.page{background:#fdf8ec!important}/*/ai-bg*/');
            notes.push('רקע שמנת/קלף לדפים');
          } else if (/לבן|רגיל|בטל\s*רקע|הסר\s*רקע/.test(s)) {
            cssParts.push('/*ai-bg*/.page{background:#ffffff!important}/*/ai-bg*/');
            notes.push('רקע לבן לדפים');
          } else {
            const bgCol = detectHeColor(s);
            if (bgCol) {
              cssParts.push('/*ai-bg*/.page{background:' + bgCol + '14!important}/*/ai-bg*/');
              notes.push('עודכן צבע רקע הדפים');
            }
          }
        }

        // Heading / body text colors
        const cHit = detectHeColor(s);
        if (cHit && /צבע|בצבע|לצבוע|צבעוני|לכחול|לאדום|לזהב|לחום|לירוק|לבורדו|לאפור|לשחור|לסגול/.test(s) && !/מסגרת|רקע/.test(s)) {
          if (/כותרת|כותרות/.test(s)) {
            cssParts.push('/*ai-hcol*/.mc p.s-title,.mc p.s-sub{color:' + cHit + '!important}/*/ai-hcol*/');
            notes.push('עודכן צבע הכותרות');
          } else {
            cssParts.push('/*ai-tcol*/.mc p.s-body,.mc p.s-quote{color:' + cHit + '!important}/*/ai-tcol*/');
            notes.push('עודכן צבע הטקסט');
          }
        }

        if (!Object.keys(st).length && !cssParts.length) return null;
        return { note: notes.join(' • '), settings: st, ...(cssParts.length ? { css: cssParts.join('\n'), cssReplace } : {}) };
      }

      const CH_LABELS_HE = {
        fo: 'גופן', bs: 'גודל טקסט', bl: 'מרווח שורות', cols: 'מספר טורים', cg: 'רווח בין טורים',
        colBal: 'יישור טורים', ta: 'יישור טקסט', ind: 'כניסת שורה', indv: 'גודל כניסה',
        fwb: 'מילה ראשונה מודגשת', mt: 'שוליים עליונים', mb: 'שוליים תחתונים', ml: 'שוליים שמאליים',
        mr: 'שוליים ימניים', psz: 'גודל עמוד', noFront: 'ביטול שערים', cv: 'שער', pg: 'עמוד קרדיטים',
        dd: 'הקדשה', toc: 'תוכן עניינים', tst: 'עיצוב כותרת 1', sbs: 'עיצוב כותרת 2', chs: 'עיצוב כותרת 3',
        hs: 'סרגל עליון', rhStyle: 'סגנון כותרת רצה', nt: 'סגנון מספור', cn: 'עמוד חדש לכותרת 1',
        fnsz: 'גודל הערות שוליים', fnc: 'טורי הערות שוליים', fnal: 'יישור כותרת הערות',
        c1: 'שם הספר', c2: 'שורה שנייה לשם הספר', ca: 'שם המחבר', css: 'עיצוב CSS מותאם', content: 'תוכן הספר'
      };

      function applyLocalDesignAI(o) {
        if (!o || typeof o !== 'object') return [];
        // Merge settings from o.settings (or common alternative wrapper keys) PLUS any layout keys placed directly at top-level of o
        const st = {};
        for (const wrapKey of ['style', 'layout', 'config', 'updates', 'changes', 'design', 'settings']) {
          if (o[wrapKey] && typeof o[wrapKey] === 'object' && !Array.isArray(o[wrapKey])) {
            Object.assign(st, o[wrapKey]);
          }
        }
        const metaKeys = new Set(['note', 'answer', 'goto', 'css', 'content', 'settings', 'changes', 'config', 'style', 'layout', 'updates', 'design']);
        for (const k in o) {
          if (!metaKeys.has(k) && !(k in st) && o[k] !== undefined) {
            st[k] = o[k];
          }
        }

        const toNum = (v) => {
          if (typeof v === 'number' && !isNaN(v)) return v;
          if (typeof v === 'string') {
            const m = v.trim().match(/-?\d+(?:\.\d+)?/);
            if (m) return parseFloat(m[0]);
          }
          return null;
        };
        const toBool = (v) => {
          if (typeof v === 'boolean') return v;
          if (v === 1 || v === '1') return true;
          if (v === 0 || v === '0') return false;
          if (typeof v === 'string') {
            const s = v.trim().toLowerCase();
            if (['true', 'yes', 'on', 'כן'].includes(s)) return true;
            if (['false', 'no', 'off', 'לא'].includes(s)) return false;
          }
          return null;
        };

        // Normalize common English / camelCase / snake_case aliases that local models frequently output
        const aliasMap = [
          [['fontSize', 'font_size', 'bodySize', 'body_size', 'textSize', 'size'], 'bs'],
          [['lineHeight', 'line_height', 'leading'], 'bl'],
          [['columns', 'columnCount', 'column_count', 'numColumns', 'num_columns'], 'cols'],
          [['columnGap', 'column_gap'], 'cg'],
          [['balanceColumns', 'balance_columns', 'columnBalance', 'column_balance', 'alignColumns'], 'colBal'],
          [['textAlign', 'text_align', 'align', 'alignment'], 'ta'],
          [['marginTop', 'margin_top'], 'mt'],
          [['marginBottom', 'margin_bottom'], 'mb'],
          [['marginLeft', 'margin_left'], 'ml'],
          [['marginRight', 'margin_right'], 'mr'],
          [['pageSize', 'page_size'], 'psz'],
          [['removeCovers', 'cancelCovers', 'noCovers', 'noFrontMatter', 'no_front', 'no_covers', 'hideCovers'], 'noFront'],
          [['firstWordBold', 'boldFirstWord', 'first_word_bold'], 'fwb'],
          [['indent', 'firstLineIndent', 'first_line_indent'], 'ind'],
          [['indentSize', 'indentValue', 'indent_size'], 'indv'],
          [['headingStyle', 'heading1Style', 'titleStyle', 'title_style'], 'tst'],
          [['subHeadingStyle', 'heading2Style', 'subStyle', 'sub_style'], 'sbs'],
          [['heading3Style', 'chapterStyle'], 'chs'],
          [['headerStyle', 'runningHeaderStyle', 'running_header_style'], 'rhStyle'],
          [['footnoteSize', 'footnote_size'], 'fnsz'],
          [['footnoteColumns', 'footnote_columns'], 'fnc'],
          [['bookTitle', 'title'], 'c1'],
          [['author'], 'ca']
        ];
        for (const [alts, target] of aliasMap) {
          if (st[target] === undefined) {
            for (const a of alts) {
              if (st[a] !== undefined) { st[target] = st[a]; break; }
            }
          }
        }
        // Handle margins object or single number
        if (st.margins != null) {
          const mv = st.margins;
          if (typeof mv === 'number' || typeof mv === 'string') {
            const n = toNum(mv);
            if (n !== null) {
              if (st.mt === undefined) st.mt = n;
              if (st.mb === undefined) st.mb = n;
              if (st.ml === undefined) st.ml = n;
              if (st.mr === undefined) st.mr = n;
            }
          } else if (typeof mv === 'object') {
            if (st.mt === undefined && (mv.top != null || mv.t != null)) st.mt = mv.top ?? mv.t;
            if (st.mb === undefined && (mv.bottom != null || mv.b != null)) st.mb = mv.bottom ?? mv.b;
            if (st.ml === undefined && (mv.left != null || mv.l != null)) st.ml = mv.left ?? mv.l;
            if (st.mr === undefined && (mv.right != null || mv.r != null)) st.mr = mv.right ?? mv.r;
          }
        }
        // Normalize text alignment synonyms
        if (typeof st.ta === 'string') {
          const t = st.ta.trim().toLowerCase();
          if (t === 'right' || t === 'rtl') st.ta = 'start';
          else if (t === 'left') st.ta = 'end';
          else if (t === 'justified' || t === 'full') st.ta = 'justify';
          else st.ta = t;
        }
        // Normalize fonts from string, fo, or individual bodyFont/headFont/headerFont keys
        const rawFontStr = typeof st.fo === 'string'
          ? st.fo
          : (typeof st.font === 'string' ? st.font : (typeof st.fontFamily === 'string' ? st.fontFamily : (typeof st.font_family === 'string' ? st.font_family : '')));
        const foObj = (st.fo && typeof st.fo === 'object') ? Object.assign({}, st.fo) : {};
        if (rawFontStr) {
          const mf = mapLocalFontName(rawFontStr);
          if (mf) {
            if (!foObj.body) foObj.body = mf;
            if (!foObj.head) foObj.head = mf;
            if (!foObj.hdr) foObj.hdr = mf;
          }
        }
        const bFont = st.bodyFont || st.body_font;
        const hFont = st.headFont || st.head_font || st.headingFont || st.heading_font || st.titleFont || st.title_font;
        const rFont = st.headerFont || st.header_font || st.runningHeaderFont;
        if (typeof bFont === 'string' && bFont.trim()) foObj.body = bFont;
        if (typeof hFont === 'string' && hFont.trim()) foObj.head = hFont;
        if (typeof rFont === 'string' && rFont.trim()) foObj.hdr = rFont;
        const foClean = {};
        for (const role of ['body', 'head', 'hdr', 'em', 'cv']) {
          if (typeof foObj[role] === 'string' && foObj[role].trim()) {
            foClean[role] = mapLocalFontName(foObj[role]);
          }
        }
        if (Object.keys(foClean).length) st.fo = foClean;
        else delete st.fo;

        // Coerce numeric strings & units (e.g. "12pt", "18px") cleanly
        for (const nk of ['bs', 'bl', 'cols', 'cg', 'mt', 'mb', 'ml', 'mr', 'hto', 'hgap', 'indv', 'cmt', 'cmb', 'tmt', 'tmb', 'st', 'fnsz', 'fnc']) {
          if (st[nk] !== undefined && st[nk] !== null) {
            const n = toNum(st[nk]);
            if (n !== null) st[nk] = n;
          }
        }
        // If local model gave lineHeight as a multiplier like 1.5 instead of pt, convert to pt
        if (typeof st.bl === 'number' && st.bl > 0.8 && st.bl <= 3.2) {
          const refBs = (typeof st.bs === 'number' && st.bs >= 7 && st.bs <= 18) ? st.bs : (S.bs || 11.5);
          st.bl = Math.round(refBs * st.bl * 2) / 2;
        }
        // Coerce booleans cleanly
        for (const bk of ['noFront', 'colBal', 'fwb', 'ind', 'cn', 'cv', 'pg', 'dd', 'toc', 'h3t', 'multi', 'au', 'oc', 'op', 'ot', 'oe']) {
          if (st[bk] !== undefined) {
            const b = toBool(st[bk]);
            if (b !== null) st[bk] = b;
          }
        }

        const WEB_FONT_SET = new Set([
          'Frank Ruhl Libre', 'David Libre', 'Miriam Libre', 'Noto Serif Hebrew', 'Noto Rashi Hebrew',
          'Tinos', 'Bellefair', 'Suez One', 'Assistant', 'Heebo', 'Rubik', 'Bona Nova', 'Secular One'
        ]);
        const ensureWebFontsForState = () => {
          let loadedAny = false;
          for (const r of ['body', 'head', 'hdr', 'em', 'cv', 'ded', 'cred']) {
            const spec = S.fo && S.fo[r];
            if (!spec || typeof spec !== 'string') continue;
            const fname = spec.replace(/^[gs]:/, '').trim();
            if (!fname) continue;
            const toCheck = [fname];
            if (typeof resolveFontInfo === 'function') {
              try {
                const info = resolveFontInfo(fname);
                if (info && Array.isArray(info.chain)) toCheck.push(...info.chain);
              } catch (e) {}
            }
            for (const cand of toCheck) {
              if (WEB_FONT_SET.has(cand) && typeof ensureG === 'function') {
                try { ensureG(cand); loadedAny = true; } catch (e) {}
              }
            }
          }
          if (loadedAny && document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
              try { applyLook(); render(); } catch (e) {}
            });
          }
        };

        // Snapshot current state BEFORE applying so we detect ONLY real visual changes (no false positives!)
        const snapState = () => ({
          foBody: String((S.fo && S.fo.body) || ''),
          foHead: String((S.fo && S.fo.head) || ''),
          foHdr: String((S.fo && S.fo.hdr) || ''),
          bs: Number(S.bs) || 0,
          bl: Number(S.bl) || 0,
          cols: Number(S.cols) || 1,
          cg: Number(S.cg) || 0,
          colBal: S.colBal !== false,
          ta: String(S.ta || 'justify'),
          mt: S.mt ?? null, mb: S.mb ?? null, ml: S.ml ?? null, mr: S.mr ?? null,
          psz: String(S.psz || 'b5'),
          noFront: !!S.noFront,
          cv: !!S.cv, pg: !!S.pg, dd: !!S.dd, toc: !!S.toc,
          tst: String(S.tst || ''), sbs: String(S.sbs || ''), chs: String(S.chs || ''),
          hs: String(S.hs || 'rh'), rhStyle: String(S.rhStyle || ''),
          fwb: !!S.fwb, ind: S.ind !== false, indv: Number(S.indv) || 0,
          cn: !!S.cn, nt: String(S.nt || 'he'),
          fnsz: S.fnsz ?? '', fnc: String(S.fnc || ''), fnal: String(S.fnal || ''),
          c1: String(S.c1 || ''), c2: String(S.c2 || ''), ca: String(S.ca || ''),
          css: String(S.css || ''),
          htmlLen: (ed.innerHTML || '').length
        });
        const before = snapState();

        // Sync complementary font roles so body/heading font changes visibly affect the whole book
        if (st.fo && typeof st.fo === 'object') {
          if (st.fo.body && !st.fo.em) st.fo.em = st.fo.body;
          if (st.fo.head && !st.fo.cv) st.fo.cv = st.fo.head;
        }

        // Lift all artificial numeric clamps so AI can fulfill any creative layout/sizing request freely
        if (typeof SC === 'object' && SC && SC.n) {
          SC.n.bs = [4, 200];
          SC.n.bl = [4, 280];
          SC.n.cg = [0, 150];
          SC.n.indv = [0, 180];
          SC.n.tmt = [0, 250];
          SC.n.tmb = [0, 250];
          SC.n.cmt = [0, 250];
          SC.n.cmb = [0, 250];
        }
        if ($('bs') && Number($('bs').max || 0) < 200) $('bs').max = '200';
        if ($('bl') && Number($('bl').max || 0) < 280) $('bl').max = '280';
        if (typeof st.bs === 'number' && st.bs > before.bs && (st.bl == null || st.bl < st.bs * 1.15)) {
          st.bl = Math.min(280, Math.round(st.bs * 1.4 * 2) / 2);
        }

        // Merge custom CSS additively (replace tagged block if present, otherwise append) so adding a frame doesn't erase colors or vice versa
        const mergeCustomCss = (prevCss, newCss, replaceAll) => {
          const prev = String(prevCss || '').trim();
          const next = String(newCss || '').trim();
          if (replaceAll) return next;
          if (!next) return prev;
          if (!prev) return next;
          // If newCss contains tagged blocks like /*ai-frame*/.../*/ai-frame*/, update each tag cleanly in place
          let merged = prev;
          const tagRe = /\/\*(ai-[a-z0-9_-]+)\*\/[\s\S]*?\/\*\/\1\*\//g;
          let matchedTag = false;
          let m;
          while ((m = tagRe.exec(next)) !== null) {
            matchedTag = true;
            const tag = m[1];
            const block = m[0];
            const ex = new RegExp('\\/\\*' + tag + '\\*\\/[\\s\\S]*?\\/\\*\\/' + tag + '\\*\\/', 'g');
            if (ex.test(merged)) merged = merged.replace(ex, block);
            else merged = merged + '\n' + block;
          }
          if (matchedTag) return merged.trim();
          if (prev.includes(next)) return prev;
          return (prev + '\n' + next).slice(0, 12000);
        };

        const cloned = Object.assign({}, o, { settings: st });
        if (typeof o.css === 'string') {
          if (o.cssReplace) {
            cloned.css = o.css;
          } else if (o.css.trim()) {
            cloned.css = mergeCustomCss(S.css, o.css, false);
          } else {
            delete cloned.css; // empty "css":"" from LLM should NOT wipe existing custom CSS!
          }
        }

        const extraCh = [];
        const ch = applyAI(cloned);
        // Sync cover/dedication/credits heading font when head changed
        if (st.fo && st.fo.head && S.fo) {
          S.fo.ded = st.fo.head;
          S.fo.cred = st.fo.head;
        }
        // Apply extra V20 settings that core applyAI doesn't know about
        if (typeof st.noFront === 'boolean') {
          setNoFrontMatter(st.noFront, true);
          extraCh.push('noFront');
        }
        if (typeof st.colBal === 'boolean') {
          S.colBal = st.colBal;
          extraCh.push('colBal');
        }
        if (typeof st.psz === 'string' && ['a4', 'a5', 'b5'].includes(st.psz.toLowerCase())) {
          const pszEl = $('psz');
          if (pszEl) { pszEl.value = st.psz.toLowerCase(); if (typeof pszEl.onchange === 'function') pszEl.onchange(); }
          extraCh.push('psz');
        }
        if (typeof st.rhStyle === 'string' && ['daf', 'sl', 'bg', 'bc', 'orn', 'classic', 'modern', ''].includes(st.rhStyle)) {
          S.hs = 'rh';
          S.rhStyle = st.rhStyle;
          extraCh.push('rhStyle');
        }
        if (typeof st.fwb === 'boolean') { S.fwb = st.fwb; extraCh.push('fwb'); }
        if (typeof st.fnal === 'string' && ['right', 'center', 'left'].includes(st.fnal)) { S.fnal = st.fnal; extraCh.push('fnal'); }
        if (st.fnsz != null && !isNaN(+st.fnsz)) { S.fnsz = Math.max(4, Math.min(48, +st.fnsz)); extraCh.push('fnsz'); }
        if (st.fnc === 1 || st.fnc === 2 || st.fnc === '1' || st.fnc === '2') { S.fnc = String(st.fnc); extraCh.push('fnc'); }

        const after = snapState();
        const realCh = [];
        const details = [];
        const cleanF = (x) => String(x || '').replace(/^[gs]:/, '');
        if (before.foBody !== after.foBody || before.foHead !== after.foHead || before.foHdr !== after.foHdr) {
          realCh.push('fo');
          if (before.foBody !== after.foBody) details.push('גופן טקסט: ' + cleanF(before.foBody) + ' ← ' + cleanF(after.foBody));
          if (before.foHead !== after.foHead) details.push('גופן כותרות: ' + cleanF(before.foHead) + ' ← ' + cleanF(after.foHead));
          ensureWebFontsForState();
        }
        if (Math.abs(before.bs - after.bs) > 0.01) {
          realCh.push('bs');
          details.push('גודל טקסט: ' + Math.round(before.bs * 10) / 10 + 'pt ← ' + Math.round(after.bs * 10) / 10 + 'pt');
        }
        if (Math.abs(before.bl - after.bl) > 0.01) {
          realCh.push('bl');
          details.push('מרווח שורות: ' + Math.round(before.bl * 10) / 10 + 'pt ← ' + Math.round(after.bl * 10) / 10 + 'pt');
        }
        if (before.cols !== after.cols) { realCh.push('cols'); details.push('טורים: ' + before.cols + ' ← ' + after.cols); }
        if (before.colBal !== after.colBal) { realCh.push('colBal'); details.push('יישור טורים: ' + (after.colBal ? 'פעיל' : 'כבוי')); }
        if (before.ta !== after.ta) { realCh.push('ta'); details.push('יישור טקסט: ' + after.ta); }
        if (before.mt !== after.mt || before.mb !== after.mb || before.ml !== after.ml || before.mr !== after.mr) {
          realCh.push('mt');
          details.push('שוליים עודכנו (' + [after.mt, after.mb, after.mr, after.ml].map((v) => v == null ? 'ברירת מחדל' : v + 'pt').join(' / ') + ')');
        }
        if (before.psz !== after.psz) { realCh.push('psz'); details.push('גודל עמוד: ' + after.psz.toUpperCase()); }
        if (before.noFront !== after.noFront) { realCh.push('noFront'); details.push(after.noFront ? 'שערים בוטלו' : 'שערים הוחזרו'); }
        if (before.tst !== after.tst) { realCh.push('tst'); details.push('עיצוב כותרת 1 עודכן'); }
        if (before.sbs !== after.sbs) { realCh.push('sbs'); details.push('עיצוב כותרת 2 עודכן'); }
        if (before.chs !== after.chs) { realCh.push('chs'); details.push('עיצוב כותרת 3 עודכן'); }
        if (before.rhStyle !== after.rhStyle || before.hs !== after.hs) { realCh.push('rhStyle'); details.push('כותרת עליונה עודכנה'); }
        if (before.fwb !== after.fwb) { realCh.push('fwb'); details.push('מילה ראשונה מודגשת: ' + (after.fwb ? 'פעיל' : 'כבוי')); }
        if (before.ind !== after.ind || before.indv !== after.indv) { realCh.push('ind'); details.push('כניסת שורה עודכנה'); }
        if (before.cn !== after.cn) { realCh.push('cn'); details.push('עמוד חדש לכותרת 1: ' + (after.cn ? 'פעיל' : 'כבוי')); }
        if (before.nt !== after.nt) { realCh.push('nt'); details.push('מספור עמודים: ' + (after.nt === 'he' ? 'עברי' : 'ספרות')); }
        if (before.fnsz !== after.fnsz) { realCh.push('fnsz'); details.push('גודל הערות שוליים: ' + after.fnsz + 'pt'); }
        if (before.fnc !== after.fnc) { realCh.push('fnc'); details.push('טורי הערות שוליים: ' + after.fnc); }
        if (before.c1 !== after.c1 || before.c2 !== after.c2 || before.ca !== after.ca) { realCh.push('c1'); details.push('פרטי שער עודכנו'); }
        if (before.css !== after.css) { realCh.push('css'); details.push('עיצוב CSS מותאם עודכן'); }
        if (before.htmlLen !== after.htmlLen || ch.includes('content')) { realCh.push('content'); details.push('תוכן הספר עודכן'); }
        // Keep any other rare core keys that genuinely changed
        for (const k of [...ch, ...extraCh]) {
          if (!realCh.includes(k) && !(k in before) && k !== 'fo' && k !== 'mb' && k !== 'ml' && k !== 'mr') {
            realCh.push(k);
          }
        }

        if (realCh.length) {
          if (typeof buildFonts === 'function') buildFonts();
          setUI(); applyLook(); render(); sched(); commit();
        }
        return { ch: realCh, details };
      }

      async function runLocalDesignRequest(rq, includeContent, useGem, signal, onProgress) {
        if (typeof window.__isAiRequestInScope === 'function' && !window.__isAiRequestInScope(rq)) {
          const ref = window.__aiScopeRefusalMsg || 'אני עוזר AI ייעודי לעימוד, עיצוב ספרים, עריכת טקסט הספר והשימוש בתוכנה זו בלבד. אינני עונה על שאלות כלליות שאינן קשורות לעימוד או לעורך.';
          return { o: { answer: ref }, ch: [], summary: ref };
        }
        const M = marg();
        let o, modelName;
        if (useGem) {
          const pl = {
            request: rq,
            settings: Object.fromEntries(
              Object.entries(S)
                .filter(([k]) => k !== 'css' && k !== 'v2')
                .map(([k, v]) => (k === 'cf' ? [k, (v || []).map((f) => ({ k: f.k, n: f.n }))] : [k, v]))
            ),
            css: S.css || '',
            env: {
              pageWidthPt: PW, pageHeightPt: PH,
              margins: { top: M.t, bottom: M.b, left: M.l, right: M.r },
              defaultMargins: M.d, textWidthPt: M.w, textHeightPt: M.h, columnGapPt: M.cg
            }
          };
          if (includeContent) {
            pl.content = [...ed.children].map((p) => ({ s: (cur(p) || 's-body').slice(2), t: inl(p), w: p.classList.contains('w1') ? 1 : 0 }));
          }
          const keys = typeof gkeys === 'function' ? gkeys() : [];
          if (!keys.length) throw new Error('יש להזין מפתח Gemini (בכפתור «מפתחות API» למעלה) או לעבוד עם מודל מקומי.');
          onProgress('שולח ל-Gemini…');
          const r = await askGeminiMulti(keys, buildLocalDesignSystemPrompt(), JSON.stringify(pl), { signal, log: onProgress });
          o = r.o;
          modelName = 'Gemini: ' + r.model;
        } else {
          if (!state.model) {
            onProgress('מחפש מודלים בשרת המקומי…');
            await probeLocalServer(true);
            if (!state.model) throw new Error('לא נמצא מודל מקומי פעיל. ודאו ש-Ollama / LM Studio פועל ולחצו «בדוק וטען מודלים».');
          }
          // Send a short, natural prompt + compact active state so local 4K models respond fast and reliably
          let localUserPrompt =
            'בקשת המשתמש: ' + rq + '\n' +
            'מצב נוכחי: fo=' + JSON.stringify(S.fo || {}) +
            ', bs=' + S.bs + ', bl=' + S.bl + ', cols=' + S.cols +
            ', colBal=' + (S.colBal !== false) + ', ta=' + S.ta +
            ', mt=' + M.t + ', mb=' + M.b + ', ml=' + M.l + ', mr=' + M.r +
            ', psz=' + (S.psz || 'a5') + ', noFront=' + (!!S.noFront) +
            ', tst=' + (S.tst || '') + ', sbs=' + (S.sbs || '') + ', rhStyle=' + (S.rhStyle || '') + '\n' +
            'שנה רק את ההגדרות שהמשתמש ביקש (אל תחזור על ערכים זהים שלא השתנו).';
          if (includeContent) {
            const allParas = [...ed.children].map((p) => ({ s: (cur(p) || 's-body').slice(2), t: inl(p), w: p.classList.contains('w1') ? 1 : 0 }));
            const fullJson = JSON.stringify(allParas);
            if (fullJson.length > 2400) {
              throw new Error('תוכן הספר ארוך מדי לשליחה יחד עם בקשת עימוד במודל מקומי (מגבלת 4096 טוקנים). בטלו את הסימון «שלח גם את תוכן הספר» עבור שינויי עיצוב/עימוד, או עברו ללשונית «עריכת תוכן ושינוי לשון» שמחלקת את הספר אוטומטית לחלקים.');
            }
            localUserPrompt += '\ncontent=' + fullJson;
          }
          localUserPrompt += '\nהחזר JSON תקני אחד בלבד:';

          onProgress('מעבד בקשת עימוד מקומית עם ' + state.model + '…');
          let raw = await callLocalAI({
            system: buildLocalDesignSystemPromptCompact(),
            prompt: localUserPrompt,
            jsonMode: true,
            temperature: 0.1,
            maxTokens: includeContent ? 1200 : 768,
            signal
          });
          o = extractJsonObject(raw, true);
          // Retry once without Ollama format:"json" if the custom modelfile glitched under strict JSON grammar
          if (!o) {
            onProgress('מנסה פיענוח גמיש יותר עם ' + state.model + '…');
            const raw2 = await callLocalAI({
              system: buildLocalDesignSystemPromptCompact(),
              prompt: localUserPrompt,
              jsonMode: false,
              temperature: 0.1,
              maxTokens: includeContent ? 1200 : 768,
              signal
            });
            if (raw2 && raw2.trim()) raw = raw2;
            o = extractJsonObject(raw, true);
          }
          modelName = 'AI מקומי: ' + state.model;

          // If the local model replied in free Hebrew prose instead of JSON, seamlessly parse the typesetting command locally
          if (!o) {
            const fb = parseHebrewDesignFallback(rq, M);
            if (fb) {
              o = fb;
              modelName += ' + פיענוח עימוד אוטומטי';
            } else {
              o = { note: '', settings: {} };
            }
          }
        }
        let applied = applyLocalDesignAI(o);
        let ch = applied.ch;
        let details = applied.details;

        // If the local model echoed unchanged settings (zero real delta!), trigger deterministic Hebrew fallback so the request actually takes effect!
        if (!ch.length && !useGem && !(o && o.answer)) {
          const fb = parseHebrewDesignFallback(rq, M);
          if (fb) {
            applied = applyLocalDesignAI(fb);
            if (applied.ch.length) {
              ch = applied.ch;
              details = applied.details;
              o = fb;
              if (!modelName.includes('פיענוח')) modelName += ' + פיענוח עימוד אוטומטי';
            }
          }
        } else if (!useGem && /מסגרת|רקע|צבע|אפס\s*(?:את\s*)?(?:ה)?עיצוב/.test(rq) && !ch.includes('css') && !ch.includes('tst')) {
          // If the user explicitly asked for a frame/color/background and the local model forgot to emit CSS, supplement it cleanly
          const fb = parseHebrewDesignFallback(rq, M);
          if (fb && (fb.css !== undefined || (fb.settings && fb.settings.tst !== undefined))) {
            const sup = applyLocalDesignAI({ settings: fb.settings && fb.settings.tst !== undefined ? { tst: fb.settings.tst } : {}, css: fb.css, cssReplace: fb.cssReplace });
            if (sup.ch.length) {
              ch = [...new Set([...ch, ...sup.ch])];
              details = [...details, ...sup.details];
            }
          }
        }
        if (o && o.goto) goUI(String(o.goto));
        const chLabels = ch.map((k) => CH_LABELS_HE[k] || k);
        const summary =
          (o && o.answer ? o.answer + '\n\n' : '') +
          (o && o.note ? o.note + '\n' : '') +
          (ch.length
            ? (details.length ? details.map((d) => '• ' + d).join('\n') : 'שונה בהצלחה: ' + chLabels.join(', '))
            : (o && o.answer ? '' : 'לא בוצע שינוי בפועל. יש לנסח בקשה הקשורה לעימוד, עיצוב הספר, עריכת טקסט או שימוש בתפריטי העורך.')) +
          '\n(' + modelName + ')';
        return { o, ch, summary };
      }

      // Run either Design/Typesetting OR Text Editing inside the "AI מקומי" tab
      const locRunBtn = $('v20LocRun');
      const locStopBtn = $('v20LocStop');
      const locLog = (m) => { const el = $('v20LocLog'); if (el) el.textContent = m; };

      if (locStopBtn) {
        locStopBtn.onclick = () => { if (state.abort) state.abort.abort(); };
      }
      if (locRunBtn) {
        locRunBtn.onclick = async () => {
          const useGem = $('v20LocUseGemini') && $('v20LocUseGemini').checked;
          const inOz = !!(window.Otzaria && typeof window.Otzaria.call === 'function');
          if (useGem && inOz && window.__ozAiBlocked) {
            if (typeof window.showOtzariaBlockPopup === 'function') window.showOtzariaBlockPopup({ mode: 'ai' });
            return;
          }
          const outEl = $('v20LocOut');

          // ---- MODE A: DESIGN & TYPESETTING ----
          if (state.localMode === 'design') {
            const rq = ($('v20LocDesignReq') && $('v20LocDesignReq').value || '').trim();
            if (!rq) return locLog('יש לכתוב בקשת עיצוב או עימוד (או לבחור אחת מהבקשות המהירות למעלה).');
            state.abort = new AbortController();
            locRunBtn.disabled = true;
            if (locStopBtn) locStopBtn.disabled = false;
            const t0 = Date.now();
            try {
              const inc = !!($('v20LocDesignCont') && $('v20LocDesignCont').checked);
              const res = await runLocalDesignRequest(rq, inc, useGem, state.abort.signal, locLog);
              const secs = ((Date.now() - t0) / 1000).toFixed(1);
              if (outEl) outEl.value = res.summary;
              if (res.ch.length > 0) {
                locLog('הסתיים בתוך ' + secs + ' שנ׳. השינוי הוחל על הספר (ניתן לבטל ב«בטל שינוי אחרון»).');
              } else if (res.o && res.o.answer) {
                locLog('הסתיים בתוך ' + secs + ' שנ׳.');
              } else {
                locLog('המודל לא החזיר שינוי מזוהה (בתוך ' + secs + ' שנ׳). נסו לנסח בקשה ממוקדת יותר או לבחור מודל אחר.');
              }
            } catch (e) {
              if (useGem && inOz && window.__ozIsNetBlockErr && window.__ozIsNetBlockErr(e)) {
                window.__ozAiBlocked = true;
                if (typeof window.showOtzariaBlockPopup === 'function') window.showOtzariaBlockPopup({ mode: 'ai', errText: String(e && e.message || e) });
                locLog('ה-AI אינו זמין כרגע בתוך אוצריא.');
              } else if (e && (e.name === 'AbortError' || e.cancel)) {
                locLog('הפעולה הופסקה.');
              } else {
                const msg = String(e && e.message || e);
                if (/Failed to fetch|NetworkError/i.test(msg) && !useGem) {
                  locLog('לא ניתן להתחבר לשרת ה-AI המקומי (' + state.url + '). ודאו שיש מודל מקומי פעיל במחשב וש-OLLAMA_ORIGINS="*" מוגדר.');
                } else {
                  locLog('שגיאה: ' + msg);
                }
              }
            } finally {
              state.abort = null;
              locRunBtn.disabled = false;
              if (locStopBtn) locStopBtn.disabled = true;
            }
            return;
          }

          // ---- MODE B: TEXT EDITING & REPHRASING ----
          const srcText = ($('v20LocSrc') && $('v20LocSrc').value || '').trim();
          if (!srcText) return locLog('יש לטעון טקסט מהספר או להדביק קטע לעריכה.');
          const preset = PRESETS.find((p) => p.id === state.activePreset) || PRESETS[0];
          const extraInstr = ($('v20LocInstr') && $('v20LocInstr').value || '').trim();
          if (extraInstr && typeof window.__isAiRequestInScope === 'function' && !window.__isAiRequestInScope(extraInstr)) {
            const ref = window.__aiScopeRefusalMsg || 'אני עוזר AI ייעודי לעימוד, עיצוב ספרים, עריכת טקסט הספר והשימוש בתוכנה זו בלבד.';
            if (outEl) outEl.value = ref;
            return locLog(ref);
          }

          const sys =
            'אתה עורך לשוני ותורני מומחה בעברית לספרי קודש וספרי עיון. ' +
            'בצע אך ורק את משימת העריכה, הניקוד, הפיסוק, ההגהה או השכתוב המבוקשת על טקסט הספר שתקבל. ' +
            'אינך עונה על שאלות כלליות או בקשות שאינן קשורות לעריכת טקסט הספר או לעימוד; אם הטקסט או ההנחיה מבקשים שאלה כללית שאינה עריכת טקסט לספר, החזר אך ורק: "' + (window.__aiScopeRefusalMsg || 'אני עוזר AI ייעודי לעימוד, עיצוב ספרים, עריכת טקסט הספר והשימוש בתוכנה זו בלבד.') + '". ' +
            'החזר אך ורק את הטקסט הערוך עצמו בעברית — ללא הקדמה, ללא הסברים, ללא כותרות נוספות, ללא מירכאות עוטפות וללא תגיות Markdown. ' +
            'שמור על חלוקה לפסקאות באמצעות שורה ריקה בין פסקאות.';
          const taskHeader =
            'משימה: ' + preset.prompt +
            (extraInstr ? '\nהנחיה נוספת מהמשתמש: ' + extraInstr : '') +
            '\n\nהטקסט לעריכה:\n';

          if (!useGem && !state.model) {
            locLog('מחפש מודל מקומי במחשב…');
            await probeLocalServer(true);
            if (!state.model) {
              return locLog('לא נמצא מודל מקומי פעיל. ודאו ש-Ollama / LM Studio פועל ולחצו «בדוק וטען מודלים» (או סמנו למטה שימוש ב-Gemini).');
            }
          }

          state.abort = new AbortController();
          locRunBtn.disabled = true;
          if (locStopBtn) locStopBtn.disabled = false;
          if (outEl) outEl.value = '';
          const t0 = Date.now();

          try {
            const lp = getLoadProfile();
            const chunks = splitTextChunks(srcText, useGem ? 12000 : lp.chunkChars);
            const results = [];
            for (let i = 0; i < chunks.length; i++) {
              if (i > 0 && !useGem && lp.chunkPauseMs > 0) {
                await new Promise((r) => setTimeout(r, lp.chunkPauseMs));
                if (state.abort && state.abort.signal.aborted) throw Object.assign(new Error('Aborted'), { name: 'AbortError' });
              }
              const prefix = chunks.length > 1 ? 'חלק ' + (i + 1) + ' מתוך ' + chunks.length + ' — ' : '';
              if (useGem) {
                const keys = typeof gkeys === 'function' ? gkeys() : [];
                if (!keys.length) throw new Error('יש להזין מפתח Gemini (בכפתור «מפתחות API» למעלה) או לבטל את הסימון ולעבוד עם מודל מקומי.');
                locLog(prefix + 'שולח ל-Gemini…');
                const r = await askGeminiMulti(keys, sys, taskHeader + chunks[i], { text: 1, signal: state.abort.signal, log: (m) => locLog(prefix + m) });
                results.push(r.o);
                if (outEl) outEl.value = results.join('\n\n');
              } else {
                locLog(prefix + 'מעבד מקומית עם ' + state.model + '…');
                const resText = await callLocalAI({
                  system: sys,
                  prompt: taskHeader + chunks[i],
                  temperature: 0.25,
                  maxTokens: 1600,
                  signal: state.abort.signal,
                  onToken: (acc) => {
                    if (outEl) {
                      outEl.value = (results.length ? results.join('\n\n') + '\n\n' : '') + acc;
                      outEl.scrollTop = outEl.scrollHeight;
                    }
                  }
                });
                results.push(resText);
                if (outEl) outEl.value = results.join('\n\n');
              }
            }
            const secs = ((Date.now() - t0) / 1000).toFixed(1);
            locLog('הסתיים בהצלחה בתוך ' + secs + ' שנ׳ (' + (useGem ? 'Gemini' : 'מקומי: ' + state.model) + '). בדקו את התוצאה ולחצו «החלף בספר».');
          } catch (e) {
            if (useGem && inOz && window.__ozIsNetBlockErr && window.__ozIsNetBlockErr(e)) {
              window.__ozAiBlocked = true;
              if (typeof window.showOtzariaBlockPopup === 'function') window.showOtzariaBlockPopup({ mode: 'ai', errText: String(e && e.message || e) });
              locLog('ה-AI אינו זמין כרגע בתוך אוצריא.');
            } else if (e && (e.name === 'AbortError' || e.cancel)) {
              locLog('העריכה הופסקה.');
            } else {
              const msg = String(e && e.message || e);
              if (/Failed to fetch|NetworkError/i.test(msg) && !useGem) {
                locLog('לא ניתן להתחבר לשרת ה-AI המקומי (' + state.url + '). ודאו שיש מודל מקומי פעיל במחשב וש-OLLAMA_ORIGINS="*" מוגדר.');
              } else {
                locLog('שגיאה: ' + msg);
              }
            }
          } finally {
            state.abort = null;
            locRunBtn.disabled = false;
            if (locStopBtn) locStopBtn.disabled = true;
          }
        };
      }

      // Applying Edited Text back into the book cleanly with full Undo
      function textToParagraphsHtml(text, preserveClasses) {
        const blocks = String(text || '').split(/\n\s*\n/).map((b) => b.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
        return blocks.map((b, i) => {
          const cls = (preserveClasses && preserveClasses[i]) ? preserveClasses[i] : 's-body';
          return '<p class="' + esc(cls) + '">' + esc(b) + '</p>';
        }).join('');
      }

      if ($('v20LocApplyReplace')) {
        $('v20LocApplyReplace').onclick = () => {
          const txt = ($('v20LocOut') && $('v20LocOut').value || '').trim();
          if (!txt) return locLog('אין עדיין טקסט ערוך להחלה.');
          commit();
          undoSt = { S: JSON.stringify(S), html: ed.innerHTML };

          if (state.loadedMode === 'range' && state.loadedRange && ed.contains(state.loadedRange.commonAncestorContainer)) {
            const blocks = txt.split(/\n\s*\n/).map((b) => b.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
            const r = state.loadedRange;
            if (blocks.length === 1) {
              r.deleteContents();
              r.insertNode(document.createTextNode(blocks[0]));
              v2Commit();
              state.loadedMode = 'free';
              state.loadedRange = null;
              return locLog('הטקסט המסומן הוחלף בספר בהצלחה (ניתן לבטל בלחיצה על «בטל שינוי אחרון»).');
            }
          }

          if ((state.loadedMode === 'paras' || state.loadedMode === 'all') && state.loadedParaRange) {
            const paras = [...ed.children].filter((n) => n.tagName === 'P');
            const { startIdx, endIdx, classes } = state.loadedParaRange;
            if (state.loadedMode === 'all') {
              ed.innerHTML = clean(textToParagraphsHtml(txt, classes));
              v2Commit();
              return locLog('כל טקסט הספר עודכן בגרסה הערוכה (ניתן לבטל ב«בטל שינוי אחרון»).');
            }
            if (startIdx >= 0 && startIdx < paras.length) {
              const target = paras[startIdx];
              const html = textToParagraphsHtml(txt, classes);
              target.insertAdjacentHTML('beforebegin', html);
              for (let i = startIdx; i <= Math.min(endIdx, paras.length - 1); i++) {
                paras[i].remove();
              }
              v2Commit();
              state.loadedMode = 'free';
              state.loadedParaRange = null;
              return locLog('הפסקאות שנבחרו הוחלפו בספר בהצלחה.');
            }
          }

          // Fallback: insert at caret if user pasted custom text
          try {
            v2InsertAtCaret(textToParagraphsHtml(txt));
            locLog('הטקסט הערוך הוכנס לספר במיקום הסמן.');
          } catch (e) {
            ed.insertAdjacentHTML('beforeend', textToParagraphsHtml(txt));
            v2Commit();
            locLog('הטקסט הערוך נוסף בסוף הספר.');
          }
        };
      }
      if ($('v20LocApplyInsert')) {
        $('v20LocApplyInsert').onclick = () => {
          const txt = ($('v20LocOut') && $('v20LocOut').value || '').trim();
          if (!txt) return locLog('אין טקסט להוספה.');
          commit();
          undoSt = { S: JSON.stringify(S), html: ed.innerHTML };
          try { v2InsertAtCaret(textToParagraphsHtml(txt)); locLog('הטקסט נוסף לספר במיקום הסמן.'); }
          catch (e) { locLog('ההוספה נכשלה: ' + e.message); }
        };
      }
      if ($('v20LocApplyEnd')) {
        $('v20LocApplyEnd').onclick = () => {
          const txt = ($('v20LocOut') && $('v20LocOut').value || '').trim();
          if (!txt) return locLog('אין טקסט להוספה.');
          commit();
          undoSt = { S: JSON.stringify(S), html: ed.innerHTML };
          ed.insertAdjacentHTML('beforeend', textToParagraphsHtml(txt));
          v2Commit();
          locLog('הטקסט נוסף בסוף הספר.');
        };
      }
      if ($('v20LocCopy')) {
        $('v20LocCopy').onclick = async () => {
          const txt = ($('v20LocOut') && $('v20LocOut').value) || '';
          if (!txt) return locLog('אין טקסט להעתקה.');
          try { await navigator.clipboard.writeText(txt); } catch (e) { $('v20LocOut').select(); document.execCommand('copy'); }
          locLog('הטקסט הערוך הועתק ללוח.');
        };
      }
      if ($('v20LocUndo')) {
        $('v20LocUndo').onclick = () => {
          if (!undoSt) return locLog('אין שינוי לביטול.');
          Object.assign(S, JSON.parse(undoSt.S));
          ed.innerHTML = undoSt.html;
          undoSt = null;
          setUI(); render(); sched(); commit();
          locLog('השינוי האחרון בוטל והטקסט שוחזר.');
        };
      }

      // 4. Hook existing #gsend ("עיצוב ועריכה") so when Local AI engine is active it runs via Ollama/LM Studio!
      const gsendBtn = $('gsend');
      if (gsendBtn && !gsendBtn.dataset.v23Loc) {
        gsendBtn.dataset.v23Loc = '1';
        const origGsend = gsendBtn.onclick;
        gsendBtn.onclick = async function () {
          if (state.engine !== 'local') {
            return origGsend ? origGsend.apply(this, arguments) : undefined;
          }
          const rq = ($('greq') && $('greq').value || '').trim();
          if (!rq) return glog('יש לכתוב בקשה');
          gsendBtn.disabled = true;
          try {
            const inc = !!($('gcont') && $('gcont').checked);
            const res = await runLocalDesignRequest(rq, inc, false, undefined, glog);
            glog(res.summary);
          } catch (e) {
            const msg = String(e && e.message || e);
            if (/Failed to fetch|NetworkError/i.test(msg)) {
              glog('שגיאת חיבור ל-AI מקומי (' + state.url + '). ודאו שיש מודל מקומי פעיל במחשב ושהוגדר OLLAMA_ORIGINS="*".');
            } else {
              glog('שגיאה: ' + msg);
            }
          } finally {
            gsendBtn.disabled = false;
          }
        };
      }

      // 5. Hook existing OCR (#ogo) so vision models in Ollama (gemma3, llama3.2-vision, qwen2.5vl) also work locally!
      const ogoBtn = $('ogo');
      if (ogoBtn && !ogoBtn.dataset.v23Loc) {
        ogoBtn.dataset.v23Loc = '1';
        const origOgo = ogoBtn.onclick;
        let ocrLocalFiles = [];
        const ofileEl = $('ofile');
        const oclearEl = $('oclear');
        if (ofileEl) {
          ofileEl.addEventListener('change', () => {
            if (ofileEl.files && ofileEl.files.length) ocrLocalFiles = ocrLocalFiles.concat([...ofileEl.files]);
          }, true);
        }
        if (oclearEl) {
          oclearEl.addEventListener('click', () => { ocrLocalFiles = []; }, true);
        }
        ogoBtn.onclick = async function () {
          if (state.engine !== 'local') {
            return origOgo ? origOgo.apply(this, arguments) : undefined;
          }
          const ologEl = $('olog');
          const setOlog = (m) => { if (ologEl) ologEl.textContent = m; };
          if (!ocrLocalFiles.length) return setOlog('יש לצרף תמונה לפענוח.');
          if (!state.model) {
            await probeLocalServer(true);
            if (!state.model) return setOlog('לא נבחר מודל מקומי (לפענוח תמונות נדרש מודל Vision כמו gemma3 או llama3.2-vision).');
          }
          const toB64 = (f) => new Promise((res, rej) => {
            const fr = new FileReader();
            fr.onload = () => res(String(fr.result).split(',')[1]);
            fr.onerror = () => rej(new Error('קריאת התמונה נכשלה'));
            fr.readAsDataURL(f);
          });
          ogoBtn.disabled = true;
          const ab = new AbortController();
          if ($('ocancel')) { $('ocancel').disabled = false; $('ocancel').onclick = () => ab.abort(); }
          $('oout').value = '';
          const note = ($('onote') && $('onote').value || '').trim();
          const hand = $('ohand') && $('ohand').checked;
          const sys = 'אתה מומחה לפענוח טקסט עברי מתמונות לצורך הזנתו לספר בעורך, כולל כתב יד וכתב רש״י. העתק את הטקסט שבתמונה בנאמנות מלאה, בלי לסכם ובלי להוסיף הסברים. התייחס להערות המשתמש רק כהנחיות לפענוח/סינון הטקסט שבתמונה (כגון הסרת כותרת עליונה), ואל תענה על שאלות כלליות. החזר את הטקסט בלבד.';
          const out = [];
          try {
            for (let i = 0; i < ocrLocalFiles.length; i++) {
              const head = 'תמונה ' + (i + 1) + ' מתוך ' + ocrLocalFiles.length + '. ';
              setOlog(head + 'מפענח מקומית עם ' + state.model + '…');
              const b64 = await toB64(ocrLocalFiles[i]);
              const pr = 'פענח את הטקסט העברי שבתמונה.' + (hand ? '\nהכתב הוא כתב יד.' : '') + (note ? '\nהערות: ' + note : '');
              const txt = await callLocalAI({ system: sys, prompt: pr, images: [b64], temperature: 0.1, signal: ab.signal });
              out.push(txt);
              $('oout').value = out.join('\n\n');
            }
            setOlog('הסתיים (AI מקומי: ' + state.model + '). כדאי לעבור על הטקסט לפני ההוספה לספר.');
          } catch (e) {
            setOlog(e && e.name === 'AbortError' ? 'הפענוח בוטל' : 'שגיאה: ' + (e && e.message || e));
          } finally {
            ogoBtn.disabled = false;
            if ($('ocancel')) $('ocancel').disabled = true;
          }
        };
      }

      // Silently probe localhost when user clicks the "עוזר AI" tab for the first time
      let probedOnce = false;
      document.addEventListener('click', (e) => {
        if (probedOnce) return;
        const btn = e.target && e.target.closest && e.target.closest('[data-p="a"], #rp-ai, #aiSparkBtn, #topbar .rt');
        if (btn && (btn.matches('[data-p="a"], #rp-ai, #aiSparkBtn') || /עוזר\s*AI/i.test(btn.textContent || ''))) {
          probedOnce = true;
          probeLocalServer(true);
        }
      });

      syncLocalUI();
    })();

    // If user manually turns any cover/TOC checkbox back on, exit noFront mode cleanly
    ['cv', 'pg', 'dd', 'v2toc'].forEach((id) => {
      const el = $(id);
      if (el && !el.dataset.v20nf) {
        el.dataset.v20nf = '1';
        el.addEventListener('change', () => {
          if (el.checked && S.noFront) {
            S.noFront = false;
            syncV20UI();
          }
        });
      }
    });

    // E. Page Frame, Optional Footer & One-Click Cancel All Covers inside Page Setup (#gps)
    const gps = $('gps');
    if (gps && !$('v20PfrStyle')) {
      const pfrCard = document.createElement('div');
      pfrCard.className = 'v2-card';
      pfrCard.style.marginTop = '8px';
      pfrCard.innerHTML =
        '<h4>מסגרת לעמוד (מסביב לכל עמוד בספר)</h4>' +
        '<div class="grid2">' +
        '  <label class="f">סגנון מסגרת' +
        '    <select id="v20PfrStyle">' +
        '      <option value="none">ללא מסגרת</option>' +
        '      <option value="solid">קו דק קלאסי</option>' +
        '      <option value="thick">קו עבה מודגש</option>' +
        '      <option value="double">מסגרת כפולה תורנית (מומלץ)</option>' +
        '      <option value="double-round">מסגרת כפולה עם פינות מעוגלות</option>' +
        '      <option value="dashed">מסגרת מקווקוות</option>' +
        '      <option value="dotted">מסגרת מנוקדת</option>' +
        '    </select>' +
        '  </label>' +
        '  <label class="f">מרווח משולי הדף' +
        '    <select id="v20PfrInset">' +
        '      <option value="8">צמוד לשולי הדף (8pt)</option>' +
        '      <option value="10">רגיל — מומלץ (10pt)</option>' +
        '      <option value="14">מרווח יותר (14pt)</option>' +
        '    </select>' +
        '  </label>' +
        '</div>' +
        '<div class="frow" style="margin-top:6px;align-items:center;gap:8px;flex-wrap:wrap">' +
        '  <label class="f" style="min-width:130px;margin:0">צבע המסגרת<input type="color" id="v20PfrColor" value="#1f2937"></label>' +
        '  <button type="button" class="btn" id="v20PfrColorReset" style="margin-top:14px">צבע כהה רגיל</button>' +
        '  <label class="chk" style="margin-top:14px"><input type="checkbox" id="v20PfrCovers"> החל גם על עמודי שער והסכמות</label>' +
        '</div>' +
        '<hr style="border:0;border-top:1px solid var(--bd);margin:10px 0 8px">' +
        '<div style="font-weight:700;font-size:.86rem;margin-bottom:6px">או ייבוא מסגרת תמונה מותאמת אישית מהמחשב (PNG / SVG / JPG):</div>' +
        '<div class="frow" style="gap:6px;flex-wrap:wrap;align-items:center">' +
        '  <button type="button" class="btn pri" id="v20PfrImgBtn">🖼 ייבא מסגרת מהמחשב</button>' +
        '  <button type="button" class="btn" id="v20PfrImgClear">הסר מסגרת תמונה</button>' +
        '  <label class="f" style="min-width:120px;margin:0">שקיפות' +
        '    <select id="v20PfrImgOp"><option value="1">מלאה (100%)</option><option value="0.8">80%</option><option value="0.6">60%</option><option value="0.4">עדינה (40%)</option></select>' +
        '  </label>' +
        '</div>' +
        '<div id="v20PfrImgPrev" class="hint" style="margin-top:4px"></div>' +
        '<p class="hint" style="margin-top:4px">המסגרת ממוקמת אוטומטית מחוץ לכותרת העליונה ולטקסט כך שלא תיווצר חפיפה, ונשמרת גם בייצוא ל-PDF.</p>';
      gps.appendChild(pfrCard);

      const applyGalleryPageFrame = () => {
        const style = ($('v20PfrStyle') && $('v20PfrStyle').value) || 'none';
        const col = ($('v20PfrColor') && $('v20PfrColor').value) || '#1f2937';
        const insetNum = Math.max(6, Math.min(18, parseFloat(($('v20PfrInset') && $('v20PfrInset').value) || '10') || 10));
        const incCovers = !!($('v20PfrCovers') && $('v20PfrCovers').checked);
        S.pfrStyle = style;
        S.pfrColor = col;
        S.pfrInset = insetNum;
        S.pfrCovers = incCovers;

        // Strip previous /*ai-frame*/ or standalone .page::after frame rule without touching unrelated custom CSS
        const baseCss = String(S.css || '')
          .replace(/\/\*ai-frame\*\/[\s\S]*?\/\*\/ai-frame\*\//g, '')
          .replace(/\.page(?::not\([^)]+\))*::after\s*\{[^}]*\}/g, '')
          .trim();

        if (style === 'none') {
          S.css = baseCss;
        } else {
          const sel = incCovers ? '.page::after' : '.page:not(.cvr)::after';
          let rule = '';
          if (style === 'solid') {
            rule = 'border:1.2pt solid ' + col + ';';
          } else if (style === 'thick') {
            rule = 'border:2.2pt solid ' + col + ';';
          } else if (style === 'double') {
            rule = 'border:2.5pt double ' + col + ';outline:0.75pt solid ' + col + ';outline-offset:-4.5pt;';
          } else if (style === 'double-round') {
            rule = 'border:2.5pt double ' + col + ';outline:0.75pt solid ' + col + ';outline-offset:-4.5pt;border-radius:10pt;';
          } else if (style === 'dashed') {
            rule = 'border:1.5pt dashed ' + col + ';';
          } else if (style === 'dotted') {
            rule = 'border:1.8pt dotted ' + col + ';';
          }
          const block = '/*ai-frame*/' + sel + '{content:"";position:absolute;inset:' + insetNum + 'pt;' + rule + 'pointer-events:none;z-index:20}/*/ai-frame*/';
          S.css = baseCss ? (baseCss + '\n' + block) : block;
        }
        applyLook();
        render();
        sched();
        commit();
      };

      $('v20PfrStyle').onchange = applyGalleryPageFrame;
      $('v20PfrInset').onchange = applyGalleryPageFrame;
      $('v20PfrColor').oninput = applyGalleryPageFrame;
      $('v20PfrCovers').onchange = applyGalleryPageFrame;
      $('v20PfrColorReset').onclick = () => {
        $('v20PfrColor').value = '#1f2937';
        applyGalleryPageFrame();
      };
      $('v20PfrImgBtn').onclick = async () => {
        try {
          const url = await pickImageDataUrl(1800);
          if (!url) return;
          commit();
          S.pfrImg = url;
          syncV20UI();
          applyLook();
          render();
          sched();
          commit();
          say('תמונת המסגרת לעמוד יובאה בהצלחה!');
        } catch (err) {
          say('שגיאה בייבוא המסגרת: ' + (err && err.message || err));
        }
      };
      $('v20PfrImgClear').onclick = () => {
        if (!S.pfrImg) return;
        commit();
        S.pfrImg = '';
        syncV20UI();
        applyLook();
        render();
        sched();
        commit();
        say('תמונת המסגרת הוסרה.');
      };
      $('v20PfrImgOp').onchange = () => {
        S.pfrImgOp = parseFloat($('v20PfrImgOp').value) || 1;
        render();
        sched();
      };
    }
    // Part 5.3a: 'פתיחת הספר — ביטול שערים בלחיצה אחת' UI removed (S.noFront & setNoFrontMatter kept intact for backward compatibility)
    if (gps && !$('ftrR')) {
      const ftrBox = document.createElement('div');
      ftrBox.className = 'v2-card';
      ftrBox.style.marginTop = '8px';
      ftrBox.innerHTML =
        '<h4>כותרת תחתונה (פוטר — אופציונלי בכל עמוד)</h4>' +
        '<div class="grid2">' +
        '  <label class="f">טקסט ימני (תומך ב-{pg} למספר עמוד)<input id="ftrR" dir="rtl" placeholder="לדוגמה: שם הספר (עמוד {pg})"></label>' +
        '  <label class="f">טקסט שמאלי<input id="ftrL" dir="rtl" placeholder="לדוגמה: מהדורה ראשונה"></label>' +
        '</div>';
      gps.appendChild(ftrBox);
      $('ftrR').oninput = () => { S.ftrR = $('ftrR').value; sched(); };
      $('ftrL').oninput = () => { S.ftrL = $('ftrL').value; sched(); };
    }

    // F. Distinct Templates (tm1-tm4, kuntres_iyun) + Quick Styles (halacha, mussar, chabura, likutim, chassidus)
    //    Each with genuinely distinct fonts, sizes, margins, headers, titles, and generic sample text (no book names)
    const TEMPLATE_SAMPLES = {
      tm1: {
        l1: 'ספר',
        l2: 'ההלכה',
        st: 1,
        html:
          '<p class="s-title">פרק א</p>' +
          '<p class="s-sub">דיני הספירה והברכה</p>' +
          '<p class="s-body">יסוד הדין כאשר דילג יום אחד מן הספירה ונחלקו בו הראשונים לשלוש דרכים. א. כל הימים נחשבים מצוה אחת מתמשכת. ב. כל יום הוא מצוה בפני עצמו, אלא שדין תמימות נאמר לעיכובא. ג. עיקר המושג של ספירה הוא מנייה רצופה ללא הפסק בינתיים.<sup class="fnref" data-fn="1">א.</sup></p>' +
          '<p class="s-label">דין הברכות הקודמות</p>' +
          '<p class="s-body">ב. יש אומרים שאם הפסיק באמצע הספירה התברר למפרע על הברכות שקדמו, ויש אומרים שמכיון שבשעת הברכה היה מחויב בה כדין, לא נתבטלו הברכות הראשונות.<sup class="fnref" data-fn="2">ב.</sup></p>',
        fns: {
          '1': 'עיין בדברי הראשונים שכתבו שכל יום ויום הוא מצוה בפני עצמו, ואם חיסר אחד מהם חיסר מצות אותו היום ואינו מפסיד את שאר הימים.\n## ביאור הדעות\nובביאור שיטת המחמירים נראה שמכיון שנאמר תמימות תהיינה, התמימות היא תנאי בעצם קיום המצוה.',
          '2': 'עיין בפוסקים בסימן תפט ובנושאי כליהם.\n## סיכום השיטות\nולמעשה נהגו להמשיך ולספור בשאר הימים בלא ברכה כדי לצאת ידי חובת כל הדעות.'
        }
      },
      tm2: {
        l1: 'קובץ',
        l2: 'העיון',
        st: 1,
        html:
          '<p class="s-label w1">שם המחבר</p>' +
          '<p class="s-title">בענין גדר איסור בישול בשר בחלב</p>' +
          '<p class="s-body">יש לדון בכמה אופנים אם יש בהם איסור תורה של בישול בשר בחלב כאשר אין כוונה לאכילה כלל.</p>' +
          '<p class="s-body">א. כאשר משליכים שאריות של בשר וחלב לתוך אש כדי לכלותן מן העולם, האם עצם ההרתחה בשעת השריפה נחשבת מעשה בישול.</p>' +
          '<p class="s-body">ב. וכן יש לדון במי שמחתה באש וממהר את ההתבשלות, שהפוסקים כתבו שאסור לחתות תחת קדירה המונחת על האש משום איסור בישול.</p>' +
          '<p class="s-body">והנה יש מקום לומר שבכל אופנים אלו אין כאן תוצאה של מאכל מבושל לפנינו, שהרי הכל נשרף וכלה מן העולם, וכן במים ההולכים לאיבוד <u>[וכן מצוי בשטיפת כלים ובגדים]</u>.</p>' +
          '<p class="s-body">ויש שתי דרכים לבאר את יסוד ההיתר בזה: האחת, שלא אסרה תורה לבשל אלא בדרך העלולה להביא לידי אכילה, והשנית, שמעשה שמטרתו כילוי ואיבוד אינו קרוי בישול כלל <u>(עיין בפוסקים)</u>.</p>',
        fns: {}
      },
      tm3: {
        l1: 'מערכות',
        l2: 'וביאורים',
        st: 1,
        html:
          '<p class="s-title">גדר ההזכרות המעכבות בתפילה</p>' +
          '<p class="s-body">והנה אחר שהתבאר יסוד מחלוקת הראשונים בענין הזכרת המאורע בתפילה, יש לעיין במה שנפסק להלכה <u>(בסימן קכ״ד)</u> במי ששכח ולא הזכיר יעלה ויבוא בראש חודש או בחולו של מועד, שיכוון דעתו וישמע משליח ציבור כל התפילה מראש ועד סוף.<sup class="fnref" data-fn="1">א</sup></p>' +
          '<p class="s-body">ועוד הקשו האחרונים על מה שכתבו הפוסקים <u>(בסימן תכ״ב)</u> שבספק אם הזכיר אינו צריך לחזור, וביארו המפרשים שדווקא במקום שיש חזקה שלא הזכיר חוזר, אבל בספק שקול אינו חוזר.</p>' +
          '<p class="s-body">ואף אותם אחרונים שנקטו להלכה שספק בהזכרה מחייב חזרה <u>(משום שרגילותו של אדם להתפלל כבשאר ימות החול)</u>, מודים הם שבספק שקול גמור אין לחזור ולהתפלל מספק.</p>' +
          '<p class="s-body">ודוגמה לדבר מצינו בדין כוונה בברכת אבות, שמעיקר הדין מעכבת היא, ומכל מקום בזמן הזה אין חוזרים <u>[להתפלל שנית]</u> משום חשש שגם בפעם השנייה לא יכוון כראוי.</p>',
        fns: {
          '1': 'אמנם יש לדון בחידוש זה של שומע כעונה בחלק מן הברכות, שכל הנידון בתשובות האחרונים הוא בחלוקת ברכה אחת לשניים — חצייה באמירה וחצייה בשמיעה — מה שאין כן כאן שכל ברכה בפני עצמה נשמעת בשלמותה.'
        }
      },
      tm4: {
        l1: 'שיעורי',
        l2: 'חבורה',
        st: 1,
        html:
          '<p class="s-title">סימן א׳ · סעיף א׳</p>' +
          '<p class="s-sub">גדר בנין וסתירה בכלים ובהסרת צירים</p>' +
          '<p class="s-body">נפסק בשולחן ערוך שפותחת של עץ ושל מתכת אסור להפקיע ולשבר בשבת, משום שגם בכלים שייך בנין גמור וסתירה גמורה. ומטעם זה נחלקו הראשונים אם מותר להסיר את הצירים שבאחורי התיבה כאשר אבד המפתח <u>(עיין בראשונים בשבת)</u>.</p>' +
          '<p class="s-body">ומקור המחלוקת הוא בדברי הראשונים בעירובין ובשבת, שיש מן הראשונים שהתירו להסיר צירים אלו משום שזו סתירה גרועה מאחר שאין שוברים דבר, ויש שאסרו מן הגמרא שאין מחזירין דלת של תיבה גזירה שמא יתקע.</p>' +
          '<p class="s-body">וביארו נושאי הכלים שהחולקים נחלקו בהבנת הגזירה שמא יתקע: למאן דאסר, עצם השמת הצירים היא בנין גמור וממילא גם הסרתם היא סתירה גמורה, ולמאן דמתיר, הגזירה אינה אלא על תקיעה בחוזק.</p>' +
          '<p class="s-body">וצריך ביאור, כיון שהצירים כבר מחוברים בדלת עצמה, מהו איסור התורה שבהחזרתה ובנטילתה, ונראה לומר שחיבור הדלת אל גוף התיבה משלים את צורת הכלי.</p>',
        fns: {}
      }
    };

    function isEditorEmpty() {
      const ps = [...ed.querySelectorAll('p')];
      if (!ps.length) return true;
      if (ps.length === 1 && !ps[0].textContent.trim() && !ps[0].querySelector('img,sup')) return true;
      return !ed.textContent.trim() && !ed.querySelector('img,sup');
    }

    function loadTemplateSample(key, force) {
      const smp = TEMPLATE_SAMPLES[key];
      if (!smp) return false;
      if (!force && !isEditorEmpty()) return false;
      S.l1 = smp.l1;
      S.l2 = smp.l2;
      S.c1 = smp.l1;
      S.c2 = smp.l2;
      S.st = smp.st || 1;
      S.fns = Object.assign({}, smp.fns || {});
      S.fnb = {};
      ed.innerHTML = smp.html;
      syncAllFnSupMarkers(ed);
      refreshFnList();
      return true;
    }

    const bk = $('bktype');
    if (bk) {
      const origOnchange = bk.onchange;
      bk.onchange = function () {
        const v = bk.value;
        if (!v) return;
        if (v.startsWith('theme:')) {
          const tid = v.slice(6);
          if (window.__v25ThemeEngine && typeof window.__v25ThemeEngine.applyThemeById === 'function') {
            window.__v25ThemeEngine.applyThemeById(tid);
          }
          return;
        }
        if (S && S.activeThemeId) S.activeThemeId = '';
        const setM = (m) => {
          const a = (typeof MP !== 'undefined' && MP[m]) || [70, 73.6, 76.4, 77.4];
          ['mt', 'mb', 'ml', 'mr'].forEach((k, i) => { S[k] = a[i]; });
          S.hto = null;
          S.hgap = null;
        };

        if (v === 'tm1' || v === 'tm2' || v === 'tm3' || v === 'tm4') {
          commit();
          const COMMON = {
            bktype: v,
            psz: 'b5',
            hs: 'rh',
            hct: 'alt',
            hrl: '',
            hr: '',
            hl: '',
            hbar: true,
            nt: 'he',
            cn: false,
            ta: 'justify',
            ind: false,
            lcb: false,
            colBal: true,
            tst: '',
            ht: 'bold',
            sbs: '',
            hb: 'plain',
            chs: '',
            hc: 'plain',
            oc: false,
            op: false,
            oh: false,
            ot: false,
            oe: false,
            cv: false,
            pg: false,
            dd: false,
            ddn: 0,
            toc: false,
            noFront: true,
            rshf: 'Noto Rashi Hebrew',
            rshSize: 9,
            fnbm: 'heb',
            fnbs: 'paren',
            fnat: '',
            fnbt: '',
            fnal: 'center'
          };

          let foPair = {
            body: 's:Frank Ruhl Libre',
            head: 's:Frank Ruhl Libre',
            hdr: 's:Frank Ruhl Libre',
            em: 's:Frank Ruhl Libre',
            cv: 's:Frank Ruhl Libre',
            ded: 's:Frank Ruhl Libre',
            cred: 's:Frank Ruhl Libre'
          };

          if (v === 'tm1') {
            Object.assign(S, COMMON, {
              psz: 'b5',
              cols: 1,
              col1: ['s-title', 's-sub'],
              rhBarStyle: 'none',
              rhStyle: '',
              hct: 'split',
              bs: 13,
              bl: 19.5,
              fwb: true,
              fwd: '',
              fnl: 'orn',
              fnlp: 'none',
              fnlt: 'ביאורים ומקורות',
              fnc: '2',
              fnsz: 10.5,
              fnmh: 340,
              fnh: '',
              fnr: '',
              fnam: 'heb',
              fnas: 'dot',
              wsp: 0.04
            });
            setM('mid');
            foPair = {
              body: 's:Frank Ruhl Libre',
              head: 's:Frank Ruhl Libre',
              hdr: 's:Frank Ruhl Libre',
              em: 's:Frank Ruhl Libre',
              cv: 's:Frank Ruhl Libre',
              ded: 's:Frank Ruhl Libre',
              cred: 's:Frank Ruhl Libre'
            };
          } else if (v === 'tm2') {
            Object.assign(S, COMMON, {
              psz: 'b5',
              cols: 2,
              col1: ['s-title', 's-sub', 's-label'],
              cg: 18,
              rhBarStyle: 'thin',
              rhLastLine: 'thin',
              rhSep: '/',
              hct: 'both',
              rhStyle: '',
              bs: 11,
              bl: 16.5,
              lcb: true,
              fwb: true,
              fwd: '1.35',
              fnl: 'full',
              fnlp: 'none',
              fnlt: '',
              fnc: '1',
              fnsz: 9,
              fnmh: 180,
              fnh: '',
              fnr: '',
              fnam: 'num',
              fnas: 'plain',
              wsp: 0.02,
              mt: 64,
              mb: 64,
              ml: 62,
              mr: 62,
              hto: null,
              hgap: null
            });
            foPair = {
              body: 's:David Libre',
              head: 's:Frank Ruhl Libre',
              hdr: 's:Frank Ruhl Libre',
              em: 's:David Libre',
              cv: 's:Frank Ruhl Libre',
              ded: 's:David Libre',
              cred: 's:David Libre'
            };
          } else if (v === 'tm3') {
            Object.assign(S, COMMON, {
              psz: 'b5',
              cols: 2,
              col1: ['s-title', 's-sub'],
              cg: 20,
              rhBarStyle: 'none',
              hct: 'both',
              rhStyle: '',
              bs: 11.8,
              bl: 20,
              fwb: true,
              fwd: '1.2',
              fnl: 'full',
              fnlp: 'none',
              fnlt: '',
              fnc: '1',
              fnsz: 9.5,
              fnmh: 220,
              fnh: '',
              fnr: '',
              fnam: 'heb',
              fnas: 'dot',
              wsp: 0.03
            });
            setM('wide');
            foPair = {
              body: 's:Noto Serif Hebrew',
              head: 's:Suez One',
              hdr: 's:Suez One',
              em: 's:Noto Serif Hebrew',
              cv: 's:Suez One',
              ded: 's:Noto Serif Hebrew',
              cred: 's:Noto Serif Hebrew'
            };
          } else if (v === 'tm4') {
            Object.assign(S, COMMON, {
              psz: 'b5',
              cols: 2,
              col1: ['s-title', 's-sub'],
              cg: 16,
              rhBarStyle: 'none',
              hct: 'split',
              rhStyle: '',
              bs: 11.5,
              bl: 17.5,
              fwb: true,
              fwd: '1.2',
              fnl: 'half',
              fnlp: 'none',
              fnlt: '',
              fnc: '1',
              fnsz: 9,
              fnmh: 180,
              fnh: '',
              fnr: '',
              fnam: 'num',
              fnas: 'paren',
              wsp: 0.02,
              mt: 60,
              mb: 60,
              ml: 64,
              mr: 64,
              hto: null,
              hgap: null
            });
            foPair = {
              body: 's:Tinos',
              head: 's:Miriam Libre',
              hdr: 's:Miriam Libre',
              em: 's:Tinos',
              cv: 's:Miriam Libre',
              ded: 's:Tinos',
              cred: 's:Tinos'
            };
          }

          S.fo = Object.assign({}, S.fo || DEFFO, foPair);

          if (typeof window.__v26MigrateRhState === 'function') window.__v26MigrateRhState(S);
          const loadedDemo = loadTemplateSample(v, false);
          applyV9();
          setUI();
          syncV20UI();
          applyHd();
          render();
          sched();
          commit();
          try { if ($('gal') && !$('gal').hidden && window.galSel) window.galSel(); } catch (e) {}

          const msgs = {
            tm1: 'הוחלה תבנית 1 (הלכה עם ביאור תחתון): Frank Ruhl Libre, טור עליון 13pt/19.5pt ומדור ביאורים דו-טורי עם מפריד מעוטר.',
            tm2: 'הוחלה תבנית 2 (קונטרס דו-טורי קלאסי): גוף David Libre וכותרות Frank Ruhl Libre, שני טורים 11pt/16.5pt, שורה אחרונה ממורכזת ומילת פתיחה מוגדלת.',
            tm3: 'הוחלה תבנית 3 (מערכות וביאורים): גוף Noto Serif Hebrew וכותרות Suez One מודגשות, קו כפול, שוליים רחבים וטורים מרווחים.',
            tm4: 'הוחלה תבנית 4 (חבורה ושיעורים דו-טורי): גוף Tinos וכותרות Miriam Libre, כותרת משנה ממוסגרת ושני טורים חדים.'
          };
          say(msgs[v] + (loadedDemo ? ' (נטען טקסט דוגמה כי הספר היה ריק)' : ''));
          return;
        }

        if (v === 'halacha' || v === 'chabura' || v === 'likutim' || v === 'chassidus') {
          commit();
          window.__skipCommit = true;
          try {
            if (origOnchange) origOnchange.apply(this, arguments);
          } finally {
            window.__skipCommit = false;
          }
          if (v === 'halacha') {
            Object.assign(S, {
              psz: 'b5', cols: 1, bs: 12.5, bl: 19, ind: false, fwb: true, rhBarStyle: 'none', hct: 'split', rhStyle: '',
              fnl: 'orn', fnlt: 'הערות ומקורות', fnc: '2', fnsz: 10, fnmh: 300,
              fnam: 'heb', fnas: 'dot', fnal: 'center', colBal: true
            });
            setM('mid');
            S.fo = Object.assign({}, S.fo || DEFFO, {
              body: 's:Frank Ruhl Libre', head: 's:Frank Ruhl Libre', hdr: 's:Frank Ruhl Libre', em: 's:Frank Ruhl Libre'
            });
          } else if (v === 'chabura') {
            Object.assign(S, {
              psz: 'b5', cols: 2, cg: 18, col1: ['s-title', 's-sub'], bs: 11, bl: 16.5,
              ind: false, fwb: true, fwd: '1.25', rhBarStyle: 'none', hct: 'split', rhStyle: '', tst: 'dbox', sbs: 'bar2',
              fnl: 'full', fnc: '2', fnsz: 8.5, colBal: true
            });
            setM('daat');
            S.fo = Object.assign({}, S.fo || DEFFO, {
              body: 's:David Libre', head: 's:Frank Ruhl Libre', hdr: 's:Frank Ruhl Libre', em: 's:David Libre'
            });
          } else if (v === 'likutim') {
            Object.assign(S, {
              psz: 'b6', cols: 1, bs: 11.5, bl: 17.5, ta: 'start', ind: false, bw: '700',
              tst: 'flo', sbs: 'center', fnl: 'none'
            });
            setM('pocket');
            S.fo = Object.assign({}, S.fo || DEFFO, {
              body: 's:Miriam Libre', head: 's:Miriam Libre', hdr: 's:Miriam Libre', em: 's:Miriam Libre', cv: 's:Suez One'
            });
          } else if (v === 'chassidus') {
            Object.assign(S, {
              psz: 'custom', pw: 165, ph: 235, cols: 1, bs: 12, bl: 18.5, ind: false, fwd: '1.3',
              tst: 'orn', sbs: 'center', oe: true, fnl: 'half', fnr: '1', fnsz: 8.5
            });
            setM('mid');
            S.fo = Object.assign({}, S.fo || DEFFO, {
              body: 's:Bellefair', head: 's:Suez One', hdr: 's:Frank Ruhl Libre', em: 's:Frank Ruhl Libre', cv: 's:Suez One'
            });
          }
          applyV9();
          setUI();
          syncV20UI();
          applyHd();
          render();
          sched();
          commit();
          return;
        }

        if (v === 'kuntres_iyun') {
          commit();
          Object.assign(S, {
            bktype: 'kuntres_iyun',
            psz: 'a4',
            cols: 2,
            col1: ['s-title'],
            colBal: true,
            bs: 12.15,
            bl: 18.2,
            ta: 'justify',
            lcb: true,
            ind: false,
            fwb: true,
            fwd: '',
            mt: 54,
            mb: 54,
            ml: 56,
            mr: 56,
            cg: 17.8,
            hto: 24,
            hgap: 12,
            hs: 'rh',
            hct: 'alt',
            nt: 'he',
            cn: false,
            cv: false,
            pg: false,
            dd: false,
            ddn: 0,
            toc: false,
            noFront: true,
            fnl: 'full',
            fnal: 'center'
          });
          S.fo = Object.assign({}, S.fo || DEFFO, {
            body: 's:Tinos',
            head: 's:Frank Ruhl Libre',
            hdr: 's:Tinos',
            em: 's:Tinos'
          });
          document.body.classList.add('lcb', 'tpl-kuntres-iyun');
          applyV9();
          setUI();
          syncV20UI();
          applyHd();
          render();
          sched();
          commit();
          say('הוחלה תבנית 5 (קונטרס A4 דו-טורי): שוליים שווים בימין ושמאל (56pt), שוליים עליונים מצומצמים (54pt), שני טורים מאוזנים ו-12.15pt/18.2pt.');
          return;
        }

        if (origOnchange) origOnchange.apply(this, arguments);
        applyV9();
        syncV20UI();
      };
    }

    syncV20UI();
  }

  async function markSelectionForIndex() {
    ensureV20Defaults();
    const back = keepSel();
    const g = getSelection();
    const selectedText = g && g.rangeCount ? g.toString().trim() : '';
    const term = await uiPrompt('שם הערך במפתח העניינים (יימצא וייסרק אוטומטית בכל הספר):', selectedText);
    if (!term || !term.trim()) return;
    const cleanTerm = term.trim();
    const mode = await uiChoose('איך להוסיף את «' + cleanTerm + '» למפתח?', [
      ['סריקה אוטומטית בכל העמודים בהם המונח מופיע', 'auto', 1],
      ['סימון מיקום זה בלבד', 'here']
    ]);
    if (!mode) return;
    S.idxOn = true;
    if (mode === 'auto') {
      S.idxTerms = S.idxTerms || [];
      if (!S.idxTerms.some((x) => x.term === cleanTerm && !x.sub)) {
        S.idxTerms.push({ term: cleanTerm, sub: '', auto: true });
      }
    } else {
      back();
      const labelTxt = selectedText || cleanTerm;
      v2InsertAtCaret('<span class="idxm" data-idx="' + esc(cleanTerm) + '">' + esc(labelTxt) + '</span>');
    }
    syncV20UI();
    v2Commit();
    say('«' + cleanTerm + '» נוסף למפתח העניינים בסוף הספר');
  }

  function refreshIdxList() {
    const box = $('idxList');
    if (!box) return;
    const list = Array.isArray(S.idxTerms) ? S.idxTerms : [];
    if (!list.length) {
      box.innerHTML = '<span style="color:var(--mut);font-size:.78rem">אין עדיין ערכים קבועים במפתח. הוסיפו ערך למעלה או סמנו מילה בטקסט.</span>';
      return;
    }
    box.innerHTML = list.map((it, idx) =>
      '<div class="v20-idx-item">' +
      '<div class="t"><b>' + esc(it.term) + '</b>' + (it.sub ? ' <span class="s">— ' + esc(it.sub) + '</span>' : '') + '</div>' +
      '<button type="button" class="btn" data-idx-del="' + idx + '" style="padding:2px 7px;font-size:.75rem">מחק</button>' +
      '</div>'
    ).join('');
    box.querySelectorAll('[data-idx-del]').forEach((b) => {
      b.onclick = () => {
        S.idxTerms.splice(+b.dataset.idxDel, 1);
        refreshIdxList();
        v2Commit();
      };
    });
  }

  function syncV20UI() {
    ensureV20Defaults();
    const set = (id, v) => { const el = $(id); if (el && document.activeElement !== el) el.value = v; };
    const chk = (id, v) => { const el = $(id); if (el) el.checked = !!v; };
    set('fnal', S.fnal || 'right');
    set('fnam', S.fnam || 'num');
    set('fnas', S.fnas || 'plain');
    set('fnat', S.fnat || '');
    set('fnbm2', S.fnbm === 'num' ? 'num' : 'heb');
    set('fnbs', S.fnbs || 'paren');
    set('fnbt', S.fnbt || '');
    set('fncGal', S.fnc === '2' ? '2' : '');
    set('fnHangMode', S.fnHangMode || 'fixed');
    set('fnHangPt', String(S.fnHangPt ?? 18));
    set('fnNoteGap', String(S.fnNoteGap ?? 2));
    set('fnParaGap', String(S.fnParaGap ?? 1.2));
    chk('v20FwNum', !!S.fwNum);
    set('v20FwNumMode', getFwNumMode());
    set('fo_fw', (S.fo && S.fo.fw) || S.fwf || '');
    set('fwsz', (+S.fwsz > 0) ? String(+S.fwsz) : '');
    if ($('fwsz')) $('fwsz').placeholder = String(Math.round((+S.bs > 0 ? +S.bs : 11.333) * 100) / 100);
    chk('fnColBal', S.fnColBal !== false);
    chk('colBal', S.colBal !== false);
    chk('colForce', !!S.colForce);
    const cfBtn = $('v26ColForceBtn');
    if (cfBtn) cfBtn.classList.toggle('on', !!S.colForce);
    chk('idxOn', !!S.idxOn);
    set('idxTitle', S.idxTitle || 'מפתח עניינים');
    set('idxCols', String(S.idxCols || 2));
    set('v26TocStartMode', S.tocStartMode || 'auto');
    set('v26TocStartNum', String(S.tocStartNum ?? 1));
    chk('v26TocExcludeBody', !!S.tocExcludeBody);
    const tsnw = $('v26TocStartNumWrap');
    if (tsnw) tsnw.hidden = (S.tocStartMode || 'auto') !== 'custom';
    set('ftrR', S.ftrR || '');
    set('ftrL', S.ftrL || '');
    set('smt', String(S.smt ?? 8));
    set('smb', String(S.smb ?? 8));
    set('v20FnRuleH', String(S.fnRuleH ?? 18));
    set('v20FnRuleW', String(S.fnRuleW ?? 100));
    set('v20RhImgMode', S.rhImgMode || 'below');
    set('v20RhImgH', String(S.rhImgH ?? 22));
    set('v20PfrImgOp', String(S.pfrImgOp ?? 1));
    const pfrPrev = $('v20PfrImgPrev');
    if (pfrPrev) pfrPrev.innerHTML = S.pfrImg ? '✓ מסגרת תמונה מותאמת פעילה' : '';
    const fnrPrev = $('v20FnRuleImgPrev');
    if (fnrPrev) fnrPrev.innerHTML = S.fnRuleImg ? '✓ תמונת קו הערות מותאמת פעילה' : '';
    const rhiPrev = $('v20RhImgPrev');
    if (rhiPrev) rhiPrev.innerHTML = S.rhImg ? '✓ תמונת כותרת עליונה מותאמת פעילה' : '';
    {
      const cssStr = String(S.css || '');
      const hasCssFrame = /\.page(?::not\([^)]+\))*::(?:after|before)\s*\{[^}]*border/i.test(cssStr);
      let pfrStyle = S.pfrStyle || (hasCssFrame ? (/double/i.test(cssStr) ? (/border-radius/i.test(cssStr) ? 'double-round' : 'double') : /dashed/i.test(cssStr) ? 'dashed' : /dotted/i.test(cssStr) ? 'dotted' : 'solid') : 'none');
      if (!hasCssFrame) pfrStyle = 'none';
      set('v20PfrStyle', pfrStyle);
      set('v20PfrInset', String(S.pfrInset || 10));
      set('v20PfrColor', S.pfrColor || '#1f2937');
      chk('v20PfrCovers', !!S.pfrCovers);
    }
    chk('v20NoFrontChk', !!S.noFront);
    const nfb = $('v20NoFrontBtn');
    if (nfb) {
      nfb.classList.toggle('on', !!S.noFront);
      nfb.textContent = S.noFront ? '✓ ללא שערים' : 'בטל שערים';
    }
    const fsb = $('v20FontSortBtn');
    if (fsb) {
      const isTorah = S.fontSort !== 'az';
      fsb.classList.toggle('on', isTorah);
      fsb.textContent = isTorah ? '★ מומלצים' : 'A–Z';
    }
    refreshIdxList();
  }
  window.syncV20UI = syncV20UI;

  function syncPageFrameGuard() {
    const hasPageFrame = hasActivePageFrame();
    document.body.classList.toggle('v20-has-page-frame', hasPageFrame);
    if (hasPageFrame) {
      const insetPt = Math.max(6, Math.min(20, Number((typeof S !== 'undefined' && S && S.pfrInset) || 10) || 10));
      document.body.style.setProperty('--v20-pfr-inset', insetPt + 'pt');
      document.body.style.setProperty('--v20-rh-min', (insetPt + 16) + 'pt');
      document.body.style.setProperty('--v20-pfr-side', (insetPt + 16) + 'pt');
    } else {
      document.body.style.removeProperty('--v20-pfr-inset');
      document.body.style.removeProperty('--v20-rh-min');
      document.body.style.removeProperty('--v20-pfr-side');
    }
  }

  // Wrap applyLook, setUI, and syncV10 so our new controls & page-frame header guard stay synchronized
  const origApplyLook = window.applyLook;
  window.applyLook = function applyLookV20() {
    if (origApplyLook) origApplyLook.apply(this, arguments);
    syncPageFrameGuard();
  };
  const origSetUI = window.setUI;
  window.setUI = function setUIV20() {
    if (origSetUI) origSetUI.apply(this, arguments);
    syncV20UI();
    syncPageFrameGuard();
  };
  const origSyncV10 = window.syncV10;
  window.syncV10 = function syncV10V20() {
    if (origSyncV10) origSyncV10.apply(this, arguments);
    syncV20UI();
    syncPageFrameGuard();
  };

  // Immediate dual-storage persistence helper (localStorage + Otzaria plugin storage)
  window._persistNow = async function persistNowV20(force) {
    try {
      localStorage.setItem('bk3', JSON.stringify({ S, html: ed.innerHTML }));
    } catch (e) {}
    if (typeof window._ozSyncNow === 'function') {
      try { await window._ozSyncNow(!!force); } catch (e) {}
    }
  };

  // Also sync Otzaria storage shortly after scheduled edits (instead of waiting 8s)
  if (typeof window.sched === 'function') {
    const origSched = window.sched;
    let ozDebTimer = null;
    window.sched = function schedV20() {
      const r = origSched.apply(this, arguments);
      if (typeof window._ozSyncNow === 'function') {
        clearTimeout(ozDebTimer);
        ozDebTimer = setTimeout(() => {
          try { window._ozSyncNow(false); } catch (e) {}
        }, 1200);
      }
      return r;
    };
  }

  // Delete a section divider page (p.s-div) cleanly and immediately persist
  window._deleteDivByIdx = function deleteDivByIdxV20(idx, ord) {
    if (window._flushLiveEdit) window._flushLiveEdit();
    if (window._cancelCvEdit) window._cancelCvEdit();
    const kids = [...ed.children];
    let target = (Number.isInteger(idx) && idx >= 0 && idx < kids.length && kids[idx].classList.contains('s-div'))
      ? kids[idx]
      : null;
    if (!target) {
      const divs = kids.filter((k) => k.classList.contains('s-div'));
      if (Number.isInteger(ord) && ord >= 0 && ord < divs.length) target = divs[ord];
      else if (divs.length === 1) target = divs[0];
    }
    if (!target) return;
    commit();
    target.remove();
    if (!ed.children.length) ed.innerHTML = typeof defHTML === 'function' ? defHTML() : '<p class="s-body"><br></p>';
    commit();
    render();
    sched();
    window._persistNow(true);
    say('שער החלק נמחק. אפשר לבטל ב-Ctrl+Z');
  };

  // Allow changing a focused divider page or footnote paragraph via the style bar
  if (typeof window.setStyle === 'function') {
    const origSetStyle = window.setStyle;
    window.setStyle = async function setStyleV20(n) {
      const fnEl = _getActivePageFnEl();
      if (fnEl) {
        const fnStyleMap = { title: 'fh1', sub: 'fh2', h3: 'fh3', body: '' };
        if (Object.prototype.hasOwnProperty.call(fnStyleMap, n)) {
          const st = fnStyleMap[n];
          const ser = fnEl.dataset.cv === 'fnb';
          const ps = _getSelectedFnParagraphs(fnEl);
          ps.forEach((p) => {
            const wasHead = p.classList.contains('fh1') || p.classList.contains('fh2') || p.classList.contains('fh3');
            p.classList.remove('fh1', 'fh2', 'fh3');
            if (st) {
              p.classList.add(st);
              const lv = st === 'fh1' ? 1 : st === 'fh2' ? 2 : 3;
              const cfg = window.getEffectiveFnHeadCfg(ser, lv);
              p.setAttribute('data-al', cfg.align);
              p.style.textAlign = cfg.align;
            } else if (wasHead) {
              p.removeAttribute('data-al');
              p.style.removeProperty('text-align');
            }
          });
          _commitFnEdValue(fnEl, { reRenderNow: true });
          try { if (typeof mark === 'function') mark(); } catch (_) {}
          _syncFnToolbarState();
          say(st ? 'סגנון כותרת הערה הוחל. אפשר לבטל ב-Ctrl+Z' : 'סגנון הערת השוליים חזר לרגיל.');
          return;
        }
        if (n === 'bold') {
          if (typeof fmt === 'function') fmt('bold');
          return;
        }
        if (n === 'center') {
          const ps = _getSelectedFnParagraphs(fnEl);
          ps.forEach((p) => { p.setAttribute('data-al', 'center'); p.style.textAlign = 'center'; });
          _commitFnEdValue(fnEl, { reRenderNow: true });
          try { if (typeof mark === 'function') mark(); } catch (_) {}
          _syncFnToolbarState();
          return;
        }
        say('בהערות שוליים ניתן לבחור כותרת 1 / 2 / 3 או גוף הספר.');
        return;
      }
      if (typeof CV_EL !== 'undefined' && CV_EL && CV_EL.dataset && CV_EL.dataset.cv === 'div' && !blocks().length) {
        if (n === 'div') return;
        const dIdx = +(CV_EL.dataset.cvIdx || 0);
        const kids = [...ed.children];
        const target = (dIdx >= 0 && dIdx < kids.length && kids[dIdx].classList.contains('s-div')) ? kids[dIdx] : null;
        if (target) {
          if (window._cancelCvEdit) window._cancelCvEdit();
          commit();
          target.className = 's-' + n + fl(target);
          commit();
          (window.renderKeepScroll || render)();
          mark();
          sched();
          say('סגנון שער החלק הוחל. אפשר לבטל.');
          return;
        }
      }
      return origSetStyle.apply(this, arguments);
    };
  }


  window.__v20Finalize = function () {
    injectV20UI();
    syncPageFrameGuard();
    syncAllFnSupMarkers(ed);
    try { render(); } catch (e) { console.error('V20 initial render:', e); }
    try { if (typeof window.__refreshUndoBase === 'function') window.__refreshUndoBase(); } catch (e) {}
  };
})();
