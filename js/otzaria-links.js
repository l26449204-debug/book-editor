if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 13. OTZARIA EXTERNAL LINKS HANDLER (app.openUrl + TOPMOST BLOCK POPUP + AI)
  // ========================================================================
  (function initOtzariaExternalLinksV25() {
    if (window.__v25OtzariaLinksInit) return;
    window.__v25OtzariaLinksInit = true;
    window.__ozAiBlocked = false;

    function formatOzError(err) {
      if (!err) return '';
      if (typeof err === 'string') return err.trim();
      if (typeof err === 'object') {
        const code = err.code != null ? String(err.code).trim() : '';
        const msg = err.message != null ? String(err.message).trim() : '';
        if (code && msg) return code + ': ' + msg;
        if (msg) return msg;
        if (code) return code;
      }
      return '';
    }

    window.__ozIsNetBlockErr = function isOzNetBlockErr(err) {
      if (!err) return false;
      if (typeof err === 'object' && err.ozBlocked) return true;
      const msg = typeof err === 'string'
        ? err
        : [err.message, err.reason, formatOzError(err), String(err)].filter(Boolean).join(' ');
      return /ozBlocked|Failed to fetch|NetworkError|Load failed|ERR_NETWORK|ERR_FAILED|allowlist|whitelist|רשימת ההיתר|אינו מאושר|access_denied|not allowed|HTTP_BLOCKED|only http\/https/i.test(msg);
    };

    async function copyPlainInternal(txt) {
      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(txt);
          copied = true;
        } catch (_) {}
      }
      if (!copied) {
        try {
          const ta = document.createElement('textarea');
          ta.value = txt;
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          try { ta.setSelectionRange(0, txt.length); } catch (_) {}
          copied = !!document.execCommand('copy');
          ta.remove();
        } catch (_) {}
      }
      return copied;
    }

    function ensureOzBlockModal() {
      let m = $('v26OzBlockModal');
      if (m) return m;
      m = document.createElement('div');
      m.id = 'v26OzBlockModal';
      m.hidden = true;
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-labelledby', 'v26OzModalTitle');
      m.innerHTML =
        '<div class="oz-card">' +
        '  <h3 id="v26OzModalTitle">הודעה</h3>' +
        '  <p id="v26OzModalMsg" class="oz-msg"></p>' +
        '  <div id="v26OzErrBox" class="oz-err" hidden></div>' +
        '  <div id="v26OzUrlBox" class="oz-url" dir="ltr" hidden></div>' +
        '  <div id="v26OzModalNotice" class="oz-notice" hidden></div>' +
        '  <div class="oz-acts">' +
        '    <button type="button" class="btn pri" id="v26OzCopyBtn" hidden>📋 העתק קישור</button>' +
        '    <button type="button" class="btn" id="v26OzCloseBtn">סגור</button>' +
        '  </div>' +
        '</div>';
      document.body.appendChild(m);
      m.addEventListener('click', (ev) => { if (ev.target === m) m.hidden = true; });
      $('v26OzCloseBtn').onclick = () => { m.hidden = true; };
      $('v26OzCopyBtn').onclick = async () => {
        const u = m.dataset.curUrl || '';
        if (!u) return;
        const ok = await copyPlainInternal(u);
        const n = $('v26OzModalNotice');
        if (n) {
          n.textContent = ok ? 'הקישור הועתק ללוח. הדביקו אותו בדפדפן.' : 'סמנו את הכתובת למעלה והעתיקו ידנית (Ctrl+C).';
          n.hidden = false;
        }
      };
      return m;
    }

    const OZ_AI_NOTICE = 'העוזר אינו זמין דרך אוצריא. יש להוריד תחילה את קובץ ה-HTML (הכפתור בצד העליון), לחלץ את קובץ ה-ZIP, ולהשתמש בקובץ ה-HTML שבתוכו.';
    window.__OZ_AI_NOTICE = OZ_AI_NOTICE;

    window.showOtzariaBlockPopup = function showOtzariaBlockPopup(opts) {
      const o = opts || {};
      const m = ensureOzBlockModal();
      const isAi = o.mode === 'ai';
      const titleEl = $('v26OzModalTitle');
      const msgEl = $('v26OzModalMsg');
      const errEl = $('v26OzErrBox');
      const urlEl = $('v26OzUrlBox');
      const noticeEl = $('v26OzModalNotice');
      const copyBtn = $('v26OzCopyBtn');

      if (titleEl) titleEl.textContent = o.title || (isAi ? 'עוזר ה-AI אינו זמין דרך אוצריא' : 'העתקת קישור לפתיחה בדפדפן');
      if (msgEl) {
        msgEl.textContent = o.msg || (isAi
          ? OZ_AI_NOTICE
          : 'לא ניתן לפתוח קישורים או להוריד קבצים ישירות מתוך אוצריא. העתיקו את הכתובת למטה והדביקו אותה בדפדפן.');
      }
      const errStr = formatOzError(o.errText || o.err);
      if (errEl) {
        if (errStr) {
          errEl.textContent = 'פירוט: ' + errStr;
          errEl.hidden = false;
        } else {
          errEl.textContent = '';
          errEl.hidden = true;
        }
      }
      if (!isAi && o.url) {
        m.dataset.curUrl = String(o.url);
        if (urlEl) { urlEl.textContent = String(o.url); urlEl.hidden = false; }
        if (copyBtn) copyBtn.hidden = false;
      } else {
        m.dataset.curUrl = '';
        if (urlEl) { urlEl.textContent = ''; urlEl.hidden = true; }
        if (copyBtn) copyBtn.hidden = true;
      }
      if (noticeEl) { noticeEl.textContent = ''; noticeEl.hidden = true; }
      m.hidden = false;
    };

    window.openExternal = async function openExternal(rawUrl) {
      const urlStr = String(rawUrl || '').trim();
      if (!urlStr) return { ok: false };
      let parsed = null;
      try { parsed = new URL(urlStr, window.location.href); } catch (_) {}
      const oz = window.Otzaria;
      const inOz = !!(oz && typeof oz.call === 'function');

      if (!inOz) {
        try {
          const a = document.createElement('a');
          a.href = parsed ? parsed.href : urlStr;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          a.remove();
          return { ok: true };
        } catch (e) {
          return { ok: false, error: formatOzError(e) };
        }
      }

      if (!parsed || (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')) {
        window.showOtzariaBlockPopup({
          mode: 'link',
          url: urlStr,
          errText: 'only http/https URLs are allowed'
        });
        return { ok: false, error: 'only http/https URLs are allowed' };
      }

      try {
        const res = await Promise.resolve(oz.call('app.openUrl', { url: parsed.href }));
        if (res && res.success === true) {
          return { ok: true };
        }
        const errText = formatOzError(res && res.error);
        window.showOtzariaBlockPopup({ mode: 'link', url: parsed.href, errText });
        return { ok: false, error: errText };
      } catch (e) {
        const errText = formatOzError(e);
        window.showOtzariaBlockPopup({ mode: 'link', url: parsed.href, errText });
        return { ok: false, error: errText };
      }
    };

    function handleOtzariaExternalLinkClick(e) {
      if (e.button && e.button !== 0) return;
      const target = e.target;
      const a = target && target.closest ? target.closest('a[href]') : null;
      if (!a || a.hasAttribute('download')) return;

      const rawHref = (a.getAttribute('href') || '').trim();
      if (!rawHref || rawHref.startsWith('#') || /^(?:mailto|tel|javascript|blob|data):/i.test(rawHref)) return;

      const oz = window.Otzaria;
      const inOz = !!((typeof OZ !== 'undefined' && OZ) || oz);
      if (!inOz) return;
      if (!/^(?:https?|file):/i.test(rawHref)) return;

      e.preventDefault();
      e.stopPropagation();
      // Section 11b: For font links inside Otzaria, open the copy-URL modal directly
      if (a.closest && a.closest('#gal-fonts-wrap, .gpane[data-id="fonts"]')) {
        window.showOtzariaBlockPopup({
          mode: 'link',
          url: rawHref,
          title: 'קישור להורדת גופן'
        });
        return;
      }
      window.openExternal(rawHref);
    }

    document.addEventListener('click', handleOtzariaExternalLinkClick, true);

    // Wrap Gemini-only AI buttons (#gsend, #ttrans, #ogo) for Otzaria immediate block handling
    function hookAiButtonForOtzaria(btnId, modeOpts) {
      const btn = $(btnId);
      if (!btn || btn.dataset.v26OzHooked) return;
      btn.dataset.v26OzHooked = '1';
      const prevHandler = btn.onclick;
      btn.onclick = async function () {
        const oz = window.Otzaria;
        const inOz = !!(oz && typeof oz.call === 'function');
        const usingLocal = !!(modeOpts && modeOpts.respectLocalToggle && document.querySelector('.v20-ai-eng [data-eng="local"].on'));
        if (inOz && !usingLocal && window.__ozAiBlocked) {
          window.showOtzariaBlockPopup({ mode: 'ai' });
          return;
        }
        try {
          if (typeof prevHandler === 'function') {
            return await prevHandler.apply(this, arguments);
          }
        } catch (err) {
          if (inOz && !usingLocal && window.__ozIsNetBlockErr && window.__ozIsNetBlockErr(err)) {
            window.__ozAiBlocked = true;
            window.showOtzariaBlockPopup({ mode: 'ai', errText: formatOzError(err) });
            return;
          }
          throw err;
        }
      };
    }

    setTimeout(() => {
      hookAiButtonForOtzaria('gsend', { respectLocalToggle: true });
      hookAiButtonForOtzaria('ogo', { respectLocalToggle: true });
      hookAiButtonForOtzaria('ttrans', { respectLocalToggle: false });
    }, 180);
  })();

}
