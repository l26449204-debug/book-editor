if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 17. TALMUDIC CITATIONS UNIFORMIZER (אחידות מראי מקומות — דפים וע״א/ע״ב)
  // ========================================================================
  (function initCitationsUniformizerV25() {
    if (window.__v25CitInit) return;
    window.__v25CitInit = true;

    const DEFAULT_CFG = {
      amudForm: 'amud',     // 'amud' (ב ע״א) | 'dots' (ב. / ב:) | 'comma' (ב, א)
      dafNum: 'he',         // 'he' | 'ar'
      withDafWord: false,   // false | true (דף ב)
      amudQuotes: true,     // true (ע״א) | false (עא)
      wrap: 'none',         // 'none' | 'paren' | 'bracket'
      tractateStyle: 'keep',// 'keep' | 'full' | 'short'
      includeFn: true,
      selOnly: false,
      onlyDiff: false
    };

    function getCitCfg() {
      if (!S.citCfg || typeof S.citCfg !== 'object') S.citCfg = Object.assign({}, DEFAULT_CFG);
      return Object.assign({}, DEFAULT_CFG, S.citCfg);
    }

    function getTractates() {
      if (!Array.isArray(S.citTractates) || !S.citTractates.length) {
        S.citTractates = window.V25_DEFAULT_TRACTATES.map((t) => ({
          full: t.full,
          short: t.short,
          aliases: Array.isArray(t.aliases) ? t.aliases.slice() : []
        }));
      }
      return S.citTractates;
    }

    function escapeRe(s) {
      return String(s || '').replace(/[.*+?^{}$()|[\]\\]/g, '\\$&');
    }

    function normQuotes(s) {
      return String(s || '').replace(/["״”“]/g, '״').replace(/['׳’‘]/g, '׳');
    }

    function buildTractateLookup(tractates) {
      const map = new Map();
      const tokens = [];
      const addTok = (tok, entry) => {
        const clean = String(tok || '').trim();
        if (!clean) return;
        const variants = new Set([
          clean,
          clean.replace(/״/g, '"').replace(/׳/g, "'"),
          clean.replace(/"/g, '״').replace(/'/g, '׳')
        ]);
        variants.forEach((v) => {
          if (!v || map.has(v)) return;
          map.set(v, entry);
          tokens.push(v);
        });
      };
      tractates.forEach((entry, orderIdx) => {
        const enriched = Object.assign({ orderIdx }, entry);
        addTok(entry.full, enriched);
        addTok(entry.short, enriched);
        (entry.aliases || []).forEach((a) => addTok(a, enriched));
      });
      // Longest first so multi-word names like "ראש השנה" / "בבא קמא" match before shorter substrings
      tokens.sort((a, b) => b.length - a.length);
      return { map, tokens };
    }

    function formatCitation(parsed, cfg) {
      const c = Object.assign({}, DEFAULT_CFG, cfg || {});
      let trName = parsed.rawTractate;
      if (c.tractateStyle === 'full' && parsed.entry && parsed.entry.full) trName = parsed.entry.full;
      else if (c.tractateStyle === 'short' && parsed.entry && parsed.entry.short) trName = parsed.entry.short;

      const dafStr = c.dafNum === 'ar'
        ? String(parsed.daf)
        : window.toHebrewGematria(parsed.daf, false);

      const dafPrefix = c.withDafWord ? 'דף ' : '';
      let body = trName + ' ' + dafPrefix + dafStr;

      if (parsed.amud === 'a' || parsed.amud === 'b') {
        if (c.amudForm === 'dots') {
          // Append RLM (U+200F) so . or : never detaches or flips next to digits/Latin/parens
          body += (parsed.amud === 'a' ? '.' : ':') + '\u200F';
        } else if (c.amudForm === 'comma') {
          body += ', ' + (parsed.amud === 'a' ? 'א' : 'ב');
        } else {
          const am = c.amudQuotes
            ? (parsed.amud === 'a' ? 'ע״א' : 'ע״ב')
            : (parsed.amud === 'a' ? 'עא' : 'עב');
          body += ' ' + am;
        }
      }

      if (c.wrap === 'paren') return '(' + body + ')';
      if (c.wrap === 'bracket') return '[' + body + ']';
      return body;
    }

    function scanTextForCitations(rawText, tractates) {
      const s = String(rawText || '');
      if (!s) return [];
      const { map, tokens } = buildTractateLookup(tractates || getTractates());
      if (!tokens.length) return [];

      // Hebrew letters regex for daf (1..6 chars with optional quotes/geresh) or digits 1..3
      const trAlt = tokens.map(escapeRe).join('|');
      // Capture optional wrapping ( or [, tractate, optional דף, daf number, optional amud, optional matching ) or ]
      const re = new RegExp(
        '([(\\[])?' +
        '(?:' + '(' + trAlt + ')' + ')' +
        '(?:[\\s\\u00A0]+(?:דף|ד[׳\'])[\\s\\u00A0]+|[\\s\\u00A0]+)' +
        '(\\d{1,3}|[א-ת][א-ת"\'״׳]{0,5})' +
        '(?:' +
          '[\\s\\u00A0]*(?:ע["״\'׳]?\\s*([אב])|ע([אב]))[׳\']?' +
          '|([.:])\\u200F?' +
          '|[\\s\\u00A0]*,[\\s\\u00A0]*([אב])[׳\']?' +
        ')?' +
        '([)\\]])?',
        'g'
      );

      const HEB_CHAR = /[\u0590-\u05FF]/;
      const results = [];
      let m;
      let guard = 0;
      while ((m = re.exec(s)) !== null && guard++ < 4000) {
        let openBr = m[1] || '';
        const rawTr = m[2];
        const rawDaf = m[3];
        const am1 = m[4] || m[5] || '';
        const amDot = m[6] || '';
        const amCom = m[7] || '';
        let closeBr = m[8] || '';

        const trStart = m.index + openBr.length;
        // Word boundary BEFORE tractate: must NOT be preceded by a Hebrew letter!
        if (trStart > 0 && HEB_CHAR.test(s[trStart - 1])) continue;

        // Validate balanced wrapper; if not matching pair, exclude brackets from match span
        let startIdx = m.index;
        let endIdx = m.index + m[0].length;
        const balanced = (openBr === '(' && closeBr === ')') || (openBr === '[' && closeBr === ']');
        if (!balanced) {
          startIdx += openBr.length;
          endIdx -= closeBr.length;
          openBr = '';
          closeBr = '';
        }

        // Word boundary AFTER match: if last char of core match is Hebrew letter (no dot/colon/bracket), next char must not be Hebrew letter
        const lastMatchChar = s[endIdx - 1] || '';
        if (!closeBr && HEB_CHAR.test(lastMatchChar) && endIdx < s.length && HEB_CHAR.test(s[endIdx])) {
          continue;
        }
        // If dot/colon was matched, ensure it isn't actually a decimal like "2.5"
        if (amDot === '.' && endIdx < s.length && /\d/.test(s[endIdx])) continue;

        // Parse daf number cleanly (must be valid gematria 1..999 or digits 1..999)
        const dafNum = /^\d+$/.test(rawDaf)
          ? parseInt(rawDaf, 10)
          : window.fromHebrewGematria(rawDaf);
        if (!Number.isFinite(dafNum) || dafNum < 1 || dafNum > 999) continue;

        // Reject common Hebrew words that happen to be valid gematria when no amud AND daf looks like a non-daf word
        // (Actually: if no amud at all, mark ambiguous so we NEVER change it automatically!)
        let amud = null;
        if (am1 === 'א' || amCom === 'א' || amDot === '.') amud = 'a';
        else if (am1 === 'ב' || amCom === 'ב' || amDot === ':') amud = 'b';

        const entry = map.get(rawTr) || map.get(normQuotes(rawTr));
        if (!entry) continue;

        results.push({
          start: startIdx,
          end: endIdx,
          raw: s.slice(startIdx, endIdx),
          rawTractate: rawTr,
          entry,
          daf: dafNum,
          amud, // 'a' | 'b' | null (ambiguous!)
          ambiguous: amud === null,
          hadWrap: openBr === '(' ? 'paren' : openBr === '[' ? 'bracket' : 'none'
        });
      }
      return results;
    }

    // Build character map for a paragraph preserving inline formatting (<b>, <i>, <u>) and skipping <a>, <sup>, <img>
    function buildParagraphCharMap(pEl, selRange) {
      const chars = [];
      const tw = document.createTreeWalker(pEl, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          if (!n.nodeValue) return NodeFilter.FILTER_REJECT;
          let p = n.parentElement;
          while (p && p !== pEl) {
            const tag = p.tagName;
            if (tag === 'A' || tag === 'SUP' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'IMG' || p.classList.contains('fnref')) {
              return NodeFilter.FILTER_REJECT;
            }
            p = p.parentElement;
          }
          if (selRange) {
            try { if (!selRange.intersectsNode(n)) return NodeFilter.FILTER_REJECT; } catch (_) {}
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      let cur;
      let text = '';
      while ((cur = tw.nextNode())) {
        const v = cur.nodeValue || '';
        for (let i = 0; i < v.length; i++) {
          chars.push({ node: cur, offset: i });
        }
        text += v;
      }
      return { text, chars };
    }

    // Replace a span [start, end) across one or more text nodes inside a paragraph while preserving inline tags (e.g. <b> inside citation)!
    function replaceAcrossCharMap(chars, start, end, replacement) {
      if (start < 0 || end <= start || end > chars.length) return false;
      // Group contiguous segments belonging to the same text node
      const segs = [];
      for (let i = start; i < end; i++) {
        const c = chars[i];
        const prev = segs[segs.length - 1];
        if (prev && prev.node === c.node && prev.end === c.offset) {
          prev.end = c.offset + 1;
        } else {
          segs.push({ node: c.node, start: c.offset, end: c.offset + 1 });
        }
      }
      if (!segs.length) return false;

      if (segs.length === 1) {
        const seg = segs[0];
        const v = seg.node.nodeValue || '';
        seg.node.nodeValue = v.slice(0, seg.start) + replacement + v.slice(seg.end);
        return true;
      }

      // Multi-node span (e.g., <b>ברכות</b> ב ע״א or ברכות <b>ב ע״א</b>):
      // Split replacement proportionally by word/prefix boundaries across the original segments so bold stays on the exact part!
      const totalOrigLen = segs.reduce((acc, sg) => acc + (sg.end - sg.start), 0);
      let rem = replacement;
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        const v = seg.node.nodeValue || '';
        let piece = '';
        if (i === segs.length - 1) {
          piece = rem;
        } else {
          const origLen = seg.end - seg.start;
          const origSub = v.slice(seg.start, seg.end);
          // If original segment ended at a space or word boundary, try to split replacement at the nearest space!
          const targetCut = Math.max(0, Math.min(rem.length, Math.round(rem.length * (origLen / Math.max(1, totalOrigLen)))));
          let cut = targetCut;
          if (!/\s$/.test(origSub)) {
            const spAfter = rem.indexOf(' ', Math.max(0, targetCut - 2));
            const spBefore = rem.lastIndexOf(' ', Math.min(rem.length, targetCut + 2));
            if (spAfter >= 0 && Math.abs(spAfter - targetCut) <= 4) cut = spAfter;
            else if (spBefore > 0 && Math.abs(spBefore - targetCut) <= 4) cut = spBefore;
          } else {
            const spNear = rem.indexOf(' ', Math.max(0, targetCut - 3));
            if (spNear >= 0) cut = spNear + 1;
          }
          piece = rem.slice(0, cut);
          rem = rem.slice(cut);
        }
        seg.node.nodeValue = v.slice(0, seg.start) + piece + v.slice(seg.end);
      }
      return true;
    }

    window.__v25CitationsEngine = {
      getCitCfg,
      getTractates,
      scanTextForCitations,
      formatCitation,
      replaceAcrossCharMap,
      buildParagraphCharMap
    };

    // UI Modal for Citations Uniformizer
    const dlg = document.createElement('div');
    dlg.id = 'v25CitDlg';
    dlg.hidden = true;
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-label', 'אחידות מראי מקומות (דפים וע״א/ע״ב)');
    dlg.innerHTML =
      '<div class="v25-modal-card">' +
        '<div class="v25-modal-hd"><span>📜 אחידות מראי מקומות (דפים וע״א/ע״ב)</span><div style="display:flex;gap:6px"><button type="button" class="btn" id="v25CitTabList">רשימת התאמות</button><button type="button" class="btn" id="v25CitTabTbl">טבלת מסכתות</button><button type="button" class="btn" id="v25CitClose">✕</button></div></div>' +
        '<div class="v25-modal-bd">' +
          '<div class="v25-box">' +
            '<h4>הגדרות פורמט אחיד (נשמר בפרויקט)</h4>' +
            '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:.82rem">' +
              '<label class="f">צורת העמוד<select id="v25CitAmud"><option value="amud">ע״א / ע״ב (ב ע״א)</option><option value="dots">נקודה / נקודתיים (ב. / ב:)</option><option value="comma">פסיק ואות (ב, א)</option></select></label>' +
              '<label class="f">מספר הדף<select id="v25CitDaf"><option value="he">אותיות עבריות (ב, קיד, טו)</option><option value="ar">ספרות (2, 114, 15)</option></select></label>' +
              '<label class="f">מילת "דף"<select id="v25CitDafW"><option value="0">בלי דף (ברכות ב ע״א)</option><option value="1">עם דף (ברכות דף ב ע״א)</option></select></label>' +
              '<label class="f">גרשיים בע״א/ע״ב<select id="v25CitAmQ"><option value="1">עם גרשיים (ע״א / ע״ב)</option><option value="0">בלי גרשיים (עא / עב)</option></select></label>' +
              '<label class="f">עטיפה<select id="v25CitWrap"><option value="none">בלי עטיפה</option><option value="paren">בסוגריים עגולים ( )</option><option value="bracket">בסוגריים מרובעים [ ]</option></select></label>' +
              '<label class="f">שמות מסכתות<select id="v25CitTrSty"><option value="keep">השאר כמו שכתוב</option><option value="full">כתוב בשם מלא (בבא קמא)</option><option value="short">קצר (ב״ק)</option></select></label>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;font-size:.82rem;align-items:center">' +
              '<label class="chk"><input type="checkbox" id="v25CitIncFn" checked> כלול הערות שוליים</label>' +
              '<label class="chk"><input type="checkbox" id="v25CitSelOnly"> בטקסט המסומן בלבד</label>' +
              '<label class="chk"><input type="checkbox" id="v25CitOnlyDiff"> הצג רק הפניות שלא תואמות לפורמט</label>' +
              '<span id="v25CitPreviewEx" style="margin-inline-start:auto;background:#e0f2fe;color:#075985;padding:2px 8px;border-radius:5px;font-weight:700"></span>' +
            '</div>' +
          '</div>' +
          '<div id="v25CitListPane">' +
            '<div id="v25CitStat" style="font-size:.82rem;color:#475569;margin-bottom:6px"></div>' +
            '<div id="v25CitList" style="max-height:330px;overflow-y:auto"></div>' +
          '</div>' +
          '<div id="v25CitTblPane" hidden>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
              '<span style="font-size:.82rem;color:#475569">רשימת המסכתות והקיצורים (נשמרת בפרויקט; ניתן להוסיף, לערוך ולמחוק):</span>' +
              '<div style="display:flex;gap:5px"><button type="button" class="btn" id="v25CitAddTr">+ הוסף מסכת</button><button type="button" class="btn" id="v25CitResetTr">אפס לברירת מחדל</button></div>' +
            '</div>' +
            '<div style="max-height:320px;overflow-y:auto"><table class="v25-cit-tbl"><thead><tr><th>שם מלא</th><th>קיצור</th><th>כינויים נוספים (מופרדים בפסיק)</th><th></th></tr></thead><tbody id="v25CitTblBody"></tbody></table></div>' +
          '</div>' +
        '</div>' +
        '<div class="v25-modal-ft">' +
          '<div style="display:flex;gap:6px"><button type="button" class="btn" id="v25CitScanBtn">🔄 סרוק מחדש</button><button type="button" class="btn" id="v25CitUndoBtn">↶ בטל (Undo)</button></div>' +
          '<div style="display:flex;gap:6px"><button type="button" class="btn" id="v25CitCancel">סגור</button><button type="button" class="btn" id="v25CitApplySel">החל על המסומנים</button><button type="button" class="btn pri" id="v25CitApplyAll">החל על הכול</button></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dlg);

    let foundItems = [];

    function syncCfgFromUI() {
      S.citCfg = {
        amudForm: $('v25CitAmud').value,
        dafNum: $('v25CitDaf').value,
        withDafWord: $('v25CitDafW').value === '1',
        amudQuotes: $('v25CitAmQ').value === '1',
        wrap: $('v25CitWrap').value,
        tractateStyle: $('v25CitTrSty').value,
        includeFn: $('v25CitIncFn').checked,
        selOnly: $('v25CitSelOnly').checked,
        onlyDiff: $('v25CitOnlyDiff').checked
      };
      const ex = formatCitation({ rawTractate: 'ברכות', entry: { full: 'ברכות', short: 'ברכ׳' }, daf: 2, amud: 'a' }, S.citCfg);
      const ex2 = formatCitation({ rawTractate: 'שבת', entry: { full: 'שבת', short: 'שבת' }, daf: 114, amud: 'b' }, S.citCfg);
      $('v25CitPreviewEx').textContent = 'דוגמה: ' + ex + '  |  ' + ex2;
    }

    function loadCfgToUI() {
      const c = getCitCfg();
      $('v25CitAmud').value = c.amudForm;
      $('v25CitDaf').value = c.dafNum;
      $('v25CitDafW').value = c.withDafWord ? '1' : '0';
      $('v25CitAmQ').value = c.amudQuotes ? '1' : '0';
      $('v25CitWrap').value = c.wrap;
      $('v25CitTrSty').value = c.tractateStyle;
      $('v25CitIncFn').checked = !!c.includeFn;
      $('v25CitSelOnly').checked = !!c.selOnly;
      $('v25CitOnlyDiff').checked = !!c.onlyDiff;
      syncCfgFromUI();
    }

    function runCitationScan() {
      if (window._flushLiveEdit) window._flushLiveEdit();
      syncCfgFromUI();
      const cfg = getCitCfg();
      const tractates = getTractates();
      foundItems = [];

      let selRange = null;
      if (cfg.selOnly) {
        try {
          const sel = window.getSelection();
          if (sel && sel.rangeCount && !sel.isCollapsed && ed.contains(sel.getRangeAt(0).commonAncestorContainer)) {
            selRange = sel.getRangeAt(0);
          }
        } catch (_) {}
      }

      // 1. Scan body paragraphs
      const ps = [...ed.children];
      ps.forEach((p, pIdx) => {
        if (p.tagName !== 'P') return;
        const cm = buildParagraphCharMap(p, selRange);
        if (!cm.text.trim()) return;
        const hits = scanTextForCitations(cm.text, tractates);
        hits.forEach((h) => {
          const after = h.ambiguous ? h.raw : formatCitation(h, cfg);
          const same = !h.ambiguous && after.replace(/\u200F/g, '') === h.raw.replace(/\u200F/g, '') && after === h.raw;
          foundItems.push({
            id: 'p_' + pIdx + '_' + h.start,
            source: 'body',
            paraEl: p,
            paraIdx: pIdx,
            start: h.start,
            end: h.end,
            raw: h.raw,
            after,
            ambiguous: h.ambiguous,
            same,
            checked: !h.ambiguous && !same,
            skipped: false,
            parsed: h
          });
        });
      });

      // 2. Scan footnotes (System A & B) if checked and not selection-only
      if (cfg.includeFn && !cfg.selOnly) {
        const scanFnDict = (dict, sysLabel, sysKey) => {
          if (!dict) return;
          Object.keys(dict).forEach((k) => {
            const rawVal = String(dict[k] || '');
            const decVal = typeof window._unescapeFnHtmlTags === 'function' ? window._unescapeFnHtmlTags(rawVal) : rawVal;
            const tp = document.createElement('template');
            tp.innerHTML = decVal;
            const cm = buildParagraphCharMap(tp.content, null);
            const hits = scanTextForCitations(cm.text, tractates);
            hits.forEach((h) => {
              const after = h.ambiguous ? h.raw : formatCitation(h, cfg);
              const same = !h.ambiguous && after === h.raw;
              foundItems.push({
                id: sysKey + '_' + k + '_' + h.start,
                source: sysKey,
                fnKey: k,
                fnLabel: sysLabel + ' ' + k,
                start: h.start,
                end: h.end,
                raw: h.raw,
                after,
                ambiguous: h.ambiguous,
                same,
                checked: !h.ambiguous && !same,
                skipped: false,
                parsed: h
              });
            });
          });
        };
        scanFnDict(S.fns, 'הערה', 'fnA');
        scanFnDict(S.fnb || S.fnsB, 'הערה ב׳', 'fnB');
      }

      renderCitationList();
    }

    function renderCitationList() {
      const cfg = getCitCfg();
      const visible = foundItems.filter((it) => !cfg.onlyDiff || (!it.same && !it.skipped));
      const ambigCnt = foundItems.filter((it) => it.ambiguous).length;
      const diffCnt = foundItems.filter((it) => !it.ambiguous && !it.same && !it.skipped).length;
      $('v25CitStat').textContent =
        'נמצאו ' + foundItems.length + ' הפניות (' + diffCnt + ' לתיקון, ' + ambigCnt + ' לא חד-משמעיות). מוצגות: ' + visible.length;

      const list = $('v25CitList');
      if (!visible.length) {
        list.innerHTML = '<div style="padding:18px;text-align:center;color:#64748b">לא נמצאו הפניות להצגה לפי הסינון הנוכחי.</div>';
        return;
      }
      list.innerHTML = visible.map((it) => {
        const idx = foundItems.indexOf(it);
        const cls = 'v25-cit-row' + (it.ambiguous ? ' ambig' : it.same ? ' same' : '') + (it.skipped ? ' skipped' : '');
        const badge = it.ambiguous
          ? '<span class="v25-cit-badge ambig">לא חד-משמעי (לא ישתנה)</span>'
          : (it.same ? '<span class="v25-cit-badge ok">תואם</span>' : '');
        const srcBadge = it.source !== 'body' ? '<span class="v25-cit-badge fn">' + esc(it.fnLabel) + '</span> ' : '';
        return '<div class="' + cls + '" data-c-idx="' + idx + '">' +
          '<input type="checkbox" data-c-chk="' + idx + '"' + (it.checked && !it.ambiguous && !it.skipped ? ' checked' : '') + (it.ambiguous ? ' disabled' : '') + '>' +
          '<div>' + srcBadge + '<b>' + esc(it.raw) + '</b>' + (it.ambiguous ? '' : ' ← <span style="color:#1d4ed8;font-weight:700">' + esc(it.after) + '</span>') + ' ' + badge + '</div>' +
          (it.source === 'body' ? '<button type="button" class="btn" data-c-jump="' + idx + '" style="font-size:.75rem;padding:2px 7px">קפוץ לטקסט</button>' : '<span></span>') +
          '<button type="button" class="btn" data-c-skip="' + idx + '" style="font-size:.75rem;padding:2px 7px">' + (it.skipped ? 'בטל דילוג' : 'דלג') + '</button>' +
        '</div>';
      }).join('');

      list.querySelectorAll('input[data-c-chk]').forEach((chk) => {
        chk.onchange = () => {
          const it = foundItems[+chk.getAttribute('data-c-chk')];
          if (it) it.checked = chk.checked;
        };
      });
      list.querySelectorAll('button[data-c-jump]').forEach((b) => {
        b.onclick = () => {
          const it = foundItems[+b.getAttribute('data-c-jump')];
          if (it && it.paraEl) window.__v25FlashParagraph(it.paraEl);
        };
      });
      list.querySelectorAll('button[data-c-skip]').forEach((b) => {
        b.onclick = () => {
          const it = foundItems[+b.getAttribute('data-c-skip')];
          if (!it) return;
          it.skipped = !it.skipped;
          if (it.skipped) it.checked = false;
          renderCitationList();
        };
      });
    }

    function applyCitations(allMode) {
      const targets = foundItems.filter((it) => !it.ambiguous && !it.skipped && !it.same && (allMode || it.checked));
      const skippedCnt = foundItems.length - targets.length;
      if (!targets.length) {
        return say('אין הפניות לשינוי (' + skippedCnt + ' דולגו / תואמות)');
      }
      commit();
      let fixed = 0;

      // 1. Body paragraphs: group by paraEl, apply from END to START using live charMap so bold/inline tags & footnotes stay 100% intact!
      const byPara = new Map();
      targets.filter((x) => x.source === 'body').forEach((it) => {
        if (!byPara.has(it.paraEl)) byPara.set(it.paraEl, []);
        byPara.get(it.paraEl).push(it);
      });
      byPara.forEach((arr, pEl) => {
        const cm = buildParagraphCharMap(pEl, null);
        arr.sort((a, b) => b.start - a.start);
        arr.forEach((it) => {
          if (replaceAcrossCharMap(cm.chars, it.start, it.end, it.after)) fixed++;
        });
      });

      // 2. Footnotes: group by fnKey & system, apply end-to-start via template DOM
      const applyFnGroup = (sysKey, dict) => {
        if (!dict) return;
        const byKey = new Map();
        targets.filter((x) => x.source === sysKey).forEach((it) => {
          if (!byKey.has(it.fnKey)) byKey.set(it.fnKey, []);
          byKey.get(it.fnKey).push(it);
        });
        byKey.forEach((arr, k) => {
          const tp = document.createElement('template');
          const rawVal = String(dict[k] || '');
          tp.innerHTML = typeof window._unescapeFnHtmlTags === 'function' ? window._unescapeFnHtmlTags(rawVal) : rawVal;
          const cm = buildParagraphCharMap(tp.content, null);
          arr.sort((a, b) => b.start - a.start);
          arr.forEach((it) => {
            if (replaceAcrossCharMap(cm.chars, it.start, it.end, it.after)) fixed++;
          });
          dict[k] = typeof window.sanitizeFnRichHtml === 'function' && /<(?:p|b|i|u|small|br|span|div|strong|em)\b/i.test(tp.innerHTML)
            ? window.sanitizeFnRichHtml(tp.innerHTML)
            : tp.innerHTML;
        });
      };
      applyFnGroup('fnA', S.fns);
      applyFnGroup('fnB', S.fnb || S.fnsB);

      commit();
      try { if (typeof refreshFnList === 'function') refreshFnList(); } catch (_) {}
      sched();
      runCitationScan();
      say('תוקנו ' + fixed + ' הפניות (' + skippedCnt + ' דולגו / לא חד-משמעיות)');
    }

    function renderTractateTable() {
      const trs = getTractates();
      const tbody = $('v25CitTblBody');
      tbody.innerHTML = trs.map((t, i) =>
        '<tr>' +
          '<td><input type="text" data-tr-f="full" data-tr-i="' + i + '" value="' + esc(t.full) + '"></td>' +
          '<td><input type="text" data-tr-f="short" data-tr-i="' + i + '" value="' + esc(t.short) + '"></td>' +
          '<td><input type="text" data-tr-f="aliases" data-tr-i="' + i + '" value="' + esc((t.aliases || []).join(', ')) + '"></td>' +
          '<td><button type="button" class="btn" data-tr-del="' + i + '" style="padding:2px 6px">🗑</button></td>' +
        '</tr>'
      ).join('');
      tbody.querySelectorAll('input[data-tr-f]').forEach((inp) => {
        inp.onchange = () => {
          const i = +inp.getAttribute('data-tr-i');
          const f = inp.getAttribute('data-tr-f');
          if (!trs[i]) return;
          if (f === 'aliases') trs[i].aliases = inp.value.split(',').map((x) => x.trim()).filter(Boolean);
          else trs[i][f] = inp.value.trim();
        };
      });
      tbody.querySelectorAll('button[data-tr-del]').forEach((b) => {
        b.onclick = () => {
          trs.splice(+b.getAttribute('data-tr-del'), 1);
          renderTractateTable();
        };
      });
    }

    $('v25CitTabList').onclick = () => {
      $('v25CitListPane').hidden = false;
      $('v25CitTblPane').hidden = true;
      runCitationScan();
    };
    $('v25CitTabTbl').onclick = () => {
      $('v25CitListPane').hidden = true;
      $('v25CitTblPane').hidden = false;
      renderTractateTable();
    };
    $('v25CitAddTr').onclick = () => {
      getTractates().push({ full: '', short: '', aliases: [] });
      renderTractateTable();
    };
    $('v25CitResetTr').onclick = () => {
      S.citTractates = window.V25_DEFAULT_TRACTATES.map((t) => ({ full: t.full, short: t.short, aliases: t.aliases.slice() }));
      renderTractateTable();
      say('טבלת המסכתות אופסה לברירת המחדל (ש״ס בבלי)');
    };

    ['v25CitAmud', 'v25CitDaf', 'v25CitDafW', 'v25CitAmQ', 'v25CitWrap', 'v25CitTrSty', 'v25CitIncFn', 'v25CitSelOnly', 'v25CitOnlyDiff'].forEach((id) => {
      $(id).onchange = runCitationScan;
    });
    $('v25CitScanBtn').onclick = runCitationScan;
    $('v25CitApplySel').onclick = () => applyCitations(false);
    $('v25CitApplyAll').onclick = () => applyCitations(true);
    $('v25CitUndoBtn').onclick = () => {
      if (typeof undo === 'function') undo();
      setTimeout(runCitationScan, 120);
    };
    $('v25CitClose').onclick = $('v25CitCancel').onclick = () => { dlg.hidden = true; };

    setTimeout(() => {
      const host = $('addDiv') && $('addDiv').parentElement;
      if (host && !$('v25CitBtn')) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn'; b.id = 'v25CitBtn';
        b.title = 'אחידות מראי מקומות (דפי גמרא וע״א/ע״ב)';
        b.textContent = '📜 מראי מקומות';
        b.onclick = () => {
          loadCfgToUI();
          dlg.hidden = false;
          runCitationScan();
        };
        host.appendChild(b);
      }
    }, 105);
  })();

}
