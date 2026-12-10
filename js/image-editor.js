if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 11. FULL POST-INSERT IMAGE EDITOR (RESIZE, ROTATE, FLIP, ALIGN, WRAP, CROP, DELETE)
  // ========================================================================
  (function initBookImageEditorV24() {
    if (window.__v24ImgEditorInit) return;
    window.__v24ImgEditorInit = true;

    let selImg = null;       // Currently visible <img> element on #pages or #ed
    let selSrcImg = null;    // Authoritative <img> inside #ed
    let selParaIdx = -1;
    let selImgOrd = 0;
    let cropOpen = false;
    let dragging = null;

    function ensureImgStore() {
      if (!S.imgOrig || typeof S.imgOrig !== 'object') S.imgOrig = {};
      return S.imgOrig;
    }

    function genImgId() {
      return 'img_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    }

    function ensureImgId(img) {
      if (!img) return '';
      let id = img.getAttribute('data-img-id');
      if (!id) {
        id = genImgId();
        img.setAttribute('data-img-id', id);
      }
      const store = ensureImgStore();
      if (!store[id] && img.getAttribute('src')) {
        store[id] = img.getAttribute('src');
      }
      return id;
    }

    function readMeta(img) {
      const cropArr = String(img.getAttribute('data-crop') || '0,0,0,0').split(',').map((v) => Math.max(0, Math.min(45, Math.round(parseFloat(v) || 0))));
      while (cropArr.length < 4) cropArr.push(0);
      return {
        id: ensureImgId(img),
        width: Math.max(10, Math.min(100, Math.round(parseFloat(img.getAttribute('data-width') || '70') || 70))),
        height: parseFloat(img.getAttribute('data-height') || '0') || 0,
        align: ['right', 'center', 'left'].includes(img.getAttribute('data-align')) ? img.getAttribute('data-align') : 'center',
        wrap: ['block', 'float-right', 'float-left'].includes(img.getAttribute('data-wrap')) ? img.getAttribute('data-wrap') : 'block',
        rot: ((Math.round(parseFloat(img.getAttribute('data-rot') || '0') || 0) % 360) + 360) % 360,
        flipH: img.getAttribute('data-fliph') === '1',
        flipV: img.getAttribute('data-flipv') === '1',
        crop: cropArr
      };
    }

    function applyMetaToElement(img, meta) {
      if (!img) return;
      img.classList.add('book-image');
      if (meta.id) img.setAttribute('data-img-id', meta.id);
      img.setAttribute('data-width', String(meta.width));
      if (meta.height && meta.height >= 10) img.setAttribute('data-height', String(Math.round(meta.height * 10) / 10));
      else img.removeAttribute('data-height');
      img.setAttribute('data-align', meta.align);
      img.setAttribute('data-wrap', meta.wrap);
      if (meta.rot) img.setAttribute('data-rot', String(meta.rot));
      else img.removeAttribute('data-rot');
      if (meta.flipH) img.setAttribute('data-fliph', '1');
      else img.removeAttribute('data-fliph');
      if (meta.flipV) img.setAttribute('data-flipv', '1');
      else img.removeAttribute('data-flipv');
      const cropStr = meta.crop.join(',');
      if (cropStr !== '0,0,0,0') img.setAttribute('data-crop', cropStr);
      else img.removeAttribute('data-crop');

      img.style.width = meta.width + '%';
      img.style.maxWidth = '100%';
      if (meta.height && meta.height >= 10) {
        img.style.height = (Math.round(meta.height * 10) / 10) + 'pt';
        img.style.objectFit = 'fill';
      } else {
        img.style.height = 'auto';
        img.style.objectFit = '';
      }
      if (meta.wrap === 'float-right') {
        img.style.float = 'right';
        img.style.display = 'inline-block';
        img.style.margin = '2pt 0 6pt 10pt';
      } else if (meta.wrap === 'float-left') {
        img.style.float = 'left';
        img.style.display = 'inline-block';
        img.style.margin = '2pt 10pt 6pt 0';
      } else {
        img.style.float = 'none';
        img.style.display = 'block';
        img.style.margin = meta.align === 'center' ? '4pt auto' : meta.align === 'left' ? '4pt auto 4pt 0' : '4pt 0 4pt auto';
      }
    }

    function bakeTransformedDataUrl(origSrc, meta) {
      return new Promise((resolve, reject) => {
        const hasTransform = meta.rot !== 0 || meta.flipH || meta.flipV || meta.crop.some((v) => v > 0);
        if (!hasTransform) return resolve(origSrc);
        const im = new Image();
        im.onload = () => {
          try {
            const natW = im.naturalWidth || 1;
            const natH = im.naturalHeight || 1;
            const [cT, cR, cB, cL] = meta.crop;
            const sx = Math.round(natW * (cL / 100));
            const sy = Math.round(natH * (cT / 100));
            const sw = Math.max(8, Math.round(natW * (1 - (cL + cR) / 100)));
            const sh = Math.max(8, Math.round(natH * (1 - (cT + cB) / 100)));

            // Cap canvas dimension so project JSON stays crisp and fast
            const maxDim = 1800;
            const scale = Math.min(1, maxDim / Math.max(sw, sh));
            const dw = Math.max(8, Math.round(sw * scale));
            const dh = Math.max(8, Math.round(sh * scale));

            const rad = (meta.rot * Math.PI) / 180;
            const absCos = Math.abs(Math.cos(rad));
            const absSin = Math.abs(Math.sin(rad));
            const outW = Math.max(8, Math.round(dw * absCos + dh * absSin));
            const outH = Math.max(8, Math.round(dw * absSin + dh * absCos));

            const cv = document.createElement('canvas');
            cv.width = outW;
            cv.height = outH;
            const ctx = cv.getContext('2d');
            ctx.translate(outW / 2, outH / 2);
            if (meta.rot) ctx.rotate(rad);
            ctx.scale(meta.flipH ? -1 : 1, meta.flipV ? -1 : 1);
            ctx.drawImage(im, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);

            const isJpg = /^data:image\/jpeg/i.test(origSrc) && (meta.rot % 90 === 0);
            const dataUrl = isJpg ? cv.toDataURL('image/jpeg', 0.92) : cv.toDataURL('image/png');
            cv.width = cv.height = 0;
            resolve(dataUrl);
          } catch (err) {
            reject(err);
          }
        };
        im.onerror = () => reject(new Error('לא ניתן לעבד את התמונה'));
        im.src = origSrc;
      });
    }

    function findSrcImgForVisible(visImg) {
      if (!visImg) return null;
      if (ed.contains(visImg)) {
        const p = visImg.closest('p');
        const pIdx = p ? [...ed.children].indexOf(p) : -1;
        const ord = p ? [...p.querySelectorAll('img.book-image')].indexOf(visImg) : 0;
        return { srcImg: visImg, paraIdx: pIdx, ord: Math.max(0, ord) };
      }
      const id = visImg.getAttribute('data-img-id');
      if (id) {
        const byId = ed.querySelector('img.book-image[data-img-id="' + id.replace(/"/g, '') + '"]');
        if (byId) {
          const p = byId.closest('p');
          const pIdx = p ? [...ed.children].indexOf(p) : -1;
          const ord = p ? [...p.querySelectorAll('img.book-image')].indexOf(byId) : 0;
          return { srcImg: byId, paraIdx: pIdx, ord: Math.max(0, ord) };
        }
      }
      const pVis = visImg.closest('p[data-i]');
      const pIdx = pVis ? +pVis.dataset.i : -1;
      const ord = pVis ? Math.max(0, [...pVis.querySelectorAll('img.book-image')].indexOf(visImg)) : 0;
      if (pIdx >= 0 && ed.children[pIdx]) {
        const list = [...ed.children[pIdx].querySelectorAll('img.book-image')];
        if (list[ord] || list[0]) return { srcImg: list[ord] || list[0], paraIdx: pIdx, ord };
      }
      const allEd = [...ed.querySelectorAll('img.book-image')];
      const bySrc = allEd.find((x) => x.getAttribute('src') === visImg.getAttribute('src'));
      if (bySrc) {
        const p = bySrc.closest('p');
        return { srcImg: bySrc, paraIdx: p ? [...ed.children].indexOf(p) : -1, ord: 0 };
      }
      return null;
    }

    function findVisibleImgAfterRender(id, paraIdx, ord) {
      const pagesEl = $('pages');
      if (pagesEl && id) {
        const byId = pagesEl.querySelector('img.book-image[data-img-id="' + id.replace(/"/g, '') + '"]');
        if (byId) return byId;
      }
      if (pagesEl && paraIdx >= 0) {
        const ps = [...pagesEl.querySelectorAll('.mc p[data-i="' + paraIdx + '"]')];
        for (const p of ps) {
          const ims = [...p.querySelectorAll('img.book-image')];
          if (ims[ord] || ims[0]) return ims[ord] || ims[0];
        }
      }
      return null;
    }

    // Create overlay & floating toolbar once
    const overlay = document.createElement('div');
    overlay.id = 'v20ImgOverlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="v20-ih" data-h="nw" title="גרירה לשינוי גודל (Shift = ללא שמירת יחס)"></div>' +
      '<div class="v20-ih" data-h="ne" title="גרירה לשינוי גודל (Shift = ללא שמירת יחס)"></div>' +
      '<div class="v20-ih" data-h="sw" title="גרירה לשינוי גודל (Shift = ללא שמירת יחס)"></div>' +
      '<div class="v20-ih" data-h="se" title="גרירה לשינוי גודל (Shift = ללא שמירת יחס)"></div>' +
      '<div class="v20-ibadge" id="v20ImgBadge"></div>';
    document.body.appendChild(overlay);

    const bar = document.createElement('div');
    bar.id = 'v20ImgBar';
    bar.hidden = true;
    bar.innerHTML =
      '<div class="v20-ib-row">' +
        '<label class="v20-ib-lbl">רוחב %<input type="number" id="v20ImgW" min="10" max="100" step="1"></label>' +
        '<button type="button" id="v20ImgResetRatio" title="חזרה ליחס גובה-רוחב מקורי" hidden>איפוס יחס</button>' +
        '<span class="v20-ib-sep"></span>' +
        '<button type="button" data-img-act="rot-90" title="סיבוב 90° שמאלה">↺ 90°-</button>' +
        '<button type="button" data-img-act="rot+90" title="סיבוב 90° ימינה">↻ 90°+</button>' +
        '<label class="v20-ib-lbl">זווית<input type="number" id="v20ImgRot" min="0" max="359" step="1" title="סיבוב בכל זווית (0–359°)">°</label>' +
        '<span class="v20-ib-sep"></span>' +
        '<button type="button" data-img-act="fliph" title="היפוך אופקי">⇄ אופקי</button>' +
        '<button type="button" data-img-act="flipv" title="היפוך אנכי">⇅ אנכי</button>' +
      '</div>' +
      '<div class="v20-ib-row">' +
        '<button type="button" data-img-align="right" title="יישור לימין">ימין</button>' +
        '<button type="button" data-img-align="center" title="יישור למרכז">מרכז</button>' +
        '<button type="button" data-img-align="left" title="יישור לשמאל">שמאל</button>' +
        '<span class="v20-ib-sep"></span>' +
        '<button type="button" data-img-wrap="block" title="תמונה בפני עצמה (שורה נפרדת)">בפני עצמו</button>' +
        '<button type="button" data-img-wrap="float-right" title="צמוד לטקסט בימין">צמוד ימין</button>' +
        '<button type="button" data-img-wrap="float-left" title="צמוד לטקסט בשמאל">צמוד שמאל</button>' +
        '<span class="v20-ib-sep"></span>' +
        '<button type="button" data-img-act="crop-toggle" title="חיתוך שולי התמונה">✂ חיתוך</button>' +
        '<button type="button" data-img-act="delete" class="danger" title="מחיקת התמונה (Delete)">🗑 מחק</button>' +
        '<button type="button" data-img-act="close" title="סגור סרגל תמונה (Esc)">✕</button>' +
      '</div>' +
      '<div class="v20-crop-box" id="v20ImgCropBox" hidden>' +
        '<label>עליון <input type="range" id="v20CropT" min="0" max="45" value="0"><span id="v20CropTv">0%</span></label>' +
        '<label>תחתון <input type="range" id="v20CropB" min="0" max="45" value="0"><span id="v20CropBv">0%</span></label>' +
        '<label>ימין <input type="range" id="v20CropR" min="0" max="45" value="0"><span id="v20CropRv">0%</span></label>' +
        '<label>שמאל <input type="range" id="v20CropL" min="0" max="45" value="0"><span id="v20CropLv">0%</span></label>' +
        '<div style="grid-column:1/-1;display:flex;gap:6px;justify-content:flex-end;align-items:center">' +
          '<button type="button" data-img-act="crop-reset">אפס חיתוך</button>' +
          '<button type="button" data-img-act="crop-apply" class="on">החל חיתוך</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bar);

    function positionUi() {
      if (!selImg || !document.body.contains(selImg)) {
        deselectImage();
        return;
      }
      const r = selImg.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) {
        overlay.hidden = true;
        bar.hidden = true;
        return;
      }
      overlay.hidden = false;
      overlay.style.left = r.left + 'px';
      overlay.style.top = r.top + 'px';
      overlay.style.width = r.width + 'px';
      overlay.style.height = r.height + 'px';

      bar.hidden = false;
      const bw = bar.offsetWidth || 460;
      const bh = bar.offsetHeight || 74;
      let top = r.top - bh - 10;
      if (top < 8) top = r.bottom + 10;
      if (top + bh > window.innerHeight - 8) top = Math.max(8, window.innerHeight - bh - 8);
      let left = r.left + (r.width - bw) / 2;
      left = Math.max(10, Math.min(window.innerWidth - bw - 10, left));
      bar.style.left = left + 'px';
      bar.style.top = top + 'px';
    }

    function syncBarValues() {
      if (!selSrcImg) return;
      const m = readMeta(selSrcImg);
      const wIn = $('v20ImgW');
      if (wIn && document.activeElement !== wIn) wIn.value = String(m.width);
      const rIn = $('v20ImgRot');
      if (rIn && document.activeElement !== rIn) rIn.value = String(m.rot);
      const rr = $('v20ImgResetRatio');
      if (rr) rr.hidden = !(m.height && m.height >= 10);
      const badge = $('v20ImgBadge');
      if (badge) {
        badge.textContent = m.width + '%' + (m.height ? ' × ' + Math.round(m.height) + 'pt' : '') + (m.rot ? ' · ' + m.rot + '°' : '');
      }
      bar.querySelectorAll('[data-img-align]').forEach((b) => {
        b.classList.toggle('on', m.wrap === 'block' && b.dataset.imgAlign === m.align);
      });
      bar.querySelectorAll('[data-img-wrap]').forEach((b) => {
        b.classList.toggle('on', b.dataset.imgWrap === m.wrap);
      });
      const fhBtn = bar.querySelector('[data-img-act="fliph"]');
      if (fhBtn) fhBtn.classList.toggle('on', m.flipH);
      const fvBtn = bar.querySelector('[data-img-act="flipv"]');
      if (fvBtn) fvBtn.classList.toggle('on', m.flipV);
      const ctBtn = bar.querySelector('[data-img-act="crop-toggle"]');
      if (ctBtn) ctBtn.classList.toggle('on', cropOpen || m.crop.some((v) => v > 0));
      const cBox = $('v20ImgCropBox');
      if (cBox) cBox.hidden = !cropOpen;
      const ids = [['v20CropT', 'v20CropTv', 0], ['v20CropR', 'v20CropRv', 1], ['v20CropB', 'v20CropBv', 2], ['v20CropL', 'v20CropLv', 3]];
      ids.forEach(([inpId, valId, idx]) => {
        const inp = $(inpId), sp = $(valId);
        if (inp) inp.value = String(m.crop[idx]);
        if (sp) sp.textContent = m.crop[idx] + '%';
      });
    }

    function deselectImage() {
      selImg = null;
      selSrcImg = null;
      selParaIdx = -1;
      cropOpen = false;
      overlay.hidden = true;
      bar.hidden = true;
    }

    function selectImage(visImg) {
      const found = findSrcImgForVisible(visImg);
      if (!found || !found.srcImg) return;
      selImg = visImg;
      selSrcImg = found.srcImg;
      selParaIdx = found.paraIdx;
      selImgOrd = found.ord;
      ensureImgId(selSrcImg);
      if (selImg !== selSrcImg) selImg.setAttribute('data-img-id', selSrcImg.getAttribute('data-img-id'));
      syncBarValues();
      positionUi();
    }

    async function commitImageMeta(meta, rebake) {
      if (!selSrcImg) return;
      const id = meta.id || ensureImgId(selSrcImg);
      meta.id = id;
      const store = ensureImgStore();
      if (!store[id]) store[id] = selSrcImg.getAttribute('src') || '';

      commit();
      if (rebake) {
        try {
          const baked = await bakeTransformedDataUrl(store[id], meta);
          selSrcImg.setAttribute('src', baked);
        } catch (err) {
          say(err && err.message ? err.message : 'שגיאה בעיבוד התמונה');
        }
      }
      applyMetaToElement(selSrcImg, meta);
      commit();
      render();
      sched();
      // Re-attach overlay to newly rendered image in #pages
      setTimeout(() => {
        const reVis = findVisibleImgAfterRender(id, selParaIdx, selImgOrd) || selSrcImg;
        if (reVis && document.body.contains(reVis)) {
          selImg = reVis;
          syncBarValues();
          positionUi();
        }
      }, 20);
    }

    function deleteSelectedImage() {
      if (!selSrcImg) return;
      const id = selSrcImg.getAttribute('data-img-id');
      const p = selSrcImg.closest('p');
      commit();
      selSrcImg.remove();
      if (p && !p.textContent.trim() && !p.querySelector('img,sup,br')) {
        p.innerHTML = '<br>';
      }
      if (id && S.imgOrig && S.imgOrig[id]) {
        delete S.imgOrig[id];
      }
      deselectImage();
      commit();
      render();
      sched();
      say('התמונה נמחקה. אפשר לבטל ב-Ctrl+Z.');
    }

    // Corner drag handles (proportional by default, Shift = free resize)
    overlay.addEventListener('pointerdown', (e) => {
      const h = e.target.closest && e.target.closest('.v20-ih');
      if (!h || !selImg || !selSrcImg) return;
      e.preventDefault();
      e.stopPropagation();
      const rect = selImg.getBoundingClientRect();
      const parentRect = (selImg.parentElement || selImg).getBoundingClientRect();
      const meta = readMeta(selSrcImg);
      const zoomScale = (parseFloat($('pages') && $('pages').style.zoom) || 1);
      dragging = {
        handle: h.dataset.h,
        startX: e.clientX,
        startY: e.clientY,
        startW: rect.width,
        startH: rect.height,
        parentW: Math.max(40, parentRect.width),
        zoom: zoomScale,
        meta: Object.assign({}, meta)
      };
      const onMove = (mv) => {
        if (!dragging || !selImg) return;
        const dx = (dragging.handle.includes('e') ? 1 : -1) * (mv.clientX - dragging.startX);
        const dy = (dragging.handle.includes('s') ? 1 : -1) * (mv.clientY - dragging.startY);
        const newPxW = Math.max(24, Math.min(dragging.parentW, dragging.startW + dx));
        const newPct = Math.max(10, Math.min(100, Math.round((newPxW / dragging.parentW) * 100)));
        dragging.meta.width = newPct;
        if (mv.shiftKey) {
          const newPxH = Math.max(18, dragging.startH + dy);
          // Convert screen px back to unzoomed pt (1pt = 96/72 px)
          const ptH = Math.max(14, Math.min(600, Math.round((newPxH / (dragging.zoom || 1)) * 0.75 * 10) / 10));
          dragging.meta.height = ptH;
        } else {
          dragging.meta.height = 0;
        }
        applyMetaToElement(selImg, dragging.meta);
        const badge = $('v20ImgBadge');
        if (badge) {
          badge.textContent = dragging.meta.width + '%' + (dragging.meta.height ? ' × ' + Math.round(dragging.meta.height) + 'pt (Shift)' : '');
        }
        positionUi();
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onUp, true);
        if (!dragging) return;
        const finalMeta = dragging.meta;
        dragging = null;
        commitImageMeta(finalMeta, false);
      };
      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', onUp, true);
    });

    // Toolbar clicks & inputs
    bar.addEventListener('click', (e) => {
      e.stopPropagation();
      const alignBtn = e.target.closest('[data-img-align]');
      if (alignBtn && selSrcImg) {
        const m = readMeta(selSrcImg);
        m.wrap = 'block';
        m.align = alignBtn.dataset.imgAlign;
        commitImageMeta(m, false);
        return;
      }
      const wrapBtn = e.target.closest('[data-img-wrap]');
      if (wrapBtn && selSrcImg) {
        const m = readMeta(selSrcImg);
        m.wrap = wrapBtn.dataset.imgWrap;
        if (m.wrap !== 'block' && m.width > 65) m.width = 45;
        commitImageMeta(m, false);
        return;
      }
      const actBtn = e.target.closest('[data-img-act]');
      if (!actBtn) return;
      const act = actBtn.dataset.imgAct;
      if (act === 'close') { deselectImage(); return; }
      if (act === 'delete') { deleteSelectedImage(); return; }
      if (act === 'crop-toggle') { cropOpen = !cropOpen; syncBarValues(); positionUi(); return; }
      if (!selSrcImg) return;
      const m = readMeta(selSrcImg);
      if (act === 'rot-90') { m.rot = (m.rot + 270) % 360; commitImageMeta(m, true); }
      else if (act === 'rot+90') { m.rot = (m.rot + 90) % 360; commitImageMeta(m, true); }
      else if (act === 'fliph') { m.flipH = !m.flipH; commitImageMeta(m, true); }
      else if (act === 'flipv') { m.flipV = !m.flipV; commitImageMeta(m, true); }
      else if (act === 'crop-reset') { m.crop = [0, 0, 0, 0]; commitImageMeta(m, true); }
      else if (act === 'crop-apply') {
        m.crop = [
          Math.max(0, Math.min(45, +($('v20CropT') && $('v20CropT').value) || 0)),
          Math.max(0, Math.min(45, +($('v20CropR') && $('v20CropR').value) || 0)),
          Math.max(0, Math.min(45, +($('v20CropB') && $('v20CropB').value) || 0)),
          Math.max(0, Math.min(45, +($('v20CropL') && $('v20CropL').value) || 0))
        ];
        commitImageMeta(m, true);
      }
    });

    const wInp = $('v20ImgW');
    if (wInp) wInp.onchange = () => {
      if (!selSrcImg) return;
      const m = readMeta(selSrcImg);
      m.width = Math.max(10, Math.min(100, Math.round(parseFloat(wInp.value) || 70)));
      commitImageMeta(m, false);
    };
    const rInp = $('v20ImgRot');
    if (rInp) rInp.onchange = () => {
      if (!selSrcImg) return;
      const m = readMeta(selSrcImg);
      m.rot = ((Math.round(parseFloat(rInp.value) || 0) % 360) + 360) % 360;
      commitImageMeta(m, true);
    };
    const rrBtn = $('v20ImgResetRatio');
    if (rrBtn) rrBtn.onclick = () => {
      if (!selSrcImg) return;
      const m = readMeta(selSrcImg);
      m.height = 0;
      commitImageMeta(m, false);
    };
    [['v20CropT', 'v20CropTv'], ['v20CropR', 'v20CropRv'], ['v20CropB', 'v20CropBv'], ['v20CropL', 'v20CropLv']].forEach(([id, spId]) => {
      const inp = $(id);
      if (inp) inp.oninput = () => { const sp = $(spId); if (sp) sp.textContent = inp.value + '%'; };
    });

    // Capture clicks on images in #pages OR #ed BEFORE live-edit or legacy click handlers
    document.addEventListener('click', (e) => {
      const img = e.target && e.target.closest && e.target.closest('#pages .mc img.book-image, #ed img.book-image');
      if (img) {
        e.preventDefault();
        e.stopPropagation();
        if (window._flushLiveEdit) window._flushLiveEdit();
        selectImage(img);
        return;
      }
      if (selImg && !e.target.closest('#v20ImgBar, #v20ImgOverlay')) {
        deselectImage();
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (!selSrcImg) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (e.key === 'Escape') { deselectImage(); return; }
      if ((e.key === 'Delete' || e.key === 'Backspace') && tag !== 'INPUT' && tag !== 'TEXTAREA' && !document.activeElement.isContentEditable) {
        e.preventDefault();
        deleteSelectedImage();
      }
    });

    window.addEventListener('scroll', () => { if (selImg) positionUi(); }, true);
    window.addEventListener('resize', () => { if (selImg) positionUi(); });

    // Upgrade #v2img insert button: inserts cleanly with data-img-id + S.imgOrig and opens editor toolbar immediately
    const v2imgBtn = $('v2img');
    const picker = $('bookImageFile');
    if (v2imgBtn && picker) {
      v2imgBtn.onclick = () => {
        const restore = typeof keepSel === 'function' ? keepSel() : () => {};
        picker.value = '';
        picker.onchange = async () => {
          const file = picker.files && picker.files[0];
          if (!file) return;
          if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) { say('אפשר להוסיף תמונת PNG, JPG או WEBP.'); return; }
          if (file.size > 10 * 1024 * 1024) { say('התמונה גדולה מדי. יש לבחור קובץ עד 10MB.'); return; }
          try {
            const data = await new Promise((resolve, reject) => {
              const r = new FileReader();
              r.onload = () => resolve(String(r.result || ''));
              r.onerror = () => reject(new Error('לא ניתן לקרוא את התמונה'));
              r.readAsDataURL(file);
            });
            restore();
            const id = genImgId();
            ensureImgStore()[id] = data;
            const imgHtml = '<img class="book-image" src="' + data + '" data-img-id="' + id + '" data-width="70" data-align="center" data-wrap="block" style="width:70%;height:auto;max-width:100%;display:block;float:none;margin:4pt auto" alt="">';
            if (typeof v2InsertAtCaret === 'function') {
              v2InsertAtCaret(imgHtml);
            } else {
              const p = document.createElement('p');
              p.className = 's-body';
              p.innerHTML = imgHtml;
              ed.appendChild(p);
              commit();
              render();
              sched();
            }
            setTimeout(() => {
              const vis = findVisibleImgAfterRender(id, -1, 0);
              if (vis) selectImage(vis);
            }, 60);
            say('התמונה נוספה! גררו את הפינות לשינוי גודל (Shift לחופשי) או השתמשו בסרגל העריכה.');
          } catch (err) {
            say(err && err.message ? err.message : 'אירעה שגיאה בהוספת התמונה');
          }
        };
        picker.click();
      };
    }
  })();

}
