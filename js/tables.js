if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 24. WORD-STYLE AUTOMATIC NUMBERING KEYBOARD + FULL TABLES SYSTEM
  // ========================================================================
  (function initNumberingAndTablesV26() {
    if (window.__v26NumTblInit) return;
    window.__v26NumTblInit = true;

    // ----------------------------------------------------------------------
    // A. Numbering keyboard in #ed (Tab / Shift+Tab / Enter / Backspace)
    // ----------------------------------------------------------------------
    function getCaretOffsetInPara(p) {
      const sel = getSelection();
      if (!sel || !sel.rangeCount || !p.contains(sel.anchorNode)) return -1;
      const r = sel.getRangeAt(0);
      if (!r.collapsed) return -1;
      const pre = document.createRange();
      pre.selectNodeContents(p);
      try { pre.setEnd(r.startContainer, r.startOffset); } catch (_) { return -1; }
      return pre.toString().length;
    }

    if (typeof ed !== 'undefined' && ed) {
      ed.addEventListener('keydown', (e) => {
        const t = e.target;
        const sel = getSelection();
        const node = sel && sel.rangeCount ? sel.anchorNode : t;
        const elNode = node && node.nodeType === 1 ? node : (node && node.parentElement);
        if (!elNode || (elNode.closest && elNode.closest('table.bk-tbl'))) return;

        const p = elNode.closest ? elNode.closest('p.s-ol') : null;
        if (!p || !ed.contains(p)) return;

        if (e.key === 'Tab') {
          e.preventDefault();
          const bs = typeof blocks === 'function' ? blocks() : [p];
          const targets = bs.filter((x) => x.classList && x.classList.contains('s-ol'));
          if (!targets.length) targets.push(p);
          commit();
          targets.forEach((item) => {
            const curLvl = parseInt(item.getAttribute('data-ol-lvl') || '0', 10) || 0;
            const nxt = e.shiftKey ? Math.max(0, curLvl - 1) : Math.min(2, curLvl + 1);
            item.setAttribute('data-ol-lvl', String(nxt));
          });
          window.renumberListsV25(ed);
          commit();
          sched();
          return;
        }

        if (e.key === 'Backspace' && sel && sel.isCollapsed) {
          const off = getCaretOffsetInPara(p);
          if (off === 0) {
            e.preventDefault();
            commit();
            p.classList.remove('s-ol');
            p.classList.add('s-body');
            p.removeAttribute('data-ol-fmt');
            p.removeAttribute('data-ol-n');
            p.removeAttribute('data-ol-lvl');
            p.removeAttribute('data-ol-start');
            p.removeAttribute('data-ol-cont');
            window.renumberListsV25(ed);
            commit();
            sched();
            return;
          }
        }

        if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && sel && sel.isCollapsed) {
          const plain = (p.textContent || '').replace(/\u200B/g, '').trim();
          if (!plain) {
            e.preventDefault();
            commit();
            p.classList.remove('s-ol');
            p.classList.add('s-body');
            p.removeAttribute('data-ol-fmt');
            p.removeAttribute('data-ol-n');
            p.removeAttribute('data-ol-lvl');
            p.removeAttribute('data-ol-start');
            p.removeAttribute('data-ol-cont');
            window.renumberListsV25(ed);
            commit();
            sched();
            return;
          }
          requestAnimationFrame(() => {
            const s2 = getSelection();
            const n2 = s2 && s2.rangeCount ? s2.anchorNode : null;
            const e2 = n2 && (n2.nodeType === 1 ? n2 : n2.parentElement);
            const p2 = e2 && e2.closest ? e2.closest('p.s-ol') : null;
            if (p2 && p2 !== p) {
              p2.removeAttribute('data-ol-start');
              p2.removeAttribute('data-ol-cont');
            }
            window.renumberListsV25(ed);
            sched();
          });
        }
      });
    }

    // Also handle Tab / Shift+Tab on s-ol when live-editing inside #pages .mc
    const pagesWrapEl = $('pages');
    if (pagesWrapEl) {
      pagesWrapEl.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        const targetEl = e.target && e.target.closest ? e.target : (e.target && e.target.parentElement);
        if (!targetEl || (targetEl.closest && targetEl.closest('table.bk-tbl'))) return;
        const p = targetEl.closest ? targetEl.closest('.mc p.s-ol[contenteditable="true"]') : null;
        if (!p || !pagesWrapEl.contains(p)) return;
        e.preventDefault();
        const idx = +(p.dataset.i || -1);
        const s = idx >= 0 && ed.children[idx];
        const curLvl = parseInt(p.getAttribute('data-ol-lvl') || '0', 10) || 0;
        const nxt = e.shiftKey ? Math.max(0, curLvl - 1) : Math.min(2, curLvl + 1);
        commit();
        p.setAttribute('data-ol-lvl', String(nxt));
        if (s && s.classList.contains('s-ol')) s.setAttribute('data-ol-lvl', String(nxt));
        window.renumberListsV25(ed);
        if (s) p.setAttribute('data-ol-n', s.getAttribute('data-ol-n') || '');
        if (typeof window.renderKeepScroll === 'function') {
          const sel = getSelection();
          let off = 0;
          if (sel && sel.rangeCount && p.contains(sel.anchorNode)) {
            const rr = document.createRange();
            rr.selectNodeContents(p);
            try { rr.setEnd(sel.anchorNode, sel.anchorOffset); off = rr.toString().length; } catch (_) {}
          }
          if (window._flushLiveEdit) window._flushLiveEdit();
          window.renderKeepScroll();
          persist();
          if (idx >= 0 && typeof reopen === 'function') reopen(idx, off);
        } else {
          sched();
        }
      }, true);
    }

    // ----------------------------------------------------------------------
    // B. Full Tables System (save/clean, DOCX export, insert UI, live-edit,
    //    contextual ribbon #rp-tbl, floating #tblbar, merge/split, painter)
    // ----------------------------------------------------------------------
    const TBL_THEMES = ['grid', 'light', 'med', 'dark', 'blue', 'navy', 'gold', 'green', 'burgundy', 'purple', 'teal', 'torah', 'striped', 'borderless', 'custom'];
    const ALLOWED_TBL_CLS = /^(?:bk-tbl|tbl-t-(?:grid|light|med|dark|blue|navy|gold|green|burgundy|purple|teal|torah|striped|borderless|custom)|tbl-hdr|tbl-firstcol|tbl-lastrow|tbl-lastcol|tbl-bandr|tbl-bandc|w1|v20-span-all)$/;

    function sanitizeCellStyle(styleStr) {
      if (!styleStr) return '';
      const kept = [];
      String(styleStr).split(';').forEach((decl) => {
        const colon = decl.indexOf(':');
        if (colon === -1) return;
        const prop = decl.slice(0, colon).trim().toLowerCase();
        const val = decl.slice(colon + 1).trim();
        if (!val) return;
        if (/^(?:background(?:-color)?|color|text-align|vertical-align|width|height|padding|writing-mode|border(?:-(?:top|right|bottom|left))?(?:-(?:width|style|color))?)$/.test(prop)) {
          kept.push(prop + ':' + val);
        }
      });
      return kept.join(';');
    }

    window.__v26CleanTable = function cleanTableV26(srcTbl) {
      if (!srcTbl || srcTbl.tagName !== 'TABLE') return '';
      const outTbl = document.createElement('table');
      const clsList = [...srcTbl.classList].filter((c) => ALLOWED_TBL_CLS.test(c));
      if (!clsList.includes('bk-tbl')) clsList.unshift('bk-tbl');
      outTbl.className = clsList.join(' ');

      ['data-tbl-id', 'data-tbl-fit', 'data-tbl-bdr', 'data-tbl-bdr-w', 'data-tbl-bdr-c', 'data-tbl-accent', 'data-tbl-padv', 'data-tbl-padh', 'data-tbl-align', 'data-tbl-w', 'data-tbl-repeat-hdr'].forEach((attr) => {
        const v = srcTbl.getAttribute(attr);
        if (v != null && v !== '') outTbl.setAttribute(attr, v);
      });
      const acc = srcTbl.getAttribute('data-tbl-accent');
      if (acc && /^#[0-9a-f]{6}$/i.test(acc)) {
        outTbl.style.setProperty('--tbl-accent', acc);
        outTbl.style.setProperty('--tbl-accent-soft', acc + '1a');
        outTbl.style.setProperty('--tbl-accent-bdr', acc + '66');
      }
      if (srcTbl.style.width) outTbl.style.width = srcTbl.style.width;
      if (srcTbl.style.tableLayout) outTbl.style.tableLayout = srcTbl.style.tableLayout;
      if (srcTbl.style.marginLeft) outTbl.style.marginLeft = srcTbl.style.marginLeft;
      if (srcTbl.style.marginRight) outTbl.style.marginRight = srcTbl.style.marginRight;
      if (!outTbl.getAttribute('data-tbl-id')) {
        outTbl.setAttribute('data-tbl-id', 'tbl_' + Math.random().toString(36).slice(2, 9));
      }

      const cg = srcTbl.querySelector('colgroup');
      if (cg) {
        const outCg = document.createElement('colgroup');
        cg.querySelectorAll('col').forEach((col) => {
          const nc = document.createElement('col');
          const w = col.style && col.style.width;
          if (w) nc.style.width = w;
          outCg.appendChild(nc);
        });
        if (outCg.children.length) outTbl.appendChild(outCg);
      }

      const copySection = (secTag) => {
        const sec = srcTbl.querySelector(':scope > ' + secTag);
        if (!sec) return null;
        const outSec = document.createElement(secTag);
        [...sec.children].filter((r) => r.tagName === 'TR').forEach((tr) => {
          const ntr = document.createElement('tr');
          [...tr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH').forEach((cell) => {
            const nc = document.createElement(cell.tagName.toLowerCase());
            const cs = parseInt(cell.getAttribute('colspan') || '1', 10);
            const rs = parseInt(cell.getAttribute('rowspan') || '1', 10);
            if (cs > 1) nc.setAttribute('colspan', String(cs));
            if (rs > 1) nc.setAttribute('rowspan', String(rs));
            const st = sanitizeCellStyle(cell.getAttribute('style') || '');
            if (st) nc.setAttribute('style', st);
            const rawInner = cell.innerHTML.replace(/\scontenteditable="[^"]*"/g, '');
            nc.innerHTML = (typeof clean2 === 'function' ? clean2(rawInner) : rawInner) || '<br>';
            ntr.appendChild(nc);
          });
          if (ntr.children.length) outSec.appendChild(ntr);
        });
        return outSec.children.length ? outSec : null;
      };

      const th = copySection('thead');
      if (th) outTbl.appendChild(th);
      const tb = copySection('tbody');
      if (tb) {
        outTbl.appendChild(tb);
      } else if (!th) {
        // Handle tables with direct tr children
        const directBody = document.createElement('tbody');
        srcTbl.querySelectorAll(':scope > tr').forEach((tr) => {
          const ntr = document.createElement('tr');
          [...tr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH').forEach((cell) => {
            const nc = document.createElement(cell.tagName.toLowerCase());
            const cs = parseInt(cell.getAttribute('colspan') || '1', 10);
            const rs = parseInt(cell.getAttribute('rowspan') || '1', 10);
            if (cs > 1) nc.setAttribute('colspan', String(cs));
            if (rs > 1) nc.setAttribute('rowspan', String(rs));
            const st = sanitizeCellStyle(cell.getAttribute('style') || '');
            if (st) nc.setAttribute('style', st);
            nc.innerHTML = cell.innerHTML.replace(/\scontenteditable="[^"]*"/g, '') || '<br>';
            ntr.appendChild(nc);
          });
          if (ntr.children.length) directBody.appendChild(ntr);
        });
        if (directBody.children.length) outTbl.appendChild(directBody);
      }

      return outTbl.outerHTML;
    };

    // OOXML <w:tbl> builder for native Microsoft Word export
    window.__v26DocxTableXml = function buildDocxTableXmlV26(tblEl, wsty, X, runs, margFn) {
      const M = typeof margFn === 'function' ? margFn() : { w: 360 };
      const tblPt = Math.max(180, (M && M.w) || 360);
      const tblTwips = Math.round(tblPt * 20);

      const allTrs = [...tblEl.querySelectorAll('tr')];
      if (!allTrs.length) return '';

      // Compute logical column count accounting for colspan
      let colCount = 0;
      allTrs.forEach((tr) => {
        let rowCols = 0;
        [...tr.children].forEach((c) => {
          if (c.tagName === 'TD' || c.tagName === 'TH') {
            rowCols += Math.max(1, parseInt(c.getAttribute('colspan') || '1', 10) || 1);
          }
        });
        if (rowCols > colCount) colCount = rowCols;
      });
      if (!colCount) colCount = 1;

      const cgCols = [...tblEl.querySelectorAll('colgroup > col')];
      const colWidths = [];
      if (cgCols.length === colCount) {
        const rawW = cgCols.map((col) => {
          const w = String(col.style && col.style.width || '');
          if (/%$/.test(w)) return (parseFloat(w) / 100) * tblTwips;
          if (/pt$/.test(w)) return parseFloat(w) * 20;
          return 0;
        });
        const sumRaw = rawW.reduce((a, b) => a + b, 0);
        if (sumRaw > 0) {
          rawW.forEach((v) => colWidths.push(Math.max(360, Math.round((v / sumRaw) * tblTwips))));
        }
      }
      if (colWidths.length !== colCount) {
        const eq = Math.floor(tblTwips / colCount);
        for (let c = 0; c < colCount; c++) colWidths.push(eq);
      }

      const cssHex = (c, defHex) => {
        if (!c) return defHex;
        const mHex = String(c).trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (mHex) {
          let h = mHex[1].toUpperCase();
          if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
          return h;
        }
        const mRgb = String(c).match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (mRgb) {
          return [mRgb[1], mRgb[2], mRgb[3]].map((x) => Math.max(0, Math.min(255, +x)).toString(16).padStart(2, '0')).join('').toUpperCase();
        }
        return defHex;
      };

      const bdrMode = tblEl.getAttribute('data-tbl-bdr') || (tblEl.classList.contains('tbl-t-borderless') ? 'none' : tblEl.classList.contains('tbl-t-light') || tblEl.classList.contains('tbl-t-striped') ? 'horiz' : 'grid');
      const bdrW = Math.max(2, Math.round((parseFloat(tblEl.getAttribute('data-tbl-bdr-w') || '0.75') || 0.75) * 8));
      const bdrC = cssHex(tblEl.getAttribute('data-tbl-bdr-c') || '#cbd5e1', 'CBD5E1');
      const bdrTag = (name, show) => show
        ? '<w:' + name + ' w:val="single" w:sz="' + bdrW + '" w:space="0" w:color="' + bdrC + '"/>'
        : '<w:' + name + ' w:val="none"/>';

      const tblBordersXml = '<w:tblBorders>' +
        bdrTag('top', bdrMode !== 'none') +
        bdrTag('bottom', bdrMode !== 'none') +
        bdrTag('start', bdrMode === 'grid' || bdrMode === 'outer') +
        bdrTag('end', bdrMode === 'grid' || bdrMode === 'outer') +
        bdrTag('insideH', bdrMode === 'grid' || bdrMode === 'horiz') +
        bdrTag('insideV', bdrMode === 'grid') +
        '</w:tblBorders>';

      const gridXml = '<w:tblGrid>' + colWidths.map((w) => '<w:gridCol w:w="' + w + '"/>').join('') + '</w:tblGrid>';

      const hasHdr = tblEl.classList.contains('tbl-hdr');
      const hasFirstCol = tblEl.classList.contains('tbl-firstcol');
      const hasLastRow = tblEl.classList.contains('tbl-lastrow');
      const hasLastCol = tblEl.classList.contains('tbl-lastcol');
      const hasBandR = tblEl.classList.contains('tbl-bandr');
      const THEME_PAL = {
        med: { h: '2563EB', s: 'EFF6FF', w: true }, blue: { h: '2563EB', s: 'EFF6FF', w: true },
        dark: { h: '1E3A8A', s: 'DBEAFE', w: true }, navy: { h: '1E3A8A', s: 'DBEAFE', w: true },
        gold: { h: 'B45309', s: 'FEF3C7', w: true }, green: { h: '15803D', s: 'DCFCE7', w: true },
        burgundy: { h: '9F1239', s: 'FFE4E6', w: true }, purple: { h: '6D28D9', s: 'F3E8FF', w: true },
        teal: { h: '0F766E', s: 'CCFBF1', w: true }, torah: { h: '1F2937', s: 'F3F4F6', w: true }
      };
      const curTheme = TBL_THEMES.find((t) => tblEl.classList.contains('tbl-t-' + t)) || 'grid';
      const customAccHex = cssHex(tblEl.getAttribute('data-tbl-accent') || '', '');
      const tPal = curTheme === 'custom' && customAccHex ? { h: customAccHex, s: 'F8FAFC', w: true } : THEME_PAL[curTheme];

      // Track active rowspans per logical column
      const activeV = new Array(colCount).fill(0);
      const rowsXml = allTrs.map((tr, rIdx) => {
        const inThead = !!(tr.parentElement && tr.parentElement.tagName === 'THEAD');
        const trPr = (inThead || (hasHdr && rIdx === 0)) ? '<w:trPr><w:tblHeader/></w:trPr>' : '';
        const cells = [...tr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH');
        let cCursor = 0;
        let domIdx = 0;
        let rowCellsXml = '';

        while (cCursor < colCount) {
          if (activeV[cCursor] > 0) {
            rowCellsXml += '<w:tc><w:tcPr><w:tcW w:w="' + (colWidths[cCursor] || 1800) + '" w:type="dxa"/><w:vMerge/></w:tcPr><w:p><w:pPr><w:bidi/></w:pPr></w:p></w:tc>';
            activeV[cCursor]--;
            cCursor++;
            continue;
          }
          const cell = cells[domIdx++];
          if (!cell) {
            rowCellsXml += '<w:tc><w:tcPr><w:tcW w:w="' + (colWidths[cCursor] || 1800) + '" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:bidi/></w:pPr></w:p></w:tc>';
            cCursor++;
            continue;
          }
          const cs = Math.max(1, Math.min(colCount - cCursor, parseInt(cell.getAttribute('colspan') || '1', 10) || 1));
          const rs = Math.max(1, parseInt(cell.getAttribute('rowspan') || '1', 10) || 1);
          let tcW = 0;
          for (let s = 0; s < cs; s++) {
            tcW += colWidths[cCursor + s] || 1800;
            if (rs > 1) activeV[cCursor + s] = rs - 1;
          }

          let shdHex = cssHex(cell.style && cell.style.backgroundColor, '');
          if (!shdHex) {
            if (inThead || (hasHdr && rIdx === 0)) shdHex = tPal ? tPal.h : (tblEl.classList.contains('tbl-t-light') || tblEl.classList.contains('tbl-t-borderless') ? '' : 'F1F5F9');
            else if (hasBandR && rIdx % 2 === 1) shdHex = tPal ? tPal.s : 'F8FAFC';
          }
          const textColor = ((inThead || (hasHdr && rIdx === 0)) && tPal && tPal.w) ? 'FFFFFF' : null;
          const boldCell = inThead || (hasHdr && rIdx === 0) || (hasFirstCol && cCursor === 0) || (hasLastRow && rIdx === allTrs.length - 1) || (hasLastCol && cCursor + cs >= colCount);
          const jcVal = cell.style && cell.style.textAlign === 'center' ? 'center' : (cell.style && cell.style.textAlign === 'left' ? 'left' : 'right');
          const vAlignVal = cell.style && cell.style.verticalAlign === 'middle' ? 'center' : (cell.style && cell.style.verticalAlign === 'bottom' ? 'bottom' : 'top');

          const sideXml = (side, cssProp) => {
            const bStr = cell.style && cell.style[cssProp];
            if (!bStr) return '';
            if (/none/i.test(bStr)) return '<w:' + side + ' w:val="none"/>';
            const ptM = bStr.match(/([\d.]+)pt/);
            const sz = ptM ? Math.max(2, Math.round(parseFloat(ptM[1]) * 8)) : 6;
            const cM = bStr.match(/(#[0-9a-f]{3,6}|rgb\([^)]+\))/i);
            const hc = cssHex(cM ? cM[1] : '#000000', '000000');
            const sty = /dashed/i.test(bStr) ? 'dashed' : /dotted/i.test(bStr) ? 'dotted' : /double/i.test(bStr) ? 'double' : 'single';
            return '<w:' + side + ' w:val="' + sty + '" w:sz="' + sz + '" w:space="0" w:color="' + hc + '"/>';
          };
          const tcBdrs = [sideXml('top', 'borderTop'), sideXml('bottom', 'borderBottom'), sideXml('start', 'borderRight'), sideXml('end', 'borderLeft')].filter(Boolean).join('');

          const tcPr = '<w:tcPr>' +
            '<w:tcW w:w="' + tcW + '" w:type="dxa"/>' +
            (cs > 1 ? '<w:gridSpan w:val="' + cs + '"/>' : '') +
            (rs > 1 ? '<w:vMerge w:val="restart"/>' : '') +
            (tcBdrs ? '<w:tcBorders>' + tcBdrs + '</w:tcBorders>' : '') +
            (shdHex ? '<w:shd w:val="clear" w:color="auto" w:fill="' + shdHex + '"/>' : '') +
            '<w:vAlign w:val="' + vAlignVal + '"/>' +
            '</w:tcPr>';

          const cellRuns = typeof runs === 'function'
            ? runs(cell.innerHTML || '', { bold: boldCell, color: textColor })
            : '<w:r><w:rPr><w:rtl/></w:rPr><w:t xml:space="preserve">' + (typeof X === 'function' ? X(cell.textContent || '') : '') + '</w:t></w:r>';
          rowCellsXml += '<w:tc>' + tcPr + '<w:p><w:pPr><w:bidi/><w:jc w:val="' + jcVal + '"/></w:pPr>' + cellRuns + '</w:p></w:tc>';
          cCursor += cs;
        }
        return '<w:tr>' + trPr + rowCellsXml + '</w:tr>';
      }).join('');

      return '<w:tbl>' +
        '<w:tblPr>' +
        '<w:tblW w:w="' + tblTwips + '" w:type="dxa"/>' +
        '<w:bidiVisual/>' +
        tblBordersXml +
        '<w:tblCellMar><w:top w:w="70" w:type="dxa"/><w:start w:w="100" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:end w:w="100" w:type="dxa"/></w:tblCellMar>' +
        '</w:tblPr>' +
        gridXml +
        rowsXml +
        '</w:tbl>';
    };

    // ----------------------------------------------------------------------
    // State & helpers for active table, selection, ribbon tab, and #tblbar
    // ----------------------------------------------------------------------
    let activeTblId = null;
    let activeCellCoord = null; // { r, c } inside source table
    let liveCellEl = null;
    let painterActive = false;
    let painterSpec = { style: 'solid', width: '1', color: '#1e293b' };
    let selectedCoords = []; // [{ r, c }]
    let dragAnchor = null;
    let isDraggingSel = false;

    function getSrcTbl(id) {
      if (!id || typeof ed === 'undefined' || !ed) return null;
      return [...ed.querySelectorAll('table.bk-tbl')].find((t) => t.dataset.tblId === id) || null;
    }

    function getSrcCell(srcTbl, coord) {
      if (!srcTbl || !coord) return null;
      const trs = [...srcTbl.querySelectorAll('tr')];
      const tr = trs[coord.r];
      if (!tr) return null;
      const cells = [...tr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH');
      return cells[coord.c] || null;
    }

    function getLiveCellsForCoord(tblId, coord) {
      if (!tblId || !coord) return [];
      return [...document.querySelectorAll('#pages table.bk-tbl[data-tbl-id="' + tblId + '"] tr[data-r="' + coord.r + '"] > [data-c="' + coord.c + '"]')];
    }

    function focusLiveCell(tblId, r, c) {
      const target = document.querySelector('#pages table.bk-tbl[data-tbl-id="' + tblId + '"] tr[data-r="' + r + '"] > [data-c="' + c + '"]');
      if (target) beginLiveCellEdit(target);
    }

    function clearCellSelectionUi() {
      selectedCoords = [];
      document.querySelectorAll('#pages .v26-cell-sel').forEach((el) => el.classList.remove('v26-cell-sel'));
    }

    function applyCellSelectionUi(tblId) {
      document.querySelectorAll('#pages .v26-cell-sel').forEach((el) => el.classList.remove('v26-cell-sel'));
      if (!tblId || !selectedCoords.length) return;
      selectedCoords.forEach((pt) => {
        getLiveCellsForCoord(tblId, pt).forEach((el) => el.classList.add('v26-cell-sel'));
      });
    }

    function syncContextualTableTab(show) {
      const btn = $('v26TblTabBtn');
      const rpWrite = $('rp-write');
      const rpTbl = $('rp-tbl');
      if (btn) btn.hidden = !show;
      if (!show && rpTbl && rpTbl.classList.contains('on')) {
        rpTbl.classList.remove('on');
        if (btn) btn.classList.remove('on');
        if (rpWrite) rpWrite.classList.add('on');
        try { if (typeof measure === 'function') measure(); } catch (_) {}
      }
      if (show) syncTableRibbonControls();
    }

    function syncTableRibbonControls() {
      const srcTbl = getSrcTbl(activeTblId);
      if (!srcTbl) return;
      const chkMap = [
        ['v26TblOptHdr', 'tbl-hdr'],
        ['v26TblOptBandR', 'tbl-bandr'],
        ['v26TblOptFirstCol', 'tbl-firstcol'],
        ['v26TblOptBandC', 'tbl-bandc'],
        ['v26TblOptLastRow', 'tbl-lastrow'],
        ['v26TblOptLastCol', 'tbl-lastcol']
      ];
      chkMap.forEach(([id, cls]) => {
        const el = $(id);
        if (el) el.checked = srcTbl.classList.contains(cls);
      });
      const activeTheme = TBL_THEMES.find((t) => srcTbl.classList.contains('tbl-t-' + t)) || 'grid';
      document.querySelectorAll('#rp-tbl .tsw-sty').forEach((b) => {
        b.classList.toggle('on', b.dataset.tblSty === activeTheme);
      });
      if ($('v26TblAccentClr')) {
        $('v26TblAccentClr').value = srcTbl.getAttribute('data-tbl-accent') || '#2563eb';
      }
    }

    function positionTblBar() {
      const bar = $('tblbar');
      if (!bar) return;
      if (!activeTblId) { bar.hidden = true; return; }
      const liveTbl = (liveCellEl && liveCellEl.closest('table.bk-tbl')) ||
        document.querySelector('#pages table.bk-tbl[data-tbl-id="' + activeTblId + '"]');
      if (!liveTbl || !document.body.contains(liveTbl)) { bar.hidden = true; return; }
      bar.hidden = false;
      const rect = liveTbl.getBoundingClientRect();
      const bw = bar.offsetWidth || 440;
      const bh = bar.offsetHeight || 34;
      const top = Math.max(48, rect.top - bh - 6);
      const left = Math.max(8, Math.min(window.innerWidth - bw - 8, rect.left + (rect.width - bw) / 2));
      bar.style.top = top + 'px';
      bar.style.left = left + 'px';
    }

    let _tblDirtyRender = false;
    let _lastCellCaretOff = 0;

    function readCellCaretOff(cellEl) {
      if (!cellEl) return _lastCellCaretOff;
      try {
        const sel = window.getSelection();
        if (sel && sel.rangeCount && cellEl.contains(sel.anchorNode)) {
          const rg = document.createRange();
          rg.selectNodeContents(cellEl);
          rg.setEnd(sel.anchorNode, sel.anchorOffset);
          return rg.toString().length;
        }
      } catch (_) {}
      return _lastCellCaretOff;
    }

    function placeCellCaretAt(target, off) {
      if (!target) return;
      try {
        const sel = window.getSelection();
        if (!sel) return;
        const w = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
        let n, acc = 0, last = null;
        while ((n = w.nextNode())) {
          last = n;
          if (acc + n.data.length >= off) {
            const rg = document.createRange();
            rg.setStart(n, Math.max(0, Math.min(n.data.length, off - acc)));
            rg.collapse(true);
            sel.removeAllRanges();
            sel.addRange(rg);
            return;
          }
          acc += n.data.length;
        }
        const rg = document.createRange();
        if (last) {
          rg.setStart(last, last.data.length);
        } else {
          rg.selectNodeContents(target);
          rg.collapse(true);
        }
        sel.removeAllRanges();
        sel.addRange(rg);
      } catch (_) {}
    }

    function syncLiveCellToSrc() {
      if (!liveCellEl || !activeTblId || !activeCellCoord) return;
      const srcTbl = getSrcTbl(activeTblId);
      const srcCell = getSrcCell(srcTbl, activeCellCoord);
      if (!srcCell) return;
      const rawCellHtml = (liveCellEl.innerHTML || '').replace(/\scontenteditable="[^"]*"/gi, '');
      srcCell.innerHTML = (typeof clean2 === 'function' ? clean2(rawCellHtml) : rawCellHtml) || '<br>';
    }

    function finishLiveCellEdit(skipRender) {
      window.__tblTyping = false;
      if (!liveCellEl) {
        if (!skipRender && (_tblDirtyRender || window.__tblPendingRender)) {
          _tblDirtyRender = false;
          window.__tblPendingRender = false;
          if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
          else if (typeof render === 'function') render();
          if (typeof persist === 'function') persist();
        }
        return;
      }
      if (_tblDirtyRender) syncLiveCellToSrc();
      const c = liveCellEl;
      liveCellEl = null;
      c.removeAttribute('contenteditable');
      c.classList.remove('v26-cell-editing');
      const needRender = _tblDirtyRender || !!window.__tblPendingRender;
      if (!skipRender && needRender) {
        _tblDirtyRender = false;
        window.__tblPendingRender = false;
        const keepTbl = activeTblId;
        const keepCoord = activeCellCoord ? Object.assign({}, activeCellCoord) : null;
        try { if (typeof commit === 'function') commit(); } catch (_) {}
        if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
        else if (typeof render === 'function') render();
        if (typeof persist === 'function') persist();
        else { try { localStorage.setItem('bk3', JSON.stringify({ S, html: ed.innerHTML })); } catch (_) {} }
        if (keepTbl && keepCoord) {
          activeTblId = keepTbl;
          activeCellCoord = keepCoord;
          requestAnimationFrame(positionTblBar);
        }
      }
    }

    function beginLiveCellEdit(td) {
      if (!td) return;
      const liveTbl = td.closest('table.bk-tbl');
      if (!liveTbl) return;
      if (liveCellEl === td && td.getAttribute('contenteditable') === 'true') {
        window.__tblTyping = true;
        if (document.activeElement !== td && !td.contains(document.activeElement)) {
          td.focus({ preventScroll: true });
        }
        syncContextualTableTab(true);
        positionTblBar();
        return;
      }
      if (window._flushLiveEdit) window._flushLiveEdit();
      if (window._cancelCvEdit) window._cancelCvEdit();
      if (liveCellEl && liveCellEl !== td) finishLiveCellEdit(true);

      const tblId = liveTbl.dataset.tblId || ('tbl_' + (liveTbl.dataset.i || '0'));
      const r = parseInt(td.parentElement && td.parentElement.dataset.r || '0', 10) || 0;
      const c = parseInt(td.dataset.c || '0', 10) || 0;
      activeTblId = tblId;
      activeCellCoord = { r, c };

      td.setAttribute('contenteditable', 'true');
      td.classList.add('v26-cell-editing');
      liveCellEl = td;
      window.__tblTyping = true;
      td.focus({ preventScroll: true });
      _lastCellCaretOff = readCellCaretOff(td);

      syncContextualTableTab(true);
      positionTblBar();
    }

    // Track caret offset inside active table cell so backup restoration never loses caret position
    document.addEventListener('selectionchange', () => {
      if (!liveCellEl) return;
      const sel = window.getSelection();
      if (sel && sel.rangeCount && liveCellEl.contains(sel.anchorNode)) {
        _lastCellCaretOff = readCellCaretOff(liveCellEl);
      }
    });

    // Preserve active table cell focus & caret even if render() is invoked externally or focus was already lost
    if (typeof window.render === 'function' && !window.render.__v26TblKeepFocus) {
      const origTblRender = window.render;
      const wrappedTblRender = function renderKeepTblCell() {
        if (window.__tblTyping) {
          window.__tblPendingRender = true;
          return;
        }
        let keep = null;
        if (liveCellEl && activeTblId && activeCellCoord) {
          const off = readCellCaretOff(liveCellEl);
          keep = { id: activeTblId, r: activeCellCoord.r, c: activeCellCoord.c, off };
          liveCellEl = null;
        }
        const res = origTblRender.apply(this, arguments);
        if (keep) {
          const restoreCell = () => {
            if (typeof window._lzUpdate === 'function') {
              try { window._lzUpdate(); } catch (_) {}
            }
            const target = document.querySelector('#pages table.bk-tbl[data-tbl-id="' + keep.id + '"] tr[data-r="' + keep.r + '"] > [data-c="' + keep.c + '"]');
            if (target) {
              beginLiveCellEdit(target);
              placeCellCaretAt(target, keep.off);
              _lastCellCaretOff = keep.off;
              return true;
            }
            return false;
          };
          if (!restoreCell()) {
            requestAnimationFrame(() => restoreCell());
          }
        }
        return res;
      };
      wrappedTblRender.__v26TblKeepFocus = true;
      window.render = wrappedTblRender;
    }

    function mutateActiveTable(fn, refocusDelta) {
      const prevId = activeTblId;
      const prevCoord = activeCellCoord ? Object.assign({}, activeCellCoord) : { r: 0, c: 0 };
      const srcTbl = getSrcTbl(prevId);
      if (!srcTbl) return;
      finishLiveCellEdit(true);
      _tblDirtyRender = false;
      window.__tblPendingRender = false;
      commit();
      const nextCoord = fn(srcTbl, prevCoord, selectedCoords.slice()) || prevCoord;
      clearCellSelectionUi();
      commit();
      if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
      else render();
      try { if (typeof syncCT === 'function') syncCT(); } catch (_) {}
      if (typeof persist === 'function') persist();
      else { try { localStorage.setItem('bk3', JSON.stringify({ S, html: ed.innerHTML })); } catch (_) {} }
      activeTblId = srcTbl.dataset.tblId;
      activeCellCoord = nextCoord;
      syncContextualTableTab(true);
      requestAnimationFrame(() => {
        if (getSrcTbl(activeTblId)) {
          if (refocusDelta !== false) focusLiveCell(activeTblId, nextCoord.r, nextCoord.c);
          positionTblBar();
        } else {
          activeTblId = null;
          activeCellCoord = null;
          syncContextualTableTab(false);
          positionTblBar();
        }
      });
    }

    // Build Insert Table Modal (.uim)
    window.__v26OpenInsertTableModal = function openInsertTableModalV26() {
      let m = $('v26TblInsModal');
      let saved = { cols: 3, rows: 3, remember: false, fit: 'fixed' };
      try {
        const raw = localStorage.getItem('v26_tbl_defaults');
        if (raw) saved = Object.assign(saved, JSON.parse(raw));
      } catch (_) {}

      if (!m) {
        m = document.createElement('div');
        m.id = 'v26TblInsModal';
        m.className = 'uim';
        m.hidden = true;
        m.innerHTML =
          '<div class="box v26-tbl-box" role="dialog" aria-modal="true" aria-label="הוספת טבלה">' +
          '  <h3>הוספת טבלה</h3>' +
          '  <div style="margin-bottom:8px;font-size:12.5px;color:#475569">בחירה מהירה בגריד או הקלדת מספר עמודות ושורות:</div>' +
          '  <div id="v26TblQuickGrid" style="display:grid;grid-template-columns:repeat(8,24px);gap:4px;justify-content:center;padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px;direction:rtl"></div>' +
          '  <div id="v26TblGridLbl" style="text-align:center;font-size:12.5px;font-weight:700;color:#1d4ed8;margin-bottom:10px">3 עמודות × 3 שורות</div>' +
          '  <div class="grid2" style="margin-bottom:10px">' +
          '    <label class="f">מספר עמודות<input id="v26TblCols" type="number" min="1" max="12" value="3"></label>' +
          '    <label class="f">מספר שורות<input id="v26TblRows" type="number" min="1" max="50" value="3"></label>' +
          '  </div>' +
          '  <label class="f">התאמת רוחב אוטומטית (AutoFit)' +
          '    <select id="v26TblFit">' +
          '      <option value="fixed">רוחב עמודות קבוע ושווה</option>' +
          '      <option value="content">התאמה לתוכן</option>' +
          '      <option value="window">התאמה מלאה לחלון (100%)</option>' +
          '    </select>' +
          '  </label>' +
          '  <label class="chk"><input type="checkbox" id="v26TblRemember"> <span>זכור ממדים עבור טבלאות חדשות</span></label>' +
          '  <div class="v26-tbl-acts">' +
          '    <button type="button" class="btn pri" id="v26TblInsOk">הוסף טבלה</button>' +
          '    <button type="button" class="btn" id="v26TblInsCancel">ביטול</button>' +
          '  </div>' +
          '</div>';
        document.body.appendChild(m);
        m.addEventListener('click', (ev) => { if (ev.target === m) m.hidden = true; });
        $('v26TblInsCancel').onclick = () => { m.hidden = true; };

        const qg = $('v26TblQuickGrid');
        const cells = [];
        for (let r = 1; r <= 6; r++) {
          for (let c = 1; c <= 8; c++) {
            const box = document.createElement('div');
            box.style.cssText = 'width:22px;height:18px;border:1px solid #cbd5e1;background:#fff;border-radius:2px;cursor:pointer';
            box.dataset.r = String(r);
            box.dataset.c = String(c);
            box.onmouseenter = () => paintGrid(c, r);
            box.onclick = () => {
              $('v26TblCols').value = String(c);
              $('v26TblRows').value = String(r);
              paintGrid(c, r);
              $('v26TblInsOk').click();
            };
            qg.appendChild(box);
            cells.push(box);
          }
        }
        function paintGrid(colsN, rowsN) {
          cells.forEach((b) => {
            const bc = +b.dataset.c, br = +b.dataset.r;
            const hit = bc <= colsN && br <= rowsN;
            b.style.background = hit ? '#dbeafe' : '#fff';
            b.style.borderColor = hit ? '#2563eb' : '#cbd5e1';
          });
          $('v26TblGridLbl').textContent = colsN + ' עמודות × ' + rowsN + ' שורות';
        }
        m._paintGrid = paintGrid;
        $('v26TblCols').oninput = () => paintGrid(+$('v26TblCols').value || 1, +$('v26TblRows').value || 1);
        $('v26TblRows').oninput = () => paintGrid(+$('v26TblCols').value || 1, +$('v26TblRows').value || 1);

        $('v26TblInsOk').onclick = () => {
          const cols = Math.max(1, Math.min(12, parseInt($('v26TblCols').value || '3', 10) || 3));
          const rows = Math.max(1, Math.min(50, parseInt($('v26TblRows').value || '3', 10) || 3));
          const fitMode = $('v26TblFit').value || 'fixed';
          const remember = !!$('v26TblRemember').checked;
          try {
            if (remember) localStorage.setItem('v26_tbl_defaults', JSON.stringify({ cols, rows, remember: true, fit: fitMode }));
            else localStorage.removeItem('v26_tbl_defaults');
          } catch (_) {}

          const tbl = document.createElement('table');
          const tblId = 'tbl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
          tbl.className = 'bk-tbl tbl-t-grid tbl-hdr tbl-bandr';
          tbl.setAttribute('data-tbl-id', tblId);
          tbl.setAttribute('data-tbl-fit', fitMode);
          tbl.setAttribute('data-tbl-bdr', 'grid');
          tbl.setAttribute('data-tbl-bdr-w', '0.75');
          tbl.setAttribute('data-tbl-bdr-c', '#cbd5e1');

          const cg = document.createElement('colgroup');
          const pct = (100 / cols).toFixed(2) + '%';
          for (let c = 0; c < cols; c++) {
            const col = document.createElement('col');
            if (fitMode !== 'content') col.style.width = pct;
            cg.appendChild(col);
          }
          tbl.appendChild(cg);

          const thead = document.createElement('thead');
          const htr = document.createElement('tr');
          for (let c = 0; c < cols; c++) {
            const th = document.createElement('th');
            th.textContent = 'כותרת ' + (c + 1);
            htr.appendChild(th);
          }
          thead.appendChild(htr);
          tbl.appendChild(thead);

          const bodyRows = Math.max(1, rows - 1);
          const tbody = document.createElement('tbody');
          for (let r = 0; r < bodyRows; r++) {
            const tr = document.createElement('tr');
            for (let c = 0; c < cols; c++) {
              const td = document.createElement('td');
              td.innerHTML = '<br>';
              tr.appendChild(td);
            }
            tbody.appendChild(tr);
          }
          tbl.appendChild(tbody);

          if (window._flushLiveEdit) window._flushLiveEdit();
          commit();
          const bs = typeof blocks === 'function' ? blocks() : [];
          const anchor = bs[bs.length - 1];
          if (anchor && anchor.parentElement === ed) {
            anchor.insertAdjacentElement('afterend', tbl);
          } else {
            ed.appendChild(tbl);
          }
          commit();
          render();
          if (typeof persist === 'function') persist();
          else { try { localStorage.setItem('bk3', JSON.stringify({ S, html: ed.innerHTML })); } catch (_) {} }
          m.hidden = true;
          activeTblId = tblId;
          activeCellCoord = { r: 0, c: 0 };
          requestAnimationFrame(() => focusLiveCell(tblId, 0, 0));
          say('נוספה טבלה בגודל ' + cols + '×' + rows);
        };
      }

      $('v26TblCols').value = String(saved.cols || 3);
      $('v26TblRows').value = String(saved.rows || 3);
      $('v26TblFit').value = saved.fit || 'fixed';
      $('v26TblRemember').checked = !!saved.remember;
      if (typeof m._paintGrid === 'function') m._paintGrid(saved.cols || 3, saved.rows || 3);
      m.hidden = false;
    };

    // Inject Contextual Ribbon Tab (#v26TblTabBtn), Ribbon Panel (#rp-tbl), and Mini-Toolbar (#tblbar)
    function initTableUiChrome() {
      const rtabs = $('rtabs');
      const rBody = $('ribbonBody');
      if (rtabs && !$('v26TblTabBtn')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'v26TblTabBtn';
        btn.className = 'rt v26-ctx-tbl';
        btn.textContent = 'עיצוב טבלה';
        btn.hidden = true;
        const spacer = rtabs.querySelector('.rsp');
        if (spacer) rtabs.insertBefore(btn, spacer);
        else rtabs.appendChild(btn);

        btn.onclick = () => {
          const rpWrite = $('rp-write');
          const rpTbl = $('rp-tbl');
          if (!rpTbl) return;
          const opening = !rpTbl.classList.contains('on');
          if (rBody) rBody.classList.remove('shut');
          rpTbl.classList.toggle('on', opening);
          btn.classList.toggle('on', opening);
          if (rpWrite) rpWrite.classList.toggle('on', !opening);
          try { if (typeof measure === 'function') measure(); } catch (_) {}
        };
      }

      if (rBody && !$('rp-tbl')) {
        const rp = document.createElement('div');
        rp.id = 'rp-tbl';
        rp.className = 'rpanel';
        rp.innerHTML =
          '<div class="tgrp">' +
          '  <div class="tchk-grid">' +
          '    <label><input type="checkbox" id="v26TblOptHdr"> שורת כותרת</label>' +
          '    <label><input type="checkbox" id="v26TblOptBandR"> שורות משובצות</label>' +
          '    <label><input type="checkbox" id="v26TblOptFirstCol"> עמודה ראשונה</label>' +
          '    <label><input type="checkbox" id="v26TblOptBandC"> עמודות משובצות</label>' +
          '    <label><input type="checkbox" id="v26TblOptLastRow"> שורה אחרונה</label>' +
          '    <label><input type="checkbox" id="v26TblOptLastCol"> עמודה אחרונה</label>' +
          '  </div>' +
          '  <div class="tgrp-t">אפשרויות סגנון טבלה</div>' +
          '</div>' +
          '<div class="tgrp">' +
          '  <div class="tgal" style="flex-wrap:wrap;max-width:340px;gap:4px">' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="grid" title="רשת פשוטה (אפור)"><i style="background:#cbd5e1"></i><i style="background:#fff;border:1px solid #cbd5e1"></i><i style="background:#f8fafc;border:1px solid #cbd5e1"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="blue" title="כחול אופיס (Office Blue)"><i style="background:#2563eb"></i><i style="background:#eff6ff"></i><i style="background:#fff;border-bottom:1px solid #93c5fd"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="navy" title="כחול כהה מלכותי (Navy)"><i style="background:#1e3a8a"></i><i style="background:#dbeafe"></i><i style="background:#fff;border-bottom:1px solid #60a5fa"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="gold" title="זהב ענבר (Gold)"><i style="background:#b45309"></i><i style="background:#fef3c7"></i><i style="background:#fff;border-bottom:1px solid #fcd34d"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="green" title="ירוק יער (Green)"><i style="background:#15803d"></i><i style="background:#dcfce7"></i><i style="background:#fff;border-bottom:1px solid #86efac"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="burgundy" title="בורדו יין (Burgundy)"><i style="background:#9f1239"></i><i style="background:#ffe4e6"></i><i style="background:#fff;border-bottom:1px solid #fda4af"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="purple" title="סגול ארגמן (Purple)"><i style="background:#6d28d9"></i><i style="background:#f3e8ff"></i><i style="background:#fff;border-bottom:1px solid #c4b5fd"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="teal" title="טורקיז ים (Teal)"><i style="background:#0f766e"></i><i style="background:#ccfbf1"></i><i style="background:#fff;border-bottom:1px solid #5eead4"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="torah" title="שחור קלאסי לספר תורני"><i style="background:#1f2937"></i><i style="background:#f3f4f6"></i><i style="background:#fff;border-bottom:1px solid #9ca3af"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="light" title="בהירה — קווים אופקיים בלבד"><i style="border-top:1.5px solid #1e293b;border-bottom:1.5px solid #1e293b"></i><i style="border-bottom:1px solid #cbd5e1"></i><i style="border-bottom:1px solid #cbd5e1"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="striped" title="רצועות אפור עדין"><i style="background:#cbd5e1"></i><i style="background:#f1f5f9"></i><i style="background:#fff"></i></button>' +
          '    <button type="button" class="tsw-sty" data-tbl-sty="borderless" title="ללא גבולות"><i style="border:1px dashed #cbd5e1"></i><i style="border:1px dashed #e2e8f0"></i></button>' +
          '    <label style="display:inline-flex;align-items:center;gap:3px;font-size:11px;margin-right:2px" title="צבע מותאם לעיצוב הטבלה">צבע:<input type="color" id="v26TblAccentClr" value="#2563eb" style="width:24px;height:22px;padding:0;border:1px solid #cbd5e1;cursor:pointer"></label>' +
          '  </div>' +
          '  <div class="tgrp-t">סגנונות וצבעי טבלה (כמו באופיס)</div>' +
          '</div>' +
          '<div class="tgrp">' +
          '  <div class="tgal">' +
          '    <button type="button" class="tsw-bg" data-shd="" style="background:#fff" title="ללא הצללה">✕</button>' +
          '    <button type="button" class="tsw-bg" data-shd="#f1f5f9" style="background:#f1f5f9" title="אפור בהיר"></button>' +
          '    <button type="button" class="tsw-bg" data-shd="#dbeafe" style="background:#dbeafe" title="כחול בהיר"></button>' +
          '    <button type="button" class="tsw-bg" data-shd="#fef3c7" style="background:#fef3c7" title="זהב חם"></button>' +
          '    <button type="button" class="tsw-bg" data-shd="#dcfce7" style="background:#dcfce7" title="ירוק בהיר"></button>' +
          '    <button type="button" class="tsw-bg" data-shd="#fee2e2" style="background:#fee2e2" title="ורוד בהיר"></button>' +
          '    <input type="color" id="v26TblShdClr" value="#f1f5f9" title="בחירת צבע הצללה מותאם" style="width:24px;height:22px;padding:0;border:1px solid #cbd5e1">' +
          '  </div>' +
          '  <div class="tgrp-t">הצללה (תא/נבחרים)</div>' +
          '</div>' +
          '<div class="tgrp">' +
          '  <div class="tgal" style="gap:4px">' +
          '    <select id="v26TblBdrSty" style="height:24px;font-size:11.5px;border:1px solid #cbd5e1;border-radius:4px">' +
          '      <option value="solid">קו רציף</option><option value="dashed">קו מקווקו</option><option value="dotted">קו מנוקד</option><option value="double">קו כפול</option>' +
          '    </select>' +
          '    <select id="v26TblBdrW" style="height:24px;font-size:11.5px;border:1px solid #cbd5e1;border-radius:4px">' +
          '      <option value="0.5">½ pt</option><option value="0.75" selected>¾ pt</option><option value="1.5">1½ pt</option><option value="2.25">2¼ pt</option><option value="3">3 pt</option>' +
          '    </select>' +
          '    <input type="color" id="v26TblBdrClr" value="#334155" style="width:24px;height:24px;padding:0;border:1px solid #cbd5e1">' +
          '    <select id="v26TblBdrApply" style="height:24px;font-size:11.5px;border:1px solid #cbd5e1;border-radius:4px">' +
          '      <option value="">החל גבול על…</option><option value="grid">כל הגבולות</option><option value="outer">מסגרת חיצונית</option><option value="horiz">קווים אופקיים בלבד</option><option value="inside-h">קווים אופקיים פנימיים</option><option value="inside-v">קווים אנכיים פנימיים</option><option value="cell">כל גבולות התא</option><option value="top">גבול עליון לתא</option><option value="bottom">גבול תחתון לתא</option><option value="right">גבול ימני לתא</option><option value="left">גבול שמאלי לתא</option><option value="none">ללא גבולות</option>' +
          '    </select>' +
          '    <button type="button" class="btn" id="v26TblPainterBtn" title="ציור גבולות בלחיצה על תא">🖌 ציור גבול</button>' +
          '  </div>' +
          '  <div class="tgrp-t">גבולות וציור גבול</div>' +
          '</div>' +
          '<div class="tgrp">' +
          '  <div class="tgal" style="gap:4px">' +
          '    <select id="v26TblFitMode" title="התאמה אוטומטית (AutoFit)" style="height:24px;font-size:11.5px;border:1px solid #cbd5e1;border-radius:4px">' +
          '      <option value="window">התאם לחלון (100%)</option><option value="content">התאם לתוכן</option><option value="fixed">רוחב עמודות קבוע</option>' +
          '    </select>' +
          '    <button type="button" class="btn" id="v26TblDistCols" title="חלוקת רוחב עמודות שווה">⇔ עמודות שוות</button>' +
          '    <button type="button" class="btn" id="v26TblDistRows" title="חלוקת גובה שורות שווה">⇕ שורות שוות</button>' +
          '  </div>' +
          '  <div class="tgrp-t">התאמה וגודל תא</div>' +
          '</div>' +
          '<div class="tgrp">' +
          '  <div class="tgal" style="gap:4px">' +
          '    <label style="font-size:11px;display:inline-flex;align-items:center;gap:2px" title="מרווח אנכי בתא (pt)">אנכי<input type="number" id="v26TblPadV" value="4" min="0" max="24" style="width:36px;height:22px;font-size:11px;border:1px solid #cbd5e1;border-radius:4px;text-align:center"></label>' +
          '    <label style="font-size:11px;display:inline-flex;align-items:center;gap:2px" title="מרווח אופקי בתא (pt)">אופקי<input type="number" id="v26TblPadH" value="6" min="0" max="30" style="width:36px;height:22px;font-size:11px;border:1px solid #cbd5e1;border-radius:4px;text-align:center"></label>' +
          '    <select id="v26TblAlign" title="יישור הטבלה בעמוד" style="height:24px;font-size:11.5px;border:1px solid #cbd5e1;border-radius:4px">' +
          '      <option value="right">טבלה לימין</option><option value="center">טבלה במרכז</option><option value="left">טבלה לשמאל</option>' +
          '    </select>' +
          '    <select id="v26TblWidthPct" title="רוחב הטבלה באחוזים" style="height:24px;font-size:11.5px;border:1px solid #cbd5e1;border-radius:4px">' +
          '      <option value="100%">100%</option><option value="85%">85%</option><option value="70%">70%</option><option value="50%">50%</option>' +
          '    </select>' +
          '  </div>' +
          '  <div class="tgrp-t">מרווחי תא ופריסת טבלה</div>' +
          '</div>' +
          '<div class="tgrp">' +
          '  <div class="tgal" style="gap:4px">' +
          '    <label style="font-size:11px;display:inline-flex;align-items:center;gap:3px;cursor:pointer" title="חזרה על שורת הכותרת בכל עמוד חדש"><input type="checkbox" id="v26TblRepeatHdr" checked> חזור על כותרת</label>' +
          '    <button type="button" class="btn" id="v26TblTxtDir" title="סיבוב כיוון טקסט בתא (אופקי / אנכי 90°)">↻ כיוון טקסט</button>' +
          '    <button type="button" class="btn" id="v26TblSortAsc" title="מיון שורות הטבלה לפי העמודה הנוכחית (א→ת / 1→9)">א↓ת מיון</button>' +
          '    <button type="button" class="btn" id="v26TblSortDesc" title="מיון שורות הטבלה בסדר יורד (ת→א / 9→1)">ת↓א</button>' +
          '    <button type="button" class="btn" id="v26TblFormulaSum" title="חישוב סכום המספרים בעמודה והכנסתו לתא הנוכחי">Σ סכום</button>' +
          '    <button type="button" class="btn" id="v26TblSplitTable" title="פיצול הטבלה לשתי טבלאות בשורה הנוכחית">✂ פצל טבלה</button>' +
          '    <button type="button" class="btn" id="v26TblToText" title="המרת הטבלה לפסקאות טקסט רגילות">⇄ המר לטקסט</button>' +
          '  </div>' +
          '  <div class="tgrp-t">נתונים, מיון ופיצול</div>' +
          '</div>' +
          '<div class="tgrp" style="justify-content:center"><button type="button" class="btn" id="v26TblBackEditBtn">↩ חזרה לכתיבה</button></div>';
        rBody.appendChild(rp);

        [['v26TblOptHdr', 'tbl-hdr'], ['v26TblOptBandR', 'tbl-bandr'], ['v26TblOptFirstCol', 'tbl-firstcol'], ['v26TblOptBandC', 'tbl-bandc'], ['v26TblOptLastRow', 'tbl-lastrow'], ['v26TblOptLastCol', 'tbl-lastcol']].forEach(([id, cls]) => {
          const chk = $(id);
          if (chk) chk.onchange = () => mutateActiveTable((srcTbl) => { srcTbl.classList.toggle(cls, chk.checked); });
        });

        rp.querySelectorAll('.tsw-sty').forEach((btn) => {
          btn.onclick = () => mutateActiveTable((srcTbl) => {
            TBL_THEMES.forEach((t) => srcTbl.classList.remove('tbl-t-' + t));
            srcTbl.removeAttribute('data-tbl-accent');
            srcTbl.style.removeProperty('--tbl-accent');
            srcTbl.style.removeProperty('--tbl-accent-soft');
            srcTbl.style.removeProperty('--tbl-accent-bdr');
            const st = btn.dataset.tblSty;
            srcTbl.classList.add('tbl-t-' + st);
            if (['blue', 'navy', 'gold', 'green', 'burgundy', 'purple', 'teal', 'torah', 'striped'].includes(st)) {
              srcTbl.classList.add('tbl-hdr', 'tbl-bandr');
            }
          });
        });
        if ($('v26TblAccentClr')) {
          $('v26TblAccentClr').onchange = (e) => {
            const hex = e.target.value;
            if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
            mutateActiveTable((srcTbl) => {
              TBL_THEMES.forEach((t) => srcTbl.classList.remove('tbl-t-' + t));
              srcTbl.classList.add('tbl-t-custom', 'tbl-hdr', 'tbl-bandr');
              srcTbl.setAttribute('data-tbl-accent', hex);
              srcTbl.style.setProperty('--tbl-accent', hex);
              srcTbl.style.setProperty('--tbl-accent-soft', hex + '1a');
              srcTbl.style.setProperty('--tbl-accent-bdr', hex + '66');
            });
          };
        }

        const applyShading = (colorVal) => mutateActiveTable((srcTbl, curC, sel) => {
          const targets = sel.length ? sel : [curC];
          targets.forEach((pt) => {
            const c = getSrcCell(srcTbl, pt);
            if (c) c.style.backgroundColor = colorVal || '';
          });
        });
        rp.querySelectorAll('.tsw-bg').forEach((b) => { b.onclick = () => applyShading(b.dataset.shd); });
        if ($('v26TblShdClr')) $('v26TblShdClr').onchange = (e) => applyShading(e.target.value);

        const syncPainterSpec = () => {
          painterSpec = {
            style: ($('v26TblBdrSty') && $('v26TblBdrSty').value) || 'solid',
            width: ($('v26TblBdrW') && $('v26TblBdrW').value) || '0.75',
            color: ($('v26TblBdrClr') && $('v26TblBdrClr').value) || '#334155'
          };
        };
        ['v26TblBdrSty', 'v26TblBdrW', 'v26TblBdrClr'].forEach((id) => {
          if ($(id)) $(id).onchange = syncPainterSpec;
        });

        if ($('v26TblBdrApply')) {
          $('v26TblBdrApply').onchange = (e) => {
            const mode = e.target.value;
            e.target.value = '';
            if (!mode) return;
            syncPainterSpec();
            mutateActiveTable((srcTbl, curC, sel) => {
              const bVal = painterSpec.width + 'pt ' + painterSpec.style + ' ' + painterSpec.color;
              if (mode === 'cell' || mode === 'top' || mode === 'bottom' || mode === 'right' || mode === 'left') {
                const targets = sel.length ? sel : [curC];
                targets.forEach((pt) => {
                  const cell = getSrcCell(srcTbl, pt);
                  if (!cell) return;
                  if (mode === 'cell') cell.style.border = bVal;
                  else if (mode === 'top') cell.style.borderTop = bVal;
                  else if (mode === 'bottom') cell.style.borderBottom = bVal;
                  else if (mode === 'right') cell.style.borderRight = bVal;
                  else if (mode === 'left') cell.style.borderLeft = bVal;
                });
              } else if (mode === 'inside-h' || mode === 'inside-v') {
                const trs = [...srcTbl.querySelectorAll('tr')];
                trs.forEach((tr, ri) => {
                  const cells = [...tr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH');
                  cells.forEach((cell, ci) => {
                    if (mode === 'inside-h' && ri < trs.length - 1) cell.style.borderBottom = bVal;
                    if (mode === 'inside-v' && ci < cells.length - 1) cell.style.borderLeft = bVal;
                  });
                });
              } else {
                srcTbl.setAttribute('data-tbl-bdr', mode);
                srcTbl.setAttribute('data-tbl-bdr-w', painterSpec.width);
                srcTbl.setAttribute('data-tbl-bdr-c', painterSpec.color);
                srcTbl.classList.toggle('tbl-t-borderless', mode === 'none');
                if (mode === 'none') {
                  srcTbl.querySelectorAll('td,th').forEach((c) => { c.style.border = ''; c.style.borderTop = ''; c.style.borderBottom = ''; c.style.borderLeft = ''; c.style.borderRight = ''; });
                }
              }
            });
          };
        }

        if ($('v26TblFitMode')) {
          $('v26TblFitMode').onchange = (e) => {
            const fit = e.target.value;
            mutateActiveTable((srcTbl) => {
              srcTbl.setAttribute('data-tbl-fit', fit);
              if (fit === 'content') {
                srcTbl.style.width = 'auto';
                srcTbl.style.tableLayout = 'auto';
              } else if (fit === 'fixed') {
                srcTbl.style.tableLayout = 'fixed';
              } else {
                srcTbl.style.width = '100%';
                srcTbl.style.tableLayout = 'fixed';
              }
            });
          };
        }

        if ($('v26TblDistCols')) {
          $('v26TblDistCols').onclick = () => mutateActiveTable((srcTbl) => {
            const cg = srcTbl.querySelector('colgroup');
            const tr0 = srcTbl.querySelector('tr');
            const n = cg && cg.children.length ? cg.children.length : (tr0 ? tr0.children.length : 1);
            const pct = (100 / Math.max(1, n)).toFixed(2) + '%';
            if (cg) [...cg.children].forEach((c) => { c.style.width = pct; });
            srcTbl.querySelectorAll('tr').forEach((tr) => {
              [...tr.children].forEach((c) => { if (!c.hasAttribute('colspan')) c.style.width = pct; });
            });
            say('רוחב העמודות חולק באופן שווה');
          });
        }

        if ($('v26TblDistRows')) {
          $('v26TblDistRows').onclick = () => mutateActiveTable((srcTbl) => {
            const trs = [...srcTbl.querySelectorAll('tbody tr')];
            const list = trs.length ? trs : [...srcTbl.querySelectorAll('tr')];
            list.forEach((tr) => {
              tr.style.height = '26pt';
              [...tr.children].forEach((c) => { c.style.height = '26pt'; });
            });
            say('גובה השורות הושווה');
          });
        }

        const applyCellPad = () => mutateActiveTable((srcTbl) => {
          const pv = Math.max(0, parseInt($('v26TblPadV') && $('v26TblPadV').value || '4', 10) || 0);
          const ph = Math.max(0, parseInt($('v26TblPadH') && $('v26TblPadH').value || '6', 10) || 0);
          srcTbl.setAttribute('data-tbl-padv', String(pv));
          srcTbl.setAttribute('data-tbl-padh', String(ph));
          srcTbl.querySelectorAll('td,th').forEach((c) => {
            c.style.padding = pv + 'pt ' + ph + 'pt';
          });
        });
        if ($('v26TblPadV')) $('v26TblPadV').onchange = applyCellPad;
        if ($('v26TblPadH')) $('v26TblPadH').onchange = applyCellPad;

        if ($('v26TblAlign')) {
          $('v26TblAlign').onchange = (e) => {
            const al = e.target.value;
            mutateActiveTable((srcTbl) => {
              srcTbl.setAttribute('data-tbl-align', al);
              if (al === 'center') { srcTbl.style.marginLeft = 'auto'; srcTbl.style.marginRight = 'auto'; }
              else if (al === 'left') { srcTbl.style.marginLeft = '0'; srcTbl.style.marginRight = 'auto'; }
              else { srcTbl.style.marginRight = '0'; srcTbl.style.marginLeft = 'auto'; }
            });
          };
        }

        if ($('v26TblWidthPct')) {
          $('v26TblWidthPct').onchange = (e) => {
            const w = e.target.value;
            mutateActiveTable((srcTbl) => {
              srcTbl.style.width = w;
              srcTbl.setAttribute('data-tbl-w', w);
            });
          };
        }

        if ($('v26TblRepeatHdr')) {
          $('v26TblRepeatHdr').onchange = (e) => {
            const on = !!e.target.checked;
            mutateActiveTable((srcTbl) => {
              srcTbl.setAttribute('data-tbl-repeat-hdr', on ? '1' : '0');
            });
          };
        }

        if ($('v26TblTxtDir')) {
          $('v26TblTxtDir').onclick = () => mutateActiveTable((srcTbl, curC, sel) => {
            const targets = sel.length ? sel : [curC];
            targets.forEach((pt) => {
              const cell = getSrcCell(srcTbl, pt);
              if (!cell) return;
              const isVert = cell.getAttribute('data-vdir') === '1';
              if (isVert) {
                cell.removeAttribute('data-vdir');
                cell.style.writingMode = '';
              } else {
                cell.setAttribute('data-vdir', '1');
                cell.style.writingMode = 'vertical-rl';
              }
            });
          });
        }

        const sortTableByCol = (asc) => mutateActiveTable((srcTbl, curC) => {
          const tbody = srcTbl.querySelector('tbody') || srcTbl;
          const allRows = [...tbody.querySelectorAll('tr')];
          const hasThead = !!srcTbl.querySelector('thead');
          const hdrOffset = (!hasThead && srcTbl.classList.contains('tbl-hdr') && allRows.length > 1) ? 1 : 0;
          const rows = allRows.slice(hdrOffset);
          if (rows.length < 2) return curC;
          const colIdx = curC ? curC.c : 0;
          rows.sort((ra, rb) => {
            const ca = ra.children[colIdx] || ra.children[0];
            const cb = rb.children[colIdx] || rb.children[0];
            const ta = (ca ? ca.textContent : '').trim();
            const tb = (cb ? cb.textContent : '').trim();
            const na = parseFloat(ta.replace(/,/g, '')), nb = parseFloat(tb.replace(/,/g, ''));
            if (!isNaN(na) && !isNaN(nb) && /^[-+]?[\d.,]+$/.test(ta) && /^[-+]?[\d.,]+$/.test(tb)) {
              return asc ? (na - nb) : (nb - na);
            }
            return asc ? ta.localeCompare(tb, 'he', { numeric: true }) : tb.localeCompare(ta, 'he', { numeric: true });
          });
          rows.forEach((r) => tbody.appendChild(r));
          say(asc ? 'הטבלה מוינה בסדר עולה' : 'הטבלה מוינה בסדר יורד');
          return curC;
        });
        if ($('v26TblSortAsc')) $('v26TblSortAsc').onclick = () => sortTableByCol(true);
        if ($('v26TblSortDesc')) $('v26TblSortDesc').onclick = () => sortTableByCol(false);

        if ($('v26TblFormulaSum')) {
          $('v26TblFormulaSum').onclick = () => mutateActiveTable((srcTbl, curC) => {
            const trs = [...srcTbl.querySelectorAll('tr')];
            const colIdx = curC ? curC.c : 0;
            const targetR = curC ? curC.r : trs.length - 1;
            let sum = 0, count = 0;
            trs.forEach((tr, ri) => {
              if (ri === targetR) return;
              const c = tr.children[colIdx];
              if (!c) return;
              const m = (c.textContent || '').replace(/,/g, '').match(/[-+]?\d+(\.\d+)?/);
              if (m) { sum += parseFloat(m[0]); count++; }
            });
            const cell = getSrcCell(srcTbl, { r: targetR, c: colIdx });
            if (cell) {
              const formatted = Number.isInteger(sum) ? String(sum) : sum.toFixed(2);
              cell.innerHTML = '<b>' + formatted + '</b>';
              say(count ? ('סכום העמודה: ' + formatted) : 'לא נמצאו מספרים בעמודה זו');
            }
            return curC;
          });
        }

        if ($('v26TblSplitTable')) {
          $('v26TblSplitTable').onclick = () => mutateActiveTable((srcTbl, curC) => {
            const trs = [...srcTbl.querySelectorAll('tr')];
            const splitR = curC && curC.r > 0 ? curC.r : Math.floor(trs.length / 2);
            if (trs.length < 2 || splitR <= 0 || splitR >= trs.length) {
              say('מקמו את הסמן בשורה השנייה ומעלה כדי לפצל את הטבלה');
              return curC;
            }
            const cloneTbl = srcTbl.cloneNode(true);
            cloneTbl.dataset.tblId = 'tbl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
            const origRows = [...srcTbl.querySelectorAll('tr')];
            origRows.slice(splitR).forEach((r) => r.remove());
            const cloneBody = cloneTbl.querySelector('tbody') || cloneTbl;
            const cloneThead = cloneTbl.querySelector('thead');
            if (cloneThead) cloneThead.remove();
            const cloneRows = [...cloneBody.querySelectorAll('tr')];
            cloneRows.slice(0, splitR - (srcTbl.querySelector('thead') ? 1 : 0)).forEach((r) => r.remove());
            const sepP = document.createElement('p');
            sepP.className = 's-body';
            sepP.innerHTML = '<br>';
            srcTbl.after(sepP, cloneTbl);
            say('הטבלה פוצלה לשתי טבלאות');
            return { r: 0, c: 0 };
          }, false);
        }

        if ($('v26TblToText')) {
          $('v26TblToText').onclick = () => mutateActiveTable((srcTbl) => {
            const trs = [...srcTbl.querySelectorAll('tr')];
            const frag = document.createDocumentFragment();
            trs.forEach((tr) => {
              const p = document.createElement('p');
              p.className = 's-body';
              const rowTxt = [...tr.children].map((c) => (c.textContent || '').trim()).filter(Boolean).join(' — ');
              p.textContent = rowTxt || ' ';
              frag.appendChild(p);
            });
            srcTbl.replaceWith(frag);
            say('הטבלה הומרה לפסקאות טקסט');
            return { r: 0, c: 0 };
          }, false);
        }

        if ($('v26TblPainterBtn')) {
          $('v26TblPainterBtn').onclick = () => {
            syncPainterSpec();
            painterActive = !painterActive;
            $('v26TblPainterBtn').classList.toggle('on', painterActive);
            document.body.classList.toggle('v26-tbl-painter', painterActive);
            say(painterActive ? 'ציור גבול פעיל — לחצו על כל תא לצביעת גבוליו' : 'ציור גבול כובה');
          };
        }

        if ($('v26TblBackEditBtn')) {
          $('v26TblBackEditBtn').onclick = () => {
            rp.classList.remove('on');
            if ($('v26TblTabBtn')) $('v26TblTabBtn').classList.remove('on');
            if ($('rp-write')) $('rp-write').classList.add('on');
            try { if (typeof measure === 'function') measure(); } catch (_) {}
          };
        }
      }

      if (!$('tblbar')) {
        const bar = document.createElement('div');
        bar.id = 'tblbar';
        bar.className = 'v20-ui-only';
        bar.hidden = true;
        bar.innerHTML =
          '<button type="button" data-tb="row-above" title="הוסף שורה מעל">+ שורה מעל</button>' +
          '<button type="button" data-tb="row-below" title="הוסף שורה מתחת">+ שורה מתחת</button>' +
          '<button type="button" data-tb="col-right" title="הוסף עמודה מימין">+ עמודה ימין</button>' +
          '<button type="button" data-tb="col-left" title="הוסף עמודה משמאל">+ עמודה שמאל</button>' +
          '<span class="sep"></span>' +
          '<button type="button" data-tb="del-row" title="מחק שורה נוכחית">✕ שורה</button>' +
          '<button type="button" data-tb="del-col" title="מחק עמודה נוכחית">✕ עמודה</button>' +
          '<button type="button" data-tb="del-tbl" title="מחק את כל הטבלה" style="color:#dc2626">🗑 טבלה</button>' +
          '<span class="sep"></span>' +
          '<button type="button" data-tb="merge" title="מיזוג התאים המסומנים (Shift+לחיצה לבחירה)">⊞ מזג</button>' +
          '<button type="button" data-tb="split" title="פיצול תא ממוזג בחזרה לתאים">⊟ פצל</button>' +
          '<span class="sep"></span>' +
          '<button type="button" data-tb="al-r" title="יישור לימין">ימין</button>' +
          '<button type="button" data-tb="al-c" title="יישור למרכז">מרכז</button>' +
          '<button type="button" data-tb="al-l" title="יישור לשמאל">שמאל</button>' +
          '<button type="button" data-tb="va-t" title="יישור אנכי למעלה">⤒</button>' +
          '<button type="button" data-tb="va-m" title="יישור אנכי לאמצע">↕</button>' +
          '<button type="button" data-tb="va-b" title="יישור אנכי למטה">⤓</button>';
        document.body.appendChild(bar);

        bar.addEventListener('mousedown', (ev) => ev.preventDefault());
        bar.addEventListener('click', (ev) => {
          const btn = ev.target && ev.target.closest ? ev.target.closest('button[data-tb]') : null;
          if (!btn) return;
          const act = btn.dataset.tb;
          if (act === 'row-above' || act === 'row-below') {
            mutateActiveTable((srcTbl, curC) => {
              const trs = [...srcTbl.querySelectorAll('tr')];
              const refTr = trs[curC.r] || trs[trs.length - 1];
              if (!refTr) return curC;
              let parent = refTr.parentElement;
              if (parent && parent.tagName === 'THEAD' && act === 'row-below') {
                parent = srcTbl.querySelector('tbody') || srcTbl;
              }
              const colsN = Math.max(1, [...refTr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH').reduce((n, c) => n + (parseInt(c.getAttribute('colspan') || '1', 10) || 1), 0));
              const ntr = document.createElement('tr');
              const cellTag = parent && parent.tagName === 'THEAD' ? 'th' : 'td';
              for (let i = 0; i < colsN; i++) {
                const nc = document.createElement(cellTag);
                nc.innerHTML = '<br>';
                ntr.appendChild(nc);
              }
              if (parent && parent.tagName === 'TBODY' && refTr.parentElement && refTr.parentElement.tagName === 'THEAD') {
                parent.insertBefore(ntr, parent.firstChild);
              } else if (act === 'row-above') {
                refTr.parentElement.insertBefore(ntr, refTr);
              } else {
                refTr.parentElement.insertBefore(ntr, refTr.nextSibling);
              }
              return { r: act === 'row-below' ? curC.r + 1 : curC.r, c: curC.c };
            });
          } else if (act === 'col-right' || act === 'col-left') {
            mutateActiveTable((srcTbl, curC) => {
              const before = act === 'col-right';
              const trs = [...srcTbl.querySelectorAll('tr')];
              trs.forEach((tr) => {
                const cells = [...tr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH');
                const ref = cells[curC.c] || cells[cells.length - 1];
                const tag = (tr.parentElement && tr.parentElement.tagName === 'THEAD') ? 'th' : 'td';
                const nc = document.createElement(tag);
                nc.innerHTML = '<br>';
                if (ref) tr.insertBefore(nc, before ? ref : ref.nextSibling);
                else tr.appendChild(nc);
              });
              const cg = srcTbl.querySelector('colgroup');
              if (cg) {
                const ncols = cg.children.length + 1;
                const nc = document.createElement('col');
                cg.appendChild(nc);
                if (srcTbl.getAttribute('data-tbl-fit') !== 'content') {
                  [...cg.children].forEach((c) => { c.style.width = (100 / ncols).toFixed(2) + '%'; });
                }
              }
              return { r: curC.r, c: before ? curC.c : curC.c + 1 };
            });
          } else if (act === 'del-row') {
            mutateActiveTable((srcTbl, curC) => {
              const trs = [...srcTbl.querySelectorAll('tr')];
              if (trs.length <= 1) { srcTbl.remove(); return { r: 0, c: 0 }; }
              if (trs[curC.r]) trs[curC.r].remove();
              return { r: Math.max(0, Math.min(curC.r, trs.length - 2)), c: curC.c };
            });
          } else if (act === 'del-col') {
            mutateActiveTable((srcTbl, curC) => {
              const trs = [...srcTbl.querySelectorAll('tr')];
              const firstCells = trs[0] ? [...trs[0].children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH') : [];
              if (firstCells.length <= 1) { srcTbl.remove(); return { r: 0, c: 0 }; }
              trs.forEach((tr) => {
                const cells = [...tr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH');
                if (cells[curC.c]) cells[curC.c].remove();
              });
              const cg = srcTbl.querySelector('colgroup');
              if (cg && cg.children[curC.c]) {
                cg.children[curC.c].remove();
                const remN = cg.children.length;
                if (remN && srcTbl.getAttribute('data-tbl-fit') !== 'content') {
                  [...cg.children].forEach((c) => { c.style.width = (100 / remN).toFixed(2) + '%'; });
                }
              }
              return { r: curC.r, c: Math.max(0, curC.c - 1) };
            });
          } else if (act === 'del-tbl') {
            mutateActiveTable((srcTbl) => { srcTbl.remove(); return { r: 0, c: 0 }; }, false);
            say('הטבלה נמחקה');
          } else if (act === 'merge') {
            if (selectedCoords.length < 2) {
              say('סמנו לפחות שני תאים (Shift + לחיצה או גרירה) כדי למזג');
              return;
            }
            mutateActiveTable((srcTbl, curC, sel) => {
              const rs = sel.map((p) => p.r);
              const cs = sel.map((p) => p.c);
              const minR = Math.min(...rs), maxR = Math.max(...rs);
              const minC = Math.min(...cs), maxC = Math.max(...cs);
              const anchor = getSrcCell(srcTbl, { r: minR, c: minC });
              if (!anchor) return curC;
              let mergedHtml = anchor.innerHTML === '<br>' ? '' : anchor.innerHTML;
              let spanCols = 0;
              const trs = [...srcTbl.querySelectorAll('tr')];
              for (let r = minR; r <= maxR; r++) {
                const tr = trs[r];
                if (!tr) continue;
                const rowCells = [...tr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH');
                const toRm = [];
                for (let c = minC; c <= maxC; c++) {
                  const target = rowCells[c];
                  if (!target) continue;
                  if (r === minR) spanCols += Math.max(1, parseInt(target.getAttribute('colspan') || '1', 10) || 1);
                  if (r === minR && c === minC) continue;
                  const txt = target.innerHTML === '<br>' ? '' : target.innerHTML.trim();
                  if (txt) mergedHtml += (mergedHtml ? ' ' : '') + txt;
                  toRm.push(target);
                }
                toRm.forEach((x) => x.remove());
              }
              anchor.innerHTML = mergedHtml || '<br>';
              if (spanCols > 1) anchor.setAttribute('colspan', String(spanCols));
              const rowSpan = maxR - minR + 1;
              if (rowSpan > 1) anchor.setAttribute('rowspan', String(rowSpan));
              return { r: minR, c: minC };
            });
          } else if (act === 'split') {
            mutateActiveTable((srcTbl, curC) => {
              const cell = getSrcCell(srcTbl, curC);
              if (!cell) return curC;
              const cs = Math.max(1, parseInt(cell.getAttribute('colspan') || '1', 10) || 1);
              const rs = Math.max(1, parseInt(cell.getAttribute('rowspan') || '1', 10) || 1);
              if (cs <= 1 && rs <= 1) { say('בחרו תא ממוזג לפיצול'); return curC; }
              cell.removeAttribute('colspan');
              cell.removeAttribute('rowspan');
              const trs = [...srcTbl.querySelectorAll('tr')];
              for (let dr = 0; dr < rs; dr++) {
                const tr = trs[curC.r + dr];
                if (!tr) continue;
                const tag = (tr.parentElement && tr.parentElement.tagName === 'THEAD') ? 'th' : 'td';
                const startDc = dr === 0 ? 1 : 0;
                const rowCells = [...tr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH');
                const refAfter = rowCells[curC.c];
                for (let dc = startDc; dc < cs; dc++) {
                  const nc = document.createElement(tag);
                  nc.innerHTML = '<br>';
                  if (dr === 0) tr.insertBefore(nc, cell.nextSibling);
                  else if (refAfter) tr.insertBefore(nc, refAfter);
                  else tr.appendChild(nc);
                }
              }
              return curC;
            });
          } else if (/^al-(r|c|l)$/.test(act)) {
            const alignVal = act === 'al-c' ? 'center' : (act === 'al-l' ? 'left' : 'right');
            mutateActiveTable((srcTbl, curC, sel) => {
              (sel.length ? sel : [curC]).forEach((pt) => {
                const cell = getSrcCell(srcTbl, pt);
                if (cell) cell.style.textAlign = alignVal;
              });
              return curC;
            });
          } else if (/^va-(t|m|b)$/.test(act)) {
            const vVal = act === 'va-m' ? 'middle' : (act === 'va-b' ? 'bottom' : 'top');
            mutateActiveTable((srcTbl, curC, sel) => {
              (sel.length ? sel : [curC]).forEach((pt) => {
                const cell = getSrcCell(srcTbl, pt);
                if (cell) cell.style.verticalAlign = vVal;
              });
              return curC;
            });
          }
        });
      }
    }

    initTableUiChrome();
    setTimeout(initTableUiChrome, 140);

    // Wire live-editing, selection, Tab/Enter, and Border Painter on #pages
    if (pagesWrapEl) {
      pagesWrapEl.addEventListener('mousedown', (e) => {
        const td = e.target && e.target.closest ? e.target.closest('table.bk-tbl td, table.bk-tbl th') : null;
        if (!td || !pagesWrapEl.contains(td)) {
          if (activeTblId && !(e.target && e.target.closest && e.target.closest('#tblbar, #rp-tbl, #v26TblTabBtn'))) {
            finishLiveCellEdit(false);
            clearCellSelectionUi();
            activeTblId = null;
            activeCellCoord = null;
            syncContextualTableTab(false);
            positionTblBar();
          }
          return;
        }
        const liveTbl = td.closest('table.bk-tbl');
        const tblId = liveTbl.dataset.tblId || ('tbl_' + (liveTbl.dataset.i || '0'));
        const r = parseInt(td.parentElement && td.parentElement.dataset.r || '0', 10) || 0;
        const c = parseInt(td.dataset.c || '0', 10) || 0;

        if (painterActive) {
          e.preventDefault();
          e.stopPropagation();
          activeTblId = tblId;
          activeCellCoord = { r, c };
          mutateActiveTable((srcTbl, curC) => {
            const cell = getSrcCell(srcTbl, curC);
            if (cell) cell.style.border = painterSpec.width + 'pt ' + painterSpec.style + ' ' + painterSpec.color;
          }, false);
          return;
        }

        if (e.shiftKey && activeTblId === tblId && activeCellCoord) {
          e.preventDefault();
          const minR = Math.min(activeCellCoord.r, r), maxR = Math.max(activeCellCoord.r, r);
          const minC = Math.min(activeCellCoord.c, c), maxC = Math.max(activeCellCoord.c, c);
          selectedCoords = [];
          for (let rr = minR; rr <= maxR; rr++) {
            for (let cc = minC; cc <= maxC; cc++) selectedCoords.push({ r: rr, c: cc });
          }
          applyCellSelectionUi(tblId);
          return;
        }

        clearCellSelectionUi();
        dragAnchor = { tblId, r, c };
        isDraggingSel = true;
      }, true);

      pagesWrapEl.addEventListener('mousemove', (e) => {
        if (!isDraggingSel || !dragAnchor) return;
        const td = e.target && e.target.closest ? e.target.closest('table.bk-tbl td, table.bk-tbl th') : null;
        if (!td || !pagesWrapEl.contains(td)) return;
        const liveTbl = td.closest('table.bk-tbl');
        const tblId = liveTbl && (liveTbl.dataset.tblId || ('tbl_' + (liveTbl.dataset.i || '0')));
        if (tblId !== dragAnchor.tblId) return;
        const r = parseInt(td.parentElement && td.parentElement.dataset.r || '0', 10) || 0;
        const c = parseInt(td.dataset.c || '0', 10) || 0;
        if (r === dragAnchor.r && c === dragAnchor.c) return;
        const minR = Math.min(dragAnchor.r, r), maxR = Math.max(dragAnchor.r, r);
        const minC = Math.min(dragAnchor.c, c), maxC = Math.max(dragAnchor.c, c);
        selectedCoords = [];
        for (let rr = minR; rr <= maxR; rr++) {
          for (let cc = minC; cc <= maxC; cc++) selectedCoords.push({ r: rr, c: cc });
        }
        applyCellSelectionUi(tblId);
      });

      window.addEventListener('mouseup', () => {
        isDraggingSel = false;
        dragAnchor = null;
      });

      pagesWrapEl.addEventListener('click', (e) => {
        const td = e.target && e.target.closest ? e.target.closest('table.bk-tbl td, table.bk-tbl th') : null;
        if (!td || !pagesWrapEl.contains(td)) return;
        if (painterActive) return;
        if (selectedCoords.length > 1) return;
        beginLiveCellEdit(td);
      });

      // Clicking outside #pages (e.g., toolbar/sidebar/editor) also commits & finishes active cell edit
      document.addEventListener('mousedown', (e) => {
        if (!liveCellEl && !window.__tblTyping) return;
        const tgt = e.target;
        if (tgt && tgt.closest && tgt.closest('table.bk-tbl, #tblbar, #rp-tbl, #v26TblTabBtn')) return;
        if (tgt && pagesWrapEl.contains(tgt)) return; // handled by pagesWrapEl mousedown
        finishLiveCellEdit(false);
        clearCellSelectionUi();
        activeTblId = null;
        activeCellCoord = null;
        syncContextualTableTab(false);
        positionTblBar();
      }, true);

      let _tblPersistT = null;
      pagesWrapEl.addEventListener('input', (e) => {
        if (!liveCellEl || !pagesWrapEl.contains(liveCellEl)) return;
        if (e.target !== liveCellEl && !liveCellEl.contains(e.target)) return;
        e.stopPropagation();
        window.__tblTyping = true;
        _lastCellCaretOff = readCellCaretOff(liveCellEl);
        const srcTbl = getSrcTbl(activeTblId);
        const srcCell = getSrcCell(srcTbl, activeCellCoord);
        if (srcCell) {
          const rawCellHtml = (liveCellEl.innerHTML || '').replace(/\scontenteditable="[^"]*"/gi, '');
          srcCell.innerHTML = (typeof clean2 === 'function' ? clean2(rawCellHtml) : rawCellHtml) || '<br>';
          _tblDirtyRender = true;
          clearTimeout(_tblPersistT);
          _tblPersistT = setTimeout(() => {
            try { localStorage.setItem('bk3', JSON.stringify({ S, html: ed.innerHTML })); } catch (_) {}
          }, 500);
        }
      });

      pagesWrapEl.addEventListener('keydown', (e) => {
        if (!liveCellEl || !pagesWrapEl.contains(liveCellEl)) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          finishLiveCellEdit(false);
          return;
        }
        if (e.key === 'Tab') {
          e.preventDefault();
          e.stopPropagation();
          const srcTbl = getSrcTbl(activeTblId);
          if (!srcTbl) return;
          const allCells = [];
          srcTbl.querySelectorAll('tr').forEach((tr, ri) => {
            [...tr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH').forEach((_, ci) => {
              allCells.push({ r: ri, c: ci });
            });
          });
          const curIdx = allCells.findIndex((pt) => pt.r === activeCellCoord.r && pt.c === activeCellCoord.c);
          const nextIdx = e.shiftKey ? curIdx - 1 : curIdx + 1;
          if (nextIdx >= 0 && nextIdx < allCells.length) {
            const nxt = allCells[nextIdx];
            syncLiveCellToSrc();
            const needRender = _tblDirtyRender || !!window.__tblPendingRender;
            finishLiveCellEdit(true);
            if (needRender) {
              _tblDirtyRender = false;
              window.__tblPendingRender = false;
              if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
              else render();
              try { localStorage.setItem('bk3', JSON.stringify({ S, html: ed.innerHTML })); } catch (_) {}
            }
            focusLiveCell(activeTblId, nxt.r, nxt.c);
          } else if (!e.shiftKey && curIdx === allCells.length - 1) {
            // Word behavior: Tab from very last cell inserts a new row and focuses first cell of new row
            syncLiveCellToSrc();
            mutateActiveTable((tbl, curC) => {
              const trs = [...tbl.querySelectorAll('tr')];
              const lastTr = trs[trs.length - 1];
              const body = tbl.querySelector('tbody') || tbl;
              const colsN = lastTr ? [...lastTr.children].filter((c) => c.tagName === 'TD' || c.tagName === 'TH').reduce((n, c) => n + (parseInt(c.getAttribute('colspan') || '1', 10) || 1), 0) : 1;
              const ntr = document.createElement('tr');
              for (let i = 0; i < colsN; i++) {
                const nc = document.createElement('td');
                nc.innerHTML = '<br>';
                ntr.appendChild(nc);
              }
              body.appendChild(ntr);
              return { r: trs.length, c: 0 };
            });
          }
          return;
        }

        if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey) {
          e.preventDefault();
          e.stopPropagation();
          let brOk = false;
          try { brOk = !!document.execCommand('insertLineBreak'); } catch (_) {}
          if (!brOk) {
            const sel = getSelection();
            if (sel && sel.rangeCount) {
              const r = sel.getRangeAt(0);
              r.deleteContents();
              const br = document.createElement('br');
              r.insertNode(br);
              r.setStartAfter(br);
              r.collapse(true);
              sel.removeAllRanges();
              sel.addRange(r);
            }
          }
          window.__tblTyping = true;
          _lastCellCaretOff = readCellCaretOff(liveCellEl);
          const srcTbl = getSrcTbl(activeTblId);
          const srcCell = getSrcCell(srcTbl, activeCellCoord);
          if (srcCell) {
            const rawCellHtml = (liveCellEl.innerHTML || '').replace(/\scontenteditable="[^"]*"/gi, '');
            srcCell.innerHTML = (typeof clean2 === 'function' ? clean2(rawCellHtml) : rawCellHtml) || '<br>';
            _tblDirtyRender = true;
            clearTimeout(_tblPersistT);
            _tblPersistT = setTimeout(() => {
              try { localStorage.setItem('bk3', JSON.stringify({ S, html: ed.innerHTML })); } catch (_) {}
            }, 500);
          }
        }
      }, true);

      const pwScroll = $('pagesWrap');
      if (pwScroll) pwScroll.addEventListener('scroll', positionTblBar, { passive: true });
      window.addEventListener('resize', positionTblBar, { passive: true });
    }
  })();

  // Initialize UI and re-render with upgraded engine
}
