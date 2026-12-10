if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 10. PARAGRAPH BUTTONS (fwbtn, lcbtn, nib, fwdbtn, w1b) & BODY FONT SYNC
  // ========================================================================
  (function initParaButtonsAndFontsV24() {
    // Ensure Google Fonts selected directly in any role (including S.fo.body) load immediately
    if (typeof window.stack === 'function' && !window.stack.__v24Wrapped) {
      const origStack = window.stack;
      const wrappedStack = function stackV24(v) {
        const nm = typeof clnN === 'function' ? clnN(String(v || '').replace(/^s:/, '')) : String(v || '').replace(/^s:/, '').trim();
        if (nm && typeof ensureG === 'function') {
          const isGoogle = (typeof GSUB !== 'undefined' && GSUB.has && GSUB.has(nm)) ||
            (typeof GF !== 'undefined' && Array.isArray(GF) && GF.includes(nm));
          if (isGoogle) {
            try { ensureG(nm); } catch (e) {}
          }
        }
        return origStack.apply(this, arguments);
      };
      wrappedStack.__v24Wrapped = true;
      window.stack = wrappedStack;
    }

    function resolveParaBlocks() {
      if (window._flushLiveEdit) window._flushLiveEdit();
      let b = blocks();
      if (!b.length && window._mapSel && window._mapSel(true)) b = blocks();
      if (!b.length && window.__v20LastBlockIdx != null && ed.children[window.__v20LastBlockIdx]) {
        b = [ed.children[window.__v20LastBlockIdx]];
      }
      return b;
    }

    function lcBaseV24(p) {
      const c = p && p.classList;
      if (!c) return false;
      const tplCenter = S.bktype === 'tm2' || S.bktype === 'kuntres_iyun';
      return (!!S.lcb || tplCenter) && (c.contains('s-body') || c.contains('s-quote'));
    }

    window.lcOn = function lcOnV24(p) {
      const c = p && p.classList;
      if (!c) return false;
      if (c.contains('nlc')) return false;
      if (c.contains('lc')) return true;
      return lcBaseV24(p);
    };

    window.toggleLC = function toggleLCV24() {
      const b = resolveParaBlocks();
      if (!b.length) return say('לחצו בתוך הפסקה שרוצים לשנות');
      const on = b.every((x) => window.lcOn(x));
      commit();
      b.forEach((x) => {
        const base = lcBaseV24(x);
        if (on) {
          x.classList.remove('lc');
          if (base) x.classList.add('nlc');
          else x.classList.remove('nlc');
        } else {
          x.classList.remove('nlc');
          if (!base) x.classList.add('lc');
          else x.classList.remove('lc');
        }
      });
      commit();
      render();
      mark();
      sched();
      say(on ? 'השורה האחרונה בפסקה חזרה ליישור הרגיל.' : 'השורה האחרונה בפסקה ממורכזת.');
    };
    if ($('lcbtn')) $('lcbtn').onclick = window.toggleLC;

    window.toggleFW = function toggleFWV24() {
      const b = resolveParaBlocks();
      if (!b.length) return say('לחצו בתוך הפסקה שרוצים לשנות');
      const on = b.every((x) => fwShown(x));
      commit();
      b.forEach((x) => {
        const base = fwBase(x) || fwdOn(x);
        if (on) {
          x.classList.remove('fw');
          if (base) x.classList.add('nf');
          else x.classList.remove('nf');
        } else {
          x.classList.remove('nf');
          if (!base) x.classList.add('fw');
          else x.classList.remove('fw');
        }
      });
      commit();
      render();
      mark();
      sched();
      say(on ? 'המילה הראשונה בפסקה אינה מודגשת.' : 'המילה הראשונה בפסקה מודגשת.');
    };
    if ($('fwbtn')) $('fwbtn').onclick = window.toggleFW;

    function niVisualOff(p) {
      if (!p || !p.classList) return false;
      if (S.ind !== false) return p.classList.contains('ni');
      return p.classList.contains('yi');
    }

    window.toggleNI = function toggleNIV24() {
      const b = resolveParaBlocks();
      if (!b.length) return say('לחצו בתוך הטקסט, בפסקה שרוצים לשנות');
      commit();
      if (S.ind !== false) {
        const on = b.every((x) => x.classList.contains('ni'));
        b.forEach((x) => {
          x.classList.remove('yi');
          x.classList.toggle('ni', !on);
        });
        commit();
        render();
        mark();
        sched();
        say(on ? 'הזחת השורה הראשונה הוחזרה.' : 'הזחת השורה הראשונה בוטלה בפסקה. אפשר לבטל.');
      } else {
        const on = b.every((x) => x.classList.contains('yi'));
        b.forEach((x) => {
          x.classList.remove('ni');
          x.classList.toggle('yi', !on);
        });
        commit();
        render();
        mark();
        sched();
        say(on ? 'הזחת השורה הראשונה בוטלה וחזרה למצב המקורי.' : 'הופעלה הזחת שורה ראשונה בפסקה זו. לחיצה נוספת תחזיר למצב המקורי.');
      }
    };
    if ($('nib')) $('nib').onclick = window.toggleNI;

    window.toggleW1 = function toggleW1V24() {
      const b = resolveParaBlocks();
      if (!b.length) return say('לחצו בתוך הטקסט, בפסקה שרוצים לשנות');
      const on = b.every((x) => W1(x));
      commit();
      b.forEach((x) => {
        const k = [...x.classList].find((cl) => OK.has(cl)) || 's-body';
        const baseW1 = (S.col1 || []).indexOf(k) >= 0;
        if (on) {
          x.classList.remove('w1');
          if (baseW1) x.classList.add('nw1');
          else x.classList.remove('nw1');
        } else {
          x.classList.remove('nw1');
          if (!baseW1) x.classList.add('w1');
          else x.classList.remove('w1');
        }
      });
      commit();
      render();
      mark();
      sched();
      say(on ? 'הפסקאות חזרו לפריסת שני הטורים.' : 'הפסקה הוגדרה ברוחב מלא (פורשת על שני הטורים ברצף הטקסט). אפשר לבטל.');
    };
    if ($('w1b')) $('w1b').onclick = window.toggleW1;

    const pFwszInp = $('p_fwsz');
    if (pFwszInp) {
      const applyParaFwSz = () => {
        const b = resolveParaBlocks();
        if (!b.length) return say('לחצו בתוך הפסקה שרוצים לשנות');
        const raw = String(pFwszInp.value || '').trim();
        const num = parseFloat(raw);
        const valid = Number.isFinite(num) && num >= 6 && num <= 48 ? Math.round(num * 100) / 100 : 0;
        commit();
        b.forEach((x) => {
          if (valid > 0) {
            x.setAttribute('data-fwsz', String(valid));
            x.style.setProperty('--fwsz', valid + 'pt');
          } else {
            x.removeAttribute('data-fwsz');
            x.style.removeProperty('--fwsz');
          }
        });
        commit();
        render();
        mark();
        sched();
        say(valid > 0 ? ('גודל גופן המילה הראשונה בפסקה הוגדר ל־' + valid + ' נק׳.') : 'גודל גופן המילה הראשונה בפסקה חזר לברירת המחדל של הספר.');
      };
      pFwszInp.addEventListener('change', applyParaFwSz);
      pFwszInp.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          applyParaFwSz();
        }
      });
    }

    if (typeof window.mark === 'function' && !window.mark.__v24Wrapped) {
      const origMark = window.mark;
      const wrappedMark = function markV24() {
        const res = origMark.apply(this, arguments);
        try {
          let bs = blocks();
          if (!bs.length && window.__v20LastBlockIdx != null && ed.children[window.__v20LastBlockIdx]) {
            bs = [ed.children[window.__v20LastBlockIdx]];
          }
          const lc = $('lcbtn');
          if (lc) lc.classList.toggle('on', bs.length > 0 && bs.every((x) => window.lcOn(x)));
          const ni = $('nib');
          if (ni) ni.classList.toggle('on', bs.length > 0 && bs.every((x) => niVisualOff(x)));
          const w1 = $('w1b');
          if (w1) w1.classList.toggle('on', bs.length > 0 && bs.every((x) => W1(x)));
          const fb = $('fwbtn');
          if (fb) fb.classList.toggle('on', bs.length > 0 && bs.every((x) => fwShown(x)));
          const fd = $('fwdbtn');
          if (fd) fd.classList.toggle('on', bs.length > 0 && bs.every((x) => fwdOn(x)));
          const pfs = $('p_fwsz');
          if (pfs && document.activeElement !== pfs) {
            const defSz = (+S.fwsz > 0 ? +S.fwsz : (+S.bs > 0 ? +S.bs : 11.333));
            pfs.placeholder = String(Math.round(defSz * 100) / 100);
            if (bs.length > 0) {
              const firstAttr = bs[0].getAttribute('data-fwsz') || '';
              const same = bs.every((x) => (x.getAttribute('data-fwsz') || '') === firstAttr);
              pfs.value = same ? firstAttr : '';
            } else {
              pfs.value = '';
            }
          }
        } catch (e) {}
        return res;
      };
      wrappedMark.__v24Wrapped = true;
      window.mark = wrappedMark;
    }
  })();

}
