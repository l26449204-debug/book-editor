if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 20. OTZARIA READER BRIDGE (SEND FROM LIBRARY + DIAGNOSTICS)
  // ========================================================================
  (function initOtzariaReaderBridgeV25() {
    if (window.__v25OtzariaReaderInit) return;
    window.__v25OtzariaReaderInit = true;

    const escH = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    window.__v25OtzariaDiagLog = window.__v25OtzariaDiagLog || [];

    function pushDiag(event, payload) {
      let safeCopy;
      try { safeCopy = JSON.parse(JSON.stringify(payload === undefined ? null : payload)); }
      catch (_) { safeCopy = String(payload); }
      window.__v25OtzariaDiagLog.push({ ts: new Date().toISOString(), event: String(event || ''), payload: safeCopy });
      if (window.__v25OtzariaDiagLog.length > 50) window.__v25OtzariaDiagLog.shift();
    }

    function extractOtzariaQuote(payload, extraRef, extraState) {
      const objs = [];
      const seen = new Set();
      const collect = (o, depth) => {
        if (!o || typeof o !== 'object' || seen.has(o) || depth > 3) return;
        seen.add(o);
        objs.push(o);
        ['data', 'payload', 'detail', 'item', 'args', 'selection', 'ref', 'currentRef', 'currentState', 'state', 'book', 'source'].forEach((k) => {
          if (o[k] && typeof o[k] === 'object') collect(o[k], depth + 1);
        });
      };
      collect(payload, 0);
      collect(extraRef, 0);
      collect(extraState, 0);

      const pickStr = (keys) => {
        for (let i = 0; i < objs.length; i++) {
          const o = objs[i];
          for (let j = 0; j < keys.length; j++) {
            const v = o[keys[j]];
            if (typeof v === 'string' && v.trim() && v.trim() !== '[object Object]') return v.trim();
          }
        }
        return '';
      };

      const text = pickStr(['selectedText', 'selectionText', 'selection', 'selected', 'text', 'quote', 'content', 'excerpt', 'snippet', 'highlightedText']);
      const book = pickStr(['bookTitle', 'heTitle', 'title', 'book', 'bookName', 'work', 'sourceTitle']);
      const loc = pickStr(['heRef', 'ref', 'reference', 'location', 'segmentRef', 'path', 'page', 'address', 'section', 'line']);

      let source = '';
      if (book && loc) {
        source = loc.indexOf(book) === 0 ? loc : (book + ', ' + loc);
      } else {
        source = book || loc || '';
      }
      return { text, book, loc, source };
    }
    window.__v25ExtractOtzariaQuote = extractOtzariaQuote;

    function getCursorParagraphInEd() {
      try {
        const sel = window.getSelection();
        if (sel && sel.rangeCount) {
          let n = sel.anchorNode;
          while (n && n !== ed) {
            if (n.nodeType === 1 && n.parentElement === ed) return n;
            n = n.parentNode;
          }
        }
      } catch (_) {}
      return null;
    }

    function insertQuoteToBook(text, source, mode) {
      if (window._flushLiveEdit) window._flushLiveEdit();
      commit();
      const targetP = mode === 'cursor' ? getCursorParagraphInEd() : null;
      const inserted = [];
      let quoteEl = null;
      let sourceEl = null;

      if (text && text.trim()) {
        quoteEl = document.createElement('p');
        quoteEl.className = 's-quote';
        quoteEl.textContent = text.trim();
        inserted.push(quoteEl);
      }
      if (source && source.trim()) {
        sourceEl = document.createElement('p');
        sourceEl.className = 's-source';
        sourceEl.textContent = source.trim();
        inserted.push(sourceEl);
      }
      if (!inserted.length) return { quoteEl: null, sourceEl: null };

      if (targetP && targetP.parentElement === ed) {
        let refNode = targetP.nextSibling;
        inserted.forEach((el) => {
          ed.insertBefore(el, refNode);
        });
      } else {
        inserted.forEach((el) => ed.appendChild(el));
      }

      commit();
      render();
      mark();
      sched();
      const flashEl = quoteEl || sourceEl;
      if (flashEl && typeof window.__v25FlashParagraph === 'function') {
        try { window.__v25FlashParagraph(flashEl); } catch (_) {}
      }
      return { quoteEl, sourceEl };
    }
    window.__v25InsertOtzariaQuote = insertQuoteToBook;

    function ensureBridgeModals(oz) {
      if (!$('v25OzSendDlg')) {
        const d = document.createElement('div');
        d.id = 'v25OzSendDlg';
        d.className = 'v25-modal-bg';
        d.hidden = true;
        d.style.display = 'none';
        d.innerHTML =
          '<div class="v25-modal" style="max-width:560px">' +
            '<div class="v25-mh"><h3>📚 קליטת טקסט מספריית אוצריא</h3><button type="button" class="btn" id="v25OzSendX">✕</button></div>' +
            '<div class="v25-mb">' +
              '<div id="v25OzMissingMsg" style="display:none;background:#fef3c7;border:1px solid #f59e0b;color:#78350f;padding:8px 10px;border-radius:6px;margin-bottom:10px;font-size:13px;line-height:1.5"></div>' +
              '<label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px">טקסט הציטוט (פסקה בסגנון ציטוט):</label>' +
              '<textarea id="v25OzQuoteTxt" rows="4" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #cbd5e1;border-radius:6px;font-family:inherit;font-size:13px;direction:rtl"></textarea>' +
              '<label style="display:block;font-size:12px;font-weight:700;margin:10px 0 4px">מראה מקום / שורת מקור:</label>' +
              '<input id="v25OzSourceTxt" type="text" style="width:100%;box-sizing:border-box;padding:7px 9px;border:1px solid #cbd5e1;border-radius:6px;font-family:inherit;font-size:13px;direction:rtl">' +
              '<div id="v25OzClipWrap" style="margin-top:8px;display:none">' +
                '<button type="button" class="btn" id="v25OzPasteClip" style="background:#eef2ff;border-color:#818cf8;color:#312e81">📋 הדבק ציטוט מהלוח</button>' +
              '</div>' +
            '</div>' +
            '<div class="v25-mf" style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">' +
              '<button type="button" class="btn" id="v25OzInsCursor" style="background:#1e3a8a;color:#fff;border-color:#1e3a8a">הכנס במקום הסמן</button>' +
              '<button type="button" class="btn" id="v25OzInsEnd">הכנס בסוף הספר</button>' +
              '<button type="button" class="btn" id="v25OzSendCancel">ביטול</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(d);

        let lastInsertedSourceEl = null;
        const closeSend = () => { d.hidden = true; d.style.display = 'none'; lastInsertedSourceEl = null; };
        $('v25OzSendX').onclick = closeSend;
        $('v25OzSendCancel').onclick = closeSend;
        d.onclick = (e) => { if (e.target === d) closeSend(); };

        $('v25OzPasteClip').onclick = async () => {
          try {
            let clip = '';
            if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
              clip = (await navigator.clipboard.readText()) || '';
            }
            if (!clip.trim()) {
              say('הלוח ריק או שאין הרשאת קריאה — הדביקו ידנית בשדה הציטוט (Ctrl+V)');
              $('v25OzQuoteTxt').focus();
              return;
            }
            if (lastInsertedSourceEl && lastInsertedSourceEl.parentElement === ed) {
              if (window._flushLiveEdit) window._flushLiveEdit();
              commit();
              const qp = document.createElement('p');
              qp.className = 's-quote';
              qp.textContent = clip.trim();
              ed.insertBefore(qp, lastInsertedSourceEl);
              commit(); render(); mark(); sched();
              if (typeof window.__v25FlashParagraph === 'function') window.__v25FlashParagraph(qp);
              say('הציטוט הודבק מהלוח מעל שורת המקור');
              closeSend();
            } else {
              $('v25OzQuoteTxt').value = clip.trim();
              $('v25OzMissingMsg').style.display = 'none';
              say('הציטוט הודבק מהלוח — בחרו היכן להכניס');
            }
          } catch (_) {
            say('לא ניתן לקרוא אוטומטית מהלוח — הדביקו ידנית בשדה הציטוט (Ctrl+V)');
            $('v25OzQuoteTxt').focus();
          }
        };

        const doInsert = (mode) => {
          const txt = ($('v25OzQuoteTxt').value || '').trim();
          const src = ($('v25OzSourceTxt').value || '').trim();
          if (!txt && !src) { say('אין טקסט או מראה מקום להכנסה'); return; }
          const res = insertQuoteToBook(txt, src, mode);
          if (!txt && res.sourceEl) {
            lastInsertedSourceEl = res.sourceEl;
            const msg = 'הטקסט המסומן לא התקבל מאוצריא. הוסף אותו ידנית (הדבקה), ומראה המקום כבר הוכנס';
            $('v25OzMissingMsg').textContent = msg;
            $('v25OzMissingMsg').style.display = 'block';
            $('v25OzClipWrap').style.display = 'block';
            say(msg);
          } else {
            say('הציטוט ומראה המקום הוכנסו לספר (ניתן לבטל ב-Ctrl+Z)');
            closeSend();
          }
        };
        $('v25OzInsCursor').onclick = () => doInsert('cursor');
        $('v25OzInsEnd').onclick = () => doInsert('end');
      }

      if (!$('v25OzDiagDlg')) {
        const dd = document.createElement('div');
        dd.id = 'v25OzDiagDlg';
        dd.className = 'v25-modal-bg';
        dd.hidden = true;
        dd.style.display = 'none';
        dd.innerHTML =
          '<div class="v25-modal" style="max-width:640px">' +
            '<div class="v25-mh"><h3>🔍 אבחון אוצריא (API &amp; Payloads)</h3><button type="button" class="btn" id="v25OzDiagX">✕</button></div>' +
            '<div class="v25-mb">' +
              '<p style="margin:0 0 8px;font-size:12px;color:#475569">מציג את כל האירועים והתשובות הגולמיות שהתקבלו מאוצריא לצורך אימות מבנה הנתונים.</p>' +
              '<div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap">' +
                '<button type="button" class="btn" id="v25OzDiagProbe">בדוק reader.getCurrentRef / State עכשיו</button>' +
                '<button type="button" class="btn" id="v25OzDiagCopy">העתק אבחון</button>' +
              '</div>' +
              '<pre id="v25OzDiagPre" style="max-height:340px;overflow:auto;background:#0f172a;color:#e2e8f0;padding:10px;border-radius:6px;font-size:11.5px;direction:ltr;text-align:left;white-space:pre-wrap;word-break:break-word"></pre>' +
            '</div>' +
            '<div class="v25-mf" style="display:flex;justify-content:flex-end"><button type="button" class="btn" id="v25OzDiagClose">סגור</button></div>' +
          '</div>';
        document.body.appendChild(dd);
        const closeD = () => { dd.hidden = true; dd.style.display = 'none'; };
        $('v25OzDiagX').onclick = closeD;
        $('v25OzDiagClose').onclick = closeD;
        dd.onclick = (e) => { if (e.target === dd) closeD(); };
        $('v25OzDiagCopy').onclick = async () => {
          const txt = $('v25OzDiagPre').textContent || '';
          try { await navigator.clipboard.writeText(txt); say('לוג האבחון הועתק ללוח'); }
          catch (_) { say('לא ניתן להעתיק אוטומטית — סמנו והעתיקו מהחלון'); }
        };
        $('v25OzDiagProbe').onclick = async () => {
          if (oz && typeof oz.call === 'function') {
            try { pushDiag('probe:reader.getCurrentRef', await Promise.resolve(oz.call('reader.getCurrentRef', {}))); }
            catch (e) { pushDiag('probe:reader.getCurrentRef:err', String(e && e.message || e)); }
            try { pushDiag('probe:reader.getCurrentState', await Promise.resolve(oz.call('reader.getCurrentState', {}))); }
            catch (e) { pushDiag('probe:reader.getCurrentState:err', String(e && e.message || e)); }
          }
          $('v25OzDiagPre').textContent = JSON.stringify(window.__v25OtzariaDiagLog, null, 2);
        };
      }
    }

    function openSendModal(info) {
      const d = $('v25OzSendDlg');
      if (!d) return;
      $('v25OzQuoteTxt').value = info.text || '';
      $('v25OzSourceTxt').value = info.source || '';
      const noText = !(info.text && info.text.trim());
      if (noText) {
        $('v25OzMissingMsg').textContent = 'הטקסט המסומן לא התקבל מאוצריא. אפשר להדביק מהלוח או להכניס כעת את מראה המקום בלבד ולהדביק ידנית.';
        $('v25OzMissingMsg').style.display = 'block';
        $('v25OzClipWrap').style.display = 'block';
      } else {
        $('v25OzMissingMsg').style.display = 'none';
        $('v25OzClipWrap').style.display = 'none';
      }
      d.hidden = false;
      d.style.display = 'flex';
    }

    function setupOtzariaReaderBridge(oz) {
      if (!oz || typeof oz.call !== 'function' || typeof oz.on !== 'function') return false;
      if (oz.__v25ReaderBridgeAttached) return true;
      oz.__v25ReaderBridgeAttached = true;

      ensureBridgeModals(oz);

      const handleEvent = async (eventName, payload) => {
        pushDiag(eventName, payload);
        if (eventName === 'reader.context_menu_item_clicked') {
          const itemId = payload && (payload.id || payload.itemId || (payload.item && payload.item.id));
          if (itemId && itemId !== 'send-to-book-editor') return;
        }
        let info = extractOtzariaQuote(payload, null, null);
        if (eventName === 'plugin.page_opened' && !info.text && !info.source) {
          // Regular plugin open with no quote/ref payload — do not interrupt user
          return;
        }
        let extraRef = null, extraState = null;
        if (!info.text || !info.source) {
          try {
            extraRef = await Promise.resolve(oz.call('reader.getCurrentRef', {}));
            pushDiag('reader.getCurrentRef', extraRef);
          } catch (e) {
            pushDiag('reader.getCurrentRef:err', String(e && e.message || e));
          }
          try {
            extraState = await Promise.resolve(oz.call('reader.getCurrentState', {}));
            pushDiag('reader.getCurrentState', extraState);
          } catch (e) {
            pushDiag('reader.getCurrentState:err', String(e && e.message || e));
          }
          info = extractOtzariaQuote(payload, extraRef, extraState);
        }
        if (eventName === 'plugin.page_opened' && !info.text && !info.source) return;
        openSendModal(info);
      };

      // Register reader context menu item ONLY after plugin.boot
      try {
        oz.on('plugin.boot', async (bootPayload) => {
          pushDiag('plugin.boot', bootPayload);
          try {
            const res = await Promise.resolve(oz.call('reader.addContextMenuItem', {
              id: 'send-to-book-editor',
              label: 'שלח לעורך ספרים',
              icon: 'book_24_regular',
              openPlugin: true
            }));
            pushDiag('reader.addContextMenuItem', res);
          } catch (e) {
            pushDiag('reader.addContextMenuItem:err', String(e && e.message || e));
          }
        });
      } catch (e) {
        pushDiag('on:plugin.boot:err', String(e && e.message || e));
      }

      try {
        oz.on('reader.context_menu_item_clicked', (p) => { handleEvent('reader.context_menu_item_clicked', p); });
      } catch (e) { pushDiag('on:context_menu:err', String(e && e.message || e)); }

      try {
        oz.on('plugin.page_opened', (p) => { handleEvent('plugin.page_opened', p); });
      } catch (e) { pushDiag('on:page_opened:err', String(e && e.message || e)); }

      // Inject "אבחון אוצריא" button inside #pgio ONLY when running inside Otzaria
      setTimeout(() => {
        const pgio = $('pgio');
        if (pgio && !$('v25OzDiagBtn')) {
          const box = document.createElement('div');
          box.className = 'r';
          box.style.marginTop = '8px';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn';
          btn.id = 'v25OzDiagBtn';
          btn.textContent = '🔍 אבחון אוצריא';
          btn.title = 'הצג נתונים גולמיים מהאירועים וה-API של אוצריא';
          btn.onclick = () => {
            const dd = $('v25OzDiagDlg');
            if (!dd) return;
            $('v25OzDiagPre').textContent = JSON.stringify(window.__v25OtzariaDiagLog, null, 2);
            dd.hidden = false;
            dd.style.display = 'flex';
          };
          box.appendChild(btn);
          pgio.appendChild(box);
        }
      }, 140);

      return true;
    }

    window.__v25SetupOtzariaReaderBridge = setupOtzariaReaderBridge;
    // Strict no-op outside Otzaria
    if (window.Otzaria && typeof window.Otzaria.call === 'function' && typeof window.Otzaria.on === 'function') {
      setupOtzariaReaderBridge(window.Otzaria);
    }
  })();

}
