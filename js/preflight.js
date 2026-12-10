if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 15. PREFLIGHT CHECK (בדיקה לפני דפוס)
  // ========================================================================
  (function initPreflightV25() {
    if (window.__v25PreflightInit) return;
    window.__v25PreflightInit = true;

    const ignoredIds = new Set();
    let lastItems = [];

    const dlg = document.createElement('div');
    dlg.id = 'v25PreflightDlg';
    dlg.hidden = true;
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-label', 'בדיקה לפני דפוס');
    dlg.innerHTML =
      '<div class="v25-pf-card">' +
        '<div class="v25-modal-hd"><span>✓ בדיקה לפני דפוס (Preflight)</span><div style="display:flex;gap:6px"><button type="button" class="btn" id="v25PfRun">🔄 סרוק שוב</button><button type="button" class="btn" id="v25PfExp">📄 ייצא דוח (.txt)</button><button type="button" class="btn" id="v25PfClose">✕</button></div></div>' +
        '<div id="v25PfSummary" style="padding:8px 14px;background:#f1f5f9;border-bottom:1px solid #e2e8f0;font-size:.84rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"></div>' +
        '<div id="v25PfList" style="padding:10px 14px;overflow-y:auto;flex:1"></div>' +
      '</div>';
    document.body.appendChild(dlg);

    function runPreflightScan() {
      if (window._flushLiveEdit) window._flushLiveEdit();
      const items = [];
      const addItem = (id, sev, title, detail, paraIdx, pageEl) => {
        if (ignoredIds.has(id)) return;
        items.push({ id, sev, title, detail, paraIdx, pageEl });
      };

      const ps = [...ed.children];
      // 1. Double spaces & orphan punctuation in editor text
      ps.forEach((p, idx) => {
        const txt = p.textContent || '';
        if (/ {2,}/.test(txt)) {
          addItem('dblsp_' + idx, 'warn', 'רווחים כפולים', 'פסקה ' + (idx + 1) + ': «' + txt.trim().slice(0, 48) + '»', idx, null);
        }
        if (/(?:^|\n)\s*[,.;:!?]/.test(txt)) {
          addItem('orpunct_' + idx, 'warn', 'סימן פיסוק בראש שורה', 'פסקה ' + (idx + 1) + ': «' + txt.trim().slice(0, 48) + '»', idx, null);
        }
        // Broken / oversized images
        p.querySelectorAll('img.book-image').forEach((im, imIdx) => {
          const src = im.getAttribute('src') || '';
          if (!src || (im.complete && im.naturalWidth === 0)) {
            addItem('imgmiss_' + idx + '_' + imIdx, 'error', 'תמונה חסרה או פגומה', 'פסקה ' + (idx + 1), idx, null);
          } else if (src.length > 3 * 1024 * 1024) {
            addItem('imgbig_' + idx + '_' + imIdx, 'warn', 'תמונה כבדה מאוד (' + (src.length / (1024 * 1024)).toFixed(1) + 'MB)', 'פסקה ' + (idx + 1) + ' — מומלץ להקטין', idx, null);
          }
        });
      });

      // 2. Rendered pages checks
      const pages = [...document.querySelectorAll('#pages > .page, #pages .page')];
      pages.forEach((pg, pIdx) => {
        if (pg.classList.contains('cvr') || pg.classList.contains('toc-page') || pg.classList.contains('v25-blank-pad')) return;
        const pNum = pg.getAttribute('data-page-num') || String(pIdx + 1);
        const fnBox = pg.querySelector('.footnotes');
        if (fnBox && fnBox.scrollHeight > fnBox.clientHeight + 4) {
          addItem('fnov_' + pIdx, 'error', 'הערת שוליים גולשת / נחתכת', 'עמוד ' + pNum, null, pg);
        }
        const mc = pg.querySelector('.mc');
        if (mc) {
          const bodyTxt = (mc.textContent || '').trim();
          if (bodyTxt.length < 15 && !mc.querySelector('img')) {
            addItem('emptypg_' + pIdx, 'warn', 'עמוד ריק או כמעט ריק', 'עמוד ' + pNum + ' (' + bodyTxt.length + ' תווים)', null, pg);
          }
          const kids = [...mc.children].filter((el) => el.tagName === 'P');
          if (kids.length) {
            const lastP = kids[kids.length - 1];
            if (lastP.classList.contains('s-title') || lastP.classList.contains('s-sub') || lastP.classList.contains('s-h3')) {
              const pi = lastP.dataset && lastP.dataset.i ? +lastP.dataset.i : null;
              addItem('headbot_' + pIdx, 'error', 'כותרת בודדת בתחתית עמוד', 'עמוד ' + pNum + ': «' + (lastP.textContent || '').trim().slice(0, 40) + '»', pi, pg);
            }
          }
          // Runt detection (very short single final word on last line of long paragraph)
          kids.forEach((pEl) => {
            if (!pEl.classList.contains('s-body') && !pEl.classList.contains('s-quote')) return;
            const words = (pEl.textContent || '').trim().split(/\s+/);
            if (words.length < 18) return;
            const lastW = words[words.length - 1] || '';
            if (lastW.length <= 3) {
              try {
                const r = document.createRange();
                r.selectNodeContents(pEl);
                const rects = [...r.getClientRects()].filter((rc) => rc.width > 1 && rc.height > 3);
                if (rects.length >= 2) {
                  const lastR = rects[rects.length - 1];
                  const prevR = rects[rects.length - 2];
                  if (Math.abs(lastR.top - prevR.top) > 4 && lastR.width < prevR.width * 0.18) {
                    const pi = pEl.dataset && pEl.dataset.i ? +pEl.dataset.i : null;
                    addItem('runt_' + pIdx + '_' + pi, 'info', 'מילה קצרה בודדת בשורה האחרונה', 'עמוד ' + pNum + ' — «' + lastW + '»', pi, pg);
                  }
                }
              } catch (_) {}
            }
          });
        }
      });

      // 3. Fonts check
      if (document.fonts && typeof document.fonts.check === 'function' && S.fo) {
        const checked = new Set();
        Object.values(S.fo).forEach((val) => {
          const fam = String(val || '').replace(/^s:/, '').trim();
          if (!fam || checked.has(fam)) return;
          checked.add(fam);
          try {
            if (!document.fonts.check('12pt "' + fam + '"')) {
              addItem('font_' + fam, 'warn', 'גופן לא זוהה כטעון בדפדפן', 'גופן: ' + fam, null, null);
            }
          } catch (_) {}
        });
      }

      lastItems = items;
      renderPreflightList();
    }

    function renderPreflightList() {
      const errs = lastItems.filter((x) => x.sev === 'error').length;
      const warns = lastItems.filter((x) => x.sev === 'warn').length;
      const infos = lastItems.filter((x) => x.sev === 'info').length;
      const totPgs = window.__v25LastTotalPages || document.querySelectorAll('#pages .page').length;
      const sig16 = window.calcSignaturePadding(totPgs).find((x) => x.mult === 16);
      $('v25PfSummary').innerHTML =
        '<span><b>סה״כ ממצאים:</b> ' + lastItems.length + ' (שגיאות: ' + errs + ', אזהרות: ' + warns + ', מידע: ' + infos + ')</span>' +
        '<span><b>קונטרס (16):</b> ' + totPgs + ' עמ׳' + (sig16 && sig16.add ? ' (+' + sig16.add + ' ריקים ל-' + sig16.target + ')' : ' (כפולה מדויקת ✓)') + '</span>';

      const listEl = $('v25PfList');
      if (!lastItems.length) {
        listEl.innerHTML = '<div style="padding:20px;text-align:center;color:#166534;font-weight:700">✓ לא נמצאו בעיות! הספר מוכן לדפוס.</div>';
        return;
      }
      const sevHeb = { error: 'שגיאה', warn: 'אזהרה', info: 'מידע' };
      listEl.innerHTML = lastItems.map((it, idx) =>
        '<div class="v25-pf-item" data-pf-idx="' + idx + '">' +
          '<span class="v25-pf-sev ' + it.sev + '">' + sevHeb[it.sev] + '</span>' +
          '<div><div style="font-weight:700;font-size:.86rem">' + esc(it.title) + '</div><div style="font-size:.8rem;color:#475569">' + esc(it.detail) + '</div></div>' +
          '<button type="button" class="btn" data-pf-ign="' + esc(it.id) + '" style="font-size:.76rem;padding:3px 7px">התעלם</button>' +
        '</div>'
      ).join('');

      listEl.querySelectorAll('.v25-pf-item').forEach((row) => {
        row.onclick = (e) => {
          const ignBtn = e.target.closest('button[data-pf-ign]');
          if (ignBtn) {
            e.stopPropagation();
            ignoredIds.add(ignBtn.getAttribute('data-pf-ign'));
            runPreflightScan();
            return;
          }
          const idx = +row.getAttribute('data-pf-idx');
          const it = lastItems[idx];
          if (!it) return;
          dlg.hidden = true;
          if (it.paraIdx != null && ed.children[it.paraIdx]) {
            window.__v25FlashParagraph(ed.children[it.paraIdx]);
          } else if (it.pageEl) {
            try { it.pageEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
          }
        };
      });
    }

    $('v25PfClose').onclick = () => { dlg.hidden = true; };
    $('v25PfRun').onclick = runPreflightScan;
    $('v25PfExp').onclick = () => {
      const sevHeb = { error: 'שגיאה', warn: 'אזהרה', info: 'מידע' };
      const lines = ['דוח בדיקה לפני דפוס — ' + new Date().toLocaleString('he-IL'), 'סה״כ ממצאים: ' + lastItems.length, ''];
      lastItems.forEach((it, i) => lines.push((i + 1) + '. [' + sevHeb[it.sev] + '] ' + it.title + ' — ' + it.detail));
      const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'preflight-report.txt';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };

    setTimeout(() => {
      const host = $('addDiv') && $('addDiv').parentElement;
      if (host && !$('v25PreflightBtn')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn';
        btn.id = 'v25PreflightBtn';
        btn.title = 'בדיקה אוטומטית לפני דפוס (הערות גולשות, שורות יתומות, רווחים, גופנים ותמונות)';
        btn.textContent = '✓ בדיקה לפני דפוס';
        btn.onclick = () => { dlg.hidden = false; runPreflightScan(); };
        host.appendChild(btn);
      }
    }, 90);
  })();

}
