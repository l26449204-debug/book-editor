if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 21. NON-PRINTING PROOFING NOTES (EDITOR-ONLY, ZERO OUTPUT IN PRINT/PDF/WORD)
  // ========================================================================
  (function initProofingNotesV25() {
    if (window.__v25ProofNotesInit) return;
    window.__v25ProofNotesInit = true;

    const escH = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    if (!Array.isArray(S.proofNotes)) S.proofNotes = [];

    let activeFilter = 'all'; // 'all' | 'open' | 'done'

    function updateProofBtnBadge() {
      const btn = $('v25ProofBtn');
      if (!btn) return;
      const openCnt = (Array.isArray(S.proofNotes) ? S.proofNotes : []).filter((n) => n && n.status !== 'done').length;
      btn.textContent = openCnt > 0 ? ('📝 הגהה (' + openCnt + ')') : '📝 הגהה';
    }

    function getCurrentEdParagraph() {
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
      return ed.firstElementChild || null;
    }

    function ensureParaPnId(pEl) {
      if (!pEl) return '';
      let id = pEl.getAttribute('data-pnid') || '';
      if (!/^pn_[a-z0-9]+$/i.test(id)) {
        id = 'pn_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        pEl.setAttribute('data-pnid', id);
      }
      return id;
    }

    function cleanupOrphanPnIds() {
      const used = new Set((S.proofNotes || []).map((n) => n && n.paraId).filter(Boolean));
      [...ed.querySelectorAll('p[data-pnid]')].forEach((p) => {
        if (!used.has(p.getAttribute('data-pnid'))) p.removeAttribute('data-pnid');
      });
    }

    const dlg = document.createElement('div');
    dlg.id = 'v25ProofDlg';
    dlg.className = 'v25-modal-bg';
    dlg.hidden = true;
    dlg.style.display = 'none';
    dlg.innerHTML =
      '<div class="v25-modal" style="max-width:620px">' +
        '<div class="v25-mh"><h3>📝 הערות הגהה (לעריכה בלבד — לא מודפסות)</h3><button type="button" class="btn" id="v25PnX">✕</button></div>' +
        '<div class="v25-mb">' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px;margin-bottom:10px">' +
            '<div style="font-size:12px;color:#475569;margin-bottom:6px">הערה לפסקה הנוכחית: <b id="v25PnCurSnip">—</b></div>' +
            '<div style="display:flex;gap:6px">' +
              '<input id="v25PnInput" type="text" placeholder="כתוב הערת הגהה קצרה (למשל: לבדוק מקור, חסר ציטוט)..." style="flex:1;padding:7px 9px;border:1px solid #cbd5e1;border-radius:6px;font-family:inherit;font-size:13px">' +
              '<button type="button" class="btn" id="v25PnAdd" style="background:#1e3a8a;color:#fff;border-color:#1e3a8a">הוסף</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">' +
            '<div style="display:flex;gap:4px">' +
              '<button type="button" class="btn v25-pn-flt" data-f="all">הכול</button>' +
              '<button type="button" class="btn v25-pn-flt" data-f="open">פתוחות</button>' +
              '<button type="button" class="btn v25-pn-flt" data-f="done">טופלו</button>' +
            '</div>' +
            '<button type="button" class="btn" id="v25PnExport">⬇ ייצא רשימת הערות (.txt)</button>' +
          '</div>' +
          '<div id="v25PnList" style="max-height:320px;overflow:auto;display:flex;flex-direction:column;gap:6px"></div>' +
        '</div>' +
        '<div class="v25-mf" style="display:flex;justify-content:space-between;align-items:center">' +
          '<span style="font-size:11.5px;color:#64748b">הערות ההגהה נשמרות עם הפרויקט ואינן מופיעות בתצוגת העמודים, בהדפסה, ב-PDF או ב-Word.</span>' +
          '<button type="button" class="btn" id="v25PnClose">סגור</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dlg);

    let targetParaForAdd = null;

    function renderProofList() {
      if (!Array.isArray(S.proofNotes)) S.proofNotes = [];
      updateProofBtnBadge();
      dlg.querySelectorAll('.v25-pn-flt').forEach((b) => {
        const on = b.getAttribute('data-f') === activeFilter;
        b.style.background = on ? '#1e3a8a' : '';
        b.style.color = on ? '#fff' : '';
      });
      const listEl = $('v25PnList');
      const items = S.proofNotes.filter((n) => {
        if (!n) return false;
        if (activeFilter === 'open') return n.status !== 'done';
        if (activeFilter === 'done') return n.status === 'done';
        return true;
      });
      if (!items.length) {
        listEl.innerHTML = '<div style="padding:18px;text-align:center;color:#64748b;font-size:13px">אין הערות הגהה בתצוגה זו.</div>';
        return;
      }
      listEl.innerHTML = items.map((n) => {
        const done = n.status === 'done';
        return '<div class="v25-pn-row" data-id="' + escH(n.id) + '" style="border:1px solid ' + (done ? '#cbd5e1' : '#f59e0b') + ';background:' + (done ? '#f8fafc' : '#fffbeb') + ';border-radius:7px;padding:8px 10px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px">' +
            '<label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer">' +
              '<input type="checkbox" class="v25-pn-chk"' + (done ? ' checked' : '') + '> ' +
              '<span style="color:#475569">טופל</span>' +
            '</label>' +
            '<div style="display:flex;gap:4px">' +
              '<button type="button" class="btn v25-pn-jump" style="font-size:11.5px;padding:2px 7px">קפוץ לפסקה</button>' +
              '<button type="button" class="btn v25-pn-edit" style="font-size:11.5px;padding:2px 7px">ערוך</button>' +
              '<button type="button" class="btn v25-pn-del" style="font-size:11.5px;padding:2px 7px;color:#b91c1c">מחק</button>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:13px;font-weight:600;color:' + (done ? '#64748b' : '#1e293b') + ';' + (done ? 'text-decoration:line-through;' : '') + '">' + escH(n.text) + '</div>' +
          '<div style="font-size:11.5px;color:#64748b;margin-top:3px">פסקה: «' + escH(n.snippet || '—') + '»</div>' +
        '</div>';
      }).join('');

      listEl.querySelectorAll('.v25-pn-row').forEach((row) => {
        const id = row.getAttribute('data-id');
        const note = S.proofNotes.find((x) => x && x.id === id);
        if (!note) return;
        row.querySelector('.v25-pn-chk').onchange = (e) => {
          note.status = e.target.checked ? 'done' : 'open';
          mark(); sched(); renderProofList();
        };
        row.querySelector('.v25-pn-jump').onclick = () => {
          const p = ed.querySelector('p[data-pnid="' + note.paraId + '"]');
          if (!p) { say('הפסקה המקורית לא נמצאה (ייתכן שנמחקה)'); return; }
          dlg.hidden = true; dlg.style.display = 'none';
          if (typeof window.__v25FlashParagraph === 'function') window.__v25FlashParagraph(p);
          else p.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
        row.querySelector('.v25-pn-edit').onclick = async () => {
          const nv = typeof uiPrompt === 'function' ? await uiPrompt('עריכת הערת הגהה:', note.text) : window.prompt('עריכת הערת הגהה:', note.text);
          if (nv === null || !String(nv).trim()) return;
          note.text = String(nv).trim();
          mark(); sched(); renderProofList();
        };
        row.querySelector('.v25-pn-del').onclick = () => {
          S.proofNotes = S.proofNotes.filter((x) => x && x.id !== id);
          cleanupOrphanPnIds();
          mark(); sched(); renderProofList();
        };
      });
    }

    const closePn = () => { dlg.hidden = true; dlg.style.display = 'none'; };
    $('v25PnX').onclick = closePn;
    $('v25PnClose').onclick = closePn;
    dlg.onclick = (e) => { if (e.target === dlg) closePn(); };

    dlg.querySelectorAll('.v25-pn-flt').forEach((b) => {
      b.onclick = () => { activeFilter = b.getAttribute('data-f') || 'all'; renderProofList(); };
    });

    $('v25PnAdd').onclick = () => {
      const txt = ($('v25PnInput').value || '').trim();
      if (!txt) { say('כתבו תוכן להערת ההגהה'); return; }
      const pEl = (targetParaForAdd && targetParaForAdd.parentElement === ed) ? targetParaForAdd : getCurrentEdParagraph();
      if (!pEl) { say('לא נמצאה פסקה בעורך'); return; }
      const pid = ensureParaPnId(pEl);
      const selTxt = (window.getSelection && window.getSelection().toString() || '').trim();
      const snippet = (selTxt || (pEl.textContent || '').replace(/\s+/g, ' ').trim()).slice(0, 65);
      if (!Array.isArray(S.proofNotes)) S.proofNotes = [];
      S.proofNotes.unshift({
        id: 'n_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        paraId: pid,
        snippet: snippet,
        text: txt,
        status: 'open',
        createdAt: new Date().toISOString()
      });
      $('v25PnInput').value = '';
      commit(); mark(); sched();
      renderProofList();
      say('הערת ההגהה נוספה לפסקה');
    };

    $('v25PnInput').onkeydown = (e) => {
      if (e.key === 'Enter') { e.preventDefault(); $('v25PnAdd').click(); }
    };

    $('v25PnExport').onclick = () => {
      const notes = Array.isArray(S.proofNotes) ? S.proofNotes : [];
      if (!notes.length) { say('אין הערות הגהה לייצוא'); return; }
      const lines = ['רשימת הערות הגהה — ' + new Date().toLocaleString('he-IL'), '========================================', ''];
      notes.forEach((n, idx) => {
        lines.push((idx + 1) + '. [' + (n.status === 'done' ? 'טופל' : 'פתוח') + '] ' + n.text);
        if (n.snippet) lines.push('   פסקה: «' + n.snippet + '»');
        lines.push('');
      });
      const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'proofing-notes.txt';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      say('רשימת הערות ההגהה יוצאה לקובץ טקסט');
    };

    window.__v25OpenProofingNotes = () => {
      targetParaForAdd = getCurrentEdParagraph();
      const sn = targetParaForAdd ? (targetParaForAdd.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 55) : '—';
      $('v25PnCurSnip').textContent = sn || '(פסקה ריקה)';
      renderProofList();
      dlg.hidden = false;
      dlg.style.display = 'flex';
      setTimeout(() => { try { $('v25PnInput').focus(); } catch (_) {} }, 30);
    };
    window.__v25RefreshProofBadge = updateProofBtnBadge;

    setTimeout(() => {
      const host = $('addDiv') && $('addDiv').parentElement;
      if (host && !$('v25ProofBtn')) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn'; b.id = 'v25ProofBtn';
        b.title = 'הערות הגהה לעורך בלבד (לא מופיעות בתצוגת העמודים, PDF או Word)';
        b.textContent = '📝 הגהה';
        b.onclick = window.__v25OpenProofingNotes;
        host.appendChild(b);
        updateProofBtnBadge();
      }
    }, 130);
  })();

}
