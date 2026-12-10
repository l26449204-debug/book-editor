if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 18. AUTO SOURCES INDEX (מפתח מקורות אוטומטי)
  // ========================================================================
  (function initSourcesIndexV25() {
    if (window.__v25SrcIdxInit) return;
    window.__v25SrcIdxInit = true;

    function collectSourcesFromPages(pageRecords) {
      const eng = window.__v25CitationsEngine;
      if (!eng) return [];
      const tractates = eng.getTractates();
      const skipSet = new Set(Array.isArray(S.srcIdxSkip) ? S.srcIdxSkip : []);
      const map = new Map();

      (pageRecords || []).forEach((rec) => {
        if (!rec || rec.isEndnotes) return;
        const text = (rec.plainText || '') + (S.srcIdxIncFn !== false ? (' ' + (rec.fnPlainText || '')) : '');
        const hits = eng.scanTextForCitations(text, tractates);
        hits.forEach((h) => {
          const tr = (h.entry && h.entry.full) || h.rawTractate;
          const dafHeb = window.toHebrewGematria(h.daf, false);
          const am = h.amud === 'a' ? ' ע״א' : h.amud === 'b' ? ' ע״ב' : '';
          const key = tr + '|' + h.daf + '|' + (h.amud || '');
          if (skipSet.has(key)) return;
          if (!map.has(key)) {
            map.set(key, {
              key,
              tractate: tr,
              orderIdx: (h.entry && h.entry.orderIdx != null) ? h.entry.orderIdx : 999,
              daf: h.daf,
              amud: h.amud || '',
              label: tr + ' ' + dafHeb + am,
              pages: []
            });
          }
          const item = map.get(key);
          const pl = rec.pageLabel || String(rec.realNum || rec.k + 1);
          if (!item.pages.includes(pl)) item.pages.push(pl);
        });
      });

      // Manual entries added by user
      (Array.isArray(S.srcIdxManual) ? S.srcIdxManual : []).forEach((m) => {
        if (!m || !m.label) return;
        const key = 'manual|' + m.label;
        if (skipSet.has(key)) return;
        map.set(key, {
          key,
          tractate: m.tractate || m.label,
          orderIdx: 998,
          daf: Number(m.daf) || 0,
          amud: '',
          label: m.label,
          pages: [String(m.pages || '—')]
        });
      });

      const list = [...map.values()];
      list.sort((a, b) => {
        if (S.srcIdxOrder === 'ab') {
          const c = a.tractate.localeCompare(b.tractate, 'he');
          if (c !== 0) return c;
        } else {
          if (a.orderIdx !== b.orderIdx) return a.orderIdx - b.orderIdx;
          const c = a.tractate.localeCompare(b.tractate, 'he');
          if (c !== 0) return c;
        }
        if (a.daf !== b.daf) return a.daf - b.daf;
        return String(a.amud).localeCompare(String(b.amud));
      });
      return list;
    }

    window.__v25CollectSources = collectSourcesFromPages;

    window.__v25BuildSourcesIndexPages = function buildSourcesIndexPages(pageRecords, nextPageMeta, lgp, bn, M) {
      const items = collectSourcesFromPages(pageRecords);
      if (!items.length) return { html: '', count: 0 };
      const rows = [];
      let lastTr = '';
      items.forEach((it) => {
        if (it.tractate !== lastTr) {
          lastTr = it.tractate;
          rows.push({ kind: 'head', text: it.tractate });
        }
        rows.push({ kind: 'entry', text: it.label, pages: it.pages.join(', ') });
      });

      const perPage = 44;
      let html = '';
      let count = 0;
      for (let i = 0; i < rows.length; i += perPage) {
        const chunk = rows.slice(i, i + perPage);
        const meta = nextPageMeta();
        const pn = '<span class="pn">' + (S.hbar === false ? esc(meta.pageLabel) : (meta.odd ? '| ' + esc(meta.pageLabel) : esc(meta.pageLabel) + ' |')) + '</span>';
        const rh = typeof window.__v26BuildRunningHeaderHtml === 'function'
          ? window.__v26BuildRunningHeaderHtml({ odd: !!meta.odd, pageLabel: meta.pageLabel, bookName: bn || 'מפתח מקורות', chapName: 'מפתח מקורות' })
          : (S.hs === 'lg' || S.hs === 'no' ? '' :
            S.hs === 'nm' ? '<div class="rh nm"><span class="pn">' + esc(meta.pageLabel) + '</span></div>' :
            '<div class="rh">' + (meta.odd ? '<span class="rt">מפתח מקורות</span>' + pn : pn + '<span class="rt e">' + esc(bn || 'מפתח מקורות') + '</span>') + '</div>');
        const rowsHtml = chunk.map((r) =>
          r.kind === 'head'
            ? '<div class="idx-letter">' + esc(r.text) + '</div>'
            : '<div class="idx-row"><span class="idx-term">' + esc(r.text) + '</span><span class="idx-dots"></span><span class="idx-pgs">' + esc(r.pages) + '</span></div>'
        ).join('');
        html += '<section class="page idx-page v25-src-idx ' + meta.oddCls + '" data-page-num="' + meta.realNum + '">' +
          lgp + rh + '<div class="num">' + esc(meta.pageLabel) + '</div>' +
          '<div class="idx-wrap">' + (count === 0 ? '<h2 class="idx-h">מפתח מקורות</h2>' : '') +
          '<div class="idx-cols">' + rowsHtml + '</div></div></section>';
        count++;
      }
      return { html, count };
    };

    const dlg = document.createElement('div');
    dlg.id = 'v25SrcIdxDlg';
    dlg.hidden = true;
    dlg.style.cssText = 'position:fixed;inset:0;z-index:99993;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:12px;direction:rtl;font-family:var(--ui,sans-serif)';
    dlg.innerHTML =
      '<div class="v25-modal-card" style="width:min(680px,96vw)">' +
        '<div class="v25-modal-hd"><span>📚 מפתח מקורות אוטומטי</span><button type="button" class="btn" id="v25SiClose">✕</button></div>' +
        '<div class="v25-modal-bd">' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:.84rem">' +
            '<label class="chk"><input type="checkbox" id="v25SiOn"> כלול עמוד «מפתח מקורות» בסוף הספר</label>' +
            '<label class="chk"><input type="checkbox" id="v25SiFn" checked> כלול הערות שוליים</label>' +
            '<label class="f" style="flex-direction:row;align-items:center;gap:6px">מיון:<select id="v25SiOrd"><option value="shas">לפי סדר הש״ס</option><option value="ab">לפי א״ב</option></select></label>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
            '<input id="v25SiManLbl" type="text" placeholder="מקור ידני (למשל: רמב״ם הל׳ שבת פ״א)" style="flex:1;padding:5px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:.83rem">' +
            '<input id="v25SiManPg" type="text" placeholder="עמודים (א׳, ד׳)" style="width:120px;padding:5px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:.83rem">' +
            '<button type="button" class="btn" id="v25SiManAdd">+ הוסף ידנית</button>' +
          '</div>' +
          '<div id="v25SiList" style="max-height:300px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:8px;padding:8px"></div>' +
        '</div>' +
        '<div class="v25-modal-ft">' +
          '<button type="button" class="btn" id="v25SiResetSkip">שחזר מקורות שדולגו</button>' +
          '<div style="display:flex;gap:6px"><button type="button" class="btn" id="v25SiRefresh">🔄 רענן מפתח</button><button type="button" class="btn pri" id="v25SiDone">שמור ועדכן</button></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dlg);

    function renderSiList() {
      const items = collectSourcesFromPages(window.__v25LastPageRecords || []);
      const box = $('v25SiList');
      if (!items.length) {
        box.innerHTML = '<div style="text-align:center;color:#64748b;padding:16px">לא זוהו מקורות בגוף הספר. ודאו שכתבתם הפניות כמו «ברכות ב ע״א».</div>';
        return;
      }
      box.innerHTML = items.map((it) =>
        '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 6px;border-bottom:1px solid #f1f5f9;font-size:.83rem">' +
          '<span><b>' + esc(it.label) + '</b> — עמ׳ ' + esc(it.pages.join(', ')) + '</span>' +
          '<button type="button" class="btn" data-si-skip="' + esc(it.key) + '" style="font-size:.74rem;padding:2px 6px">דלג</button>' +
        '</div>'
      ).join('');
      box.querySelectorAll('button[data-si-skip]').forEach((b) => {
        b.onclick = () => {
          const k = b.getAttribute('data-si-skip');
          if (!S.srcIdxSkip.includes(k)) S.srcIdxSkip.push(k);
          renderSiList();
        };
      });
    }

    function openSiDlg() {
      $('v25SiOn').checked = !!S.srcIdxOn;
      $('v25SiFn').checked = S.srcIdxIncFn !== false;
      $('v25SiOrd').value = S.srcIdxOrder || 'shas';
      dlg.hidden = false;
      dlg.style.display = 'flex';
      renderSiList();
    }
    const closeSi = () => { dlg.hidden = true; dlg.style.display = 'none'; };
    $('v25SiClose').onclick = closeSi;
    $('v25SiOn').onchange = (e) => { S.srcIdxOn = e.target.checked; };
    $('v25SiFn').onchange = (e) => { S.srcIdxIncFn = e.target.checked; renderSiList(); };
    $('v25SiOrd').onchange = (e) => { S.srcIdxOrder = e.target.value; renderSiList(); };
    $('v25SiManAdd').onclick = () => {
      const l = $('v25SiManLbl').value.trim();
      if (!l) return;
      S.srcIdxManual.push({ label: l, pages: $('v25SiManPg').value.trim() || '—' });
      $('v25SiManLbl').value = ''; $('v25SiManPg').value = '';
      renderSiList();
    };
    $('v25SiResetSkip').onclick = () => { S.srcIdxSkip = []; renderSiList(); };
    $('v25SiRefresh').onclick = () => { render(); renderSiList(); say('מפתח המקורות רוענן לפי העימוד הנוכחי'); };
    $('v25SiDone').onclick = () => { S.srcIdxOn = $('v25SiOn').checked; render(); closeSi(); say(S.srcIdxOn ? 'עמוד מפתח מקורות עודכן בסוף הספר' : 'מפתח המקורות כובה'); };

    setTimeout(() => {
      const host = $('addDiv') && $('addDiv').parentElement;
      if (host && !$('v25SrcIdxBtn')) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn'; b.id = 'v25SrcIdxBtn';
        b.title = 'יצירת מפתח מקורות אוטומטי בסוף הספר';
        b.textContent = '📚 מפתח מקורות';
        b.onclick = openSiDlg;
        host.appendChild(b);
      }
    }, 115);
  })();

}
