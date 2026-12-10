if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 19. AUTO ABBREVIATIONS INDEX (רשימת קיצורים אוטומטית)
  // ========================================================================
  (function initAbbrIndexV25() {
    if (window.__v25AbbrInit) return;
    window.__v25AbbrInit = true;

    function scanAbbreviations(text) {
      const s = String(text || '');
      const counts = new Map();
      // Matches Hebrew words with gershayim/quote inside (רמב״ם, הגר״א, ב״ח, מהרש״א) OR trailing geresh (גמ׳, רש״י, ע״פ, פ״א)
      const re = /(?:^|[^\u0590-\u05FF])([\u0590-\u05FF]{1,6}["״][\u0590-\u05FF]{1,4}|[\u0590-\u05FF]{2,6}['׳])(?=$|[^\u0590-\u05FF])/g;
      let m;
      while ((m = re.exec(s)) !== null) {
        const tok = m[1].replace(/"/g, '״').replace(/'/g, '׳');
        if (tok.length < 2) continue;
        counts.set(tok, (counts.get(tok) || 0) + 1);
      }
      return [...counts.entries()]
        .filter(([, cnt]) => cnt >= 2)
        .sort((a, b) => a[0].localeCompare(b[0], 'he'))
        .map(([abbr, count]) => ({ abbr, count }));
    }
    window.__v25ScanAbbreviations = scanAbbreviations;

    window.__v25BuildAbbrIndexPages = function buildAbbrIndexPages(nextPageMeta, lgp, bn, M, numbered) {
      const list = (Array.isArray(S.abbrList) ? S.abbrList : [])
        .filter((x) => x && x.include && String(x.abbr || '').trim())
        .slice()
        .sort((a, b) => String(a.abbr).localeCompare(String(b.abbr), 'he'));
      if (!list.length) return { html: '', count: 0 };

      const perPage = 26;
      let html = '';
      let count = 0;
      for (let i = 0; i < list.length; i += perPage) {
        const chunk = list.slice(i, i + perPage);
        const meta = numbered && typeof nextPageMeta === 'function'
          ? nextPageMeta()
          : { realNum: 0, pageLabel: '', odd: 1, oddCls: 'pg-odd page-odd' };
        const numHtml = numbered ? '<div class="num">' + esc(meta.pageLabel) + '</div>' : '';
        const rh = !numbered || S.hs === 'lg' || S.hs === 'no' ? '' :
          S.hs === 'nm' ? '<div class="rh nm"><span class="pn">' + esc(meta.pageLabel) + '</span></div>' :
          '<div class="rh"><span class="rt">מפתח קיצורים</span><span class="pn">' + esc(meta.pageLabel) + '</span></div>';
        const rowsHtml = chunk.map((it) =>
          '<tr><td>' + esc(it.abbr) + '</td><td>' + esc(it.meaning || '') + '</td></tr>'
        ).join('');
        html += '<section class="page v25-abbr-page ' + meta.oddCls + '">' +
          lgp + rh + numHtml +
          '<div class="v25-idx-extra-wrap">' +
          (count === 0 ? '<h2 class="v25-endnotes-h">מפתח קיצורים</h2>' : '') +
          '<table class="v25-abbr-table"><thead><tr><th>קיצור</th><th>פירוש</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
          '</div></section>';
        count++;
      }
      return { html, count };
    };

    const dlg = document.createElement('div');
    dlg.id = 'v25AbbrDlg';
    dlg.hidden = true;
    dlg.style.cssText = 'position:fixed;inset:0;z-index:99993;background:rgba(15,23,42,.45);display:none;align-items:center;justify-content:center;padding:12px;direction:rtl;font-family:var(--ui,sans-serif)';
    dlg.innerHTML =
      '<div class="v25-modal-card" style="width:min(720px,96vw)">' +
        '<div class="v25-modal-hd"><span>🔤 מצא קיצורים ומפתח קיצורים</span><button type="button" class="btn" id="v25AbClose">✕</button></div>' +
        '<div class="v25-modal-bd">' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:.83rem">' +
            '<label class="chk"><input type="checkbox" id="v25AbOn"> כלול עמוד «מפתח קיצורים» בספר</label>' +
            '<label class="f" style="flex-direction:row;align-items:center;gap:6px">מיקום:<select id="v25AbPos"><option value="end">בסוף הספר</option><option value="front">אחרי ההקדמה</option></select></label>' +
            '<button type="button" class="btn" id="v25AbScan">🔍 סרוק טקסט לקיצורים (2+ מופעים)</button>' +
          '</div>' +
          '<div style="font-size:.78rem;color:#64748b">מלאו את הפירוש לכל קיצור בעצמכם (התוכנה אינה ממציאה פירושים).</div>' +
          '<div style="max-height:320px;overflow-y:auto"><table class="v25-cit-tbl"><thead><tr><th style="width:36px">כלול</th><th>קיצור</th><th style="width:55px">מופעים</th><th>פירוש (נכתב על ידי המשתמש)</th><th style="width:65px"></th></tr></thead><tbody id="v25AbBody"></tbody></table></div>' +
        '</div>' +
        '<div class="v25-modal-ft">' +
          '<div style="display:flex;gap:5px"><button type="button" class="btn" id="v25AbExp">ייצוא JSON</button><button type="button" class="btn" id="v25AbImp">ייבוא JSON</button><button type="button" class="btn" id="v25AbAdd">+ הוסף</button></div>' +
          '<button type="button" class="btn pri" id="v25AbBuild">צור / עדכן מפתח קיצורים</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dlg);

    function renderAbRows() {
      const tbody = $('v25AbBody');
      const list = S.abbrList || [];
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#64748b;padding:14px">לחצו «סרוק טקסט לקיצורים» לאיתור ראשי תיבות בספר.</td></tr>';
        return;
      }
      tbody.innerHTML = list.map((it, i) =>
        '<tr>' +
          '<td style="text-align:center"><input type="checkbox" data-ab-inc="' + i + '"' + (it.include ? ' checked' : '') + '></td>' +
          '<td><input type="text" data-ab-txt="' + i + '" value="' + esc(it.abbr) + '"></td>' +
          '<td style="text-align:center">' + (it.count || 0) + '</td>' +
          '<td><input type="text" data-ab-m="' + i + '" value="' + esc(it.meaning || '') + '" placeholder="הזינו פירוש…"></td>' +
          '<td><button type="button" class="btn" data-ab-ign="' + i + '" style="font-size:.74rem;padding:2px 6px">התעלם</button></td>' +
        '</tr>'
      ).join('');
      tbody.querySelectorAll('input[data-ab-inc]').forEach((el) => { el.onchange = () => { list[+el.getAttribute('data-ab-inc')].include = el.checked; }; });
      tbody.querySelectorAll('input[data-ab-txt]').forEach((el) => { el.onchange = () => { list[+el.getAttribute('data-ab-txt')].abbr = el.value.trim(); }; });
      tbody.querySelectorAll('input[data-ab-m]').forEach((el) => { el.oninput = () => { list[+el.getAttribute('data-ab-m')].meaning = el.value; }; });
      tbody.querySelectorAll('button[data-ab-ign]').forEach((b) => {
        b.onclick = () => {
          const i = +b.getAttribute('data-ab-ign');
          const ab = list[i] && list[i].abbr;
          if (ab && !S.abbrIgnored.includes(ab)) S.abbrIgnored.push(ab);
          list.splice(i, 1);
          renderAbRows();
        };
      });
    }

    function scanBookAbbrs() {
      if (window._flushLiveEdit) window._flushLiveEdit();
      const plainFn = (v) => (typeof window.fnPlainText === 'function' ? window.fnPlainText(v) : String(v || '').replace(/<[^>]*>/g, ' '));
      const fullTxt = (ed.textContent || '') + ' ' + Object.values(S.fns || {}).map(plainFn).join(' ') + ' ' + Object.values(S.fnb || S.fnsB || {}).map(plainFn).join(' ');
      const found = scanAbbreviations(fullTxt);
      const ign = new Set(S.abbrIgnored || []);
      const existing = new Map((S.abbrList || []).map((x) => [x.abbr, x]));
      found.forEach((f) => {
        if (ign.has(f.abbr)) return;
        if (existing.has(f.abbr)) {
          existing.get(f.abbr).count = f.count;
        } else {
          S.abbrList.push({ abbr: f.abbr, count: f.count, meaning: '', include: true });
        }
      });
      S.abbrList.sort((a, b) => String(a.abbr).localeCompare(String(b.abbr), 'he'));
      renderAbRows();
      say('נמצאו ' + found.length + ' קיצורים שמופיעים לפחות פעמיים');
    }

    const closeAb = () => { dlg.hidden = true; dlg.style.display = 'none'; };
    $('v25AbClose').onclick = closeAb;
    $('v25AbScan').onclick = scanBookAbbrs;
    $('v25AbAdd').onclick = () => { S.abbrList.push({ abbr: '', count: 0, meaning: '', include: true }); renderAbRows(); };
    $('v25AbBuild').onclick = () => {
      S.abbrIdxOn = $('v25AbOn').checked || S.abbrList.some((x) => x.include);
      $('v25AbOn').checked = S.abbrIdxOn;
      S.abbrPos = $('v25AbPos').value || 'end';
      render();
      closeAb();
      say('מפתח הקיצורים עודכן');
    };
    $('v25AbExp').onclick = () => {
      const blob = new Blob([JSON.stringify({ abbrList: S.abbrList, abbrIgnored: S.abbrIgnored }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'abbreviations.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    $('v25AbImp').onclick = () => {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = '.json,application/json';
      inp.onchange = async () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        try {
          const obj = JSON.parse(await f.text());
          if (Array.isArray(obj.abbrList)) {
            const byA = new Map((S.abbrList || []).map((x) => [x.abbr, x]));
            obj.abbrList.forEach((it) => {
              if (!it || !it.abbr) return;
              const cur = byA.get(it.abbr);
              if (cur) { if (it.meaning && !cur.meaning) cur.meaning = String(it.meaning); }
              else S.abbrList.push({ abbr: String(it.abbr), count: Number(it.count) || 0, meaning: String(it.meaning || ''), include: it.include !== false });
            });
          }
          if (Array.isArray(obj.abbrIgnored)) {
            obj.abbrIgnored.forEach((a) => { if (a && !S.abbrIgnored.includes(a)) S.abbrIgnored.push(String(a)); });
          }
          renderAbRows();
          say('רשימת הקיצורים יובאה בהצלחה');
        } catch (e) { say('שגיאה בקריאת קובץ JSON'); }
      };
      inp.click();
    };

    setTimeout(() => {
      const host = $('addDiv') && $('addDiv').parentElement;
      if (host && !$('v25AbbrBtn')) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn'; b.id = 'v25AbbrBtn';
        b.title = 'מצא קיצורים וראשי תיבות וצור מפתח קיצורים';
        b.textContent = '🔤 קיצורים';
        b.onclick = () => {
          $('v25AbOn').checked = !!S.abbrIdxOn;
          $('v25AbPos').value = S.abbrPos || 'end';
          dlg.hidden = false;
          dlg.style.display = 'flex';
          if (!S.abbrList.length) scanBookAbbrs(); else renderAbRows();
        };
        host.appendChild(b);
      }
    }, 125);
  })();

}
