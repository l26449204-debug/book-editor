if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 14. ADVANCED SEARCH & REPLACE (Ctrl+H + Toolbar + Cleanup Presets)
  // ========================================================================
  (function initSearchReplaceV25() {
    if (window.__v25FindInit) return;
    window.__v25FindInit = true;

    const MAX_MATCHES = 5000;
    const HEB_RE = /[\u0590-\u05FF0-9A-Za-z_]/;

    function isWordBoundary(str, idx, isEnd) {
      const ch = isEnd ? str[idx] : str[idx - 1];
      if (!ch) return true;
      return !HEB_RE.test(ch);
    }

    function buildSearchRegex(query, opts) {
      const q = String(query || '');
      if (!q) return { error: 'יש להזין טקסט לחיפוש' };
      const flags = opts.matchCase ? 'g' : 'gi';
      if (opts.useRegex) {
        // Basic nested-quantifier ReDoS safety check
        if (/(\([^)]*[+*][^)]*\))[+*]/.test(q)) {
          return { error: 'ביטוי רגולרי מורכב מדי (חשש ללולאה ארוכה — ReDoS)' };
        }
        try {
          return { re: new RegExp(q, flags) };
        } catch (e) {
          return { error: 'ביטוי רגולרי לא תקין: ' + (e && e.message ? e.message : 'שגיאת תחביר') };
        }
      }
      const escaped = q.replace(/[.*+?^{}$()|[\]\\]/g, '\\$&');
      return { re: new RegExp(escaped, flags) };
    }

    function collectSafeTextNodes(root, selOnly) {
      const nodes = [];
      let selRange = null;
      if (selOnly) {
        try {
          const sel = window.getSelection();
          if (sel && sel.rangeCount && !sel.isCollapsed && root.contains(sel.getRangeAt(0).commonAncestorContainer)) {
            selRange = sel.getRangeAt(0);
          }
        } catch (_) {}
        if (!selRange) return nodes;
      }
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          if (!n.nodeValue) return NodeFilter.FILTER_REJECT;
          let p = n.parentElement;
          while (p && p !== root) {
            const tag = p.tagName;
            if (tag === 'SUP' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'IMG' || p.classList.contains('fnref')) {
              return NodeFilter.FILTER_REJECT;
            }
            p = p.parentElement;
          }
          if (selRange) {
            try {
              if (!selRange.intersectsNode(n)) return NodeFilter.FILTER_REJECT;
            } catch (_) {}
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      let cur;
      while ((cur = tw.nextNode())) nodes.push(cur);
      return nodes;
    }

    function findAllMatches(root, query, opts) {
      const built = buildSearchRegex(query, opts);
      if (built.error) return { error: built.error, matches: [] };
      const re = built.re;
      const tNodes = collectSafeTextNodes(root, !!opts.selOnly);
      const matches = [];
      const t0 = Date.now();
      for (let i = 0; i < tNodes.length; i++) {
        if (Date.now() - t0 > 450) {
          return { error: 'החיפוש נעצר מטעמי בטיחות (ביטוי איטי מדי)', matches };
        }
        const n = tNodes[i];
        const s = n.nodeValue || '';
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(s)) !== null) {
          if (m[0].length === 0) { re.lastIndex++; continue; }
          if (opts.wholeWord) {
            if (!isWordBoundary(s, m.index, false) || !isWordBoundary(s, m.index + m[0].length, true)) {
              continue;
            }
          }
          matches.push({ node: n, start: m.index, end: m.index + m[0].length, text: m[0] });
          if (matches.length >= MAX_MATCHES) break;
        }
        if (matches.length >= MAX_MATCHES) break;
      }
      return { matches, truncated: matches.length >= MAX_MATCHES };
    }

    // Safe Hebrew quotes / punctuation cleanup helper (pure string function, also exposed for tests)
    function applyCleanupPresetText(text, preset) {
      let s = String(text || '');
      if (preset === 'spaces') {
        return s.replace(/[ \t]{2,}/g, ' ');
      }
      if (preset === 'quotes') {
        // Straight " inside a Hebrew word (acronym: רמב"ם, ע"א) -> gershayim ״
        s = s.replace(/([\u0590-\u05FF])"([\u0590-\u05FF])/g, '$1״$2');
        // Straight ' after a Hebrew letter (ר', א', גמ') -> geresh ׳
        s = s.replace(/([\u0590-\u05FF])'(?![\u0590-\u05FF])/g, '$1׳');
        // Remaining paired straight quotes around Hebrew -> ״...״
        s = s.replace(/"([^"\n]{1,120})"/g, '״$1״');
        return s;
      }
      if (preset === 'dash') {
        return s.replace(/(\s)-(\s)/g, '$1–$2').replace(/--/g, '–');
      }
      if (preset === 'ellipsis') {
        return s.replace(/\.{3}/g, '…');
      }
      if (preset === 'punctspace') {
        return s.replace(/ +([,.;:!?])/g, '$1');
      }
      return s;
    }

    window.__v25SearchHelpers = { buildSearchRegex, applyCleanupPresetText, findAllMatches };

    function flashParagraph(pEl) {
      if (!pEl) return;
      const idx = [...ed.children].indexOf(pEl);
      const pvP = idx >= 0 ? document.querySelector('#pages .mc p[data-i="' + idx + '"]') : null;
      const target = pvP || pEl;
      try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
      [pEl, pvP].forEach((el) => {
        if (!el) return;
        el.classList.remove('v25-jump-hl');
        void el.offsetWidth;
        el.classList.add('v25-jump-hl');
        setTimeout(() => el.classList.remove('v25-jump-hl'), 1800);
      });
    }
    window.__v25FlashParagraph = flashParagraph;

    // Create dialog once
    const dlg = document.createElement('div');
    dlg.id = 'v25FindDlg';
    dlg.hidden = true;
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-label', 'חיפוש והחלפה מתקדם');
    dlg.innerHTML =
      '<div class="v25-fd-hd"><span>🔍 חיפוש והחלפה מתקדם</span><button type="button" class="btn" id="v25FdClose" style="padding:2px 8px">✕</button></div>' +
      '<div class="v25-fd-bd">' +
        '<div class="v25-fd-row"><input id="v25FdQ" type="text" placeholder="חפש…" dir="rtl"><button type="button" class="btn" id="v25FdPrev" title="הקודם">▲</button><button type="button" class="btn" id="v25FdNext" title="הבא">▼</button></div>' +
        '<div class="v25-fd-row"><input id="v25FdR" type="text" placeholder="החלף ב…" dir="rtl"><button type="button" class="btn" id="v25FdRep">החלף</button><button type="button" class="btn pri" id="v25FdRepAll">החלף הכול</button></div>' +
        '<div class="v25-fd-opts">' +
          '<label><input type="checkbox" id="v25FdRe"> ביטוי רגולרי (RegExp)</label>' +
          '<label><input type="checkbox" id="v25FdCase"> התאם אותיות</label>' +
          '<label><input type="checkbox" id="v25FdWord"> מילים שלמות</label>' +
          '<label><input type="checkbox" id="v25FdSel"> בטקסט המסומן בלבד</label>' +
        '</div>' +
        '<div id="v25FdStat" class="v25-fd-stat">הזינו מילה או ביטוי לחיפוש</div>' +
        '<div class="v25-fd-presets">' +
          '<div style="font-size:.78rem;font-weight:700;color:#475569;margin-bottom:5px">ערכות ניקוי מהיר בלחיצה (פעולת ביטול אחת):</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:4px">' +
            '<button type="button" class="btn" data-preset="spaces">רווחים כפולים</button>' +
            '<button type="button" class="btn" data-preset="lines">שורות ריקות כפולות</button>' +
            '<button type="button" class="btn" data-preset="quotes">מירכאות וגרשיים עבריים (״ ׳)</button>' +
            '<button type="button" class="btn" data-preset="dash">מקף קו מפריד (–)</button>' +
            '<button type="button" class="btn" data-preset="ellipsis">שלוש נקודות (…)</button>' +
            '<button type="button" class="btn" data-preset="punctspace">רווח לפני פיסוק</button>' +
          '</div>' +
        '</div>' +
        '<div class="v25-fd-presets">' +
          '<div style="font-size:.78rem;font-weight:700;color:#475569;margin-bottom:5px">עיצוב אוטומטי לסוגריים ( ) או [ ]:</div>' +
          '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">' +
            '<select id="v25FdBrType" style="font-size:.8rem;padding:3px 6px"><option value="paren">סוגריים עגולים ( )</option><option value="bracket">סוגריים מרובעים [ ]</option></select>' +
            '<select id="v25FdBrSty" style="font-size:.8rem;padding:3px 6px"><option value="small">אות קטנה (u)</option><option value="italic">נטוי (i)</option><option value="bold">מודגש (b)</option></select>' +
            '<button type="button" class="btn" id="v25FdBrGo">החל על סוגריים</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dlg);

    let lastMatches = [];
    let curIdx = -1;

    function getOpts() {
      return {
        useRegex: $('v25FdRe').checked,
        matchCase: $('v25FdCase').checked,
        wholeWord: $('v25FdWord').checked,
        selOnly: $('v25FdSel').checked
      };
    }

    function runScan(keepIdx) {
      if (window._flushLiveEdit) window._flushLiveEdit();
      const q = $('v25FdQ').value;
      const st = $('v25FdStat');
      st.classList.remove('err');
      if (!q) {
        lastMatches = [];
        curIdx = -1;
        st.textContent = 'הזינו מילה או ביטוי לחיפוש';
        return;
      }
      const res = findAllMatches(ed, q, getOpts());
      if (res.error) {
        lastMatches = [];
        curIdx = -1;
        st.textContent = res.error;
        st.classList.add('err');
        return;
      }
      lastMatches = res.matches;
      if (!lastMatches.length) {
        curIdx = -1;
        st.textContent = 'לא נמצאו התאמות';
      } else {
        curIdx = keepIdx && curIdx >= 0 && curIdx < lastMatches.length ? curIdx : 0;
        st.textContent = 'תוצאה ' + (curIdx + 1) + ' מתוך ' + lastMatches.length + (res.truncated ? ' (הוגבל ל-' + MAX_MATCHES + ')' : '');
      }
    }

    function jumpToCurrent() {
      if (curIdx < 0 || curIdx >= lastMatches.length) return;
      const m = lastMatches[curIdx];
      const p = m.node.parentElement ? m.node.parentElement.closest('p') : null;
      flashParagraph(p);
      $('v25FdStat').textContent = 'תוצאה ' + (curIdx + 1) + ' מתוך ' + lastMatches.length;
    }

    $('v25FdClose').onclick = () => { dlg.hidden = true; };
    $('v25FdQ').oninput = () => runScan(false);
    ['v25FdRe', 'v25FdCase', 'v25FdWord', 'v25FdSel'].forEach((id) => {
      $(id).onchange = () => runScan(false);
    });
    $('v25FdNext').onclick = () => {
      if (!lastMatches.length) runScan(false);
      if (!lastMatches.length) return;
      curIdx = (curIdx + 1) % lastMatches.length;
      jumpToCurrent();
    };
    $('v25FdPrev').onclick = () => {
      if (!lastMatches.length) runScan(false);
      if (!lastMatches.length) return;
      curIdx = (curIdx - 1 + lastMatches.length) % lastMatches.length;
      jumpToCurrent();
    };
    $('v25FdRep').onclick = () => {
      if (curIdx < 0 || curIdx >= lastMatches.length) runScan(false);
      if (curIdx < 0 || curIdx >= lastMatches.length) return;
      const m = lastMatches[curIdx];
      const rep = $('v25FdR').value;
      commit();
      const v = m.node.nodeValue || '';
      const built = buildSearchRegex($('v25FdQ').value, getOpts());
      const out = built.re && getOpts().useRegex ? m.text.replace(new RegExp(built.re.source, getOpts().matchCase ? '' : 'i'), rep) : rep;
      m.node.nodeValue = v.slice(0, m.start) + out + v.slice(m.end);
      commit();
      sched();
      runScan(true);
      say('הוחלף מופע אחד');
    };
    $('v25FdRepAll').onclick = () => {
      runScan(false);
      if (!lastMatches.length) return;
      const rep = $('v25FdR').value;
      const opts = getOpts();
      const built = buildSearchRegex($('v25FdQ').value, opts);
      if (built.error) return;
      commit();
      let count = 0;
      // Apply from end to start per text node so offsets stay exact!
      const byNode = new Map();
      lastMatches.forEach((m) => {
        if (!byNode.has(m.node)) byNode.set(m.node, []);
        byNode.get(m.node).push(m);
      });
      const singleRe = opts.useRegex ? new RegExp(built.re.source, opts.matchCase ? '' : 'i') : null;
      byNode.forEach((arr, node) => {
        let val = node.nodeValue || '';
        for (let i = arr.length - 1; i >= 0; i--) {
          const m = arr[i];
          const out = singleRe ? m.text.replace(singleRe, rep) : rep;
          val = val.slice(0, m.start) + out + val.slice(m.end);
          count++;
        }
        node.nodeValue = val;
      });
      commit();
      sched();
      runScan(false);
      say('הוחלפו ' + count + ' מופעים');
    };

    dlg.querySelectorAll('button[data-preset]').forEach((btn) => {
      btn.onclick = () => {
        if (window._flushLiveEdit) window._flushLiveEdit();
        const preset = btn.getAttribute('data-preset');
        commit();
        let changes = 0;
        if (preset === 'lines') {
          const ps = [...ed.children];
          let prevEmpty = false;
          for (let i = 0; i < ps.length; i++) {
            const p = ps[i];
            const isEmpty = p.tagName === 'P' && !p.textContent.trim() && !p.querySelector('img,sup') && !p.classList.contains('s-sep') && !p.classList.contains('s-pb');
            if (isEmpty && prevEmpty) {
              p.remove();
              changes++;
            } else {
              prevEmpty = isEmpty;
            }
          }
        } else {
          const tNodes = collectSafeTextNodes(ed, $('v25FdSel').checked);
          tNodes.forEach((n) => {
            const before = n.nodeValue || '';
            const after = applyCleanupPresetText(before, preset);
            if (after !== before) {
              n.nodeValue = after;
              changes++;
            }
          });
        }
        commit();
        sched();
        say(changes ? 'בוצע ניקוי (' + changes + ' שינויים)' : 'לא נמצא מה לתקן');
      };
    });

    $('v25FdBrGo').onclick = () => {
      if (window._flushLiveEdit) window._flushLiveEdit();
      const brType = $('v25FdBrType').value;
      const sty = $('v25FdBrSty').value;
      const tag = sty === 'bold' ? 'b' : sty === 'italic' ? 'i' : 'u';
      const re = brType === 'bracket' ? /\[[^\[\]\n]{1,200}\]/g : /\([^()\n]{1,200}\)/g;
      const tNodes = collectSafeTextNodes(ed, $('v25FdSel').checked);
      commit();
      let cnt = 0;
      tNodes.forEach((n) => {
        const s = n.nodeValue || '';
        re.lastIndex = 0;
        if (!re.test(s)) return;
        re.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let last = 0, m;
        while ((m = re.exec(s)) !== null) {
          if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
          const el = document.createElement(tag);
          el.textContent = m[0];
          frag.appendChild(el);
          last = m.index + m[0].length;
          cnt++;
        }
        if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
        if (n.parentNode) n.parentNode.replaceChild(frag, n);
      });
      commit();
      sched();
      say(cnt ? 'עוצבו ' + cnt + ' קטעים בסוגריים' : 'לא נמצאו סוגריים מתאימים');
    };

    function openFindDlg() {
      dlg.hidden = false;
      $('v25FdQ').focus();
      $('v25FdQ').select();
      runScan(false);
    }
    window.__v25OpenFind = openFindDlg;

    // Global Ctrl+H shortcut
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'h' || e.key === 'H' || e.key === 'י')) {
        e.preventDefault();
        openFindDlg();
      } else if (e.key === 'Escape' && !dlg.hidden) {
        dlg.hidden = true;
      }
    });

    // Inject toolbar button (direct onclick ONLY — never in $('tb').onclick!)
    setTimeout(() => {
      const host = $('addDiv') && $('addDiv').parentElement;
      if (host && !$('v25FindBtn')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn';
        btn.id = 'v25FindBtn';
        btn.title = 'חיפוש והחלפה מתקדם (Ctrl+H)';
        btn.textContent = '🔍 חיפוש והחלפה';
        btn.onclick = openFindDlg;
        host.appendChild(btn);
      }
    }, 80);
  })();

}
