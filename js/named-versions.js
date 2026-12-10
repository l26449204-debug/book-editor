if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 22. NAMED VERSIONS (SEPARATE FROM AUTOSAVE, INDEXEDDB + FALLBACKS)
  // ========================================================================
  (function initNamedVersionsV25() {
    if (window.__v25NamedVersionsInit) return;
    window.__v25NamedVersionsInit = true;

    const escH = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const MAX_VERSIONS = 20;
    const MAX_IDB_BYTES = 25 * 1024 * 1024;
    const MAX_LS_BYTES = 3.5 * 1024 * 1024;
    const DB_NAME = 'BookEditorVersionsV25';
    const STORE_NAME = 'versions';
    const FALLBACK_KEY = 'v25_named_versions';

    function openIdb() {
      return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') return reject(new Error('NO_IDB'));
        try {
          const req = indexedDB.open(DB_NAME, 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error || new Error('IDB_OPEN_FAILED'));
        } catch (e) { reject(e); }
      });
    }

    async function readFallbackList() {
      if (window.Otzaria && typeof window.Otzaria.call === 'function') {
        try {
          const res = await Promise.resolve(window.Otzaria.call('storage.get', { key: FALLBACK_KEY }));
          const raw = res && (res.value !== undefined ? res.value : res.data);
          if (typeof raw === 'string' && raw) return { backend: 'אוצריא', list: JSON.parse(raw) };
          if (Array.isArray(raw)) return { backend: 'אוצריא', list: raw };
        } catch (_) {}
      }
      try {
        const raw = localStorage.getItem(FALLBACK_KEY);
        return { backend: 'אחסון מקומי', list: raw ? JSON.parse(raw) : [] };
      } catch (_) {
        return { backend: 'אחסון מקומי', list: [] };
      }
    }

    async function writeFallbackList(list) {
      const json = JSON.stringify(list);
      if (json.length > MAX_LS_BYTES && !(window.Otzaria && typeof window.Otzaria.call === 'function')) {
        throw new Error('האחסון המקומי מלא (חריגה ממגבלת הנפח). מחקו גרסאות ישנות או ייצאו גיבוי לקובץ.');
      }
      if (window.Otzaria && typeof window.Otzaria.call === 'function') {
        try {
          await Promise.resolve(window.Otzaria.call('storage.set', { key: FALLBACK_KEY, value: json }));
          return 'אוצריא';
        } catch (_) {}
      }
      try {
        localStorage.setItem(FALLBACK_KEY, json);
        return 'אחסון מקומי';
      } catch (e) {
        throw new Error('שמירת הגרסה נכשלה — האחסון מלא. מחקו גרסאות ישנות לפני שמירה חדשה.');
      }
    }

    const versionsStore = {
      async list() {
        try {
          const db = await openIdb();
          const items = await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => reject(req.error);
          });
          db.close();
          items.sort((a, b) => (b.ts || 0) - (a.ts || 0));
          return { backend: 'IndexedDB', list: items };
        } catch (_) {
          const fb = await readFallbackList();
          fb.list.sort((a, b) => (b.ts || 0) - (a.ts || 0));
          return fb;
        }
      },
      async save(entry, opts) {
        const isAutoBackup = !!(opts && opts.isAutoBackup);
        const cur = await this.list();
        let list = cur.list.slice();
        if (list.length >= MAX_VERSIONS) {
          if (isAutoBackup) {
            const oldestAuto = list.slice().reverse().find((x) => x && x.isAutoBackup);
            if (oldestAuto) {
              await this.remove(oldestAuto.id);
              list = list.filter((x) => x.id !== oldestAuto.id);
            } else {
              throw new Error('הגעת למגבלת ' + MAX_VERSIONS + ' גרסאות שמורות — מחק גרסה ישנה כדי לאפשר גיבוי אוטומטי לפני שחזור.');
            }
          } else {
            throw new Error('הגעת למגבלת ' + MAX_VERSIONS + ' גרסאות שמורות — מחק גרסה ישנה לפני שמירה חדשה.');
          }
        }
        const totalSize = list.reduce((a, b) => a + (b.size || 0), 0) + (entry.size || 0);
        if (totalSize > MAX_IDB_BYTES) {
          throw new Error('חריגה ממגבלת הנפח (25MB) של הגרסאות השמורות — מחק גרסאות ישנות לפני שמירה חדשה.');
        }
        try {
          const db = await openIdb();
          await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(entry);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error || new Error('שמירת הגרסה נכשלה (האחסון מלא)'));
          });
          db.close();
          return 'IndexedDB';
        } catch (e) {
          if (e && e.name === 'QuotaExceededError') {
            throw new Error('שמירת הגרסה נכשלה — נפח האחסון בדפדפן מלא.');
          }
          list.unshift(entry);
          return await writeFallbackList(list);
        }
      },
      async rename(id, newName) {
        try {
          const db = await openIdb();
          const item = await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).get(id);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
          });
          if (!item) { db.close(); return; }
          item.name = newName;
          await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(item);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
          });
          db.close();
        } catch (_) {
          const fb = await readFallbackList();
          const it = fb.list.find((x) => x && x.id === id);
          if (it) { it.name = newName; await writeFallbackList(fb.list); }
        }
      },
      async remove(id) {
        try {
          const db = await openIdb();
          await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
          });
          db.close();
        } catch (_) {
          const fb = await readFallbackList();
          await writeFallbackList(fb.list.filter((x) => x && x.id !== id));
        }
      }
    };
    window.__v25VersionsStore = versionsStore;

    function buildSnapshotEntry(name, isAutoBackup) {
      if (window._flushLiveEdit) window._flushLiveEdit();
      const snapData = {
        S: JSON.parse(JSON.stringify(S)),
        html: clean(ed.innerHTML)
      };
      const serialized = JSON.stringify(snapData);
      return {
        id: 'ver_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
        name: String(name || '').trim() || ('גרסה — ' + new Date().toLocaleString('he-IL')),
        ts: Date.now(),
        size: serialized.length,
        isAutoBackup: !!isAutoBackup,
        data: snapData
      };
    }

    function fmtSize(bytes) {
      if (!bytes || bytes < 1024) return (bytes || 0) + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    async function saveNamedVersionPrompt() {
      const defName = 'גרסה — ' + new Date().toLocaleDateString('he-IL') + ' ' + new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
      const name = typeof uiPrompt === 'function'
        ? await uiPrompt('שם לגרסה השמורה (למשל: «לפני הגהה סופית»):', defName)
        : window.prompt('שם לגרסה השמורה (למשל: «לפני הגהה סופית»):', defName);
      if (name === null) return;
      const cleanName = String(name).trim() || defName;
      try {
        const entry = buildSnapshotEntry(cleanName, false);
        await versionsStore.save(entry, { isAutoBackup: false });
        say('הגרסה «' + cleanName + '» נשמרה (' + fmtSize(entry.size) + ')');
      } catch (err) {
        const msg = (err && err.message) || 'שמירת הגרסה נכשלה';
        if (typeof uiAlert === 'function') uiAlert(msg);
        say(msg);
      }
    }

    const vDlg = document.createElement('div');
    vDlg.id = 'v25VersDlg';
    vDlg.className = 'v25-modal-bg';
    vDlg.hidden = true;
    vDlg.style.display = 'none';
    vDlg.innerHTML =
      '<div class="v25-modal" style="max-width:640px">' +
        '<div class="v25-mh"><h3>🕒 גרסאות שמורות</h3><button type="button" class="btn" id="v25VerX">✕</button></div>' +
        '<div class="v25-mb">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap">' +
            '<span id="v25VerMeta" style="font-size:12px;color:#475569">טוען...</span>' +
            '<button type="button" class="btn" id="v25VerSaveNew" style="background:#1e3a8a;color:#fff;border-color:#1e3a8a">💾 שמור גרסה נוכחית</button>' +
          '</div>' +
          '<div id="v25VerList" style="max-height:360px;overflow:auto;display:flex;flex-direction:column;gap:8px"></div>' +
        '</div>' +
        '<div class="v25-mf" style="display:flex;justify-content:space-between;align-items:center">' +
          '<span style="font-size:11.5px;color:#64748b">נשמר בנפרד מהשמירה האוטומטית. לפני כל שחזור נוצר גיבוי אוטומטי של המצב הנוכחי.</span>' +
          '<button type="button" class="btn" id="v25VerClose">סגור</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(vDlg);

    const closeV = () => { vDlg.hidden = true; vDlg.style.display = 'none'; };
    $('v25VerX').onclick = closeV;
    $('v25VerClose').onclick = closeV;
    vDlg.onclick = (e) => { if (e.target === vDlg) closeV(); };
    $('v25VerSaveNew').onclick = async () => {
      await saveNamedVersionPrompt();
      await refreshVersionsList();
    };

    async function restoreVersionEntry(item) {
      if (!item || !item.data) return;
      const ok = typeof uiConfirm === 'function'
        ? await uiConfirm('לשחזר את הגרסה «' + item.name + '»?\n\nהמצב הנוכחי של הספר יישמר תחילה אוטומטית כגרסת גיבוי כדי שלא תאבד עבודה.')
        : true;
      if (!ok) return;
      try {
        // Automatic backup of current state before restore
        const autoName = 'גיבוי אוטומטי לפני שחזור — ' + new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const autoEntry = buildSnapshotEntry(autoName, true);
        await versionsStore.save(autoEntry, { isAutoBackup: true });

        if (window._flushLiveEdit) window._flushLiveEdit();
        Object.keys(S).forEach((k) => delete S[k]);
        Object.assign(S, JSON.parse(JSON.stringify(item.data.S || {})));
        if (typeof ensureV20Defaults === 'function') ensureV20Defaults();
        ed.innerHTML = clean(item.data.html || '<p class="s-body"><br></p>');
        if (typeof setUI === 'function') setUI();
        if (typeof applyLook === 'function') applyLook();
        commit();
        render();
        mark();
        sched();
        if (typeof window.__v25RefreshProofBadge === 'function') window.__v25RefreshProofBadge();
        say('שוחזרה הגרסה «' + item.name + '» (נוצר גיבוי אוטומטי של המצב הקודם)');
        closeV();
      } catch (err) {
        const msg = (err && err.message) || 'שחזור הגרסה נכשל';
        if (typeof uiAlert === 'function') uiAlert(msg);
        say(msg);
      }
    }

    async function refreshVersionsList() {
      const res = await versionsStore.list();
      const list = res.list || [];
      const totalBytes = list.reduce((a, b) => a + (b.size || 0), 0);
      $('v25VerMeta').textContent = list.length + ' / ' + MAX_VERSIONS + ' גרסאות • ' + fmtSize(totalBytes) + ' • אחסון: ' + res.backend;
      const box = $('v25VerList');
      if (!list.length) {
        box.innerHTML = '<div style="padding:20px;text-align:center;color:#64748b;font-size:13px">עדיין לא נשמרו גרסאות. לחצו «שמור גרסה נוכחית» לשמירת נקודת שחזור.</div>';
        return;
      }
      box.innerHTML = list.map((it) => {
        const dt = it.ts ? new Date(it.ts).toLocaleString('he-IL') : '';
        return '<div class="v25-ver-row" data-id="' + escH(it.id) + '" style="border:1px solid #cbd5e1;border-radius:8px;padding:9px 11px;display:flex;justify-content:space-between;align-items:center;gap:10px;background:' + (it.isAutoBackup ? '#f8fafc' : '#fff') + '">' +
          '<div style="min-width:0;flex:1">' +
            '<div style="font-size:13.5px;font-weight:700;color:#0f172a;word-break:break-word">' + escH(it.name) + '</div>' +
            '<div style="font-size:11.5px;color:#64748b;margin-top:2px">' + escH(dt) + ' • ' + escH(fmtSize(it.size)) + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:5px;flex-shrink:0">' +
            '<button type="button" class="btn v25-ver-res" style="background:#0f766e;color:#fff;border-color:#0f766e">שחזר</button>' +
            '<button type="button" class="btn v25-ver-ren">שנה שם</button>' +
            '<button type="button" class="btn v25-ver-del" style="color:#b91c1c">מחק</button>' +
          '</div>' +
        '</div>';
      }).join('');

      box.querySelectorAll('.v25-ver-row').forEach((row) => {
        const id = row.getAttribute('data-id');
        const it = list.find((x) => x && x.id === id);
        if (!it) return;
        row.querySelector('.v25-ver-res').onclick = () => restoreVersionEntry(it);
        row.querySelector('.v25-ver-ren').onclick = async () => {
          const nn = typeof uiPrompt === 'function' ? await uiPrompt('שם חדש לגרסה:', it.name) : window.prompt('שם חדש לגרסה:', it.name);
          if (nn === null || !String(nn).trim()) return;
          await versionsStore.rename(id, String(nn).trim());
          await refreshVersionsList();
          say('שם הגרסה עודכן');
        };
        row.querySelector('.v25-ver-del').onclick = async () => {
          const ok = typeof uiConfirm === 'function' ? await uiConfirm('למחוק את הגרסה «' + it.name + '»?') : true;
          if (!ok) return;
          await versionsStore.remove(id);
          await refreshVersionsList();
          say('הגרסה נמחקה');
        };
      });
    }

    async function openVersionsModal() {
      vDlg.hidden = false;
      vDlg.style.display = 'flex';
      await refreshVersionsList();
    }

    window.__v25SaveNamedVersion = saveNamedVersionPrompt;
    window.__v25OpenVersionsModal = openVersionsModal;

    setTimeout(() => {
      const host = $('addDiv') && $('addDiv').parentElement;
      if (host && !$('v25VersBtn')) {
        const bSave = document.createElement('button');
        bSave.type = 'button'; bSave.className = 'btn'; bSave.id = 'v25SaveVerBtn';
        bSave.title = 'שמור גרסה בשם (נקודת שחזור נפרדת מהשמירה האוטומטית)';
        bSave.textContent = '💾 שמור גרסה';
        bSave.onclick = saveNamedVersionPrompt;
        host.appendChild(bSave);

        const bList = document.createElement('button');
        bList.type = 'button'; bList.className = 'btn'; bList.id = 'v25VersBtn';
        bList.title = 'צפה בגרסאות שמורות ושחזר נקודת עבודה קודמת';
        bList.textContent = '🕒 גרסאות';
        bList.onclick = openVersionsModal;
        host.appendChild(bList);
      }
      const pgio = $('pgio');
      if (pgio && !$('v25IoVersRow')) {
        const row = document.createElement('div');
        row.id = 'v25IoVersRow';
        row.className = 'r';
        row.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';
        const b1 = document.createElement('button');
        b1.type = 'button'; b1.className = 'btn'; b1.textContent = '💾 שמור גרסה בשם';
        b1.onclick = saveNamedVersionPrompt;
        const b2 = document.createElement('button');
        b2.type = 'button'; b2.className = 'btn'; b2.textContent = '🕒 גרסאות שמורות';
        b2.onclick = openVersionsModal;
        row.appendChild(b1);
        row.appendChild(b2);
        pgio.appendChild(row);
      }
    }, 135);
  })();

}
