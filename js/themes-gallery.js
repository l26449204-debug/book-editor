if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 12. GALLERY -> THEMES ("ערכות נושא") OPEN SCHEMA v2 ENGINE
  // ========================================================================
  (function initThemesGalleryV24() {
    if (window.__v24ThemesInit) return;
    window.__v24ThemesInit = true;

    const LS_THEMES_KEY = 'v20_themes_v1';
    const MAX_THEME_BYTES = 50 * 1024 * 1024;   // מגבלת קובץ ערכה: 50MB
    const WARN_THEME_BYTES = 10 * 1024 * 1024;  // אזהרת גודל מעל 10MB
    const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
    let lastThemeSnap = null;
    let lastReport = null; // דוח ייבוא / החלה אחרון להצגה למשתמש

    // --- ניקוי בטיחותי בלבד (ללא חסימת טווחים וללא רשימות מותרות סגורות) ---
    function stripControlAndTags(str) {
      if (typeof str !== 'string') return '';
      return str
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .replace(/<[^>]*>/g, '')
        .replace(/javascript\s*:/gi, '')
        .replace(/vbscript\s*:/gi, '')
        .trim();
    }
    function safeStr(v, maxLen) {
      const s = stripControlAndTags(typeof v === 'string' ? v : '');
      return maxLen ? s.slice(0, maxLen) : s;
    }
    // שומר כל ערך מספרי סופי כפי שהוא (בתחום ביצועי סביר בלבד כדי לא לתקוע דפדפן)
    function openNum(v) {
      if (v === null || v === undefined || v === '') return null;
      const n = Number(v);
      if (!Number.isFinite(n) || Math.abs(n) > 100000) return null;
      return n;
    }
    // מאפשר כל צבע CSS תקני (hex, rgb/rgba, hsl/hsla, שמות צבעים, var(), linear-gradient ללא url חיצוני)
    function openCssColor(v) {
      if (typeof v !== 'string') return '';
      const s = stripControlAndTags(v);
      if (!s) return '';
      if (/[{};]|url\s*\(|expression\s*\(|@import/i.test(s)) return '';
      return s;
    }
    // מאפשר ערכי CSS בודדים (מיקום, גודל, שקיפות וכו') בלי שבירת בלוק
    function openCssVal(v) {
      if (typeof v === 'number' && Number.isFinite(v)) return String(v);
      if (typeof v !== 'string') return '';
      const s = stripControlAndTags(v);
      if (!s || /[{};]|expression\s*\(|@import|javascript\s*:/i.test(s)) return '';
      return s;
    }
    function normFontVal(v) {
      if (typeof v !== 'string') return '';
      const raw = stripControlAndTags(v).replace(/^s:/, '').trim();
      const cleaned = typeof clnN === 'function' ? clnN(raw) : raw.replace(/["'\\;{}<>]/g, '').trim();
      return cleaned ? 's:' + cleaned : '';
    }

    // --- ניקוי Data URL לתמונות (PNG, JPG, SVG, WEBP בלבד; חוסם קישורים חיצוניים וסקריפטים ב-SVG) ---
    function sanitizeImageDataUrl(raw) {
      if (typeof raw !== 'string') return { ok: false, reason: 'כתובת התמונה אינה מחרוזת' };
      const s = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
      if (!s) return { ok: false, reason: 'כתובת תמונה ריקה' };
      if (/^https?:\/\//i.test(s) || /^\/\//.test(s)) {
        return { ok: false, reason: 'תמונות בערכה חייבות להיות data URL מקומי (לא קישור חיצוני)' };
      }
      if (/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) {
        return { ok: true, url: s.replace(/\s+/g, '') };
      }
      if (/^data:image\/svg\+xml/i.test(s)) {
        // בודק שה-SVG המוטמע לא מכיל תגיות script, foreignObject או מאזיני אירועים
        let decoded = '';
        try {
          const comma = s.indexOf(',');
          if (comma < 0) return { ok: false, reason: 'data URL של SVG אינו תקין' };
          const meta = s.slice(0, comma);
          const payload = s.slice(comma + 1);
          decoded = /;base64/i.test(meta) ? atob(payload.replace(/\s+/g, '')) : decodeURIComponent(payload);
        } catch (e) {
          return { ok: false, reason: 'לא ניתן לפענח את נתוני ה-SVG' };
        }
        if (/<script\b|<foreignObject\b|javascript\s*:|\bon[a-z]+\s*=/i.test(decoded)) {
          return { ok: false, reason: 'תמונת SVG נחסמה מטעמי אבטחה (מכילה סקריפט או אירוע)' };
        }
        return { ok: true, url: s };
      }
      return { ok: false, reason: 'פורמט תמונה לא נתמך (מותר data:image/png, jpg, svg+xml, webp)' };
    }

    // --- ניקוי גופן base64 מוטמע (woff2, ttf, otf) ---
    function sanitizeFontFileEntry(entry) {
      if (!entry || typeof entry !== 'object') return { ok: false, reason: 'רשומת גופן אינה תקינה' };
      const family = safeStr(entry.family || entry.name || '', 100).replace(/["'\\;{}<>]/g, '').trim();
      if (!family) return { ok: false, reason: 'חסר שם משפחת גופן (family)' };
      const rawData = typeof entry.data === 'string' ? entry.data.replace(/\s+/g, '') : '';
      if (!rawData) {
        return { ok: false, family, reason: 'חסרים נתוני הגופן (data) עבור «' + family + '» — לא בוצע מעבר שקט לגופן אחר' };
      }
      let format = safeStr(entry.format || '', 20).toLowerCase();
      let dataUrl = '';
      if (/^data:/i.test(rawData)) {
        const m = /^data:(?:font\/(woff2|ttf|otf|sfnt)|application\/(?:font-woff2|x-font-ttf|x-font-otf|octet-stream|vnd\.ms-opentype));base64,([A-Za-z0-9+/=]+)$/i.exec(rawData);
        if (!m) {
          return { ok: false, family, reason: 'נתוני base64 של הגופן «' + family + '» אינם בפורמט woff2/ttf/otf תקין' };
        }
        if (!format && m[1]) format = m[1].toLowerCase();
        dataUrl = rawData;
      } else if (/^[A-Za-z0-9+/=]{16,}$/.test(rawData)) {
        const mimeMap = { woff2: 'font/woff2', ttf: 'font/ttf', truetype: 'font/ttf', otf: 'font/otf', opentype: 'font/otf' };
        const mime = mimeMap[format] || 'font/woff2';
        dataUrl = 'data:' + mime + ';base64,' + rawData;
      } else {
        return { ok: false, family, reason: 'נתוני הגופן «' + family + '» אינם מחרוזת base64 תקינה' };
      }
      const cssFormat = format === 'ttf' || format === 'truetype' ? 'truetype' : (format === 'otf' || format === 'opentype' ? 'opentype' : 'woff2');
      const weight = openCssVal(entry.weight !== undefined ? String(entry.weight) : 'normal') || 'normal';
      const style = openCssVal(entry.style || 'normal') || 'normal';
      return { ok: true, font: { family, data: dataUrl, format: cssFormat, weight, style } };
    }

    const MAX_CSS_BYTES = 20 * 1024 * 1024;   // מגבלת קובץ CSS: 20MB
    const WARN_CSS_BYTES = 2 * 1024 * 1024;   // אזהרת גודל CSS מעל 2MB

    // --- ניקוי CSS מותאם + דיווח לפי מספרי שורות + חסימת סלקטורי ממשק העורך + תיחום ל-#pages/.page ---
    function sanitizeThemeCss(rawCss, opts) {
      if (typeof rawCss !== 'string') return { css: '', blocked: [], blockedItems: [] };
      const scopeToPages = !(opts && opts.scopeToPages === false);
      const blocked = [];
      const blockedItems = [];
      const addBlocked = (line, reason) => {
        const txt = (line ? 'שורה ' + line + ': ' : '') + reason;
        blocked.push(txt);
        blockedItems.push({ line: line || 0, reason });
      };

      let css = rawCss.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
      const lineAt = (str, idx) => str.slice(0, Math.max(0, idx)).split('\n').length;

      // 1. חסימת שבירת תג style או הזרקת תגיות HTML/script (לפי שורה)
      css = css.replace(/<\s*script\b[\s\S]*?<\/\s*script\s*>/gi, (m, off) => {
        addBlocked(lineAt(css, off), 'נחסמה תגית <script> בתוך CSS');
        return '/* blocked-script */';
      });
      css = css.replace(/<\/?\s*style\b[^>]*>/gi, (m, off) => {
        addBlocked(lineAt(css, off), 'נחסמה תגית style בתוך CSS');
        return '/* blocked-style-tag */';
      });
      css = css.replace(/<[a-z!/?][^>]*>/gi, (m, off) => {
        addBlocked(lineAt(css, off), 'נחסמה תגית HTML בתוך CSS (' + m.slice(0, 24) + ')');
        return '';
      });

      // 2. חסימת @import (מונע טעינת משאבים חיצוניים)
      css = css.replace(/@import\b[^;\n]*;?/gi, (m, off) => {
        addBlocked(lineAt(css, off), 'נחסמה הוראת @import (' + m.trim().slice(0, 48) + ')');
        return '/* blocked-import */';
      });

      // 3. חסימת expression(), javascript:, vbscript:, behavior:, -moz-binding
      css = css.replace(/expression\s*\([^)]*\)/gi, (m, off) => {
        addBlocked(lineAt(css, off), 'נחסמה קריאה ל-expression()');
        return 'none';
      });
      css = css.replace(/(?:java|vb)script\s*:[^;\n)}"]*/gi, (m, off) => {
        addBlocked(lineAt(css, off), 'נחסם פרוטוקול javascript:/vbscript:');
        return '';
      });
      css = css.replace(/\b(?:-moz-binding|behavior)\s*:[^;}\n]*;?/gi, (m, off) => {
        addBlocked(lineAt(css, off), 'נחסם מאפיין הרצת קוד (' + m.split(':')[0].trim() + ')');
        return '';
      });

      // 4. סינון url(...) — מותר data:image/* או data:font/* בלבד; חוסם כל URL חיצוני
      css = css.replace(/url\s*\(([^)]*)\)/gi, (full, inner, off) => {
        const u = String(inner || '').trim().replace(/^['"]|['"]$/g, '').trim();
        if (/^data:image\/(png|jpe?g|svg\+xml|webp)/i.test(u)) {
          const chk = sanitizeImageDataUrl(u);
          if (chk.ok) return 'url("' + chk.url + '")';
          addBlocked(lineAt(css, off), 'url() של תמונת SVG נחסם: ' + chk.reason);
          return 'none';
        }
        if (/^data:(?:font\/(woff2|ttf|otf)|application\/(?:font-woff2|x-font-ttf|x-font-otf|octet-stream));base64,[A-Za-z0-9+/=]+$/i.test(u)) {
          return 'url("' + u + '")';
        }
        addBlocked(lineAt(css, off), 'נחסם url() חיצוני או לא מורשה: ' + u.slice(0, 55));
        return 'none';
      });

      // 5. סינון סלקטורים שמטרגטים ממשק עורך + תיחום ל-#pages / .page בלבד (תומך @media print, @page, @font-face, .page:nth-child(odd/even))
      if (scopeToPages && css.trim()) {
        const UI_FORBIDDEN_RE = /(?:^|[\s>+~,(])(?:#(?:topbar|tb|side|gal|galpanes|galtabs|galbody|pgio|pggd|rtabs|osw|osres|ed|edwrap|fnEditorPreview|v20[A-Za-z0-9_-]*|v25[A-Za-z0-9_-]*|hello|msg|pal|pdpal|orpal|btn[A-Za-z0-9_-]*|word|print|galbtn|autoH|moreSt)\b|\.(?:ovl|uim|rib|rg|rr|gtab|gpane|gctl|gwrap|iob|iogrid|v20-th-[a-z-]+|v25-modal-[a-z-]+|v25-pf-[a-z-]+)\b|header\.top\b|(?:^|\s)(?:html|body|nav|header|aside|button|input|select|textarea|dialog)(?=$|[\s.#:\[,>+~]))/i;
        const transformBlock = (src, baseLine) => {
          let out = '';
          let i = 0;
          const len = src.length;
          const countLines = (from, to) => src.slice(from, to).split('\n').length - 1;
          while (i < len) {
            // Skip whitespace & comments
            if (/\s/.test(src[i])) { out += src[i++]; continue; }
            if (src[i] === '/' && src[i + 1] === '*') {
              const end = src.indexOf('*/', i + 2);
              const stop = end < 0 ? len : end + 2;
              out += src.slice(i, stop);
              i = stop;
              continue;
            }
            // Find next { or ;
            const start = i;
            let braceIdx = -1, semiIdx = -1;
            let inStr = '';
            for (let j = i; j < len; j++) {
              const ch = src[j];
              if (inStr) { if (ch === inStr && src[j - 1] !== '\\') inStr = ''; continue; }
              if (ch === '"' || ch === "'") { inStr = ch; continue; }
              if (ch === '/' && src[j + 1] === '*') { const e2 = src.indexOf('*/', j + 2); j = e2 < 0 ? len : e2 + 1; continue; }
              if (ch === '{') { braceIdx = j; break; }
              if (ch === ';') { semiIdx = j; break; }
            }
            if (semiIdx >= 0 && (braceIdx < 0 || semiIdx < braceIdx)) {
              const stmt = src.slice(start, semiIdx + 1);
              if (/^\s*@charset\b/i.test(stmt)) out += stmt;
              i = semiIdx + 1;
              continue;
            }
            if (braceIdx < 0) { break; }
            // Find matching closing }
            let depth = 0, endBrace = -1;
            inStr = '';
            for (let j = braceIdx; j < len; j++) {
              const ch = src[j];
              if (inStr) { if (ch === inStr && src[j - 1] !== '\\') inStr = ''; continue; }
              if (ch === '"' || ch === "'") { inStr = ch; continue; }
              if (ch === '/' && src[j + 1] === '*') { const e2 = src.indexOf('*/', j + 2); j = e2 < 0 ? len : e2 + 1; continue; }
              if (ch === '{') depth++;
              else if (ch === '}') { depth--; if (depth === 0) { endBrace = j; break; } }
            }
            if (endBrace < 0) {
              addBlocked(baseLine + countLines(0, start), 'בלוק CSS לא סגור (חסר סוגר })');
              break;
            }
            const prelude = src.slice(start, braceIdx).trim();
            const inner = src.slice(braceIdx + 1, endBrace);
            const curLine = baseLine + countLines(0, start);
            const innerLine = baseLine + countLines(0, braceIdx + 1);

            if (/^@(?:media|supports|layer|container)\b/i.test(prelude)) {
              const innerTransformed = transformBlock(inner, innerLine);
              if (innerTransformed.trim()) out += prelude + ' {' + innerTransformed + '}\n';
            } else if (/^@(?:font-face|keyframes|-webkit-keyframes|page)\b/i.test(prelude)) {
              out += prelude + ' {' + inner + '}\n';
            } else if (/^@/.test(prelude)) {
              addBlocked(curLine, 'הוראת @ לא מורשית נחסמה: ' + prelude.slice(0, 40));
            } else {
              // Normal selector list: validate each selector against UI blocklist and scope to #pages / .page
              const sels = prelude.split(',').map((s) => s.trim()).filter(Boolean);
              const kept = [];
              sels.forEach((sel) => {
                if (sel === '*' || sel === ':root' || /^(?:html|body)$/i.test(sel)) {
                  // Allow :root custom properties scoped onto #pages safely!
                  if (sel === ':root') {
                    kept.push('#pages');
                  } else {
                    addBlocked(curLine, 'נחסם סלקטור כללי העלול לשנות את ממשק העורך («' + sel + '» — השתמשו ב-.page או #pages)');
                  }
                  return;
                }
                if (UI_FORBIDDEN_RE.test(sel)) {
                  addBlocked(curLine, 'נחסם סלקטור המטרגט רכיב ממשק של העורך («' + sel.slice(0, 50) + '» — מותר להשפיע רק על #pages ו-.page)');
                  return;
                }
                if (/^#pages\b/i.test(sel)) {
                  kept.push(sel);
                } else if (/^\.page\b/i.test(sel)) {
                  kept.push('#pages ' + sel);
                } else {
                  kept.push('#pages .page ' + sel);
                }
              });
              if (kept.length) {
                out += kept.join(', ') + ' {' + inner + '}\n';
              }
            }
            i = endBrace + 1;
          }
          return out;
        };
        css = transformBlock(css, 1);
      }

      return { css: css.trim(), blocked, blockedItems };
    }

    // --- ניקוי עמוק ושקוף של אובייקטים (שומר את כל השדות כולל לא מוכרים, חוסם זיהום אב-טיפוס וסקריפטים) ---
    function deepSanitizeOpen(val, path, rep, depth) {
      if (depth > 14) {
        rep.warnings.push({ field: path, reason: 'עומק קינון חריג הוגבל לצורך ביצועים' });
        return undefined;
      }
      if (val === null || typeof val === 'boolean') return val;
      if (typeof val === 'number') {
        const n = openNum(val);
        if (n === null) {
          rep.skipped.push({ field: path, reason: 'ערך מספרי לא סופי או חריג במיוחד (' + val + ')' });
          return undefined;
        }
        return n;
      }
      if (typeof val === 'string') {
        // שומר data URLs ו-CSS לטיפול ייעודי, ומנקה מחרוזות טקסט רגילות
        if (/^data:(image|font|application)\//i.test(val.trim())) return val.trim();
        return stripControlAndTags(val);
      }
      if (Array.isArray(val)) {
        return val.map((item, idx) => deepSanitizeOpen(item, path + '[' + idx + ']', rep, depth + 1)).filter((x) => x !== undefined);
      }
      if (typeof val === 'object') {
        const res = {};
        Object.keys(val).forEach((k) => {
          if (FORBIDDEN_KEYS.has(k)) {
            rep.skipped.push({ field: path ? path + '.' + k : k, reason: 'מפתח חסום מטעמי אבטחה' });
            return;
          }
          const nextPath = path ? path + '.' + k : k;
          // שדות CSS מותאמים נשמרים לניקוי CSS ייעודי ולא דרך stripControlAndTags
          if (k === 'customCss' || (k === 'css' && /(?:customStyles|pageRules)/.test(path))) {
            if (typeof val[k] === 'string') res[k] = val[k];
            else rep.skipped.push({ field: nextPath, reason: 'שדה CSS חייב להיות מחרוזת' });
            return;
          }
          const cleaned = deepSanitizeOpen(val[k], nextPath, rep, depth + 1);
          if (cleaned !== undefined) res[k] = cleaned;
        });
        return res;
      }
      return undefined;
    }

    function ensureStyleTag(id) {
      let st = document.getElementById(id);
      if (!st) {
        st = document.createElement('style');
        st.id = id;
        document.head.appendChild(st);
      }
      return st;
    }

    // --- בניית שכבת רקע תמונה בטוחה עם מיקום, גודל, שקיפות והתאמה (cover/contain/repeat) ---
    function buildBgImageRule(selector, imgCfg, zIndex) {
      if (!imgCfg || !imgCfg.src) return '';
      const chk = sanitizeImageDataUrl(imgCfg.src);
      if (!chk.ok) return '';
      const fit = String(imgCfg.fit || '').toLowerCase();
      const rep = fit === 'repeat' ? 'repeat' : (openCssVal(imgCfg.repeat) || 'no-repeat');
      const sz = openCssVal(imgCfg.size) || (fit === 'contain' ? 'contain' : (fit === 'repeat' ? 'auto' : 'cover'));
      const pos = openCssVal(imgCfg.position) || 'center center';
      const opNum = openNum(imgCfg.opacity);
      const op = opNum !== null ? Math.max(0, Math.min(1, opNum)) : 1;
      return selector + '{position:relative!important;}' +
        selector + '::before{content:""!important;position:absolute!important;inset:0!important;' +
        'background-image:url("' + chk.url + '")!important;background-position:' + pos + '!important;' +
        'background-size:' + sz + '!important;background-repeat:' + rep + '!important;' +
        'opacity:' + op + '!important;pointer-events:none!important;z-index:' + (zIndex || 0) + '!important;}' +
        selector + ' > *{position:relative;z-index:1;}';
    }

    // --- 5. טעינת גופנים מוטמעים (fontFiles) כ-@font-face ורישומם ברשימות הגופנים ---
    function applyThemeFontFiles() {
      const st = ensureStyleTag('v20-theme-fonts');
      const list = Array.isArray(S && S.themeFontFiles) ? S.themeFontFiles : [];
      if (!list.length) { st.textContent = ''; return; }
      const rules = [];
      const existingCf = Array.isArray(S.cf) ? S.cf : (S.cf = []);
      list.forEach((f) => {
        if (!f || !f.family || !f.data) return;
        rules.push(
          '@font-face{font-family:"' + f.family.replace(/"/g, '') + '";src:url("' + f.data + '") format("' + (f.format || 'woff2') + '");' +
          'font-weight:' + (f.weight || 'normal') + ';font-style:' + (f.style || 'normal') + ';font-display:swap;}'
        );
        // רושם את הגופן המוטמע ב-S.cf כדי שיהיה זמין לבחירה בכל תפריטי הגופנים בעורך
        if (!existingCf.some((x) => x && x.n === f.family)) {
          existingCf.push({ k: 's', n: f.family });
        }
      });
      st.textContent = rules.join('\n');
    }
    window.applyThemeFontFiles = applyThemeFontFiles;

    // --- 7. רישום סגנונות חדשים שהוגדרו בערכה (customStyles + props דקלרטיבי) ברשימות הבחירה ובגלריה ---
    const CUSTOM_STYLE_TARGETS = ['cst', 'pst', 'dds', 'dvs', 'tst', 'sbs', 'chs', 'hs'];
    const CUSTOM_STYLE_PROP_MAP = {
      fontSize: 'font-size',
      fontWeight: 'font-weight',
      lineHeight: 'line-height',
      letterSpacing: 'letter-spacing',
      color: 'color',
      align: 'text-align',
      marginTop: 'margin-top',
      marginBottom: 'margin-bottom',
      border: 'border',
      background: 'background',
      padding: 'padding',
      textDecoration: 'text-decoration'
    };
    function customStyleSelector(target, id) {
      const safeId = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safeId) return '';
      if (target === 'tst') return 'body[data-tt="' + safeId + '"] .mc p.s-title, .pv[data-tt="' + safeId + '"] .mc p.s-title';
      if (target === 'sbs') return 'body[data-ss="' + safeId + '"] .mc p.s-sub, .pv[data-ss="' + safeId + '"] .mc p.s-sub';
      if (target === 'chs') return 'body[data-ch="' + safeId + '"] .mc p.s-h3, .pv[data-ch="' + safeId + '"] .mc p.s-h3';
      if (target === 'hs') return 'body[data-hs="' + safeId + '"] .page .rh, .pv[data-hs="' + safeId + '"] .rh';
      if (target === 'cst') return '.page.cvx-' + safeId;
      if (target === 'pst') return '.page.crx-' + safeId;
      if (target === 'dds') return '.page.ddx-' + safeId;
      if (target === 'dvs') return '.page.dvx-' + safeId;
      return '';
    }
    function compileCustomStyleProps(target, id, props, rawCss, rep) {
      if (!props || typeof props !== 'object' || Array.isArray(props)) return '';
      const sel = customStyleSelector(target, id);
      if (!sel) return '';
      const decls = [];
      const rawLow = String(rawCss || '').toLowerCase();
      Object.keys(props).forEach((pk) => {
        const cssProp = CUSTOM_STYLE_PROP_MAP[pk];
        if (!cssProp) {
          if (rep) rep.skipped.push({ field: 'customStyles.' + id + '.props.' + pk, reason: 'מאפיין props לא מוכר (נתמכים: ' + Object.keys(CUSTOM_STYLE_PROP_MAP).join(', ') + ')' });
          return;
        }
        const rawVal = props[pk];
        let val = '';
        if (pk === 'color' || pk === 'background') {
          val = openCssColor(rawVal) || openCssVal(rawVal);
        } else if (['fontSize', 'lineHeight', 'marginTop', 'marginBottom'].includes(pk) && typeof rawVal === 'number') {
          val = rawVal + 'pt';
        } else if (pk === 'letterSpacing' && typeof rawVal === 'number') {
          val = rawVal + 'em';
        } else {
          val = openCssVal(rawVal);
        }
        if (!val) {
          if (rep) rep.skipped.push({ field: 'customStyles.' + id + '.props.' + pk, reason: 'ערך לא תקין או נחסם' });
          return;
        }
        if (rawLow && new RegExp('(?:^|[;{\\s])' + cssProp.replace('-', '\\-') + '\\s*:', 'i').test(rawLow)) {
          if (rep) rep.warnings.push({ field: 'customStyles.' + id + '.props.' + pk, reason: 'customStyles.' + id + '.props.' + pk + ' גובר על ' + cssProp + ' שנקבע ב-css הגולמי' });
        }
        decls.push(cssProp + ': ' + val + ' !important;');
      });
      return decls.length ? (sel + ' { ' + decls.join(' ') + ' }') : '';
    }
    function syncThemeCustomStyles() {
      const st = ensureStyleTag('v20-theme-custom-styles');
      const list = Array.isArray(S && S.themeCustomStyles) ? S.themeCustomStyles : [];

      // ניקוי אופציות ישנות שנוספו בעבר מתפריטי select
      CUSTOM_STYLE_TARGETS.forEach((tid) => {
        const sel = $(tid);
        if (sel) sel.querySelectorAll('option[data-v20-cs="1"]').forEach((o) => o.remove());
      });

      if (!list.length) {
        st.textContent = '';
        injectCustomStylesIntoGallery();
        return;
      }

      const cssParts = [];
      list.forEach((cs) => {
        if (!cs || !cs.id || !cs.target) return;
        if (cs.css) cssParts.push('/* customStyle ' + cs.target + ':' + cs.id + ' */\n' + cs.css);
        if (cs.props && typeof cs.props === 'object') {
          const pCss = compileCustomStyleProps(cs.target, cs.id, cs.props, '', null);
          if (pCss) cssParts.push('/* customStyle props ' + cs.target + ':' + cs.id + ' */\n' + pCss);
        }
        // הוספה למערכי הסגנונות הפנימיים של העורך (CSTS, PSTS, DDS, DVS)
        if (cs.target === 'cst' && typeof CSTS !== 'undefined' && Array.isArray(CSTS) && !CSTS.includes(cs.id)) CSTS.push(cs.id);
        if (cs.target === 'pst' && typeof PSTS !== 'undefined' && Array.isArray(PSTS) && !PSTS.includes(cs.id)) PSTS.push(cs.id);
        if (cs.target === 'dds' && typeof DDS !== 'undefined' && Array.isArray(DDS) && !DDS.includes(cs.id)) DDS.push(cs.id);
        if (cs.target === 'dvs' && typeof DVS !== 'undefined' && Array.isArray(DVS) && !DVS.includes(cs.id)) DVS.push(cs.id);

        // הוספת אפשרות לרשימת הבחירה (select) בעורך
        const sel = $(cs.target);
        if (sel && ![...sel.options].some((o) => o.value === cs.id)) {
          const opt = document.createElement('option');
          opt.value = cs.id;
          opt.textContent = (cs.name || cs.id) + ' (מערכת הנושא)';
          opt.setAttribute('data-v20-cs', '1');
          sel.appendChild(opt);
        }
      });

      st.textContent = cssParts.join('\n');
      injectCustomStylesIntoGallery();
    }

    // מוסיף תצוגה מקדימה חיה לסגנונות החדשים מהערכה בתוך סעיפי הגלריה
    function injectCustomStylesIntoGallery() {
      document.querySelectorAll('.gc[data-v20-cs-card="1"]').forEach((el) => el.remove());
      const list = Array.isArray(S && S.themeCustomStyles) ? S.themeCustomStyles : [];
      if (!list.length) return;

      const secMap = {
        cst: 'gal-cover', pst: 'gal-cred', dds: 'gal-ded', dvs: 'gal-div',
        tst: 'gal-title', sbs: 'gal-sub', chs: 'gal-h3', hs: 'gal-hdrs'
      };
      list.forEach((cs) => {
        const secId = secMap[cs.target];
        if (!secId) return;
        const head = $(secId);
        if (!head) return;
        // מציאת הגריד הקרוב ביותר בסעיף הגלריה
        let grid = head.nextElementSibling;
        while (grid && !grid.classList.contains('ggrid')) {
          if (grid.tagName === 'H3') { grid = null; break; }
          grid = grid.nextElementSibling;
        }
        if (!grid) return;

        const card = document.createElement('div');
        card.className = 'gc';
        card.setAttribute('data-v20-cs-card', '1');
        card.setAttribute('data-k', cs.target + ':' + cs.id);
        card.setAttribute('tabindex', '0');

        let previewHtml = '';
        if (cs.target === 'tst' || cs.target === 'sbs' || cs.target === 'chs') {
          const cls = cs.target === 'tst' ? 's-title' : (cs.target === 'sbs' ? 's-sub' : 's-h3');
          const dAttr = cs.target === 'tst' ? 'data-tt' : (cs.target === 'sbs' ? 'data-ss' : 'data-ch');
          const sampleTxt = cs.target === 'tst' ? 'פרק ראשון' : (cs.target === 'sbs' ? 'כותרת משנה' : 'סעיף א');
          previewHtml = '<div class="pv" ' + dAttr + '="' + esc(cs.id) + '" style="padding:10px;background:#fff"><div class="mc"><p class="' + cls + '">' + sampleTxt + '</p></div></div>';
        } else if (cs.target === 'hs') {
          previewHtml = '<div class="pv" data-hs="' + esc(cs.id) + '" style="padding:8px;background:#fff"><div class="rh"><span class="rt">שם הספר</span><span class="pn">| א |</span></div></div>';
        } else {
          // שער / פרטים / הקדשה / שער חלק — תצוגה מוקטנת חיה
          const pgCls = cs.target === 'cst' ? 'page cvc cvr cvx cvx-' + esc(cs.id)
            : cs.target === 'pst' ? 'page cvr crx crx-' + esc(cs.id)
            : cs.target === 'dds' ? 'page cvr ddx ddx-' + esc(cs.id)
            : 'page cvr dvx dvx-' + esc(cs.id);
          previewHtml = '<div class="pv" style="height:105px;overflow:hidden;position:relative;background:#fff"><section class="' + pgCls + '" style="transform:scale(.22);transform-origin:top right;width:441pt;height:653pt;pointer-events:none"><div class="bg"></div><div style="padding:40pt;text-align:center;font-size:28pt;font-weight:700">' + esc(cs.name || cs.id) + '</div></section></div>';
        }

        card.innerHTML = previewHtml + '<div class="gn">' + esc(cs.name || cs.id) + '<span class="v20-cs-badge">מהערכה</span></div>';
        if (S[cs.target] === cs.id) card.classList.add('on');
        grid.appendChild(card);
      });
    }
    window.syncThemeCustomStyles = syncThemeCustomStyles;

    // --- 9. הגדרות לפי סוג עמוד (ימני, שמאלי, ראשון בפרק, שער, רגיל) ---
    function applyThemePageRules() {
      const st = ensureStyleTag('v20-theme-page-rules');
      const pr = (S && S.themePageRules && typeof S.themePageRules === 'object') ? S.themePageRules : null;
      if (!pr) { st.textContent = ''; return; }

      const selMap = {
        right: '.page.pg-odd',
        odd: '.page.pg-odd',
        left: '.page.pg-even',
        even: '.page.pg-even',
        chapterFirst: '.page.pg-chapter-first',
        cover: '.page.cvc',
        regular: '.page.pg-regular'
      };
      const rules = [];

      Object.keys(selMap).forEach((key) => {
        const cfg = pr[key];
        if (!cfg || typeof cfg !== 'object') return;
        const sel = selMap[key];

        // רקע (צבע או data:image)
        if (typeof cfg.background === 'string' && cfg.background.trim()) {
          if (/^data:image\//i.test(cfg.background.trim())) {
            const r = buildBgImageRule(sel, { src: cfg.background.trim(), fit: cfg.backgroundFit || 'cover', opacity: cfg.backgroundOpacity, position: cfg.backgroundPosition }, 0);
            if (r) rules.push(r);
          } else {
            const c = openCssColor(cfg.background);
            if (c) {
              rules.push(sel + '{background:' + c + '!important;}');
              rules.push(sel + ' .footnotes{background:' + c + '!important;}');
            }
          }
        }
        // צבע טקסט לעמוד
        if (cfg.textColor) {
          const tc = openCssColor(cfg.textColor);
          if (tc) rules.push(sel + ' .mc,' + sel + ' .mc p,' + sel + ' .cov{color:' + tc + '!important;}');
        }
        // שוליים מותאמים לסוג עמוד (באמצעות padding או הזזת clip)
        if (cfg.margins && typeof cfg.margins === 'object') {
          const mt = openNum(cfg.margins.top), mb = openNum(cfg.margins.bottom);
          const ml = openNum(cfg.margins.left), mr = openNum(cfg.margins.right);
          const clipDecls = [];
          if (mt !== null) clipDecls.push('top:' + mt + 'pt!important;');
          if (mr !== null) clipDecls.push('right:' + mr + 'pt!important;');
          if (ml !== null) clipDecls.push('left:' + ml + 'pt!important;');
          if (mr !== null || ml !== null) {
            const rVal = mr !== null ? mr : (S.mr ?? 77.4);
            const lVal = ml !== null ? ml : (S.ml ?? 76.4);
            clipDecls.push('width:calc(100% - ' + (rVal + lVal) + 'pt)!important;');
          }
          if (clipDecls.length) rules.push(sel + ' .clip{' + clipDecls.join('') + '}');
          if (mb !== null) rules.push(sel + ' .footnotes{bottom:' + Math.max(8, mb - 30) + 'pt!important;}');
        }
        // הצגה / הסתרה או יישור של כותרת עליונה
        if (cfg.headerDisplay === 'hide' || cfg.headerDisplay === 'none' || cfg.hideHeader === true) {
          rules.push(sel + ' .rh{display:none!important;}');
        } else if (cfg.headerDisplay === 'show') {
          rules.push(sel + ' .rh{display:flex!important;}');
        }
        if (cfg.headerAlign) {
          const al = openCssVal(cfg.headerAlign);
          const jc = al === 'center' ? 'center' : (al === 'left' ? 'flex-end' : 'flex-start');
          rules.push(sel + ' .rh{justify-content:' + jc + '!important;text-align:' + al + '!important;}');
        }
        if (cfg.headerColor) {
          const hc = openCssColor(cfg.headerColor);
          if (hc) rules.push(sel + ' .rh,' + sel + ' .rh span{color:' + hc + '!important;}');
        }
        // מיקום מספר עמוד (ימין / מרכז / שמאל / למטה / מוסתר)
        if (cfg.pageNumberPos) {
          const pos = String(cfg.pageNumberPos).toLowerCase();
          if (pos === 'hidden' || pos === 'none') {
            rules.push(sel + ' .num,' + sel + ' .rh .pn{display:none!important;}');
          } else if (pos === 'bottom-center') {
            rules.push(sel + ' .rh .pn{display:none!important;}' + sel + ' .num{display:block!important;position:absolute!important;bottom:18pt!important;top:auto!important;left:0!important;right:0!important;text-align:center!important;}');
          } else if (pos === 'bottom-right') {
            rules.push(sel + ' .rh .pn{display:none!important;}' + sel + ' .num{display:block!important;position:absolute!important;bottom:18pt!important;top:auto!important;right:36pt!important;left:auto!important;text-align:right!important;}');
          } else if (pos === 'bottom-left') {
            rules.push(sel + ' .rh .pn{display:none!important;}' + sel + ' .num{display:block!important;position:absolute!important;bottom:18pt!important;top:auto!important;left:36pt!important;right:auto!important;text-align:left!important;}');
          } else if (pos === 'center') {
            rules.push(sel + ' .rh .pn{margin-inline:auto!important;}');
          } else if (pos === 'right') {
            rules.push(sel + ' .rh .pn{order:-1!important;margin-inline-end:auto!important;margin-inline-start:0!important;}');
          } else if (pos === 'left') {
            rules.push(sel + ' .rh .pn{order:5!important;margin-inline-start:auto!important;margin-inline-end:0!important;}');
          }
        }
        // שליטה בהצגת/הסתרת מסגרת 9-slice / תמונת מסגרת לפי סוג עמוד (regular / chapterFirst / cover)
        if (cfg.frame === false || cfg.frame === 'hide' || cfg.frame === 'none' || cfg.hideFrame === true) {
          rules.push(sel + '::after,' + sel + ' .v20-pfr-img{display:none!important;}');
        } else if (cfg.frame === true || cfg.frame === 'show') {
          rules.push(sel + '::after{display:block!important;}');
        }
        // CSS ייעודי נוסף לסוג העמוד (מסונן)
        if (typeof cfg.css === 'string' && cfg.css.trim()) {
          const sCss = sanitizeThemeCss(cfg.css);
          if (sCss.css) rules.push(sCss.css);
        }
      });

      st.textContent = rules.join('\n');
    }
    window.applyThemePageRules = applyThemePageRules;

    // --- 6. הזרקת CSS מותאם מסונן של הערכה (תג קבוע אחרון ב-head, ללא !important, חל בתצוגה, הדפסה ו-PDF) ---
    function syncWordCssNoticeUI() {
      const hasCss = !!(S && typeof S.themeCustomCss === 'string' && S.themeCustomCss.trim());
      const hint = $('v25WordCssHint');
      if (hint) hint.hidden = !hasCss;
    }
    function applyThemeCustomCss() {
      const st = ensureStyleTag('v20-theme-custom-css');
      // ודא שהתג ממוקם אחרון ב-head כדי שיחול אחרי כל סגנונות העורך ללא צורך ב-!important
      if (st && st.parentNode && st.parentNode.lastElementChild !== st) {
        st.parentNode.appendChild(st);
      }
      const raw = typeof (S && S.themeCustomCss) === 'string' ? S.themeCustomCss : '';
      syncWordCssNoticeUI();
      if (!raw.trim()) { st.textContent = ''; return; }
      const s = sanitizeThemeCss(raw, { scopeToPages: true });
      st.textContent = s.css;
    }
    window.applyThemeCustomCss = applyThemeCustomCss;

    // --- 6ב. גשר המרה חלקי מ-CSS מותאם ל-Word (OOXML) + דוח מה תורגם ומה לא ---
    window.__v25WordCssBridge = (function buildWordCssBridge() {
      const parseHex = (v) => {
        const s = String(v || '').trim().toLowerCase();
        const m3 = /^#([0-9a-f]{3})$/.exec(s);
        if (m3) return m3[1].split('').map((c) => c + c).join('').toUpperCase();
        const m6 = /^#([0-9a-f]{6})$/.exec(s);
        if (m6) return m6[1].toUpperCase();
        const mRgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(s);
        if (mRgb) return [mRgb[1], mRgb[2], mRgb[3]].map((n) => Math.max(0, Math.min(255, +n)).toString(16).padStart(2, '0')).join('').toUpperCase();
        const named = { black: '000000', white: 'FFFFFF', red: 'CC0000', navy: '000080', blue: '0000CC', green: '006400', gray: '666666', grey: '666666', maroon: '800000', gold: 'B08D57', brown: '6B3A1E' };
        return named[s] || '';
      };
      const toPt = (v, basePt) => {
        const m = /^(-?[0-9.]+)\s*(pt|px|em|rem|mm|cm|in)?$/i.exec(String(v || '').trim());
        if (!m) return null;
        const n = parseFloat(m[1]);
        if (!Number.isFinite(n)) return null;
        const u = (m[2] || 'pt').toLowerCase();
        if (u === 'pt') return n;
        if (u === 'px') return n * 0.75;
        if (u === 'em' || u === 'rem') return n * (basePt || 11.5);
        if (u === 'mm') return n * 2.83465;
        if (u === 'cm') return n * 28.3465;
        if (u === 'in') return n * 72;
        return n;
      };
      const clsTargets = ['s-body', 's-title', 's-sub', 's-h3', 's-quote', 's-bold', 's-bullet', 's-ol', 's-note'];
      const propLabels = {
        color: 'צבע טקסט (color)',
        'font-size': 'גודל גופן (font-size)',
        'font-weight': 'משקל גופן (font-weight)',
        'text-align': 'יישור פסקה (text-align)',
        'line-height': 'מרווח שורות (line-height)',
        'margin-top': 'מרווח מעל פסקה (margin-top)',
        'margin-bottom': 'מרווח מתחת לפסקה (margin-bottom)',
        'margin-right': 'שול ימני לפסקה (margin-right)',
        'margin-left': 'שול שמאלי לפסקה (margin-left)',
        'text-indent': 'הזחת שורה ראשונה (text-indent)',
        'background-color': 'צבע רקע לפסקה (background-color)',
        background: 'צבע רקע לפסקה (background)',
        border: 'מסגרת פשוטה לפסקה (border)',
        'border-top': 'קו מסגרת עליון (border-top)',
        'border-bottom': 'קו מסגרת תחתון (border-bottom)',
        'border-right': 'קו מסגרת ימני (border-right)',
        'border-left': 'קו מסגרת שמאלי (border-left)',
        'letter-spacing': 'מרווח בין אותיות (letter-spacing → w:spacing)'
      };
      function parse(rawCss) {
        const res = { byClass: {}, translated: [], untranslated: [] };
        if (!rawCss || !String(rawCss).trim()) return res;
        const cleanCss = String(rawCss).replace(/\/\*[\s\S]*?\*\//g, '');
        const trSet = new Set();
        const unSet = new Set();
        if (/@media\s+print\b/i.test(cleanCss)) unSet.add('כללי @media print (לא נתמכים ב-Word)');
        if (/:nth-child\(|\.page-odd|\.page-even|\.pg-odd|\.pg-even/i.test(cleanCss)) unSet.add('עיצוב שונה לעמוד ימני/שמאלי ב-CSS (:nth-child / page-odd)');
        if (/::(?:before|after)\b/i.test(cleanCss)) unSet.add('עיטורים ופסאודו-אלמנטים (::before / ::after)');

        const rx = /([^{}@]+)\{([^{}]+)\}/g;
        let m;
        while ((m = rx.exec(cleanCss)) !== null) {
          const selRaw = m[1].trim();
          const bodyRaw = m[2].trim();
          const matchedClasses = clsTargets.filter((c) => new RegExp('\\.' + c + '\\b').test(selRaw));
          const isGeneralP = !matchedClasses.length && /(?:^|[\s>+~])p(?=$|[\s.:\[])|\.(?:mc)\b/.test(selRaw);
          const targets = matchedClasses.length ? matchedClasses : (isGeneralP ? ['s-body'] : []);

          bodyRaw.split(';').forEach((decl) => {
            const ci = decl.indexOf(':');
            if (ci < 1) return;
            const prop = decl.slice(0, ci).trim().toLowerCase();
            const val = decl.slice(ci + 1).replace(/!important/gi, '').trim();
            if (!prop || !val) return;
            if (!targets.length) {
              unSet.add('סלקטור «' + selRaw.slice(0, 35) + '» ← ' + prop);
              return;
            }
            if (prop in propLabels) {
              // Check if background is actually a gradient or image (not solid color)
              if (prop === 'background' && !parseHex(val)) {
                unSet.add('רקע מורכב ב-CSS (gradient/image ב-' + prop + ')');
                return;
              }
              targets.forEach((cls) => {
                if (!res.byClass[cls]) res.byClass[cls] = {};
                res.byClass[cls][prop] = val;
              });
              trSet.add(propLabels[prop]);
            } else {
              unSet.add('תכונת CSS לא נתמכת ב-Word: ' + prop);
            }
          });
        }
        res.translated = [...trSet];
        res.untranslated = [...unSet];
        return res;
      }
      function applyToStyle(parsed, cls, s) {
        if (!parsed || !parsed.byClass) return;
        const d = parsed.byClass[cls];
        if (!d) return;
        const basePt = (s.sz || 22) / 2;
        if (d.color) { const hx = parseHex(d.color); if (hx) s.col = hx; }
        if (d['font-size']) { const pt = toPt(d['font-size'], basePt); if (pt && pt > 3) s.sz = Math.round(pt * 2); }
        if (d['font-weight']) {
          const w = d['font-weight'].toLowerCase();
          s.b = w === 'bold' || w === 'bolder' || (+w >= 600);
        }
        if (d['text-align']) {
          const al = d['text-align'].toLowerCase();
          if (al === 'justify' || al === 'center' || al === 'right' || al === 'left' || al === 'start' || al === 'end') s.al = al;
        }
        if (d['line-height']) {
          const rawLh = d['line-height'].trim();
          const pt = /^[0-9.]+$/.test(rawLh) ? parseFloat(rawLh) * (s.sz / 2) : toPt(rawLh, s.sz / 2);
          if (pt && pt > 4) s.ln = Math.round(pt * 20);
        }
        if (d['margin-top']) { const pt = toPt(d['margin-top'], basePt); if (pt !== null && pt >= 0) s.sb = Math.round(pt * 20); }
        if (d['margin-bottom']) { const pt = toPt(d['margin-bottom'], basePt); if (pt !== null && pt >= 0) s.mb = Math.round(pt * 20); }
        if (d['margin-right']) { const pt = toPt(d['margin-right'], basePt); if (pt !== null && pt >= 0) s.indS = Math.round(pt * 20); }
        if (d['margin-left']) { const pt = toPt(d['margin-left'], basePt); if (pt !== null && pt >= 0) s.indE = Math.round(pt * 20); }
        if (d['text-indent']) { const pt = toPt(d['text-indent'], basePt); if (pt !== null) s.ti = Math.round(pt * 20); }
        if (d['background-color'] || d.background) {
          const hx = parseHex(d['background-color'] || d.background);
          if (hx) s.bg = hx;
        }
        if (d['letter-spacing']) {
          const pt = toPt(d['letter-spacing'], s.sz / 2);
          if (pt !== null && Math.abs(pt) > 0.001) s._cssLsTw = Math.round(pt * 20);
        }
        const parseBdr = (side, val) => {
          const parts = String(val || '').trim().split(/\s+/);
          let wPt = 1, st = 'single', col = '333333';
          parts.forEach((p) => {
            if (/^(solid|double|dashed|dotted)$/i.test(p)) st = p.toLowerCase() === 'solid' ? 'single' : p.toLowerCase();
            else if (parseHex(p)) col = parseHex(p);
            else { const pt = toPt(p, 1); if (pt && pt > 0) wPt = pt; }
          });
          const sz = Math.max(2, Math.min(96, Math.round(wPt * 8)));
          return '<w:' + side + ' w:val="' + st + '" w:sz="' + sz + '" w:space="4" w:color="' + col + '"/>';
        };
        if (d.border) {
          s.bd = ['top', 'left', 'bottom', 'right'].map((sd) => parseBdr(sd, d.border)).join('');
        } else {
          let bdr = '';
          ['top', 'left', 'bottom', 'right'].forEach((sd) => {
            if (d['border-' + sd]) bdr += parseBdr(sd, d['border-' + sd]);
          });
          if (bdr) s.bd = bdr;
        }
      }
      return { parse, applyToStyle };
    })();

    // --- החלת צבעים, גדלים, תמונות רקע/שער/מסגרת 9-slice/עיטורים וכל שכבות הערכה ---
    function cssFontExpr(raw) {
      const nm = String(raw || '').replace(/^s:/, '').trim();
      if (!nm) return '';
      if (typeof ff === 'function') {
        try { return ff('s:' + nm); } catch (e) {}
      }
      return '"' + nm.replace(/["'\\;{}<>]/g, '') + '", serif';
    }
    function buildFrameImageRule(frameCfg) {
      if (!frameCfg || typeof frameCfg !== 'object') return '';
      const off = openNum(frameCfg.offset);
      const insetPt = off !== null ? off : 8;
      const opNum = openNum(frameCfg.opacity);
      const op = opNum !== null ? Math.max(0, Math.min(1, opNum)) : 1;
      const bw = openNum(frameCfg.width) || 18;
      // אופן 1: תמונה יחידה עם border-image (9-slice)
      if (frameCfg.src) {
        const chk = sanitizeImageDataUrl(frameCfg.src);
        if (!chk.ok) return '';
        const sliceVal = openCssVal(frameCfg.slice !== undefined ? String(frameCfg.slice) : '30') || '30';
        return '.page:not(.cvr){position:relative!important;}' +
          '.page:not(.cvr)::after{content:""!important;position:absolute!important;inset:' + insetPt + 'pt!important;' +
          'box-sizing:border-box!important;border:' + bw + 'pt solid transparent!important;' +
          'border-image-source:url("' + chk.url + '")!important;border-image-slice:' + sliceVal + '!important;' +
          'border-image-repeat:round!important;opacity:' + op + '!important;pointer-events:none!important;z-index:3!important;}';
      }
      // אופן 2: פינות וצלעות נפרדות (corners: tl/tr/bl/br + edges: top/right/bottom/left)
      const c = frameCfg.corners || {};
      const e = frameCfg.edges || {};
      const imgs = [], pos = [], sz = [], rep = [];
      const addPart = (rawUrl, p, s, r) => {
        if (!rawUrl) return;
        const chk = sanitizeImageDataUrl(rawUrl);
        if (!chk.ok) return;
        imgs.push('url("' + chk.url + '")');
        pos.push(p);
        sz.push(s);
        rep.push(r);
      };
      addPart(c.tl, 'top left', bw + 'pt ' + bw + 'pt', 'no-repeat');
      addPart(c.tr, 'top right', bw + 'pt ' + bw + 'pt', 'no-repeat');
      addPart(c.bl, 'bottom left', bw + 'pt ' + bw + 'pt', 'no-repeat');
      addPart(c.br, 'bottom right', bw + 'pt ' + bw + 'pt', 'no-repeat');
      addPart(e.top, 'top center', 'auto ' + bw + 'pt', 'repeat-x');
      addPart(e.bottom, 'bottom center', 'auto ' + bw + 'pt', 'repeat-x');
      addPart(e.left, 'center left', bw + 'pt auto', 'repeat-y');
      addPart(e.right, 'center right', bw + 'pt auto', 'repeat-y');
      if (!imgs.length) return '';
      return '.page:not(.cvr){position:relative!important;}' +
        '.page:not(.cvr)::after{content:""!important;position:absolute!important;inset:' + insetPt + 'pt!important;' +
        'background-image:' + imgs.join(',') + '!important;background-position:' + pos.join(',') + '!important;' +
        'background-size:' + sz.join(',') + '!important;background-repeat:' + rep.join(',') + '!important;' +
        'opacity:' + op + '!important;pointer-events:none!important;z-index:3!important;}';
    }
    function applyThemeExtraCss() {
      const st = ensureStyleTag('v20-theme-extra');
      const ex = (S && S.themeExtra && typeof S.themeExtra === 'object') ? S.themeExtra : null;
      const imgs = (S && S.themeImages && typeof S.themeImages === 'object') ? S.themeImages : null;
      const rules = [];

      // גופנים ייעודיים נוספים (מילה ראשונה, הערות, פירוש, ציטוט, מספרי עמודים)
      const fwFont = cssFontExpr((S.fo && S.fo.fw) || S.fwf || '');
      if (fwFont) {
        document.body.style.setProperty('--fwf', fwFont);
      } else {
        document.body.style.removeProperty('--fwf');
      }
      const fnFont = cssFontExpr(S.fo && S.fo.fn);
      if (fnFont) rules.push('html body .footnotes,html body .footnotes .fn{font-family:' + fnFont + '!important}');
      const commFont = cssFontExpr(S.fo && S.fo.comm);
      if (commFont) rules.push('html body .footnotes .fn-b,html body .mc p.s-note{font-family:' + commFont + '!important}');
      const quoteFont = cssFontExpr(S.fo && S.fo.quote);
      if (quoteFont) rules.push('html body .mc p.s-quote,html body .pv p.s-quote{font-family:' + quoteFont + '!important}');
      const pnumFont = cssFontExpr(S.fo && S.fo.pnum);
      if (pnumFont) rules.push('html body .page .rh .pn,html body .page .rh .rp,html body .page .num{font-family:' + pnumFont + '!important}');

      // גדלי גופן לכותרת רצה מפוצלת (split / daf)
      if (ex && openNum(ex.headerBookSize)) document.body.style.setProperty('--rh-book-sz', openNum(ex.headerBookSize) + 'pt');
      else document.body.style.removeProperty('--rh-book-sz');
      if (ex && openNum(ex.headerChapterSize)) document.body.style.setProperty('--rh-chap-sz', openNum(ex.headerChapterSize) + 'pt');
      else document.body.style.removeProperty('--rh-chap-sz');
      if (ex && openNum(ex.headerNumSize)) document.body.style.setProperty('--rh-num-sz', openNum(ex.headerNumSize) + 'pt');
      else document.body.style.removeProperty('--rh-num-sz');

      if (ex) {
        const pageBg = openCssColor(ex.pageBg);
        if (pageBg) {
          rules.push('.page:not(.cvr){background:' + pageBg + '!important}');
          rules.push('.page.v20-dyn .footnotes{background:' + pageBg + '!important}');
        }
        const coverBgCol = openCssColor(ex.coverBg);
        if (coverBgCol) rules.push('.page.cvc{background:' + coverBgCol + '!important}');
        const h1Col = openCssColor(ex.h1Color || ex.headingColor);
        if (h1Col) rules.push('html body .mc p.s-title,html body .pv p.s-title{color:' + h1Col + '!important}');
        const h2Col = openCssColor(ex.h2Color || ex.headingColor);
        if (h2Col) rules.push('html body .mc p.s-sub,html body .pv p.s-sub{color:' + h2Col + '!important}');
        const h3Col = openCssColor(ex.h3Color || ex.headingColor);
        if (h3Col) rules.push('html body .mc p.s-h3,html body .pv p.s-h3{color:' + h3Col + '!important}');
        const hdrCol = openCssColor(ex.headerColor);
        if (hdrCol) rules.push('html body .page .rh,html body .page .rh span{color:' + hdrCol + '!important}');
        const ruleCol = openCssColor(ex.ruleColor || ex.accentColor);
        if (ruleCol) {
          rules.push('html body .page .rh{border-bottom-color:' + ruleCol + '!important}');
          rules.push('html body .footnotes .fnrule,html body .footnotes .fnorn i{border-color:' + ruleCol + '!important}');
        }
        const qBg = openCssColor(ex.quoteBg);
        const qBd = openCssColor(ex.quoteBorder || ex.accentColor);
        if (qBg || qBd) {
          rules.push('html body .mc p.s-quote,html body .pv p.s-quote{' + (qBg ? 'background:' + qBg + '!important;padding:4pt 8pt!important;border-radius:3pt;' : '') + (qBd ? 'border-inline-start:2.5pt solid ' + qBd + '!important;' : '') + '}');
        }
        // גדלים ללא חיתוך טווחים (openNum)
        const h1Sz = openNum(ex.h1Size);
        if (h1Sz && h1Sz > 0) rules.push('html body .mc p.s-title,html body .pv p.s-title{font-size:' + h1Sz + 'pt!important}');
        const h2Sz = openNum(ex.h2Size);
        if (h2Sz && h2Sz > 0) rules.push('html body .mc p.s-sub,html body .pv p.s-sub{font-size:' + h2Sz + 'pt!important}');
        const h3Sz = openNum(ex.h3Size);
        if (h3Sz && h3Sz > 0) rules.push('html body .mc p.s-h3,html body .pv p.s-h3{font-size:' + h3Sz + 'pt!important}');
        const ls = openNum(ex.letterSpacing);
        if (ls !== null && ls !== 0) rules.push('html body .mc p.s-body,html body .mc p.s-quote{letter-spacing:' + ls + 'em!important}');
        const pGap = openNum(ex.paragraphGap);
        if (pGap !== null && pGap > 0) rules.push('html body .mc p.s-body:not(.v20-cont){margin-bottom:' + pGap + 'pt!important}');
        const fnLh = openNum(ex.footnoteLineHeight);
        if (fnLh && fnLh > 0) rules.push('html body .footnotes .fn{line-height:' + fnLh + 'pt!important}');
        const cSz = openNum(ex.commentarySize);
        const cLh = openNum(ex.commentaryLineHeight);
        if ((cSz && cSz > 0) || (cLh && cLh > 0)) {
          rules.push('html body .footnotes .fn-b,html body .mc p.s-note{' + (cSz ? 'font-size:' + cSz + 'pt!important;' : '') + (cLh ? 'line-height:' + cLh + 'pt!important;' : '') + '}');
        }
      }

      // 4. תמונות רקע ומסגרת 9-slice מתוך הערכה
      if (imgs) {
        if (imgs.coverBg && imgs.coverBg.src) {
          const r = buildBgImageRule('.page.cvc', imgs.coverBg, 0);
          if (r) rules.push(r);
        }
        if (imgs.pageBg && imgs.pageBg.src) {
          const r = buildBgImageRule('.page:not(.cvr)', imgs.pageBg, 0);
          if (r) rules.push(r);
        }
        if (imgs.frame) {
          const r = buildFrameImageRule(imgs.frame);
          if (r) rules.push(r);
        }
        if (imgs.dividerBg && imgs.dividerBg.src) {
          const r = buildBgImageRule('.page.dvx, .page.cvr:has(.pill.dv)', imgs.dividerBg, 0);
          if (r) rules.push(r);
        }
        if (imgs.chapterOrnament && imgs.chapterOrnament.src) {
          const chk = sanitizeImageDataUrl(imgs.chapterOrnament.src);
          if (chk.ok) {
            const h = openNum(imgs.chapterOrnament.height) || 18;
            const op = openNum(imgs.chapterOrnament.opacity);
            const fit = openCssVal(imgs.chapterOrnament.size || imgs.chapterOrnament.fit) || 'contain';
            const pos = openCssVal(imgs.chapterOrnament.position) || 'center center';
            const rep = imgs.chapterOrnament.fit === 'repeat' ? 'repeat-x' : 'no-repeat';
            rules.push(
              'html body .mc p.s-sep,html body .pv p.s-sep{background-image:url("' + chk.url + '")!important;' +
              'background-size:' + fit + '!important;background-position:' + pos + '!important;background-repeat:' + rep + '!important;' +
              'height:' + h + 'pt!important;min-height:' + h + 'pt!important;' +
              (op !== null ? 'opacity:' + Math.max(0, Math.min(1, op)) + '!important;' : '') + '}'
            );
          }
        }
      }

      st.textContent = rules.join('\n');
      applyThemeFontFiles();
      applyThemeCustomCss();
      applyThemePageRules();
    }
    window.applyThemeExtraCss = applyThemeExtraCss;

    // חיבור ל-applyLook כך שכל שכבות הערכה (extra, fontFiles, customCss, customStyles, pageRules, wmode, fwf) נשארות מסונכרנות
    if (typeof window.applyLook === 'function' && !window.applyLook.__v24ThemeWrapped) {
      const prevApplyLook = window.applyLook;
      const wrappedApplyLook = function applyLookV24() {
        const r = prevApplyLook.apply(this, arguments);
        try {
          applyThemeExtraCss();
          syncThemeCustomStyles();
          // Sync V25/V26 body classes & CSS variables
          const b = document.body;
          b.dataset.wmode = S.wmode || 'classic';
          if ($('v20Wmode')) $('v20Wmode').value = S.wmode || 'classic';
          if ($('v20FwNum')) $('v20FwNum').checked = !!S.fwNum;
          if ($('v20FwNumMode')) $('v20FwNumMode').value = getFwNumMode();
          if ($('fo_fw')) $('fo_fw').value = (S.fo && S.fo.fw) || S.fwf || '';
          b.classList.toggle('v25-mirror-margins', !!S.mirrorMargins);
          if (S.mirrorMargins) {
            const m0 = marg();
            b.style.setProperty('--m-inner', m0.r + 'pt');
            b.style.setProperty('--m-outer', m0.l + 'pt');
          } else {
            b.style.removeProperty('--m-inner');
            b.style.removeProperty('--m-outer');
          }
          b.classList.toggle('v25-widows-orphans', !!S.keepWidowsOrphans);
          b.classList.toggle('v25-keep-heads', !!S.keepHeadingsNext);
          b.classList.toggle('v25-pure-black-print', !!S.pureBlackPrint);
          b.classList.toggle('v25-spread-view', !!S.spreadView);
          b.classList.toggle('v25-spread-single-cover', S.spreadSingleCover !== false);
          const wcHint = $('v25WordCssHint');
          if (wcHint) wcHint.hidden = !(S.themeCustomCss && S.themeCustomCss.trim());
        } catch (e) {}
        return r;
      };
      wrappedApplyLook.__v24ThemeWrapped = true;
      window.applyLook = wrappedApplyLook;
    }

    // ניקוי ערכי themeExtra מתנגשים כשהמשתמש משנה ידנית הגדרות
    const clearExtra = (keys) => {
      if (!S.themeExtra) return;
      keys.forEach((k) => { delete S.themeExtra[k]; });
      applyThemeExtraCss();
    };
    const bindClear = (id, ev, keys) => {
      const el = $(id);
      if (el) el.addEventListener(ev, () => clearExtra(keys));
    };
    bindClear('bcol', 'input', ['bodyColor']);
    bindClear('bcolr', 'click', ['bodyColor']);
    const bkClrEl = $('bktype');
    if (bkClrEl) {
      bkClrEl.addEventListener('change', () => {
        if (String(bkClrEl.value || '').startsWith('theme:')) return;
        clearExtra(['pageBg', 'headingColor', 'h1Color', 'h2Color', 'h3Color', 'headerColor', 'ruleColor', 'quoteBg', 'quoteBorder', 'accentColor', 'h1Size', 'h2Size', 'h3Size', 'letterSpacing', 'paragraphGap']);
      });
    }

    const BUILTIN_THEMES = [
      {
        schemaVersion: 2,
        id: 'builtin-musar-machshava',
        builtin: true,
        name: 'סגנון מוסר מחשבה',
        description: 'עימוד מודרני בסגנון ספרי הגות והדרכה: טור יחיד, גופן סאנס-סריף נקי, יישור דו-צדדי, מרווח שורות נדיב, כותרת רצה עם קו תחתון ומספר עמוד, וכותרת משנה בתיבה אפורה מעוגלת.',
        version: '1.0',
        author: '',
        layout: {
          cols: 1,
          columnGap: 18,
          pageSize: 'custom',
          pageWidth: 176,
          pageHeight: 250,
          margins: { top: 70, bottom: 58, left: 62, right: 62 },
          colBalance: false,
          fullWidthStyles: [],
          headerTop: 38
        },
        fonts: {
          body: 'Frank Ruehl CLM',
          head: 'Frank Ruehl CLM',
          header: 'Frank Ruehl CLM',
          emphasis: 'Frank Ruehl CLM',
          cover: 'Frank Ruehl CLM',
          dedication: 'Frank Ruehl CLM',
          credits: 'Frank Ruehl CLM'
        },
        typography: {
          bodySize: 12,
          lineHeight: 18,
          align: 'justify',
          lastLineCenter: false,
          indent: false,
          indentValue: 14,
          firstWordBold: false,
          windowSize: '0.97',
          paragraphGap: 9,
          wordSpacing: 0
        },
        headings: {
          h1: { style: 'bold', spaceBefore: 30, spaceAfter: 14, size: 19, align: 'right', preset: '' },
          h2: { style: 'bold', spaceBefore: 28, spaceAfter: 13, size: 13.5, align: 'right', preset: '' },
          h3: { style: 'bold', spaceBefore: 9, spaceAfter: 3, size: 12.5, align: 'right', preset: '' }
        },
        ornaments: {
          betweenChapters: false,
          pageFrame: 'none',
          headerStyle: 'rh',
          pageNumbers: 'he',
          footnoteRule: 'short',
          footnoteCols: '1',
          footnoteSize: 9.5,
          runningHeaderStyle: 'daf',
          headerContent: 'both'
        },
        colors: {
          text: '#111111',
          pageBg: '#ffffff'
        },
        customCss: [
          '',
          '.rh.rh-src.rh-daf{display:flex!important;justify-content:space-between!important;align-items:baseline!important;gap:0!important;padding-bottom:5pt!important;border:0!important;border-bottom:1.5pt solid #b0b0b0!important}',
          '.rh-daf .rw{order:1;font-size:11.5pt!important;font-weight:700!important;color:#000!important;flex:none;margin:0!important}',
          '.rh-daf .rw.rw-1{margin-inline-end:.32em!important}',
          '.rh-daf .rm{order:2;font-size:11.5pt!important;font-weight:400!important;color:#4a4a4a!important;flex:1 1 auto!important;text-align:right;margin:0 8pt!important;min-width:0}',
          '.rh-daf .rp{order:3;font-size:11.5pt!important;font-weight:400!important;color:#707070!important;flex:none;margin:0!important}',
          ".rh-daf .rp::before{content:'|';display:inline-block;margin-left:8pt;color:#8a8a8a}",
          'p.s-body, p.s-quote { text-align: justify; text-align-last: auto; hyphens: none; }',
          'p.s-body, p.s-quote, p.s-title, p.s-sub, p.s-h3 { text-rendering: geometricPrecision; -webkit-font-smoothing: antialiased; }',
          "p.s-title { display:block; background:none; border:0; border-radius:0; padding:0; text-align:right!important; font-family:'Frank Ruehl CLM','FrankRuehl','Frank Ruehl','David',serif!important; font-size:19pt!important; line-height:25pt!important; font-weight:700!important; color:#222; }",
          "p.s-sub { display:block; width:fit-content; max-width:100%; background:linear-gradient(to left,#b8b8ba 0,#b8b8ba 3pt,transparent 3pt,transparent 6pt,#b8b8ba 6pt,#b8b8ba 9pt,transparent 9pt,transparent 18pt,#e6e6e8 18pt); border-radius:16pt 0 0 16pt; border:0; padding:2pt 30pt 2pt 12pt; text-align:right!important; font-family:'Frank Ruehl CLM','FrankRuehl','Frank Ruehl','David',serif!important; font-size:13.5pt!important; line-height:16pt!important; font-weight:700!important; color:#222; }",
          'p.s-h3 { font-size:12.5pt!important; line-height:18pt!important; font-weight:700!important; }',
          'p.s-quote { font-weight:400; font-size:12pt; line-height:18pt; margin:0; padding:0 17% 0 0; font-style:normal; }',
          'p.s-quote small, p.s-quote .note { font-size:10pt; font-weight:400; }',
          'p.s-body b, p.s-body strong, p.s-quote b, p.s-quote strong { font-weight:700; }',
          ''
        ].join('\n'),
        state: {
          hs: 'rh',
          rhBarStyle: 'none',
          hct: 'split',
          rhStyle: '',
          hr: '',
          hl: ''
        }
      },
      {
        schemaVersion: 2,
        id: 'builtin-vilna-17x24-photo',
        builtin: true,
        name: 'וילנא – ספר דפוס (17×24, שני טורים) – מותאם לתמונה',
        description: 'עימוד בסגנון ספרי קודש: גופן וילנא, שני טורים, גוף 11pt, מילת פתיחה מודגשת 13pt, כותרת רצה עם שם הספר 16pt, יישור דו-צדדי ושורה אחרונה ממורכזת.',
        version: '1.2',
        author: '',
        layout: {
          cols: 2,
          columnGap: 18,
          pageSize: 'custom',
          pageWidth: 170,
          pageHeight: 240,
          margins: { top: 78, bottom: 52, left: 41, right: 41 },
          colBalance: true,
          fullWidthStyles: [],
          headerTop: 39
        },
        fonts: {
          body: 'Guttman Vilna',
          head: 'Guttman Vilna',
          header: 'Guttman Vilna',
          emphasis: 'Guttman Vilna',
          cover: 'Guttman Vilna',
          dedication: 'Guttman Vilna',
          credits: 'Guttman Vilna'
        },
        typography: {
          bodySize: 13.6,
          lineHeight: 23.2,
          align: 'justify',
          lastLineCenter: true,
          indent: false,
          indentValue: 14,
          firstWordBold: true,
          windowSize: '0.97',
          paragraphGap: 6,
          wordSpacing: -0.04
        },
        headings: {
          h1: { style: 'bold', spaceBefore: 28, spaceAfter: 6, size: 13, align: 'center', preset: '' },
          h2: { style: 'bold', spaceBefore: 28, spaceAfter: 6, size: 13, align: 'center', preset: '' },
          h3: { style: 'bold', spaceBefore: 6, spaceAfter: 3, size: 13, preset: '' }
        },
        ornaments: {
          betweenChapters: false,
          pageFrame: 'none',
          headerStyle: 'rh',
          pageNumbers: 'he',
          footnoteRule: 'full',
          footnoteCols: '1',
          footnoteSize: 9.5,
          runningHeaderStyle: 'daf',
          headerContent: 'both'
        },
        colors: {
          text: '#000000',
          pageBg: '#ffffff'
        },
        customCss: [
          '',
          '.rh.rh-src.rh-daf{justify-content:flex-start!important;gap:0!important;align-items:baseline!important;padding-bottom:0!important;border:0!important}',
          '.rh-daf .rw{font-size:16pt!important;font-weight:700!important;color:#000!important;flex:none}',
          '.rh-daf .rm{font-size:12pt!important;font-weight:400!important;color:#000!important;flex:1 1 auto!important;text-align:center;margin:0 33pt!important;min-width:0}',
          '.rh-daf .rp{font-size:11pt!important;font-weight:400!important;color:#000!important}',
          '.rh-daf>.rp:first-child+.rw{margin-inline-start:72pt}',
          '.rh-daf>.rp:first-child~.rm+.rw{margin-inline-end:80pt}',
          '.rh-daf>.rw:first-child{margin-inline-start:80pt}',
          '.rh-daf>.rw:first-child~.rp{margin-inline-start:72pt}',
          'p.s-body, p.s-quote { text-align: justify; text-align-last: auto; }',
          'p.s-body, p.s-quote { hyphens: auto; word-spacing: -0.04em; }',
          'p.s-body, p.s-quote, p.s-title, p.s-sub, p.s-h3 { text-rendering: geometricPrecision; -webkit-font-smoothing: antialiased; }',
          '.mc.two p.s-title,.mc.two p.s-sub{font-size:13pt!important;line-height:18pt!important}',
          '.mc.two p.s-h3{font-size:12pt!important;line-height:18pt!important}',
          '.mc.two p.s-body b,.mc.two p.s-body strong{font-weight:400!important}',
          ''
        ].join('\n'),
        state: {
          hs: 'rh',
          rhBarStyle: 'none',
          hct: 'split',
          rhStyle: '',
          hr: '',
          hl: ''
        }
      },
      {
        schemaVersion: 2,
        id: 'builtin-halacha-single-2fn',
        builtin: true,
        name: 'סגנון הלכה - טור יחיד והערות בשני טורים',
        description: 'עימוד בסגנון עיטורי מרדכי: גוף בטור אחד, הערות בשני טורים, כותרת רצה, מפריד מעוטר וכותרות משנה מיושרות לימין.',
        version: '2.0',
        author: '',
        layout: {
          cols: 1,
          columnGap: 22,
          pageSize: 'custom',
          pageWidth: 176,
          pageHeight: 250,
          margins: { top: 52, bottom: 40, left: 22, right: 22 },
          colBalance: false,
          fullWidthStyles: ['title', 'sub', 'quote', 'h1', 'h2'],
          headerTop: 24
        },
        fonts: {
          body: 'Guttman Vilna',
          head: 'Guttman Vilna',
          header: 'Guttman Vilna',
          emphasis: 'Guttman Vilna',
          cover: 'Guttman Vilna',
          dedication: 'Guttman Vilna',
          credits: 'Guttman Vilna'
        },
        typography: {
          bodySize: 13.6,
          lineHeight: 19.5,
          align: 'justify',
          lastLineCenter: false,
          indent: false,
          indentValue: 14,
          firstWordBold: false,
          windowSize: '',
          paragraphGap: 4,
          wordSpacing: 0,
          windowMode: 'classic'
        },
        headings: {
          h1: { style: 'bold', spaceBefore: 14, spaceAfter: 12, size: 19, align: 'center', preset: '' },
          h2: { style: 'bold', spaceBefore: 14, spaceAfter: 8, size: 13.6, align: 'right', preset: '' },
          h3: { style: 'bold', spaceBefore: 8, spaceAfter: 4, size: 13.6, align: 'right', preset: '' }
        },
        ornaments: {
          betweenChapters: false,
          pageFrame: 'none',
          headerStyle: 'rh',
          pageNumbers: 'he',
          footnoteRule: 'orn',
          footnoteCols: '2',
          footnoteSize: 10,
          runningHeaderStyle: 'daf',
          headerContent: 'both'
        },
        colors: {
          text: '#000000',
          pageBg: '#ffffff'
        },
        customCss: [
          '.rh.rh-src.rh-daf{display:flex!important;justify-content:space-between!important;align-items:baseline!important;gap:0!important;padding-bottom:0!important;border:0!important}',
          '.rh-daf .rw{font-size:17pt!important;font-weight:700!important;color:#000!important;flex:none;margin:0!important}',
          '.rh-daf .rm{font-size:10pt!important;font-weight:400!important;color:#000!important;flex:none!important;text-align:center;margin:0 12pt!important;min-width:0}',
          '.rh-daf .rp{font-size:12pt!important;font-weight:400!important;color:#000!important;margin:0!important}',
          'p.s-body, p.s-quote { text-align: justify; text-align-last: auto; hyphens: manual; word-spacing: 0; }',
          'p.s-body, p.s-quote, p.s-title, p.s-sub, p.s-h3 { text-rendering: geometricPrecision; -webkit-font-smoothing: antialiased; }',
          'p.s-title { text-align:center!important; font-size:19pt!important; line-height:26pt!important; font-weight:700!important; }',
          'p.s-quote { padding:0 9%; font-size:13.6pt; line-height:22pt; font-weight:400; text-align:center; text-align-last:center; }',
          'p.s-sub { display:block!important; text-align:right!important; font-size:13.6pt!important; line-height:19.5pt!important; font-weight:700!important; margin-top:8pt; }',
          'p.s-sub::before, p.s-sub::after { content:none!important; display:none!important; background:none!important; }',
          'p.s-h3 { text-align:right!important; font-size:13.6pt!important; line-height:19.5pt!important; font-weight:700!important; margin-top:8pt; }',
          '.footnotes.fnx .fnorn i{height:0;border-top:.7pt solid #000;border-bottom:0}',
          '.footnotes.fnx .fnorn b{font-size:9pt}',
          '.footnotes.fnx .fnorn b::before{content:"\\223F\\00a0"}.footnotes.fnx .fnorn b::after{content:"\\00a0\\223F"}',
          ''
        ].join('\n'),
        state: {
          hs: 'rh',
          rhBarStyle: 'none',
          hct: 'split',
          rhStyle: '',
          hr: '',
          hl: '',
          fnlt: 'ציצין ופרחים'
        }
      },
      {
        schemaVersion: 2,
        id: 'builtin-vilna-print',
        builtin: true,
        name: 'וילנא – ספר דפוס תורני (17×24, שני טורים)',
        description: 'עימוד ספרי קודש קלאסי: גופן וילנא, שני טורים, כותרת רצה מפוצלת ללא קו, כותרות ממורכזות ללא מסגרת, חלון צמוד לימין ושורה אחרונה ממורכזת.',
        version: '2.0',
        templateClass: '',
        layout: {
          cols: 2,
          columnGap: 18,
          pageSize: 'custom',
          pageWidth: 170,
          pageHeight: 240,
          margins: { top: 56, bottom: 50, left: 36, right: 36 },
          headerTop: 22,
          headerGap: 14,
          colBalance: true,
          fullWidthStyles: []
        },
        fonts: {
          body: 'Guttman Vilna',
          head: 'Guttman Vilna',
          header: 'Guttman Vilna',
          emphasis: 'Guttman Vilna',
          cover: 'Guttman Vilna',
          dedication: 'Guttman Vilna',
          credits: 'Guttman Vilna'
        },
        typography: {
          bodySize: 11,
          lineHeight: 15,
          bodyWeight: '400',
          align: 'justify',
          lastLineCenter: true,
          indent: false,
          indentValue: 0,
          firstWordBold: true,
          windowSize: '1.22',
          windowMode: 'tight',
          paragraphGap: 5,
          wordSpacing: -0.02
        },
        headings: {
          h1: { style: 'bold', preset: '', bold: 'b', align: 'c', spaceBefore: 12, spaceAfter: 5, size: 13.5, newPage: false },
          h2: { style: 'plain', preset: '', bold: 'b', align: 'c', spaceBefore: 10, spaceAfter: 4, size: 12.5 },
          h3: { style: 'plain', preset: '', bold: 'b', align: 'c', spaceBefore: 6, spaceAfter: 3, size: 11.5 }
        },
        ornaments: {
          betweenChapters: false,
          pageFrame: 'none',
          headerStyle: 'rh',
          runningHeaderStyle: 'split',
          headerBookSize: 16,
          headerChapterSize: 11.5,
          headerNumSize: 11,
          headerBar: false,
          headerRule: 'none',
          pageNumbers: 'he',
          footnoteRule: 'full',
          footnoteCols: '1',
          footnoteSize: 9.5
        },
        colors: {
          text: '#000000',
          pageBg: '#ffffff',
          h1: '#000000',
          h2: '#000000',
          h3: '#000000',
          header: '#000000'
        },
        cover: { showCover: true, showCredits: true, coverStyle: 'frame', creditsStyle: 'simple' },
        customCss: [
          '.page { -webkit-font-smoothing: subpixel-antialiased; }',
          '.mc p.s-title, .mc p.s-sub, .mc p.s-h3 { line-height: 1.32; }'
        ].join('\n')
      },
      {
        schemaVersion: 1,
        id: 'builtin-tm1',
        builtin: true,
        name: 'הלכה עם ביאור תחתון (תבנית 1)',
        description: 'טור עליון מרווח בגופן Frank Ruhl Libre עם מדור ביאורים דו-טורי ומפריד מעוטר (שער קלאסי + פרטים במסגרת).',
        version: '1.0',
        templateClass: 'tm1',
        layout: { cols: 1, columnGap: 18, pageSize: 'b5', margins: { top: 62, bottom: 62, left: 60, right: 60 }, colBalance: true },
        fonts: { body: 'Frank Ruhl Libre', head: 'Frank Ruhl Libre', header: 'Frank Ruhl Libre', emphasis: 'Frank Ruhl Libre', cover: 'Frank Ruhl Libre' },
        typography: { bodySize: 13, lineHeight: 19.5, align: 'justify', lastLineCenter: false, indent: false, firstWordBold: true, windowSize: '', wordSpacing: 0.04 },
        headings: { h1: { style: 'bold', spaceBefore: 12, spaceAfter: 8, newPage: false }, h2: { style: 'pill', spaceBefore: 8, spaceAfter: 8 }, h3: { style: 'dots', spaceBefore: 6, spaceAfter: 8 } },
        ornaments: { headerStyle: 'rh', runningHeaderStyle: 'bc', pageNumbers: 'he', footnoteRule: 'orn', footnoteCols: '2', footnoteSize: 10.5, footnoteMark: 'heb', footnoteMarkStyle: 'dot' },
        cover: { showCover: true, showCredits: true, coverStyle: 'classic', creditsStyle: 'frame' },
        colors: { text: '#231f20', pageBg: '#ffffff' }
      },
      {
        schemaVersion: 1,
        id: 'builtin-tm2',
        builtin: true,
        name: 'קונטרס דו-טורי קלאסי (תבנית 2)',
        description: 'שני טורים מאוזנים ב-David Libre, כותרות Frank Ruhl Libre, מילת פתיחה מוגדלת ושורה אחרונה ממורכזת.',
        version: '1.0',
        templateClass: 'tm2',
        layout: { cols: 2, columnGap: 18, pageSize: 'b5', margins: { top: 64, bottom: 64, left: 62, right: 62 }, colBalance: true, fullWidthStyles: ['s-title', 's-sub', 's-label'] },
        fonts: { body: 'David Libre', head: 'Frank Ruhl Libre', header: 'Frank Ruhl Libre', emphasis: 'David Libre', cover: 'Frank Ruhl Libre' },
        typography: { bodySize: 11, lineHeight: 16.5, align: 'justify', lastLineCenter: true, indent: false, firstWordBold: true, windowSize: '1.35', wordSpacing: 0.02 },
        headings: { h1: { style: 'bold', spaceBefore: 12, spaceAfter: 10, newPage: false }, h2: { style: 'under', spaceBefore: 8, spaceAfter: 8 }, h3: { style: 'dots', spaceBefore: 6, spaceAfter: 6 } },
        ornaments: { headerStyle: 'rh', runningHeaderStyle: 'sl', pageNumbers: 'he', footnoteRule: 'full', footnoteCols: '1', footnoteSize: 9, footnoteMark: 'num', footnoteMarkStyle: 'plain' },
        cover: { showCover: true, showCredits: true, coverStyle: 'frame', creditsStyle: 'simple' },
        colors: { text: '#231f20', pageBg: '#ffffff' }
      },
      {
        schemaVersion: 1,
        id: 'builtin-tm3',
        builtin: true,
        name: 'מערכות וביאורים (תבנית 3)',
        description: 'שני טורים מרווחים בגופן Noto Serif Hebrew עם כותרות Suez One מודגשות וקו כפול (שער לוח אפור + פרטים מעוטר).',
        version: '1.0',
        templateClass: 'tm3',
        layout: { cols: 2, columnGap: 20, pageSize: 'b5', margins: { top: 70, bottom: 70, left: 68, right: 68 }, colBalance: true, fullWidthStyles: ['s-title', 's-sub'] },
        fonts: { body: 'Noto Serif Hebrew', head: 'Suez One', header: 'Suez One', emphasis: 'Noto Serif Hebrew', cover: 'Suez One' },
        typography: { bodySize: 11.8, lineHeight: 20, align: 'justify', lastLineCenter: false, indent: false, firstWordBold: true, windowSize: '1.2', wordSpacing: 0.03 },
        headings: { h1: { newPage: false } },
        ornaments: { headerStyle: 'rh', runningHeaderStyle: 'bg', pageNumbers: 'he', footnoteRule: 'full', footnoteCols: '1', footnoteSize: 9.5, footnoteMark: 'heb', footnoteMarkStyle: 'dot' },
        cover: { showCover: true, showCredits: true, coverStyle: 'panel', creditsStyle: 'orn' },
        colors: { text: '#231f20', pageBg: '#ffffff' }
      },
      {
        schemaVersion: 1,
        id: 'builtin-tm4',
        builtin: true,
        name: 'חבורה ושיעורים דו-טורי (תבנית 4)',
        description: 'גוף Tinos חד וכותרות Miriam Libre נקיות עם כותרת משנה ממוסגרת ושני טורים (שער מעוטר + פרטים פינות קטומות).',
        version: '1.0',
        templateClass: 'tm4',
        layout: { cols: 2, columnGap: 16, pageSize: 'b5', margins: { top: 60, bottom: 60, left: 64, right: 64 }, colBalance: true, fullWidthStyles: ['s-title', 's-sub'] },
        fonts: { body: 'Tinos', head: 'Miriam Libre', header: 'Miriam Libre', emphasis: 'Tinos', cover: 'Miriam Libre' },
        typography: { bodySize: 11.5, lineHeight: 17.5, align: 'justify', lastLineCenter: false, indent: false, firstWordBold: true, windowSize: '1.2', wordSpacing: 0.02 },
        headings: { h1: { newPage: false } },
        ornaments: { headerStyle: 'rh', runningHeaderStyle: 'daf', pageNumbers: 'he', footnoteRule: 'half', footnoteCols: '1', footnoteSize: 9, footnoteMark: 'num', footnoteMarkStyle: 'paren' },
        cover: { showCover: true, showCredits: true, coverStyle: 'orn', creditsStyle: 'notch' },
        colors: { text: '#231f20', pageBg: '#ffffff' }
      },
      {
        schemaVersion: 1,
        id: 'builtin-kuntres-iyun',
        builtin: true,
        name: 'קונטרס עיון A4 דו-טורי (תבנית 5)',
        description: 'דף A4 עם שוליים שווים (56pt), שני טורים מאוזנים, מילת פתיחה מודגשת ושורה אחרונה ממורכזת.',
        version: '1.0',
        templateClass: 'kuntres_iyun',
        layout: { cols: 2, columnGap: 17.8, pageSize: 'a4', margins: { top: 54, bottom: 54, left: 56, right: 56 }, headerTop: 24, headerGap: 12, colBalance: true, fullWidthStyles: ['s-title'] },
        fonts: { body: 'Tinos', head: 'Frank Ruhl Libre', header: 'Tinos', emphasis: 'Tinos' },
        typography: { bodySize: 12.15, lineHeight: 18.2, align: 'justify', lastLineCenter: true, indent: false, firstWordBold: true, windowSize: '' },
        headings: { h1: { newPage: false } },
        ornaments: { headerStyle: 'rh', headerContent: 'alt', pageNumbers: 'he', footnoteRule: 'full', footnoteAlign: 'center' },
        cover: { showCover: false, showCredits: false },
        colors: { text: '#231f20', pageBg: '#ffffff' }
      },
      {
        schemaVersion: 2,
        id: 'builtin-midrash-warm',
        builtin: true,
        name: 'מהדורת קודש מהודרת (גוון קלף ובורדו)',
        description: 'ערכת נושא עשירה בסכמה 2: רקע קלף עדין, כותרות בורדו, מסגרת ציטוטים, והסתרת כותרת רצה בעמוד פתיחת פרק.',
        version: '2.0',
        templateClass: '',
        layout: { cols: 1, columnGap: 18, pageSize: 'b5', margins: { top: 64, bottom: 64, left: 62, right: 62 }, colBalance: true },
        fonts: { body: 'Frank Ruhl Libre', head: 'Frank Ruhl Libre', header: 'Frank Ruhl Libre', emphasis: 'Frank Ruhl Libre', cover: 'Frank Ruhl Libre' },
        typography: { bodySize: 12.2, lineHeight: 19, align: 'justify', lastLineCenter: false, indent: true, indentValue: 16, firstWordBold: true, windowSize: '1.2', paragraphGap: 3 },
        headings: { h1: { style: 'bold', preset: 'orn', spaceBefore: 14, spaceAfter: 10, size: 19, newPage: false }, h2: { style: 'under', spaceBefore: 10, spaceAfter: 7, size: 14.5 }, h3: { style: 'dots', spaceBefore: 6, spaceAfter: 6 } },
        ornaments: { betweenChapters: true, betweenLevel: '1', pageFrame: 'double', pageFrameInset: 10, pageFrameColor: '#7c2d12', headerStyle: 'rh', runningHeaderStyle: 'bc', pageNumbers: 'he', footnoteRule: 'orn', footnoteCols: '2', footnoteSize: 9, footnoteHang: 'hang' },
        colors: { text: '#1f1a17', pageBg: '#fcfaf3', h1: '#6b1d1d', h2: '#7c2d12', h3: '#4a3728', header: '#5c4033', rule: '#b08d57', quoteBg: '#f6f0e2', quoteBorder: '#b08d57', accent: '#7c2d12' },
        cover: { showCover: true, showCredits: true, coverStyle: 'orn', creditsStyle: 'orn', dedicationStyle: 'lamp' },
        pageRules: { chapterFirst: { headerDisplay: 'hide', pageNumberPos: 'bottom-center' } }
      }
    ];

    // IndexedDB אחסון משאבים כבדים של ערכות נושא (images / fontFiles) עם נפילה בטוחה ל-localStorage
    const IDB_NAME = 'bk3_theme_assets';
    const IDB_STORE = 'assets';
    const idbAssetsMem = new Map();
    const ThemeAssetDB = {
      _dbPromise: null,
      supported() { return typeof indexedDB !== 'undefined'; },
      open() {
        if (!this.supported()) return Promise.resolve(null);
        if (this._dbPromise) return this._dbPromise;
        this._dbPromise = new Promise((resolve) => {
          try {
            const req = indexedDB.open(IDB_NAME, 1);
            req.onupgradeneeded = () => {
              const db = req.result;
              if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE, { keyPath: 'id' });
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
          } catch (e) { resolve(null); }
        });
        return this._dbPromise;
      },
      async put(id, images, fontFiles) {
        if (!id) return false;
        idbAssetsMem.set(id, { images: images || null, fontFiles: fontFiles || null });
        const db = await this.open();
        if (!db) return false;
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).put({ id, images: images || null, fontFiles: fontFiles || null });
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
          } catch (e) { resolve(false); }
        });
      },
      async del(id) {
        idbAssetsMem.delete(id);
        const db = await this.open();
        if (!db) return;
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).delete(id);
        } catch (e) {}
      },
      async loadAll() {
        const db = await this.open();
        if (!db) return;
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(IDB_STORE, 'readonly');
            const req = tx.objectStore(IDB_STORE).getAll();
            req.onsuccess = () => {
              (req.result || []).forEach((row) => {
                if (row && row.id) idbAssetsMem.set(row.id, { images: row.images || null, fontFiles: row.fontFiles || null });
              });
              resolve();
            };
            req.onerror = () => resolve();
          } catch (e) { resolve(); }
        });
      }
    };
    ThemeAssetDB.loadAll().then(() => {
      try { if (typeof renderThemesPane === 'function') renderThemesPane(); } catch (e) {}
    });

    function hydrateThemeAssets(t) {
      if (!t || typeof t !== 'object') return t;
      const mem = idbAssetsMem.get(t.id);
      if (!mem) return t;
      const copy = Object.assign({}, t);
      if ((!copy.images || !Object.keys(copy.images).length) && mem.images) copy.images = mem.images;
      if ((!copy.fontFiles || !copy.fontFiles.length) && mem.fontFiles) copy.fontFiles = mem.fontFiles;
      return copy;
    }

    function loadUserThemes() {
      let fromLs = [];
      try {
        const raw = localStorage.getItem(LS_THEMES_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) fromLs = parsed;
        }
      } catch (e) {}
      const fromProj = Array.isArray(S.customThemes) ? S.customThemes : [];
      const map = new Map();
      // ערכות מהפרויקט גוברות + השלמת נכסים מ-IndexedDB
      [...fromLs, ...fromProj].forEach((t) => {
        if (t && typeof t === 'object' && t.id && t.name) map.set(t.id, hydrateThemeAssets(t));
      });
      return [...map.values()];
    }

    function estimateThemeBytes(theme) {
      try { return new Blob([JSON.stringify(theme)]).size; } catch (e) { return 0; }
    }
    function formatBytesHe(b) {
      if (b < 1024) return b + ' B';
      if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
      return (b / 1048576).toFixed(2) + ' MB';
    }

    // 10. שמירה בפרויקט + IndexedDB לנכסים כבדים + מטא-דאטה קל ב-localStorage (עם fallback מלא)
    function saveUserThemes(list) {
      const cleanList = list.filter((t) => t && !t.builtin);
      S.customThemes = cleanList;
      const hasIdb = ThemeAssetDB.supported();
      const lsList = cleanList.map((t) => {
        const hasHeavy = (t.images && Object.keys(t.images).length) || (Array.isArray(t.fontFiles) && t.fontFiles.length);
        if (hasIdb && hasHeavy) {
          ThemeAssetDB.put(t.id, t.images || null, t.fontFiles || null);
          const light = Object.assign({}, t, { _hasIdbAssets: true });
          delete light.images;
          delete light.fontFiles;
          return light;
        }
        return t;
      });
      try {
        localStorage.setItem(LS_THEMES_KEY, JSON.stringify(lsList));
        return { lsOk: true, idbUsed: hasIdb };
      } catch (e) {
        return {
          lsOk: false,
          error: 'הזיכרון המקומי של הדפדפן (localStorage) מלא — הערכה נשמרה בתוך הפרויקט הנוכחי (ונכסי התמונות/גופנים ב-IndexedDB). מומלץ לייצא גם ל-JSON.'
        };
      }
    }

    // --- 1 & 2. אימות פתוח (Schema v1 + v2) + דוח מלא ללא התעלמות שקטה ---
    const KNOWN_TOP_KEYS = new Set([
      'schemaVersion', 'id', 'builtin', 'name', 'description', 'version', 'author', 'notes', '_notes', '_fieldNotes',
      'templateClass', 'layout', 'fonts', 'typography', 'headings', 'ornaments', 'colors', 'cover',
      'state', 'images', 'fontFiles', 'customCss', 'customStyles', 'frontMatter', 'pageRules'
    ]);

    function normalizeImageSlot(rawSlot, slotPath, rep) {
      if (typeof rawSlot === 'string') {
        const chk = sanitizeImageDataUrl(rawSlot);
        if (!chk.ok) { rep.skipped.push({ field: slotPath, reason: chk.reason }); return null; }
        return { src: chk.url };
      }
      if (rawSlot && typeof rawSlot === 'object' && !Array.isArray(rawSlot)) {
        // תמיכה ב-images.frame (9-slice: corners + edges או border-image עם slice)
        if (rawSlot.corners || rawSlot.edges || rawSlot.slice !== undefined) {
          const outFrame = {};
          let anyValid = false;
          if (rawSlot.src || rawSlot.dataUrl || rawSlot.url) {
            const chk = sanitizeImageDataUrl(rawSlot.src || rawSlot.dataUrl || rawSlot.url);
            if (chk.ok) { outFrame.src = chk.url; anyValid = true; }
            else rep.skipped.push({ field: slotPath + '.src', reason: chk.reason });
          }
          if (rawSlot.corners && typeof rawSlot.corners === 'object') {
            const oC = {};
            ['tl', 'tr', 'bl', 'br'].forEach((ck) => {
              if (!rawSlot.corners[ck]) return;
              const chk = sanitizeImageDataUrl(rawSlot.corners[ck]);
              if (chk.ok) { oC[ck] = chk.url; anyValid = true; }
              else rep.skipped.push({ field: slotPath + '.corners.' + ck, reason: chk.reason });
            });
            if (Object.keys(oC).length) outFrame.corners = oC;
          }
          if (rawSlot.edges && typeof rawSlot.edges === 'object') {
            const oE = {};
            ['top', 'right', 'bottom', 'left'].forEach((ek) => {
              if (!rawSlot.edges[ek]) return;
              const chk = sanitizeImageDataUrl(rawSlot.edges[ek]);
              if (chk.ok) { oE[ek] = chk.url; anyValid = true; }
              else rep.skipped.push({ field: slotPath + '.edges.' + ek, reason: chk.reason });
            });
            if (Object.keys(oE).length) outFrame.edges = oE;
          }
          if (!anyValid) {
            rep.skipped.push({ field: slotPath, reason: 'מסגרת 9-slice חייבת לכלול src תקין או corners/edges תקינים (data:image/...)' });
            return null;
          }
          if (rawSlot.slice !== undefined) outFrame.slice = openCssVal(String(rawSlot.slice));
          if (rawSlot.width !== undefined) { const n = openNum(rawSlot.width); if (n !== null) outFrame.width = n; }
          if (rawSlot.offset !== undefined) { const n = openNum(rawSlot.offset); if (n !== null) outFrame.offset = n; }
          if (rawSlot.opacity !== undefined) { const n = openNum(rawSlot.opacity); if (n !== null) outFrame.opacity = n; }
          return outFrame;
        }
        const srcRaw = rawSlot.src || rawSlot.dataUrl || rawSlot.url || '';
        const chk = sanitizeImageDataUrl(srcRaw);
        if (!chk.ok) { rep.skipped.push({ field: slotPath, reason: chk.reason }); return null; }
        const outImg = { src: chk.url };
        if (rawSlot.position !== undefined) outImg.position = openCssVal(rawSlot.position);
        if (rawSlot.size !== undefined) outImg.size = openCssVal(rawSlot.size);
        if (rawSlot.fit !== undefined) outImg.fit = openCssVal(rawSlot.fit);
        if (rawSlot.repeat !== undefined) outImg.repeat = openCssVal(rawSlot.repeat);
        if (rawSlot.opacity !== undefined) { const n = openNum(rawSlot.opacity); if (n !== null) outImg.opacity = n; }
        if (rawSlot.height !== undefined) { const n = openNum(rawSlot.height); if (n !== null) outImg.height = n; }
        if (rawSlot.width !== undefined) { const n = openNum(rawSlot.width); if (n !== null) outImg.width = n; }
        if (rawSlot.mode !== undefined) outImg.mode = safeStr(rawSlot.mode, 40);
        return outImg;
      }
      rep.skipped.push({ field: slotPath, reason: 'ערך תמונה חייב להיות data URL או אובייקט {src, ...} / 9-slice {corners, edges, slice}' });
      return null;
    }

    function validateThemeObject(raw) {
      const report = { applied: [], skipped: [], warnings: [] };
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return { ok: false, error: 'הקובץ אינו אובייקט JSON תקין של ערכת נושא.', report };
      }
      const name = safeStr(raw.name, 140);
      if (!name) {
        return { ok: false, error: 'חסר שדה חובה "name" (שם ערכת הנושא) בקובץ ה-JSON.', report };
      }

      // ניקוי בטיחותי בלבד של כל האובייקט תוך שמירה על כל השדות והערכים ללא חיתוך טווחים
      const cleaned = deepSanitizeOpen(raw, '', report, 0) || {};
      const hasV2Fields = Boolean(raw.state || raw.images || raw.fontFiles || raw.customCss || raw.customStyles || raw.frontMatter || raw.pageRules || Number(raw.schemaVersion) >= 2);
      const out = Object.assign({}, cleaned, {
        schemaVersion: Number(raw.schemaVersion) === 1 && !hasV2Fields ? 1 : 2,
        id: safeStr(raw.id, 80).replace(/[^a-zA-Z0-9_-]/g, '') || ('theme_' + Date.now().toString(36)),
        name,
        description: safeStr(raw.description, 500),
        version: safeStr(raw.version || '1.0', 40) || '1.0'
      });

      // אימות תמונות מוטמעות (images)
      if (raw.images !== undefined) {
        if (raw.images && typeof raw.images === 'object' && !Array.isArray(raw.images)) {
          const oImgs = {};
          Object.keys(raw.images).forEach((slot) => {
            if (FORBIDDEN_KEYS.has(slot)) return;
            const norm = normalizeImageSlot(raw.images[slot], 'images.' + slot, report);
            if (norm) {
              oImgs[slot] = norm;
              report.applied.push({ field: 'images.' + slot, detail: 'תמונה מוטמעת אומתה בהצלחה' });
            }
          });
          out.images = oImgs;
        } else {
          delete out.images;
          report.skipped.push({ field: 'images', reason: 'השדה images חייב להיות אובייקט של מפתחות תמונה' });
        }
      }

      // אימות גופנים מוטמעים (fontFiles) — הודעה ברורה אם נתוני גופן חסרים
      if (raw.fontFiles !== undefined) {
        const arrIn = Array.isArray(raw.fontFiles)
          ? raw.fontFiles
          : (raw.fontFiles && typeof raw.fontFiles === 'object'
              ? Object.keys(raw.fontFiles).filter((k) => !FORBIDDEN_KEYS.has(k)).map((k) => {
                  const v = raw.fontFiles[k];
                  return typeof v === 'string' ? { family: k, data: v } : Object.assign({ family: k }, v || {});
                })
              : null);
        if (!arrIn) {
          delete out.fontFiles;
          report.skipped.push({ field: 'fontFiles', reason: 'השדה fontFiles חייב להיות מערך או אובייקט גופנים' });
        } else {
          const validFonts = [];
          arrIn.forEach((entry, idx) => {
            const chk = sanitizeFontFileEntry(entry);
            if (chk.ok) {
              validFonts.push(chk.font);
              report.applied.push({ field: 'fontFiles[' + idx + '] (' + chk.font.family + ')', detail: 'גופן מוטמע (' + chk.font.format + ') אומת' });
            } else {
              report.skipped.push({ field: 'fontFiles[' + idx + ']' + (chk.family ? ' (' + chk.family + ')' : ''), reason: chk.reason });
            }
          });
          out.fontFiles = validFonts;
        }
      }

      // אימות CSS מותאם (customCss) — חסימת הזרקת קוד בלי לשבור את העורך
      if (raw.customCss !== undefined) {
        if (typeof raw.customCss === 'string') {
          const sc = sanitizeThemeCss(raw.customCss);
          out.customCss = sc.css;
          if (sc.blocked.length) {
            sc.blocked.forEach((b) => report.skipped.push({ field: 'customCss', reason: b }));
          }
          if (sc.css) {
            report.applied.push({ field: 'customCss', detail: 'CSS מותאם אומת (' + sc.css.length + ' תווים)' });
          } else if (raw.customCss.trim()) {
            report.skipped.push({ field: 'customCss', reason: 'כל תוכן ה-CSS נחסם מטעמי אבטחה' });
          }
        } else {
          delete out.customCss;
          report.skipped.push({ field: 'customCss', reason: 'customCss חייב להיות מחרוזת' });
        }
      }

      // אימות סגנונות חדשים (customStyles)
      if (raw.customStyles !== undefined) {
        let csList = [];
        if (Array.isArray(raw.customStyles)) {
          csList = raw.customStyles;
        } else if (raw.customStyles && typeof raw.customStyles === 'object') {
          Object.keys(raw.customStyles).forEach((tKey) => {
            if (FORBIDDEN_KEYS.has(tKey)) return;
            const grp = raw.customStyles[tKey];
            if (Array.isArray(grp)) grp.forEach((item) => csList.push(Object.assign({ target: tKey }, item || {})));
          });
        } else {
          report.skipped.push({ field: 'customStyles', reason: 'customStyles חייב להיות מערך או אובייקט לפי סוג' });
        }
        const validCs = [];
        csList.forEach((item, idx) => {
          if (!item || typeof item !== 'object') {
            report.skipped.push({ field: 'customStyles[' + idx + ']', reason: 'רשומת סגנון אינה אובייקט' });
            return;
          }
          const id = safeStr(item.id || '', 60).replace(/[^a-zA-Z0-9_-]/g, '');
          const target = safeStr(item.target || item.type || '', 20);
          const cname = safeStr(item.name || id, 80);
          if (!id || !CUSTOM_STYLE_TARGETS.includes(target)) {
            report.skipped.push({ field: 'customStyles[' + idx + ']', reason: 'חסר id תקין או target (אחד מ: ' + CUSTOM_STYLE_TARGETS.join(', ') + ')' });
            return;
          }
          const sc = sanitizeThemeCss(typeof item.css === 'string' ? item.css : '');
          sc.blocked.forEach((b) => report.skipped.push({ field: 'customStyles.' + id + '.css', reason: b }));
          const csEntry = { id, name: cname || id, target, css: sc.css };
          if (item.props && typeof item.props === 'object' && !Array.isArray(item.props)) {
            compileCustomStyleProps(target, id, item.props, sc.css, report);
            csEntry.props = Object.assign({}, item.props);
          }
          validCs.push(csEntry);
          report.applied.push({ field: 'customStyles.' + target + ':' + id, detail: 'סגנון «' + (cname || id) + '» אומת' + (csEntry.props ? ' (כולל props)' : '') });
        });
        out.customStyles = validCs;
      }

      // אימות CSS בתוך pageRules
      if (raw.pageRules && typeof raw.pageRules === 'object' && !Array.isArray(raw.pageRules)) {
        Object.keys(raw.pageRules).forEach((pk) => {
          const cfg = out.pageRules && out.pageRules[pk];
          if (cfg && typeof cfg === 'object' && typeof cfg.css === 'string') {
            const sc = sanitizeThemeCss(cfg.css);
            cfg.css = sc.css;
            sc.blocked.forEach((b) => report.skipped.push({ field: 'pageRules.' + pk + '.css', reason: b }));
          }
        });
      }

      // דיווח מפורש על כל שדה עליון (מוכר או לא מוכר — שדות לא מוכרים נשמרים באובייקט!)
      Object.keys(out).forEach((k) => {
        if (['schemaVersion', 'id', 'builtin', 'name', 'description', 'version', 'images', 'fontFiles', 'customCss', 'customStyles'].includes(k)) return;
        if (KNOWN_TOP_KEYS.has(k)) {
          report.applied.push({ field: k, detail: 'קבוצה אומתה ונשמרה ללא סינון' });
        } else {
          // שדה לא מוכר נשמר באובייקט ומדווח מפורשות (ללא התעלמות שקטה!)
          report.warnings.push({ field: k, reason: 'שדה מותאם/לא מוכר נשמר באובייקט הערכה (ייבדק בזמן ההחלה)' });
        }
      });

      return { ok: true, theme: out, report };
    }

    // זיהוי התנגשויות שבהן customCss דורס שדות סכמה שהוגדרו באותה ערכה
    function detectCssConflicts(theme, report) {
      const rawCss = typeof (theme && theme.customCss) === 'string' ? theme.customCss : '';
      if (!rawCss.trim()) return;
      const lines = rawCss.split('\n');
      const findLine = (selRe, propRe) => {
        let curSel = '';
        let inBlock = false;
        for (let i = 0; i < lines.length; i++) {
          const ln = lines[i];
          const openIdx = ln.indexOf('{');
          if (openIdx >= 0) {
            curSel = ln.slice(0, openIdx);
            inBlock = true;
            const after = ln.slice(openIdx + 1);
            if (selRe.test(curSel) && propRe.test(after)) return i + 1;
            if (after.includes('}')) { inBlock = false; curSel = ''; }
            continue;
          }
          if (inBlock) {
            if (selRe.test(curSel) && propRe.test(ln)) return i + 1;
            if (ln.includes('}')) { inBlock = false; curSel = ''; }
          }
        }
        return 0;
      };
      const checks = [];
      if (theme.headings && theme.headings.h1 && theme.headings.h1.size !== undefined) checks.push(['headings.h1.size', /\.s-title\b/, /\bfont-size\s*:/i]);
      if (theme.headings && theme.headings.h2 && theme.headings.h2.size !== undefined) checks.push(['headings.h2.size', /\.s-sub\b/, /\bfont-size\s*:/i]);
      if (theme.headings && theme.headings.h3 && theme.headings.h3.size !== undefined) checks.push(['headings.h3.size', /\.s-h3\b/, /\bfont-size\s*:/i]);
      if (theme.colors && theme.colors.h1 !== undefined) checks.push(['colors.h1', /\.s-title\b/, /(?:^|[;\s{])color\s*:/i]);
      if (theme.colors && theme.colors.h2 !== undefined) checks.push(['colors.h2', /\.s-sub\b/, /(?:^|[;\s{])color\s*:/i]);
      if (theme.colors && theme.colors.h3 !== undefined) checks.push(['colors.h3', /\.s-h3\b/, /(?:^|[;\s{])color\s*:/i]);
      if (theme.colors && theme.colors.pageBg !== undefined) checks.push(['colors.pageBg', /\.page\b/, /\bbackground(?:-color)?\s*:/i]);
      if (theme.typography && theme.typography.bodySize !== undefined) checks.push(['typography.bodySize', /\.s-body\b/, /\bfont-size\s*:/i]);
      if (theme.typography && theme.typography.lineHeight !== undefined) checks.push(['typography.lineHeight', /\.s-body\b/, /\bline-height\s*:/i]);
      if (theme.typography && theme.typography.lastLineCenter !== undefined) checks.push(['typography.lastLineCenter', /\.s-body\b/, /\btext-align-last\s*:/i]);
      if (theme.typography && theme.typography.align !== undefined) checks.push(['typography.align', /\.s-body\b/, /\btext-align\s*:/i]);
      if (theme.fonts && theme.fonts.body !== undefined) checks.push(['fonts.body', /\.s-body\b|\.mc\b/, /\bfont-family\s*:/i]);
      if (theme.fonts && theme.fonts.firstWord !== undefined) checks.push(['fonts.firstWord', /\.fwd\b/, /\bfont-family\s*:/i]);
      if (theme.fonts && theme.fonts.footnote !== undefined) checks.push(['fonts.footnote', /\.footnotes\b|\.fni\b/, /\bfont-family\s*:/i]);
      checks.forEach(([field, selRe, propRe]) => {
        const ln = findLine(selRe, propRe);
        if (ln > 0) {
          report.warnings.push({ field, reason: field + ' נדרס על ידי customCss (שורה ' + ln + ')' });
        }
      });
    }

    // --- החלת ערכת נושא (v1 + v2) עם איפוס מלא של ברירות מחדל + דוח מפורט ---
    function applyThemeObject(theme) {
      const report = { applied: [], skipped: [], warnings: [] };
      // שמירת מצב מלא לביטול (כולל state, images, fontFiles, customCss, customStyles, frontMatter, pageRules)
      lastThemeSnap = JSON.stringify(S);
      commit();

      // איפוס נקי של הגדרות סגנון לברירת מחדל לפני החלת ערכה חדשה (מונע זליגת ערכים ישנים מערכה קודמת!)
      S.bktype = '';
      S.cols = 1;
      S.cg = 18;
      S.colBal = true;
      S.col1 = [];
      S.mirrorMargins = false;
      S.fo = Object.assign({}, DEFFO);
      S.fwf = '';
      S.bs = 11.333;
      S.bl = 17;
      S.bw = '400';
      S.ta = 'justify';
      S.lcb = false;
      document.body.classList.remove('lcb');
      S.ind = false;
      S.indv = 14;
      S.fwb = false;
      S.fwNum = false;
      S.fwNumMode = 'num';
      S.fwd = '';
      S.wmode = 'classic';
      S.wsp = 0;
      S.ot = false;
      S.ht = 'bold'; S.tst = ''; S.h1b = 'b'; S.h1a = 'c'; S.tmt = 12; S.tmb = 8; S.cn = false;
      S.hb = 'plain'; S.sbs = ''; S.h2b = 'b'; S.h2a = 'c'; S.smt = 8; S.smb = 8;
      S.hc = 'plain'; S.chs = ''; S.h3b = 'b'; S.h3a = 'c'; S.cmt = 6; S.cmb = 8; S.h3t = false;
      S.oe = false; S.oel = '1';
      S.pfrStyle = 'none'; S.pfrInset = 10; S.pfrColor = '#1f2937'; S.pfrCovers = false;
      S.hs = 'rh'; S.rhStyle = ''; S.rhBarStyle = 'thin'; S.rhLastLine = 'thin'; S.rhOrnType = 'none'; S.rhOrnPos = ''; S.oh = false; S.rhShowPg = true; S.rhShowBook = true; S.rhShowChap = true; S.hct = 'alt'; S.hr = ''; S.hl = ''; S.hrl = ''; S.hbar = true; S.rhBg = ''; S.rhBgAll = ''; S.rhBgBleed = false;
      S.nt = 'he';
      S.fnl = 'full'; S.fnlt = ''; S.fnc = ''; S.fnsz = 8.5; S.fnh = ''; S.fnal = 'right'; S.fnam = 'num'; S.fnas = 'plain';
      S.fnHangMode = 'fixed'; S.fnHangPt = 18; S.fnNoteGap = 2; S.fnParaGap = 1.2;
      S.bc = '#231f20';
      S.themeExtra = {};
      S.themeImages = {};
      S.themeCustomCss = '';
      S.themeCustomStyles = [];
      S.themeFontFiles = [];
      S.themePageRules = null;
      S.themeFrontHide = {};
      S.pfrImg = '';
      S.rhImg = '';
      S.fnRuleImg = '';

      if (theme.templateClass !== undefined) {
        S.bktype = String(theme.templateClass);
        report.applied.push({ field: 'templateClass', detail: S.bktype || '(ללא תבנית נעולה)' });
      }

      // --- 7. רישום סגנונות חדשים לפני החלת מפתחות סגנון ---
      if (Array.isArray(theme.customStyles)) {
        const cleanCs = [];
        theme.customStyles.forEach((cs, idx) => {
          if (!cs || !cs.id || !CUSTOM_STYLE_TARGETS.includes(cs.target)) {
            report.skipped.push({ field: 'customStyles[' + idx + ']', reason: 'חסר id או target נתמך' });
            return;
          }
          const sc = sanitizeThemeCss(cs.css || '');
          sc.blocked.forEach((b) => report.skipped.push({ field: 'customStyles.' + cs.id, reason: b }));
          const csItem = { id: cs.id, name: cs.name || cs.id, target: cs.target, css: sc.css };
          if (cs.props && typeof cs.props === 'object' && !Array.isArray(cs.props)) {
            compileCustomStyleProps(cs.target, cs.id, cs.props, sc.css, report);
            csItem.props = Object.assign({}, cs.props);
          }
          cleanCs.push(csItem);
          report.applied.push({ field: 'customStyles.' + cs.target + ':' + cs.id, detail: 'נוסף סגנון «' + (cs.name || cs.id) + '» לרשימות ולגלריה' });
        });
        S.themeCustomStyles = cleanCs;
        syncThemeCustomStyles();
      } else {
        S.themeCustomStyles = [];
        syncThemeCustomStyles();
      }

      // --- 5. טעינת גופנים מוטמעים (fontFiles) ---
      if (Array.isArray(theme.fontFiles)) {
        const loadedFonts = [];
        theme.fontFiles.forEach((entry, idx) => {
          const chk = sanitizeFontFileEntry(entry);
          if (chk.ok) {
            loadedFonts.push(chk.font);
            report.applied.push({ field: 'fontFiles.' + chk.font.family, detail: 'נטען כ-@font-face ונוסף לתפריטי הגופנים' });
          } else {
            report.skipped.push({ field: 'fontFiles[' + idx + ']' + (chk.family ? ' (' + chk.family + ')' : ''), reason: chk.reason });
          }
        });
        S.themeFontFiles = loadedFonts;
        applyThemeFontFiles();
      } else {
        S.themeFontFiles = [];
        applyThemeFontFiles();
      }

      // --- פריסה (layout) — ללא חיתוך טווחים (כולל שולי מראה mirrorMargins / innerMargin / outerMargin) ---
      const L = theme.layout;
      if (L && typeof L === 'object') {
        const knownL = new Set(['cols', 'columnGap', 'pageSize', 'pageWidth', 'pageHeight', 'margins', 'mirrorMargins', 'innerMargin', 'outerMargin', 'headerTop', 'headerGap', 'colBalance', 'fullWidthStyles']);
        if (L.cols !== undefined) { const n = openNum(L.cols); if (n !== null) { S.cols = Math.round(n); report.applied.push({ field: 'layout.cols', detail: String(S.cols) }); } }
        if (L.columnGap !== undefined) { const n = openNum(L.columnGap); if (n !== null) { S.cg = n; report.applied.push({ field: 'layout.columnGap', detail: n + 'pt' }); } }
        if (L.pageSize !== undefined) { S.psz = String(L.pageSize); report.applied.push({ field: 'layout.pageSize', detail: S.psz }); }
        if (L.pageWidth !== undefined) { const n = openNum(L.pageWidth); if (n !== null) { S.pw = n; report.applied.push({ field: 'layout.pageWidth', detail: n + 'mm' }); } }
        if (L.pageHeight !== undefined) { const n = openNum(L.pageHeight); if (n !== null) { S.ph = n; report.applied.push({ field: 'layout.pageHeight', detail: n + 'mm' }); } }
        if (L.margins && typeof L.margins === 'object') {
          const mMap = [['top', 'mt'], ['bottom', 'mb'], ['left', 'ml'], ['right', 'mr']];
          mMap.forEach(([mk, sk]) => {
            if (L.margins[mk] !== undefined) {
              const n = openNum(L.margins[mk]);
              if (n !== null) { S[sk] = n; report.applied.push({ field: 'layout.margins.' + mk, detail: n + 'pt' }); }
              else report.skipped.push({ field: 'layout.margins.' + mk, reason: 'ערך מספרי לא תקין' });
            }
          });
          Object.keys(L.margins).forEach((mk) => {
            if (!['top', 'bottom', 'left', 'right'].includes(mk)) {
              report.skipped.push({ field: 'layout.margins.' + mk, reason: 'שדה שוליים לא מוכר (נתמכים: top, bottom, left, right)' });
            }
          });
        }
        if (L.mirrorMargins !== undefined) { S.mirrorMargins = !!L.mirrorMargins; report.applied.push({ field: 'layout.mirrorMargins', detail: String(S.mirrorMargins) }); }
        if (L.innerMargin !== undefined) { const n = openNum(L.innerMargin); if (n !== null) { S.mInner = n; S.mr = n; report.applied.push({ field: 'layout.innerMargin', detail: n + 'pt' }); } }
        if (L.outerMargin !== undefined) { const n = openNum(L.outerMargin); if (n !== null) { S.mOuter = n; S.ml = n; report.applied.push({ field: 'layout.outerMargin', detail: n + 'pt' }); } }
        if (L.headerTop !== undefined) { const n = openNum(L.headerTop); if (n !== null) { S.hto = n; report.applied.push({ field: 'layout.headerTop', detail: n + 'pt' }); } }
        if (L.headerGap !== undefined) { const n = openNum(L.headerGap); if (n !== null) { S.hgap = n; report.applied.push({ field: 'layout.headerGap', detail: n + 'pt' }); } }
        if (L.colBalance !== undefined) { S.colBal = !!L.colBalance; report.applied.push({ field: 'layout.colBalance', detail: String(S.colBal) }); }
        if (Array.isArray(L.fullWidthStyles)) { S.col1 = L.fullWidthStyles.map(String); report.applied.push({ field: 'layout.fullWidthStyles', detail: S.col1.join(', ') }); }
        Object.keys(L).forEach((k) => { if (!knownL.has(k)) report.skipped.push({ field: 'layout.' + k, reason: 'שדה פריסה לא מוכר — ניתן להגדיר דרך state או customCss' }); });
      }

      // --- גופנים (fonts) — כולל firstWord, footnote, commentary, quote, pageNumber ---
      const F = theme.fonts;
      if (F && typeof F === 'object') {
        S.fo = Object.assign({}, S.fo || DEFFO);
        const fMap = {
          body: 'body', head: 'head', header: 'hdr', emphasis: 'em',
          cover: 'cv', dedication: 'ded', credits: 'cred',
          firstWord: 'fw', footnote: 'fn', commentary: 'comm', quote: 'quote', pageNumber: 'pnum'
        };
        Object.keys(F).forEach((srcK) => {
          const dstK = fMap[srcK];
          if (!dstK) {
            report.skipped.push({ field: 'fonts.' + srcK, reason: 'תפקיד גופן לא מוכר (נתמכים: body, head, header, emphasis, firstWord, footnote, commentary, quote, pageNumber, cover, dedication, credits)' });
            return;
          }
          const fv = normFontVal(F[srcK]);
          if (fv) {
            S.fo[dstK] = fv;
            if (dstK === 'fw') S.fwf = fv;
            const nm = fv.slice(2);
            if (typeof ensureG === 'function' && ((typeof GSUB !== 'undefined' && GSUB.has && GSUB.has(nm)) || (typeof GF !== 'undefined' && GF.includes(nm)))) {
              try { ensureG(nm); } catch (e) {}
            }
            report.applied.push({ field: 'fonts.' + srcK, detail: nm });
          } else {
            report.skipped.push({ field: 'fonts.' + srcK, reason: 'שם גופן ריק או לא תקין' });
          }
        });
      }

      // --- טיפוגרפיה (typography) — כולל windowMode, firstWordWithNumber, גדלי הערות ופירוש ---
      const T = theme.typography;
      if (T && typeof T === 'object') {
        const knownT = new Set([
          'bodySize', 'lineHeight', 'align', 'lastLineCenter', 'indent', 'indentValue',
          'firstWordBold', 'firstWordWithNumber', 'firstWordNumberMode', 'windowSize', 'windowMode',
          'wordSpacing', 'bodyWeight', 'letterSpacing', 'paragraphGap',
          'footnoteSize', 'footnoteLineHeight', 'commentarySize', 'commentaryLineHeight'
        ]);
        if (T.bodySize !== undefined) { const n = openNum(T.bodySize); if (n !== null) { S.bs = n; report.applied.push({ field: 'typography.bodySize', detail: n + 'pt' }); } }
        if (T.lineHeight !== undefined) { const n = openNum(T.lineHeight); if (n !== null) { S.bl = n; report.applied.push({ field: 'typography.lineHeight', detail: n + 'pt' }); } }
        if (T.align !== undefined) { S.ta = String(T.align); report.applied.push({ field: 'typography.align', detail: S.ta }); }
        if (T.lastLineCenter !== undefined) { S.lcb = !!T.lastLineCenter; document.body.classList.toggle('lcb', !!S.lcb); report.applied.push({ field: 'typography.lastLineCenter', detail: String(S.lcb) }); }
        if (T.indent !== undefined) { S.ind = !!T.indent; report.applied.push({ field: 'typography.indent', detail: String(S.ind) }); }
        if (T.indentValue !== undefined) { const n = openNum(T.indentValue); if (n !== null) { S.indv = n; report.applied.push({ field: 'typography.indentValue', detail: n + 'pt' }); } }
        if (T.firstWordBold !== undefined) { S.fwb = !!T.firstWordBold; report.applied.push({ field: 'typography.firstWordBold', detail: String(S.fwb) }); }
        if (T.firstWordWithNumber !== undefined) { S.fwNum = !!T.firstWordWithNumber; S.fwNumMode = S.fwNum ? 'both' : 'num'; report.applied.push({ field: 'typography.firstWordWithNumber', detail: String(S.fwNum) }); }
        if (T.firstWordNumberMode !== undefined && ['num', 'after', 'both'].includes(String(T.firstWordNumberMode))) {
          S.fwNumMode = String(T.firstWordNumberMode);
          S.fwNum = (S.fwNumMode === 'both');
          report.applied.push({ field: 'typography.firstWordNumberMode', detail: S.fwNumMode });
        }
        if (T.windowSize !== undefined) { S.fwd = (T.windowSize === '' || T.windowSize === false || T.windowSize === 0) ? '' : String(T.windowSize); report.applied.push({ field: 'typography.windowSize', detail: S.fwd || 'כבוי' }); }
        if (T.windowMode !== undefined) {
          const wm = String(T.windowMode).trim().toLowerCase();
          if (['classic', 'tight', 'drop', 'hang'].includes(wm)) {
            S.wmode = wm;
            report.applied.push({ field: 'typography.windowMode', detail: wm });
          } else {
            report.skipped.push({ field: 'typography.windowMode', reason: 'ערך לא מוכר (נתמכים: classic, tight, drop, hang)' });
          }
        }
        if (T.wordSpacing !== undefined) { const n = openNum(T.wordSpacing); if (n !== null) { S.wsp = n; report.applied.push({ field: 'typography.wordSpacing', detail: n + 'em' }); } }
        if (T.bodyWeight !== undefined) {
          const bwRaw = String(T.bodyWeight).trim().toLowerCase();
          S.bw = (bwRaw === 'bold' || bwRaw === '700') ? '700' : ((bwRaw === 'normal' || bwRaw === 'regular' || bwRaw === '400') ? '400' : String(T.bodyWeight));
          report.applied.push({ field: 'typography.bodyWeight', detail: S.bw });
        }
        if (T.footnoteSize !== undefined) { const n = openNum(T.footnoteSize); if (n !== null) { S.fnsz = n; report.applied.push({ field: 'typography.footnoteSize', detail: n + 'pt' }); } }
        Object.keys(T).forEach((k) => { if (!knownT.has(k)) report.skipped.push({ field: 'typography.' + k, reason: 'שדה טיפוגרפיה לא מוכר — ניתן להגדיר דרך customCss' }); });
      }

      // --- כותרות (headings) — ללא רשימות סגורות ---
      const H = theme.headings;
      if (H && typeof H === 'object') {
        S.ot = false;
        const hSpec = {
          h1: { style: 'ht', preset: 'tst', bold: 'h1b', align: 'h1a', spaceBefore: 'tmt', spaceAfter: 'tmb', newPage: 'cn' },
          h2: { style: 'hb', preset: 'sbs', bold: 'h2b', align: 'h2a', spaceBefore: 'smt', spaceAfter: 'smb' },
          h3: { style: 'hc', preset: 'chs', bold: 'h3b', align: 'h3a', spaceBefore: 'cmt', spaceAfter: 'cmb', tight: 'h3t' }
        };
        const normAlign = (v) => {
          const s = String(v || '').trim().toLowerCase();
          if (s === 'center' || s === 'c') return 'c';
          if (s === 'right' || s === 'start' || s === 'r') return 'r';
          if (s === 'left' || s === 'end' || s === 'l') return 'l';
          return s;
        };
        const normBold = (v) => {
          if (v === true) return 'b';
          if (v === false) return 'n';
          const s = String(v || '').trim().toLowerCase();
          if (s === 'b' || s === 'bold' || s === '700') return 'b';
          if (s === 'n' || s === 'normal' || s === 'regular' || s === '400') return 'n';
          return s;
        };
        Object.keys(H).forEach((lv) => {
          const map = hSpec[lv];
          if (!map || !H[lv] || typeof H[lv] !== 'object') {
            report.skipped.push({ field: 'headings.' + lv, reason: 'רמת כותרת לא מוכרת (נתמכות: h1, h2, h3)' });
            return;
          }
          const hCfg = H[lv];
          if (hCfg.style !== undefined && hCfg.preset === undefined) {
            S[map.preset] = '';
          }
          if (lv === 'h1' && hCfg.newPage === undefined) {
            S.cn = false;
          }
          Object.keys(hCfg).forEach((hk) => {
            if (hk === 'size' || hk === 'color') return;
            const sk = map[hk];
            if (!sk) {
              report.skipped.push({ field: 'headings.' + lv + '.' + hk, reason: 'מאפיין כותרת לא מוכר — ניתן להגדיר דרך customCss או state' });
              return;
            }
            const rawVal = hCfg[hk];
            let val = rawVal;
            if (hk === 'spaceBefore' || hk === 'spaceAfter') {
              val = openNum(rawVal) ?? S[sk];
            } else if (hk === 'align') {
              val = normAlign(rawVal);
            } else if (hk === 'bold') {
              val = normBold(rawVal);
            } else if (hk === 'preset') {
              val = (rawVal === null || rawVal === false || String(rawVal).trim().toLowerCase() === 'none') ? '' : String(rawVal);
            } else if (hk === 'style') {
              const stLow = String(rawVal || '').trim().toLowerCase();
              if (lv === 'h2' && stLow === 'bold') {
                val = 'plain';
                if (hCfg.bold === undefined) S.h2b = 'b';
              } else if (lv === 'h3' && stLow === 'bold') {
                val = 'plain';
                if (hCfg.bold === undefined) S.h3b = 'b';
              } else if (lv === 'h1' && stLow === 'plain') {
                val = 'bold';
                if (hCfg.bold === undefined) S.h1b = 'n';
              } else {
                val = String(rawVal);
              }
            }
            S[sk] = val;
            report.applied.push({ field: 'headings.' + lv + '.' + hk, detail: String(S[sk]) });
          });
        });
      }

      // --- עיטורים, ראש עמוד והערות שוליים (ornaments) — כולל footnoteCaption וגדלי כותרת מפוצלת ---
      const O = theme.ornaments;
      const ex = {};
      if (O && typeof O === 'object') {
        const oMap = {
          betweenChapters: 'oe', betweenLevel: 'oel', pageFrame: 'pfrStyle', pageFrameInset: 'pfrInset',
          pageFrameColor: 'pfrColor', pageFrameCovers: 'pfrCovers', headerStyle: 'hs', runningHeaderStyle: 'rhStyle',
          headerContent: 'hct', headerRule: 'hrl', headerBar: 'hbar', pageNumbers: 'nt', footnoteRule: 'fnl',
          footnoteCaption: 'fnlt', footnoteCaptionPos: 'fnlp', footnoteRuleH: 'fnRuleH', footnoteRuleW: 'fnRuleW',
          footnoteCols: 'fnc', footnoteSize: 'fnsz', footnoteHang: 'fnh', footnoteHangMode: 'fnHangMode', footnoteHangPt: 'fnHangPt', footnoteNoteGap: 'fnNoteGap', footnoteParaGap: 'fnParaGap', footnoteAlign: 'fnal',
          footnoteMark: 'fnam', footnoteMarkStyle: 'fnas',
          fnRefType: 'fnRefType', fnRefCustom: 'fnRefCustom', fnRefPos: 'fnRefPos', fnRefBr: 'fnRefBr', fnRefFont: 'fnRefFont', fnRefSz: 'fnRefSz', fnRefBold: 'fnRefBold', fnRefColor: 'fnRefColor',
          fnbRefType: 'fnbRefType', fnbRefCustom: 'fnbRefCustom', fnbRefPos: 'fnbRefPos', fnbRefBr: 'fnbRefBr', fnbRefFont: 'fnbRefFont', fnbRefSz: 'fnbRefSz', fnbRefBold: 'fnbRefBold', fnbRefColor: 'fnbRefColor',
          h1BannerScale: 'h1BannerScale', h2BannerScale: 'h2BannerScale', h3BannerScale: 'h3BannerScale'
        };
        const oExtraKeys = new Set(['headerBookSize', 'headerChapterSize', 'headerNumSize']);
        Object.keys(O).forEach((ok) => {
          if (oExtraKeys.has(ok)) {
            const n = openNum(O[ok]);
            if (n !== null && n > 0) {
              ex[ok] = n;
              report.applied.push({ field: 'ornaments.' + ok, detail: n + 'pt' });
            } else {
              report.skipped.push({ field: 'ornaments.' + ok, reason: 'גודל גופן לא תקין' });
            }
            return;
          }
          const sk = oMap[ok];
          if (!sk) {
            report.skipped.push({ field: 'ornaments.' + ok, reason: 'מאפיין עיטור לא מוכר — ניתן להגדיר דרך state או customCss' });
            return;
          }
          let val = O[ok];
          if (ok === 'footnoteCols') val = (val === 1 || val === '1') ? '' : String(val);
          if (ok === 'footnoteCaption') {
            val = String(val || '');
            if (val.trim() && O.footnoteRule === undefined) S.fnlp = S.fnlp === 'none' ? 'above' : (S.fnlp || 'above');
          }
          if (ok === 'runningHeaderStyle' && (val === null || val === false || String(val).trim().toLowerCase() === 'none')) val = '';
          S[sk] = val;
          report.applied.push({ field: 'ornaments.' + ok, detail: String(val) });
        });
        if (['bc', 'daf', 'split', 'orn', 'sl', 'bg'].includes(S.rhStyle)) {
          if (O.headerStyle === undefined) S.hs = 'rh';
          S.hr = '';
          S.hl = '';
          if (O.headerBar === undefined) S.hbar = false;
        } else if (O.headerStyle !== undefined && O.headerBar === undefined) {
          S.hbar = true;
        }
        const pfrSel = $('v20PfrStyle');
        if (pfrSel) {
          pfrSel.value = String(S.pfrStyle || 'none');
          if ($('v20PfrInset') && O.pageFrameInset !== undefined) $('v20PfrInset').value = String(O.pageFrameInset);
          if ($('v20PfrColor') && O.pageFrameColor !== undefined) $('v20PfrColor').value = String(O.pageFrameColor);
          if ($('v20PfrCovers') && O.pageFrameCovers !== undefined) $('v20PfrCovers').checked = !!O.pageFrameCovers;
          pfrSel.dispatchEvent(new Event('change'));
        }
      }

      // --- שערים (cover) — ללא כפיית טקסט ברירת מחדל ---
      const V = theme.cover;
      if (V && typeof V === 'object') {
        const knownV = new Set(['showCover', 'showCredits', 'coverStyle', 'creditsStyle', 'dedicationStyle', 'dividerStyle', 'coverFrame']);
        if (V.showCover !== undefined) { S.cv = !!V.showCover; report.applied.push({ field: 'cover.showCover', detail: String(S.cv) }); }
        if (V.showCredits !== undefined) { S.pg = !!V.showCredits; report.applied.push({ field: 'cover.showCredits', detail: String(S.pg) }); }
        if (V.showCover === false && V.showCredits === false && !theme.frontMatter) S.noFront = true;
        else if (V.showCover === true || V.showCredits === true) S.noFront = false;
        if (V.coverStyle !== undefined) { S.cst = String(V.coverStyle); S.oc = S.cst === 'orn'; report.applied.push({ field: 'cover.coverStyle', detail: S.cst }); }
        if (V.creditsStyle !== undefined) { S.pst = String(V.creditsStyle); S.op = S.pst === 'orn'; report.applied.push({ field: 'cover.creditsStyle', detail: S.pst }); }
        if (V.dedicationStyle !== undefined) { S.dds = String(V.dedicationStyle); report.applied.push({ field: 'cover.dedicationStyle', detail: S.dds }); }
        if (V.dividerStyle !== undefined) { S.dvs = String(V.dividerStyle); report.applied.push({ field: 'cover.dividerStyle', detail: S.dvs }); }
        if (V.coverFrame !== undefined) { S.cvs = String(V.coverFrame); report.applied.push({ field: 'cover.coverFrame', detail: S.cvs }); }
        Object.keys(V).forEach((k) => { if (!knownV.has(k)) report.skipped.push({ field: 'cover.' + k, reason: 'שדה שער לא מוכר — ניתן להגדיר דרך state או customCss' }); });
      }

      // --- 8. שליטה נפרדת בכל עמוד חזית (frontMatter) בלי לכפות טקסטים לדוגמה ---
      const FM = theme.frontMatter;
      if (FM && typeof FM === 'object') {
        S.themeFrontHide = Object.assign({}, S.themeFrontHide || {});
        const knownFM = new Set(['cover', 'credits', 'dedication', 'approbations', 'preface', 'toc', 'dividers']);
        if (FM.cover !== undefined) { S.cv = !!FM.cover; if (S.cv) S.noFront = false; report.applied.push({ field: 'frontMatter.cover', detail: S.cv ? 'מופעל' : 'כבוי' }); }
        if (FM.credits !== undefined) { S.pg = !!FM.credits; if (S.pg) S.noFront = false; report.applied.push({ field: 'frontMatter.credits', detail: S.pg ? 'מופעל' : 'כבוי' }); }
        if (FM.dedication !== undefined) {
          S.dd = !!FM.dedication;
          S.ddn = S.dd ? Math.max(1, Number(S.ddn) || 0) : 0;
          if (S.dd) S.noFront = false;
          report.applied.push({ field: 'frontMatter.dedication', detail: S.dd ? 'מופעל' : 'כבוי' });
        }
        if (FM.approbations !== undefined) {
          S.themeFrontHide.approbations = !FM.approbations;
          S.hkOn = !!FM.approbations;
          if (FM.approbations) S.noFront = false;
          report.applied.push({ field: 'frontMatter.approbations', detail: FM.approbations ? 'מופעל' : 'כבוי' });
        }
        if (FM.preface !== undefined) {
          S.themeFrontHide.preface = !FM.preface;
          if (S.pf && typeof S.pf === 'object') S.pf.on = !!FM.preface;
          if (FM.preface) S.noFront = false;
          report.applied.push({ field: 'frontMatter.preface', detail: FM.preface ? 'מופעל' : 'כבוי' });
        }
        if (FM.toc !== undefined) { S.toc = !!FM.toc; if (S.toc) S.noFront = false; report.applied.push({ field: 'frontMatter.toc', detail: S.toc ? 'מופעל' : 'כבוי' }); }
        if (FM.dividers !== undefined) {
          S.themeFrontHide.dividers = !FM.dividers;
          S.divOn = !!FM.dividers;
          report.applied.push({ field: 'frontMatter.dividers', detail: FM.dividers ? 'מופעל' : 'כבוי' });
        }
        Object.keys(FM).forEach((k) => { if (!knownFM.has(k)) report.skipped.push({ field: 'frontMatter.' + k, reason: 'עמוד חזית לא מוכר (נתמכים: cover, credits, dedication, approbations, preface, toc, dividers)' }); });
      }

      // --- צבעים ומאפיינים נוספים (colors + headings size/color + typography extras) ---
      const C = theme.colors;
      if (C && typeof C === 'object') {
        const cMap = {
          text: null, pageBg: 'pageBg', coverBg: 'coverBg', heading: 'headingColor',
          h1: 'h1Color', h2: 'h2Color', h3: 'h3Color', header: 'headerColor',
          rule: 'ruleColor', quoteBg: 'quoteBg', quoteBorder: 'quoteBorder', accent: 'accentColor'
        };
        Object.keys(C).forEach((ck) => {
          if (!(ck in cMap)) {
            report.skipped.push({ field: 'colors.' + ck, reason: 'מפתח צבע לא מוכר — ניתן להגדיר דרך customCss' });
            return;
          }
          const col = openCssColor(C[ck]);
          if (!col) {
            report.skipped.push({ field: 'colors.' + ck, reason: 'ערך צבע לא תקין או נחסם' });
            return;
          }
          if (ck === 'text') S.bc = col;
          else ex[cMap[ck]] = col;
          report.applied.push({ field: 'colors.' + ck, detail: col });
        });
      }
      if (H && typeof H === 'object') {
        [['h1', 'h1Size', 'h1Color'], ['h2', 'h2Size', 'h2Color'], ['h3', 'h3Size', 'h3Color']].forEach(([lv, szK, colK]) => {
          if (H[lv] && H[lv].size !== undefined) { const n = openNum(H[lv].size); if (n !== null) { ex[szK] = n; report.applied.push({ field: 'headings.' + lv + '.size', detail: n + 'pt' }); } }
          if (H[lv] && H[lv].color !== undefined) { const c = openCssColor(H[lv].color); if (c) { ex[colK] = c; report.applied.push({ field: 'headings.' + lv + '.color', detail: c }); } }
        });
      }
      if (T && typeof T === 'object') {
        if (T.letterSpacing !== undefined) { const n = openNum(T.letterSpacing); if (n !== null) { ex.letterSpacing = n; report.applied.push({ field: 'typography.letterSpacing', detail: n + 'em' }); } }
        if (T.paragraphGap !== undefined) { const n = openNum(T.paragraphGap); if (n !== null) { ex.paragraphGap = n; report.applied.push({ field: 'typography.paragraphGap', detail: n + 'pt' }); } }
        if (T.footnoteLineHeight !== undefined) { const n = openNum(T.footnoteLineHeight); if (n !== null) { ex.footnoteLineHeight = n; report.applied.push({ field: 'typography.footnoteLineHeight', detail: n + 'pt' }); } }
        if (T.commentarySize !== undefined) { const n = openNum(T.commentarySize); if (n !== null) { ex.commentarySize = n; report.applied.push({ field: 'typography.commentarySize', detail: n + 'pt' }); } }
        if (T.commentaryLineHeight !== undefined) { const n = openNum(T.commentaryLineHeight); if (n !== null) { ex.commentaryLineHeight = n; report.applied.push({ field: 'typography.commentaryLineHeight', detail: n + 'pt' }); } }
      }
      S.themeExtra = ex;

      // --- 4. תמונות מוטמעות (images) — כולל frame (9-slice / border-image) ---
      if (theme.images && typeof theme.images === 'object') {
        const nextImgs = {};
        const slotAlias = {
          coverBg: 'coverBg', cover: 'coverBg',
          pageBg: 'pageBg', page: 'pageBg',
          pageFrame: 'pageFrame',
          frame: 'frame',
          runningHeader: 'runningHeader', header: 'runningHeader',
          footnoteRule: 'footnoteRule',
          chapterOrnament: 'chapterOrnament', ornament: 'chapterOrnament',
          dividerBg: 'dividerBg', divider: 'dividerBg'
        };
        Object.keys(theme.images).forEach((rawSlot) => {
          let slot = slotAlias[rawSlot];
          if (!slot) {
            report.skipped.push({ field: 'images.' + rawSlot, reason: 'סוג תמונה לא מוכר (נתמכים: coverBg, pageBg, pageFrame, frame, runningHeader, footnoteRule, chapterOrnament, dividerBg)' });
            return;
          }
          const rawVal = theme.images[rawSlot];
          const norm = normalizeImageSlot(rawVal, 'images.' + rawSlot, report);
          if (!norm) return;
          // אם הועבר images.frame כתמונה פשוטה ללא corners/edges/slice — נתייחס אליה כ-pageFrame לתאימות לאחור!
          if (slot === 'frame' && !norm.corners && !norm.edges && norm.slice === undefined) {
            slot = 'pageFrame';
          }
          nextImgs[slot] = norm;
          if (slot === 'pageFrame') {
            S.pfrImg = norm.src;
            if (norm.opacity !== undefined) S.pfrImgOp = norm.opacity;
          } else if (slot === 'runningHeader') {
            S.rhImg = norm.src;
            if (norm.height !== undefined) S.rhImgH = norm.height;
            if (norm.mode) S.rhImgMode = norm.mode;
          } else if (slot === 'footnoteRule') {
            S.fnRuleImg = norm.src;
            if (norm.height !== undefined) S.fnRuleH = norm.height;
            if (norm.width !== undefined) S.fnRuleW = norm.width;
          }
          report.applied.push({ field: 'images.' + rawSlot, detail: 'תמונה הוחלה (' + slot + ')' });
        });
        S.themeImages = nextImgs;
      } else {
        S.themeImages = {};
      }

      // --- 6. CSS מותאם (customCss) + בדיקת התנגשויות עם שדות הסכמה ---
      if (typeof theme.customCss === 'string') {
        const sc = sanitizeThemeCss(theme.customCss);
        S.themeCustomCss = sc.css;
        sc.blocked.forEach((b) => report.skipped.push({ field: 'customCss', reason: b }));
        if (sc.css) report.applied.push({ field: 'customCss', detail: 'הוזרק CSS מותאם (תצוגה, הדפסה ו-PDF)' });
        detectCssConflicts(theme, report);
      } else {
        S.themeCustomCss = '';
      }

      // --- 9. הגדרות לפי סוג עמוד (pageRules) ---
      if (theme.pageRules && typeof theme.pageRules === 'object') {
        const validPr = {};
        const knownPR = new Set(['right', 'odd', 'left', 'even', 'chapterFirst', 'cover', 'regular']);
        Object.keys(theme.pageRules).forEach((pk) => {
          if (!knownPR.has(pk)) {
            report.skipped.push({ field: 'pageRules.' + pk, reason: 'סוג עמוד לא מוכר (נתמכים: right, left, chapterFirst, cover, regular)' });
            return;
          }
          const cfg = Object.assign({}, theme.pageRules[pk]);
          if (typeof cfg.css === 'string') {
            const sc = sanitizeThemeCss(cfg.css);
            cfg.css = sc.css;
            sc.blocked.forEach((b) => report.skipped.push({ field: 'pageRules.' + pk + '.css', reason: b }));
          }
          validPr[pk] = cfg;
          report.applied.push({ field: 'pageRules.' + pk, detail: 'כללי עמוד הוחלו' });
        });
        S.themePageRules = validPr;
      } else {
        S.themePageRules = null;
      }

      // --- 3. גישה ישירה לכל מפתח ב-S דרך שדה state (חל אחרון כדי שיוכל לעקוף כל הגדרה) ---
      if (theme.state && typeof theme.state === 'object' && !Array.isArray(theme.state)) {
        Object.keys(theme.state).forEach((sk) => {
          if (FORBIDDEN_KEYS.has(sk)) {
            report.skipped.push({ field: 'state.' + sk, reason: 'מפתח חסום מטעמי אבטחה' });
            return;
          }
          const val = theme.state[sk];
          if (sk === 'fo' && val && typeof val === 'object' && !Array.isArray(val)) {
            S.fo = Object.assign({}, S.fo || DEFFO);
            Object.keys(val).forEach((fk) => {
              if (FORBIDDEN_KEYS.has(fk)) return;
              const fv = normFontVal(val[fk]);
              if (fv) {
                S.fo[fk] = fv;
                if (fk === 'fw') S.fwf = fv;
                const nm = fv.slice(2);
                if (typeof ensureG === 'function' && ((typeof GSUB !== 'undefined' && GSUB.has && GSUB.has(nm)) || (typeof GF !== 'undefined' && GF.includes(nm)))) {
                  try { ensureG(nm); } catch (e) {}
                }
              }
            });
            report.applied.push({ field: 'state.fo', detail: 'מפת גופנים עודכנה ישירות' });
            return;
          }
          if (sk === 'css' && typeof val === 'string') {
            const sc = sanitizeThemeCss(val);
            S.css = sc.css;
            sc.blocked.forEach((b) => report.skipped.push({ field: 'state.css', reason: b }));
            report.applied.push({ field: 'state.css', detail: 'CSS ישיר עודכן' });
            return;
          }
          S[sk] = val;
          report.applied.push({ field: 'state.' + sk, detail: typeof val === 'object' ? JSON.stringify(val).slice(0, 60) : String(val).slice(0, 60) });
        });
      }

      // --- דיווח על שדות לא מוכרים ברמה העליונה ---
      Object.keys(theme).forEach((k) => {
        if (KNOWN_TOP_KEYS.has(k)) return;
        if (FORBIDDEN_KEYS.has(k)) return;
        if (k in S) {
          S[k] = theme[k];
          report.applied.push({ field: k, detail: 'שדה חופשי הוחל ישירות על מפתח קיים בעורך (S.' + k + ')' });
        } else {
          report.skipped.push({ field: k, reason: 'שדה לא מוכר לעורך (לכוונון ישיר של מפתח ב-S השתמשו ב-state, או עיצבו דרך customCss)' });
        }
      });

      S.activeThemeId = theme.id;

      // הפעלת כל שכבות הרינדור והעדכון של העורך
      if (typeof window.__v26MigrateRhState === 'function') window.__v26MigrateRhState(S);
      applyV9();
      setUI();
      if (typeof window.buildFonts === 'function') window.buildFonts();
      applyLook();
      applyThemeExtraCss();
      syncThemeCustomStyles();
      applyHd();
      render();
      sched();
      commit();
      if (typeof window.galSel === 'function') { try { window.galSel(); } catch (e) {} }
      lastReport = { title: 'דוח החלת ערכת הנושא «' + theme.name + '»', report };
      return report;
    }

    // --- 10. שמירת כל המצב הנוכחי כערכה בסכמה v2 (כולל state, images, fontFiles, customCss, customStyles, frontMatter, pageRules) ---
    function captureCurrentSettingsAsTheme(name, description, version) {
      const M = marg();
      const ex = S.themeExtra || {};
      const stripS = (v) => String(v || '').replace(/^s:/, '').trim();
      const theme = {
        schemaVersion: 2,
        id: 'theme_' + Date.now().toString(36),
        name: safeStr(name, 140) || 'ערכת נושא מותאמת',
        description: safeStr(description, 500),
        version: safeStr(version || '2.0.0', 40) || '2.0.0',
        templateClass: S.bktype || '',
        layout: {
          cols: +S.cols || 1,
          columnGap: Number(S.cg ?? M.cg ?? 18),
          pageSize: S.psz || 'b5',
          margins: { top: Math.round(M.t * 10) / 10, bottom: Math.round(M.b0 * 10) / 10, left: Math.round(M.l * 10) / 10, right: Math.round(M.r * 10) / 10 },
          mirrorMargins: !!S.mirrorMargins,
          colBalance: S.colBal !== false,
          fullWidthStyles: Array.isArray(S.col1) ? S.col1.slice() : []
        },
        fonts: {
          body: stripS(S.fo && S.fo.body),
          head: stripS(S.fo && S.fo.head),
          header: stripS(S.fo && S.fo.hdr),
          emphasis: stripS(S.fo && S.fo.em),
          cover: stripS(S.fo && S.fo.cv),
          dedication: stripS(S.fo && S.fo.ded),
          credits: stripS(S.fo && S.fo.cred)
        },
        typography: {
          bodySize: Number(S.bs || 11.333),
          lineHeight: Number(S.bl || 17),
          align: S.ta || 'justify',
          lastLineCenter: !!S.lcb,
          indent: S.ind !== false,
          indentValue: Number(S.indv ?? 14),
          firstWordBold: !!S.fwb,
          firstWordWithNumber: !!S.fwNum,
          firstWordNumberMode: getFwNumMode(),
          windowSize: S.fwd || '',
          windowMode: S.wmode || 'classic',
          wordSpacing: Number(S.wsp || 0),
          bodyWeight: String(S.bw || '400')
        },
        headings: {
          h1: { style: S.ht || 'bold', preset: S.tst || '', bold: S.h1b || '', align: S.h1a || '', spaceBefore: Number(S.tmt ?? 12), spaceAfter: Number(S.tmb ?? 8), newPage: !!S.cn },
          h2: { style: S.hb || 'pill', preset: S.sbs || '', bold: S.h2b || '', align: S.h2a || '', spaceBefore: Number(S.smt ?? 8), spaceAfter: Number(S.smb ?? 8) },
          h3: { style: S.hc || 'dots', preset: S.chs || '', bold: S.h3b || '', align: S.h3a || '', spaceBefore: Number(S.cmt ?? 6), spaceAfter: Number(S.cmb ?? 8), tight: !!S.h3t }
        },
        ornaments: {
          betweenChapters: !!S.oe,
          betweenLevel: S.oel || '1',
          pageFrame: S.pfrStyle || 'none',
          pageFrameInset: Number(S.pfrInset || 10),
          pageFrameColor: S.pfrColor || '#1f2937',
          pageFrameCovers: !!S.pfrCovers,
          headerStyle: S.hs || 'rh',
          runningHeaderStyle: S.rhStyle || '',
          headerContent: S.hct || 'alt',
          headerRule: S.hrl || '',
          headerBar: S.hbar !== false,
          pageNumbers: S.nt || 'he',
          footnoteRule: S.fnl || 'full',
          footnoteCaption: S.fnlt || '',
          footnoteCaptionPos: S.fnlp || 'none',
          footnoteRuleH: Number(S.fnRuleH ?? 18),
          footnoteRuleW: Number(S.fnRuleW ?? 100),
          footnoteCols: S.fnc || '',
          footnoteSize: Number(S.fnsz || 7.5),
          footnoteHang: S.fnh || '',
          footnoteHangMode: S.fnHangMode || 'fixed',
          footnoteHangPt: Number(S.fnHangPt ?? 18),
          footnoteNoteGap: Number(S.fnNoteGap ?? 2),
          footnoteParaGap: Number(S.fnParaGap ?? 1.2),
          footnoteAlign: S.fnal || 'right',
          footnoteMark: S.fnam || 'num',
          footnoteMarkStyle: S.fnas || 'plain',
          h1BannerScale: Number(S.h1BannerScale ?? 100),
          h2BannerScale: Number(S.h2BannerScale ?? 100),
          h3BannerScale: Number(S.h3BannerScale ?? 100)
        },
        colors: {
          text: S.bc || '#231f20',
          pageBg: ex.pageBg || '#ffffff'
        },
        cover: {
          showCover: !!S.cv,
          showCredits: !!S.pg,
          coverStyle: S.cst || 'orn',
          creditsStyle: S.pst || 'orn',
          dedicationStyle: S.dds || 'lamp',
          dividerStyle: S.dvs || 'pill',
          coverFrame: S.cvs || 'ring'
        },
        frontMatter: {
          cover: !!S.cv,
          credits: !!S.pg,
          dedication: !!S.dd,
          approbations: S.hkOn !== false && !(S.themeFrontHide && S.themeFrontHide.approbations === true),
          preface: !(S.themeFrontHide && S.themeFrontHide.preface === true) && !(S.pf && S.pf.on === false),
          toc: !!S.toc,
          dividers: S.divOn !== false && !(S.themeFrontHide && S.themeFrontHide.dividers === true)
        },
        state: {
          cst: S.cst || 'orn',
          pst: S.pst || 'orn',
          dds: S.dds || 'lamp',
          dvs: S.dvs || 'pill',
          hs: S.hs || 'rh',
          rhBg: S.rhBg || '',
          rhBgAll: S.rhBgAll || '',
          rhBgBleed: !!S.rhBgBleed,
          fnl: S.fnl || 'full',
          fnlp: S.fnlp || 'none',
          fnlt: S.fnlt || '',
          fnRuleH: Number(S.fnRuleH ?? 18),
          fnRuleW: Number(S.fnRuleW ?? 100),
          fnbl: S.fnbl || 'dot',
          fnblp: S.fnblp || 'none',
          fnbt: S.fnbt || '',
          fnbRuleH: Number(S.fnbRuleH ?? 18),
          fnbRuleW: Number(S.fnbRuleW ?? 100),
          h1BannerScale: Number(S.h1BannerScale ?? 100),
          h2BannerScale: Number(S.h2BannerScale ?? 100),
          h3BannerScale: Number(S.h3BannerScale ?? 100),
          fnRefType: S.fnRefType,
          fnRefCustom: S.fnRefCustom,
          fnRefPos: S.fnRefPos,
          fnRefBr: S.fnRefBr,
          fnRefFont: S.fnRefFont,
          fnRefSz: S.fnRefSz,
          fnRefBold: S.fnRefBold,
          fnRefColor: S.fnRefColor,
          fnbRefType: S.fnbRefType,
          fnbRefCustom: S.fnbRefCustom,
          fnbRefPos: S.fnbRefPos,
          fnbRefBr: S.fnbRefBr,
          fnbRefFont: S.fnbRefFont,
          fnbRefSz: S.fnbRefSz,
          fnbRefBold: S.fnbRefBold,
          fnbRefColor: S.fnbRefColor,
          fh1Font: S.fh1Font, fh1Sz: S.fh1Sz, fh1Bold: S.fh1Bold, fh1Color: S.fh1Color, fh1Align: S.fh1Align, fh1Mt: S.fh1Mt, fh1Mb: S.fh1Mb, fh1Deco: S.fh1Deco,
          fh2Font: S.fh2Font, fh2Sz: S.fh2Sz, fh2Bold: S.fh2Bold, fh2Color: S.fh2Color, fh2Align: S.fh2Align, fh2Mt: S.fh2Mt, fh2Mb: S.fh2Mb,
          fh3Font: S.fh3Font, fh3Sz: S.fh3Sz, fh3Bold: S.fh3Bold, fh3Color: S.fh3Color, fh3Align: S.fh3Align, fh3Mt: S.fh3Mt, fh3Mb: S.fh3Mb,
          fbh1Font: S.fbh1Font, fbh1Sz: S.fbh1Sz, fbh1Bold: S.fbh1Bold, fbh1Color: S.fbh1Color, fbh1Align: S.fbh1Align, fbh1Mt: S.fbh1Mt, fbh1Mb: S.fbh1Mb, fbh1Deco: S.fbh1Deco,
          fbh2Font: S.fbh2Font, fbh2Sz: S.fbh2Sz, fbh2Bold: S.fbh2Bold, fbh2Color: S.fbh2Color, fbh2Align: S.fbh2Align, fbh2Mt: S.fbh2Mt, fbh2Mb: S.fbh2Mb,
          fbh3Font: S.fbh3Font, fbh3Sz: S.fbh3Sz, fbh3Bold: S.fbh3Bold, fbh3Color: S.fbh3Color, fbh3Align: S.fbh3Align, fbh3Mt: S.fbh3Mt, fbh3Mb: S.fbh3Mb,
          fnLeadBold: S.fnLeadBold, fnLeadMode: S.fnLeadMode, fnLeadWords: S.fnLeadWords, fnLeadColor: S.fnLeadColor, fnParSmall: S.fnParSmall, fnParSmallPct: S.fnParSmallPct,
          fnbLeadBold: S.fnbLeadBold, fnbLeadMode: S.fnbLeadMode, fnbLeadWords: S.fnbLeadWords, fnbLeadColor: S.fnbLeadColor, fnbParSmall: S.fnbParSmall, fnbParSmallPct: S.fnbParSmallPct,
          ftrR: S.ftrR || '',
          ftrL: S.ftrL || '',
          divOn: S.divOn !== false,
          fnOn: S.fnOn !== false,
          hkOn: S.hkOn !== false,
          covOn: S.covOn !== false,
          tocLayout: S.tocLayout || '',
          tocF: S.tocF || '',
          tocDetail: S.tocDetail || 'all',
          tocHeadAlign: S.tocHeadAlign || 'right',
          tocSubAlign: S.tocSubAlign || 'justify',
          tocPgStyle: S.tocPgStyle || 'dots',
          tocS: S.tocS || '❖',
          tocSepColor: S.tocSepColor || '',
          tocSepSize: S.tocSepSize != null ? S.tocSepSize : null,
          tocColRule: S.tocColRule !== false,
          tocI: S.tocI !== false,
          tocDots: S.tocDots !== false
        }
      };

      if (S.mirrorMargins) {
        theme.layout.innerMargin = Number(S.mInner ?? M.r);
        theme.layout.outerMargin = Number(S.mOuter ?? M.l);
      }
      if (S.psz === 'custom') { theme.layout.pageWidth = Number(S.pw || 155.58); theme.layout.pageHeight = Number(S.ph || 230.58); }
      if (S.fo && S.fo.fw) theme.fonts.firstWord = stripS(S.fo.fw);
      else if (S.fwf) theme.fonts.firstWord = stripS(S.fwf);
      if (S.fo && S.fo.fn) theme.fonts.footnote = stripS(S.fo.fn);
      if (S.fo && S.fo.comm) theme.fonts.commentary = stripS(S.fo.comm);
      if (S.fo && S.fo.quote) theme.fonts.quote = stripS(S.fo.quote);
      if (S.fo && S.fo.pnum) theme.fonts.pageNumber = stripS(S.fo.pnum);
      if (ex.headerBookSize) theme.ornaments.headerBookSize = ex.headerBookSize;
      if (ex.headerChapterSize) theme.ornaments.headerChapterSize = ex.headerChapterSize;
      if (ex.headerNumSize) theme.ornaments.headerNumSize = ex.headerNumSize;
      if (ex.coverBg) theme.colors.coverBg = ex.coverBg;
      if (ex.h1Color) theme.colors.h1 = ex.h1Color;
      if (ex.h2Color) theme.colors.h2 = ex.h2Color;
      if (ex.h3Color) theme.colors.h3 = ex.h3Color;
      if (ex.headerColor) theme.colors.header = ex.headerColor;
      if (ex.ruleColor) theme.colors.rule = ex.ruleColor;
      if (ex.quoteBg) theme.colors.quoteBg = ex.quoteBg;
      if (ex.quoteBorder) theme.colors.quoteBorder = ex.quoteBorder;
      if (ex.accentColor) theme.colors.accent = ex.accentColor;
      if (ex.h1Size) theme.headings.h1.size = ex.h1Size;
      if (ex.h2Size) theme.headings.h2.size = ex.h2Size;
      if (ex.h3Size) theme.headings.h3.size = ex.h3Size;
      if (ex.letterSpacing) theme.typography.letterSpacing = ex.letterSpacing;
      if (ex.paragraphGap) theme.typography.paragraphGap = ex.paragraphGap;
      if (ex.footnoteLineHeight) theme.typography.footnoteLineHeight = ex.footnoteLineHeight;
      if (ex.commentarySize) theme.typography.commentarySize = ex.commentarySize;
      if (ex.commentaryLineHeight) theme.typography.commentaryLineHeight = ex.commentaryLineHeight;

      // צירוף תמונות פעילות (מהערכה או שמיובאות למסגרת/ראש עמוד/קו הערות)
      const capImgs = Object.assign({}, S.themeImages || {});
      if (S.pfrImg) capImgs.pageFrame = Object.assign({}, capImgs.pageFrame || {}, { src: S.pfrImg, opacity: S.pfrImgOp ?? 1 });
      if (S.rhImg) capImgs.runningHeader = Object.assign({}, capImgs.runningHeader || {}, { src: S.rhImg, height: S.rhImgH ?? 22, mode: S.rhImgMode || 'below' });
      if (S.fnRuleImg) capImgs.footnoteRule = Object.assign({}, capImgs.footnoteRule || {}, { src: S.fnRuleImg, height: S.fnRuleH ?? 18, width: S.fnRuleW ?? 100 });
      if (Object.keys(capImgs).length) theme.images = capImgs;

      if (Array.isArray(S.themeFontFiles) && S.themeFontFiles.length) theme.fontFiles = JSON.parse(JSON.stringify(S.themeFontFiles));
      if (typeof S.themeCustomCss === 'string' && S.themeCustomCss.trim()) theme.customCss = S.themeCustomCss;
      if (Array.isArray(S.themeCustomStyles) && S.themeCustomStyles.length) theme.customStyles = JSON.parse(JSON.stringify(S.themeCustomStyles));
      if (S.themePageRules && typeof S.themePageRules === 'object' && Object.keys(S.themePageRules).length) theme.pageRules = JSON.parse(JSON.stringify(S.themePageRules));

      return theme;
    }

    function exportThemeJson(theme) {
      const copy = Object.assign({}, theme);
      delete copy.builtin;
      delete copy._hasIdbAssets;
      const fname = (copy.name || 'theme').replace(/[^a-zA-Z0-9\u0590-\u05FF_-]+/g, '_').slice(0, 40) + '.theme.json';
      const jsonStr = JSON.stringify(copy, null, 2);
      if (typeof saveOut === 'function') {
        saveOut(fname, 'application/json', new Blob([jsonStr], { type: 'application/json' }));
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([jsonStr], { type: 'application/json' }));
        a.download = fname;
        a.click();
      }
    }

    // --- 12. תבנית JSON מלאה לדוגמה בסכמה v2 עם תיאור קצר לכל שדה ---
    const SAMPLE_THEME_JSON = JSON.stringify({
      schemaVersion: 2,
      name: 'ערכת נושא פתוחה v2 — מהדורת קודש לדוגמה',
      description: 'תבנית מלאה בסכמה 2 הכוללת את כל השדות החדשים: כותרת רצה מפוצלת, חלון מילת פתיחה עם גופן ייעודי ומספור סעיפים, שולי מראה, מסגרת 9-slice, customStyles.props, state ישיר ו-pageRules.',
      version: '2.1.0',
      _fieldNotes: {
        layout: 'פריסת עמוד: cols, columnGap, pageSize, pageWidth, pageHeight, margins, mirrorMargins, innerMargin, outerMargin, headerTop, headerGap, colBalance, fullWidthStyles',
        fonts: 'שמות גופנים לכל תפקיד: body, head, header, emphasis, firstWord, footnote, commentary, quote, pageNumber, cover, dedication, credits',
        typography: 'bodySize, lineHeight, bodyWeight, align, lastLineCenter, indent, indentValue, firstWordBold, firstWordWithNumber, windowSize, windowMode (classic|tight|drop|hang), paragraphGap, wordSpacing, letterSpacing, footnoteSize, footnoteLineHeight, commentarySize, commentaryLineHeight',
        headings: 'הגדרות h1, h2, h3 — כולל style, preset, bold, align, spaceBefore, spaceAfter, size, color, newPage',
        ornaments: 'betweenChapters, pageFrame, headerStyle, runningHeaderStyle (split|daf|bc|sl|bg|orn), headerBookSize, headerChapterSize, headerNumSize, headerRule, headerBar, pageNumbers, footnoteRule, footnoteCaption, footnoteCols, footnoteSize, footnoteHang, footnoteAlign',
        colors: 'צבעי טקסט, רקע עמוד, שער, כותרות, קווים, ציטוטים והדגשות',
        state: 'גישה ישירה לכל מפתח במצב העורך S (cst, pst, dds, dvs, hs, fnl, fnlt, wmode, fwNum, fwf, mirrorMargins, mInner, mOuter, ftrR, ftrL וכו׳)',
        images: 'תמונות data URL (PNG/JPG/SVG/WEBP): coverBg, pageBg, pageFrame, frame (9-slice: {corners:{tl,tr,bl,br}, edges:{top,right,bottom,left}, slice, width, offset, opacity}), runningHeader, footnoteRule, chapterOrnament, dividerBg',
        fontFiles: 'מערך גופנים מוטמעים כ-base64 (woff2/ttf/otf) הנטענים כ-@font-face',
        customCss: 'CSS מותאם מסונן החל בתצוגה, בהדפסה וב-PDF (ללא @import, ללא url חיצוני וללא סקריפטים)',
        customStyles: 'הגדרת סגנונות חדשים (id, name, target, css ו/או אובייקט props דקלרטיבי: fontSize, fontWeight, lineHeight, letterSpacing, color, align, marginTop, marginBottom, border, background, padding, textDecoration)',
        frontMatter: 'הפעלה/כיבוי של כל עמוד חזית בנפרד: cover, credits, dedication, approbations, preface, toc, dividers',
        pageRules: 'כללים נפרדים לפי סוג עמוד: right, left, chapterFirst, cover, regular (כולל headerDisplay, pageNumberPos, frame: true|false, background, margins, css)'
      },
      layout: {
        cols: 2,
        columnGap: 18,
        pageSize: 'b5',
        margins: { top: 62, bottom: 62, left: 60, right: 60 },
        mirrorMargins: true,
        innerMargin: 64,
        outerMargin: 52,
        colBalance: true,
        fullWidthStyles: ['s-title', 's-sub']
      },
      fonts: {
        body: 'Frank Ruhl Libre',
        head: 'Frank Ruhl Libre',
        header: 'Frank Ruhl Libre',
        emphasis: 'Frank Ruhl Libre',
        firstWord: 'Suez One',
        footnote: 'David Libre',
        quote: 'Cardo',
        pageNumber: 'Frank Ruhl Libre',
        cover: 'Frank Ruhl Libre'
      },
      typography: {
        bodySize: 11.5,
        lineHeight: 17.5,
        align: 'justify',
        lastLineCenter: true,
        indent: false,
        indentValue: 14,
        firstWordBold: true,
        firstWordWithNumber: false,
        windowSize: '1.22',
        windowMode: 'tight',
        paragraphGap: 2,
        footnoteSize: 9,
        footnoteLineHeight: 12.5
      },
      headings: {
        h1: { style: 'bold', preset: 'dbox', spaceBefore: 12, spaceAfter: 8, size: 17 },
        h2: { style: 'under', spaceBefore: 8, spaceAfter: 6, size: 13.5 },
        h3: { style: 'dots', spaceBefore: 6, spaceAfter: 6 }
      },
      ornaments: {
        betweenChapters: false,
        pageFrame: 'none',
        headerStyle: 'rh',
        runningHeaderStyle: 'split',
        headerBookSize: 15.5,
        headerChapterSize: 11.5,
        headerNumSize: 11,
        pageNumbers: 'he',
        footnoteRule: 'full',
        footnoteCaption: 'ביאורים והערות',
        footnoteCols: '2',
        footnoteSize: 9,
        footnoteHang: 'hang'
      },
      colors: {
        text: '#231f20',
        pageBg: '#fcfaf5',
        h1: '#5b1f1f',
        rule: '#b08d57'
      },
      frontMatter: {
        cover: true,
        credits: true,
        dedication: false,
        approbations: true,
        preface: true,
        toc: true,
        dividers: true
      },
      state: {
        cst: 'orn',
        hs: 'rh',
        fnl: 'half',
        fnlt: 'ביאורים והערות'
      },
      images: {
        coverBg: {
          src: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2Y5ZjRmMyIvPjxyZWN0IHg9IjYiIHk9IjYiIHdpZHRoPSI4OCIgaGVpZ2h0PSI4OCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjYjA4ZDU3IiBzdHJva2Utd2lkdGg9IjEuNSIvPjwvc3ZnPg==',
          fit: 'cover',
          position: 'center center',
          opacity: 0.9
        }
      },
      fontFiles: [],
      customCss: '.page .mc p.s-title { letter-spacing: 0.02em; }',
      customStyles: [
        {
          id: 'gold-ribbon',
          name: 'סרט זהב מלכותי',
          target: 'tst',
          props: {
            fontSize: 17,
            fontWeight: '700',
            color: '#5b1f1f',
            align: 'center',
            background: '#fbf6ea',
            border: '2pt double #b08d57',
            padding: '5pt 10pt'
          }
        }
      ],
      pageRules: {
        right: { pageNumberPos: 'right' },
        left: { pageNumberPos: 'left' },
        chapterFirst: { headerDisplay: 'hide', pageNumberPos: 'bottom-center', frame: false },
        cover: { background: '#faf5ea', frame: false },
        regular: { headerColor: '#4a3728', frame: true }
      }
    }, null, 2);

    // יצירת רפרנס סכמה מלא ומחולל אוטומטית (לכתיבת ערכות נושא ולשימוש עם AI)
    function getSchemaReference() {
      return {
        schemaVersion: 2,
        generatedAt: new Date().toISOString(),
        topLevelKeys: [...KNOWN_TOP_KEYS],
        sections: {
          layout: {
            cols: { type: 'number', allowed: [1, 2], default: 1 },
            columnGap: { type: 'number', unit: 'pt', default: 18 },
            pageSize: { type: 'string', allowed: ['b5', 'a4', 'a5', 'custom'], default: 'b5' },
            pageWidth: { type: 'number', unit: 'mm', default: 176 },
            pageHeight: { type: 'number', unit: 'mm', default: 250 },
            margins: { type: 'object', fields: ['top', 'bottom', 'left', 'right'], unit: 'pt' },
            mirrorMargins: { type: 'boolean', default: false },
            innerMargin: { type: 'number', unit: 'pt' },
            outerMargin: { type: 'number', unit: 'pt' },
            headerTop: { type: 'number', unit: 'pt', default: 22 },
            headerGap: { type: 'number', unit: 'pt', default: 14 },
            colBalance: { type: 'boolean', default: true },
            fullWidthStyles: { type: 'array<string>', allowed: ['s-title', 's-sub', 's-h3', 's-label', 's-quote'] }
          },
          fonts: {
            roles: ['body', 'head', 'header', 'emphasis', 'firstWord', 'footnote', 'commentary', 'quote', 'pageNumber', 'cover', 'dedication', 'credits'],
            note: 'תפקידים אופציונליים יורשים מ-body אם אינם מוגדרים'
          },
          typography: {
            bodySize: { type: 'number', unit: 'pt', default: 11.333 },
            lineHeight: { type: 'number', unit: 'pt', default: 17 },
            bodyWeight: { type: 'string', allowed: ['400', '700'], default: '400' },
            align: { type: 'string', allowed: ['justify', 'right', 'center', 'left'], default: 'justify' },
            lastLineCenter: { type: 'boolean', default: false },
            indent: { type: 'boolean', default: false },
            indentValue: { type: 'number', unit: 'pt', default: 14 },
            firstWordBold: { type: 'boolean', default: false },
            firstWordWithNumber: { type: 'boolean', default: false, note: 'מדגיש יחד אות/מספר סעיף + מילה ראשונה (כגון א) והנה)' },
            windowSize: { type: 'string', default: '', example: '1.22' },
            windowMode: { type: 'string', allowed: ['classic', 'tight', 'drop', 'hang'], default: 'classic' },
            paragraphGap: { type: 'number', unit: 'pt', default: 0 },
            wordSpacing: { type: 'number', unit: 'em', default: 0 },
            letterSpacing: { type: 'number', unit: 'em', default: 0 },
            footnoteSize: { type: 'number', unit: 'pt', default: 8.5 },
            footnoteLineHeight: { type: 'number', unit: 'pt' },
            commentarySize: { type: 'number', unit: 'pt' },
            commentaryLineHeight: { type: 'number', unit: 'pt' }
          },
          headings: {
            levels: ['h1', 'h2', 'h3'],
            fields: { style: 'string', preset: 'string', bold: '"b"|"n"|boolean', align: '"c"|"r"|"l"', spaceBefore: 'number(pt)', spaceAfter: 'number(pt)', size: 'number(pt)', color: 'css-color', newPage: 'boolean (h1 only)' }
          },
          ornaments: {
            betweenChapters: { type: 'boolean', default: false },
            betweenLevel: { type: 'string', allowed: ['1', '2'], default: '1' },
            pageFrame: { type: 'string', allowed: ['none', 'thin', 'double', 'orn'], default: 'none' },
            pageFrameInset: { type: 'number', unit: 'pt', default: 10 },
            pageFrameColor: { type: 'color', default: '#1f2937' },
            headerStyle: { type: 'string', allowed: ['rh', 'lg', 'nm', 'no'], default: 'rh' },
            runningHeaderStyle: { type: 'string', allowed: ['', 'split', 'daf', 'bc', 'sl', 'bg', 'orn', 'classic', 'modern'], default: '' },
            headerBookSize: { type: 'number', unit: 'pt', default: 15.5 },
            headerChapterSize: { type: 'number', unit: 'pt', default: 11.5 },
            headerNumSize: { type: 'number', unit: 'pt', default: 11 },
            headerContent: { type: 'string', allowed: ['alt', 'book', 'chap', 'both'], default: 'alt' },
            headerRule: { type: 'string', allowed: ['', 'none', 'thin', 'double'], default: '' },
            headerBar: { type: 'boolean', default: true },
            pageNumbers: { type: 'string', allowed: ['he', 'num'], default: 'he' },
            footnoteRule: { type: 'string', allowed: ['full', 'half', 'orn', 'none'], default: 'full' },
            footnoteCaption: { type: 'string', default: '', mapsTo: 'S.fnlt' },
            footnoteCols: { type: 'string', allowed: ['', '1', '2', '3', '4'], default: '' },
            footnoteSize: { type: 'number', unit: 'pt', default: 8.5 },
            footnoteHang: { type: 'string', allowed: ['', 'hang'], default: '' },
            footnoteAlign: { type: 'string', allowed: ['right', 'center', 'left'], default: 'right' }
          },
          colors: { keys: ['text', 'pageBg', 'coverBg', 'heading', 'h1', 'h2', 'h3', 'header', 'rule', 'quoteBg', 'quoteBorder', 'accent'] },
          images: {
            slots: ['coverBg', 'pageBg', 'pageFrame', 'frame', 'runningHeader', 'footnoteRule', 'chapterOrnament', 'dividerBg'],
            frame9Slice: { corners: ['tl', 'tr', 'bl', 'br'], edges: ['top', 'right', 'bottom', 'left'], src: 'data:image/*', slice: 'number|string', width: 'number(pt)', offset: 'number(pt)', opacity: '0..1' }
          },
          customStyles: {
            targets: CUSTOM_STYLE_TARGETS,
            declarativeProps: Object.keys(CUSTOM_STYLE_PROP_MAP)
          },
          pageRules: {
            pageTypes: ['right', 'left', 'chapterFirst', 'cover', 'regular'],
            fields: ['background', 'textColor', 'margins', 'headerDisplay', 'headerAlign', 'headerColor', 'pageNumberPos', 'frame', 'css']
          },
          state: {
            description: 'גישה ישירה לכל מפתח במצב העורך S',
            commonKeys: ['cst', 'pst', 'dds', 'dvs', 'hs', 'rhStyle', 'fnl', 'fnlp', 'fnlt', 'fnc', 'fnh', 'fni', 'wmode', 'fwNum', 'fwf', 'mirrorMargins', 'mInner', 'mOuter', 'ftrR', 'ftrL']
          }
        },
        securityRules: {
          blockedInCss: ['@import', 'external url()', 'expression()', 'javascript:', 'HTML/style/script tags', 'editor UI selectors'],
          allowedDataUrls: ['data:image/png', 'data:image/jpeg', 'data:image/webp', 'data:image/svg+xml (sanitized)', 'data:font/woff2|ttf|otf']
        }
      };
    }

    function syncThemesToBktype() {
      const bk = $('bktype');
      if (!bk) return;
      const oldGrp = bk.querySelector('optgroup[data-v26-themes="1"]');
      if (oldGrp) oldGrp.remove();
      const all = [...BUILTIN_THEMES, ...loadUserThemes()];
      if (!all.length) return;
      const grp = document.createElement('optgroup');
      grp.label = 'ערכות נושא';
      grp.setAttribute('data-v26-themes', '1');
      all.forEach((t) => {
        if (!t || !t.id) return;
        const opt = document.createElement('option');
        opt.value = 'theme:' + t.id;
        opt.textContent = t.name || t.id;
        grp.appendChild(opt);
      });
      bk.appendChild(grp);
      if (S && S.activeThemeId) {
        const targetVal = 'theme:' + S.activeThemeId;
        if ([...bk.options].some((o) => o.value === targetVal)) {
          bk.value = targetVal;
        }
      }
    }

    function applyThemeById(id) {
      const all = [...BUILTIN_THEMES, ...loadUserThemes()];
      const t = all.find((x) => x && x.id === id);
      if (!t) return null;
      const rep = applyThemeObject(t);
      try { renderThemesPane(); } catch (e) {}
      try { syncThemesToBktype(); } catch (e) {}
      const bk = $('bktype');
      if (bk) bk.value = 'theme:' + t.id;
      say('הוחלה ערכת הנושא «' + t.name + '». אפשר לבטל.');
      return rep;
    }

    // חשיפת מנוע הערכות לבדיקה ודיבוג
    window.__v25ThemeEngine = {
      validateThemeObject,
      applyThemeObject,
      applyThemeById,
      syncThemesToBktype,
      sanitizeThemeCss,
      captureCurrentSettingsAsTheme,
      getSchemaReference,
      ThemeAssetDB,
      SAMPLE_THEME_JSON
    };

    function renderReportHtml(repObj) {
      if (!repObj || !repObj.report) return '';
      const r = repObj.report;
      const okN = r.applied.length, wN = r.warnings.length, skN = r.skipped.length;
      const listHtml = (arr, isApplied) => arr.map((x) =>
        '<li><code>' + esc(x.field || '') + '</code> — ' + esc(isApplied ? (x.detail || 'הוחל') : (x.reason || '')) + '</li>'
      ).join('');
      return '<div class="rep-head">' +
          '<b>' + esc(repObj.title || 'דוח ערכת נושא') + '</b>' +
          '<div class="rep-badges">' +
            '<span class="rep-b ok">✓ הוחלו / אומתו: ' + okN + '</span>' +
            (wN ? '<span class="rep-b warn">⚠ הערות: ' + wN + '</span>' : '') +
            (skN ? '<span class="rep-b skip">✕ לא הוחלו / נחסמו: ' + skN + '</span>' : '') +
          '</div>' +
        '</div>' +
        (skN ? '<details open><summary>מה לא הוחל / נחסם ולמה (' + skN + ')</summary><ul>' + listHtml(r.skipped, false) + '</ul></details>' : '') +
        (wN ? '<details open><summary>הערות ואזהרות (' + wN + ')</summary><ul>' + listHtml(r.warnings, false) + '</ul></details>' : '') +
        (okN ? '<details><summary>פירוט שדות שהוחלו / אומתו (' + okN + ')</summary><ul>' + listHtml(r.applied, true) + '</ul></details>' : '');
    }

    let aiSourceFiles = [];
    let aiPanelOpen = false;
    let aiRefineOpen = false;
    let lastAiApplied = false;
    let aiPendingRole = 'body';
    const AI_ROLE_LABELS = {
      pdf_book: '📕 PDF של ספר',
      body: '📄 עמוד תוכן',
      cover: '📘 שער',
      credits: '© זכויות',
      toc: '📑 תוכן עניינים',
      detail: '🔍 תקריב פרטים'
    };

    function renderThemesPane() {
      try { syncThemesToBktype(); } catch (e) {}
      const pane = document.querySelector('#galpanes .gpane[data-id="themes"] .gctl');
      if (!pane) return;

      const userThemes = loadUserThemes();
      const allThemes = [...BUILTIN_THEMES, ...userThemes];

      const renderCard = (t) => {
        const colsTxt = t.layout && t.layout.cols ? (t.layout.cols === 2 ? '2 טורים' : 'טור 1') : '';
        const fontTxt = t.fonts && t.fonts.body ? t.fonts.body : '';
        const szTxt = t.layout && t.layout.pageSize ? String(t.layout.pageSize).toUpperCase() : '';
        const bgSw = t.colors && t.colors.pageBg ? '<span class="th-sw" style="background:' + esc(t.colors.pageBg) + '"></span>' : '';
        const txSw = t.colors && (t.colors.h1 || t.colors.text) ? '<span class="th-sw" style="background:' + esc(t.colors.h1 || t.colors.text) + '"></span>' : '';
        const hasImgs = t.images && Object.keys(t.images).length;
        const hasFonts = Array.isArray(t.fontFiles) && t.fontFiles.length;
        const hasCss = typeof t.customCss === 'string' && t.customCss.trim();
        const hasCs = Array.isArray(t.customStyles) && t.customStyles.length;
        const isActive = S.activeThemeId && S.activeThemeId === t.id;
        return '<div class="v20-th-card' + (isActive ? ' active' : '') + '" data-th-id="' + esc(t.id) + '">' +
          '<div class="th-hd">' +
            '<div class="th-name">' + esc(t.name) + '</div>' +
            '<div style="display:flex;gap:4px;align-items:center">' +
              '<span class="th-tag">' + (t.builtin ? 'מובנית' : ('סכמה v' + (t.schemaVersion || 1))) + '</span>' +
              '<span class="th-ver">v' + esc(t.version || '1.0') + '</span>' +
            '</div>' +
          '</div>' +
          (t.description ? '<p class="th-desc">' + esc(t.description) + '</p>' : '') +
          '<div class="th-meta">' +
            (colsTxt ? '<span>' + colsTxt + '</span>' : '') +
            (fontTxt ? '<span>' + esc(fontTxt) + '</span>' : '') +
            (szTxt ? '<span>' + esc(szTxt) + '</span>' : '') +
            ((bgSw || txSw) ? '<span>' + bgSw + txSw + 'צבעים</span>' : '') +
            (hasImgs ? '<span>🖼 ' + hasImgs + ' תמונות</span>' : '') +
            (hasFonts ? '<span>🔤 ' + hasFonts + ' גופנים</span>' : '') +
            (hasCss ? '<span>CSS</span>' : '') +
            (hasCs ? '<span>✦ ' + hasCs + ' סגנונות</span>' : '') +
          '</div>' +
          '<div class="th-acts">' +
            '<button type="button" class="btn pri" data-th-apply="' + esc(t.id) + '">החל ערכה</button>' +
            '<button type="button" class="btn" data-th-export="' + esc(t.id) + '">ייצוא JSON</button>' +
            (!t.builtin ? '<button type="button" class="btn" data-th-del="' + esc(t.id) + '" style="color:#b91c1c">מחק</button>' : '') +
          '</div>' +
        '</div>';
      };

      const AI_CSS_GUIDE_TEXT = [
        '# מדריך כתיבת CSS מותאם לעורך הספרים (סכמה v2 + לשימוש עם AI)',
        '',
        '## עקרונות אבטחה ותחולה',
        '- ה-CSS חל על התצוגה בעורך, תצוגה מקדימה, הדפסה וייצוא PDF.',
        '- מותר לטרגט רק את תוכן הספר (#pages, .page וצאצאיהם). כל סלקטור שמטרגט ממשק העורך (#topbar, #tb, #gal, body, html וכו׳) ייחסם.',
        '- אסור @import, url() חיצוני (מותר רק data:image/* או data:font/*), expression(), javascript:, או תגיות HTML.',
        '- אין צורך להוסיף !important כברירת מחדל — תג ה-CSS מוזרק אחרון אחרי כל סגנונות העורך.',
        '- מומלץ להגדיר כמה שיותר שדות רגילים ב-JSON (layout, fonts, typography, colors, ornaments, images.frame, customStyles[].props) ולהשתמש ב-customCss רק לעיצובים ייחודיים.',
        '',
        '## מחלקות עמוד ופריסה',
        '- .page — עמוד שלם בספר',
        '- .page.page-odd / .page:nth-child(odd) — עמוד ימני (אי-זוגי בספר עברי, צמוד לשדרה מימין)',
        '- .page.page-even / .page:nth-child(even) — עמוד שמאלי (זוגי בספר עברי, צמוד לשדרה משמאל)',
        '- .page.pg-chapter-first — עמוד ראשון של פרק (נפתח בכותרת 1)',
        '- .page.cvc / .page.cvr — עמוד שער הספר / שער חלק',
        '- .page.toc-page — עמוד תוכן עניינים',
        '- .mc — מיכל גוף הטקסט בעמוד (.mc.two במצב שני טורים)',
        '',
        '## מחלקות פסקאות, כותרות ומילת פתיחה',
        '- p.s-title — כותרת 1 (פרק / סימן)',
        '- p.s-sub — כותרת 2 (תת-נושא)',
        '- p.s-h3 — כותרת 3 (סעיף / אות)',
        '- p.s-body — פסקת טקסט רגיל',
        '- p.s-quote — פסקת ציטוט',
        '- p.s-bullet — סעיף עם נקודה',
        '- p.s-ol — סעיף ברשימה ממוספרת אוטומטית',
        '- span.fwd — מילת פתיחה בחלון (בתוך פסקת p.fwdp)',
        '- p.fwdp — פסקה עם חלון מתחת למילה הראשונה (data-wmode="classic|tight|drop|hang")',
        '- p.s-body > b[data-auto="1"] — מילה ראשונה מודגשת אוטומטית (ללא חלון)',
        '',
        '## כותרת רצה, הערות שוליים וכותרות תחתונות',
        '- .rh — כותרת עליונה רצה (.rh .rt הטקסט, .rh .pn מספר העמוד)',
        '- .rh.rh-split — כותרת רצה מפוצלת ל-4 אזורים (.rw חלקי שם הספר, .rm שם הפרק ממורכז, .pn מספר עמוד)',
        '- .footnotes — אזור הערות שוליים בתחתית העמוד',
        '- .fnrule / .fnorn — קו המפריד וכיתוב המפריד שמעל הערות השוליים',
        '- .fni — פריט הערת שוליים בודד (.fno אות/מספר הציון)',
        '- .v20-footer — כותרת תחתונה',
        '',
        '## משתני CSS זמינים',
        '- --pw / --ph — רוחב וגובה העמוד (pt)',
        '- --ml / --mr / --mt / --mb — שוליים שמאלי, ימני, עליון ותחתון (pt)',
        '- --ct / --ch — מרחק מתחילת העמוד לטקסט וגובה אזור הטקסט (pt)',
        '- --bs / --bl / --cg — גודל גופן גוף, גובה שורה ומרווח בין טורים (pt)',
        '- --fwf — גופן ייעודי למילה הראשונה (fonts.firstWord)',
        '- --rh-book-sz / --rh-chap-sz / --rh-num-sz — גדלי כותרת רצה מפוצלת',
        '',
        '## דוגמה לתבנית תקינה (כולל הדפסה ועמודים מתחלפים)',
        '.page.page-odd .rh { border-bottom: 1.5pt solid #8b6f47; }',
        '.page.page-even .rh { border-bottom: 1.5pt solid #476b8b; }',
        '.mc p.s-title { color: #5b1f1f; border-bottom: 1pt solid #b08d57; padding-bottom: 3pt; }',
        '@media print { .page { box-shadow: none; } }'
      ].join('\n');

      const CSS_REF_ITEMS = [
        ['.page', 'עמוד שלם בספר'],
        ['.page.page-odd', 'עמוד ימני (אי-זוגי אמיתי)'],
        ['.page.page-even', 'עמוד שמאלי (זוגי אמיתי)'],
        ['.page.pg-chapter-first', 'עמוד פתיחת פרק'],
        ['.page.cvc', 'עמוד שער הספר'],
        ['.page.toc-page', 'עמוד תוכן עניינים'],
        ['.mc', 'אזור גוף הטקסט בעמוד'],
        ['.mc.two', 'אזור גוף הטקסט בשני טורים'],
        ['p.s-title', 'כותרת 1 (פרק / סימן)'],
        ['p.s-sub', 'כותרת 2 (תת-נושא)'],
        ['p.s-h3', 'כותרת 3 (סעיף / אות)'],
        ['p.s-body', 'פסקת גוף רגילה'],
        ['p.s-quote', 'פסקת ציטוט'],
        ['p.s-bullet', 'סעיף עם נקודה'],
        ['p.s-ol', 'רשימה ממוספרת אוטומטית'],
        ['span.fwd', 'מילת פתיחה (מצב חלון)'],
        ['p.fwdp', 'פסקה עם חלון מתחת למילה הראשונה'],
        ['b[data-auto="1"]', 'מילה ראשונה מודגשת אוטומטית'],
        ['.rh', 'כותרת עליונה רצה'],
        ['.rh.rh-split', 'כותרת רצה מפוצלת (4 אזורים)'],
        ['.rh-split .rw', 'חלקי שם הספר בכותרת מפוצלת'],
        ['.rh-split .rm', 'שם הפרק ממורכז בכותרת מפוצלת'],
        ['.rh .pn', 'מספר העמוד בכותרת הרצה'],
        ['.footnotes', 'אזור הערות שוליים'],
        ['.fnrule', 'קו המפריד מעל הערות השוליים'],
        ['.fnorn', 'כיתוב/עיטור מפריד הערות השוליים'],
        ['.fni', 'הערת שוליים בודדת'],
        ['.fno', 'אות/מספר ציון בהערת שוליים'],
        ['.v20-footer', 'כותרת תחתונה'],
        ['@media print { ... }', 'כללי הדפסה ו-PDF בלבד'],
        ['var(--pw)', 'רוחב העמוד (pt)'],
        ['var(--ph)', 'גובה העמוד (pt)'],
        ['var(--ml)', 'שול שמאלי (pt)'],
        ['var(--mr)', 'שול ימני (pt)'],
        ['var(--bs)', 'גודל גופן גוף הטקסט'],
        ['var(--bl)', 'מרווח שורות'],
        ['var(--cg)', 'מרווח בין טורים'],
        ['var(--fwf)', 'גופן המילה הראשונה'],
        ['var(--rh-book-sz)', 'גודל שם ספר בכותרת מפוצלת'],
        ['var(--rh-chap-sz)', 'גודל שם פרק בכותרת מפוצלת'],
        ['var(--rh-num-sz)', 'גודל מספר עמוד בכותרת מפוצלת']
      ];

      const hasActiveCss = !!(S && typeof S.themeCustomCss === 'string' && S.themeCustomCss.trim());
      const syncActiveThemeCssRecord = (cssStr) => {
        if (!S.activeThemeId) return;
        const list = loadUserThemes();
        const idx = list.findIndex((x) => x.id === S.activeThemeId);
        if (idx >= 0) {
          list[idx] = Object.assign({}, list[idx], { customCss: cssStr });
          saveUserThemes(list);
        }
      };

      const openCssGuideModal = () => {
        let modal = $('v20CssGuideModal');
        if (!modal) {
          modal = document.createElement('div');
          modal.id = 'v20CssGuideModal';
          modal.className = 'v25-modal-bg';
          modal.setAttribute('role', 'dialog');
          modal.setAttribute('aria-modal', 'true');
          modal.setAttribute('aria-label', 'מדריך מחלקות CSS לעורך');
          modal.innerHTML =
            '<div class="v25-modal-card" style="max-width:780px">' +
              '<div class="v25-modal-hd">' +
                '<h3>📘 מדריך מחלקות CSS ומשתני העימוד</h3>' +
                '<div style="display:flex;gap:6px">' +
                  '<button type="button" class="btn" id="v20GuideCopyAllBtn">🤖 העתק את כל המדריך</button>' +
                  '<button type="button" class="btn pri" id="v20GuideCloseBtn">✕ סגור</button>' +
                '</div>' +
              '</div>' +
              '<div class="v25-modal-bd">' +
                '<p class="hint" style="margin:0 0 8px">לחיצה על כל מחלקה או משתנה מעתיקה אותו ללוח. כל הכללים תחומים אוטומטית ל-<code>#pages</code> ו-<code>.page</code>.</p>' +
                '<div class="v25-ref-list" id="v20GuideRefGrid" style="max-height:55vh;display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:6px">' +
                  CSS_REF_ITEMS.map(([code, desc]) =>
                    '<div class="v25-ref-item" data-copy="' + esc(code) + '" title="לחצו להעתקה"><code>' + esc(code) + '</code><span>' + esc(desc) + '</span></div>'
                  ).join('') +
                '</div>' +
                '<div id="v20GuideMsg" class="v20-th-msg" style="margin-top:8px"></div>' +
              '</div>' +
            '</div>';
          document.body.appendChild(modal);
          modal.addEventListener('click', (ev) => { if (ev.target === modal) modal.hidden = true; });
          if ($('v20GuideCloseBtn')) $('v20GuideCloseBtn').onclick = () => { modal.hidden = true; };
          if ($('v20GuideCopyAllBtn')) $('v20GuideCopyAllBtn').onclick = async () => {
            try {
              await navigator.clipboard.writeText(AI_CSS_GUIDE_TEXT);
              const gm = $('v20GuideMsg');
              if (gm) { gm.className = 'v20-th-msg ok'; gm.textContent = '✓ המדריך המלא הועתק ללוח!'; }
            } catch (e) {}
          };
          if ($('v20GuideRefGrid')) $('v20GuideRefGrid').onclick = async (ev) => {
            const it = ev.target && ev.target.closest && ev.target.closest('[data-copy]');
            if (!it) return;
            try {
              await navigator.clipboard.writeText(it.dataset.copy);
              const gm = $('v20GuideMsg');
              if (gm) { gm.className = 'v20-th-msg ok'; gm.textContent = '✓ הועתק: ' + it.dataset.copy; }
            } catch (e) {}
          };
        }
        modal.hidden = false;
      };

      const openLiveCssEditor = () => {
        let modal = $('v20CssModal');
        if (!modal) {
          modal = document.createElement('div');
          modal.id = 'v20CssModal';
          modal.className = 'v25-modal-bg';
          modal.setAttribute('role', 'dialog');
          modal.setAttribute('aria-modal', 'true');
          modal.setAttribute('aria-label', 'עריכת CSS מותאם');
          modal.innerHTML =
            '<div class="v25-modal-card">' +
              '<div class="v25-modal-hd">' +
                '<h3>✏️ עריכת CSS מותאם לערכה (תצוגה חיה)</h3>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
                  '<button type="button" class="btn" id="v20CssAiGuideBtn">🤖 העתק מדריך ל-AI</button>' +
                  '<button type="button" class="btn" id="v20CssExportInBtn">⬇ ייצוא .css</button>' +
                  '<button type="button" class="btn" id="v20CssClearInBtn" style="color:#b91c1c">נקה CSS</button>' +
                  '<button type="button" class="btn pri" id="v20CssCloseBtn">✕ סגור</button>' +
                '</div>' +
              '</div>' +
              '<div class="v25-modal-bd">' +
                '<div class="v25-word-css-banner"><span>⚠ <b>שימו לב:</b> ה-CSS חל על התצוגה, הדפסה ו-PDF בלבד (תחום ל-<code>#pages</code> ו-<code>.page</code>). עיצובי CSS מותאמים אינם מופיעים במלואם ב-Word.</span></div>' +
                '<div class="v25-css-split">' +
                  '<div>' +
                    '<textarea id="v20CssEditorTa" class="v25-css-ta" spellcheck="false" placeholder="/* כתבו כאן כללי CSS לעמודים, למשל: */&#10;.page.page-odd .rh { border-bottom-color: #8b6f47; }&#10;.mc p.s-title { color: #5b1f1f; }&#10;@media print { .page { box-shadow: none; } }"></textarea>' +
                    '<div id="v20CssLiveRep" class="v20-th-msg" style="margin-top:8px"></div>' +
                  '</div>' +
                  '<div>' +
                    '<div style="font-weight:700;font-size:.82rem;margin-bottom:5px;color:#1e293b">מחלקות ומשתנים זמינים (לחיצה מוסיפה לעורך):</div>' +
                    '<div class="v25-ref-list" id="v20CssRefList">' +
                      CSS_REF_ITEMS.map(([code, desc]) =>
                        '<div class="v25-ref-item" data-ins="' + esc(code) + '"><code>' + esc(code) + '</code><span>' + esc(desc) + '</span></div>'
                      ).join('') +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>';
          document.body.appendChild(modal);
          modal.addEventListener('click', (ev) => { if (ev.target === modal) modal.hidden = true; });
          const closeBtn = $('v20CssCloseBtn');
          if (closeBtn) closeBtn.onclick = () => { modal.hidden = true; renderThemesPane(); };
        }
        const ta = $('v20CssEditorTa');
        const repEl = $('v20CssLiveRep');
        if (ta) ta.value = S.themeCustomCss || '';

        const updateLive = () => {
          const val = ta ? ta.value : '';
          const bytes = new Blob([val]).size;
          if (bytes > MAX_CSS_BYTES) {
            if (repEl) { repEl.className = 'v20-th-msg err'; repEl.textContent = 'קובץ ה-CSS חורג ממגבלת 20MB ואינו מוחל.'; }
            return;
          }
          const san = sanitizeThemeCss(val, { scopeToPages: true });
          S.themeCustomCss = val;
          syncActiveThemeCssRecord(val);
          applyThemeCustomCss();
          sched();
          if (repEl) {
            if (san.blocked.length) {
              repEl.className = 'v20-th-msg warn';
              repEl.textContent = 'ה-CSS הוחל בתצוגה חיה, אך נחסמו ' + san.blocked.length + ' פריטים: ' + san.blocked.slice(0, 4).join(' | ');
            } else if (bytes > WARN_CSS_BYTES) {
              repEl.className = 'v20-th-msg warn';
              repEl.textContent = 'ה-CSS הוחל (' + (bytes / 1048576).toFixed(2) + ' MB — מעל 2MB).';
            } else if (val.trim()) {
              repEl.className = 'v20-th-msg ok';
              repEl.textContent = '✓ ה-CSS תקין והוחל מיידית על תצוגת הספר, הדפסה ו-PDF.';
            } else {
              repEl.className = 'v20-th-msg';
              repEl.textContent = '';
            }
          }
        };

        let cssTimer = null;
        if (ta) {
          ta.oninput = () => { clearTimeout(cssTimer); cssTimer = setTimeout(updateLive, 120); };
        }
        if ($('v20CssRefList')) {
          $('v20CssRefList').onclick = (ev) => {
            const it = ev.target && ev.target.closest && ev.target.closest('[data-ins]');
            if (!it || !ta) return;
            const snippet = it.dataset.ins;
            const ins = /^var\(/.test(snippet) ? snippet : (snippet.includes('{') ? snippet : (snippet + ' {  }'));
            const st = ta.selectionStart || 0, en = ta.selectionEnd || 0;
            ta.value = ta.value.slice(0, st) + ins + '\n' + ta.value.slice(en);
            ta.focus();
            updateLive();
          };
        }
        if ($('v20CssAiGuideBtn')) {
          $('v20CssAiGuideBtn').onclick = async () => {
            try {
              await navigator.clipboard.writeText(AI_CSS_GUIDE_TEXT);
              if (repEl) { repEl.className = 'v20-th-msg ok'; repEl.textContent = '✓ מדריך המחלקות והמשתנים ל-AI הועתק ללוח!'; }
            } catch (e) {
              if (repEl) { repEl.className = 'v20-th-msg err'; repEl.textContent = 'לא ניתן להעתיק אוטומטית.'; }
            }
          };
        }
        if ($('v20CssExportInBtn')) {
          $('v20CssExportInBtn').onclick = () => {
            const txt = S.themeCustomCss || '';
            if (!txt.trim()) { if (repEl) { repEl.className = 'v20-th-msg warn'; repEl.textContent = 'אין CSS מותאם לייצוא.'; } return; }
            const fn = ((S.l1 || 'theme') + '_custom.css').replace(/[^a-zA-Z0-9\u0590-\u05FF_.-]+/g, '_');
            if (typeof saveOut === 'function') saveOut(fn, 'text/css', new Blob([txt], { type: 'text/css' }));
          };
        }
        if ($('v20CssClearInBtn')) {
          $('v20CssClearInBtn').onclick = () => {
            if (ta) ta.value = '';
            S.themeCustomCss = '';
            syncActiveThemeCssRecord('');
            applyThemeCustomCss();
            sched();
            updateLive();
          };
        }
        modal.hidden = false;
        updateLive();
        if (ta) ta.focus();
      };

      const renderAiFilesHtml = () => {
        if (!aiSourceFiles.length) {
          return '<div class="hint" style="padding:8px 0">טרם נוספו קבצים. ניתן להעלות עד 8 תמונות (PNG/JPG/WebP) או קובץ PDF של הספר שברצונכם לחקות את עיצובו.</div>';
        }
        return '<div class="v26-ai-grid">' + aiSourceFiles.map((f, idx) => {
          const isPdf = f.mimeType === 'application/pdf';
          const preview = isPdf
            ? '<div class="v26-ai-pdf-badge"><span style="font-size:22px">📕</span><span>PDF</span><span style="font-weight:400;font-size:10.5px">' + esc(formatBytesHe(f.sizeBytes || 0)) + '</span></div>'
            : '<img class="v26-ai-thumb" src="' + esc(f.previewUrl || ('data:' + f.mimeType + ';base64,' + f.data)) + '" alt="' + esc(f.name || '') + '">';
          const opts = Object.entries(AI_ROLE_LABELS).map(([k, lbl]) =>
            '<option value="' + esc(k) + '"' + (f.role === k ? ' selected' : '') + '>' + esc(lbl) + '</option>'
          ).join('');
          return '<div class="v26-ai-item" data-ai-idx="' + idx + '">' +
            '<button type="button" class="v26-ai-del" data-ai-del="' + idx + '" title="הסר קובץ">✕</button>' +
            preview +
            '<div class="v26-ai-meta" title="' + esc(f.name || '') + '">' + esc(f.name || 'קובץ') + '</div>' +
            '<select data-ai-role="' + idx + '">' + opts + '</select>' +
          '</div>';
        }).join('') + '</div>';
      };

      pane.innerHTML =
        '<div class="v20-th-bar">' +
          '<button type="button" class="btn pri" id="v20ThImgAiBtn">📷 העתק עיצוב מתמונות / PDF (AI)</button>' +
          '<button type="button" class="btn" id="v20ThRefineBtn">🔧 תקן עיצוב קיים (AI)</button>' +
          '<button type="button" class="btn" id="v20ThImportBtn">⬆ ייבוא ערכה (.json / .css)</button>' +
          '<button type="button" class="btn" id="v20ThImportCssBtn">🎨 ייבוא CSS (.css)</button>' +
          '<button type="button" class="btn" id="v20ThEditCssBtn">✏️ עריכת CSS' + (hasActiveCss ? ' ●' : '') + '</button>' +
          '<button type="button" class="btn" id="v20ThCssGuideModalBtn">📘 מדריך CSS</button>' +
          '<button type="button" class="btn" id="v20ThExportCssBtn"' + (hasActiveCss ? '' : ' disabled') + '>⬇ ייצוא CSS</button>' +
          '<button type="button" class="btn" id="v20ThSaveToggle">💾 שמור כערכת נושא</button>' +
          '<button type="button" class="btn" id="v20ThUndoBtn"' + (lastThemeSnap ? '' : ' disabled') + '>↶ בטל ערכה אחרונה</button>' +
          '<button type="button" class="btn" id="v20ThSampleBtn">📄 ערכה לדוגמה v2</button>' +
          '<button type="button" class="btn" id="v20ThSchemaRefBtn">📐 ייצא רפרנס סכמה</button>' +
          '<button type="button" class="btn" id="v20ThCopyAiCss">🤖 העתק מדריך CSS ל-AI</button>' +
          (hasActiveCss ? '<button type="button" class="btn" id="v20ThClearCssBtn" style="color:#b91c1c">✕ הסר CSS פעיל</button>' : '') +
          '<input type="file" id="v20ThFile" accept=".json,.css,application/json,text/css" multiple hidden>' +
          '<input type="file" id="v20ThCssFile" accept=".css,text/css" hidden>' +
          '<input type="file" id="v20ThAiFileInp" accept="image/png,image/jpeg,image/webp,application/pdf" multiple hidden>' +
        '</div>' +
        '<div id="v20ThImgAiBox" class="v26-ai-box' + (aiPanelOpen ? ' open' : '') + '">' +
          '<h4>📷 יצירת ערכת נושא אוטומטית מתמונות ספר או קובץ PDF (עד 8 קבצים)</h4>' +
          '<p class="hint" style="margin:0 0 6px">בחרו קובץ PDF של ספר או צילומי עמודים (שער, עמוד תוכן, תוכן עניינים, הערות) והמערכת תנתח את השוליים, הגופנים, הכותרת הרצה, החלון וההערות ותבנה ערכת נושא v2 מוכנה.</p>' +
          '<div class="v26-ai-roles">' +
            '<button type="button" class="btn" data-ai-add="pdf_book">+ 📕 קובץ PDF של ספר</button>' +
            '<button type="button" class="btn" data-ai-add="body">+ 📄 עמוד תוכן</button>' +
            '<button type="button" class="btn" data-ai-add="cover">+ 📘 עמוד שער</button>' +
            '<button type="button" class="btn" data-ai-add="toc">+ 📑 תוכן עניינים</button>' +
            '<button type="button" class="btn" data-ai-add="credits">+ © עמוד זכויות</button>' +
            '<button type="button" class="btn" data-ai-add="detail">+ 🔍 תקריב עיטור/הערות</button>' +
            '<span class="hint" style="margin-inline-start:auto;align-self:center">' + aiSourceFiles.length + ' / 8 קבצים</span>' +
          '</div>' +
          '<div id="v20ThAiImgsWrap">' + renderAiFilesHtml() + '</div>' +
          '<textarea id="v20ThAiNotes" class="v26-ai-ta" placeholder="הערות והנחיות נוספות (אופציונלי): למשל כותרת רצה מפוצלת כמו מנחת משה, הערות בשני טורים, מילת פתיחה בגופן Frank Ruhl Libre..."></textarea>' +
          '<div class="frow" style="gap:8px;align-items:center;flex-wrap:wrap">' +
            '<button type="button" class="btn pri" id="v20ThAiRunBtn"' + (aiSourceFiles.length ? '' : ' disabled') + '>✨ נתח והפק ערכת נושא</button>' +
            '<button type="button" class="btn" id="v20ThAiClearBtn"' + (aiSourceFiles.length ? '' : ' disabled') + '>נקה קבצים</button>' +
            '<button type="button" class="btn" id="v20ThAiKeysBtn">🔑 מפתחות API</button>' +
            '<button type="button" class="btn" id="v20ThAiCloseBtn">סגור</button>' +
            '<span id="v20ThAiStatus" class="hint" style="margin-inline-start:6px"></span>' +
          '</div>' +
        '</div>' +
        '<div id="v20ThRefineBox" class="v26-ai-box' + ((aiRefineOpen || lastAiApplied) ? ' open' : '') + '">' +
          '<h4>🔧 תיקון ודיוק עיצוב קיים עם AI (סבב שיפורים חוזר)</h4>' +
          '<p class="hint" style="margin:0 0 6px">תארו מה עדיין לא תואם לספר המקורי — ה-AI יקבל את הערכה הנוכחית שלכם ויתקן רק את הדרוש בלי להרוס את מה שכבר עובד.</p>' +
          '<textarea id="v20ThRefineNotes" class="v26-ai-ta" placeholder="למשל: הכותרת הרצה קצת גדולה מדי, ההערות שוליים צריכות שני טורים עם רווח צפוף יותר, והמילה הראשונה צריכה להיות בגופן דוד..."></textarea>' +
          '<div class="frow" style="gap:8px;align-items:center;flex-wrap:wrap">' +
            '<button type="button" class="btn pri" id="v20ThRefineRunBtn">✨ תקן והחל שיפור</button>' +
            '<label class="chk" style="margin:0"><input type="checkbox" id="v20ThRefineWithImgs"' + (aiSourceFiles.length ? ' checked' : ' disabled') + '> צרף גם את קבצי המקור (' + aiSourceFiles.length + ') להשוואה</label>' +
            '<button type="button" class="btn" id="v20ThRefineKeysBtn">🔑 מפתחות API</button>' +
            '<button type="button" class="btn" id="v20ThRefineCloseBtn">סגור</button>' +
            '<span id="v20ThRefineStatus" class="hint" style="margin-inline-start:6px"></span>' +
          '</div>' +
        '</div>' +
        '<div class="v25-word-css-banner">' +
          '<span>⚠ <b>שימו לב לייצוא:</b> עיצובי CSS מותאמים לא יופיעו במלואם ב-Word (תתבצע המרה חלקית בלבד) — מומלץ לייצא ל-PDF לשמירה מדויקת.</span>' +
          '<button type="button" class="btn pri" id="v20ThPdfInsteadBtn">ייצא PDF</button>' +
        '</div>' +
        '<div id="v20ThMsg" class="v20-th-msg"></div>' +
        '<div id="v20ThReport" class="v20-th-report' + (lastReport ? ' open' : '') + '">' + renderReportHtml(lastReport) + '</div>' +
        '<div id="v20ThSaveBox" class="v20-th-savebox">' +
          '<div id="v20ThEstSize" class="v26-size-pill"></div>' +
          '<div class="v20-th-sgrid">' +
            '<label class="f">שם הערכה<input id="v20ThName" dir="rtl" placeholder="למשל: קונטרס חידושים אישי"></label>' +
            '<label class="f">גרסה<input id="v20ThVer" dir="ltr" value="2.0.0"></label>' +
          '</div>' +
          '<label class="f" style="margin-bottom:8px">תיאור קצר<input id="v20ThDesc" dir="rtl" placeholder="כולל תמונות, גופנים, CSS מותאם והגדרות עמודים..."></label>' +
          '<div class="frow" style="align-items:center;gap:8px">' +
            '<button type="button" class="btn pri" id="v20ThSaveDo">שמור לערכות הנושא</button>' +
            '<label class="chk" style="margin:0"><input type="checkbox" id="v20ThSaveDl" checked> הורד גם כקובץ JSON למחשב</label>' +
            '<button type="button" class="btn" id="v20ThSaveCancel">ביטול</button>' +
          '</div>' +
        '</div>' +
        '<h4 class="gsub" style="margin-top:4px">ערכות נושא מובנות ושמורות (' + allThemes.length + ')</h4>' +
        '<div class="v20-th-grid">' + allThemes.map(renderCard).join('') + '</div>' +
        '<details class="v20-th-doc">' +
          '<summary>📖 מדריך סכמה v2 הפתוחה ומחלקות CSS לערכות נושא (ליצירה ידנית או עם AI)</summary>' +
          '<p class="hint" style="margin-top:6px">ערכת נושא בסכמה <b>v2</b> היא קובץ JSON פתוח (נתונים ו-CSS מסונן בלבד, ללא הרצת JavaScript) בגודל של עד <b>50MB</b> (תואם לאחור גם לסכמה v1), וניתן לצרף אליה גם קובץ <code>.css</code> נפרד (עד <b>20MB</b>, אזהרה מעל <b>2MB</b>). <b>כל השדות אופציונליים</b> פרט ל-<code>name</code>, ותמונות/גופנים כבדים נשמרים אוטומטית ב-<code>IndexedDB</code>.</p>' +
          '<ul class="hint" style="margin:6px 0 8px;padding-inline-start:20px;line-height:1.55">' +
            '<li><code>state</code> — גישה ישירה לכל מפתח במצב העורך <code>S</code> (כגון <code>cst</code>, <code>hs</code>, <code>fnl</code>, <code>fnlt</code>, <code>ftrR</code>, <code>ftrL</code>).</li>' +
            '<li><code>ornaments</code> — כולל <code>runningHeaderStyle</code> (<code>"split"</code>/<code>"daf"</code>), גדלי כותרת נפרדים (<code>headerBookSize</code>, <code>headerChapterSize</code>, <code>headerNumSize</code>) וכיתוב מפריד ההערות <code>footnoteCaption</code>.</li>' +
            '<li><code>fonts / typography</code> — גופנים וגדלים נפרדים למילה ראשונה (<code>firstWord</code>), הערות שוליים (<code>footnote</code>), פירוש (<code>commentary</code>), ציטוט, מספרי עמוד, מצב חלון (<code>windowMode</code>) ופסקאות ממוספרות (<code>firstWordWithNumber</code>).</li>' +
            '<li><code>images</code> — תמונות כ-<code>data:image/...</code> כולל <code>images.frame</code> (מסגרת 9 חלקים / <code>border-image</code> עם <code>pageRules.*.frame</code>).</li>' +
            '<li><code>fontFiles</code> — גופנים מוטמעים כ-base64 (<code>woff2</code>/<code>ttf</code>/<code>otf</code>) הנטענים כ-<code>@font-face</code> ומתווספים לבחירה בכל שדות הגופן.</li>' +
            '<li><code>customCss</code> — CSS חופשי מסונן ותחום ל-<code>#pages</code> ו-<code>.page</code> עם התרעה על התנגשויות מול שדות מובנים.</li>' +
            '<li><code>customStyles</code> — סגנונות חדשים עם <code>props</code> הצהרתיים או <code>css</code> חופשי.</li>' +
          '</ul>' +
          '<div class="frow" style="margin:6px 0;gap:6px;flex-wrap:wrap">' +
            '<button type="button" class="btn" id="v20ThCopySchema">📋 העתק תבנית JSON לדוגמה (v2)</button>' +
            '<button type="button" class="btn" id="v20ThCopyAiCss2">🤖 העתק מדריך CSS ל-AI</button>' +
            '<button type="button" class="btn" id="v20ThSchemaRefBtn2">📐 ייצא רפרנס סכמה מלא (JSON)</button>' +
          '</div>' +
          '<pre>' + esc(SAMPLE_THEME_JSON) + '</pre>' +
        '</details>';

      const showMsg = (txt, kind) => {
        const m = $('v20ThMsg');
        if (!m) return;
        m.textContent = txt;
        const cls = kind === true || kind === 'err' ? 'err' : (kind === 'warn' ? 'warn' : 'ok');
        m.className = 'v20-th-msg ' + cls;
      };
      const focusReportBox = () => {
        const box = $('v20ThReport');
        if (!box || !box.classList.contains('open')) return;
        box.classList.add('v26-flash');
        try { box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
        setTimeout(() => { try { box.classList.remove('v26-flash'); } catch (e) {} }, 1800);
      };
      const showReport = (repObj) => {
        lastReport = repObj;
        const box = $('v20ThReport');
        if (!box) return;
        box.innerHTML = renderReportHtml(repObj);
        box.classList.toggle('open', Boolean(repObj));
        if (repObj) focusReportBox();
      };

      const findById = (id) => allThemes.find((x) => x.id === id);

      if ($('v20ThPdfInsteadBtn')) $('v20ThPdfInsteadBtn').onclick = () => { if (typeof doPrint === 'function') { render(); doPrint(); } };
      if ($('v20ThEditCssBtn')) $('v20ThEditCssBtn').onclick = openLiveCssEditor;
      if ($('v20ThCssGuideModalBtn')) $('v20ThCssGuideModalBtn').onclick = openCssGuideModal;
      if ($('v20ThRefPhotoBtn')) $('v20ThRefPhotoBtn').onclick = () => {
        if (window.__v26RefOverlay && typeof window.__v26RefOverlay.pickFile === 'function') {
          const gal = $('gal');
          if (gal && !gal.hidden) {
            const closeG = gal.querySelector('[data-ovclose]');
            if (closeG) closeG.click(); else gal.hidden = true;
          }
          window.__v26RefOverlay.pickFile();
        }
      };

      const exportSchemaRef = () => {
        const refJson = JSON.stringify(getSchemaReference(), null, 2);
        if (typeof saveOut === 'function') {
          saveOut('theme_schema_v2_reference.json', 'application/json', new Blob([refJson], { type: 'application/json' }));
        }
        showMsg('יוצא קובץ רפרנס סכמה v2 מלא (theme_schema_v2_reference.json) — מתאים למסירה ל-AI או לבניית ערכות.', 'ok');
      };
      if ($('v20ThSchemaRefBtn')) $('v20ThSchemaRefBtn').onclick = exportSchemaRef;
      if ($('v20ThSchemaRefBtn2')) $('v20ThSchemaRefBtn2').onclick = exportSchemaRef;

      // ===== AI Image/PDF-to-Theme & Refinement Handlers =====
      if ($('v20ThImgAiBtn')) $('v20ThImgAiBtn').onclick = () => {
        aiPanelOpen = !aiPanelOpen;
        const box = $('v20ThImgAiBox');
        if (box) box.classList.toggle('open', aiPanelOpen);
      };
      if ($('v20ThAiCloseBtn')) $('v20ThAiCloseBtn').onclick = () => {
        aiPanelOpen = false;
        const box = $('v20ThImgAiBox');
        if (box) box.classList.remove('open');
      };
      if ($('v20ThRefineBtn')) $('v20ThRefineBtn').onclick = () => {
        aiRefineOpen = !aiRefineOpen;
        lastAiApplied = aiRefineOpen;
        const box = $('v20ThRefineBox');
        if (box) box.classList.toggle('open', aiRefineOpen);
        if (aiRefineOpen && $('v20ThRefineNotes')) $('v20ThRefineNotes').focus();
      };
      if ($('v20ThRefineCloseBtn')) $('v20ThRefineCloseBtn').onclick = () => {
        aiRefineOpen = false;
        lastAiApplied = false;
        const box = $('v20ThRefineBox');
        if (box) box.classList.remove('open');
      };

      const aiFileInp = $('v20ThAiFileInp');
      pane.querySelectorAll('[data-ai-add]').forEach((btn) => {
        btn.onclick = () => {
          if (aiSourceFiles.length >= 8) {
            showMsg('הגעתם למקסימום של 8 קבצים. הסירו קובץ אחד כדי להוסיף אחר.', 'warn');
            return;
          }
          aiPendingRole = btn.dataset.aiAdd || 'body';
          if (aiFileInp) {
            aiFileInp.accept = aiPendingRole === 'pdf_book'
              ? 'application/pdf,.pdf'
              : 'image/png,image/jpeg,image/webp,application/pdf';
            aiFileInp.value = '';
            aiFileInp.click();
          }
        };
      });

      const readFileAsBase64 = (file) => new Promise((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => {
          const dataUrl = String(fr.result || '');
          const comma = dataUrl.indexOf(',');
          const b64 = comma >= 0 ? dataUrl.slice(comma + 1) : '';
          resolve({ b64, dataUrl });
        };
        fr.onerror = () => reject(new Error('קריאת הקובץ נכשלה'));
        fr.readAsDataURL(file);
      });

      if (aiFileInp) {
        aiFileInp.onchange = async () => {
          const chosen = [...(aiFileInp.files || [])];
          aiFileInp.value = '';
          if (!chosen.length) return;
          const allowedMimes = new Set(['image/png', 'image/jpeg', 'image/webp', 'application/pdf']);
          let added = 0;
          for (const f of chosen) {
            if (aiSourceFiles.length >= 8) break;
            const mime = f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : (/\.png$/i.test(f.name) ? 'image/png' : (/\.webp$/i.test(f.name) ? 'image/webp' : 'image/jpeg')));
            if (!allowedMimes.has(mime)) {
              showMsg('סוג קובץ לא נתמך: ' + f.name + ' (מותרים PNG, JPEG, WebP, PDF).', 'warn');
              continue;
            }
            if (f.size > 18 * 1024 * 1024) {
              showMsg('הקובץ ' + f.name + ' גדול מדי (מקסימום 18MB לקובץ).', 'err');
              continue;
            }
            try {
              const { b64, dataUrl } = await readFileAsBase64(f);
              const role = mime === 'application/pdf' ? 'pdf_book' : aiPendingRole;
              aiSourceFiles.push({
                name: f.name,
                mimeType: mime,
                role,
                data: b64,
                previewUrl: mime === 'application/pdf' ? '' : dataUrl,
                sizeBytes: f.size
              });
              added++;
            } catch (err) {
              showMsg('שגיאה בקריאת הקובץ ' + f.name, 'err');
            }
          }
          if (added) {
            aiPanelOpen = true;
            renderThemesPane();
          }
        };
      }

      pane.querySelectorAll('[data-ai-del]').forEach((btn) => {
        btn.onclick = () => {
          const idx = +btn.dataset.aiDel;
          if (!Number.isNaN(idx) && idx >= 0 && idx < aiSourceFiles.length) {
            aiSourceFiles.splice(idx, 1);
            renderThemesPane();
          }
        };
      });
      pane.querySelectorAll('[data-ai-role]').forEach((sel) => {
        sel.onchange = () => {
          const idx = +sel.dataset.aiRole;
          if (!Number.isNaN(idx) && aiSourceFiles[idx]) {
            aiSourceFiles[idx].role = sel.value;
          }
        };
      });
      if ($('v20ThAiClearBtn')) $('v20ThAiClearBtn').onclick = () => {
        aiSourceFiles = [];
        renderThemesPane();
      };

      const openExistingKeysModal = () => {
        if (typeof window.openAiKeysModal === 'function') window.openAiKeysModal();
        else if ($('aikeys')) $('aikeys').click();
      };
      if ($('v20ThAiKeysBtn')) $('v20ThAiKeysBtn').onclick = openExistingKeysModal;
      if ($('v20ThRefineKeysBtn')) $('v20ThRefineKeysBtn').onclick = openExistingKeysModal;

      const AI_THEME_ALLOWED_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'application/pdf']);
      const AI_THEME_ALLOWED_ROLES = new Set(['pdf_book', 'cover', 'body', 'credits', 'toc', 'detail']);
      const AI_THEME_ROLE_LABELS_HE = {
        pdf_book: 'קובץ PDF של ספר שלם או מספר עמודים',
        cover: 'עמוד שער הספר',
        body: 'עמוד טקסט פנימי (גוף הספר, כותרות והערות)',
        credits: 'עמוד פרטים / זכויות יוצרים',
        toc: 'עמוד תוכן עניינים',
        detail: 'תקריב טיפוגרפי (כותרת רצה / מילת פתיחה / הערת שוליים / עיטור)'
      };
      const AI_THEME_SYSTEM_INSTRUCTION =
        'אתה מומחה בכיר לעימוד ספרים תורניים וטיפוגרפיה עברית (RTL).\n' +
        'המשימה שלך: לנתח תמונות או קבצי PDF של ספר מודפס ולהפיק קובץ JSON מדויק של ערכת נושא בסכמה v2 עבור עורך הספרים, כך שהתוצאה תהיה דומה ככל האפשר לספר המצולם.\n\n' +
        'כללי חובה:\n' +
        '1. החזר אובייקט JSON תקני בלבד (ללא טקסט מסביב וללא Markdown).\n' +
        '2. השדה "schemaVersion" חייב להיות 2, והשדה "name" חייב להיות שם עברי תיאורי קצר.\n' +
        '3. השתמש בשדות הסכמה המובנים ככל האפשר לפני שימוש ב-customCss:\n' +
        '   - layout: cols (1|2), columnGap (pt), pageSize ("b5"|"a4"|"a5"|"custom"), pageWidth (mm), pageHeight (mm), margins ({top,bottom,left,right} ב-pt), mirrorMargins (bool), innerMargin (pt), outerMargin (pt), headerTop (pt), headerGap (pt), colBalance (bool), fullWidthStyles (["s-title","s-sub"...]).\n' +
        '   - fonts: body, head, header, emphasis, firstWord, footnote, commentary, quote, pageNumber, cover, dedication, credits.\n' +
        '     בחר מהגופנים התורניים והעבריים הזמינים: "Guttman Vilna", "FrankRuehl", "Frank Ruhl Libre", "David Libre", "Noto Serif Hebrew", "Noto Rashi Hebrew", "Cardo", "Suez One", "Bellefair", "Karantina", "Bona Nova", "Bona Nova SC", "Tinos", "Miriam Libre", "Alef", "Assistant", "Heebo", "Rubik", "Secular One", "IBM Plex Sans Hebrew", "Noto Sans Hebrew", "Solitreo", "Hadasim CLM", "Livorno", "Narkisim", "Shofar", "Keter YG".\n' +
        '   - typography: bodySize (pt), lineHeight (pt), bodyWeight ("400"|"700"), align ("justify"|"right"|"center"), lastLineCenter (bool), indent (bool), indentValue (pt), firstWordBold (bool), firstWordWithNumber (bool — true רק אם יש סעיפים ממוספרים כגון "א) והנה" שצריכים הדגשה משותפת), windowSize ("" או "1.15".."1.6"), windowMode ("classic"|"tight"|"drop"|"hang"), paragraphGap (pt), wordSpacing (em), letterSpacing (em), footnoteSize (pt), footnoteLineHeight (pt), commentarySize (pt), commentaryLineHeight (pt).\n' +
        '   - headings: h1, h2, h3 — לכל רמה: style ("bold"|"plain"|"under"|"pill"|"dots"|"box"), preset (""|"flo"|"orn"|"dbox"|"center"|"box"), bold ("b"|"n"), align ("c"|"r"|"l"), spaceBefore (pt), spaceAfter (pt), size (pt), color (hex), newPage (bool — לרוב false אלא אם כל פרק פותח עמוד חדש).\n' +
        '   - ornaments: betweenChapters (bool), pageFrame ("none"|"thin"|"double"|"orn"), pageFrameInset (pt), pageFrameColor (hex), headerStyle ("rh"|"nm"|"no"), runningHeaderStyle ("split"|"daf"|"bc"|"sl"|"bg"|"orn"|""), headerBookSize (pt), headerChapterSize (pt), headerNumSize (pt), headerBar (bool), headerRule ("none"|"thin"|"double"), pageNumbers ("he"|"num"), footnoteRule ("full"|"half"|"orn"|"none"), footnoteCaption (טקסט כותרת קו ההערות אם קיים), footnoteCols ("1"|"2"), footnoteSize (pt), footnoteHang (""|"hang"), footnoteAlign ("right"|"center"|"left").\n' +
        '   - colors: text, pageBg, coverBg, h1, h2, h3, header, rule, quoteBg, quoteBorder, accent.\n' +
        '   - cover: showCover, showCredits, coverStyle, creditsStyle, dedicationStyle, dividerStyle.\n' +
        '   - pageRules: right, left, chapterFirst (למשל {headerDisplay:"hide", pageNumberPos:"bottom-center"}), cover, regular.\n' +
        '4. ב-customCss (רק להשלמות עדינות שאינן מכוסות בסכמה):\n' +
        '   - אסור בתכלית האיסור להשתמש ב-@import, url() חיצוני, expression(), javascript: או תגיות HTML.\n' +
        '   - טרגט רק אלמנטים בתוך .page (.mc, p.s-title, p.s-sub, p.s-body, span.fwd, .rh, .footnotes).';

      const getClientGeminiKeys = () => {
        if (typeof window.gkeys === 'function') {
          const ks = window.gkeys();
          if (ks && ks.length) return ks;
        }
        const out = [];
        ['gk', 'gk2', 'gk3', 'gk4', 'gk5'].forEach((k) => {
          try {
            const v = (localStorage.getItem(k) || '').trim();
            if (v && !out.includes(v)) out.push(v);
          } catch (e) {}
        });
        return out;
      };

      const estimateB64Bytes = (b64) => {
        const clean = String(b64 || '').replace(/\s+/g, '');
        const pad = clean.endsWith('==') ? 2 : (clean.endsWith('=') ? 1 : 0);
        return Math.max(0, Math.floor((clean.length * 3) / 4) - pad);
      };

      const stripDataUrl = (raw) => {
        const trimmed = String(raw || '').trim();
        const m = /^data:([^;,]+);base64,([\s\S]+)$/i.exec(trimmed);
        if (m) return { detectedMime: m[1].toLowerCase().trim(), data: m[2].replace(/\s+/g, '') };
        return { detectedMime: '', data: trimmed.replace(/\s+/g, '') };
      };

      const callAiThemeApi = async (payload, statusEl, runBtn) => {
        const inOz = !!(window.Otzaria && typeof window.Otzaria.call === 'function');
        if (inOz && window.__ozAiBlocked) {
          if (typeof window.showOtzariaBlockPopup === 'function') window.showOtzariaBlockPopup({ mode: 'ai' });
          return;
        }
        const keys = getClientGeminiKeys();
        if (!keys.length) {
          showMsg('להפעלת יצירת או תיקון ערכת נושא מתמונה / PDF יש להזין מפתח Gemini בחלון «מפתחות API» (ניתן בחינם מ-Google AI Studio).', 'warn');
          openExistingKeysModal();
          return;
        }
        if (typeof askGeminiMulti !== 'function') {
          showMsg('מודול Gemini אינו טעון.', 'err');
          return;
        }

        const mode = payload && payload.mode === 'refine' ? 'refine' : 'analyze';
        const rawFiles = Array.isArray(payload && payload.files) ? payload.files : [];
        const notes = typeof (payload && payload.notes) === 'string' ? payload.notes.trim().slice(0, 4000) : '';
        const correction = (typeof (payload && payload.correction) === 'string' && payload.correction.trim())
          ? payload.correction.trim().slice(0, 4000)
          : notes;
        const currentTheme = (payload && payload.currentTheme && typeof payload.currentTheme === 'object' && !Array.isArray(payload.currentTheme))
          ? payload.currentTheme
          : null;

        if (mode === 'analyze' && !rawFiles.length) {
          showMsg('יש להעלות לפחות תמונה אחת או קובץ PDF אחד לניתוח.', 'warn');
          return;
        }
        if (mode === 'refine') {
          if (!currentTheme) { showMsg('חסרה ערכת נושא נוכחית לתיקון.', 'err'); return; }
          if (!correction) { showMsg('יש לכתוב מה לתקן בערכת הנושא.', 'warn'); return; }
        }
        if (rawFiles.length > 8) {
          showMsg('ניתן להעלות עד 8 קבצים בבקשה אחת.', 'err');
          return;
        }

        let totalBytes = 0;
        const inlineParts = [];
        for (let i = 0; i < rawFiles.length; i++) {
          const f = rawFiles[i];
          if (!f || typeof f !== 'object' || typeof f.data !== 'string') {
            showMsg('קובץ מספר ' + (i + 1) + ' אינו תקין.', 'err');
            return;
          }
          const { data: b64, detectedMime } = stripDataUrl(f.data);
          const mime = (typeof f.mimeType === 'string' && f.mimeType.trim().toLowerCase()) || detectedMime || '';
          if (!AI_THEME_ALLOWED_MIMES.has(mime)) {
            showMsg('סוג קובץ לא נתמך (' + (mime || 'לא ידוע') + '). מותר PNG, JPEG, WebP או PDF בלבד.', 'err');
            return;
          }
          if (!b64 || !/^[A-Za-z0-9+/=]+$/.test(b64)) {
            showMsg('קידוד הנתונים של קובץ מספר ' + (i + 1) + ' אינו תקין.', 'err');
            return;
          }
          const approxBytes = estimateB64Bytes(b64);
          if (approxBytes > 18 * 1024 * 1024) {
            showMsg('קובץ מספר ' + (i + 1) + ' חורג מהמגבלה של 18MB.', 'err');
            return;
          }
          totalBytes += approxBytes;
          if (totalBytes > 26 * 1024 * 1024) {
            showMsg('הנפח הכולל של הקבצים חורג מ-26MB. נסו להעלות פחות קבצים או תמונות מוקטנות.', 'err');
            return;
          }
          const role = (typeof f.role === 'string' && AI_THEME_ALLOWED_ROLES.has(f.role)) ? f.role : 'body';
          const safeName = typeof f.name === 'string' ? f.name.replace(/[\r\n<>]/g, '').slice(0, 80) : ('קובץ ' + (i + 1));
          inlineParts.push({ text: 'קובץ ' + (i + 1) + ' (' + safeName + ') — תפקיד: ' + (AI_THEME_ROLE_LABELS_HE[role] || role) });
          inlineParts.push({ inlineData: { mimeType: mime, data: b64 } });
        }

        if (mode === 'refine') {
          const slimTheme = JSON.parse(JSON.stringify(currentTheme));
          if (slimTheme.images) delete slimTheme.images;
          if (slimTheme.fontFiles) delete slimTheme.fontFiles;
          inlineParts.push({
            text:
              'להלן ערכת הנושא הנוכחית (JSON סכמה v2):\n' +
              JSON.stringify(slimTheme, null, 2) +
              '\n\nהנחיות התיקון של המשתמש:\n' +
              correction +
              '\n\nהחזר את אובייקט ערכת הנושא המעודכן במלואו (סכמה v2 JSON תקני בלבד) תוך שמירה על שאר השדות התקינים.'
          });
        } else {
          inlineParts.push({
            text:
              'נתח בקפידה את הקבצים המצורפים: גודל עמוד, שוליים, מספר טורים, גופנים, גודל גוף ומרווח שורות, יישור שורה אחרונה, חלון מילת פתיחה (windowSize + windowMode), כותרות 1-3, כותרת רצה (כולל זיהוי אם היא מפוצלת ל-4 אזורים runningHeaderStyle:"split"), הערות שוליים, צבעים ועיטורים.' +
              (notes ? '\n\nהערות נוספות מהמשתמש:\n' + notes : '') +
              '\n\nהחזר אובייקט JSON מלא ותקני בסכמה v2.'
          });
        }

        if (runBtn) runBtn.disabled = true;
        if (statusEl) statusEl.textContent = '⏳ מנתח ישירות מול Gemini ומפיק ערכת נושא... (עשוי לקחת 10–25 שניות)';
        try {
          const res = await askGeminiMulti(keys, AI_THEME_SYSTEM_INSTRUCTION, '', {
            parts: inlineParts,
            timeout: 120000,
            firstMs: 45000,
            log: (m) => { if (statusEl) statusEl.textContent = '⏳ ' + m; }
          });
          const parsedTheme = res && res.o && typeof res.o === 'object' && !Array.isArray(res.o) ? res.o : null;
          if (!parsedTheme) {
            if (statusEl) statusEl.textContent = '';
            showMsg('המודל החזיר תשובה שאינה JSON תקין של ערכת נושא. נסו שוב.', 'err');
            return;
          }
          if (!parsedTheme.name || typeof parsedTheme.name !== 'string') {
            parsedTheme.name = (mode === 'refine' && currentTheme && typeof currentTheme.name === 'string')
              ? currentTheme.name
              : 'ערכת נושא מצילום ספר (AI)';
          }
          parsedTheme.schemaVersion = 2;

          const v = validateThemeObject(parsedTheme);
          if (!v.ok) {
            if (statusEl) statusEl.textContent = '';
            showMsg('הערכה שהוחזרה מה-AI לא עברה אימות: ' + v.error, 'err');
            showReport({ title: 'דוח אימות ערכת AI', report: v.report });
            return;
          }
          const list = loadUserThemes().filter((x) => x.id !== v.theme.id);
          list.unshift(v.theme);
          saveUserThemes(list);
          const rep = applyThemeObject(v.theme);
          if (res.model) {
            rep.warnings.unshift({ field: 'מודל AI', reason: 'הופק ישירות בדפדפן באמצעות ' + res.model });
          }
          lastAiApplied = true;
          aiRefineOpen = true;
          lastReport = {
            title: (mode === 'refine' ? 'דוח תיקון AI — ' : 'דוח יצירת ערכת AI — ') + v.theme.name,
            report: rep
          };
          renderThemesPane();
          focusReportBox();
          showMsg(
            (mode === 'refine' ? '✓ התיקון הוחל בהצלחה' : '✓ נוצרה והוחלה ערכת הנושא «' + v.theme.name + '»') +
            ' (' + rep.applied.length + ' הגדרות הוחלו' + (res.model ? ', דגם: ' + res.model : '') + '). ניתן להמשיך ולדייק למטה בתיבת התיקון!',
            rep.skipped.length ? 'warn' : 'ok'
          );
          say('ערכת הנושא מה-AI הוחלה על הספר. ניתן לבטל או לדייק.');
        } catch (err) {
          if (statusEl) statusEl.textContent = '';
          if (err && err.ozBlocked) return;
          const errMsg = String(err && err.message || err || '');
          if (inOz && (!window.__ozIsNetBlockErr || window.__ozIsNetBlockErr(err))) {
            window.__ozAiBlocked = true;
            if (typeof window.showOtzariaBlockPopup === 'function') window.showOtzariaBlockPopup({ mode: 'ai', errText: errMsg });
          } else {
            showMsg('שגיאה בניתוח מול Gemini: ' + (errMsg || 'לא ניתן להתחבר'), 'err');
          }
        } finally {
          if (runBtn) runBtn.disabled = false;
        }
      };

      if ($('v20ThAiRunBtn')) $('v20ThAiRunBtn').onclick = async () => {
        if (!aiSourceFiles.length) {
          showMsg('יש להעלות לפחות תמונה אחת או קובץ PDF לפני הניתוח.', 'warn');
          return;
        }
        const notes = ($('v20ThAiNotes') && $('v20ThAiNotes').value || '').trim();
        await callAiThemeApi({
          mode: 'analyze',
          notes,
          files: aiSourceFiles.map((f) => ({ name: f.name, mimeType: f.mimeType, role: f.role, data: f.data }))
        }, $('v20ThAiStatus'), $('v20ThAiRunBtn'));
      };

      if ($('v20ThRefineRunBtn')) $('v20ThRefineRunBtn').onclick = async () => {
        const notes = ($('v20ThRefineNotes') && $('v20ThRefineNotes').value || '').trim();
        if (!notes) {
          showMsg('כתבו בתיבת ההערות מה תרצו לתקן או לשפר בעיצוב הנוכחי.', 'warn');
          if ($('v20ThRefineNotes')) $('v20ThRefineNotes').focus();
          return;
        }
        const includeImgs = Boolean($('v20ThRefineWithImgs') && $('v20ThRefineWithImgs').checked && aiSourceFiles.length);
        const currentTheme = captureCurrentSettingsAsTheme((S.l1 || 'ערכה נוכחית') + ' (מתוקן)', 'ערכה לתיקון', '2.0.1');
        await callAiThemeApi({
          mode: 'refine',
          correction: notes,
          notes,
          currentTheme,
          files: includeImgs ? aiSourceFiles.map((f) => ({ name: f.name, mimeType: f.mimeType, role: f.role, data: f.data })) : []
        }, $('v20ThRefineStatus'), $('v20ThRefineRunBtn'));
      };

      if ($('v20ThExportCssBtn')) $('v20ThExportCssBtn').onclick = () => {
        const txt = S.themeCustomCss || '';
        if (!txt.trim()) { showMsg('אין CSS מותאם בערכה הפעילה.', 'warn'); return; }
        const fn = ((S.activeThemeId || 'theme') + '.css').replace(/[^a-zA-Z0-9\u0590-\u05FF_.-]+/g, '_');
        if (typeof saveOut === 'function') saveOut(fn, 'text/css', new Blob([txt], { type: 'text/css' }));
        showMsg('קובץ ה-CSS יוצא בהצלחה (' + fn + ').', 'ok');
      };
      if ($('v20ThClearCssBtn')) $('v20ThClearCssBtn').onclick = () => {
        S.themeCustomCss = '';
        syncActiveThemeCssRecord('');
        applyThemeCustomCss();
        sched();
        renderThemesPane();
        showMsg('ה-CSS המותאם הוסר לחלוטין מהעמודים.', 'ok');
      };
      const copyAiCss = async () => {
        try {
          await navigator.clipboard.writeText(AI_CSS_GUIDE_TEXT);
          showMsg('מדריך המחלקות והמשתנים ל-AI הועתק ללוח!', 'ok');
        } catch (e) {
          showMsg('לא ניתן להעתיק אוטומטית.', 'err');
        }
      };
      if ($('v20ThCopyAiCss')) $('v20ThCopyAiCss').onclick = copyAiCss;
      if ($('v20ThCopyAiCss2')) $('v20ThCopyAiCss2').onclick = copyAiCss;

      const handleCssImportText = async (cssText, fileName, sizeBytes) => {
        const bytes = typeof sizeBytes === 'number' ? sizeBytes : new Blob([cssText]).size;
        if (bytes > MAX_CSS_BYTES) {
          showMsg('קובץ ה-CSS חורג ממגבלת 20MB (' + (bytes / 1048576).toFixed(1) + ' MB) ונחסם.', 'err');
          return;
        }
        let finalCss = cssText;
        if (S.themeCustomCss && S.themeCustomCss.trim() && typeof uiChoose === 'function') {
          const ch = await uiChoose('לערכה הפעילה כבר יש CSS מותאם. מה לעשות עם הקובץ «' + (fileName || 'custom.css') + '»?', [['להחליף את ה-CSS הקיים', 'replace', 1], ['לצרף בסוף הקיים', 'append', 0]]);
          if (!ch) return;
          if (ch === 'append') finalCss = S.themeCustomCss.trim() + '\n\n/* --- צורף מקובץ ' + (fileName || 'custom.css') + ' --- */\n' + cssText;
        }
        const san = sanitizeThemeCss(finalCss, { scopeToPages: true });
        const rep = { applied: [], warnings: [], skipped: [] };
        if (bytes > WARN_CSS_BYTES) {
          rep.warnings.push({ field: 'גודל קובץ CSS', reason: 'קובץ גדול (' + (bytes / 1048576).toFixed(2) + ' MB — מעל 2MB).' });
        }
        san.blocked.forEach((b) => rep.skipped.push({ field: 'customCss', reason: b }));
        rep.applied.push({ field: 'customCss', detail: 'קובץ «' + (fileName || 'custom.css') + '» הוחל (' + san.css.length + ' תווים אחרי סינון)' });
        S.themeCustomCss = finalCss;
        syncActiveThemeCssRecord(finalCss);
        applyThemeCustomCss();
        sched();
        lastReport = { title: 'דוח ייבוא CSS — ' + (fileName || 'custom.css'), report: rep };
        renderThemesPane();
        focusReportBox();
        showMsg(
          'קובץ ה-CSS הוחל על הערכה הפעילה' + (san.blocked.length ? ' (נחסמו ' + san.blocked.length + ' שורות לא מורשות — ראו דוח למטה)' : ' בהצלחה!'),
          san.blocked.length || bytes > WARN_CSS_BYTES ? 'warn' : 'ok'
        );
      };

      const cssBtn = $('v20ThImportCssBtn');
      const cssInp = $('v20ThCssFile');
      if (cssBtn && cssInp) {
        cssBtn.onclick = async () => {
          if (typeof OZ !== 'undefined' && OZ && typeof pickIn === 'function') {
            try {
              const r = await pickIn(['css'], true);
              if (r && r.text) await handleCssImportText(r.text, r.name || 'theme.css');
              return;
            } catch (e) {}
          }
          cssInp.value = '';
          cssInp.click();
        };
        cssInp.onchange = async () => {
          const f = cssInp.files && cssInp.files[0];
          cssInp.value = '';
          if (!f) return;
          try {
            const txt = await f.text();
            await handleCssImportText(txt, f.name, f.size);
          } catch (e) {
            showMsg('לא ניתן לקרוא את קובץ ה-CSS.', 'err');
          }
        };
      }

      pane.querySelectorAll('[data-th-apply]').forEach((b) => {
        b.onclick = () => {
          const t = findById(b.dataset.thApply);
          if (!t) return;
          const rep = applyThemeObject(t);
          renderThemesPane();
          focusReportBox();
          const hasIssues = rep.skipped.length > 0 || rep.warnings.length > 0;
          showMsg(
            'ערכת הנושא «' + t.name + '» הוחלה (' + rep.applied.length + ' הגדרות הוחלו' + (hasIssues ? ', ' + (rep.skipped.length + rep.warnings.length) + ' הערות/פריטים שלא הוחלו — ראו דוח למטה' : '') + ').',
            hasIssues ? 'warn' : 'ok'
          );
          say('הוחלה ערכת הנושא «' + t.name + '». אפשר לבטל.');
        };
      });

      pane.querySelectorAll('[data-th-export]').forEach((b) => {
        b.onclick = () => {
          const t = findById(b.dataset.thExport);
          if (!t) return;
          exportThemeJson(t);
          showMsg('ערכת הנושא «' + t.name + '» יוצאה כקובץ JSON (כולל תמונות, גופנים ו-CSS אם יש).', 'ok');
        };
      });

      pane.querySelectorAll('[data-th-del]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.thDel;
          const wasActive = S.activeThemeId === id;
          const next = loadUserThemes().filter((x) => x.id !== id);
          try { ThemeAssetDB.del(id); } catch (e) {}
          const sv = saveUserThemes(next);
          if (wasActive) {
            S.activeThemeId = '';
            S.themeCustomCss = '';
            applyThemeCustomCss();
          }
          sched();
          renderThemesPane();
          showMsg(sv.lsOk ? 'ערכת הנושא נמחקה' + (wasActive ? ' וה-CSS שלה הוסר.' : '.') : sv.error, sv.lsOk ? 'ok' : 'warn');
        };
      });

      const undoBtn = $('v20ThUndoBtn');
      if (undoBtn) undoBtn.onclick = () => {
        if (!lastThemeSnap) return;
        try {
          const sn = JSON.parse(lastThemeSnap);
          lastThemeSnap = null;
          Object.keys(S).forEach((k) => { if (!(k in sn)) delete S[k]; });
          adopt(sn);
          applyV9();
          setUI();
          if (typeof window.buildFonts === 'function') window.buildFonts();
          applyLook();
          applyThemeExtraCss();
          syncThemeCustomStyles();
          applyHd();
          render();
          sched();
          commit();
          lastReport = null;
          renderThemesPane();
          showMsg('בוטלה החלת ערכת הנושא האחרונה ושוחזרו כל ההגדרות, התמונות, הגופנים וה-CSS הקודמים.', 'ok');
          say('בוטלה ערכת הנושא האחרונה.');
        } catch (err) {
          showMsg('לא ניתן לשחזר את המצב הקודם.', 'err');
        }
      };

      const saveToggle = $('v20ThSaveToggle');
      const saveBox = $('v20ThSaveBox');
      if (saveToggle && saveBox) saveToggle.onclick = () => {
        saveBox.classList.toggle('open');
        if (saveBox.classList.contains('open')) {
          const estEl = $('v20ThEstSize');
          if (estEl) {
            try {
              const previewTh = captureCurrentSettingsAsTheme('preview', '', '2.0.0');
              const bytes = estimateThemeBytes(previewTh);
              const hasHeavy = Boolean((previewTh.images && Object.keys(previewTh.images).length) || (previewTh.fontFiles && previewTh.fontFiles.length));
              estEl.textContent = '📦 גודל משוער של הערכה: ' + formatBytesHe(bytes) + (hasHeavy ? ' (נכסים כבדים יישמרו אוטומטית ב-IndexedDB)' : '');
            } catch (e) { estEl.textContent = ''; }
          }
          if ($('v20ThName')) $('v20ThName').focus();
        }
      };
      if ($('v20ThSaveCancel') && saveBox) $('v20ThSaveCancel').onclick = () => { saveBox.classList.remove('open'); };

      if ($('v20ThSaveDo')) $('v20ThSaveDo').onclick = () => {
        const nm = ($('v20ThName') && $('v20ThName').value || '').trim();
        if (!nm) { showMsg('יש להזין שם לערכת הנושא לפני השמירה.', 'err'); return; }
        const desc = ($('v20ThDesc') && $('v20ThDesc').value || '').trim();
        const ver = ($('v20ThVer') && $('v20ThVer').value || '2.0.0').trim();
        const theme = captureCurrentSettingsAsTheme(nm, desc, ver);
        const list = loadUserThemes();
        list.unshift(theme);
        const sv = saveUserThemes(list);
        sched();
        if ($('v20ThSaveDl') && $('v20ThSaveDl').checked) exportThemeJson(theme);
        renderThemesPane();
        showMsg(
          sv.lsOk
            ? 'ההגדרות הנוכחיות נשמרו כערכת נושא v2 «' + theme.name + '» (' + formatBytesHe(estimateThemeBytes(theme)) + ', כולל תמונות, גופנים, CSS ומצב עורך)!'
            : 'הערכה «' + theme.name + '» נשמרה בפרויקט. ' + sv.error,
          sv.lsOk ? 'ok' : 'warn'
        );
      };

      if ($('v20ThSampleBtn')) $('v20ThSampleBtn').onclick = () => {
        if (typeof saveOut === 'function') {
          saveOut('sample_torah_theme_v2.json', 'application/json', new Blob([SAMPLE_THEME_JSON], { type: 'application/json' }));
        }
        showMsg('הורדה ערכת נושא לדוגמה בסכמה v2 (sample_torah_theme_v2.json).', 'ok');
      };

      if ($('v20ThCopySchema')) $('v20ThCopySchema').onclick = async () => {
        try {
          await navigator.clipboard.writeText(SAMPLE_THEME_JSON);
          showMsg('תבנית ה-JSON (סכמה v2) הועתקה ללוח!', 'ok');
        } catch (e) {
          showMsg('לא ניתן להעתיק אוטומטית — סמנו את הטקסט שמתחת והעתיקו ב-Ctrl+C.', 'err');
        }
      };

      const importBtn = $('v20ThImportBtn');
      const fileInp = $('v20ThFile');
      const handleThemeText = (text, sizeBytes, attachedCss, attachedCssBytes) => {
        const bytes = typeof sizeBytes === 'number' ? sizeBytes : new Blob([text]).size;
        if (bytes > MAX_THEME_BYTES) {
          showMsg('קובץ ערכת הנושא חורג ממגבלת 50MB (' + (bytes / 1048576).toFixed(1) + ' MB).', 'err');
          return;
        }
        if (attachedCss && attachedCssBytes > MAX_CSS_BYTES) {
          showMsg('קובץ ה-CSS שצורף חורג ממגבלת 20MB ונחסם.', 'err');
          return;
        }
        let parsed;
        try {
          parsed = JSON.parse(text);
        } catch (e) {
          showMsg('שגיאה בקריאת הקובץ: ה-JSON אינו תקין (' + (e && e.message ? e.message : 'תחביר שגוי') + ').', 'err');
          return;
        }
        if (attachedCss && typeof attachedCss === 'string' && attachedCss.trim()) {
          parsed.customCss = parsed.customCss ? (String(parsed.customCss) + '\n\n' + attachedCss) : attachedCss;
        }
        const v = validateThemeObject(parsed);
        if (!v.ok) {
          showMsg('ייבוא נכשל: ' + v.error, 'err');
          showReport({ title: 'דוח ייבוא שנכשל', report: v.report });
          return;
        }
        if (bytes > WARN_THEME_BYTES) {
          v.report.warnings.unshift({
            field: 'גודל קובץ',
            reason: 'קובץ הערכה גדול (' + (bytes / 1048576).toFixed(1) + ' MB — מעל 10MB). מומלץ לשמור את הפרויקט כקובץ כדי להבטיח שמירה מלאה.'
          });
        }
        if (attachedCss && attachedCssBytes > WARN_CSS_BYTES) {
          v.report.warnings.unshift({
            field: 'גודל קובץ CSS',
            reason: 'קובץ ה-CSS המצורף גדול (' + (attachedCssBytes / 1048576).toFixed(2) + ' MB — מעל 2MB).'
          });
        }
        const list = loadUserThemes().filter((x) => x.id !== v.theme.id);
        list.unshift(v.theme);
        const sv = saveUserThemes(list);
        if (!sv.lsOk) {
          v.report.warnings.push({ field: 'localStorage', reason: sv.error });
        }
        if (attachedCss) {
          applyThemeObject(v.theme);
        }
        sched();
        lastReport = { title: 'דוח ייבוא ערכת הנושא «' + v.theme.name + '» (סכמה v' + v.theme.schemaVersion + ')', report: v.report };
        renderThemesPane();
        focusReportBox();
        const hasWarn = v.report.skipped.length > 0 || v.report.warnings.length > 0;
        showMsg(
          (attachedCss ? 'יובאו והוחלו ערכת הנושא «' + v.theme.name + '» + קובץ ה-CSS יחד!' : 'יובאה ערכת הנושא «' + v.theme.name + '» (v' + v.theme.version + ')! לחצו על «החל ערכה» להפעלתה.') + (hasWarn ? ' ראו דוח ייבוא מפורט למטה.' : ''),
          hasWarn ? 'warn' : 'ok'
        );
      };

      if (importBtn && fileInp) {
        importBtn.onclick = async () => {
          if (typeof OZ !== 'undefined' && OZ && typeof pickIn === 'function') {
            try {
              const r = await pickIn(['json', 'css'], true);
              if (r && r.text) {
                if (/\.css$/i.test(r.name || '')) await handleCssImportText(r.text, r.name);
                else handleThemeText(r.text);
              }
              return;
            } catch (e) {}
          }
          fileInp.value = '';
          fileInp.click();
        };
        fileInp.onchange = async () => {
          const files = [...(fileInp.files || [])];
          fileInp.value = '';
          if (!files.length) return;
          const jsonFile = files.find((f) => /\.json$/i.test(f.name) || f.type === 'application/json');
          const cssFile = files.find((f) => /\.css$/i.test(f.name) || f.type === 'text/css');
          if (!jsonFile && cssFile) {
            try {
              const txt = await cssFile.text();
              await handleCssImportText(txt, cssFile.name, cssFile.size);
            } catch (e) { showMsg('לא ניתן לקרוא את קובץ ה-CSS.', 'err'); }
            return;
          }
          if (!jsonFile) { showMsg('יש לבחור קובץ .json או .css.', 'err'); return; }
          if (jsonFile.size > MAX_THEME_BYTES) {
            showMsg('קובץ ערכת הנושא גדול מדי — המגבלה היא עד 50MB (' + (jsonFile.size / 1048576).toFixed(1) + ' MB).', 'err');
            return;
          }
          try {
            const text = await jsonFile.text();
            const cssText = cssFile ? await cssFile.text() : '';
            handleThemeText(text, jsonFile.size, cssText, cssFile ? cssFile.size : 0);
          } catch (e) {
            showMsg('לא ניתן לקרוא את הקובץ.', 'err');
          }
        };
      }
    }

    // עדכון לשונית ערכות נושא וכרטיסי סגנונות מותאמים בפתיחת הגלריה
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#galbtn, #galtabs .gtab')) {
        setTimeout(() => {
          try {
            syncThemeCustomStyles();
            if (e.target.closest('#galbtn, #galtabs .gtab[data-id="themes"]')) renderThemesPane();
          } catch (err) {}
        }, 30);
      }
    });
    setTimeout(() => {
      try {
        applyThemeExtraCss();
        syncThemeCustomStyles();
        renderThemesPane();
      } catch (e) {}
    }, 150);
  })();

}
