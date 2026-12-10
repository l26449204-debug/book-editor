/* ==========================================================================
   Automation Center ("מרכז אוטומציה") — v27
   Loaded last in index.html (after v26-enhancements.js).
   ========================================================================== */
(function initAutomationCenterV27() {
  'use strict';
  if (typeof ed === 'undefined' || typeof S === 'undefined') return;
  if (window.__v27AutoCenterInit) return;
  window.__v27AutoCenterInit = true;

  const HEADING_CLASSES = ['s-title', 's-sub', 's-h3', 's-div', 's-boxt'];
  const NIQQUD_RE = /[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g;
  const HTML_TOKEN_RE = /(<sup\b[^>]*class="[^"]*\bfnref\b[^"]*"[^>]*>[\s\S]*?<\/sup>|<[^>]+>)/gi;
  const FNREF_BLOCK_RE = /<sup\b[^>]*class="[^"]*\bfnref\b[^"]*"[^>]*>[\s\S]*?<\/sup>/gi;
  const HTML_TAG_RE = /<[^>]+>/g;
  const AC_STORAGE_KEY = 'v27AcRules';
  const DEFAULT_AC_RULES = [
    { from: 'שוע', to: 'שולחן ערוך' },
    { from: 'מב', to: 'משנה ברורה' },
    { from: 'רמבם', to: 'רמב"ם' },
    { from: 'ביהל', to: 'ביאור הלכה' },
    { from: 'עייש', to: 'עיין שם' }
  ];

  // ---------- Fast Helpers (Zero DOM Allocation) ----------
  function flushEd() {
    try {
      if (typeof window._flushLiveEdit === 'function') window._flushLiveEdit();
    } catch (e) {}
  }

  function finishEd(msg) {
    commit();
    (window.renderKeepScroll || render)();
    sched();
    if (msg && typeof say === 'function') say(msg);
  }

  function sayMsg(msg) {
    if (typeof say === 'function') say(msg);
  }

  function getParagraphs() {
    const out = [];
    const ch = ed.children;
    for (let i = 0; i < ch.length; i++) {
      if (ch[i].tagName === 'P') out.push(ch[i]);
    }
    return out;
  }

  function isHeadingP(p) {
    const cl = p.classList;
    for (let i = 0; i < HEADING_CLASSES.length; i++) {
      if (cl.contains(HEADING_CLASSES[i])) return true;
    }
    return false;
  }

  function isKeepEmptyP(p) {
    const cl = p.classList;
    return cl.contains('s-sep') || cl.contains('s-pb') || cl.contains('s-div');
  }

  function isInsideFnRef(node) {
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    return !!(el && el.closest && el.closest('sup.fnref'));
  }

  function decodeEntitiesFast(str) {
    const s = String(str || '');
    if (s.indexOf('&') === -1) return s;
    return s
      .replace(/&nbsp;/gi, ' ')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
      .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/&amp;/gi, '&');
  }

  function maxNumericKey(obj) {
    if (!obj) return 0;
    let max = 0;
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      const v = Number(keys[i]);
      if (Number.isFinite(v) && v > max) max = v;
    }
    return max;
  }

  function safeFal(id) {
    return typeof window.fal === 'function' ? window.fal(id) : String(id);
  }

  function safeFbl(id) {
    if (typeof window.fbl === 'function') return window.fbl(id);
    return typeof gem === 'function' ? gem(+id) : String(id);
  }

  function syncFnListsOnce() {
    try {
      if (typeof window.renumberFootnotesByOrder === 'function') {
        window.renumberFootnotesByOrder(true);
      }
    } catch (e) {}
    try {
      if (typeof refreshFnList === 'function') refreshFnList();
    } catch (e) {}
    try {
      if (typeof refreshFnListB === 'function') refreshFnListB();
    } catch (e) {}
  }

  function normalizeTextSpaces(text) {
    return String(text || '')
      .replace(/ {2,}/g, ' ')
      .replace(/\s+([.,:;!?])/g, '$1');
  }

  function stripNiqqudHtmlString(html) {
    NIQQUD_RE.lastIndex = 0;
    if (!NIQQUD_RE.test(html)) return html;
    if (html.indexOf('fnref') === -1) {
      return html.replace(NIQQUD_RE, '');
    }
    const parts = html.split(HTML_TOKEN_RE);
    let changed = false;
    for (let i = 0; i < parts.length; i += 2) {
      const seg = parts[i];
      if (!seg) continue;
      const next = seg.replace(NIQQUD_RE, '');
      if (next !== seg) {
        parts[i] = next;
        changed = true;
      }
    }
    return changed ? parts.join('') : html;
  }

  function plainTextWithoutFnRef(p) {
    const html = p.innerHTML;
    if (html.indexOf('fnref') === -1) return p.textContent || '';
    const withoutFn = html.replace(FNREF_BLOCK_RE, '').replace(HTML_TAG_RE, '');
    return decodeEntitiesFast(withoutFn);
  }

  // Safely check if paragraph has reversed brackets using existing flipS/revSet (string-only)
  function paragraphNeedsBracketFlip(p) {
    if (typeof flipP !== 'function') return false;
    const text = plainTextWithoutFnRef(p);
    if (!/[()[\]{}]/.test(text)) return false;
    if (typeof flipS === 'function') {
      return flipS(text, false) !== text;
    }
    const clone = p.cloneNode(true);
    const before = clone.innerHTML;
    flipP(clone, false);
    return clone.innerHTML !== before;
  }

  // Run flipP(p, false) safely without ever altering sup.fnref contents
  function safeFlipParagraph(p) {
    if (typeof flipP !== 'function') return false;
    const html = p.innerHTML;
    if (!/[()[\]{}]/.test(html)) return false;
    const hasFn = html.indexOf('fnref') !== -1;
    let refs, saved;
    if (hasFn) {
      refs = [...p.querySelectorAll('sup.fnref')];
      saved = refs.map((r) => r.textContent);
    }
    flipP(p, false);
    if (hasFn && refs) {
      for (let i = 0; i < refs.length; i++) {
        if (refs[i].textContent !== saved[i]) refs[i].textContent = saved[i];
      }
    }
    return p.innerHTML !== html;
  }

  // ---------- 4א. הגהה ותיקון מלא ----------
  function runFullProofread() {
    flushEd();
    const ps = getParagraphs();
    const hasNonP = ed.children.length !== ps.length;

    const emptyPs = [];
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      if (isKeepEmptyP(p)) continue;
      const html = p.innerHTML;
      if (html.indexOf('<img') !== -1 || html.indexOf('fnref') !== -1) continue;
      if (!(p.textContent || '').replace(/\u00a0/g, '').trim()) {
        emptyPs.push(p);
      }
    }

    // Keep at least 1 paragraph if entire #ed would become empty
    let toRemove = emptyPs;
    let keepSingleFallback = false;
    if (!hasNonP && toRemove.length === ps.length) {
      if (ps.length <= 1) {
        toRemove = [];
      } else {
        toRemove = emptyPs.slice(1);
        keepSingleFallback = true;
      }
    }
    const removeSet = new Set(toRemove);

    // Fast string pre-check so 0-change runs do NOT call commit()
    let hasAnyChange = toRemove.length > 0;
    if (!hasAnyChange) {
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (removeSet.has(p)) continue;
        const txt = plainTextWithoutFnRef(p);
        if (normalizeTextSpaces(txt) !== txt || paragraphNeedsBracketFlip(p)) {
          hasAnyChange = true;
          break;
        }
      }
    }

    if (!hasAnyChange) {
      sayMsg('לא נמצא מה לשנות');
      return;
    }

    // Single commit() before all changes
    commit();

    for (let i = 0; i < toRemove.length; i++) {
      toRemove[i].remove();
    }
    if (keepSingleFallback && ed.children.length === 1 && ed.firstElementChild.tagName === 'P') {
      const sole = ed.firstElementChild;
      if (!sole.classList.contains('s-body')) sole.className = 's-body';
      if (!sole.innerHTML.trim()) sole.innerHTML = '<br>';
    }
    if (!ed.children.length) {
      ed.innerHTML = '<p class="s-body"><br></p>';
    }

    let appliedTextFixes = 0;
    let appliedBracketFixes = 0;
    const remaining = getParagraphs();
    for (let i = 0; i < remaining.length; i++) {
      const p = remaining[i];
      const rawTxt = p.textContent || '';
      if (/ {2,}|\s+[.,:;!?]/.test(rawTxt)) {
        const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        let node;
        let pSpaceChanged = false;
        while ((node = walker.nextNode())) {
          if (isInsideFnRef(node)) continue;
          const next = normalizeTextSpaces(node.nodeValue);
          if (next !== node.nodeValue) {
            node.nodeValue = next;
            pSpaceChanged = true;
          }
        }
        if (pSpaceChanged) appliedTextFixes++;
      }
      if (safeFlipParagraph(p)) appliedBracketFixes++;
    }

    const parts = [];
    if (toRemove.length) parts.push('נמחקו ' + toRemove.length + ' פסקאות ריקות');
    if (appliedTextFixes) parts.push('תוקנו רווחים ופיסוק ב־' + appliedTextFixes + ' פסקאות');
    if (appliedBracketFixes) parts.push('תוקנו סוגריים ב־' + appliedBracketFixes + ' פסקאות');

    finishEd('הגהה ותיקון מלא הושלמו: ' + parts.join(' · '));
  }

  // ---------- 4ב. המרת סוגריים להערות שוליים ----------
  const BRACKET_FN_PATTERNS = {
    round: /\(([^()<>]{5,})\)/g,
    square: /\[([^\[\]<>]{4,})\]/g,
    curly: /\{([^{}<>]{4,})\}/g
  };

  function convertBracketsToFootnotes(kind) {
    const baseRe = BRACKET_FN_PATTERNS[kind];
    if (!baseRe) return;
    flushEd();

    const ps = getParagraphs();
    const planned = []; // [{ p, oldHtml, newHtml, newNotes: [[id, text], ...] }]
    let nextId = maxNumericKey(S.fns) + 1;
    let totalConverted = 0;

    for (let idx = 0; idx < ps.length; idx++) {
      const p = ps[idx];
      if (isHeadingP(p)) continue;
      const oldHtml = p.innerHTML;
      const parts = oldHtml.split(HTML_TOKEN_RE);
      let pChanged = false;
      const pNotes = [];

      for (let i = 0; i < parts.length; i += 2) {
        const seg = parts[i];
        if (!seg) continue;
        baseRe.lastIndex = 0;
        if (!baseRe.test(seg)) continue;
        baseRe.lastIndex = 0;
        const nextSeg = seg.replace(baseRe, (full, inner) => {
          const clean = decodeEntitiesFast(inner).trim();
          if (!clean) return full;
          const id = String(nextId++);
          pNotes.push([id, clean]);
          totalConverted++;
          pChanged = true;
          return '<sup class="fnref" data-fn="' + esc(id) + '">' + esc(safeFal(id)) + '</sup>';
        });
        if (nextSeg !== seg) parts[i] = nextSeg;
      }

      if (pChanged) {
        const newHtml = parts.join('');
        if (newHtml !== oldHtml) {
          planned.push({ p, newHtml, pNotes });
        }
      }
    }

    if (totalConverted === 0 || !planned.length) {
      sayMsg('לא נמצא מה לשנות');
      return;
    }

    // Single commit() before mutating DOM & S.fns
    commit();
    S.fns = S.fns || {};

    for (let i = 0; i < planned.length; i++) {
      const item = planned[i];
      for (let j = 0; j < item.pNotes.length; j++) {
        S.fns[item.pNotes[j][0]] = item.pNotes[j][1];
      }
      item.p.innerHTML = item.newHtml;
    }

    syncFnListsOnce();
    finishEd('הומרו ' + totalConverted + ' סוגריים להערות שוליים');
  }

  // ---------- 4ג. הדגשת ד"ה בכל הספר ----------
  function boldOpeningPhrase(mode) {
    flushEd();
    const re = mode === 'dot'
      ? /^(\s*)([^.<]{2,48}\.)/
      : /^(\s*)([^–\-:<]{2,48}[–\-:])/;

    const plan = [];
    const ps = getParagraphs();
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      if (!p.classList.contains('s-body')) continue;
      const html = p.innerHTML;
      if (/^\s*<(?:b|strong)(?:\s|>)/i.test(html)) continue;
      const m = html.match(re);
      if (!m) continue;
      if (decodeEntitiesFast(m[2]).trim().length < 2) continue;
      const nextHtml = html.replace(re, '$1<b>$2</b>');
      if (nextHtml !== html) {
        plan.push({ p, nextHtml });
      }
    }

    if (!plan.length) {
      sayMsg('לא נמצא מה לשנות');
      return;
    }

    commit();
    for (let i = 0; i < plan.length; i++) {
      plan[i].p.innerHTML = plan[i].nextHtml;
    }
    finishEd('הודגשו ד״ה ב־' + plan.length + ' פסקאות');
  }

  // ---------- 4ד. מספור סעיפים אוטומטי [א], [ב] ----------
  function autoNumberSections() {
    flushEd();
    const plan = [];
    let n = 0;
    const ch = ed.children;

    for (let i = 0; i < ch.length; i++) {
      const p = ch[i];
      if (p.tagName !== 'P') continue;
      if (p.classList.contains('s-title')) {
        n = 0;
        continue;
      }
      if (!p.classList.contains('s-body')) continue;
      const plain = (p.textContent || '').replace(/\u00a0/g, ' ').trim();
      if (!plain) continue;
      if (/^\[[א-ת"׳״]+\]/.test(plain)) continue;
      n++;
      const lbl = typeof gem === 'function' ? gem(n) : String(n);
      const oldHtml = p.innerHTML;
      const newHtml = '<b>[' + esc(lbl) + ']</b> ' + oldHtml;
      if (newHtml !== oldHtml) {
        plan.push({ p, newHtml });
      }
    }

    if (!plan.length) {
      sayMsg('לא נמצא מה לשנות');
      return;
    }

    commit();
    for (let i = 0; i < plan.length; i++) {
      plan[i].p.innerHTML = plan[i].newHtml;
    }
    finishEd('מוספרו ' + plan.length + ' סעיפים');
  }

  // ---------- 4ה. החלפת הערות בין מערכות ----------
  function swapFootnoteSystem(dir) {
    flushEd();
    const isAtoB = dir === 'a2b';
    const selector = isAtoB ? 'sup.fnref[data-fn]:not(.fb)' : 'sup.fnref[data-fb]';
    const refs = ed.querySelectorAll(selector);

    if (!refs.length) {
      sayMsg('לא נמצא מה לשנות');
      return;
    }

    // Single commit() and single counter per target system (computed once!)
    commit();
    S.fns = S.fns || {};
    S.fnb = S.fnb || {};

    let nextTargetId = maxNumericKey(isAtoB ? S.fnb : S.fns) + 1;
    const idMap = Object.create(null);
    let movedRefs = 0;

    for (let i = 0; i < refs.length; i++) {
      const sup = refs[i];
      if (isAtoB) {
        const oldId = sup.getAttribute('data-fn');
        if (!oldId) continue;
        let newId = idMap[oldId];
        if (!newId) {
          newId = String(nextTargetId++);
          S.fnb[newId] = S.fns[oldId] != null ? S.fns[oldId] : '';
          delete S.fns[oldId];
          idMap[oldId] = newId;
        }
        sup.removeAttribute('data-fn');
        sup.setAttribute('data-fb', newId);
        sup.classList.add('fb');
        sup.textContent = safeFbl(newId);
        movedRefs++;
      } else {
        const oldId = sup.getAttribute('data-fb');
        if (!oldId) continue;
        let newId = idMap[oldId];
        if (!newId) {
          newId = String(nextTargetId++);
          S.fns[newId] = S.fnb[oldId] != null ? S.fnb[oldId] : '';
          delete S.fnb[oldId];
          idMap[oldId] = newId;
        }
        sup.removeAttribute('data-fb');
        sup.setAttribute('data-fn', newId);
        sup.classList.remove('fb');
        sup.textContent = safeFal(newId);
        movedRefs++;
      }
    }

    if (isAtoB && movedRefs > 0) {
      S.fnbOn = true;
      try { if (typeof window.__v27SyncDualFnUi === 'function') window.__v27SyncDualFnUi(); } catch (e) {}
    }
    syncFnListsOnce();
    finishEd(
      isAtoB
        ? 'הועברו ' + movedRefs + ' הערות ממערכת א׳ למערכת ב׳'
        : 'הועברו ' + movedRefs + ' הערות ממערכת ב׳ למערכת א׳'
    );
  }

  // ---------- 4ו. הסרת ניקוד וטעמים מכל המסמך (String-only) ----------
  async function stripNiqqudAll() {
    if (typeof uiConfirm === 'function') {
      const ok = await uiConfirm(
        'להסיר את כל הניקוד וטעמי המקרא מכל הספר ומההערות?\n(מקף ־ וסוף פסוק ׃ יישמרו. ניתן לבטל ב-Ctrl+Z)'
      );
      if (!ok) return;
    }

    flushEd();
    const ps = getParagraphs();
    const pChanges = [];

    // Pure string scan over innerHTML (zero TreeWalker / live DOM mutation)
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const oldHtml = p.innerHTML;
      const newHtml = stripNiqqudHtmlString(oldHtml);
      if (newHtml !== oldHtml) {
        pChanges.push({ p, newHtml });
      }
    }

    const fnChangesA = [];
    const fnChangesB = [];
    if (S.fns) {
      const keys = Object.keys(S.fns);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const v = S.fns[k];
        if (typeof v === 'string') {
          const cleaned = v.replace(NIQQUD_RE, '');
          if (cleaned !== v) fnChangesA.push([k, cleaned]);
        }
      }
    }
    if (S.fnb) {
      const keys = Object.keys(S.fnb);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const v = S.fnb[k];
        if (typeof v === 'string') {
          const cleaned = v.replace(NIQQUD_RE, '');
          if (cleaned !== v) fnChangesB.push([k, cleaned]);
        }
      }
    }

    const totalFnHits = fnChangesA.length + fnChangesB.length;
    if (!pChanges.length && !totalFnHits) {
      sayMsg('לא נמצא מה לשנות');
      return;
    }

    commit();

    for (let i = 0; i < pChanges.length; i++) {
      pChanges[i].p.innerHTML = pChanges[i].newHtml;
    }
    for (let i = 0; i < fnChangesA.length; i++) {
      S.fns[fnChangesA[i][0]] = fnChangesA[i][1];
    }
    for (let i = 0; i < fnChangesB.length; i++) {
      S.fnb[fnChangesB[i][0]] = fnChangesB[i][1];
    }

    try { if (typeof refreshFnList === 'function') refreshFnList(); } catch (e) {}
    try { if (typeof refreshFnListB === 'function') refreshFnListB(); } catch (e) {}

    const parts = [];
    if (pChanges.length) parts.push(pChanges.length + ' פסקאות');
    if (totalFnHits) parts.push(totalFnHits + ' הערות שוליים');
    finishEd('הוסר ניקוד וטעמים מ־' + parts.join(' ו־'));
  }

  // ---------- 4ז. איתור סוגריים יתומים (Read-Only, Pure String) ----------
  function makeSnippet(text, pos) {
    const start = Math.max(0, pos - 22);
    const end = Math.min(text.length, pos + 26);
    const pre = start > 0 ? '…' : '';
    const post = end < text.length ? '…' : '';
    return pre + text.slice(start, end).replace(/\s+/g, ' ').trim() + post;
  }

  function scanOrphanBrackets() {
    flushEd();
    const pairs = { '(': ')', '[': ']', '{': '}' };
    const closers = { ')': '(', ']': '[', '}': '{' };
    const issues = [];
    const ch = ed.children;

    for (let idx = 0; idx < ch.length; idx++) {
      const el = ch[idx];
      if (el.tagName !== 'P') continue;
      const text = plainTextWithoutFnRef(el);
      if (!/[()[\]{}]/.test(text)) continue;

      const stack = [];
      for (let pos = 0; pos < text.length; pos++) {
        const c = text[pos];
        if (pairs[c]) {
          stack.push({ ch: c, expected: pairs[c], pos });
        } else if (closers[c]) {
          if (!stack.length) {
            issues.push({
              idx,
              label: "פסקה " + (idx + 1) + " – '" + c + "' ללא סוגר פותח",
              snippet: makeSnippet(text, pos)
            });
          } else if (stack[stack.length - 1].expected === c) {
            stack.pop();
          } else {
            let matchIdx = -1;
            for (let k = stack.length - 1; k >= 0; k--) {
              if (stack[k].expected === c) {
                matchIdx = k;
                break;
              }
            }
            if (matchIdx >= 0) {
              while (stack.length - 1 > matchIdx) {
                const unclosed = stack.pop();
                issues.push({
                  idx,
                  label: "פסקה " + (idx + 1) + " – '" + unclosed.ch + "' ללא סוגר",
                  snippet: makeSnippet(text, unclosed.pos)
                });
              }
              stack.pop();
            } else {
              issues.push({
                idx,
                label: "פסקה " + (idx + 1) + " – '" + c + "' ללא סוגר פותח תואם",
                snippet: makeSnippet(text, pos)
              });
            }
          }
        }
      }

      while (stack.length) {
        const unclosed = stack.pop();
        issues.push({
          idx,
          label: "פסקה " + (idx + 1) + " – '" + unclosed.ch + "' ללא סוגר",
          snippet: makeSnippet(text, unclosed.pos)
        });
      }
    }

    return issues;
  }

  function jumpToParagraphInPages(idx) {
    closeModal();
    const sel = '#pages p[data-i="' + idx + '"]';
    let target = document.querySelector(sel);

    // Handle lazy-loaded pages if target is not yet hydrated
    if (!target && window.LZ) {
      const mcs = document.querySelectorAll('#pages .mc[data-lz]');
      const needle = 'data-i="' + idx + '"';
      for (let i = 0; i < mcs.length; i++) {
        const mc = mcs[i];
        const html = window.LZ[mc.dataset.lz];
        if (typeof html === 'string' && html.indexOf(needle) !== -1) {
          const sec = mc.closest('.page');
          if (sec) sec.scrollIntoView({ behavior: 'auto', block: 'center' });
          if (!mc.dataset.lzf) {
            mc.innerHTML = html;
            mc.dataset.lzf = '1';
          }
          if (typeof window._lzUpdate === 'function') {
            try { window._lzUpdate(); } catch (e) {}
          }
          target = document.querySelector(sel);
          break;
        }
      }
    }

    if (!target) {
      sayMsg('לא נמצאה פסקה ' + (idx + 1) + ' בתצוגת העמודים');
      return;
    }

    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.remove('v27-jump-flash');
    requestAnimationFrame(() => {
      if (target) target.classList.add('v27-jump-flash');
    });
    setTimeout(() => {
      if (target) target.classList.remove('v27-jump-flash');
    }, 2200);
  }

  // ---------- 4ח. המרת סגנון גורפת בכל הספר ----------
  function convertStyleAll(fromKey, toKey) {
    if (!fromKey || !toKey) return;
    if (fromKey === toKey) {
      sayMsg('יש לבחור שני סגנונות שונים');
      return;
    }
    flushEd();
    const fromCls = 's-' + fromKey;
    const toCls = 's-' + toKey;
    const ps = getParagraphs();
    const targets = [];

    for (let i = 0; i < ps.length; i++) {
      if (ps[i].classList.contains(fromCls)) targets.push(ps[i]);
    }

    if (!targets.length) {
      sayMsg('לא נמצא מה לשנות');
      return;
    }

    commit();
    for (let i = 0; i < targets.length; i++) {
      targets[i].classList.replace(fromCls, toCls);
    }

    const stMap = Object.fromEntries(typeof ST !== 'undefined' ? ST : []);
    const fromLbl = stMap[fromKey] || fromKey;
    const toLbl = stMap[toKey] || toKey;
    finishEd('הומרו ' + targets.length + ' פסקאות מ־«' + fromLbl + '» ל־«' + toLbl + '»');
  }

  // ---------- 4ט. קיצורי הקלדה בזמן אמת (O(1) Map Lookup, Zero Render) ----------
  function loadAcRules() {
    try {
      const raw = localStorage.getItem(AC_STORAGE_KEY);
      if (raw != null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((r) => r && typeof r.from === 'string' && typeof r.to === 'string' && r.from.trim() && r.to.trim())
            .map((r) => ({ from: r.from.trim(), to: r.to.trim() }));
        }
      }
    } catch (e) {}
    return DEFAULT_AC_RULES.map((r) => ({ from: r.from, to: r.to }));
  }

  let acRules = loadAcRules();
  const acMap = new Map();

  function rebuildAcMap() {
    acMap.clear();
    for (let i = 0; i < acRules.length; i++) {
      acMap.set(acRules[i].from, acRules[i].to);
    }
  }

  function saveAcRules(rules) {
    rebuildAcMap();
    try {
      localStorage.setItem(AC_STORAGE_KEY, JSON.stringify(rules));
    } catch (e) {}
  }

  rebuildAcMap();
  try {
    if (localStorage.getItem(AC_STORAGE_KEY) === null) saveAcRules(acRules);
  } catch (e) {}

  function initRealtimeTypingShortcuts() {
    const pagesEl = $('pages');
    if (!pagesEl || pagesEl.__v27AcBound) return;
    pagesEl.__v27AcBound = true;

    pagesEl.addEventListener('keyup', (e) => {
      if (e.key !== ' ' || e.ctrlKey || e.altKey || e.metaKey) return;
      if (!acMap.size) return;

      const target = e.target;
      if (!target || target.nodeType !== 1) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (target.closest && target.closest('[data-cv]')) return;

      const editable = target.closest && target.closest('[contenteditable="true"]');
      if (!editable || !pagesEl.contains(editable)) return;
      if (editable.closest && editable.closest('[data-cv]')) return;

      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || !sel.isCollapsed) return;

      const range = sel.getRangeAt(0);
      let node = range.startContainer;
      let offset = range.startOffset;

      if (node.nodeType !== 3) {
        if (offset > 0 && node.childNodes && node.childNodes[offset - 1] && node.childNodes[offset - 1].nodeType === 3) {
          node = node.childNodes[offset - 1];
          offset = node.nodeValue.length;
        } else {
          return;
        }
      }

      if (!editable.contains(node) || isInsideFnRef(node)) return;

      const text = node.nodeValue || '';
      const before = text.slice(0, offset);
      const m = before.match(/(^|\s)([^\s]+)\s$/);
      if (!m) return;

      const word = m[2];
      const replacement = acMap.get(word);
      if (replacement === undefined) return;

      const trailSpace = before.slice(-1);
      const wordStart = before.length - 1 - word.length;
      const prefix = before.slice(0, wordStart);
      const after = text.slice(offset);

      node.nodeValue = prefix + replacement + trailSpace + after;

      const newOffset = prefix.length + replacement.length + 1;
      try {
        const nextRange = document.createRange();
        nextRange.setStart(node, newOffset);
        nextRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nextRange);
      } catch (err) {}

      // Rely on live-edit.js / tables.js input handler; never call render() here
      editable.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  // ---------- Delegated Actions Helper ----------
  function delegateButtonClick(btnId, fallbackMsg) {
    const btn = $(btnId);
    if (!btn) {
      sayMsg(fallbackMsg || 'הכלי אינו זמין כרגע');
      return;
    }
    closeModal();
    btn.click();
  }

  // ---------- Signature Calculator Modal Panel (Reuses print-controls.js) ----------
  function renderSignaturePanelContent(container) {
    if (!container) return;
    try {
      if (typeof window.__v25UpdateSignatureCalc === 'function') {
        window.__v25UpdateSignatureCalc();
      }
    } catch (e) {}

    const tot = window.__v25LastTotalPages || document.querySelectorAll('#pages .page').length || 0;
    const padNow = parseInt(S.padBlankPages || 0, 10) || 0;
    const baseTot = Math.max(0, tot - padNow);
    const rows = typeof window.calcSignaturePadding === 'function'
      ? window.calcSignaturePadding(baseTot)
      : [4, 8, 16, 32].map((mult) => {
          const rem = baseTot % mult;
          const add = rem === 0 ? 0 : mult - rem;
          return { mult, add, target: baseTot + add };
        });

    container.innerHTML =
      '<div style="font-size:12.5px;margin-bottom:8px"><b>סה״כ עמודים בספר:</b> ' + tot +
      (padNow ? ' (כולל ' + padNow + ' עמודים ריקים להשלמת קונטרס)' : '') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px">' +
      rows.map((r) =>
        '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:8px 10px;font-size:12.5px">' +
          '<div><b>כפולת ' + r.mult + ':</b> ' +
          (r.add === 0
            ? '<span style="color:#166534;font-weight:600">מדויק (' + r.target + ' עמ׳) ✓</span>'
            : '+' + r.add + ' ריקים ← ' + r.target + ' עמ׳') +
          '</div>' +
          (r.add > 0
            ? '<button type="button" class="btn" data-v27-sig-add="' + r.add + '" style="margin-top:6px;font-size:12px;padding:3px 9px">הוסף ' + r.add + ' עמ׳ ריקים בסוף</button>'
            : '') +
        '</div>'
      ).join('') +
      '</div>' +
      (padNow > 0
        ? '<button type="button" class="btn" id="v27SigClearBtn" style="margin-top:8px;font-size:12.5px">הסר ' + padNow + ' עמודים ריקים שהוספו</button>'
        : '');

    container.querySelectorAll('button[data-v27-sig-add]').forEach((b) => {
      b.onclick = () => {
        const n = parseInt(b.getAttribute('data-v27-sig-add'), 10) || 0;
        flushEd();
        commit();
        S.padBlankPages = n;
        finishEd('נוספו ' + n + ' עמודים ריקים לא-ממוספרים בסוף הספר (ניתן לבטל ב-Ctrl+Z)');
        setTimeout(() => renderSignaturePanelContent(container), 80);
      };
    });

    const clr = container.querySelector('#v27SigClearBtn');
    if (clr) {
      clr.onclick = () => {
        flushEd();
        commit();
        S.padBlankPages = 0;
        finishEd('העמודים הריקים הוסרו');
        setTimeout(() => renderSignaturePanelContent(container), 80);
      };
    }
  }

  // ---------- Modal Construction (Built Once, Instant Open) ----------
  let modalEl = null;
  let searchInputEl = null;
  let emptySearchEl = null;
  let searchDebounceTimer = null;
  let cachedFilterGroups = []; // Pre-indexed once for instant search filtering
  let orphanPanelEl = null;
  let orphanListEl = null;
  let sigPanelEl = null;
  let sigBodyEl = null;
  let acListEl = null;

  function renderAcRulesUI() {
    if (!acListEl) return;
    if (!acRules.length) {
      acListEl.innerHTML = '<div style="font-size:12.5px;color:#64748b">אין קיצורים מוגדרים כרגע.</div>';
      return;
    }
    acListEl.innerHTML = acRules.map((r, idx) =>
      '<div class="v27-ac-row">' +
        '<span class="v27-ac-pair">' +
          '<span class="v27-ac-from">' + esc(r.from) + '</span>' +
          '<span class="v27-ac-arr">←</span>' +
          '<span class="v27-ac-to" title="' + esc(r.to) + '">' + esc(r.to) + '</span>' +
        '</span>' +
        '<button type="button" class="v27-ac-del" data-ac-del="' + idx + '" title="מחק קיצור" aria-label="מחק קיצור">✕</button>' +
      '</div>'
    ).join('');

    acListEl.querySelectorAll('[data-ac-del]').forEach((btn) => {
      btn.onclick = () => {
        const idx = parseInt(btn.getAttribute('data-ac-del'), 10);
        if (!Number.isFinite(idx) || idx < 0 || idx >= acRules.length) return;
        acRules.splice(idx, 1);
        saveAcRules(acRules);
        renderAcRulesUI();
      };
    });
  }

  function showOrphanResults(issues) {
    if (!orphanPanelEl || !orphanListEl) return;
    orphanPanelEl.hidden = false;
    if (!issues.length) {
      orphanListEl.innerHTML = '<div class="v27-orphan-ok">לא נמצאו סוגריים יתומים בספר ✓</div>';
      return;
    }
    orphanListEl.innerHTML = issues.map((it) =>
      '<div class="v27-orphan-item">' +
        '<div class="v27-orphan-txt">' +
          '<span class="v27-orphan-msg">' + esc(it.label) + '</span>' +
          '<span class="v27-orphan-snip">' + esc(it.snippet) + '</span>' +
        '</div>' +
        '<button type="button" class="btn" data-v27-jump="' + it.idx + '">קפוץ</button>' +
      '</div>'
    ).join('');

    orphanListEl.querySelectorAll('[data-v27-jump]').forEach((btn) => {
      btn.onclick = () => {
        const idx = parseInt(btn.getAttribute('data-v27-jump'), 10);
        if (Number.isFinite(idx)) jumpToParagraphInPages(idx);
      };
    });
    orphanPanelEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function filterModalCards(rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    let anyVisible = false;

    for (let i = 0; i < cachedFilterGroups.length; i++) {
      const grp = cachedFilterGroups[i];
      if (grp.cards.length) {
        let visibleCards = 0;
        for (let j = 0; j < grp.cards.length; j++) {
          const item = grp.cards[j];
          const show = !q || item.hay.indexOf(q) !== -1;
          if (item.el.hidden === show) item.el.hidden = !show;
          if (show) visibleCards++;
        }
        const grpHide = visibleCards === 0;
        if (grp.el.hidden !== grpHide) grp.el.hidden = grpHide;
        if (!grpHide) anyVisible = true;
      } else {
        const show = !q || grp.hay.indexOf(q) !== -1;
        if (grp.el.hidden === show) grp.el.hidden = !show;
        if (show) anyVisible = true;
      }
    }

    if (emptySearchEl && emptySearchEl.hidden !== anyVisible) {
      emptySearchEl.hidden = anyVisible;
    }
  }

  function buildModalOnce() {
    if (modalEl) return modalEl;

    const bg = document.createElement('div');
    bg.id = 'v27AutoModal';
    bg.className = 'v25-modal-bg';
    bg.hidden = true;
    bg.setAttribute('role', 'dialog');
    bg.setAttribute('aria-modal', 'true');
    bg.setAttribute('aria-labelledby', 'v27AutoTitle');

    const cardGroups = [
      {
        id: 'proof',
        title: 'הגהה ותיקונים',
        cards: [
          {
            title: 'הגהה ותיקון מלא',
            desc: 'מוחק פסקאות ריקות, מנקה רווחים כפולים ופיסוק, ומתקן סוגריים הפוכים בפעולה אחת',
            kw: 'הגהה ניקוי רווחים פיסוק פסקאות ריקות סוגריים',
            run: () => { closeModal(); runFullProofread(); }
          },
          {
            title: 'תיקון סוגריים הפוכים בכל הספר',
            desc: 'מתקן אוטומטית סוגריים הפוכים בכל הפסקאות בספר',
            kw: 'סוגריים הפוכים תיקון',
            run: () => { closeModal(); if (typeof fixAllBr === 'function') fixAllBr(false); }
          },
          {
            title: 'איתור סוגריים יתומים',
            desc: 'סורק סוגריים פתוחים או סגורים ללא התאמה ומאפשר קפיצה ישירה לפסקה',
            kw: 'סוגריים יתומים בדיקה שגיאות',
            run: () => { showOrphanResults(scanOrphanBrackets()); }
          },
          {
            title: 'הסרת ניקוד וטעמים מכל המסמך',
            desc: 'מסיר ניקוד וטעמי מקרא מהספר ומההערות (שומר על מקף ־ וסוף פסוק ׃)',
            kw: 'ניקוד טעמים הסרה ניקוי',
            run: () => { closeModal(); stripNiqqudAll(); }
          },
          {
            title: 'חיפוש והחלפה',
            desc: 'חיפוש והחלפת מילים וביטויים בכל הספר',
            kw: 'חיפוש החלפה מצא',
            run: () => delegateButtonClick('v25FindBtn')
          },
          {
            title: 'זיהוי כותרות אוטומטי',
            desc: 'מזהה אוטומטית כותרת 1, 2 ו-3 לפי מילות מפתח ומבנה הפסקאות',
            kw: 'זיהוי כותרות אוטומטי פרק סימן סעיף',
            run: () => delegateButtonClick('autoH')
          },
          {
            title: 'הערות הגהה פנימיות',
            desc: 'ניהול הערות הגהה לעורך שאינן מודפסות בספר',
            kw: 'הערות הגהה פנימיות עריכה',
            run: () => delegateButtonClick('v25ProofBtn')
          }
        ]
      },
      {
        id: 'footnotes',
        title: 'הערות שוליים',
        cards: [
          {
            title: 'המרת סוגריים ( ) להערות שוליים',
            desc: 'ממיר טקסט בתוך סוגריים עגולים (5 תווים ומעלה) להערות שוליים במערכת א׳',
            kw: 'הערות שוליים סוגריים עגולים המרה',
            run: () => { closeModal(); convertBracketsToFootnotes('round'); }
          },
          {
            title: 'המרת סוגריים [ ] להערות שוליים',
            desc: 'ממיר טקסט בתוך סוגריים מרובעים (4 תווים ומעלה) להערות שוליים במערכת א׳',
            kw: 'הערות שוליים סוגריים מרובעים המרה',
            run: () => { closeModal(); convertBracketsToFootnotes('square'); }
          },
          {
            title: 'המרת סוגריים { } להערות שוליים',
            desc: 'ממיר טקסט בתוך סוגריים מסולסלים (4 תווים ומעלה) להערות שוליים במערכת א׳',
            kw: 'הערות שוליים סוגריים מסולסלים המרה',
            run: () => { closeModal(); convertBracketsToFootnotes('curly'); }
          },
          {
            title: 'כל הערות א׳ ← ב׳',
            desc: 'מעביר את כל ההערות במערכת א׳ למערכת ב׳ וממספר מחדש',
            kw: 'החלפת הערות מערכת א ב העברה',
            run: () => { closeModal(); swapFootnoteSystem('a2b'); }
          },
          {
            title: 'כל הערות ב׳ ← א׳',
            desc: 'מעביר את כל ההערות במערכת ב׳ למערכת א׳ וממספר מחדש',
            kw: 'החלפת הערות מערכת ב א העברה',
            run: () => { closeModal(); swapFootnoteSystem('b2a'); }
          }
        ]
      },
      {
        id: 'emphasis',
        title: 'הדגשות ומספור',
        cards: [
          {
            title: 'הדגשת ד״ה עד נקודה',
            desc: 'מדגיש בתחילת כל פסקת גוף את הטקסט עד הנקודה הראשונה',
            kw: 'הדגשת דה דיבור המתחיל נקודה מודגש',
            run: () => { closeModal(); boldOpeningPhrase('dot'); }
          },
          {
            title: 'הדגשת ד״ה עד מקף / נקודתיים',
            desc: 'מדגיש בתחילת כל פסקת גוף את הטקסט עד מקף או נקודתיים',
            kw: 'הדגשת דה דיבור המתחיל מקף נקודתיים מודגש',
            run: () => { closeModal(); boldOpeningPhrase('dash'); }
          },
          {
            title: 'מספור סעיפים אוטומטי [א], [ב]',
            desc: 'מוסיף [א], [ב]... מודגש בתחילת כל פסקת גוף ומתאפס בכל כותרת 1',
            kw: 'מספור סעיפים אוטומטי אותיות א ב',
            run: () => { closeModal(); autoNumberSections(); }
          }
        ]
      },
      {
        id: 'indexes',
        title: 'מפתחות והפניות',
        cards: [
          {
            title: 'אחידות מראי מקומות',
            desc: 'מאחד צורות כתיבה וקיצורים של מראי מקומות בכל הספר',
            kw: 'אחידות מראי מקומות הפניות ציטוטים',
            run: () => delegateButtonClick('v25CitBtn')
          },
          {
            title: 'מפתח מקורות',
            desc: 'סורק את הספר ומפיק מפתח מקורות מסודר',
            kw: 'מפתח מקורות אינדקס',
            run: () => delegateButtonClick('v25SrcIdxBtn')
          },
          {
            title: 'מפתח ראשי תיבות',
            desc: 'מאתר ומפיק מפתח ראשי תיבות וקיצורים מהספר',
            kw: 'מפתח ראשי תיבות קיצורים אינדקס',
            run: () => delegateButtonClick('v25AbbrBtn')
          }
        ]
      },
      {
        id: 'print',
        title: 'דפוס וגרסאות',
        cards: [
          {
            title: 'בדיקה לפני דפוס',
            desc: 'בדיקת תקינות עמודים, שוליים, גופנים ותמונות לפני שליחה לדפוס',
            kw: 'בדיקה לפני דפוס preflight הדפסה',
            run: () => delegateButtonClick('v25PreflightBtn')
          },
          {
            title: 'שמירת גרסה בשם',
            desc: 'שומר נקודת שחזור בשם שניתן לחזור אליה בכל שלב',
            kw: 'שמירת גרסה בשם גיבוי',
            run: () => delegateButtonClick('v25SaveVerBtn')
          },
          {
            title: 'גרסאות',
            desc: 'צפייה בגרסאות שמורות ושחזור גרסה קודמת של הספר',
            kw: 'גרסאות שמורות שחזור היסטוריה',
            run: () => delegateButtonClick('v25VersBtn')
          }
        ]
      }
    ];

    bg.innerHTML =
      '<div class="v25-modal-card">' +
        '<div class="v25-modal-hd">' +
          '<h3 id="v27AutoTitle">✨ מרכז אוטומציה</h3>' +
          '<button type="button" class="btn" id="v27AutoClose" title="סגור (Esc)" aria-label="סגור">✕</button>' +
        '</div>' +
        '<div class="v27-search-bar">' +
          '<input type="search" id="v27AutoSearch" autocomplete="off" placeholder="🔍 חיפוש פעולה במרכז האוטומציה...">' +
        '</div>' +
        '<div class="v25-modal-bd" id="v27AutoBody"></div>' +
      '</div>';

    const body = bg.querySelector('#v27AutoBody');
    cachedFilterGroups = [];

    // Build the 5 card groups once
    cardGroups.forEach((grp) => {
      const sec = document.createElement('section');
      sec.className = 'v27-grp';
      sec.dataset.grp = grp.id;

      const h4 = document.createElement('h4');
      h4.className = 'v27-grp-title';
      h4.textContent = grp.title;
      sec.appendChild(h4);

      const grid = document.createElement('div');
      grid.className = 'v27-grid';
      const indexedCards = [];

      grp.cards.forEach((c) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'v27-card';
        const hay = [grp.title, c.title, c.desc, c.kw || ''].join(' ').toLowerCase();
        btn.innerHTML =
          '<span class="v27-card-t">' + esc(c.title) + '</span>' +
          '<span class="v27-card-d">' + esc(c.desc) + '</span>';
        btn.onclick = c.run;
        grid.appendChild(btn);
        indexedCards.push({ el: btn, hay });
      });

      sec.appendChild(grid);
      cachedFilterGroups.push({ el: sec, cards: indexedCards, hay: grp.title.toLowerCase() });

      // Inline results panel for Orphan Brackets inside "הגהה ותיקונים"
      if (grp.id === 'proof') {
        orphanPanelEl = document.createElement('div');
        orphanPanelEl.id = 'v27OrphanPanel';
        orphanPanelEl.className = 'v27-panel';
        orphanPanelEl.hidden = true;
        orphanPanelEl.innerHTML =
          '<div class="v27-panel-hd">' +
            '<span>תוצאות איתור סוגריים יתומים</span>' +
            '<button type="button" class="btn" id="v27OrphanClose" style="padding:2px 8px;font-size:12px">סגור</button>' +
          '</div>' +
          '<div id="v27OrphanList" class="v27-orphan-list"></div>';
        orphanListEl = orphanPanelEl.querySelector('#v27OrphanList');
        orphanPanelEl.querySelector('#v27OrphanClose').onclick = () => { orphanPanelEl.hidden = true; };
        sec.appendChild(orphanPanelEl);
      }

      body.appendChild(sec);
    });

    // Group 6: "קיצורי הקלדה"
    const acSec = document.createElement('section');
    acSec.className = 'v27-grp';
    acSec.dataset.grp = 'shortcuts';
    const acHay = 'קיצורי הקלדה זמן אמת החלפה אוטומטית רווח ראשי תיבות ייבוא ייצוא json';
    acSec.innerHTML =
      '<h4 class="v27-grp-title">קיצורי הקלדה</h4>' +
      '<div class="v27-panel" style="margin-top:0">' +
        '<p class="v27-ac-hint">בעת הקלדה בעמודי הספר או בתאי טבלה: הקלדת קיצור ולחיצה על רווח תחליף אותו אוטומטית בערך המלא.</p>' +
        '<div class="v27-ac-add">' +
          '<input type="text" id="v27AcFrom" placeholder="החלף (למשל: שוע)" autocomplete="off">' +
          '<input type="text" id="v27AcTo" placeholder="ב (למשל: שולחן ערוך)" autocomplete="off">' +
          '<button type="button" class="btn pri" id="v27AcAddBtn">+ הוסף</button>' +
        '</div>' +
        '<div class="v27-ac-list" id="v27AcList"></div>' +
        '<div class="v27-ac-tools">' +
          '<button type="button" class="btn" id="v27AcExport">ייצוא JSON</button>' +
          '<button type="button" class="btn" id="v27AcImport">ייבוא JSON</button>' +
          '<input type="file" id="v27AcFile" accept=".json,application/json" hidden>' +
        '</div>' +
      '</div>';

    acListEl = acSec.querySelector('#v27AcList');
    const acFromInp = acSec.querySelector('#v27AcFrom');
    const acToInp = acSec.querySelector('#v27AcTo');
    const acAddBtn = acSec.querySelector('#v27AcAddBtn');
    const acExportBtn = acSec.querySelector('#v27AcExport');
    const acImportBtn = acSec.querySelector('#v27AcImport');
    const acFileInp = acSec.querySelector('#v27AcFile');

    const handleAddAcRule = () => {
      const from = (acFromInp.value || '').trim();
      const to = (acToInp.value || '').trim();
      if (!from || !to) {
        sayMsg('יש למלא גם את הקיצור וגם את הטקסט החלופי');
        return;
      }
      if (/\s/.test(from)) {
        sayMsg('הקיצור צריך להיות מילה אחת ללא רווחים');
        return;
      }
      const existing = acRules.find((r) => r.from === from);
      if (existing) {
        existing.to = to;
      } else {
        acRules.push({ from, to });
      }
      saveAcRules(acRules);
      acFromInp.value = '';
      acToInp.value = '';
      renderAcRulesUI();
      sayMsg('נוסף קיצור ההקלדה «' + from + '» ← «' + to + '»');
    };

    acAddBtn.onclick = handleAddAcRule;
    acToInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddAcRule();
      }
    });

    acExportBtn.onclick = () => {
      try {
        const blob = new Blob([JSON.stringify(acRules, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'typing-shortcuts.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        sayMsg('קיצורי ההקלדה יוצאו לקובץ JSON');
      } catch (e) {
        sayMsg('שגיאה בייצוא קיצורי ההקלדה');
      }
    };

    acImportBtn.onclick = () => {
      acFileInp.value = '';
      acFileInp.click();
    };

    acFileInp.onchange = () => {
      const file = acFileInp.files && acFileInp.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          if (!Array.isArray(parsed)) throw new Error('bad format');
          const clean = [];
          const seen = new Set();
          parsed.forEach((item) => {
            if (!item || typeof item.from !== 'string' || typeof item.to !== 'string') return;
            const from = item.from.trim();
            const to = item.to.trim();
            if (!from || !to || /\s/.test(from) || seen.has(from)) return;
            seen.add(from);
            clean.push({ from, to });
          });
          if (!clean.length) {
            sayMsg('לא נמצאו קיצורים תקינים בקובץ');
            return;
          }
          acRules = clean;
          saveAcRules(acRules);
          renderAcRulesUI();
          sayMsg('יובאו ' + clean.length + ' קיצורי הקלדה');
        } catch (err) {
          sayMsg('קובץ JSON אינו תקין');
        }
      };
      reader.readAsText(file, 'utf-8');
    };

    renderAcRulesUI();
    cachedFilterGroups.push({ el: acSec, cards: [], hay: acHay });
    body.appendChild(acSec);

    // Group 7: "המרת סגנון"
    const styleSec = document.createElement('section');
    styleSec.className = 'v27-grp';
    styleSec.dataset.grp = 'style-convert';
    const styleHay = 'המרת סגנון גורפת בכל הספר החלפת סגנון פסקה כותרת ציטוט';
    const stOpts = (typeof ST !== 'undefined' ? ST : []).map(
      ([key, label]) => '<option value="' + esc(key) + '">' + esc(label) + '</option>'
    ).join('');
    styleSec.innerHTML =
      '<h4 class="v27-grp-title">המרת סגנון</h4>' +
      '<div class="v27-panel" style="margin-top:0">' +
        '<div class="v27-style-row">' +
          '<label>מ-<select id="v27StyleFrom">' + stOpts + '</select></label>' +
          '<label>אל-<select id="v27StyleTo">' + stOpts + '</select></label>' +
          '<button type="button" class="btn pri" id="v27StyleRunBtn" style="height:34px;padding:0 16px">המר הכל</button>' +
        '</div>' +
      '</div>';

    const styleFromSel = styleSec.querySelector('#v27StyleFrom');
    const styleToSel = styleSec.querySelector('#v27StyleTo');
    if (styleFromSel && styleToSel) {
      styleFromSel.value = 'quote';
      styleToSel.value = 'body';
    }
    styleSec.querySelector('#v27StyleRunBtn').onclick = () => {
      closeModal();
      convertStyleAll(styleFromSel.value, styleToSel.value);
    };
    cachedFilterGroups.push({ el: styleSec, cards: [], hay: styleHay });
    body.appendChild(styleSec);

    emptySearchEl = document.createElement('div');
    emptySearchEl.id = 'v27EmptySearch';
    emptySearchEl.className = 'v27-empty-search';
    emptySearchEl.hidden = true;
    emptySearchEl.textContent = 'לא נמצאו פעולות התואמות לחיפוש.';
    body.appendChild(emptySearchEl);

    // Debounced search (120ms)
    searchInputEl = bg.querySelector('#v27AutoSearch');
    searchInputEl.oninput = () => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        filterModalCards(searchInputEl.value);
      }, 120);
    };

    bg.querySelector('#v27AutoClose').onclick = closeModal;
    bg.addEventListener('click', (e) => {
      if (e.target === bg) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl && !modalEl.hidden) {
        e.preventDefault();
        closeModal();
      }
    });

    document.body.appendChild(bg);
    modalEl = bg;
    return bg;
  }

  function openModal() {
    if (!modalEl) buildModalOnce();
    modalEl.hidden = false;
    if (searchInputEl && searchInputEl.value) {
      clearTimeout(searchDebounceTimer);
      searchInputEl.value = '';
      filterModalCards('');
    }
    if (sigPanelEl && !sigPanelEl.hidden) {
      renderSignaturePanelContent(sigBodyEl);
    }
    if (searchInputEl) {
      try { searchInputEl.focus(); } catch (e) {}
    }
  }

  function closeModal() {
    if (modalEl) modalEl.hidden = true;
  }

  // ---------- Toolbar Button Placement ----------
  function ensureToolbarButton() {
    const addDiv = $('addDiv');
    const host = addDiv && addDiv.parentElement;
    if (!host) return;

    let btn = $('v27AutoBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'v27AutoBtn';
      btn.className = 'btn';
      btn.title = 'מרכז אוטומציה – הגהה, המרת סוגריים להערות, הדגשות, מספור, מפתחות וקיצורי הקלדה';
      btn.textContent = '✨ אוטומציה';
      btn.onclick = openModal;
    }

    const moreBtn = $('v25MoreToolsBtn');
    if (moreBtn && moreBtn.parentElement === host) {
      if (btn.parentElement !== host || btn.nextElementSibling !== moreBtn) {
        host.insertBefore(btn, moreBtn);
      }
    } else if (btn.parentElement !== host) {
      host.appendChild(btn);
    }
  }

  // ---------- Boot ----------
  ensureToolbarButton();
  initRealtimeTypingShortcuts();
  setTimeout(() => { ensureToolbarButton(); initRealtimeTypingShortcuts(); }, 100);
  setTimeout(() => { ensureToolbarButton(); initRealtimeTypingShortcuts(); }, 320);

  window.__v27AutoCenter = {
    open: openModal,
    close: closeModal,
    scanOrphanBrackets
  };
})();
