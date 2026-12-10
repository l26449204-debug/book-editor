if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 19. REFERENCE PHOTO OVERLAY ("שכבת השוואה לצילום") + DRAGGABLE GUIDES
  // ========================================================================
  (function initReferenceOverlayV26() {
    if (window.__v26RefOverlay) return;

    const st = {
      active: false,
      src: '',
      opacity: 0.45,
      scale: 100,
      x: 0,
      y: 0,
      rotate: 0,
      locked: true,
      hidden: false,
      sideBySide: false,
      showGuides: true,
      pageIdx: 0,
      guides: { top: 0.11, bottom: 0.11, right: 0.13, left: 0.13, fn: 0.78 }
    };

    let fileInp = null;
    let barEl = null;
    let sbsEl = null;

    function getPagesList() {
      return [...document.querySelectorAll('#pages > section.page, #pages > .page')];
    }

    function getTargetPage() {
      const list = getPagesList();
      if (!list.length) return null;
      if (st.pageIdx >= list.length) st.pageIdx = list.length - 1;
      if (st.pageIdx < 0) st.pageIdx = 0;
      return list[st.pageIdx] || list[0];
    }

    function getPageDimsMm(pageEl) {
      const cs = getComputedStyle(document.documentElement);
      const pwPt = parseFloat(cs.getPropertyValue('--pw')) || 498.9;
      const phPt = parseFloat(cs.getPropertyValue('--ph')) || 708.66;
      return {
        wMm: pwPt * 25.4 / 72,
        hMm: phPt * 25.4 / 72,
        wPt: pwPt,
        hPt: phPt
      };
    }

    function computePageMetrics(pageEl) {
      if (!pageEl) return { lines: 0, charsPerLine: 0 };
      const mc = pageEl.querySelector('.mc');
      if (!mc) return { lines: 0, charsPerLine: 0 };
      const ps = [...mc.querySelectorAll('p')].filter((p) => (p.textContent || '').trim().length > 0);
      if (!ps.length) return { lines: 0, charsPerLine: 0 };
      let totalLines = 0;
      let totalChars = 0;
      ps.forEach((p) => {
        const txt = (p.textContent || '').replace(/\s+/g, ' ').trim();
        const cs = getComputedStyle(p);
        const lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) * 1.45) || 18;
        const h = p.getBoundingClientRect().height || 0;
        const lns = Math.max(1, Math.round(h / Math.max(8, lh)));
        totalLines += lns;
        totalChars += txt.length;
      });
      const isTwo = mc.classList.contains('two') || Number(S && S.cols) === 2;
      const linesPerCol = isTwo ? Math.round(totalLines / 2) : totalLines;
      const avgChars = totalLines > 0 ? Math.round(totalChars / totalLines) : 0;
      return { lines: linesPerCol, charsPerLine: avgChars, cols: isTwo ? 2 : 1 };
    }

    function ensureDom() {
      if (!fileInp) {
        fileInp = document.createElement('input');
        fileInp.type = 'file';
        fileInp.id = 'v26RefFileInp';
        fileInp.accept = 'image/png,image/jpeg,image/webp,image/*';
        fileInp.hidden = true;
        document.body.appendChild(fileInp);
        fileInp.onchange = () => {
          const f = fileInp.files && fileInp.files[0];
          fileInp.value = '';
          if (!f) return;
          const fr = new FileReader();
          fr.onload = () => {
            st.src = String(fr.result || '');
            st.active = true;
            st.hidden = false;
            const list = getPagesList();
            const firstBodyIdx = list.findIndex((p) => !p.classList.contains('cvr') && !p.classList.contains('cvc'));
            st.pageIdx = firstBodyIdx >= 0 ? firstBodyIdx : 0;
            syncOverlay();
            say('צילום ההשוואה נטען מעל העמוד (לצפייה בלבד — אינו מודפס).');
          };
          fr.readAsDataURL(f);
        };
      }
      if (!barEl) {
        barEl = document.createElement('div');
        barEl.id = 'v26RefBar';
        barEl.className = 'v20-ui-only';
        barEl.innerHTML =
          '<label>עמוד:<select id="v26RefPageSel" style="background:#1e293b;color:#fff;border:1px solid #475569;border-radius:4px;padding:2px 4px;font-size:11.5px"></select></label>' +
          '<label>שקיפות:<input type="range" id="v26RefOp" min="0" max="100" value="45"><span id="v26RefOpV">45%</span></label>' +
          '<label>גודל:<input type="range" id="v26RefSc" min="50" max="180" value="100"><span id="v26RefScV">100%</span></label>' +
          '<label>X:<input type="number" id="v26RefX" value="0" step="2"></label>' +
          '<label>Y:<input type="number" id="v26RefY" value="0" step="2"></label>' +
          '<label>סיבוב:<input type="range" id="v26RefRot" min="-5" max="5" step="0.2" value="0"><span id="v26RefRotV">0°</span></label>' +
          '<button type="button" class="v26-rb-btn on" id="v26RefLockBtn">🔒 נעול</button>' +
          '<button type="button" class="v26-rb-btn" id="v26RefHideBtn">👁 הסתר</button>' +
          '<button type="button" class="v26-rb-btn" id="v26RefSbsBtn">◫ זה לצד זה</button>' +
          '<button type="button" class="v26-rb-btn on" id="v26RefGuidesBtn">📏 קווי עזר</button>' +
          '<button type="button" class="v26-rb-btn" id="v26RefApplyMarBtn" title="החל את השוליים שמדדתם בקווי העזר על הספר">✓ החל שוליים</button>' +
          '<span class="v26-rb-metrics" id="v26RefMetrics">שורות: — | תווים/שורה: —</span>' +
          '<button type="button" class="v26-rb-btn" id="v26RefChangeBtn">📷 החלף</button>' +
          '<button type="button" class="v26-rb-btn" id="v26RefCloseBtn" style="color:#fca5a5">✕ סגור</button>';
        document.body.appendChild(barEl);

        const bind = (id, fn) => { const el = $(id); if (el) fn(el); };
        bind('v26RefPageSel', (el) => { el.onchange = () => { st.pageIdx = Math.max(0, +el.value || 0); syncOverlay(); }; });
        bind('v26RefOp', (el) => { el.oninput = () => { st.opacity = (+el.value) / 100; if ($('v26RefOpV')) $('v26RefOpV').textContent = el.value + '%'; updateTransform(); }; });
        bind('v26RefSc', (el) => { el.oninput = () => { st.scale = +el.value || 100; if ($('v26RefScV')) $('v26RefScV').textContent = st.scale + '%'; updateTransform(); }; });
        bind('v26RefX', (el) => { el.oninput = () => { st.x = +el.value || 0; updateTransform(); }; });
        bind('v26RefY', (el) => { el.oninput = () => { st.y = +el.value || 0; updateTransform(); }; });
        bind('v26RefRot', (el) => { el.oninput = () => { st.rotate = +el.value || 0; if ($('v26RefRotV')) $('v26RefRotV').textContent = st.rotate + '°'; updateTransform(); }; });
        bind('v26RefLockBtn', (el) => { el.onclick = () => { st.locked = !st.locked; syncOverlay(); }; });
        bind('v26RefHideBtn', (el) => { el.onclick = () => { st.hidden = !st.hidden; syncOverlay(); }; });
        bind('v26RefSbsBtn', (el) => { el.onclick = () => { st.sideBySide = !st.sideBySide; syncOverlay(); }; });
        bind('v26RefGuidesBtn', (el) => { el.onclick = () => { st.showGuides = !st.showGuides; syncOverlay(); }; });
        bind('v26RefChangeBtn', (el) => { el.onclick = () => { if (fileInp) { fileInp.value = ''; fileInp.click(); } }; });
        bind('v26RefCloseBtn', (el) => { el.onclick = () => { closeOverlay(); }; });
        bind('v26RefApplyMarBtn', (el) => {
          el.onclick = () => {
            const pg = getTargetPage();
            const d = getPageDimsMm(pg);
            S.mt = Math.round(st.guides.top * d.hMm * 10) / 10;
            S.mb = Math.round(st.guides.bottom * d.hMm * 10) / 10;
            S.mr = Math.round(st.guides.right * d.wMm * 10) / 10;
            S.ml = Math.round(st.guides.left * d.wMm * 10) / 10;
            try { if (typeof setUI === 'function') setUI(); } catch (e) {}
            try { if (typeof applyLook === 'function') applyLook(); } catch (e) {}
            try { if (typeof render === 'function') render(); } catch (e) {}
            try { if (typeof sched === 'function') sched(); } catch (e) {}
            say('השוליים עודכנו לפי קווי העזר (עליון ' + S.mt + ' מ״מ, תחתון ' + S.mb + ' מ״מ, ימין ' + S.mr + ' מ״מ, שמאל ' + S.ml + ' מ״מ).');
          };
        });
      }
      if (!sbsEl) {
        sbsEl = document.createElement('div');
        sbsEl.id = 'v26RefSbsPane';
        sbsEl.className = 'v20-ui-only';
        sbsEl.innerHTML =
          '<div class="v26-sbs-hd"><span>📷 צילום ספר להשוואה (זה לצד זה)</span><button type="button" class="v26-rb-btn" id="v26RefSbsClose" style="background:#334155;color:#fff;border:0;border-radius:4px;padding:2px 7px;cursor:pointer">חזור לשכבה מעל הדף</button></div>' +
          '<div class="v26-sbs-bd"><img id="v26RefSbsImg" alt="צילום ספר להשוואה"></div>';
        document.body.appendChild(sbsEl);
        if ($('v26RefSbsClose')) $('v26RefSbsClose').onclick = () => { st.sideBySide = false; syncOverlay(); };
      }
    }

    function updateTransform() {
      const tf = 'translate(calc(-50% + ' + st.x + 'px), calc(-50% + ' + st.y + 'px)) scale(' + (st.scale / 100) + ') rotate(' + st.rotate + 'deg)';
      document.querySelectorAll('.v26-ref-layer img').forEach((im) => {
        im.style.opacity = String(st.opacity);
        im.style.transform = tf;
      });
      const sbsIm = $('v26RefSbsImg');
      if (sbsIm) {
        sbsIm.style.transform = 'scale(' + (st.scale / 100) + ') rotate(' + st.rotate + 'deg)';
      }
    }

    function clearPageNodes() {
      document.querySelectorAll('.v26-ref-layer, .v26-ref-guides').forEach((el) => el.remove());
    }

    function attachDragToLayer(layer) {
      let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
      layer.addEventListener('pointerdown', (e) => {
        if (st.locked) return;
        dragging = true; sx = e.clientX; sy = e.clientY; ox = st.x; oy = st.y;
        try { layer.setPointerCapture(e.pointerId); } catch (err) {}
        e.preventDefault();
      });
      layer.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        st.x = Math.round(ox + (e.clientX - sx));
        st.y = Math.round(oy + (e.clientY - sy));
        if ($('v26RefX')) $('v26RefX').value = String(st.x);
        if ($('v26RefY')) $('v26RefY').value = String(st.y);
        updateTransform();
      });
      layer.addEventListener('pointerup', () => { dragging = false; });
      layer.addEventListener('pointercancel', () => { dragging = false; });
    }

    function buildGuides(pageEl) {
      const wrap = document.createElement('div');
      wrap.className = 'v26-ref-guides v20-ui-only' + (!st.showGuides ? ' hidden' : '');
      const dims = getPageDimsMm(pageEl);

      const defs = [
        { key: 'top', axis: 'h', label: 'שול עליון', pct: () => st.guides.top * 100, mm: () => st.guides.top * dims.hMm },
        { key: 'bottom', axis: 'h', label: 'שול תחתון', pct: () => st.guides.bottom * 100, mm: () => st.guides.bottom * dims.hMm },
        { key: 'fn', axis: 'h', cls: 'fn', label: 'קו הערות', pct: () => (1 - st.guides.fn) * 100, mm: () => (1 - st.guides.fn) * dims.hMm },
        { key: 'right', axis: 'v', label: 'שול ימין', pct: () => st.guides.right * 100, mm: () => st.guides.right * dims.wMm },
        { key: 'left', axis: 'v', label: 'שול שמאל', pct: () => st.guides.left * 100, mm: () => st.guides.left * dims.wMm }
      ];

      defs.forEach((def) => {
        const g = document.createElement('div');
        g.className = 'v26-ref-guide ' + def.axis + (def.cls ? ' ' + def.cls : '');
        const badge = document.createElement('span');
        badge.className = 'v26-ref-gbadge';
        g.appendChild(badge);

        const posGuide = () => {
          if (def.key === 'top') g.style.top = (st.guides.top * 100).toFixed(2) + '%';
          else if (def.key === 'bottom') g.style.top = ((1 - st.guides.bottom) * 100).toFixed(2) + '%';
          else if (def.key === 'fn') g.style.top = (st.guides.fn * 100).toFixed(2) + '%';
          else if (def.key === 'right') g.style.left = ((1 - st.guides.right) * 100).toFixed(2) + '%';
          else if (def.key === 'left') g.style.left = (st.guides.left * 100).toFixed(2) + '%';
          badge.textContent = def.label + ': ' + def.mm().toFixed(1) + ' מ״מ (' + def.pct().toFixed(1) + '%)';
        };
        posGuide();

        let dragging = false;
        g.addEventListener('pointerdown', (e) => {
          dragging = true;
          try { g.setPointerCapture(e.pointerId); } catch (err) {}
          e.preventDefault();
          e.stopPropagation();
        });
        g.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          const rect = pageEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          if (def.axis === 'h') {
            const frac = Math.max(0.01, Math.min(0.99, (e.clientY - rect.top) / rect.height));
            if (def.key === 'top') st.guides.top = Math.min(0.45, frac);
            else if (def.key === 'bottom') st.guides.bottom = Math.min(0.45, 1 - frac);
            else if (def.key === 'fn') st.guides.fn = Math.max(0.3, Math.min(0.95, frac));
          } else {
            const frac = Math.max(0.01, Math.min(0.99, (e.clientX - rect.left) / rect.width));
            if (def.key === 'left') st.guides.left = Math.min(0.45, frac);
            else if (def.key === 'right') st.guides.right = Math.min(0.45, 1 - frac);
          }
          posGuide();
        });
        g.addEventListener('pointerup', () => { dragging = false; });
        g.addEventListener('pointercancel', () => { dragging = false; });
        wrap.appendChild(g);
      });

      return wrap;
    }

    function refreshMetrics() {
      const pg = getTargetPage();
      const metEl = $('v26RefMetrics');
      if (!metEl) return;
      const m = computePageMetrics(pg);
      metEl.textContent = 'שורות/עמוד: ~' + m.lines + (m.cols === 2 ? ' (לטור)' : '') + ' | תווים/שורה: ~' + m.charsPerLine;
    }

    function syncOverlay() {
      ensureDom();
      clearPageNodes();
      const tbBtn = $('v26RefToggleBtn');
      if (tbBtn) tbBtn.classList.toggle('on', st.active);
      if (!st.active || !st.src) {
        if (barEl) barEl.classList.remove('open');
        if (sbsEl) sbsEl.classList.remove('open');
        document.body.classList.remove('v26-ref-sbs');
        return;
      }
      if (barEl) barEl.classList.add('open');

      const list = getPagesList();
      const sel = $('v26RefPageSel');
      if (sel) {
        sel.innerHTML = list.map((_, i) => '<option value="' + i + '"' + (i === st.pageIdx ? ' selected' : '') + '>' + (i + 1) + ' / ' + list.length + '</option>').join('');
      }
      if ($('v26RefLockBtn')) {
        $('v26RefLockBtn').classList.toggle('on', st.locked);
        $('v26RefLockBtn').textContent = st.locked ? '🔒 נעול' : '🔓 הזז תמונה';
      }
      if ($('v26RefHideBtn')) {
        $('v26RefHideBtn').classList.toggle('on', st.hidden);
        $('v26RefHideBtn').textContent = st.hidden ? '👁 הצג' : '👁 הסתר';
      }
      if ($('v26RefSbsBtn')) $('v26RefSbsBtn').classList.toggle('on', st.sideBySide);
      if ($('v26RefGuidesBtn')) $('v26RefGuidesBtn').classList.toggle('on', st.showGuides);

      document.body.classList.toggle('v26-ref-sbs', st.sideBySide);
      if (sbsEl) {
        sbsEl.classList.toggle('open', st.sideBySide);
        const sbsIm = $('v26RefSbsImg');
        if (sbsIm && sbsIm.src !== st.src) sbsIm.src = st.src;
      }

      const pg = getTargetPage();
      if (pg) {
        if (!st.sideBySide) {
          const layer = document.createElement('div');
          layer.className = 'v26-ref-layer v20-ui-only' + (!st.locked ? ' unlocked' : '') + (st.hidden ? ' hidden' : '');
          const im = document.createElement('img');
          im.src = st.src;
          im.alt = 'צילום השוואה';
          layer.appendChild(im);
          attachDragToLayer(layer);
          pg.appendChild(layer);
        }
        pg.appendChild(buildGuides(pg));
      }
      updateTransform();
      refreshMetrics();
    }

    function closeOverlay() {
      st.active = false;
      st.sideBySide = false;
      syncOverlay();
    }

    // Re-attach overlay & refresh metrics automatically whenever #pages re-renders
    const pagesEl = $('pages');
    if (pagesEl && typeof MutationObserver !== 'undefined') {
      let refT = null;
      const obs = new MutationObserver(() => {
        if (!st.active) return;
        const pg = getTargetPage();
        if (pg && !pg.querySelector('.v26-ref-guides')) {
          clearTimeout(refT);
          refT = setTimeout(syncOverlay, 60);
        } else {
          clearTimeout(refT);
          refT = setTimeout(refreshMetrics, 120);
        }
      });
      obs.observe(pagesEl, { childList: true });
    }

    window.__v26RefOverlay = {
      pickFile() { ensureDom(); if (fileInp) { fileInp.value = ''; fileInp.click(); } },
      openWithDataUrl(url) {
        ensureDom();
        st.src = url;
        st.active = true;
        st.hidden = false;
        const list = getPagesList();
        const firstBodyIdx = list.findIndex((p) => !p.classList.contains('cvr') && !p.classList.contains('cvc') && p.querySelector('.mc'));
        if (firstBodyIdx >= 0) st.pageIdx = firstBodyIdx;
        syncOverlay();
      },
      close: closeOverlay,
      toggleBar() { if (barEl) barEl.classList.toggle('open'); },
      toggleSideBySide() { st.sideBySide = !st.sideBySide; syncOverlay(); },
      refreshMetrics,
      getState() { return Object.assign({}, st, { guides: Object.assign({}, st.guides) }); }
    };
  })();

  // Re-align two-column pages once web fonts finish loading (coalesced with startup render)
  if (typeof window.__scheduleFontReadyRender === 'function') {
    window.__scheduleFontReadyRender();
  } else if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      try {
        if (typeof render === 'function') render();
        else balanceTwoColumnPages();
      } catch (e) {}
    });
  }

}
