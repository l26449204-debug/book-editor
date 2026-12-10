if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 16. PHASE B + PRINT CONTROLS:
  //     Mirror Margins, Signature Calculator, Paragraph Formatting + Keep
  //     Options + Book Sections, Numbered Lists, Spread View, Dynamic Running
  //     Headers UI, Endnotes UI, TOC Extra Options UI, Pure Black Print
  // ========================================================================
  (function initPhaseBAndPrintControlsV25() {
    if (window.__v25PhaseBInit) return;
    window.__v25PhaseBInit = true;

    // 16A. Pure Black for Print (#000000 in print/PDF ONLY — zero screen change!)
    function isDarkGrayColor(rgbStr) {
      const m = String(rgbStr || '').match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
      if (!m) return false;
      const r = +m[1], g = +m[2], b = +m[3];
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      return max <= 90 && (max - min) <= 18;
    }
    function tagDarkNodesForPrint() {
      if (!S.pureBlackPrint) return;
      document.querySelectorAll('#pages .page *').forEach((el) => {
        if (el.tagName === 'IMG' || el.tagName === 'SVG' || el.closest('svg')) return;
        try {
          const col = getComputedStyle(el).color;
          if (isDarkGrayColor(col)) el.setAttribute('data-v25-dark', '1');
        } catch (_) {}
      });
    }
    function untagDarkNodesAfterPrint() {
      document.querySelectorAll('[data-v25-dark="1"]').forEach((el) => el.removeAttribute('data-v25-dark'));
    }
    window.addEventListener('beforeprint', tagDarkNodesForPrint);
    window.addEventListener('afterprint', untagDarkNodesAfterPrint);
    if (typeof window.doPrint === 'function' && !window.doPrint.__v25PBWrapped) {
      const _origPrint = window.doPrint;
      const wrappedPrint = async function doPrintV25() {
        tagDarkNodesForPrint();
        try { return await _origPrint.apply(this, arguments); }
        finally { setTimeout(untagDarkNodesAfterPrint, 600); }
      };
      wrappedPrint.__v25PBWrapped = true;
      window.doPrint = wrappedPrint;
    }

    // 16B. Paragraph Formatting + Keep Options + Book Sections + TOC Hide Modal
    const pDlg = document.createElement('div');
    pDlg.id = 'v25ParaFmtDlg';
    pDlg.hidden = true;
    pDlg.setAttribute('role', 'dialog');
    pDlg.setAttribute('aria-label', 'עיצוב פסקה, הצמדה ומקטע');
    pDlg.innerHTML =
      '<div class="v25-modal-card">' +
        '<div class="v25-modal-hd"><span>¶ עיצוב פסקה, הצמדה ומקטע</span><button type="button" class="btn" id="v25PfClose2">✕</button></div>' +
        '<div class="v25-modal-bd">' +
          '<div class="v25-box">' +
            '<h4>מרווחי הפסקה הנבחרת</h4>' +
            '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:10px">' +
              '<label class="f" style="font-size:.82rem;margin:0">רווח מלמעלה (נק׳)<input id="v25PmtInp" type="number" min="0" max="80" step="0.5" placeholder="ברירת מחדל"></label>' +
              '<label class="f" style="font-size:.82rem;margin:0">רווח מלמטה (נק׳)<input id="v25PmbInp" type="number" min="0" max="80" step="0.5" placeholder="ברירת מחדל"></label>' +
              '<label class="f" style="font-size:.82rem;margin:0">רווח בין השורות (נק׳)<input id="v25PlhInp" type="number" min="5" max="40" step="0.5" placeholder="ברירת מחדל"></label>' +
            '</div>' +
            '<div style="font-size:.82rem;font-weight:700;color:#334155;margin:2px 0 6px">הצרה והרחבה של הפסקה הנבחרת (לשורה אחת לפה או לשם)</div>' +
            '<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.84rem;margin-bottom:6px"><span>מרווח בין אותיות: <b id="v25LsVal">0</b>em</span><input id="v25LsRng" type="range" min="-0.05" max="0.05" step="0.005" value="0" style="width:200px"></label>' +
            '<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.84rem;margin-bottom:6px"><span>מרווח בין מילים: <b id="v25WsVal">0</b>em</span><input id="v25WsRng" type="range" min="-0.05" max="0.05" step="0.005" value="0" style="width:200px"></label>' +
            '<button type="button" class="btn" id="v25SpReset" style="font-size:.8rem">אפס מרווחים לפסקה</button>' +
          '</div>' +
          '<div class="v25-box">' +
            '<h4>הצמדה ושליטה בשורות יתומות ואלמנות</h4>' +
            '<label class="chk" style="display:block;margin-bottom:5px"><input type="checkbox" id="v25KnChk"> הצמד לפסקה הבאה (הפסקה הנוכחית)</label>' +
            '<label class="chk" style="display:block;margin-bottom:5px"><input type="checkbox" id="v25KtChk"> אל תפצל את הפסקה בין עמודים (הפסקה הנוכחית)</label>' +
            '<label class="chk" style="display:block;margin-bottom:5px"><input type="checkbox" id="v25WoChk"> מנע שורה בודדת בראש או בתחתית עמוד (כל הספר — לפחות 2 שורות)</label>' +
            '<label class="chk" style="display:block"><input type="checkbox" id="v25KhChk"> הצמד כותרות (כותרת 1 ו-2) לפסקה שאחריהן</label>' +
          '</div>' +
          '<div class="v25-box" id="v25TocHideBox" hidden>' +
            '<h4>תוכן עניינים (לכותרת הנוכחית)</h4>' +
            '<label class="chk" style="display:block"><input type="checkbox" id="v25TocHideChk"> הסתר כותרת זו מתוכן העניינים</label>' +
          '</div>' +
          '<div class="v25-box" id="v25SecBox" hidden>' +
            '<h4>מקטע ספר חדש (לכותרת 1 הנוכחית)</h4>' +
            '<label class="chk" style="display:block;margin-bottom:6px"><input type="checkbox" id="v25SecNewChk"> התחלת מקטע חדש (מתחיל עמוד ומספור מחדש)</label>' +
            '<div id="v25SecOpts" hidden style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px">' +
              '<label class="f" style="font-size:.82rem">פורמט מספור במקטע<select id="v25SecFmt"><option value="he">אותיות עבריות (א׳, ב׳…)</option><option value="dig">ספרות רגילות (1, 2…)</option><option value="rom">ספרות רומיות (i, ii…)</option></select></label>' +
              '<label class="f" style="font-size:.82rem">מספר התחלה<input id="v25SecStart" type="number" min="1" max="999" value="1"></label>' +
              '<label class="chk" style="grid-column:1/-1;font-size:.82rem"><input type="checkbox" id="v25SecHideDiv" checked> הסתר כותרת רצה בעמוד פתיחת המקטע</label>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="v25-modal-ft"><span style="font-size:.78rem;color:#64748b">השינויים חלים על הפסקאות המסומנות ונשמרים בפרויקט.</span><div style="display:flex;gap:6px"><button type="button" class="btn" id="v25PfCancel">ביטול</button><button type="button" class="btn pri" id="v25PfApply">החל</button></div></div>' +
      '</div>';
    document.body.appendChild(pDlg);

    let activeBlocks = [];
    let activeFnCtx = null;
    function openParaFmtDlg() {
      activeFnCtx = null;
      const cvFn = (typeof CV_EL !== 'undefined' && CV_EL && document.body.contains(CV_EL) && CV_EL.dataset && (CV_EL.dataset.cv === 'fna' || CV_EL.dataset.cv === 'fnb')) ? CV_EL : null;
      if (cvFn) {
        const fnPs = [...cvFn.querySelectorAll('.fn-p')];
        const sel = window.getSelection();
        let rng = (sel && sel.rangeCount && cvFn.contains(sel.anchorNode)) ? sel.getRangeAt(0) : null;
        if (!rng && typeof CV_RANGE !== 'undefined' && CV_RANGE && cvFn.contains(CV_RANGE.commonAncestorContainer)) rng = CV_RANGE;
        let hitPs = [];
        if (rng && fnPs.length) {
          hitPs = fnPs.filter((fp) => { try { return rng.intersectsNode(fp); } catch (_) { return false; } });
          if (!hitPs.length) {
            const anc = rng.startContainer.nodeType === 1 ? rng.startContainer : rng.startContainer.parentElement;
            const fpAnc = anc && anc.closest ? anc.closest('.fn-p') : null;
            if (fpAnc && cvFn.contains(fpAnc)) hitPs = [fpAnc];
          }
        }
        if (!hitPs.length && fnPs.length) hitPs = [fnPs[0]];
        let savedOff = 0;
        try {
          if (rng) {
            const cmp = document.createRange();
            cmp.selectNodeContents(cvFn);
            cmp.setEnd(rng.startContainer, rng.startOffset);
            const tw = document.createTreeWalker(cvFn, NodeFilter.SHOW_TEXT);
            let nd;
            while ((nd = tw.nextNode())) {
              if (nd.parentElement && nd.parentElement.closest('.fnno,[contenteditable="false"]')) continue;
              if (nd === rng.startContainer) { savedOff += Math.min(rng.startOffset, nd.data.length); break; }
              if (cmp.comparePoint(nd, 0) > 0) break;
              if (cmp.comparePoint(nd, nd.data.length) <= 0) savedOff += nd.data.length;
            }
          }
        } catch (_) {}
        activeFnCtx = { el: cvFn, k: cvFn.dataset.cv, idx: +(cvFn.dataset.cvIdx || 0), off: savedOff };
        activeBlocks = hitPs;
        const fp0 = activeBlocks[0];
        const isB = activeFnCtx.k === 'fnb';
        const baseFnSz = Math.max(5, parseFloat(isB ? (S.fnbSz || S.fnsz) : S.fnsz) || 7.5);
        $('v25PmtInp').value = fp0 && fp0.hasAttribute('data-mt') ? (fp0.getAttribute('data-mt') || '') : '';
        $('v25PmtInp').placeholder = String(parseFloat((isB ? S.fnbParaGap : S.fnParaGap) ?? 1.2) || 0);
        $('v25PmbInp').value = fp0 && fp0.hasAttribute('data-mb') ? (fp0.getAttribute('data-mb') || '') : '';
        $('v25PmbInp').placeholder = '0';
        $('v25PlhInp').value = fp0 && fp0.hasAttribute('data-lh') ? (fp0.getAttribute('data-lh') || '') : '';
        $('v25PlhInp').placeholder = String(Math.round(baseFnSz * 1.32 * 10) / 10);
        $('v25LsRng').value = '0'; $('v25LsVal').textContent = '0';
        $('v25WsRng').value = '0'; $('v25WsVal').textContent = '0';
        $('v25KnChk').checked = false;
        $('v25KtChk').checked = false;
        $('v25WoChk').checked = !!S.keepWidowsOrphans;
        $('v25KhChk').checked = !!S.keepHeadingsNext;
        $('v25TocHideBox').hidden = true;
        $('v25SecBox').hidden = true;
        pDlg.hidden = false;
        return;
      }
      if (window._flushLiveEdit) window._flushLiveEdit();
      activeBlocks = typeof blocks === 'function' ? blocks() : [];
      if (!activeBlocks.length && ed.firstElementChild) activeBlocks = [ed.firstElementChild];
      const p0 = activeBlocks[0];
      const pmt = p0 && p0.hasAttribute('data-pmt') ? (p0.getAttribute('data-pmt') || '') : '';
      const pmb = p0 && p0.hasAttribute('data-pmb') ? (p0.getAttribute('data-pmb') || '') : '';
      const plh = p0 && p0.hasAttribute('data-plh') ? (p0.getAttribute('data-plh') || '') : '';
      $('v25PmtInp').value = pmt;
      $('v25PmtInp').placeholder = S.pmt != null && S.pmt !== '' ? String(S.pmt) : '0';
      $('v25PmbInp').value = pmb;
      $('v25PmbInp').placeholder = S.pmb != null && S.pmb !== '' ? String(S.pmb) : '5.7';
      $('v25PlhInp').value = plh;
      $('v25PlhInp').placeholder = String(+S.bl || 17);
      const ls = p0 ? (parseFloat(p0.getAttribute('data-ls') || '0') || 0) : 0;
      const ws = p0 ? (parseFloat(p0.getAttribute('data-ws') || '0') || 0) : 0;
      $('v25LsRng').value = String(ls);
      $('v25LsVal').textContent = String(ls);
      $('v25WsRng').value = String(ws);
      $('v25WsVal').textContent = String(ws);
      $('v25KnChk').checked = !!(p0 && p0.getAttribute('data-kn') === '1');
      $('v25KtChk').checked = !!(p0 && p0.getAttribute('data-kt') === '1');
      $('v25WoChk').checked = !!S.keepWidowsOrphans;
      $('v25KhChk').checked = !!S.keepHeadingsNext;

      const isH = p0 && (p0.classList.contains('s-title') || p0.classList.contains('s-sub') || p0.classList.contains('s-h3'));
      $('v25TocHideBox').hidden = !isH;
      if (isH) $('v25TocHideChk').checked = p0.getAttribute('data-toc-hide') === '1';

      const isH1 = p0 && p0.classList.contains('s-title');
      $('v25SecBox').hidden = !isH1;
      if (isH1) {
        const sn = p0.getAttribute('data-sec-new') === '1';
        $('v25SecNewChk').checked = sn;
        $('v25SecOpts').hidden = !sn;
        $('v25SecFmt').value = p0.getAttribute('data-sec-fmt') || S.nt || 'he';
        $('v25SecStart').value = p0.getAttribute('data-sec-start') || '1';
        $('v25SecHideDiv').checked = p0.getAttribute('data-sec-hide-div') !== '0';
      }
      pDlg.hidden = false;
    }

    $('v25LsRng').oninput = () => { $('v25LsVal').textContent = $('v25LsRng').value; };
    $('v25WsRng').oninput = () => { $('v25WsVal').textContent = $('v25WsRng').value; };
    $('v25SpReset').onclick = () => {
      $('v25PmtInp').value = '';
      $('v25PmbInp').value = '';
      $('v25PlhInp').value = '';
      $('v25LsRng').value = '0'; $('v25LsVal').textContent = '0';
      $('v25WsRng').value = '0'; $('v25WsVal').textContent = '0';
    };
    $('v25SecNewChk').onchange = () => { $('v25SecOpts').hidden = !$('v25SecNewChk').checked; };
    $('v25PfClose2').onclick = $('v25PfCancel').onclick = () => { pDlg.hidden = true; };
    $('v25PfApply').onclick = () => {
      commit();
      const pmtRaw = $('v25PmtInp').value.trim();
      const pmbRaw = $('v25PmbInp').value.trim();
      const plhRaw = $('v25PlhInp').value.trim();
      const pmtVal = pmtRaw !== '' && Number.isFinite(parseFloat(pmtRaw)) ? Math.max(0, Math.min(80, Math.round(parseFloat(pmtRaw) * 100) / 100)) : null;
      const pmbVal = pmbRaw !== '' && Number.isFinite(parseFloat(pmbRaw)) ? Math.max(0, Math.min(80, Math.round(parseFloat(pmbRaw) * 100) / 100)) : null;
      const plhVal = plhRaw !== '' && Number.isFinite(parseFloat(plhRaw)) ? Math.max(activeFnCtx ? 5 : 9, Math.min(40, Math.round(parseFloat(plhRaw) * 100) / 100)) : null;
      if (activeFnCtx && activeFnCtx.el && document.body.contains(activeFnCtx.el)) {
        activeBlocks.forEach((p) => {
          p.removeAttribute('data-fn-bal-mt');
          if (pmtVal !== null) { p.setAttribute('data-mt', String(pmtVal)); p.style.marginTop = pmtVal + 'pt'; p.classList.remove('fn-p-inline0'); } else { p.removeAttribute('data-mt'); p.style.marginTop = ''; }
          if (pmbVal !== null) { p.setAttribute('data-mb', String(pmbVal)); p.style.marginBottom = pmbVal + 'pt'; p.classList.remove('fn-p-inline0'); } else { p.removeAttribute('data-mb'); p.style.marginBottom = ''; }
          if (plhVal !== null) { p.setAttribute('data-lh', String(plhVal)); p.style.lineHeight = plhVal + 'pt'; } else { p.removeAttribute('data-lh'); p.style.lineHeight = ''; }
        });
        if (typeof cvSetLine === 'function') cvSetLine(activeFnCtx.k, activeFnCtx.idx, activeFnCtx.el.innerHTML);
        commit();
        try { localStorage.setItem('bk3', JSON.stringify({ S, html: ed.innerHTML })); } catch (e) {}
        const wasLive = activeFnCtx.el.classList.contains('liveedit');
        if (wasLive && typeof window._cancelCvEdit === 'function') window._cancelCvEdit();
        if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
        else if (typeof render === 'function') render();
        if (wasLive && typeof window._reopenFnCv === 'function') window._reopenFnCv(activeFnCtx.k, activeFnCtx.idx, activeFnCtx.off, true);
        pDlg.hidden = true;
        activeFnCtx = null;
        say('עודכן עיצוב הפסקה בהערת השוליים');
        return;
      }
      const ls = parseFloat($('v25LsRng').value) || 0;
      const ws = parseFloat($('v25WsRng').value) || 0;
      const kn = $('v25KnChk').checked;
      const kt = $('v25KtChk').checked;
      S.keepWidowsOrphans = $('v25WoChk').checked;
      S.keepHeadingsNext = $('v25KhChk').checked;
      activeBlocks.forEach((p) => {
        if (pmtVal !== null) { p.setAttribute('data-pmt', String(pmtVal)); p.style.marginTop = pmtVal + 'pt'; } else { p.removeAttribute('data-pmt'); p.style.marginTop = ''; }
        if (pmbVal !== null) { p.setAttribute('data-pmb', String(pmbVal)); p.style.marginBottom = pmbVal + 'pt'; } else { p.removeAttribute('data-pmb'); p.style.marginBottom = ''; }
        if (plhVal !== null) { p.setAttribute('data-plh', String(plhVal)); p.style.lineHeight = plhVal + 'pt'; } else { p.removeAttribute('data-plh'); p.style.lineHeight = ''; }
        if (Math.abs(ls) > 0.0001) { p.setAttribute('data-ls', String(ls)); p.style.letterSpacing = ls + 'em'; } else { p.removeAttribute('data-ls'); p.style.letterSpacing = ''; }
        if (Math.abs(ws) > 0.0001) { p.setAttribute('data-ws', String(ws)); p.style.wordSpacing = ws + 'em'; } else { p.removeAttribute('data-ws'); p.style.wordSpacing = ''; }
        if (kn) p.setAttribute('data-kn', '1'); else p.removeAttribute('data-kn');
        if (kt) p.setAttribute('data-kt', '1'); else p.removeAttribute('data-kt');
        if (p.classList.contains('s-title') || p.classList.contains('s-sub') || p.classList.contains('s-h3')) {
          if ($('v25TocHideChk').checked) p.setAttribute('data-toc-hide', '1'); else p.removeAttribute('data-toc-hide');
        }
        if (p.classList.contains('s-title')) {
          if ($('v25SecNewChk').checked) {
            p.setAttribute('data-sec-new', '1');
            p.setAttribute('data-sec-fmt', $('v25SecFmt').value || 'he');
            p.setAttribute('data-sec-start', String(Math.max(1, parseInt($('v25SecStart').value || '1', 10) || 1)));
            p.setAttribute('data-sec-hide-div', $('v25SecHideDiv').checked ? '1' : '0');
          } else {
            p.removeAttribute('data-sec-new');
            p.removeAttribute('data-sec-fmt');
            p.removeAttribute('data-sec-start');
            p.removeAttribute('data-sec-hide-div');
          }
        }
      });
      commit();
      applyLook();
      sched();
      pDlg.hidden = true;
      say('עודכן עיצוב הפסקה');
    };

    // 16C. Signature Calculator Live Updater
    window.__v25UpdateSignatureCalc = function updateSignatureCalc() {
      const box = $('v25SigCalcRows');
      if (!box) return;
      const tot = window.__v25LastTotalPages || document.querySelectorAll('#pages .page').length || 0;
      const padNow = parseInt(S.padBlankPages || 0, 10) || 0;
      const baseTot = Math.max(0, tot - padNow);
      const rows = window.calcSignaturePadding(baseTot);
      box.innerHTML =
        '<div style="font-size:.82rem;margin-bottom:6px"><b>סה״כ עמודים בספר:</b> ' + tot + (padNow ? ' (כולל ' + padNow + ' עמודים ריקים להשלמת קונטרס)' : '') + '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">' +
        rows.map((r) =>
          '<div style="background:#fff;border:1px solid #cbd5e1;border-radius:6px;padding:6px 8px;font-size:.8rem">' +
            '<div><b>כפולת ' + r.mult + ':</b> ' + (r.add === 0 ? '<span style="color:#166534">מדויק (' + r.target + ' עמ׳) ✓</span>' : '+' + r.add + ' ריקים ← ' + r.target + ' עמ׳') + '</div>' +
            (r.add > 0 ? '<button type="button" class="btn" data-sig-add="' + r.add + '" style="margin-top:4px;font-size:.75rem;padding:2px 7px">הוסף ' + r.add + ' עמ׳ ריקים בסוף</button>' : '') +
          '</div>'
        ).join('') +
        '</div>' +
        (padNow > 0 ? '<button type="button" class="btn" id="v25SigClear" style="margin-top:6px;font-size:.78rem">הסר ' + padNow + ' עמודים ריקים שהוספו</button>' : '');

      box.querySelectorAll('button[data-sig-add]').forEach((b) => {
        b.onclick = () => {
          const n = parseInt(b.getAttribute('data-sig-add'), 10) || 0;
          commit();
          S.padBlankPages = n;
          commit();
          sched();
          say('נוספו ' + n + ' עמודים ריקים לא-ממוספרים בסוף הספר (ניתן לבטל ב-Ctrl+Z)');
        };
      });
      const clr = $('v25SigClear');
      if (clr) {
        clr.onclick = () => {
          commit();
          S.padBlankPages = 0;
          commit();
          sched();
          say('העמודים הריקים הוסרו');
        };
      }
    };

    // 16D. Inject all Phase B & Print UI controls into existing panels & toolbar
    setTimeout(() => {
      // Toolbar buttons: ParaFmt, Numbered List, Spread View
      const host = $('addDiv') && $('addDiv').parentElement;
      if (host) {
        if (!$('v25ParaFmtBtn')) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'btn'; b.id = 'v25ParaFmtBtn';
          b.title = 'עיצוב פסקה: הצרה/הרחבה, הצמדה, יתומות ואלמנות, מקטע ספר והסתרה מהתוכן';
          b.textContent = '¶ עיצוב פסקה';
          b.onclick = openParaFmtDlg;
          host.appendChild(b);
        }
        if (!$('v26OlGroup')) {
          const grp = document.createElement('div');
          grp.id = 'v26OlGroup';
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'btn'; b.id = 'v25OlBtn';
          b.title = 'רשימה ממוספרת אוטומטית (לחצו להפעלה/כיבוי בסגנון האחרון, או בחץ לבחירת סגנון ומספור)';
          b.textContent = '1. רשימה';
          const db = document.createElement('button');
          db.type = 'button'; db.className = 'btn'; db.id = 'v26OlDropBtn';
          db.title = 'בחירת סוג מספור, רמה והתחלה מחדש';
          db.textContent = '▾';
          const menu = document.createElement('div');
          menu.id = 'v26OlMenu';
          menu.hidden = true;
          const olFmts = [
            { id: 'num', lbl: '1.  2.  3.', name: 'מספרים + נקודה' },
            { id: 'nump', lbl: '1)  2)  3)', name: 'מספרים + סוגר' },
            { id: 'numpar', lbl: '(1) (2) (3)', name: 'מספרים בסוגריים' },
            { id: 'heb', lbl: 'א.  ב.  ג.', name: 'אותיות + נקודה' },
            { id: 'hebp', lbl: 'א)  ב)  ג)', name: 'אותיות + סוגר' },
            { id: 'hebpar', lbl: '(א) (ב) (ג)', name: 'אותיות בסוגריים' },
            { id: 'alpha', lbl: 'a.  b.  c.', name: 'אותיות אנגלית' },
            { id: 'rom', lbl: 'I.  II.  III.', name: 'ספרות רומיות' }
          ];
          menu.innerHTML =
            '<div class="v26-ol-sec-lbl">סגנון ספריית מספור</div>' +
            '<div class="v26-ol-grid">' +
            olFmts.map((f) => '<button type="button" class="v26-ol-opt" data-ol-fmt="' + f.id + '" title="' + f.name + '"><span class="v26-ol-ex" dir="rtl">' + f.lbl + '</span><span class="v26-ol-nm">' + f.name + '</span></button>').join('') +
            '</div>' +
            '<div class="v26-ol-acts">' +
            '  <div class="v26-ol-row"><button type="button" class="btn" id="v26OlLvlInc" title="הגדל הזחה (רמה פנימית — גם Tab)">↳ הגדל רמה</button><button type="button" class="btn" id="v26OlLvlDec" title="הקטן הזחה (רמה חיצונית — גם Shift+Tab)">↰ הקטן רמה</button></div>' +
            '  <div class="v26-ol-row"><button type="button" class="btn" id="v26OlRestartBtn">↻ התחל מ-1 / א׳</button><button type="button" class="btn" id="v26OlContBtn">↷ המשך מספור קודם</button></div>' +
            '  <div class="v26-ol-row"><label style="font-size:11.5px;display:inline-flex;align-items:center;gap:4px">ערך התחלה: <input type="number" id="v26OlStartVal" min="1" max="9999" value="1" style="width:54px;height:24px;border:1px solid #cbd5e1;border-radius:4px;padding:0 4px"></label><button type="button" class="btn" id="v26OlSetStartBtn">הגדר</button><button type="button" class="btn" id="v26OlClearBtn">בטל רשימה</button></div>' +
            '</div>';

          let _savedOlIndices = [];
          const resolveOlBlocks = (expandContiguousList) => {
            if (window._flushLiveEdit) window._flushLiveEdit();
            let bs = (typeof blocks === 'function' ? blocks() : []).filter((p) => p && p.tagName === 'P' && ed.contains(p));
            if (!bs.length && typeof resolveParaBlocks === 'function') {
              bs = (resolveParaBlocks() || []).filter((p) => p && p.tagName === 'P' && ed.contains(p));
            }
            const kids = [...ed.children];
            if (!bs.length && _savedOlIndices.length) {
              bs = _savedOlIndices.map((idx) => kids[idx]).filter((p) => p && p.tagName === 'P');
            }
            if (!bs.length && typeof window.__v20LastBlockIdx === 'number' && kids[window.__v20LastBlockIdx] && kids[window.__v20LastBlockIdx].tagName === 'P') {
              bs = [kids[window.__v20LastBlockIdx]];
            }
            if (!bs.length) {
              const firstOl = ed.querySelector('p.s-ol');
              if (firstOl) bs = [firstOl];
              else if (ed.firstElementChild && ed.firstElementChild.tagName === 'P') bs = [ed.firstElementChild];
            }
            if (bs.length) {
              _savedOlIndices = bs.map((p) => kids.indexOf(p)).filter((i) => i >= 0);
            }
            // If changing format on a single list item inside a contiguous s-ol block, apply format to the whole contiguous s-ol run at that level
            if (expandContiguousList && bs.length === 1 && bs[0].classList.contains('s-ol')) {
              const target = bs[0];
              const lvl = parseInt(target.getAttribute('data-ol-lvl') || '0', 10) || 0;
              const run = [target];
              let prev = target.previousElementSibling;
              while (prev && prev.tagName === 'P' && prev.classList.contains('s-ol')) {
                run.unshift(prev);
                prev = prev.previousElementSibling;
              }
              let next = target.nextElementSibling;
              while (next && next.tagName === 'P' && next.classList.contains('s-ol')) {
                run.push(next);
                next = next.nextElementSibling;
              }
              return run.filter((p) => (parseInt(p.getAttribute('data-ol-lvl') || '0', 10) || 0) === lvl);
            }
            return bs;
          };

          const rerenderOl = () => {
            window.renumberListsV25(ed);
            commit();
            if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
            else if (typeof render === 'function') render();
            sched();
          };

          const applyOlToSel = (fmtOpt, extraFn, expandContiguous) => {
            const bs = resolveOlBlocks(!!expandContiguous);
            if (!bs.length) return say('לחצו בתוך פסקה כדי להחיל מספור');
            commit();
            bs.forEach((p) => {
              if (p.tagName !== 'P') return;
              [...p.classList].filter((c) => c.startsWith('s-')).forEach((c) => p.classList.remove(c));
              p.classList.add('s-ol');
              p.setAttribute('data-ol-fmt', fmtOpt || p.getAttribute('data-ol-fmt') || S.lastOlFmt || 'num');
              if (typeof extraFn === 'function') extraFn(p);
            });
            if (fmtOpt) S.lastOlFmt = fmtOpt;
            rerenderOl();
          };

          b.onmousedown = () => { resolveOlBlocks(false); };
          b.onclick = () => {
            const bs = resolveOlBlocks(false);
            if (!bs.length) return say('לחצו בתוך פסקה כדי להפוך לרשימה ממוספרת');
            const allOl = bs.every((p) => p.classList.contains('s-ol'));
            if (allOl) {
              commit();
              bs.forEach((p) => {
                p.classList.remove('s-ol');
                p.classList.add('s-body');
                p.removeAttribute('data-ol-fmt');
                p.removeAttribute('data-ol-n');
                p.removeAttribute('data-ol-lvl');
                p.removeAttribute('data-ol-start');
                p.removeAttribute('data-ol-cont');
              });
              rerenderOl();
              say('בוטלה הרשימה הממוספרת');
            } else {
              applyOlToSel(S.lastOlFmt || 'num', null, false);
              say('הוחלה רשימה ממוספרת');
            }
          };

          db.onmousedown = () => { resolveOlBlocks(false); };
          db.onclick = (ev) => {
            ev.stopPropagation();
            const open = menu.hidden;
            if (open) {
              const bs = resolveOlBlocks(false);
              const curFmt = (bs[0] && bs[0].getAttribute('data-ol-fmt')) || S.lastOlFmt || 'num';
              menu.querySelectorAll('.v26-ol-opt').forEach((btn) => btn.classList.toggle('on', btn.dataset.olFmt === curFmt));
              if ($('v26OlStartVal')) {
                const st = (bs[0] && bs[0].getAttribute('data-ol-start')) || '1';
                $('v26OlStartVal').value = st;
              }
            }
            menu.hidden = !open;
          };

          menu.addEventListener('click', (ev) => ev.stopPropagation());
          menu.querySelectorAll('.v26-ol-opt').forEach((btn) => {
            btn.onclick = () => {
              applyOlToSel(btn.dataset.olFmt, null, true);
              menu.hidden = true;
              say('הוחל מספור: ' + (btn.title || btn.dataset.olFmt));
            };
          });
          setTimeout(() => {
            if ($('v26OlLvlInc')) $('v26OlLvlInc').onclick = () => {
              const bs = resolveOlBlocks(false);
              applyOlToSel((bs[0] && bs[0].getAttribute('data-ol-fmt')) || S.lastOlFmt || 'num', (p) => {
                const lvl = Math.min(2, (parseInt(p.getAttribute('data-ol-lvl') || '0', 10) || 0) + 1);
                p.setAttribute('data-ol-lvl', String(lvl));
              }, false);
              menu.hidden = true;
            };
            if ($('v26OlLvlDec')) $('v26OlLvlDec').onclick = () => {
              const bs = resolveOlBlocks(false);
              applyOlToSel((bs[0] && bs[0].getAttribute('data-ol-fmt')) || S.lastOlFmt || 'num', (p) => {
                const lvl = Math.max(0, (parseInt(p.getAttribute('data-ol-lvl') || '0', 10) || 0) - 1);
                p.setAttribute('data-ol-lvl', String(lvl));
              }, false);
              menu.hidden = true;
            };
            if ($('v26OlRestartBtn')) $('v26OlRestartBtn').onclick = () => {
              const bs = resolveOlBlocks(false);
              const firstTarget = bs[0];
              applyOlToSel((firstTarget && firstTarget.getAttribute('data-ol-fmt')) || S.lastOlFmt || 'num', (p) => {
                if (p === firstTarget) {
                  p.removeAttribute('data-ol-cont');
                  p.setAttribute('data-ol-start', '1');
                }
              }, false);
              menu.hidden = true;
              say('המספור אופס ל-1 / א׳');
            };
            if ($('v26OlContBtn')) $('v26OlContBtn').onclick = () => {
              const bs = resolveOlBlocks(false);
              const firstTarget = bs[0];
              applyOlToSel((firstTarget && firstTarget.getAttribute('data-ol-fmt')) || S.lastOlFmt || 'num', (p) => {
                if (p === firstTarget) {
                  p.removeAttribute('data-ol-start');
                  p.setAttribute('data-ol-cont', '1');
                }
              }, false);
              menu.hidden = true;
              say('המספור ממשיך מהרשימה הקודמת');
            };
            if ($('v26OlSetStartBtn')) $('v26OlSetStartBtn').onclick = () => {
              const v = Math.max(1, parseInt(($('v26OlStartVal') && $('v26OlStartVal').value) || '1', 10) || 1);
              const bs = resolveOlBlocks(false);
              const firstTarget = bs[0];
              applyOlToSel((firstTarget && firstTarget.getAttribute('data-ol-fmt')) || S.lastOlFmt || 'num', (p) => {
                if (p === firstTarget) {
                  p.removeAttribute('data-ol-cont');
                  p.setAttribute('data-ol-start', String(v));
                }
              }, false);
              menu.hidden = true;
              say('ערך התחלת המספור נקבע ל-' + v);
            };
            if ($('v26OlStartVal')) {
              $('v26OlStartVal').addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter') {
                  ev.preventDefault();
                  if ($('v26OlSetStartBtn')) $('v26OlSetStartBtn').click();
                }
              });
            }
            if ($('v26OlClearBtn')) $('v26OlClearBtn').onclick = () => {
              const bs = resolveOlBlocks(true);
              if (!bs.length) return;
              commit();
              bs.forEach((p) => {
                p.classList.remove('s-ol');
                p.classList.add('s-body');
                p.removeAttribute('data-ol-fmt');
                p.removeAttribute('data-ol-n');
                p.removeAttribute('data-ol-lvl');
                p.removeAttribute('data-ol-start');
                p.removeAttribute('data-ol-cont');
              });
              rerenderOl();
              menu.hidden = true;
            };
          }, 0);
          document.addEventListener('click', () => { if (!menu.hidden) menu.hidden = true; });
          grp.appendChild(b);
          grp.appendChild(db);
          grp.appendChild(menu);
          host.appendChild(grp);
        }
        if (!$('v26TblInsBtn')) {
          const tb = document.createElement('button');
          tb.type = 'button'; tb.className = 'btn'; tb.id = 'v26TblInsBtn';
          tb.title = 'הוספת טבלה מעוצבת (בסגנון Word)';
          tb.textContent = '⊞ טבלה';
          tb.onclick = () => { if (typeof window.__v26OpenInsertTableModal === 'function') window.__v26OpenInsertTableModal(); };
          host.appendChild(tb);
        }
        if (!$('v26ColForceBtn')) {
          const fb = document.createElement('button');
          fb.type = 'button'; fb.className = 'btn'; fb.id = 'v26ColForceBtn';
          fb.title = 'יישור כפוי של שני טורים: כשאחרי האיזון נשאר פער, מנסה widows:1, ריווח אותיות/מילים, מתיחה עדינה, הגדלת גופן עד 2% או עיטור קטן בתחתית הטור הקצר';
          fb.textContent = '⚖ יישור טורים';
          fb.classList.toggle('on', !!S.colForce);
          fb.onclick = () => {
            S.colForce = !S.colForce;
            fb.classList.toggle('on', !!S.colForce);
            const chkEl = $('colForce');
            if (chkEl) chkEl.checked = !!S.colForce;
            render();
            sched();
            say(S.colForce
              ? 'יישור כפוי של טורים פעיל (widows:1, ריווח, מתיחה, הגדלה עד 2% ועיטור בסוף טור קצר).'
              : 'יישור כפוי של טורים כובה.');
          };
          host.appendChild(fb);
        }
      }

      // Part 5.3b & 5.3c: Mirror Margins (#v25MirrorBox) and Signature Calculator (#v25SigCalc) UI removed;
      // internal S.mirrorMargins, S.mInner, S.mOuter, and S.padBlankPages logic remains intact for existing saved books.

      // Dynamic Running Headers injected into Header group (#hs's .grp)
      const hsEl = $('hs');
      const hsGrp = hsEl && hsEl.closest('.grp');
      if (hsGrp && !$('v25DynRhBox')) {
        const dBox = document.createElement('div');
        dBox.id = 'v25DynRhBox';
        dBox.className = 'hblk';
        dBox.innerHTML =
          '<h4>כותרות רצות דינמיות (אוטומטיות לפי פרק ותת-נושא)</h4>' +
          '<label class="chk" style="margin-bottom:6px"><input type="checkbox" id="v25DynRhChk"> הפעל כותרת רצה אוטומטית (כותרת 1 בימין, כותרת 2 בשמאל)</label>' +
          '<div id="v25DynRhOpts" class="grid2" hidden>' +
            '<label class="f">תצוגה<select id="v25DynRhMode"><option value="title-sub">כותרת 1 בימין + כותרת 2 בשמאל</option><option value="page-title">מספר עמוד בצד אחד + כותרת בצד השני (מתחלף ימין/שמאל)</option></select></label>' +
            '<label class="f">בעמוד בלי כותרת<select id="v25DynRhEmpty"><option value="carry">המשך מהכותרת הקודמת</option><option value="blank">השאר ריק</option></select></label>' +
            '<label class="f">בחירת כותרת 1 בעמוד<select id="v25DynRhTPick"><option value="first">הראשונה בעמוד</option><option value="last">האחרונה בעמוד</option></select></label>' +
            '<label class="f">בחירת כותרת 2 בעמוד<select id="v25DynRhSPick"><option value="first">הראשונה בעמוד</option><option value="last">האחרונה בעמוד</option></select></label>' +
          '</div>';
        hsGrp.appendChild(dBox);
        const chk = $('v25DynRhChk'), opts = $('v25DynRhOpts');
        chk.checked = !!S.dynRhOn;
        opts.hidden = !S.dynRhOn;
        $('v25DynRhMode').value = S.dynRhMode || 'title-sub';
        $('v25DynRhEmpty').value = S.dynRhEmpty || 'carry';
        $('v25DynRhTPick').value = S.dynRhTitlePick || 'first';
        $('v25DynRhSPick').value = S.dynRhSubPick || 'first';
        chk.onchange = () => { S.dynRhOn = chk.checked; opts.hidden = !S.dynRhOn; sched(); };
        $('v25DynRhMode').onchange = (e) => { S.dynRhMode = e.target.value; sched(); };
        $('v25DynRhEmpty').onchange = (e) => { S.dynRhEmpty = e.target.value; sched(); };
        $('v25DynRhTPick').onchange = (e) => { S.dynRhTitlePick = e.target.value; sched(); };
        $('v25DynRhSPick').onchange = (e) => { S.dynRhSubPick = e.target.value; sched(); };
      }

      // Endnotes placement controls injected into Footnotes settings
      const fnHost = $('v28FnEndnotesSlot') || ($('fnlist') && $('fnlist').closest('.grp, .v2-card')) || ($('fnst') && $('fnst').closest('.grp'));
      if (fnHost && !$('v25EndnotesBox')) {
        const eBox = document.createElement('div');
        eBox.id = 'v25EndnotesBox';
        eBox.className = 'hblk';
        eBox.innerHTML =
          '<h4>מקום ההערות (הערות שוליים / הערות סוף)</h4>' +
          '<label class="f">מיקום ההערות<select id="v25FnPlaceMode"><option value="bottom">בתחתית העמוד (ברירת המחדל — כמו היום)</option><option value="chapter">הערות סוף — בסוף כל פרק</option><option value="book">הערות סוף — בסוף הספר</option></select></label>' +
          '<label class="chk" id="v25FnResetWrap" hidden style="margin-top:5px"><input type="checkbox" id="v25FnResetChap"> אפס מספור הערות מחדש בכל פרק</label>';
        fnHost.appendChild(eBox);
        const sel = $('v25FnPlaceMode'), rw = $('v25FnResetWrap'), rc = $('v25FnResetChap');
        sel.value = S.fnPlaceMode || 'bottom';
        rw.hidden = sel.value === 'bottom';
        rc.checked = !!S.fnResetChap;
        sel.onchange = () => { S.fnPlaceMode = sel.value; rw.hidden = sel.value === 'bottom'; sched(); };
        rc.onchange = () => { S.fnResetChap = rc.checked; sched(); };
      }

      // TOC Extra Options injected into #gtoc (without duplicating existing tk1/tk2/tk3/tocf!)
      const gtoc = $('gtoc');
      if (gtoc && !$('v25TocExtraBox')) {
        const tBox = document.createElement('div');
        tBox.id = 'v25TocExtraBox';
        tBox.className = 'hblk';
        tBox.innerHTML =
          '<h4>אפשרויות נוספות לתוכן העניינים</h4>' +
          '<div class="grid2" style="margin-bottom:8px">' +
            '<label class="f">מאיזה עמוד תוכן העניינים מתחיל לספור' +
              '<select id="v26TocStartMode">' +
                '<option value="auto">אוטומטי (לפי מספור העמודים הרגיל)</option>' +
                '<option value="body1">מתחיל מעמוד 1 בגוף הספר (א׳ / 1)</option>' +
                '<option value="from-cover">סופר כולל עמודי הפתיחה והשערים (עמוד 1 בשער)</option>' +
                '<option value="custom">מספר התחלה מותאם ידנית</option>' +
              '</select>' +
            '</label>' +
            '<label class="f" id="v26TocStartNumWrap" hidden>התחל לספור מעמוד מספר<input id="v26TocStartNum" type="number" min="1" max="9999" step="1" value="1"></label>' +
          '</div>' +
          '<label class="chk" style="margin-bottom:6px"><input type="checkbox" id="v26TocExcludeBody"> אל תספור את עמודי תוכן העניינים במספור גוף הספר</label>' +
          '<label class="chk" style="margin-bottom:6px"><input type="checkbox" id="v25TocDotsChk"> הצג נקודות מובילות בין הכותרת למספר העמוד</label>' +
          '<div class="grid2" style="grid-template-columns:repeat(3,1fr)">' +
            '<label class="f">הזחה כותרת 1 (נק׳)<input id="v25TocInd1" type="number" min="0" max="60" step="1" placeholder="0"></label>' +
            '<label class="f">הזחה כותרת 2 (נק׳)<input id="v25TocInd2" type="number" min="0" max="80" step="1" placeholder="14"></label>' +
            '<label class="f">הזחה כותרת 3 (נק׳)<input id="v25TocInd3" type="number" min="0" max="100" step="1" placeholder="28"></label>' +
          '</div>' +
          '<p class="hint">כדי להסתיר כותרת מסוימת מתוכן העניינים: לחצו עליה ופתחו «¶ עיצוב פסקה».</p>';
        gtoc.appendChild(tBox);
        $('v26TocStartMode').value = S.tocStartMode || 'auto';
        $('v26TocStartNum').value = String(S.tocStartNum ?? 1);
        $('v26TocStartNumWrap').hidden = (S.tocStartMode || 'auto') !== 'custom';
        $('v26TocExcludeBody').checked = !!S.tocExcludeBody;
        $('v26TocStartMode').onchange = (e) => {
          S.tocStartMode = e.target.value;
          $('v26TocStartNumWrap').hidden = S.tocStartMode !== 'custom';
          sched();
        };
        $('v26TocStartNum').oninput = (e) => {
          S.tocStartNum = Math.max(1, parseInt(e.target.value || '1', 10) || 1);
          sched();
        };
        $('v26TocExcludeBody').onchange = (e) => { S.tocExcludeBody = e.target.checked; sched(); };
        $('v25TocDotsChk').checked = S.tocDots !== false;
        $('v25TocInd1').value = S.tocInd1 != null ? S.tocInd1 : '';
        $('v25TocInd2').value = S.tocInd2 != null ? S.tocInd2 : '';
        $('v25TocInd3').value = S.tocInd3 != null ? S.tocInd3 : '';
        $('v25TocDotsChk').onchange = (e) => { S.tocDots = e.target.checked; sched(); };
        ['1', '2', '3'].forEach((n) => {
          $('v25TocInd' + n).oninput = (e) => {
            S['tocInd' + n] = e.target.value === '' ? null : Number(e.target.value);
            sched();
          };
        });
      }

      // Pure Black Print toggle injected into #pgio near PDF/Word
      const ioGrid = document.querySelector('#pgio .ovb .iogrid:nth-of-type(2)');
      if (ioGrid && !$('v25PureBlackWrap')) {
        const pbDiv = document.createElement('div');
        pbDiv.id = 'v25PureBlackWrap';
        pbDiv.style.cssText = 'margin:8px 0 12px;padding:8px 12px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;font-size:.86rem';
        pbDiv.innerHTML =
          '<label class="chk"><input type="checkbox" id="v25PureBlackChk"> <b>שחור טהור לדפוס (#000000)</b> — ממיר טקסט כהה/אפור כהה לשחור מוחלט בהדפסה, ב-PDF וב-Word בלבד (צבעים, עיטורים ותמונות נשארים ללא שינוי; התצוגה על המסך אינה משתנה).</label>';
        ioGrid.insertAdjacentElement('afterend', pbDiv);
        const pbChk = $('v25PureBlackChk');
        pbChk.checked = !!S.pureBlackPrint;
        pbChk.onchange = () => { S.pureBlackPrint = pbChk.checked; applyLook(); };
      }
    }, 120);
  })();

}
