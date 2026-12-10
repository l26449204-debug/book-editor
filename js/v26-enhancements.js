
(function(){
  const $ = (id) => document.getElementById(id);

  // Section 16: Hebrew chapter numbering formatter (he / words / num) — available immediately on boot
  const HEB_ORD_WORDS = [
    '', 'ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שביעי', 'שמיני', 'תשיעי', 'עשירי',
    'אחד עשר', 'שנים עשר', 'שלושה עשר', 'ארבעה עשר', 'חמישה עשר', 'שישה עשר', 'שבעה עשר', 'שמונה עשר', 'תשעה עשר', 'עשרים',
    'עשרים ואחד', 'עשרים ושניים', 'עשרים ושלושה', 'עשרים וארבעה', 'עשרים וחמישה', 'עשרים ושישה', 'עשרים ושבעה', 'עשרים ושמונה', 'עשרים ותשעה', 'שלושים',
    'שלושים ואחד', 'שלושים ושניים', 'שלושים ושלושה', 'שלושים וארבעה', 'שלושים וחמישה', 'שלושים ושישה', 'שלושים ושבעה', 'שלושים ושמונה', 'שלושים ותשעה', 'ארבעים',
    'ארבעים ואחד', 'ארבעים ושניים', 'ארבעים ושלושה', 'ארבעים וארבעה', 'ארבעים וחמישה', 'ארבעים ושישה', 'ארבעים ושבעה', 'ארבעים ושמונה', 'ארבעים ותשעה', 'חמישים'
  ];
  window.formatChapterNum = function formatChapterNum(n, fmt) {
    const k = Math.max(1, parseInt(n, 10) || 1);
    if (fmt === 'num') return String(k);
    if (fmt === 'words' && k < HEB_ORD_WORDS.length) return HEB_ORD_WORDS[k];
    let g = typeof gem === 'function' ? gem(k) : String(k);
    if (/^[א-ת]+$/.test(g)) {
      g = g.length === 1 ? (g + '׳') : (g.slice(0, -1) + '״' + g.slice(-1));
    }
    return g;
  };

  // ============================================================================
  // ITEMS 10 & 11: Unify all Heading 1, 2, 3 & Special Design (#pdpal) styles
  // and add "סגנון מוסר מחשבה" (mussar)
  // ============================================================================
  const UNIFIED_BASIC_OPTIONS = [
    ['plain', 'נקי (ללא קו)'],
    ['bold', 'מודגשת'],
    ['thin', 'אות דקה וגדולה'],
    ['huge', 'ענקית עם קו למטה'],
    ['under', 'קו תחתון'],
    ['pill', 'תווית אפורה מעוגלת'],
    ['bar', 'פס עבה בצד ימין'],
    ['dots', 'נקודות בצדדים ◆'],
    ['lines', 'קווים בצדדים ──']
  ];

  const UNIFIED_FRAME_OPTIONS = [
    ['', 'ללא מסגרת או עיטור נוסף'],
    ['mussar', 'צבוע עם פסים בצד'],
    ['mussarframe', 'צבוע עם פסים בצד ומסגרת דקה סביב'],
    ['corn', 'פינות מסגרת'],
    ['flo', 'עיטור מסולסל מעל ומתחת'],
    ['floside', 'סלסולים בצדדים ༺ ༻'],
    ['dbl', 'קו כפול מעל ומתחת'],
    ['stripe', 'פסים עבים מעל ומתחת'],
    ['shade', 'רקע אפור עדין'],
    ['dark', 'רקע כהה ואותיות בהירות'],
    ['glow', 'עיטור מדורג בצדדים'],
    ['dia', 'מעוינים בצדדים ❖'],
    ['line', 'קו חוצה משני הצדדים'],
    ['und2', 'קו כפול למטה'],
    ['pill', 'קפסולה'],
    ['grey', 'רקע אפור עם קו מעל ומתחת'],
    ['pill2', 'תווית'],
    ['bar2', 'פס אנכי מודגש ורקע'],
    ['dot', 'נקודה לפני ואחרי •'],
    ['center', 'ממורכזת עם קו קצר מתחת'],
    ['spaced', 'אותיות מרווחות עם קו'],
    ['orn', 'סלסול רחב מתחת לכותרת'],
    ['ornline', 'קו עם עיטור במרכז מתחת לכותרת'],
    ['arch', 'שער מפואר'],
    ['wings', 'תיבת כנפיים'],
    ['arabesque', 'ערבסקה'],
    ['topcurl', 'סלסול עליון'],
    ['banner', 'באנר סימן מעוטר (כתר ומסגרת כפולה)']
  ];

  // Shared single source of truth for Gallery (Levels 1/2/3) AND Toolbar Special Design (#pdpal)
  const UNIFIED_GALLERY_HEADING_CARDS = [
    { key: 'plain_', ht: 'plain', tst: '', name: 'נקי וללא קו', desc: 'כותרת נקייה ללא קו' },
    { key: 'banner', ht: 'plain', tst: 'banner', name: 'באנר סימן מעוטר (כתר ומסגרת כפולה)', desc: 'עיטור כתר עליון ותחתון, מסגרת כפולה מובלטת ורקע אפור מתפוגג' },
    { key: 'mussar', ht: 'bold', tst: 'mussar', name: 'צבוע עם פסים בצד', desc: 'שני פסים בצד ימין ורקע אפור מדורג מעוגל' },
    { key: 'mussarframe', ht: 'bold', tst: 'mussarframe', name: 'צבוע עם פסים בצד ומסגרת דקה סביב', desc: 'מסגרת דקה חיצונית, שני פסים פנימיים ורקע אפור מעוגל' },
    { key: 'corn', ht: 'plain', tst: 'corn', name: 'פינות מסגרת', desc: 'פינות מסגרת מעוצבות בימין למעלה ושמאל למטה' },
    { key: 'under_', ht: 'under', tst: '', name: 'קו תחתון קלאסי', desc: 'קו דק מתחת לכותרת' },
    { key: 'huge_', ht: 'huge', tst: '', name: 'ענקית עם קו תחתון', desc: 'אות גדולה במיוחד וקו מודגש' },
    { key: 'thin_', ht: 'thin', tst: '', name: 'אות דקה ומרווחת', desc: 'מראה עדין ומודרני' },
    { key: 'pill_', ht: 'pill', tst: '', name: 'תווית אפורה מעוגלת', desc: 'רקע אפור עדין ומעוגל' },
    { key: 'bar_', ht: 'bar', tst: '', name: 'פס עבה בצד ימין', desc: 'קו אנכי מודגש לימין הכותרת' },
    { key: 'dots_', ht: 'dots', tst: '', name: 'מעוינים בצדדים ◆', desc: 'עיטור מעוין משני צידי הכותרת' },
    { key: 'lines_', ht: 'lines', tst: '', name: 'קווים בצדדים ──', desc: 'קו קצר משני צידי הכותרת' },
    { key: 'flo', ht: 'plain', tst: 'flo', name: 'עיטור מסולסל מעל ומתחת', desc: 'סלסול תורני מעוטר מעל ומתחת לכותרת' },
    { key: 'floside', ht: 'plain', tst: 'floside', name: 'סלסולים בצדדים ༺ ༻', desc: 'סלסולים תורניים משני צדי הכותרת' },
    { key: 'dbl', ht: 'plain', tst: 'dbl', name: 'קו כפול מעל ומתחת', desc: 'קווים כפולים מעל ומתחת לכותרת' },
    { key: 'stripe', ht: 'plain', tst: 'stripe', name: 'פסים עבים מעל ומתחת', desc: 'פס עליון עבה ופס תחתון דק' },
    { key: 'shade', ht: 'plain', tst: 'shade', name: 'רקע אפור עדין', desc: 'מילוי אפור בהיר לרוחב הכותרת' },
    { key: 'dark', ht: 'plain', tst: 'dark', name: 'רקע כהה ואותיות בהירות', desc: 'כותרת בולטת במילוי כהה' },
    { key: 'glow', ht: 'plain', tst: 'glow', name: 'עיטור מדורג בצדדים', desc: 'רקע מדורג הנמוג לקצוות' },
    { key: 'dia', ht: 'plain', tst: 'dia', name: 'מעוינים תורניים ❖', desc: 'עיטור ארבעה מעוינים בצדדים' },
    { key: 'line', ht: 'plain', tst: 'line', name: 'קו חוצה משני הצדדים', desc: 'קווים נמתחים עד שולי הטור' },
    { key: 'und2', ht: 'plain', tst: 'und2', name: 'קו כפול למטה', desc: 'הדגשה כפולה מתחת לכותרת' },
    { key: 'pill_f', ht: 'plain', tst: 'pill', name: 'קפסולה', desc: 'צורת קפסולה מעוגלת סביב הכותרת' },
    { key: 'grey', ht: 'plain', tst: 'grey', name: 'רקע אפור עם קו מעל ומתחת', desc: 'שילוב מילוי אפור וקווים תוחמים' },
    { key: 'pill2', ht: 'plain', tst: 'pill2', name: 'תווית', desc: 'תיבה קטנה מעוגלת עם רקע עדין' },
    { key: 'bar2', ht: 'plain', tst: 'bar2', name: 'פס אנכי ורקע אפור', desc: 'פס ימני עבה עם מילוי אפור עדין' },
    { key: 'dot', ht: 'plain', tst: 'dot', name: 'נקודה לפני ואחרי •', desc: 'נקודות עדינות משני הצדדים' },
    { key: 'center', ht: 'plain', tst: 'center', name: 'ממורכזת עם קו קצר', desc: 'קו תחתון ברוחב מילות הכותרת בלבד' },
    { key: 'spaced', ht: 'plain', tst: 'spaced', name: 'אותיות מרווחות עם קו', desc: 'ריווח אותיות רחב וקו תחתון' },
    { key: 'orn', ht: 'plain', tst: 'orn', name: 'סלסול רחב מתחת לכותרת', desc: 'עיטור ─── ❖ ─── מתחת לכותרת' },
    { key: 'ornline', ht: 'plain', tst: 'ornline', name: 'קו עם יהלום מתחת לכותרת', desc: 'עיטור ─────── ◆ ─────── מתחת לכותרת' },
    { key: 'arch', ht: 'plain', tst: 'arch', name: 'שער מפואר', desc: 'קשת מעוטרת ומצויירת סביב הכותרת' },
    { key: 'wings', ht: 'plain', tst: 'wings', name: 'תיבת כנפיים', desc: 'תיבה מעוגלת עם כנפיים מצויירות בצדדים' },
    { key: 'arabesque', ht: 'plain', tst: 'arabesque', name: 'ערבסקה', desc: 'קו ועיטור ערבסקה מצויר מתחת לכותרת' },
    { key: 'topcurl', ht: 'plain', tst: 'topcurl', name: 'סלסול עליון', desc: 'עיטור סלסול ומעוין מצויר מעל הכותרת' }
  ];
  window.UNIFIED_GALLERY_HEADING_CARDS = UNIFIED_GALLERY_HEADING_CARDS;

  function populateUnifiedSelect(selEl, optionsList, curVal) {
    if (!selEl) return;
    const prev = curVal !== undefined ? curVal : selEl.value;
    selEl.innerHTML = optionsList.map(([val, label]) =>
      '<option value="' + val + '">' + label + '</option>'
    ).join('');
    if ([...selEl.options].some(o => o.value === prev)) selEl.value = prev;
  }

  function unifyHeadingSelectsAndSpecialDesign() {
    ['ht', 'hb', 'hc'].forEach((id) => {
      const el = $(id);
      if (el) populateUnifiedSelect(el, UNIFIED_BASIC_OPTIONS, S[id]);
    });
    ['tst', 'sbs', 'chs'].forEach((id) => {
      const el = $(id);
      if (el) populateUnifiedSelect(el, UNIFIED_FRAME_OPTIONS, S[id]);
    });

    // Section 8: Unify #pdpal (עיצוב מיוחד לפסקה המסומנת) directly from UNIFIED_GALLERY_HEADING_CARDS
    const pdpal = $('pdpal');
    if (pdpal && !pdpal.dataset.v26Unified) {
      pdpal.dataset.v26Unified = '1';
      let html = '<div class="pdp-t">עיצוב מיוחד לפסקה המסומנת — כל סגנונות הכותרות והמסגרות</div><div class="pdp-grid">';
      html += '<button type="button" class="pdp-card" data-pd=""><div class="pdp-p">טקסט רגיל</div><div class="pdp-n">ללא עיצוב מיוחד</div></button>';
      const seenCls = new Set();
      UNIFIED_GALLERY_HEADING_CARDS.forEach((c) => {
        if (!c.tst && c.ht === 'plain') return;
        const cls = c.tst ? ('pd-t-' + c.tst) : ('pd-b-' + c.ht);
        if (seenCls.has(cls)) return;
        seenCls.add(cls);
        html += '<button type="button" class="pdp-card" data-pd="' + cls + '">' +
          '<div class="pdp-p"><p class="pd ' + cls + '" style="margin:0;font-size:11px">דוגמה לכותרת</p></div>' +
          '<div class="pdp-n">' + c.name + '</div></button>';
      });
      html += '</div>';
      pdpal.innerHTML = html;
      pdpal.querySelectorAll('.pdp-card').forEach((btn) => {
        btn.onclick = () => {
          const pdCls = btn.getAttribute('data-pd') || '';
          if (typeof window._flushLiveEdit === 'function') window._flushLiveEdit();
          const blks = typeof blocks === 'function' ? blocks() : [];
          if (!blks.length) { if (typeof say === 'function') say('לחצו בפסקה שרוצים לעצב'); return; }
          if (typeof commit === 'function') commit();
          blks.forEach((b) => {
            [...b.classList].forEach((c) => { if (c === 'pd' || c.indexOf('pd-') === 0) b.classList.remove(c); });
            if (pdCls) { b.classList.add('pd', pdCls); }
          });
          if (typeof commit === 'function') commit();
          pdpal.hidden = true;
          if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
          else if (typeof render === 'function') render();
          if (typeof sched === 'function') sched();
          if (typeof mark === 'function') mark();
        };
      });
    }
  }

  function buildHeadingCardPreviewHtml(c, lvlText, lvl) {
    const cls = c.tst ? ('pd pd-t-' + c.tst) : ('pd pd-b-' + c.ht);
    if (c.tst === 'banner' && lvl === '1') {
      return '<div class="v26-hd-prev"><p class="' + cls + ' v26-banner-unified"><span class="v26-banner-main">סימן עא</span><span class="v26-banner-sub">דין מליחת הראש והטלפים</span></p></div>';
    }
    return '<div class="v26-hd-prev"><p class="' + cls + '">' + lvlText + '</p></div>';
  }

  function enhanceHeadingsGalleryPane() {
    const pane = document.querySelector('#galpanes .gpane[data-id="hd"]');
    if (!pane) return;
    const gcol = pane.querySelector('.gcol') || pane;
    const gex = pane.querySelector('.gex') || pane;
    if (typeof migrateHeadingFrames === 'function') migrateHeadingFrames(S, false);

    // Populate ONE unified grid of ALL heading cards with visual previews + per-level frame bar for each level (1, 2, 3)
    const levelConfigs = [
      { secId: 'gal-title', lvl: '1', bKey: 'ht', fKey: 'tst', frKey: 'htFrame', sample: 'פרק א — הלכות שבת' },
      { secId: 'gal-sub',   lvl: '2', bKey: 'hb', fKey: 'sbs', frKey: 'hbFrame', sample: 'סעיף א — דין שהייה' },
      { secId: 'gal-h3',    lvl: '3', bKey: 'hc', fKey: 'chs', frKey: 'hcFrame', sample: 'א. ביאור דברי הראשונים' }
    ];

    levelConfigs.forEach((cfg) => {
      const sec = $(cfg.secId);
      if (!sec) return;
      // Collect all legacy elements belonging to this heading level up to the next h3.gt
      const sibs = [];
      let curEl = sec.nextElementSibling;
      while (curEl && !(curEl.matches && curEl.matches('h3.gt'))) {
        sibs.push(curEl);
        curEl = curEl.nextElementSibling;
      }
      // Keep the description <p class="gd">, frame bar, and first .ggrid; remove duplicate legacy h4.gsub & extra .ggrid
      let mainGrid = sibs.find((el) => el.classList && el.classList.contains('ggrid'));
      let frameBar = sibs.find((el) => el.classList && el.classList.contains('v26-hd-frame-bar'));
      sibs.forEach((el) => {
        if (el.matches && el.matches('p.gd')) return;
        if (el === mainGrid || el === frameBar) return;
        if (el.id === 'v26HdLvlBar' || el.id === 'v26HdExtrasBox') return;
        el.remove();
      });
      if (!mainGrid) {
        mainGrid = document.createElement('div');
        mainGrid.className = 'ggrid';
        const afterEl = sec.nextElementSibling && sec.nextElementSibling.matches('p.gd') ? sec.nextElementSibling : sec;
        afterEl.after(mainGrid);
      }
      if (!frameBar) {
        frameBar = document.createElement('div');
        frameBar.id = 'v26HdFrameBar_' + cfg.lvl;
        frameBar.className = 'v26-hd-frame-bar';
        frameBar.setAttribute('data-hlvl', cfg.lvl);
        mainGrid.parentNode.insertBefore(frameBar, mainGrid);
      }

      const normFr = (v) => v === 'double' ? 'double' : (v === 'single' || v === true) ? 'single' : '';
      let curFr = normFr(S[cfg.frKey]);
      S[cfg.frKey] = curFr;

      frameBar.innerHTML =
        '<div class="v26-hd-frame-grp">' +
        '  <span class="v26-hd-frame-lbl">מסגרת מסביב:</span>' +
        '  <button type="button" class="v26-hd-fr-btn" data-fr-on="0">בלי מסגרת</button>' +
        '  <button type="button" class="v26-hd-fr-btn" data-fr-on="1">עם מסגרת</button>' +
        '</div>' +
        '<div class="v26-hd-frame-grp v26-hd-frame-kind"' + (curFr ? '' : ' hidden') + '>' +
        '  <span class="v26-hd-frame-lbl">סוג מסגרת:</span>' +
        '  <button type="button" class="v26-hd-fr-btn" data-fr-kind="single">רגילה</button>' +
        '  <button type="button" class="v26-hd-fr-btn" data-fr-kind="double">כפולה</button>' +
        '</div>';

      const syncFrameBarAndGrid = () => {
        const fr = normFr(S[cfg.frKey]);
        S[cfg.frKey] = fr;
        const on = !!fr;
        if (fr) mainGrid.setAttribute('data-hd-frame', fr);
        else mainGrid.removeAttribute('data-hd-frame');
        const btnOff = frameBar.querySelector('[data-fr-on="0"]');
        const btnOn = frameBar.querySelector('[data-fr-on="1"]');
        const kindWrap = frameBar.querySelector('.v26-hd-frame-kind');
        const btnSingle = frameBar.querySelector('[data-fr-kind="single"]');
        const btnDouble = frameBar.querySelector('[data-fr-kind="double"]');
        if (btnOff) btnOff.classList.toggle('on', !on);
        if (btnOn) btnOn.classList.toggle('on', on);
        if (kindWrap) kindWrap.hidden = !on;
        if (btnSingle) btnSingle.classList.toggle('on', fr === 'single');
        if (btnDouble) btnDouble.classList.toggle('on', fr === 'double');
      };

      const applyFrameVal = (nextVal) => {
        const val = normFr(nextVal);
        if (typeof commit === 'function') commit();
        S[cfg.frKey] = val;
        syncFrameBarAndGrid();
        if (typeof applyLook === 'function') applyLook();
        if (typeof setUI === 'function') setUI();
        if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
        else if (typeof render === 'function') render();
        if (typeof sched === 'function') sched();
        if (typeof commit === 'function') commit();
        if (typeof say === 'function') say(val ? ('מסגרת לכותרת ' + cfg.lvl + ' הופעלה') : ('מסגרת לכותרת ' + cfg.lvl + ' הוסרה'));
      };

      frameBar.querySelectorAll('[data-fr-on]').forEach((btn) => {
        btn.onclick = () => {
          const wantOn = btn.getAttribute('data-fr-on') === '1';
          if (!wantOn) applyFrameVal('');
          else applyFrameVal(normFr(S[cfg.frKey]) || 'single');
        };
      });
      frameBar.querySelectorAll('[data-fr-kind]').forEach((btn) => {
        btn.onclick = () => applyFrameVal(btn.getAttribute('data-fr-kind') || 'single');
      });

      mainGrid.className = 'ggrid v26-u-hdgrid';
      syncFrameBarAndGrid();

      const curB = S[cfg.bKey] || 'plain';
      const curF = S[cfg.fKey] || '';
      mainGrid.innerHTML = UNIFIED_GALLERY_HEADING_CARDS.map((c) => {
        const isOn = c.tst
          ? (curF === c.tst)
          : (!curF && (curB === c.ht || (c.ht === 'plain' && curB === 'bold')));
        return '<div class="gc v26-u-hdcard' + (isOn ? ' sel' : '') + '" tabindex="0" data-hlvl="' + cfg.lvl + '" data-bkey="' + cfg.bKey + '" data-fkey="' + cfg.fKey + '" data-bval="' + c.ht + '" data-fval="' + c.tst + '">' +
          buildHeadingCardPreviewHtml(c, cfg.sample, cfg.lvl) +
          '<span class="gl">' + c.name + '</span>' +
          '<span class="gs2">' + c.desc + '</span>' +
          '</div>';
      }).join('');

      mainGrid.querySelectorAll('.v26-u-hdcard').forEach((card) => {
        card.onclick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          if (typeof commit === 'function') commit();
          const bKey = card.getAttribute('data-bkey');
          const fKey = card.getAttribute('data-fkey');
          const bVal = card.getAttribute('data-bval') || 'plain';
          const fVal = card.getAttribute('data-fval') || '';
          S[bKey] = bVal;
          S[fKey] = fVal;
          S['h' + cfg.lvl + 'Banner'] = (fVal === 'banner' ? 'banner' : '');
          if (typeof applyLook === 'function') applyLook();
          if (typeof window.applyV9V20 === 'function') window.applyV9V20();
          if (typeof setUI === 'function') setUI();
          unifyHeadingSelectsAndSpecialDesign();
          if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
          else if (typeof render === 'function') render();
          if (typeof sched === 'function') sched();
          if (typeof commit === 'function') commit();
          if (typeof window.__v29SyncHdActiveCfgUi === 'function') window.__v29SyncHdActiveCfgUi();
          mainGrid.querySelectorAll('.v26-u-hdcard').forEach((x) => x.classList.toggle('sel', x === card));
          if (typeof say === 'function') say('עיצוב כותרת ' + cfg.lvl + ' הוחל');
        };
      });
    });

    // Item 12: Add Heading Level Switcher (#v26HdLvlBar) right above .gex so user picks level 1 / 2 / 3 first
    if (!$('v26HdLvlBar')) {
      const bar = document.createElement('div');
      bar.id = 'v26HdLvlBar';
      bar.innerHTML =
        '<span style="font-weight:700;color:#1e3a8a;font-size:12.5px">בחירת כותרת לעיצוב:</span>' +
        '<button type="button" class="v26-hdlvl-btn" data-lvl="1">כותרת 1 (ראשית)</button>' +
        '<button type="button" class="v26-hdlvl-btn" data-lvl="2">כותרת 2 (משנה)</button>' +
        '<button type="button" class="v26-hdlvl-btn" data-lvl="3">כותרת 3 (סעיף)</button>';
      if (gex && gex.parentNode) gex.parentNode.insertBefore(bar, gex);
      else gcol.insertBefore(bar, gcol.firstChild);
    }

    // Part 3.5: ONE consolidated settings box (#v29HdActiveCfgBox) for the currently selected heading level (1 / 2 / 3)
    const oldExtras = $('v26HdExtrasBox');
    if (oldExtras) oldExtras.remove();

    if (!$('v29HdActiveCfgBox')) {
      const box = document.createElement('div');
      box.id = 'v29HdActiveCfgBox';
      box.className = 'v29-hd-cfg-box';
      const ornOpts = (typeof ORNS !== 'undefined' && Array.isArray(ORNS) ? ORNS : [['✦ ❖ ✦', 'יהלומים'], ['─── ❖ ───', 'קו ויהלום'], ['༺ ❖ ༻', 'סלסול'], ['* * *', 'כוכביות']])
        .map(([g, n], idx) => '<option value="' + idx + '">' + n + ' (' + (g === '__SVG_ORN__' ? 'סלסול' : g) + ')</option>').join('');
      const headFontSrc = $('fo_head') || $('f_head') || $('fo_body') || $('f_body');
      const fontOptsRaw = headFontSrc
        ? [...headFontSrc.options].map((o) => '<option value="' + o.value + '">' + o.textContent + '</option>').join('')
        : '';
      box.innerHTML =
        '<div class="v29-hd-cfg-head">' +
          '<h4 id="v29HdCfgTitle">הגדרות כותרת 1 (ראשית)</h4>' +
          '<span class="v29-hd-cfg-sub">כל השינויים כאן חלים על רמת הכותרת שנבחרה למעלה</span>' +
        '</div>' +
        '<div class="v29-hd-cfg-grid">' +
          '<label class="f">צבע' +
            '<div class="v29-hd-inline">' +
              '<input type="color" id="v29HdColor" value="#231f20" style="width:36px;height:30px;padding:2px;cursor:pointer">' +
              '<button type="button" class="btn" id="v29HdColorRst" style="padding:3px 8px;font-size:11.5px">↺ צבע רגיל</button>' +
            '</div>' +
          '</label>' +
          '<label class="f">גודל' +
            '<div class="v29-hd-inline">' +
              '<input type="number" id="v29HdSize" min="8" max="48" step="0.5" placeholder="לפי העיצוב">' +
              '<button type="button" class="btn" id="v29HdSizeRst" title="איפוס גודל לברירת מחדל" style="padding:3px 8px;font-size:11.5px">↺</button>' +
            '</div>' +
          '</label>' +
          '<label class="f">גופן' +
            '<select id="v29HdFont"><option value="">ברירת מחדל</option>' + fontOptsRaw + '</select>' +
          '</label>' +
          '<label class="f">הדגשה' +
            '<select id="v29HdBold"><option value="b">מודגשת</option><option value="n">לא מודגשת</option></select>' +
          '</label>' +
          '<label class="f">יישור' +
            '<select id="v29HdAlign"><option value="">לפי העיצוב</option><option value="c">באמצע</option><option value="r">בצד ימין</option><option value="l">בצד שמאל</option></select>' +
          '</label>' +
          '<label class="f">רווח מעל<input type="number" id="v29HdMt" min="0" max="200" step="1"></label>' +
          '<label class="f">רווח מתחת<input type="number" id="v29HdMb" min="0" max="200" step="1"></label>' +
          '<label class="chk" style="margin:0"><input type="checkbox" id="v29HdOrnOn"> <span id="v29HdOrnLbl">עיטור קבוע מעל כותרת 1</span></label>' +
          '<div id="v29HdOrnSub" class="v29-hd-inline" hidden>' +
            '<label class="v29-hd-mini">צורת העיטור: <select id="v29HdOrnShape">' + ornOpts + '</select></label>' +
            '<label class="chk" style="margin:0;font-size:12px"><input type="checkbox" id="v29HdOrnSkipTop"> בלי עיטור בראש עמוד</label>' +
          '</div>' +
        '</div>' +
        '<div class="v29-hd-cfg-row v29-scale-row" id="v29HdBannerScaleRow" hidden>' +
          '<label for="v29HdBannerScale"><b>גודל עיטור הבאנר (פרופורציונלי):</b></label>' +
          '<input type="range" id="v29HdBannerScale" min="50" max="150" step="5" value="100">' +
          '<span class="v29-scale-val" id="v29HdBannerScaleVal">100%</span>' +
          '<button type="button" class="v29-scale-rst" id="v29HdBannerScaleRst" title="איפוס גודל הבאנר ל-100%">↺ 100%</button>' +
        '</div>' +
        '<div class="v29-hd-cfg-h1only" id="v29HdH1Only">' +
          '<div class="v29-hd-cfg-row">' +
            '<b style="font-size:12px;color:#0f172a">מעברי עמוד בכותרת 1:</b>' +
            '<label class="chk" style="margin:0"><input type="checkbox" id="v26H1NewPageProxy"> כל כותרת 1 מתחילה בעמוד חדש</label>' +
            '<label class="chk" style="margin:0"><input type="checkbox" id="v26H1Div"> שער חלק אוטומטי לפני כל כותרת 1</label>' +
          '</div>' +
          '<div class="v29-hd-cfg-row">' +
            '<label class="chk" style="margin:0"><input type="checkbox" id="v26ChNumOn"> <b>מספור פרקים / סימנים אוטומטי (כותרת 1)</b></label>' +
            '<div id="v29ChNumOpts" class="v29-hd-chnum-opts" hidden>' +
              '<span class="v29-chnum-presets">' +
                '<button type="button" class="v29-chnum-preset-btn" data-chnum-pre="פרק">פרק</button>' +
                '<button type="button" class="v29-chnum-preset-btn" data-chnum-pre="סימן">סימן</button>' +
              '</span>' +
              '<label class="v29-hd-mini">תווית: <input type="text" id="v26ChNumPre" value="פרק" placeholder="פרק / סימן" style="width:74px"></label>' +
              '<label class="v29-hd-mini">שיטה: <select id="v26ChNumFmt"><option value="he">א׳ ב׳ ג׳</option><option value="words">ראשון, שני</option><option value="num">1 2 3</option></select></label>' +
              '<label class="v29-hd-mini">מיקום: <select id="v26ChNumPos"><option value="inline">באותה שורה</option><option value="above">מעל שם הפרק</option><option value="center">מעל ובמרכז</option></select></label>' +
              '<label class="v29-hd-mini">גופן: <select id="v26ChNumFont"><option value="">גופן הכותרת</option>' + fontOptsRaw + '</select></label>' +
              '<label class="v29-hd-mini">גודל: <input type="number" id="v26ChNumSize" min="8" max="40" step="0.5" placeholder="רגיל" style="width:52px;text-align:center"></label>' +
              '<label class="v29-hd-mini">צבע: <input type="color" id="v26ChNumColor" value="#231f20" style="width:24px;height:24px;padding:0;cursor:pointer"></label>' +
              '<button type="button" class="v26-rh-mini-rst" id="v26ChNumColorRst" title="איפוס צבע המספור">↺</button>' +
              '<label class="chk" style="margin:0;font-size:12px;white-space:nowrap"><input type="checkbox" id="v26ChNumToc"> כלול גם בתוכן העניינים</label>' +
            '</div>' +
          '</div>' +
        '</div>';

      const barEl = $('v26HdLvlBar');
      if (barEl && barEl.parentNode) barEl.parentNode.insertBefore(box, barEl.nextSibling);
      else gcol.insertBefore(box, gcol.firstChild);

      const getActiveLvl = () => String(S.hdGalLvl || '1');
      const spKeysFor = (lvl) => (lvl === '1' ? ['tmt', 'tmb', 12, 8] : lvl === '2' ? ['smt', 'smb', 8, 8] : ['cmt', 'cmb', 6, 8]);
      const effDefBold = (lvl) => {
        const k = lvl === '1' ? 'ht' : lvl === '2' ? 'hb' : 'hc';
        const v = S[k] || '';
        if (lvl === '1') return v === 'thin' ? 'n' : 'b';
        if (lvl === '2') return v === 'pill' ? 'n' : 'b';
        return v === 'lines' ? 'n' : 'b';
      };

      const refreshHdFontSelectOptions = () => {
        const src = $('fo_head') || $('fo_body');
        if (!src) return;
        const optsHtml = [...src.options].map((o) => '<option value="' + o.value + '">' + o.textContent + '</option>').join('');
        const fSel = $('v29HdFont');
        if (fSel && fSel.options.length <= 1) {
          fSel.innerHTML = '<option value="">ברירת מחדל</option>' + optsHtml;
        }
        const chF = $('v26ChNumFont');
        if (chF && chF.options.length <= 1) {
          chF.innerHTML = '<option value="">גופן הכותרת</option>' + optsHtml;
        }
      };

      const syncHdActiveCfgUi = () => {
        if (typeof S === 'undefined' || !S) return;
        refreshHdFontSelectOptions();
        const lvl = getActiveLvl();
        const names = { '1': 'הגדרות כותרת 1 (ראשית)', '2': 'הגדרות כותרת 2 (משנה)', '3': 'הגדרות כותרת 3 (סעיף)' };
        if ($('v29HdCfgTitle')) $('v29HdCfgTitle').textContent = names[lvl] || names['1'];
        if ($('v29HdOrnLbl')) $('v29HdOrnLbl').textContent = 'עיטור קבוע מעל כותרת ' + lvl;

        const colVal = S['h' + lvl + 'Color'] || (S.themeExtra && S.themeExtra['h' + lvl + 'Color']) || '';
        if ($('v29HdColor')) $('v29HdColor').value = /^#[0-9a-f]{6}$/i.test(colVal) ? colVal : '#231f20';

        const szRaw = S['h' + lvl + 'Size'] !== undefined && S['h' + lvl + 'Size'] !== '' && S['h' + lvl + 'Size'] !== null
          ? S['h' + lvl + 'Size']
          : (S.themeExtra && S.themeExtra['h' + lvl + 'Size']);
        if ($('v29HdSize') && document.activeElement !== $('v29HdSize')) {
          $('v29HdSize').value = (szRaw !== undefined && szRaw !== null && szRaw !== '') ? String(szRaw) : '';
        }

        const fVal = (S.fo && S.fo['h' + lvl]) || '';
        const fSel = $('v29HdFont');
        if (fSel) {
          if (fVal && ![...fSel.options].some((o) => o.value === fVal)) {
            fSel.insertAdjacentHTML('beforeend', '<option value="' + fVal + '">' + fVal.replace(/^s:/, '') + '</option>');
          }
          fSel.value = fVal;
        }

        const bVal = S['h' + lvl + 'b'] || effDefBold(lvl);
        if ($('v29HdBold')) $('v29HdBold').value = (bVal === 'n' ? 'n' : 'b');
        if ($('v29HdAlign')) $('v29HdAlign').value = S['h' + lvl + 'a'] || '';

        const [mtK, mbK, defMt, defMb] = spKeysFor(lvl);
        if ($('v29HdMt') && document.activeElement !== $('v29HdMt')) $('v29HdMt').value = String(S[mtK] ?? defMt);
        if ($('v29HdMb') && document.activeElement !== $('v29HdMb')) $('v29HdMb').value = String(S[mbK] ?? defMb);

        const fKeyLvl = lvl === '1' ? 'tst' : lvl === '2' ? 'sbs' : 'chs';
        const isBannerActive = (S[fKeyLvl] === 'banner' || S['h' + lvl + 'Banner'] === 'banner');
        const bnScVal = Math.max(50, Math.min(150, Math.round(parseFloat(S['h' + lvl + 'BannerScale']) || 100)));
        if ($('v29HdBannerScaleRow')) $('v29HdBannerScaleRow').hidden = !isBannerActive;
        if ($('v29HdBannerScale')) $('v29HdBannerScale').value = String(bnScVal);
        if ($('v29HdBannerScaleVal')) $('v29HdBannerScaleVal').textContent = bnScVal + '%';

        const ornOn = !!S['ornH' + lvl];
        if ($('v29HdOrnOn')) $('v29HdOrnOn').checked = ornOn;
        if ($('v29HdOrnSub')) $('v29HdOrnSub').hidden = !ornOn;
        if ($('v29HdOrnShape')) $('v29HdOrnShape').value = String(S.ornShape || 0);
        if ($('v29HdOrnSkipTop')) $('v29HdOrnSkipTop').checked = S.ornSkipTop !== false;

        if ($('v29HdH1Only')) $('v29HdH1Only').hidden = (lvl !== '1');
        if ($('v26H1NewPageProxy')) $('v26H1NewPageProxy').checked = !!S.cn;
        if ($('v26H1Div')) $('v26H1Div').checked = !!S.h1Div;
        if ($('v26ChNumOn')) $('v26ChNumOn').checked = !!S.chNumOn;
        if ($('v29ChNumOpts')) $('v29ChNumOpts').hidden = !S.chNumOn;
        const curChPre = S.chNumPre !== undefined ? String(S.chNumPre) : 'פרק';
        if ($('v26ChNumPre') && document.activeElement !== $('v26ChNumPre')) $('v26ChNumPre').value = curChPre;
        box.querySelectorAll('.v29-chnum-preset-btn').forEach((btn) => {
          btn.classList.toggle('on', curChPre.trim() === (btn.getAttribute('data-chnum-pre') || ''));
        });
        if ($('v26ChNumFmt')) $('v26ChNumFmt').value = S.chNumFmt || 'he';
        if ($('v26ChNumPos')) $('v26ChNumPos').value = S.chNumPos || 'inline';
        if ($('v26ChNumFont')) $('v26ChNumFont').value = S.chNumFont || '';
        if ($('v26ChNumSize') && document.activeElement !== $('v26ChNumSize')) $('v26ChNumSize').value = S.chNumSize || '';
        if ($('v26ChNumColor')) $('v26ChNumColor').value = S.chNumColor || '#231f20';
        if ($('v26ChNumToc')) $('v26ChNumToc').checked = S.chNumToc !== false;
      };
      window.__v29SyncHdActiveCfgUi = syncHdActiveCfgUi;
      window.__v26SyncHdExtrasUi = syncHdActiveCfgUi;

      const applyHdCfg = (fn, skipRender) => {
        if (typeof commit === 'function') commit();
        fn();
        if (typeof applyLook === 'function') applyLook();
        if (typeof applyHd === 'function') applyHd();
        if (typeof window.__v26ApplyRhCssVars === 'function') window.__v26ApplyRhCssVars();
        syncHdActiveCfgUi();
        if (!skipRender) {
          if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
          else if (typeof render === 'function') render();
        }
        if (typeof sched === 'function') sched();
        if (typeof commit === 'function') commit();
      };

      const setHdColor = (val) => {
        const lvl = getActiveLvl();
        S['h' + lvl + 'Color'] = val || '';
        if (S.themeExtra) S.themeExtra['h' + lvl + 'Color'] = val || '';
      };
      if ($('v29HdColor')) {
        $('v29HdColor').oninput = (e) => { setHdColor(e.target.value); if (typeof applyLook === 'function') applyLook(); if (typeof sched === 'function') sched(); };
        $('v29HdColor').onchange = (e) => applyHdCfg(() => setHdColor(e.target.value), true);
      }
      if ($('v29HdColorRst')) {
        $('v29HdColorRst').onclick = () => applyHdCfg(() => setHdColor(''), true);
      }

      const setHdSize = (raw) => {
        const lvl = getActiveLvl();
        const num = parseFloat(String(raw || '').trim());
        const v = (Number.isFinite(num) && num >= 8 && num <= 48) ? Math.round(num * 10) / 10 : '';
        S['h' + lvl + 'Size'] = v;
        if (S.themeExtra) S.themeExtra['h' + lvl + 'Size'] = v;
      };
      if ($('v29HdSize')) {
        $('v29HdSize').onchange = (e) => applyHdCfg(() => setHdSize(e.target.value));
      }
      if ($('v29HdSizeRst')) {
        $('v29HdSizeRst').onclick = () => applyHdCfg(() => setHdSize(''));
      }

      if ($('v29HdFont')) {
        $('v29HdFont').onchange = (e) => applyHdCfg(() => {
          const lvl = getActiveLvl();
          if (!S.fo) S.fo = {};
          S.fo['h' + lvl] = e.target.value || '';
        });
      }

      if ($('v29HdBold')) {
        $('v29HdBold').onchange = (e) => applyHdCfg(() => {
          const lvl = getActiveLvl();
          S['h' + lvl + 'b'] = e.target.value === 'n' ? 'n' : 'b';
          if ($('h' + lvl + 'b')) $('h' + lvl + 'b').value = S['h' + lvl + 'b'];
        }, true);
      }

      if ($('v29HdAlign')) {
        $('v29HdAlign').onchange = (e) => applyHdCfg(() => {
          const lvl = getActiveLvl();
          S['h' + lvl + 'a'] = e.target.value || '';
          if ($('h' + lvl + 'a')) $('h' + lvl + 'a').value = S['h' + lvl + 'a'];
        }, true);
      }

      if ($('v29HdMt')) {
        $('v29HdMt').onchange = (e) => applyHdCfg(() => {
          const [mtK, , defMt] = spKeysFor(getActiveLvl());
          const v = Math.max(0, Math.min(200, parseFloat(e.target.value)));
          S[mtK] = Number.isFinite(v) ? v : defMt;
          if ($(mtK)) $(mtK).value = String(S[mtK]);
        });
      }
      if ($('v29HdMb')) {
        $('v29HdMb').onchange = (e) => applyHdCfg(() => {
          const [, mbK, , defMb] = spKeysFor(getActiveLvl());
          const v = Math.max(0, Math.min(200, parseFloat(e.target.value)));
          S[mbK] = Number.isFinite(v) ? v : defMb;
          if ($(mbK)) $(mbK).value = String(S[mbK]);
        });
      }

      if ($('v29HdOrnOn')) {
        $('v29HdOrnOn').onchange = (e) => applyHdCfg(() => {
          S['ornH' + getActiveLvl()] = !!e.target.checked;
        });
      }
      if ($('v29HdOrnShape')) {
        $('v29HdOrnShape').onchange = (e) => applyHdCfg(() => { S.ornShape = parseInt(e.target.value || '0', 10) || 0; });
      }
      if ($('v29HdOrnSkipTop')) {
        $('v29HdOrnSkipTop').onchange = (e) => applyHdCfg(() => { S.ornSkipTop = !!e.target.checked; });
      }
      if ($('v26H1NewPageProxy')) {
        $('v26H1NewPageProxy').onchange = (e) => applyHdCfg(() => {
          S.cn = !!e.target.checked;
          if ($('cn')) $('cn').checked = S.cn;
        });
      }
      if ($('v26H1Div')) {
        $('v26H1Div').onchange = (e) => applyHdCfg(() => { S.h1Div = !!e.target.checked; });
      }
      if ($('v29HdBannerScale')) {
        $('v29HdBannerScale').oninput = (e) => {
          const lvl = getActiveLvl();
          const pct = Math.max(50, Math.min(150, Math.round(parseFloat(e.target.value) || 100)));
          S['h' + lvl + 'BannerScale'] = pct;
          if ($('v29HdBannerScaleVal')) $('v29HdBannerScaleVal').textContent = pct + '%';
          document.body.style.setProperty('--h' + lvl + '-bn-scale', (pct / 100).toFixed(3));
        };
        $('v29HdBannerScale').onchange = (e) => applyHdCfg(() => {
          const lvl = getActiveLvl();
          S['h' + lvl + 'BannerScale'] = Math.max(50, Math.min(150, Math.round(parseFloat(e.target.value) || 100)));
        });
      }
      if ($('v29HdBannerScaleRst')) {
        $('v29HdBannerScaleRst').onclick = () => applyHdCfg(() => {
          S['h' + getActiveLvl() + 'BannerScale'] = 100;
        });
      }
      if ($('v26ChNumOn')) $('v26ChNumOn').onchange = (e) => applyHdCfg(() => { S.chNumOn = !!e.target.checked; });
      box.querySelectorAll('.v29-chnum-preset-btn').forEach((btn) => {
        btn.onclick = () => applyHdCfg(() => {
          const val = btn.getAttribute('data-chnum-pre') || 'פרק';
          S.chNumPre = val;
          if ($('v26ChNumPre')) $('v26ChNumPre').value = val;
        });
      });
      if ($('v26ChNumPre')) {
        $('v26ChNumPre').oninput = (e) => {
          const cur = String(e.target.value || '').trim();
          box.querySelectorAll('.v29-chnum-preset-btn').forEach((btn) => {
            btn.classList.toggle('on', cur === (btn.getAttribute('data-chnum-pre') || ''));
          });
        };
        $('v26ChNumPre').onchange = (e) => applyHdCfg(() => { S.chNumPre = e.target.value; });
      }
      if ($('v26ChNumFmt')) $('v26ChNumFmt').onchange = (e) => applyHdCfg(() => { S.chNumFmt = e.target.value || 'he'; });
      if ($('v26ChNumPos')) $('v26ChNumPos').onchange = (e) => applyHdCfg(() => { S.chNumPos = e.target.value || 'inline'; });
      if ($('v26ChNumFont')) $('v26ChNumFont').onchange = (e) => applyHdCfg(() => { S.chNumFont = e.target.value || ''; });
      if ($('v26ChNumSize')) $('v26ChNumSize').onchange = (e) => applyHdCfg(() => { S.chNumSize = e.target.value || ''; });
      if ($('v26ChNumColor')) $('v26ChNumColor').onchange = (e) => applyHdCfg(() => { S.chNumColor = e.target.value || ''; });
      if ($('v26ChNumColorRst')) $('v26ChNumColorRst').onclick = () => applyHdCfg(() => { S.chNumColor = ''; if ($('v26ChNumColor')) $('v26ChNumColor').value = '#231f20'; });
      if ($('v26ChNumToc')) $('v26ChNumToc').onchange = (e) => applyHdCfg(() => { S.chNumToc = !!e.target.checked; });
      syncHdActiveCfgUi();
    }

    function setActiveHeadingLevelView(lvlStr) {
      const lvl = String(lvlStr || S.hdGalLvl || '1');
      S.hdGalLvl = lvl;
      const mapSec = { '1': 'gal-title', '2': 'gal-sub', '3': 'gal-h3' };
      ['1', '2', '3'].forEach((k) => {
        const sec = $(mapSec[k]);
        if (!sec) return;
        const show = k === lvl;
        sec.style.display = show ? '' : 'none';
        let nxt = sec.nextElementSibling;
        while (nxt && !(nxt.matches && nxt.matches('h3.gt'))) {
          if (nxt.id !== 'v26HdLvlBar' && nxt.id !== 'v29HdActiveCfgBox') {
            nxt.style.display = show ? '' : 'none';
          }
          nxt = nxt.nextElementSibling;
        }
      });
      document.querySelectorAll('#v26HdLvlBar .v26-hdlvl-btn').forEach((b) => {
        b.classList.toggle('on', b.getAttribute('data-lvl') === lvl);
      });
      if (typeof window.__v29SyncHdActiveCfgUi === 'function') window.__v29SyncHdActiveCfgUi();
    }

    document.querySelectorAll('#v26HdLvlBar .v26-hdlvl-btn').forEach((btn) => {
      btn.onclick = () => setActiveHeadingLevelView(btn.getAttribute('data-lvl'));
    });
    setActiveHeadingLevelView(S.hdGalLvl || '1');
  }

  // ============================================================================
  // REORGANIZED RUNNING HEADER GALLERY (גלריה ← כותרת עליונה)
  // Sticky Live Preview + Stage 1 Header Type (כבוי / ללא פס / עם פס)
  // Stage 2 Line Styles (incl. Two-Line Logo) OR No-Bar Layout (מפוצל / רגיל) + Image Import
  // Stages 3-6 Content, Page Number, Alignment, Font & Color + Legacy Migration
  // ============================================================================
  const RH_LINE_ITEMS = [
    { id: 'thin',      name: 'קו דק',           desc: 'קו דק ועדין מתחת לכותרת' },
    { id: 'thick',     name: 'קו עבה',          desc: 'קו עבה ובולט מתחת לכותרת' },
    { id: 'thickthin', name: 'קו עבה ודק',      desc: 'קו עבה עם קו דק צמוד מתחתיו' },
    { id: 'dbl',       name: 'קו כפול',         desc: 'שני קווים דקים וצמודים' },
    { id: 'dotted',    name: 'קו מנוקד',        desc: 'קו של נקודות עדינות' },
    { id: 'gray',      name: 'קו אפור בהיר',    desc: 'קו עדין באפור בהיר (1.5pt)' },
    { id: 'sharp',     name: 'קו חד',           desc: 'קו שחור חד (1pt)' },
    { id: 'topbot',    name: 'קו מעל ומתחת',    desc: 'קו דק מעל הכותרת וקו עבה מתחתיה' },
    { id: 'modern',    name: 'קו קצר במרכז',    desc: 'קו קצר ונקי במרכז העמוד' },
    { id: 'silver',    name: 'קו כסוף מעוטר',   desc: 'קו כסוף עם סלסולי קצה' },
    { id: 'curl',      name: 'קו סלסול מרכזי',  desc: 'קו כפול עדין עם עיטור סלסול במרכז' },
    { id: 'capsule',   name: 'מסגרת מעוגלת',    desc: 'תיבה מעוגלת דקה סביב הכותרת' },
    { id: 'logo',      name: 'לוגו דו-שורתי',   desc: 'שתי שורות קטנות בצד, עיטור לידן וקו אפור ארוך' }
  ];

  const RH_NOBAR_LAYOUTS = [
    { id: 'split',   name: 'מפוצל', desc: 'שם הספר משני הצדדים גדול ומודגש, הפרק באמצע ומספר עמוד בקצה' },
    { id: 'regular', name: 'רגיל',  desc: 'כל התוכן מוצג יחד, עם בחירת יישור (ימין, מרכז, שמאל או קצוות)' }
  ];

  const RH_LINE_VALID = new Set(RH_LINE_ITEMS.map((x) => x.id));

  // Idempotent migration: translates legacy rhBarStyle / rhStyle / hs='lg' / hs='nm' / oh / rhOrnType
  // into clean current state with ZERO leftover ornaments.
  function migrateLegacyRhState(st) {
    if (!st || typeof st !== 'object') return st;

    // 1. Legacy logo (hs='lg', rhBarStyle='lg', or rhOrnType='logo') -> rhBarStyle='logo'
    if (st.hs === 'lg' || st.rhBarStyle === 'lg' || st.rhOrnType === 'logo') {
      st.hs = 'rh';
      st.rhBarStyle = 'logo';
      st.rhLastLine = 'logo';
    }

    // 2. Legacy page-number-only (hs='nm') -> hs='rh' with book & chapter hidden
    if (st.hs === 'nm') {
      st.hs = 'rh';
      st.rhShowBook = false;
      st.rhShowChap = false;
      st.rhShowPg = true;
      if (!st.rhBarStyle && st.hrl === 'none') st.rhBarStyle = 'none';
    }

    // 3. Legacy rhBarStyle values (no ornaments ever assigned)
    const rawBar = st.rhBarStyle || '';
    if (rawBar === 'off') {
      st.hs = 'no';
      st.rhBarStyle = st.rhLastLine && RH_LINE_VALID.has(st.rhLastLine) ? st.rhLastLine : 'thin';
    } else if (rawBar === 'mussar') {
      st.rhBarStyle = 'gray';
      if (!st.rhBookColor) st.rhBookColor = '#000000';
      if (!st.rhBookBold) st.rhBookBold = '700';
      if (!st.rhChapColor) st.rhChapColor = '#4a4a4a';
      if (!st.rhNumColor) st.rhNumColor = '#707070';
      if (st.rhBarGap === undefined || st.rhBarGap === '') st.rhBarGap = '5';
    } else if (rawBar === 'tm1') {
      st.rhBarStyle = 'none';
      st.hrl = 'none';
      if (!st.rhBookSize) st.rhBookSize = '17';
      if (!st.rhBookBold) st.rhBookBold = '700';
      if (!st.rhNumBold) st.rhNumBold = '700';
    } else if (rawBar === 'tm2') {
      st.rhBarStyle = 'sharp';
      if (!st.rhBookBold) st.rhBookBold = '700';
      if (!st.rhChapBold) st.rhChapBold = '700';
      if (!st.rhNumBold) st.rhNumBold = '700';
    } else if (rawBar === 'tm4') {
      st.rhBarStyle = 'dotted';
      if (!st.rhBookSize) st.rhBookSize = '16.5';
      if (!st.rhBookBold) st.rhBookBold = '700';
      if (!st.rhChapBold) st.rhChapBold = '700';
      if (!st.rhNumBold) st.rhNumBold = '700';
    } else if (rawBar === 'dia' || rawBar === 'orn') {
      st.rhBarStyle = 'thin';
    } else if (rawBar === 'classic') {
      st.rhBarStyle = 'dbl';
    } else if (rawBar === 'bc') {
      st.rhBarStyle = 'capsule';
    } else if (rawBar === 'daf') {
      st.rhBarStyle = 'topbot';
    }

    // 4. Legacy rhStyle values (bc, daf, split, orn, sl, bg, classic, modern) — NO ornaments assigned
    if (st.rhStyle) {
      const rs = st.rhStyle;
      if (rs === 'bc') {
        if (!st.rhBarStyle) st.rhBarStyle = 'thick';
        if (!st.rhSep) st.rhSep = '●';
        st.hct = 'both';
        if (!st.rhBookBold) st.rhBookBold = '700';
      } else if (rs === 'daf' || rs === 'split') {
        if (!st.rhBarStyle) st.rhBarStyle = 'none';
        st.hct = 'split';
      } else if (rs === 'orn') {
        if (!st.rhBarStyle) st.rhBarStyle = 'silver';
      } else if (rs === 'sl') {
        if (!st.rhBarStyle) st.rhBarStyle = 'thin';
        st.rhSep = '/';
        st.hct = 'both';
      } else if (rs === 'bg') {
        if (!st.rhBarStyle) st.rhBarStyle = 'none';
        st.hct = 'both';
        if (!st.rhBookSize) st.rhBookSize = '17';
        if (!st.rhBookBold) st.rhBookBold = '700';
      } else if (rs === 'classic') {
        if (!st.rhBarStyle) st.rhBarStyle = 'dbl';
      } else if (rs === 'modern') {
        if (!st.rhBarStyle) st.rhBarStyle = 'modern';
      }
      st.rhStyle = '';
    }

    // 5. Legacy hrl='none' -> line type 'none' when rhBarStyle unset
    if (st.hrl === 'none' && (!st.rhBarStyle || st.rhBarStyle === '')) {
      st.rhBarStyle = 'none';
    }

    // 6. Always zero out removed header ornaments so no legacy ornament can remain stuck
    st.rhOrnType = 'none';
    st.rhOrnPos = '';
    st.oh = false;

    // 7. Remember last active bar line style for switching back from "ללא פס" / "כבוי" to "עם פס"
    if (st.rhBarStyle && RH_LINE_VALID.has(st.rhBarStyle)) {
      st.rhLastLine = st.rhBarStyle;
    } else if (!st.rhLastLine || !RH_LINE_VALID.has(st.rhLastLine)) {
      st.rhLastLine = 'thin';
    }

    return st;
  }
  window.__v26MigrateRhState = migrateLegacyRhState;

  function getActiveLineId(st) {
    const src = st || S;
    const raw = src.rhBarStyle || '';
    if (raw === 'none') return 'none';
    if (RH_LINE_VALID.has(raw)) return raw;
    if (src.hrl === 'none') return 'none';
    return 'thin';
  }
  window.__v26GetRhLineId = getActiveLineId;

  function getHeaderMode(st) {
    const src = st || S;
    if (src.hs === 'no') return 'off';
    return getActiveLineId(src) === 'none' ? 'nobar' : 'bar';
  }
  window.__v26GetRhMode = getHeaderMode;

  function silverLineSvgHtml(lineW) {
    const sw = Math.max(1.2, Math.min(4.5, (parseFloat(lineW) || 1.4) * 1.4));
    return '<span class="v26-rh-line-el v26-rh-line-silver" aria-hidden="true">' +
      '<svg viewBox="0 0 360 20" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<g fill="none" stroke="currentColor" stroke-linecap="round">' +
      '<path d="M4 10 C10 2, 22 1, 28 7 C32 12, 27 17, 22 15 C18 13, 20 8, 25 9" stroke-width="' + sw.toFixed(2) + '"/>' +
      '<path d="M356 10 C350 2, 338 1, 332 7 C328 12, 333 17, 338 15 C342 13, 340 8, 335 9" stroke-width="' + sw.toFixed(2) + '"/>' +
      '<line x1="27" y1="10" x2="333" y2="10" stroke-width="' + (sw * 1.45).toFixed(2) + '"/>' +
      '<line x1="29" y1="9.2" x2="331" y2="9.2" stroke="#ffffff" stroke-opacity="0.45" stroke-width="0.9"/>' +
      '</g></svg></span>';
  }

  function buildLineDecoHtml(lineId, lineW) {
    if (lineId === 'thickthin') return '<span class="v26-rh-line-el v26-rh-line-sub" aria-hidden="true"></span>';
    if (lineId === 'modern') return '<span class="v26-rh-line-el v26-rh-line-short" aria-hidden="true"></span>';
    if (lineId === 'silver') return silverLineSvgHtml(lineW);
    return '';
  }

  function buildLogoOrnHtml(st) {
    if (typeof logo !== 'function') {
      return '<div class="v26-rh-logo-box"><span style="font-weight:700">' +
        ((typeof esc === 'function' ? esc : (x) => x)(([st.l1, st.l2].filter(Boolean).join(' ') || 'שם הספר'))) +
        '</span></div>';
    }
    let html = logo(true);
    if (st.rhLineColor) {
      html = html.replace(/stroke="#bdbcbc"/gi, 'stroke="' + st.rhLineColor + '"');
    }
    if (st.rhLineWidth) {
      const lw = Math.max(0.5, Math.min(4, parseFloat(st.rhLineWidth) || 1));
      html = html.replace(/stroke-width="1"/g, 'stroke-width="' + lw.toFixed(2) + '"')
                 .replace(/stroke-width="0\.334"/g, 'stroke-width="' + (lw * 0.38).toFixed(2) + '"');
    }
    return '<div class="v26-rh-logo-box">' + html + '</div>';
  }

  // Shared Running Header Builder — used identically by Book Pages, Print/PDF, Live Top Preview, and Card Previews
  function buildRunningHeaderHtml(opts) {
    const o = opts || {};
    const st = o.state || S;
    if (!o.skipMigrate) migrateLegacyRhState(st);

    const escFn = typeof esc === 'function'
      ? esc
      : (s) => String(s || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

    const isCard = !!o.isCard;
    const odd = o.odd !== undefined ? !!o.odd : true;
    const hsMode = isCard ? 'rh' : (st.hs || 'rh');
    if (!isCard && hsMode === 'no') return '';

    const lineId = o.lineId !== undefined ? o.lineId : getActiveLineId(st);

    const bn = o.bookName !== undefined
      ? String(o.bookName)
      : ([st.l1, st.l2].map((x) => String(x || '').trim()).filter(Boolean).join(' ') || 'שם הספר');
    const chapRaw = o.chapName !== undefined ? String(o.chapName) : 'שם הפרק';
    const lbl = o.pageLabel !== undefined
      ? String(o.pageLabel)
      : (typeof formatPageNumber === 'function' ? formatPageNumber(Math.max(1, +st.st || 1), st.nt || 'he') : 'א׳');

    const showPg = isCard ? true : (st.rhShowPg !== false);
    const showBook = isCard ? true : (st.rhShowBook !== false);
    const showChap = isCard ? true : (st.rhShowChap !== false);
    const sepChar = st.rhSep || '◆';
    const posMode = isCard ? 'edges' : (st.rhPos || 'edges');
    const elemOrder = isCard ? 'auto' : (st.rhElemOrder || 'auto');
    const bkAttr = o.bkAttr || '';

    const posCls = posMode && posMode !== 'edges' ? (' v26-rh-pos-' + posMode) : '';
    const lineCls = ' v26-rhline-' + lineId;

    const inlineVars = [];
    if (!isCard && st.rhBarGap !== undefined && st.rhBarGap !== null && st.rhBarGap !== '') {
      const gVal = parseFloat(st.rhBarGap);
      if (!isNaN(gVal)) inlineVars.push('--v26-rh-bar-gap:' + Math.max(0, Math.min(30, gVal)) + 'pt');
    }
    if (!isCard && st.rhBarGapTop !== undefined && st.rhBarGapTop !== null && st.rhBarGapTop !== '') {
      const gtVal = parseFloat(st.rhBarGapTop);
      if (!isNaN(gtVal)) inlineVars.push('--v26-rh-bar-gap-top:' + Math.max(0, Math.min(30, gtVal)) + 'pt');
    }
    if (st.rhLineColor) inlineVars.push('--v26-rh-line-color:' + st.rhLineColor);
    if (st.rhLineWidth) inlineVars.push('--v26-rh-line-w:' + Number(st.rhLineWidth) + 'pt');
    const styleAttr = inlineVars.length ? (' style="' + inlineVars.join(';') + '"') : '';

    const makePn = (side) => {
      if (!showPg) return '';
      const escLbl = escFn(lbl);
      if (st.hbar === false) return '<span class="pn v26-rh-num">' + escLbl + '</span>';
      if (side === 'mid') return '<span class="pn v26-rh-num">| ' + escLbl + ' |</span>';
      if (side === 'right') return '<span class="pn v26-rh-num">' + escLbl + ' |</span>';
      return '<span class="pn v26-rh-num">| ' + escLbl + '</span>';
    };

    const lineDeco = buildLineDecoHtml(lineId, st.rhLineWidth);

    // Line style: Two-Line Ornate Logo (rhBarStyle = 'logo')
    if (lineId === 'logo') {
      const logoHtml = buildLogoOrnHtml(st);
      const pnHtml = isCard ? '' : (showPg ? makePn(odd ? 'left' : 'right') : '');
      const innerLogo = odd ? (logoHtml + pnHtml) : (pnHtml + logoHtml);
      let logoRh = '<div class="rh v26-rhbar v26-rhline-logo' + posCls + '"' + styleAttr + '>' +
        innerLogo + '</div>';
      if (!isCard && st.rhImg && hsMode !== 'no') {
        const rhH = Math.max(8, Math.min(80, +st.rhImgH || 22));
        const mode = st.rhImgMode || 'below';
        const imgTag = '<img class="v20-rh-img-el" src="' + st.rhImg + '" style="height:' + rhH + 'pt" alt="">';
        if (mode === 'replace' || mode === 'full') {
          return '<div class="rh v20-rh-has-img v20-rh-img-replace">' + imgTag + '</div>';
        }
        const effMode = mode === 'line' ? 'below' : mode;
        if (effMode === 'bg') {
          logoRh = logoRh.includes(' style="')
            ? logoRh.replace('class="rh', 'class="rh v20-rh-has-img v20-rh-img-bg').replace(' style="', ' style="background-image:url(\'' + st.rhImg + '\');')
            : logoRh.replace('class="rh', 'style="background-image:url(\'' + st.rhImg + '\')" class="rh v20-rh-has-img v20-rh-img-bg');
        } else {
          logoRh = logoRh.replace('class="rh', 'class="rh v20-rh-has-img v20-rh-img-' + effMode).replace(/<\/div>$/, imgTag + '</div>');
        }
      }
      return logoRh;
    }

    // Manual right/left legacy overrides (if present)
    if (!isCard && (st.hr || st.hl)) {
      const pn = makePn(odd ? 'left' : 'right');
      return '<div class="rh v26-rhbar' + lineCls + posCls + '"' + styleAttr + '>' +
        '<span class="v2-head-right">' + escFn(st.hr || '') + '</span><span class="v2-head-left">' + escFn(st.hl || '') + '</span>' + pn +
        lineDeco + '</div>';
    }

    const normDup = (v) => String(v || '').replace(/\s+/g, ' ').trim();
    const bnNorm = normDup(bn);
    const chapNorm = normDup(chapRaw);
    const sameBookAndChap = !!(bnNorm && chapNorm && bnNorm === chapNorm);
    const bookSpan = '<span class="v26-rh-book"' + bkAttr + '>' + escFn(bn) + '</span>';
    const chapSpan = (chapRaw && !sameBookAndChap) ? '<span class="v26-rh-chap">' + escFn(chapRaw) + '</span>' : (chapRaw ? '<span class="v26-rh-chap">' + escFn(chapRaw) + '</span>' : '');

    const m = o.layoutMode === 'split' ? 'split' : (isCard ? 'both' : (st.hct || 'alt'));
    let baseRh = '';

    if (m === 'split' && showBook && typeof rhSplit === 'function') {
      const splitBn = (isCard && !/\s/.test(bn.trim())) ? 'שם הספר' : bn;
      const sp = rhSplit(true, splitBn);
      const w1 = '<span class="v26-rh-book rw rw-1 rw-r"' + bkAttr + '>' + escFn(sp[0] || splitBn) + '</span>';
      const w2 = sp[1] ? '<span class="v26-rh-book rw rw-2 rw-l">' + escFn(sp[1]) + '</span>' : '';
      const mid = (showChap && chapRaw && !sameBookAndChap) ? '<span class="v26-rh-chap rm">' + escFn(chapRaw) + '</span>' : '';
      let innerSplit = '';
      if (elemOrder === 'num-book-chap' || elemOrder === 'num-chap-book') {
        innerSplit = makePn('right') + w1 + mid + w2;
      } else if (elemOrder === 'book-chap-num' || elemOrder === 'chap-book-num') {
        innerSplit = w1 + mid + w2 + makePn('left');
      } else if (elemOrder === 'book-num-chap') {
        innerSplit = w1 + makePn('mid') + mid + w2;
      } else {
        innerSplit = odd ? (w1 + mid + w2 + makePn('left')) : (makePn('right') + w1 + mid + w2);
      }
      baseRh = '<div class="rh rh-src rh-daf rh-split v26-rhbar' + lineCls + posCls + '"' + styleAttr + '>' +
        innerSplit + lineDeco + '</div>';
    } else {
      let useBook = false, useChap = false;
      if (!showBook && !showChap) {
        useBook = false; useChap = false;
      } else if (showBook && !showChap) {
        useBook = true;
      } else if (!showBook && showChap) {
        useChap = !!chapRaw;
      } else {
        if (m === 'book') { useBook = true; }
        else if (m === 'chap') { useChap = !!chapRaw; if (!useChap) useBook = true; }
        else if (m === 'alt-rev') { if (odd) { useChap = !!chapRaw; if (!useChap) useBook = true; } else { useBook = true; } }
        else if (m === 'both') { useBook = true; useChap = !!chapRaw; }
        else { if (odd) { useBook = true; } else { useChap = !!chapRaw; if (!useChap) useBook = true; } }
      }
      if (useBook && useChap && sameBookAndChap) useChap = false;

      const joinPair = (firstChap) => {
        if (useBook && useChap) {
          const sepHtml = '<span class="v26-rh-sep"> ' + escFn(sepChar) + ' </span>';
          return firstChap ? (chapSpan + sepHtml + bookSpan) : (bookSpan + sepHtml + chapSpan);
        }
        if (useBook) return bookSpan;
        if (useChap) return chapSpan;
        return '';
      };

      let innerHtml = '';
      if (!useBook && !useChap && showPg) {
        innerHtml = makePn(posMode === 'edges' ? 'mid' : (odd ? 'left' : 'right'));
      } else if (elemOrder === 'book-chap-num') {
        const t = joinPair(false);
        innerHtml = (t ? '<span class="rt">' + t + '</span>' : '') + makePn('left');
      } else if (elemOrder === 'chap-book-num') {
        const t = joinPair(true);
        innerHtml = (t ? '<span class="rt">' + t + '</span>' : '') + makePn('left');
      } else if (elemOrder === 'num-book-chap') {
        const t = joinPair(false);
        innerHtml = makePn('right') + (t ? '<span class="rt e">' + t + '</span>' : '');
      } else if (elemOrder === 'num-chap-book') {
        const t = joinPair(true);
        innerHtml = makePn('right') + (t ? '<span class="rt e">' + t + '</span>' : '');
      } else if (elemOrder === 'book-num-chap') {
        const bPart = useBook ? '<span class="rt">' + bookSpan + '</span>' : '';
        const cPart = useChap ? '<span class="rt e">' + chapSpan + '</span>' : '';
        innerHtml = bPart + makePn('mid') + cPart;
      } else {
        const t = joinPair(false);
        const rtWrap = t ? '<span class="rt' + (odd ? '' : ' e') + '">' + t + '</span>' : '';
        innerHtml = odd ? (rtWrap + makePn('left')) : (makePn('right') + rtWrap);
      }

      const nmCls = (!useBook && !useChap && showPg && posMode === 'edges') ? ' nm' : '';
      baseRh = '<div class="rh' + nmCls + ' v26-rhbar' + lineCls + posCls + '"' + styleAttr + '>' +
        innerHtml + lineDeco + '</div>';
    }

    // Custom imported running header image (available in both "ללא פס" and "עם פס")
    if (!isCard && st.rhImg && hsMode !== 'no') {
      const rhH = Math.max(8, Math.min(80, +st.rhImgH || 22));
      const mode = st.rhImgMode || 'below';
      const imgTag = '<img class="v20-rh-img-el" src="' + st.rhImg + '" style="height:' + rhH + 'pt" alt="">';
      if (mode === 'replace' || mode === 'full') {
        return '<div class="rh v20-rh-has-img v20-rh-img-replace">' + imgTag + '</div>';
      }
      if (baseRh) {
        const effMode = mode === 'line' ? 'below' : mode;
        if (effMode === 'bg') {
          if (baseRh.includes(' style="')) {
            baseRh = baseRh
              .replace('class="rh', 'class="rh v20-rh-has-img v20-rh-img-bg')
              .replace(' style="', ' style="background-image:url(\'' + st.rhImg + '\');');
          } else {
            baseRh = baseRh.replace('class="rh', 'style="background-image:url(\'' + st.rhImg + '\')" class="rh v20-rh-has-img v20-rh-img-bg');
          }
        } else {
          baseRh = baseRh
            .replace('class="rh', 'class="rh v20-rh-has-img v20-rh-img-' + effMode)
            .replace(/<\/div>$/, imgTag + '</div>');
        }
      }
    }

    return baseRh;
  }
  window.__v26BuildRunningHeaderHtml = buildRunningHeaderHtml;

  function sampleHeaderContext() {
    const bn = [S.l1, S.l2].map((x) => String(x || '').trim()).filter(Boolean).join(' ') || 'שם הספר';
    const chEl = document.querySelector('#ed p.s-title');
    const ch = ((chEl && chEl.textContent ? chEl.textContent.trim() : '') || 'שם הפרק').slice(0, 26);
    const pnTxt = typeof formatPageNumber === 'function' ? formatPageNumber(Math.max(1, +S.st || 1), S.nt || 'he') : 'א׳';
    return { bn: bn.slice(0, 22), ch, pnTxt };
  }

  function buildLineCardPreviewHtml(lineItem) {
    const ctx = sampleHeaderContext();
    const rhHtml = buildRunningHeaderHtml({
      isCard: true,
      skipMigrate: true,
      odd: true,
      lineId: lineItem.id,
      bookName: ctx.bn,
      chapName: ctx.ch,
      pageLabel: ctx.pnTxt
    });
    return '<div class="v26-rh-card-prev">' + rhHtml + '</div>';
  }

  function buildNoBarLayoutCardPreviewHtml(layoutItem) {
    const ctx = sampleHeaderContext();
    const rhHtml = buildRunningHeaderHtml({
      isCard: true,
      skipMigrate: true,
      odd: true,
      lineId: 'none',
      layoutMode: layoutItem.id === 'split' ? 'split' : 'regular',
      bookName: ctx.bn,
      chapName: ctx.ch,
      pageLabel: ctx.pnTxt
    });
    return '<div class="v26-rh-card-prev">' + rhHtml + '</div>';
  }

  function applyRhElementCssVars() {
    const root = document.documentElement;
    const setV = (name, val) => {
      if (val !== undefined && val !== null && val !== '') root.style.setProperty(name, String(val));
      else root.style.removeProperty(name);
    };
    const resolveFont = (v) => {
      if (!v) return '';
      if (typeof fontStack === 'function') return fontStack(v);
      return v.replace(/^s:/, '');
    };
    setV('--v26-rh-line-color', S.rhLineColor || '');
    setV('--v26-rh-line-w', S.rhLineWidth ? (Number(S.rhLineWidth) + 'pt') : '');

    setV('--v26-rh-num-font', resolveFont(S.rhNumFont));
    setV('--v26-rh-num-size', S.rhNumSize ? (S.rhNumSize + 'pt') : '');
    setV('--v26-rh-num-color', S.rhNumColor || '');
    setV('--v26-rh-num-ls', S.rhNumLs !== undefined && S.rhNumLs !== '' ? (S.rhNumLs + 'pt') : '');
    setV('--v26-rh-num-weight', S.rhNumBold === '700' ? '700' : (S.rhNumBold === '400' ? '400' : ''));

    setV('--v26-rh-book-font', resolveFont(S.rhBookFont));
    setV('--v26-rh-book-size', S.rhBookSize ? (S.rhBookSize + 'pt') : '');
    setV('--v26-rh-book-color', S.rhBookColor || '');
    setV('--v26-rh-book-ls', S.rhBookLs !== undefined && S.rhBookLs !== '' ? (S.rhBookLs + 'pt') : '');
    setV('--v26-rh-book-weight', S.rhBookBold === '700' ? '700' : (S.rhBookBold === '400' ? '400' : ''));

    setV('--v26-rh-chap-font', resolveFont(S.rhChapFont));
    setV('--v26-rh-chap-size', S.rhChapSize ? (S.rhChapSize + 'pt') : '');
    setV('--v26-rh-chap-color', S.rhChapColor || '');
    setV('--v26-rh-chap-ls', S.rhChapLs !== undefined && S.rhChapLs !== '' ? (S.rhChapLs + 'pt') : '');
    setV('--v26-rh-chap-weight', S.rhChapBold === '700' ? '700' : (S.rhChapBold === '400' ? '400' : ''));

    // Sections 14, 18, 19, 20 + Follow-up #4: horizontal padding, vertical position, shape background, full header background, bleed, separator style
    setV('--v26-rh-pr', S.rhPadR !== undefined && S.rhPadR !== '' && Number(S.rhPadR) > 0 ? (Number(S.rhPadR) + 'pt') : '');
    setV('--v26-rh-pl', S.rhPadL !== undefined && S.rhPadL !== '' && Number(S.rhPadL) > 0 ? (Number(S.rhPadL) + 'pt') : '');
    setV('--v26-rh-bg', S.rhBg || '');
    document.body.classList.toggle('has-rh-bg', !!S.rhBg);
    setV('--v26-rh-bg-all', S.rhBgAll || '');
    document.body.classList.toggle('has-rh-bg-all', !!S.rhBgAll);
    document.body.classList.toggle('has-rh-bg-bleed', !!(S.rhBgAll && S.rhBgBleed));
    document.body.classList.toggle('v27-fn-off', S.fnOn === false);
    document.body.dataset.rhVpos = S.rhVertPos === 'bottom' ? 'bottom' : 'top';
    setV('--v26-rh-sep-font', resolveFont(S.rhSepFont));
    setV('--v26-rh-sep-size', S.rhSepSize ? (S.rhSepSize + 'pt') : '');
    setV('--v26-rh-sep-color', S.rhSepColor || '');

    // Section 16: auto chapter numbering styling
    setV('--v26-chnum-font', resolveFont(S.chNumFont));
    setV('--v26-chnum-size', S.chNumSize ? (S.chNumSize + 'pt') : '');
    setV('--v26-chnum-color', S.chNumColor || '');
  }
  window.__v26ApplyRhCssVars = applyRhElementCssVars;

  let _rhLivePreviewSide = 'odd';

  function refreshRhLivePreview() {
    const canvas = $('v26RhLiveCanvas');
    if (!canvas) return;
    migrateLegacyRhState(S);
    if (S.hs === 'no') {
      canvas.innerHTML = '<div class="v26-rh-live-off">ראש העמוד כבוי (לא מוצג בעמודים)</div>';
      return;
    }
    const ctx = sampleHeaderContext();
    const isOdd = _rhLivePreviewSide !== 'even';
    const pgNum = Math.max(1, +S.st || 1) + (isOdd ? 0 : 1);
    const pgLabel = typeof formatPageNumber === 'function' ? formatPageNumber(pgNum, S.nt || 'he') : (isOdd ? 'א׳' : 'ב׳');
    canvas.innerHTML = buildRunningHeaderHtml({
      odd: isOdd,
      skipMigrate: true,
      bookName: ctx.bn,
      chapName: ctx.ch,
      pageLabel: pgLabel
    });
  }
  window.__v26RefreshRhLivePreview = refreshRhLivePreview;

  function renderRhCards() {
    const lineGrid = $('v26RhLineGrid');
    if (lineGrid) {
      const curLine = getActiveLineId(S);
      lineGrid.innerHTML = RH_LINE_ITEMS.map((it) =>
        '<div class="gc v26-rh-card v26-rh-line-card' + (it.id === curLine ? ' sel' : '') + '" tabindex="0" data-line-id="' + it.id + '">' +
        buildLineCardPreviewHtml(it) +
        '<div class="v26-rh-card-name">' + it.name + '</div>' +
        '<div class="v26-rh-card-desc">' + it.desc + '</div>' +
        '</div>'
      ).join('');
    }
    const layoutGrid = $('v26RhLayoutGrid');
    if (layoutGrid) {
      const curLayout = S.hct === 'split' ? 'split' : 'regular';
      layoutGrid.innerHTML = RH_NOBAR_LAYOUTS.map((it) =>
        '<div class="gc v26-rh-card v26-rh-layout-card' + (it.id === curLayout ? ' sel' : '') + '" tabindex="0" data-layout-id="' + it.id + '">' +
        buildNoBarLayoutCardPreviewHtml(it) +
        '<div class="v26-rh-card-name">' + it.name + '</div>' +
        '<div class="v26-rh-card-desc">' + it.desc + '</div>' +
        '</div>'
      ).join('');
    }
  }

  function buildRunningHeaderGalleryPane() {
    const pane = document.querySelector('#galpanes .gpane[data-id="hdr"]');
    if (!pane) return;
    migrateLegacyRhState(S);
    window.__v26UnifiedHdrReady = true;
    const gcol = pane.querySelector('.gcol') || pane;
    const gctl = pane.querySelector('.gctl');
    const gex = pane.querySelector('.gex');
    if (gex) gex.innerHTML = '';

    if ($('v26RhPaneBody')) {
      renderRhCards();
      refreshRhLivePreview();
      if (typeof window.__v26SyncRhPaneUi === 'function') window.__v26SyncRhPaneUi();
      return;
    }

    const fontSelSrc = $('fo_hdr') || $('f_hdr') || $('fo_body') || $('f_body');
    const fontOptsHtml = '<option value="">גופן ברירת מחדל</option>' +
      (fontSelSrc ? [...fontSelSrc.options].map((o) => '<option value="' + o.value + '">' + o.textContent + '</option>').join('') : '');

    const bodyHost = document.createElement('div');
    bodyHost.id = 'v26RhPaneBody';
    bodyHost.innerHTML =
      // Live Top Preview
      '<div id="v26RhLivePreviewWrap">' +
      '  <div class="v26-rh-live-head">' +
      '    <span class="v26-rh-live-title">תצוגה מקדימה חיה של ראש העמוד</span>' +
      '    <div class="v26-rh-live-side-btns">' +
      '      <button type="button" class="v26-rh-live-side-btn on" data-rh-side="odd">עמוד ימין</button>' +
      '      <button type="button" class="v26-rh-live-side-btn" data-rh-side="even">עמוד שמאל</button>' +
      '    </div>' +
      '  </div>' +
      '  <div id="v26RhLiveCanvas" class="v26-rh-live-canvas"></div>' +
      '</div>' +

      // Stage 1 - סוג כותרת עליונה (כבוי / ללא פס / עם פס)
      '<section class="v26-rh-stage" id="gal-hdr-s1">' +
      '  <h3 class="gt" id="gal-hdr-type">שלב 1 - סוג כותרת עליונה</h3>' +
      '  <div class="v26-rh-mode-grid" id="v26RhModeGrid">' +
      '    <button type="button" class="v26-rh-mode-btn" data-rh-mode="off"><strong>כבוי</strong><span>ללא כותרת עליונה בעמודים</span></button>' +
      '    <button type="button" class="v26-rh-mode-btn" data-rh-mode="nobar"><strong>ללא פס</strong><span>כותרת נקייה (מפוצל או רגיל)</span></button>' +
      '    <button type="button" class="v26-rh-mode-btn" data-rh-mode="bar"><strong>עם פס</strong><span>סגנונות קו או לוגו דו-שורתי</span></button>' +
      '  </div>' +
      '</section>' +

      // All remaining settings (hidden when mode === 'off')
      '<div id="v26RhSettingsBody">' +

      // Stage 2 - סגנון הקו (במצב "עם פס") / מבנה הכותרת (במצב "ללא פס") + צבעי רקע + תמונה לכותרת
      '<section class="v26-rh-stage" id="gal-hdr-s2">' +
      '  <h3 class="gt" id="gal-hdr-bar">שלב 2 - סגנון הקו</h3>' +
      '  <div id="v26RhBarBlock">' +
      '    <div id="v26RhLineGrid" class="v26-rh-cards-grid"></div>' +
      '    <div class="v26-rh-ctl-grid" style="margin-bottom:10px">' +
      '      <div class="v26-rh-ctl-row">' +
      '        <label class="v26-rh-inline-lbl">צבע הקו:' +
      '          <input type="color" id="v26RhLineColor" value="#444444" style="width:28px;height:26px;padding:0;border:1px solid #cbd5e1;border-radius:5px;cursor:pointer">' +
      '        </label>' +
      '        <button type="button" class="v26-rh-mini-rst" id="v26RhLineColorRst" title="איפוס צבע הקו לברירת המחדל">↺ צבע רגיל</button>' +
      '        <label class="v26-rh-inline-lbl">עובי הקו (pt):' +
      '          <input type="range" id="v26RhLineWidthRange" min="0.5" max="4" step="0.25" value="1" style="width:96px;accent-color:#2563eb">' +
      '          <input type="number" id="v26RhLineWidth" min="0.5" max="4" step="0.25" placeholder="רגיל" style="width:56px;height:26px;border:1px solid #cbd5e1;border-radius:5px;text-align:center">' +
      '        </label>' +
      '        <button type="button" class="v26-rh-mini-rst" id="v26RhLineWidthRst" title="איפוס עובי הקו לברירת המחדל">↺ עובי רגיל</button>' +
      '        <label class="v26-rh-inline-lbl">רווח מהקו התחתון (pt):' +
      '          <input type="number" id="v26RhBarGap" min="0" max="30" step="0.5" value="3" style="width:56px;height:26px;border:1px solid #cbd5e1;border-radius:5px;text-align:center">' +
      '        </label>' +
      '        <label class="v26-rh-inline-lbl" id="v26RhBarGapTopWrap" hidden style="display:none">רווח מהקו העליון (pt):' +
      '          <input type="number" id="v26RhBarGapTop" min="0" max="30" step="0.5" value="2.5" style="width:56px;height:26px;border:1px solid #cbd5e1;border-radius:5px;text-align:center">' +
      '        </label>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div id="v26RhNoBarBlock" hidden>' +
      '    <div id="v26RhLayoutGrid" class="v26-rh-layout-grid"></div>' +
      '  </div>' +
      '  <div class="v26-rh-ctl-grid" style="margin-bottom:10px">' +
      '    <div class="v26-rh-ctl-row">' +
      '      <label class="v26-rh-inline-lbl">צבע רקע (לצורה):' +
      '        <input type="color" id="v26RhBg" value="#f8f8fa" style="width:28px;height:26px;padding:0;border:1px solid #cbd5e1;border-radius:5px;cursor:pointer">' +
      '      </label>' +
      '      <button type="button" class="v26-rh-mini-rst" id="v26RhBgRst" title="הסר צבע רקע מהצורה">↺ ללא רקע</button>' +
      '      <label class="v26-rh-inline-lbl">צבע רקע (לכל הכותרת העליונה):' +
      '        <input type="color" id="v26RhBgAll" value="#eef2ff" style="width:28px;height:26px;padding:0;border:1px solid #cbd5e1;border-radius:5px;cursor:pointer">' +
      '      </label>' +
      '      <button type="button" class="v26-rh-mini-rst" id="v26RhBgAllRst" title="הסר צבע רקע מכל הכותרת העליונה">↺ ללא רקע</button>' +
      '      <label class="v26-rh-inline-lbl" title="הרחבת הרקע של כל הכותרת העליונה עד קצה העמוד הימני והשמאלי">' +
      '        <input type="checkbox" id="v26RhBgBleed"> הרחב את הרקע עד קצה העמוד (גלישה לשוליים)' +
      '      </label>' +
      '    </div>' +
      '  </div>' +
      '  <div class="v26-rh-ctl-grid">' +
      '    <div id="v26RhImgSlot"></div>' +
      '  </div>' +
      '</section>' +

      // Stage 3 - מה מופיע
      '<section class="v26-rh-stage" id="gal-hdr-s3">' +
      '  <h3 class="gt" id="gal-hdr-content">שלב 3 - מה מופיע</h3>' +
      '  <div class="v26-rh-ctl-grid">' +
      '    <div class="v26-rh-ctl-row">' +
      '      <label class="v26-rh-inline-lbl"><input type="checkbox" id="v26RhShowPg"> הצג מספר עמוד</label>' +
      '      <label class="v26-rh-inline-lbl"><input type="checkbox" id="v26RhShowBook"> הצג שם ספר</label>' +
      '      <label class="v26-rh-inline-lbl"><input type="checkbox" id="v26RhShowChap"> הצג שם פרק</label>' +
      '    </div>' +
      '    <div class="v26-rh-ctl-row">' +
      '      <label class="f" style="min-width:250px">חלוקה בין עמודים:' +
      '        <select id="v26RhOrderSel" style="height:28px;font-size:12.5px;border:1px solid #cbd5e1;border-radius:6px;font-weight:600">' +
      '          <option value="alt">שם הספר בעמוד ימין ושם הפרק בעמוד שמאל</option>' +
      '          <option value="alt-rev">שם הפרק בעמוד ימין ושם הספר בעמוד שמאל</option>' +
      '          <option value="both">שניהם באותו עמוד (עם מפריד ביניהם)</option>' +
      '          <option value="split">שם הספר משני הצדדים ושם הפרק באמצע</option>' +
      '        </select>' +
      '      </label>' +
      '      <label class="f" id="v26RhSepWrap" style="min-width:140px">מפריד:' +
      '        <select id="v26RhSepSel" style="height:28px;font-size:12.5px;border:1px solid #cbd5e1;border-radius:6px">' +
      '          <option value="◆">◆ מעוין</option>' +
      '          <option value="●">● נקודה</option>' +
      '          <option value="/">/ קו נטוי</option>' +
      '        </select>' +
      '      </label>' +
      '      <label class="f" style="min-width:270px">סדר הצגה:' +
      '        <select id="v26RhElemOrderSel" style="height:28px;font-size:12.5px;border:1px solid #cbd5e1;border-radius:6px">' +
      '          <option value="auto">אוטומטי (מתחלף בין עמוד ימין ושמאל)</option>' +
      '          <option value="book-chap-num">שם הספר ← שם הפרק ← מספר עמוד</option>' +
      '          <option value="chap-book-num">שם הפרק ← שם הספר ← מספר עמוד</option>' +
      '          <option value="num-book-chap">מספר עמוד ← שם הספר ← שם הפרק</option>' +
      '          <option value="num-chap-book">מספר עמוד ← שם הפרק ← שם הספר</option>' +
      '          <option value="book-num-chap">שם הספר ← מספר עמוד באמצע ← שם הפרק</option>' +
      '        </select>' +
      '      </label>' +
      '    </div>' +
      '  </div>' +
      '</section>' +

      // Stage 4 - מספר עמוד
      '<section class="v26-rh-stage" id="gal-hdr-s4">' +
      '  <h3 class="gt" id="gal-hdr-num">שלב 4 - מספר עמוד</h3>' +
      '  <div class="v26-rh-ctl-grid">' +
      '    <div class="v26-rh-ctl-row" id="v26RhNumSlot"></div>' +
      '    <div class="v26-rh-ctl-row" id="v26RhBarSignSlot"></div>' +
      '  </div>' +
      '</section>' +

      // Stage 5 - מיקום
      '<section class="v26-rh-stage" id="gal-hdr-s5">' +
      '  <h3 class="gt" id="gal-hdr-pos">שלב 5 - מיקום</h3>' +
      '  <div class="v26-rh-ctl-grid">' +
      '    <div class="v26-rh-ctl-row">' +
      '      <b style="font-size:12.5px;color:#0f172a">יישור אופקי:</b>' +
      '      <div class="v26-rh-pos-btns" id="v26RhPosBtns">' +
      '        <button type="button" class="v26-rh-pos-btn" data-rh-pos="edges">בקצוות</button>' +
      '        <button type="button" class="v26-rh-pos-btn" data-rh-pos="right">ימין</button>' +
      '        <button type="button" class="v26-rh-pos-btn" data-rh-pos="center">אמצע</button>' +
      '        <button type="button" class="v26-rh-pos-btn" data-rh-pos="left">שמאל</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="v26-rh-ctl-row">' +
      '      <b style="font-size:12.5px;color:#0f172a">מיקום הכותרת הרצה:</b>' +
      '      <div class="v26-rh-pos-btns" id="v26RhVposBtns">' +
      '        <button type="button" class="v26-rh-pos-btn v26-rh-vpos-btn" data-rh-vpos="top">למעלה</button>' +
      '        <button type="button" class="v26-rh-pos-btn v26-rh-vpos-btn" data-rh-vpos="bottom">למטה</button>' +
      '      </div>' +
      '      <label class="v26-rh-inline-lbl">רווח מימין (pt):' +
      '        <input type="number" id="v26RhPadR" min="0" max="80" step="1" value="0" style="width:54px;height:26px;border:1px solid #cbd5e1;border-radius:5px;text-align:center">' +
      '      </label>' +
      '      <label class="v26-rh-inline-lbl">רווח משמאל (pt):' +
      '        <input type="number" id="v26RhPadL" min="0" max="80" step="1" value="0" style="width:54px;height:26px;border:1px solid #cbd5e1;border-radius:5px;text-align:center">' +
      '      </label>' +
      '    </div>' +
      '  </div>' +
      '</section>' +

      // Stage 6 - גופן וצבע
      '<section class="v26-rh-stage" id="gal-hdr-s6">' +
      '  <h3 class="gt" id="gal-hdr-style">שלב 6 - גופן וצבע</h3>' +
      '  <div class="v26-rh-ctl-grid">' +
      '    <div class="v26-rh-ctl-row" id="v26RhFontBaseSlot"></div>' +
      '    <div class="v26-rh-el-row">' +
      '      <b>מספר העמוד:</b>' +
      '      <select id="v26RhNumFont" style="height:26px;font-size:12px;border:1px solid #cbd5e1;border-radius:5px">' + fontOptsHtml + '</select>' +
      '      <label style="font-size:12px">גודל: <input type="number" id="v26RhNumSize" min="6" max="26" step="0.5" placeholder="רגיל" style="width:48px;height:24px;border:1px solid #cbd5e1;border-radius:4px;text-align:center"></label>' +
      '      <label style="font-size:12px;display:inline-flex;align-items:center;gap:3px">צבע: <input type="color" id="v26RhNumColor" value="#222222" style="width:24px;height:22px;padding:0;border:1px solid #cbd5e1"></label>' +
      '      <label style="font-size:12px">מרווח אותיות: <input type="number" id="v26RhNumLs" min="-1" max="8" step="0.2" placeholder="0" style="width:46px;height:24px;border:1px solid #cbd5e1;border-radius:4px;text-align:center"></label>' +
      '      <label class="v26-rh-inline-lbl" style="font-size:12px"><input type="checkbox" id="v26RhNumBold"> הדגשה</label>' +
      '      <button type="button" class="v26-rh-mini-rst" data-rh-rst="Num" title="איפוס עיצוב מספר עמוד">↺ איפוס</button>' +
      '    </div>' +
      '    <div class="v26-rh-el-row">' +
      '      <b>שם הספר:</b>' +
      '      <select id="v26RhBookFont" style="height:26px;font-size:12px;border:1px solid #cbd5e1;border-radius:5px">' + fontOptsHtml + '</select>' +
      '      <label style="font-size:12px">גודל: <input type="number" id="v26RhBookSize" min="6" max="26" step="0.5" placeholder="רגיל" style="width:48px;height:24px;border:1px solid #cbd5e1;border-radius:4px;text-align:center"></label>' +
      '      <label style="font-size:12px;display:inline-flex;align-items:center;gap:3px">צבע: <input type="color" id="v26RhBookColor" value="#222222" style="width:24px;height:22px;padding:0;border:1px solid #cbd5e1"></label>' +
      '      <label style="font-size:12px">מרווח אותיות: <input type="number" id="v26RhBookLs" min="-1" max="8" step="0.2" placeholder="0" style="width:46px;height:24px;border:1px solid #cbd5e1;border-radius:4px;text-align:center"></label>' +
      '      <label class="v26-rh-inline-lbl" style="font-size:12px"><input type="checkbox" id="v26RhBookBold"> הדגשה</label>' +
      '      <button type="button" class="v26-rh-mini-rst" data-rh-rst="Book" title="איפוס עיצוב שם הספר">↺ איפוס</button>' +
      '    </div>' +
      '    <div class="v26-rh-el-row">' +
      '      <b>שם הפרק:</b>' +
      '      <select id="v26RhChapFont" style="height:26px;font-size:12px;border:1px solid #cbd5e1;border-radius:5px">' + fontOptsHtml + '</select>' +
      '      <label style="font-size:12px">גודל: <input type="number" id="v26RhChapSize" min="6" max="26" step="0.5" placeholder="רגיל" style="width:48px;height:24px;border:1px solid #cbd5e1;border-radius:4px;text-align:center"></label>' +
      '      <label style="font-size:12px;display:inline-flex;align-items:center;gap:3px">צבע: <input type="color" id="v26RhChapColor" value="#222222" style="width:24px;height:22px;padding:0;border:1px solid #cbd5e1"></label>' +
      '      <label style="font-size:12px">מרווח אותיות: <input type="number" id="v26RhChapLs" min="-1" max="8" step="0.2" placeholder="0" style="width:46px;height:24px;border:1px solid #cbd5e1;border-radius:4px;text-align:center"></label>' +
      '      <label class="v26-rh-inline-lbl" style="font-size:12px"><input type="checkbox" id="v26RhChapBold"> הדגשה</label>' +
      '      <button type="button" class="v26-rh-mini-rst" data-rh-rst="Chap" title="איפוס עיצוב שם הפרק">↺ איפוס</button>' +
      '    </div>' +
      '    <div class="v26-rh-el-row">' +
      '      <b>המפריד:</b>' +
      '      <select id="v26RhSepFont" style="height:26px;font-size:12px;border:1px solid #cbd5e1;border-radius:5px">' + fontOptsHtml + '</select>' +
      '      <label style="font-size:12px">גודל: <input type="number" id="v26RhSepSize" min="6" max="26" step="0.5" placeholder="רגיל" style="width:48px;height:24px;border:1px solid #cbd5e1;border-radius:4px;text-align:center"></label>' +
      '      <label style="font-size:12px;display:inline-flex;align-items:center;gap:3px">צבע: <input type="color" id="v26RhSepColor" value="#444444" style="width:24px;height:22px;padding:0;border:1px solid #cbd5e1"></label>' +
      '      <button type="button" class="v26-rh-mini-rst" data-rh-rst="Sep" title="איפוס עיצוב המפריד">↺ איפוס</button>' +
      '    </div>' +
      '  </div>' +
      '</section>' +
      '</div>' + // /#v26RhSettingsBody
      '<div id="v26RhLegacySync" hidden></div>';

    gcol.insertBefore(bodyHost, gcol.firstChild);

    // Move real legacy controls into their dedicated stage slots (zero duplicates, zero missing DOM IDs)
    const moveLab = (id, slotId) => {
      const el = $(id);
      const slot = $(slotId);
      if (!el || !slot) return;
      const wrap = el.closest('label') || el;
      slot.appendChild(wrap);
    };
    moveLab('nt', 'v26RhNumSlot');
    moveLab('st', 'v26RhNumSlot');
    moveLab('hbar', 'v26RhBarSignSlot');
    moveLab('hrlc', 'v26RhLegacySync');
    if ($('fo_hdr') && $('v26RhFontBaseSlot')) {
      const fr = $('fo_hdr').closest('.fr') || $('fo_hdr').closest('label');
      if (fr) $('v26RhFontBaseSlot').appendChild(fr);
    }
    if ($('v20RhImgBtn') && $('v26RhImgSlot')) {
      const imgGrp = $('v20RhImgBtn').closest('.grp');
      if (imgGrp) {
        imgGrp.classList.remove('fold');
        $('v26RhImgSlot').appendChild(imgGrp);
      }
    }
    if (gctl) {
      [...gctl.querySelectorAll('.grp')].forEach((g) => {
        const hasCtrl = g.querySelector('input,select,button,textarea');
        if (!hasCtrl) g.remove();
      });
    }

    // Hook legacy controls so changes refresh the Live Top Preview & cards immediately
    ['nt', 'st', 'hbar', 'fo_hdr', 'v20RhImgMode', 'v20RhImgH'].forEach((id) => {
      const el = $(id);
      if (el && !el.dataset.v26LiveHook) {
        el.dataset.v26LiveHook = '1';
        el.addEventListener('change', () => setTimeout(() => { applyRhElementCssVars(); renderRhCards(); refreshRhLivePreview(); }, 20));
        el.addEventListener('input', () => setTimeout(() => { applyRhElementCssVars(); refreshRhLivePreview(); }, 20));
      }
    });
    ['v20RhImgBtn', 'v20RhImgClear'].forEach((id) => {
      const el = $(id);
      if (el && !el.dataset.v26LiveHook) {
        el.dataset.v26LiveHook = '1';
        el.addEventListener('click', () => setTimeout(() => { refreshRhLivePreview(); }, 250));
      }
    });

    const syncRhPaneUi = () => {
      migrateLegacyRhState(S);
      const mode = getHeaderMode(S);
      const curLine = getActiveLineId(S);

      // Stage 1 mode buttons & visibility of stages 2-6
      bodyHost.querySelectorAll('.v26-rh-mode-btn').forEach((b) => {
        b.classList.toggle('on', b.getAttribute('data-rh-mode') === mode);
      });
      if ($('v26RhSettingsBody')) $('v26RhSettingsBody').hidden = mode === 'off';
      if ($('v26RhBarBlock')) $('v26RhBarBlock').hidden = mode !== 'bar';
      if ($('v26RhNoBarBlock')) $('v26RhNoBarBlock').hidden = mode !== 'nobar';
      if ($('gal-hdr-bar')) {
        $('gal-hdr-bar').textContent = mode === 'nobar' ? 'שלב 2 - מבנה הכותרת' : 'שלב 2 - סגנון הקו';
      }

      // Stage 2 line controls
      if ($('v26RhLineColor')) $('v26RhLineColor').value = S.rhLineColor || '#444444';
      const lwVal = S.rhLineWidth !== undefined && S.rhLineWidth !== '' ? String(S.rhLineWidth) : '';
      if ($('v26RhLineWidth')) $('v26RhLineWidth').value = lwVal;
      if ($('v26RhLineWidthRange')) $('v26RhLineWidthRange').value = lwVal || '1';
      if ($('v26RhBarGap')) $('v26RhBarGap').value = (S.rhBarGap !== undefined && S.rhBarGap !== null && S.rhBarGap !== '') ? String(S.rhBarGap) : '3';
      const hasTopLine = curLine === 'topbot' || curLine === 'capsule';
      if ($('v26RhBarGapTopWrap')) {
        $('v26RhBarGapTopWrap').hidden = !hasTopLine;
        $('v26RhBarGapTopWrap').style.display = hasTopLine ? '' : 'none';
      }
      if ($('v26RhBarGapTop')) $('v26RhBarGapTop').value = (S.rhBarGapTop !== undefined && S.rhBarGapTop !== null && S.rhBarGapTop !== '') ? String(S.rhBarGapTop) : '2.5';

      // Stage 3 controls
      if ($('v26RhShowPg')) $('v26RhShowPg').checked = S.rhShowPg !== false;
      if ($('v26RhShowBook')) $('v26RhShowBook').checked = S.rhShowBook !== false;
      if ($('v26RhShowChap')) $('v26RhShowChap').checked = S.rhShowChap !== false;

      const curOrd = (S.hct === 'alt' || S.hct === 'alt-rev' || S.hct === 'both' || S.hct === 'split') ? S.hct : 'alt';
      if ($('v26RhOrderSel')) $('v26RhOrderSel').value = curOrd;
      if ($('v26RhSepSel')) $('v26RhSepSel').value = S.rhSep || '◆';
      if ($('v26RhElemOrderSel')) $('v26RhElemOrderSel').value = S.rhElemOrder || 'auto';

      // Stage 4 legacy controls
      if ($('hbar')) $('hbar').checked = S.hbar !== false;
      if ($('hrlc')) $('hrlc').checked = curLine === 'none';
      if ($('nt') && S.nt) $('nt').value = S.nt;
      if (typeof window.syncStHint === 'function') window.syncStHint();

      // Stage 2 shape background & full header background + bleed
      if ($('v26RhBg')) $('v26RhBg').value = S.rhBg || '#f8f8fa';
      if ($('v26RhBgAll')) $('v26RhBgAll').value = S.rhBgAll || '#eef2ff';
      if ($('v26RhBgBleed')) $('v26RhBgBleed').checked = !!S.rhBgBleed;

      // Stage 5 alignment, vertical position & horizontal padding
      const curPos = S.rhPos || 'edges';
      bodyHost.querySelectorAll('#v26RhPosBtns .v26-rh-pos-btn').forEach((b) => {
        b.classList.toggle('on', b.getAttribute('data-rh-pos') === curPos);
      });
      const curVpos = S.rhVertPos === 'bottom' ? 'bottom' : 'top';
      bodyHost.querySelectorAll('.v26-rh-vpos-btn').forEach((b) => {
        b.classList.toggle('on', b.getAttribute('data-rh-vpos') === curVpos);
      });
      if ($('v26RhPadR')) $('v26RhPadR').value = S.rhPadR !== undefined && S.rhPadR !== '' ? String(S.rhPadR) : '0';
      if ($('v26RhPadL')) $('v26RhPadL').value = S.rhPadL !== undefined && S.rhPadL !== '' ? String(S.rhPadL) : '0';

      // Stage 6 per-element controls
      if ($('v26RhNumFont')) $('v26RhNumFont').value = S.rhNumFont || '';
      if ($('v26RhNumSize')) $('v26RhNumSize').value = S.rhNumSize || '';
      if ($('v26RhNumColor')) $('v26RhNumColor').value = S.rhNumColor || '#222222';
      if ($('v26RhNumLs')) $('v26RhNumLs').value = S.rhNumLs !== undefined ? S.rhNumLs : '';
      if ($('v26RhNumBold')) $('v26RhNumBold').checked = S.rhNumBold === '700';

      if ($('v26RhBookFont')) $('v26RhBookFont').value = S.rhBookFont || '';
      if ($('v26RhBookSize')) $('v26RhBookSize').value = S.rhBookSize || '';
      if ($('v26RhBookColor')) $('v26RhBookColor').value = S.rhBookColor || '#222222';
      if ($('v26RhBookLs')) $('v26RhBookLs').value = S.rhBookLs !== undefined ? S.rhBookLs : '';
      if ($('v26RhBookBold')) $('v26RhBookBold').checked = S.rhBookBold === '700';

      if ($('v26RhChapFont')) $('v26RhChapFont').value = S.rhChapFont || '';
      if ($('v26RhChapSize')) $('v26RhChapSize').value = S.rhChapSize || '';
      if ($('v26RhChapColor')) $('v26RhChapColor').value = S.rhChapColor || '#222222';
      if ($('v26RhChapLs')) $('v26RhChapLs').value = S.rhChapLs !== undefined ? S.rhChapLs : '';
      if ($('v26RhChapBold')) $('v26RhChapBold').checked = S.rhChapBold === '700';

      if ($('v26RhSepFont')) $('v26RhSepFont').value = S.rhSepFont || '';
      if ($('v26RhSepSize')) $('v26RhSepSize').value = S.rhSepSize || '';
      if ($('v26RhSepColor')) $('v26RhSepColor').value = S.rhSepColor || '#444444';

      applyRhElementCssVars();
      renderRhCards();
      refreshRhLivePreview();
      if (typeof window.__v27SyncGalleryToggles === 'function') window.__v27SyncGalleryToggles();
    };
    window.__v26SyncRhPaneUi = syncRhPaneUi;

    renderRhCards();
    syncRhPaneUi();

    const mutateRh = (fn, skipCommit) => {
      if (!skipCommit && typeof commit === 'function') commit();
      fn();
      const activeLine = getActiveLineId(S);
      S.hrl = activeLine === 'none' ? 'none' : '';
      if ($('hrl')) $('hrl').value = S.hrl;
      S.oh = false;
      S.rhOrnType = 'none';
      S.rhOrnPos = '';
      if (activeLine !== 'none' && RH_LINE_VALID.has(activeLine)) {
        S.rhLastLine = activeLine;
      }
      applyRhElementCssVars();
      try { if (typeof applyLook === 'function') applyLook(); } catch (_) {}
      try { if (typeof setUI === 'function') setUI(); } catch (_) {}
      syncRhPaneUi();
      if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
      else if (typeof render === 'function') render();
      if (typeof sched === 'function') sched();
      if (!skipCommit && typeof commit === 'function') commit();
    };

    const applyHeaderMode = (mode) => {
      mutateRh(() => {
        S.dynRhOn = false;
        S.rhStyle = '';
        if (mode === 'off') {
          const prevLine = getActiveLineId(S);
          if (prevLine !== 'none' && RH_LINE_VALID.has(prevLine)) S.rhLastLine = prevLine;
          if (S.hs && S.hs !== 'no') S._prevHs = S.hs;
          S.hs = 'no';
        } else if (mode === 'nobar') {
          const prevLine = getActiveLineId(S);
          if (prevLine !== 'none' && RH_LINE_VALID.has(prevLine)) S.rhLastLine = prevLine;
          S.hs = 'rh';
          S._prevHs = 'rh';
          S.rhBarStyle = 'none';
        } else {
          S.hs = 'rh';
          S._prevHs = 'rh';
          const restoreLine = (S.rhLastLine && RH_LINE_VALID.has(S.rhLastLine)) ? S.rhLastLine : 'thin';
          S.rhBarStyle = restoreLine;
          S.rhLastLine = restoreLine;
        }
      });
    };

    const applyLineCard = (card) => {
      const id = card.getAttribute('data-line-id');
      if (!id || !RH_LINE_VALID.has(id)) return;
      const item = RH_LINE_ITEMS.find((x) => x.id === id);
      mutateRh(() => {
        S.dynRhOn = false;
        S.rhStyle = '';
        S.hs = 'rh';
        S.rhBarStyle = id;
        S.rhLastLine = id;
      });
      if (item && typeof window.__showGalToast === 'function') window.__showGalToast('✔ ' + item.name);
    };

    const applyNoBarLayoutCard = (card) => {
      const id = card.getAttribute('data-layout-id');
      if (id !== 'split' && id !== 'regular') return;
      const item = RH_NOBAR_LAYOUTS.find((x) => x.id === id);
      mutateRh(() => {
        S.dynRhOn = false;
        S.rhStyle = '';
        S.hs = 'rh';
        S.rhBarStyle = 'none';
        if (id === 'split') {
          S.hct = 'split';
        } else if (S.hct === 'split') {
          S.hct = 'alt';
        }
      });
      if (item && typeof window.__showGalToast === 'function') window.__showGalToast('✔ מבנה ' + item.name);
    };

    bodyHost.addEventListener('click', (ev) => {
      const el = ev.target && ev.target.nodeType === 1 ? ev.target : (ev.target && ev.target.parentElement);
      if (!el || !el.closest) return;

      const sideBtn = el.closest('.v26-rh-live-side-btn');
      if (sideBtn) {
        _rhLivePreviewSide = sideBtn.getAttribute('data-rh-side') || 'odd';
        bodyHost.querySelectorAll('.v26-rh-live-side-btn').forEach((b) => {
          b.classList.toggle('on', b === sideBtn);
        });
        refreshRhLivePreview();
        return;
      }

      const modeBtn = el.closest('.v26-rh-mode-btn');
      if (modeBtn) {
        const m = modeBtn.getAttribute('data-rh-mode');
        if (m) applyHeaderMode(m);
        return;
      }

      const vposBtn = el.closest('.v26-rh-vpos-btn');
      if (vposBtn) {
        const vp = vposBtn.getAttribute('data-rh-vpos') === 'bottom' ? 'bottom' : 'top';
        mutateRh(() => { S.rhVertPos = vp; });
        return;
      }

      const posBtn = el.closest('#v26RhPosBtns .v26-rh-pos-btn');
      if (posBtn) {
        const p = posBtn.getAttribute('data-rh-pos') || 'edges';
        mutateRh(() => { S.rhPos = p; });
        return;
      }

      const rstBtn = el.closest('.v26-rh-mini-rst');
      if (rstBtn) {
        const pfx = rstBtn.getAttribute('data-rh-rst');
        if (pfx) {
          mutateRh(() => {
            S['rh' + pfx + 'Font'] = '';
            S['rh' + pfx + 'Size'] = '';
            S['rh' + pfx + 'Color'] = '';
            S['rh' + pfx + 'Ls'] = '';
            S['rh' + pfx + 'Bold'] = '';
          });
        }
        return;
      }

      const lineCard = el.closest('.v26-rh-line-card');
      if (lineCard) {
        ev.preventDefault();
        ev.stopPropagation();
        applyLineCard(lineCard);
        return;
      }

      const layoutCard = el.closest('.v26-rh-layout-card');
      if (layoutCard) {
        ev.preventDefault();
        ev.stopPropagation();
        applyNoBarLayoutCard(layoutCard);
      }
    });

    bodyHost.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      const el = ev.target && ev.target.nodeType === 1 ? ev.target : (ev.target && ev.target.parentElement);
      if (!el || !el.closest) return;
      const lineCard = el.closest('.v26-rh-line-card');
      if (lineCard) { ev.preventDefault(); applyLineCard(lineCard); return; }
      const layoutCard = el.closest('.v26-rh-layout-card');
      if (layoutCard) { ev.preventDefault(); applyNoBarLayoutCard(layoutCard); }
    });

    // Stage 2 line controls: line color, line width, gap
    if ($('v26RhLineColor')) {
      $('v26RhLineColor').oninput = (e) => mutateRh(() => { S.rhLineColor = e.target.value; }, true);
      $('v26RhLineColor').onchange = (e) => mutateRh(() => { S.rhLineColor = e.target.value; }, false);
    }
    if ($('v26RhLineColorRst')) {
      $('v26RhLineColorRst').onclick = () => mutateRh(() => { S.rhLineColor = ''; });
    }
    if ($('v26RhLineWidthRange')) {
      $('v26RhLineWidthRange').oninput = (e) => mutateRh(() => { S.rhLineWidth = e.target.value; }, true);
      $('v26RhLineWidthRange').onchange = (e) => mutateRh(() => { S.rhLineWidth = e.target.value; }, false);
    }
    if ($('v26RhLineWidth')) {
      $('v26RhLineWidth').onchange = (e) => mutateRh(() => {
        const v = e.target.value;
        S.rhLineWidth = v === '' ? '' : String(Math.max(0.5, Math.min(4, parseFloat(v) || 1)));
      });
    }
    if ($('v26RhLineWidthRst')) {
      $('v26RhLineWidthRst').onclick = () => mutateRh(() => { S.rhLineWidth = ''; });
    }
    if ($('v26RhBarGap')) {
      $('v26RhBarGap').oninput = (e) => mutateRh(() => { S.rhBarGap = e.target.value; }, true);
      $('v26RhBarGap').onchange = (e) => mutateRh(() => { S.rhBarGap = e.target.value; }, false);
    }
    if ($('v26RhBarGapTop')) {
      $('v26RhBarGapTop').oninput = (e) => mutateRh(() => { S.rhBarGapTop = e.target.value; }, true);
      $('v26RhBarGapTop').onchange = (e) => mutateRh(() => { S.rhBarGapTop = e.target.value; }, false);
    }

    // Stage 3 controls: visibility, distribution, separator, display order
    // (NOTE: Never touch S.pg — S.pg is the Credits Page boolean!)
    if ($('v26RhShowPg')) $('v26RhShowPg').onchange = (e) => mutateRh(() => { S.rhShowPg = !!e.target.checked; });
    if ($('v26RhShowBook')) $('v26RhShowBook').onchange = (e) => mutateRh(() => { S.rhShowBook = !!e.target.checked; });
    if ($('v26RhShowChap')) $('v26RhShowChap').onchange = (e) => mutateRh(() => { S.rhShowChap = !!e.target.checked; });
    if ($('v26RhOrderSel')) $('v26RhOrderSel').onchange = (e) => mutateRh(() => { S.hct = e.target.value; });
    if ($('v26RhSepSel')) $('v26RhSepSel').onchange = (e) => mutateRh(() => { S.rhSep = e.target.value; });
    if ($('v26RhElemOrderSel')) $('v26RhElemOrderSel').onchange = (e) => mutateRh(() => { S.rhElemOrder = e.target.value; });

    // Stage 6 controls: per-element font, size, color, letter-spacing, bold
    const bindStyleCtrl = (id, key, liveInput) => {
      const el = $(id);
      if (!el) return;
      if (liveInput) el.oninput = (e) => mutateRh(() => { S[key] = e.target.value; }, true);
      el.onchange = (e) => mutateRh(() => { S[key] = e.target.value; }, false);
    };
    const bindBoldCtrl = (id, key) => {
      const el = $(id);
      if (!el) return;
      el.onchange = (e) => mutateRh(() => { S[key] = e.target.checked ? '700' : '400'; });
    };
    bindStyleCtrl('v26RhNumFont', 'rhNumFont', false);
    bindStyleCtrl('v26RhNumSize', 'rhNumSize', false);
    bindStyleCtrl('v26RhNumColor', 'rhNumColor', true);
    bindStyleCtrl('v26RhNumLs', 'rhNumLs', false);
    bindBoldCtrl('v26RhNumBold', 'rhNumBold');

    bindStyleCtrl('v26RhBookFont', 'rhBookFont', false);
    bindStyleCtrl('v26RhBookSize', 'rhBookSize', false);
    bindStyleCtrl('v26RhBookColor', 'rhBookColor', true);
    bindStyleCtrl('v26RhBookLs', 'rhBookLs', false);
    bindBoldCtrl('v26RhBookBold', 'rhBookBold');

    if ($('v26RhBg')) {
      $('v26RhBg').oninput = (e) => mutateRh(() => { S.rhBg = e.target.value; }, true);
      $('v26RhBg').onchange = (e) => mutateRh(() => { S.rhBg = e.target.value; }, false);
    }
    if ($('v26RhBgRst')) {
      $('v26RhBgRst').onclick = () => mutateRh(() => { S.rhBg = ''; });
    }
    if ($('v26RhBgAll')) {
      $('v26RhBgAll').oninput = (e) => mutateRh(() => { S.rhBgAll = e.target.value; }, true);
      $('v26RhBgAll').onchange = (e) => mutateRh(() => { S.rhBgAll = e.target.value; }, false);
    }
    if ($('v26RhBgAllRst')) {
      $('v26RhBgAllRst').onclick = () => mutateRh(() => { S.rhBgAll = ''; });
    }
    if ($('v26RhBgBleed')) {
      $('v26RhBgBleed').onchange = (e) => mutateRh(() => { S.rhBgBleed = !!e.target.checked; });
    }
    if ($('v26RhPadR')) {
      $('v26RhPadR').oninput = (e) => mutateRh(() => { S.rhPadR = Math.max(0, Math.min(80, parseFloat(e.target.value) || 0)); }, true);
      $('v26RhPadR').onchange = (e) => mutateRh(() => { S.rhPadR = Math.max(0, Math.min(80, parseFloat(e.target.value) || 0)); }, false);
    }
    if ($('v26RhPadL')) {
      $('v26RhPadL').oninput = (e) => mutateRh(() => { S.rhPadL = Math.max(0, Math.min(80, parseFloat(e.target.value) || 0)); }, true);
      $('v26RhPadL').onchange = (e) => mutateRh(() => { S.rhPadL = Math.max(0, Math.min(80, parseFloat(e.target.value) || 0)); }, false);
    }

    bindStyleCtrl('v26RhChapFont', 'rhChapFont', false);
    bindStyleCtrl('v26RhChapSize', 'rhChapSize', false);
    bindStyleCtrl('v26RhChapColor', 'rhChapColor', true);
    bindStyleCtrl('v26RhChapLs', 'rhChapLs', false);
    bindBoldCtrl('v26RhChapBold', 'rhChapBold');

    bindStyleCtrl('v26RhSepFont', 'rhSepFont', false);
    bindStyleCtrl('v26RhSepSize', 'rhSepSize', false);
    bindStyleCtrl('v26RhSepColor', 'rhSepColor', true);
  }

  // ============================================================================
  // ITEM 21: Gallery -> Preface (גלריה ← הקדמה) custom frame image import
  // ============================================================================
  function applyPrefaceCustomFrame() {
    let st = $('v26PfCustomFrameStyle');
    if (!st) {
      st = document.createElement('style');
      st.id = 'v26PfCustomFrameStyle';
      document.head.appendChild(st);
    }
    if (S && S.pfFrameImg) {
      st.textContent = '.page.pf .pf-fr{background-image:url("' + S.pfFrameImg + '")!important;background-size:100% 100%!important;background-repeat:no-repeat!important;border:0!important;box-shadow:none!important}.page.pf .pf-fr::before,.page.pf .pf-fr::after{display:none!important}';
    } else {
      st.textContent = '';
    }
  }

  function enhancePrefaceGalleryPane() {
    const pane = document.querySelector('#galpanes .gpane[data-id="pf"]');
    if (!pane || $('v26PfFrameUploadWrap')) return;
    const gcol = pane.querySelector('.gcol') || pane.querySelector('.gwrap') || pane;
    const wrap = document.createElement('div');
    wrap.id = 'v26PfFrameUploadWrap';
    wrap.style.cssText = 'background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;margin:10px 0;display:flex;align-items:center;gap:10px;flex-wrap:wrap';
    wrap.innerHTML =
      '<b style="font-size:12.5px">מסגרת מותאמת אישית להקדמה:</b>' +
      '<input type="file" id="v26PfFrameFile" accept="image/*" style="display:none">' +
      '<button type="button" class="btn" id="v26PfFrameBtn">🖼 ייבוא תמונה אחרת למסגרת…</button>' +
      '<button type="button" class="btn" id="v26PfFrameClr">✕ איפוס מסגרת</button>';
    gcol.insertBefore(wrap, gcol.firstChild);

    const fileInp = $('v26PfFrameFile');
    if ($('v26PfFrameBtn') && fileInp) {
      $('v26PfFrameBtn').onclick = () => fileInp.click();
      fileInp.onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          if (typeof commit === 'function') commit();
          S.pfFrameImg = r.result;
          if (!S.pfs || S.pfs === 'plain') S.pfs = 'frame';
          applyPrefaceCustomFrame();
          if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
          else if (typeof render === 'function') render();
          if (typeof sched === 'function') sched();
          if (typeof commit === 'function') commit();
          if (typeof say === 'function') say('תמונת המסגרת להקדמה הוחלה');
        };
        r.readAsDataURL(f);
      };
    }
    if ($('v26PfFrameClr')) {
      $('v26PfFrameClr').onclick = () => {
        if (typeof commit === 'function') commit();
        S.pfFrameImg = '';
        applyPrefaceCustomFrame();
        if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
        else if (typeof render === 'function') render();
        if (typeof sched === 'function') sched();
        if (typeof commit === 'function') commit();
        if (typeof say === 'function') say('מסגרת ההקדמה אופסה');
      };
    }
    applyPrefaceCustomFrame();
  }

  // ============================================================================
  // FIX 10: Font Color button next to Font selector (#cfont) — no reset button,
  // captures selection/paragraph BEFORE native color picker takes focus
  // ============================================================================
  function addToolbarFontColorButton() {
    const cfont = $('cfont');
    if (!cfont || $('v26TbColorWrap')) return;
    const rr = cfont.closest('.rr') || cfont.parentElement;
    if (!rr) return;
    const wrap = document.createElement('span');
    wrap.id = 'v26TbColorWrap';
    wrap.style.cssText = 'display:inline-flex;align-items:center';
    wrap.innerHTML =
      '<input type="color" id="v26TbColor" value="#1e293b" title="צבע גופן (למילים המסומנות או לפסקה הפעילה)" style="width:26px;height:26px;padding:0;border:1px solid #cbd5e1;border-radius:5px;cursor:pointer;background:#fff">';
    rr.appendChild(wrap);

    let savedTarget = null;
    let colorUndoCommitted = false;
    let lastCapTs = 0;

    const isIgnoredTextNode = (tn, root) => {
      let cur = tn && tn.parentElement;
      while (cur && cur !== root) {
        if (cur.classList && (cur.classList.contains('v20-ui-only') || cur.classList.contains('v20-list-num'))) return true;
        cur = cur.parentElement;
      }
      return false;
    };

    const textLenOf = (root) => {
      if (!root) return 0;
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let len = 0, tn;
      while ((tn = tw.nextNode())) {
        if (!isIgnoredTextNode(tn, root)) len += tn.nodeValue.length;
      }
      return len;
    };

    const textOffsetIn = (root, container, offset) => {
      if (!root || !container) return 0;
      try {
        const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let acc = 0, tn;
        while ((tn = tw.nextNode())) {
          if (isIgnoredTextNode(tn, root)) continue;
          if (tn === container) return acc + Math.max(0, Math.min(offset, tn.nodeValue.length));
          const cmp = document.createRange();
          cmp.setStart(tn, 0);
          cmp.setEnd(tn, tn.nodeValue.length);
          const pos = cmp.comparePoint(container, offset);
          if (pos === 0) return acc + Math.max(0, Math.min(offset, tn.nodeValue.length));
          if (pos < 0) return acc;
          acc += tn.nodeValue.length;
        }
        return acc;
      } catch (_) {
        try {
          const r = document.createRange();
          r.setStart(root, 0);
          r.setEnd(container, offset);
          return r.toString().length;
        } catch (__) {
          return 0;
        }
      }
    };

    const posFromTextOffset = (root, targetOff) => {
      if (!root) return null;
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let acc = 0, tn, lastTn = null;
      const clamped = Math.max(0, targetOff);
      while ((tn = tw.nextNode())) {
        if (isIgnoredTextNode(tn, root)) continue;
        const l = tn.nodeValue.length;
        if (acc + l >= clamped) {
          return { node: tn, offset: clamped - acc };
        }
        acc += l;
        lastTn = tn;
      }
      if (lastTn) return { node: lastTn, offset: lastTn.nodeValue.length };
      return null;
    };

    const wrapParaSliceWithColor = (pEl, startOff, endOff, clrVal) => {
      if (!pEl) return false;
      const total = textLenOf(pEl);
      const sOff = Math.max(0, Math.min(startOff, total));
      const eOff = Math.max(0, Math.min(endOff, total));
      if (eOff <= sOff) return false;
      const spPos = posFromTextOffset(pEl, sOff);
      const epPos = posFromTextOffset(pEl, eOff);
      if (!spPos || !epPos) return false;
      const rng = document.createRange();
      rng.setStart(spPos.node, spPos.offset);
      rng.setEnd(epPos.node, epPos.offset);
      const sp = document.createElement('span');
      sp.setAttribute('data-c', clrVal);
      sp.style.setProperty('color', clrVal, 'important');
      const frag = rng.extractContents();
      frag.querySelectorAll('span[data-c]').forEach((oldSp) => {
        if (!oldSp.hasAttribute('data-f') && !oldSp.hasAttribute('data-z')) {
          oldSp.replaceWith(...oldSp.childNodes);
        } else {
          oldSp.setAttribute('data-c', clrVal);
          oldSp.style.setProperty('color', clrVal, 'important');
        }
      });
      sp.appendChild(frag);
      rng.insertNode(sp);
      return true;
    };

    const captureColorTarget = () => {
      const now = Date.now();
      if (now - lastCapTs < 250 && savedTarget) return;
      lastCapTs = now;
      colorUndoCommitted = false;

      const edEl = $('ed');
      const pgEl = $('pages');
      let captured = null;

      // 1. Capture live selection BEFORE _flushLiveEdit() can drop DOM selection
      const sel = window.getSelection ? window.getSelection() : null;
      if (sel && sel.rangeCount) {
        const r = sel.getRangeAt(0);
        const sEl = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
        const eEl = r.endContainer.nodeType === 1 ? r.endContainer : r.endContainer.parentElement;

        if (sEl && eEl && pgEl && pgEl.contains(sEl) && pgEl.contains(eEl)) {
          const pS = sEl.closest ? sEl.closest('.mc p[data-i]') : null;
          const pE = eEl.closest ? eEl.closest('.mc p[data-i]') : null;
          if (pS && pE) {
            let iS = parseInt(pS.dataset.i, 10);
            let iE = parseInt(pE.dataset.i, 10);
            if (Number.isFinite(iS) && Number.isFinite(iE)) {
              if (!r.collapsed) {
                let oS = textOffsetIn(pS, r.startContainer, r.startOffset);
                let oE = textOffsetIn(pE, r.endContainer, r.endOffset);
                if (iS > iE || (iS === iE && oS > oE)) {
                  const ti = iS; iS = iE; iE = ti;
                  const to = oS; oS = oE; oE = to;
                }
                captured = { type: 'offsets', pStartIdx: iS, startOff: oS, pEndIdx: iE, endOff: oE };
              } else {
                captured = { type: 'blocks', indices: [iS] };
              }
            }
          }
        } else if (sEl && eEl && edEl && edEl.contains(sEl) && edEl.contains(eEl)) {
          const pS = sEl.closest ? sEl.closest('#ed > p') : null;
          const pE = eEl.closest ? eEl.closest('#ed > p') : null;
          if (pS && pE) {
            const kids = [...edEl.children];
            let iS = kids.indexOf(pS);
            let iE = kids.indexOf(pE);
            if (iS >= 0 && iE >= 0) {
              if (!r.collapsed) {
                let oS = textOffsetIn(pS, r.startContainer, r.startOffset);
                let oE = textOffsetIn(pE, r.endContainer, r.endOffset);
                if (iS > iE || (iS === iE && oS > oE)) {
                  const ti = iS; iS = iE; iE = ti;
                  const to = oS; oS = oE; oE = to;
                }
                captured = { type: 'offsets', pStartIdx: iS, startOff: oS, pEndIdx: iE, endOff: oE };
              } else {
                captured = { type: 'blocks', indices: [iS] };
              }
            }
          }
        }
      }

      if (typeof window._mapSel === 'function') {
        try { window._mapSel(false); } catch (_) {}
      }
      if (typeof window._flushLiveEdit === 'function') {
        try { window._flushLiveEdit(); } catch (_) {}
      }

      if (captured) {
        savedTarget = captured;
        return;
      }

      // 2. Mapped selection in LASTR
      if (typeof LASTR !== 'undefined' && LASTR && edEl && edEl.contains(LASTR.startContainer)) {
        const sEl = LASTR.startContainer.nodeType === 1 ? LASTR.startContainer : LASTR.startContainer.parentElement;
        const eEl = LASTR.endContainer.nodeType === 1 ? LASTR.endContainer : LASTR.endContainer.parentElement;
        const pS = sEl && sEl.closest ? sEl.closest('#ed > p') : null;
        const pE = eEl && eEl.closest ? eEl.closest('#ed > p') : null;
        if (pS && pE) {
          const kids = [...edEl.children];
          let iS = kids.indexOf(pS);
          let iE = kids.indexOf(pE);
          if (iS >= 0 && iE >= 0) {
            if (!LASTR.collapsed) {
              let oS = textOffsetIn(pS, LASTR.startContainer, LASTR.startOffset);
              let oE = textOffsetIn(pE, LASTR.endContainer, LASTR.endOffset);
              if (iS > iE || (iS === iE && oS > oE)) {
                const ti = iS; iS = iE; iE = ti;
                const to = oS; oS = oE; oE = to;
              }
              savedTarget = { type: 'offsets', pStartIdx: iS, startOff: oS, pEndIdx: iE, endOff: oE };
              return;
            }
            savedTarget = { type: 'blocks', indices: [iS] };
            return;
          }
        }
      }

      // 3. Active paragraph(s) from blocks()
      const blks = typeof blocks === 'function' ? blocks() : [];
      if (blks.length && edEl) {
        const kids = [...edEl.children];
        const indices = blks.map((b) => kids.indexOf(b)).filter((i) => i >= 0);
        if (indices.length) {
          savedTarget = { type: 'blocks', indices };
          return;
        }
      }

      // 4. Fallback: active cover/page element if selected
      if (typeof CV_EL !== 'undefined' && CV_EL && pgEl && pgEl.contains(CV_EL)) {
        savedTarget = {
          type: 'cv',
          el: CV_EL,
          cvKey: CV_EL.dataset ? CV_EL.dataset.cv : '',
          cvIdx: CV_EL.dataset ? +(CV_EL.dataset.cvIdx || 0) : 0
        };
        return;
      }
      savedTarget = null;
    };

    const applyTextColor = (clrVal, isFinal) => {
      if (!clrVal) return;
      const edEl = $('ed');
      if (!savedTarget) captureColorTarget();
      if (!savedTarget) {
        if (isFinal && typeof say === 'function') say('סמנו טקסט או לחצו בתוך פסקה כדי לשנות צבע גופן');
        return;
      }
      if (!colorUndoCommitted) {
        if (typeof commit === 'function') commit();
        colorUndoCommitted = true;
      }

      let modifiedEd = false;
      if (savedTarget.type === 'offsets' && edEl) {
        try {
          const { pStartIdx, startOff, pEndIdx, endOff } = savedTarget;
          for (let i = pStartIdx; i <= pEndIdx; i++) {
            const pEl = edEl.children[i];
            if (!pEl || pEl.tagName !== 'P') continue;
            const total = textLenOf(pEl);
            const s = (i === pStartIdx) ? startOff : 0;
            const e = (i === pEndIdx) ? endOff : total;
            if (wrapParaSliceWithColor(pEl, s, e, clrVal)) modifiedEd = true;
          }
        } catch (_) {}
      } else if (savedTarget.type === 'blocks' && edEl) {
        savedTarget.indices.forEach((idx) => {
          const b = edEl.children[idx];
          if (!b) return;
          b.style.setProperty('color', clrVal, 'important');
          b.setAttribute('data-c', clrVal);
          b.querySelectorAll('span[data-c]').forEach((s) => {
            if (!s.hasAttribute('data-f') && !s.hasAttribute('data-z')) {
              s.replaceWith(...s.childNodes);
            } else {
              s.setAttribute('data-c', clrVal);
              s.style.setProperty('color', clrVal, 'important');
            }
          });
          modifiedEd = true;
        });
      } else if (savedTarget.type === 'cv') {
        const pgEl = $('pages');
        const targetEl = (pgEl && savedTarget.cvKey)
          ? (pgEl.querySelector('[data-cv="' + savedTarget.cvKey + '"][data-cv-idx="' + savedTarget.cvIdx + '"]') || savedTarget.el)
          : savedTarget.el;
        if (targetEl) {
          targetEl.style.setProperty('color', clrVal, 'important');
          targetEl.setAttribute('data-c', clrVal);
        }
        if (isFinal && typeof commit === 'function') {
          commit();
          colorUndoCommitted = false;
        }
        if (typeof mark === 'function') mark();
        return;
      }

      if (modifiedEd) {
        if (isFinal && typeof commit === 'function') {
          commit();
          colorUndoCommitted = false;
        }
        if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
        else if (typeof render === 'function') render();
        if (typeof sched === 'function') sched();
        if (typeof mark === 'function') mark();
      }
    };

    const clrInp = $('v26TbColor');
    if (clrInp) {
      let isColorPickerDown = false;
      clrInp.addEventListener('pointerdown', (e) => {
        isColorPickerDown = true;
        captureColorTarget(e);
      }, true);
      clrInp.addEventListener('mousedown', captureColorTarget, true);
      clrInp.addEventListener('focus', () => { if (!savedTarget) captureColorTarget(); });
      clrInp.addEventListener('blur', () => { isColorPickerDown = false; });
      window.addEventListener('pointerup', () => {
        if (isColorPickerDown) {
          setTimeout(() => { isColorPickerDown = false; }, 120);
        }
      }, true);
      clrInp.oninput = (e) => applyTextColor(e.target.value, false);
      clrInp.onchange = (e) => {
        isColorPickerDown = false;
        applyTextColor(e.target.value, true);
      };

      const rgbToHex = (col) => {
        if (!col) return null;
        const m = String(col).match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (!m) return null;
        const h = (n) => Math.max(0, Math.min(255, parseInt(n, 10) || 0)).toString(16).padStart(2, '0');
        return '#' + h(m[1]) + h(m[2]) + h(m[3]);
      };

      const syncColorSwatch = () => {
        try {
          if (isColorPickerDown || document.activeElement === clrInp) return;
          const pgEl = $('pages');
          const edEl = $('ed');
          let el = null;
          const sel = window.getSelection ? window.getSelection() : null;
          if (sel && sel.rangeCount && sel.anchorNode) {
            const anc = sel.anchorNode;
            const cand = anc.nodeType === 1 ? anc : anc.parentElement;
            if (cand && ((pgEl && pgEl.contains(cand)) || (edEl && edEl.contains(cand)))) {
              el = cand;
            }
          }
          if (!el && typeof blocks === 'function') {
            const blks = blocks();
            if (blks && blks.length) el = blks[0];
          }
          if (!el || !el.closest || !el.closest('p, [data-cv]')) return;
          const hex = rgbToHex(window.getComputedStyle(el).color);
          if (hex && clrInp.value.toLowerCase() !== hex.toLowerCase()) {
            clrInp.value = hex;
          }
        } catch (_) {}
      };

      let syncClrTimer = null;
      document.addEventListener('selectionchange', () => {
        clearTimeout(syncClrTimer);
        syncClrTimer = setTimeout(syncColorSwatch, 60);
      });
      const pgHost = $('pages');
      if (pgHost) {
        pgHost.addEventListener('click', () => {
          setTimeout(syncColorSwatch, 80);
        });
      }
    }
  }

  // ============================================================================
  // FIX 11: Manual delete button on automatic heading ornaments
  // ============================================================================
  function bindManualOrnamentDelete() {
    const pg = $('pages');
    if (!pg || pg.dataset.v26OrnDelBound === '1') return;
    pg.dataset.v26OrnDelBound = '1';
    pg.addEventListener('mousedown', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-orn-del]') : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    pg.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-orn-del]') : null;
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const idx = parseInt(btn.getAttribute('data-orn-del'), 10);
      const edEl = $('ed');
      const srcP = edEl && idx >= 0 ? edEl.children[idx] : null;
      if (!srcP) return;
      if (typeof window._flushLiveEdit === 'function') window._flushLiveEdit();
      if (typeof commit === 'function') commit();
      srcP.classList.add('noorn');
      if (typeof commit === 'function') commit();
      if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
      else if (typeof render === 'function') render();
      if (typeof sched === 'function') sched();
      if (typeof mark === 'function') mark();
      if (typeof say === 'function') say('העיטור מעל הכותרת הוסר (אפשר לבטל ב-Ctrl+Z)');
    }, true);
  }

  // ============================================================================
  // ITEM 24: In #pgio ("ייבוא, ייצוא ושמירה"), add note + button to Gallery -> צורת הדף
  // ============================================================================
  function addPgioPageShapeShortcut() {
    const pgio = $('pgio');
    if (!pgio || $('v26IoGotoPgfWrap')) return;
    const wrap = document.createElement('div');
    wrap.id = 'v26IoGotoPgfWrap';
    wrap.style.cssText = 'background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:10px 14px;margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap';
    wrap.innerHTML =
      '<span style="font-size:12.5px;color:#1e3a8a;font-weight:600">💡 לידיעתכם: גודל הדף, השוליים וצורת העימוד נמצאים בתוך הגלריה בקטגוריית «צורת הדף».</span>' +
      '<button type="button" class="btn primary" id="v26IoGotoPgf">מעבר אל גלריה ← צורת הדף</button>';
    const box = pgio.querySelector('.io-card') || pgio.firstElementChild || pgio;
    box.appendChild(wrap);

    if ($('v26IoGotoPgf')) {
      $('v26IoGotoPgf').onclick = () => {
        const ioEl = $('pgio');
        if (ioEl) ioEl.hidden = true;
        if (typeof showView === 'function') showView('edit');
        if (typeof window.openGallery === 'function') {
          window.openGallery('pgf');
        } else {
          const galBtn = $('galbtn');
          if (galBtn) galBtn.click();
          if (typeof window.galShow === 'function') window.galShow('pgf');
        }
        setTimeout(() => {
          const pgfTab = document.querySelector('#galtabs .gtab[data-id="pgf"]');
          if (pgfTab) pgfTab.click();
          const pane = document.querySelector('#galpanes .gpane[data-id="pgf"]');
          if (pane) {
            pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
            const grp = pane.querySelector('.grp');
            if (grp) {
              grp.classList.remove('hlx');
              void grp.offsetWidth;
              grp.classList.add('hlx');
              setTimeout(() => grp.classList.remove('hlx'), 1600);
            }
          }
        }, 40);
      };
    }
  }

  // ============================================================================
  // ITEM 25: Warning banner at the top of Gallery -> Themes (גלריה ← ערכות נושא)
  // ============================================================================
  function addThemesWarningBanner() {
    const thPane = $('v20ThPane') || document.querySelector('#galpanes .gpane[data-id="themes"]');
    if (!thPane || $('v26ThemesWarnBanner')) return;
    const banner = document.createElement('div');
    banner.id = 'v26ThemesWarnBanner';
    banner.innerHTML = '⚠️ <span>אזהרה! קטגוריה זו אינה נצרכת לעיצוב הספר ואפשר לדלג עליה.</span>';
    thPane.insertBefore(banner, thPane.firstChild);
  }

  // ============================================================================
  // ITEM 9: Comprehensive Option Search (#osrch) indexing across all controls
  // ============================================================================
  function enhanceOptionSearch() {
    const inp = $('osrch');
    const pop = $('ospop');
    if (!inp || !pop || inp.dataset.v26Enhanced === '1') return;
    inp.dataset.v26Enhanced = '1';

    const EXTRA_SEARCH_ITEMS = [
      { t: 'טבלה — הוספת טבלה ועיצוב טבלאות', w: 'סרגל כתיבה ← טבלה', k: 'טבלה טבלאות תא תאים שורה עמודה מיזוג פיצול גבולות הצללה מיון סכום צבע', run: () => { const b = $('v26TblOpenBtn'); if (b) b.click(); } },
      { t: 'זיהוי כותרות אוטומטי (כותרת 1, 2, 3)', w: 'אפשרויות נוספות ← זיהוי כותרות', k: 'זיהוי כותרות אוטומטי סריקה פרקים סימנים סעיפים', run: () => { const x = $('v25ExtraBar'); if (x) x.hidden = false; const b = $('autoH'); if (b) { b.scrollIntoView({ behavior: 'smooth', block: 'center' }); b.focus(); } } },
      { t: 'צבע גופן (צבע טקסט למילים או לפסקה)', w: 'סרגל כתיבה ← צבע גופן', k: 'צבע גופן צבע אותיות צבע טקסט צביעה', run: () => { const c = $('v26TbColor'); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.focus(); } } },
      { t: 'תיבה מוכנה (הוספת תיבה ממוסגרת)', w: 'סרגל כתיבה ← תיבה מוכנה', k: 'תיבה מוכנה מסגרת תיבת טקסט', run: () => { const b = $('v2box'); if (b) { b.scrollIntoView({ behavior: 'smooth', block: 'center' }); b.focus(); } } },
      { t: 'שער חלק אוטומטי לפני כל כותרת 1', w: 'גלריה ← כותרות 1, 2, 3', k: 'שער חלק אוטומטי לפני כותרת 1 חוצץ פרקים', run: () => { if (typeof window.openGallery === 'function') window.openGallery('gal-title'); } },
      { t: 'עיטור קבוע מעל כותרות 1, 2, 3', w: 'גלריה ← כותרות 1, 2, 3', k: 'עיטור קבוע מעל כותרת סלסול יהלום בראש עמוד מחיקת עיטור', run: () => { if (typeof window.openGallery === 'function') window.openGallery('gal-title'); } },
      { t: 'כותרת עליונה — שלב 1: סוג כותרת עליונה (כבוי / ללא פס / עם פס)', w: 'גלריה ← כותרת עליונה', k: 'כותרת עליונה סוג כותרת כבוי ללא פס עם פס מפוצל רגיל', run: () => { if (typeof window.openGallery === 'function') window.openGallery('gal-hdr-type'); } },
      { t: 'כותרת עליונה — שלב 2: סגנון הקו, לוגו דו-שורתי, מבנה ותמונה לכותרת', w: 'גלריה ← כותרת עליונה', k: 'כותרת עליונה קו צבע הקו עובי הקו רווח בין המילים לקו קו דק קו עבה קו כפול קו מנוקד מסגרת מעוגלת לוגו דו-שורתי מפוצל רגיל ייבוא תמונה', run: () => { if (typeof window.openGallery === 'function') window.openGallery('gal-hdr-bar'); } },
      { t: 'כותרת עליונה — שלבים 3–6: מה מופיע, מספר עמוד, מיקום, גופן, צבע והדגשה', w: 'גלריה ← כותרת עליונה', k: 'כותרת עליונה מספר עמוד שם ספר שם פרק מפריד סדר הצגה מיקום גופן צבע הדגשה', run: () => { if (typeof window.openGallery === 'function') window.openGallery('gal-hdr-content'); } },
      { t: 'ייבוא תמונה אחרת למסגרת ההקדמה', w: 'גלריה ← הקדמה', k: 'הקדמה מסגרת תמונה ייבוא מסגרת להקדמה', run: () => { if (typeof window.openGallery === 'function') window.openGallery('pf'); } },
      { t: 'צורת הדף — גודל דף, שוליים ומסגרות עמוד', w: 'גלריה ← צורת הדף', k: 'צורת הדף גודל עמוד שוליים מסגרת עמוד', run: () => { if (typeof window.openGallery === 'function') window.openGallery('gal-marg'); } }
    ];

    inp.addEventListener('input', () => {
      const q = (inp.value || '').trim().toLowerCase();
      if (!q) return;
      const matches = EXTRA_SEARCH_ITEMS.filter((it) =>
        it.t.toLowerCase().includes(q) || it.k.toLowerCase().includes(q) || it.w.toLowerCase().includes(q)
      );
      if (!matches.length) return;
      setTimeout(() => {
        pop.hidden = false;
        matches.forEach((m) => {
          if ([...pop.querySelectorAll('.osi-t')].some((el) => el.textContent === m.t)) return;
          const d = document.createElement('div');
          d.className = 'osi';
          d.innerHTML = '<div><div class="osi-t">' + m.t + '</div><div class="osi-w">' + m.w + '</div></div><span class="osi-k">פתח</span>';
          d.onmousedown = (e) => {
            e.preventDefault();
            pop.hidden = true;
            m.run();
          };
          pop.insertBefore(d, pop.firstChild);
        });
      }, 10);
    });
  }

  // ============================================================================
  // FOLLOW-UP #5 + #9 (Part 1.1): Master Toggle Switches at top of Gallery Tabs
  //   - cov tab gets 3 separate switches: שער הספר (S.cv), עמוד פרטים (S.pg), שער חלק (S.divOn)
  //     with the #wi Word-export note right underneath (replacing the 3 old checkboxes).
  // ============================================================================
  const V27_TAB_TOGGLES = [
    {
      id: 'hk',
      title: 'הצגת עמודי הסכמות',
      sub: 'עמודי הסכמות רבנים לפני תוכן העניינים (הטקסט והתמונות נשמרים בכיבוי)',
      isOn: () => S.hkOn !== false,
      setOn: (on) => {
        S.hkOn = !!on;
        if (on && (!Array.isArray(S.hk) || !S.hk.length)) {
          S.hk = [{ st: 's1', mode: 'text', f: {}, v: 2 }];
        }
        try { if (typeof window.hkUI === 'function') window.hkUI(); } catch (_) {}
      }
    },
    {
      id: 'ded',
      title: 'הצגת עמודי הקדשה והנצחה',
      sub: 'עמודי הקדשה, לעילוי נשמת, לרפואה ולהצלחה אחרי ההסכמות',
      isOn: () => S.dd !== false && (typeof ddCount === 'function' ? ddCount() > 0 : !!S.dd),
      setOn: (on) => {
        if (!on) {
          S.dd = false;
          if (!S.ddn || +S.ddn < 1) S.ddn = 1;
        } else {
          S.dd = true;
          S.ddn = Math.max(1, +S.ddn || 1);
          for (let p = 0; p < S.ddn; p++) {
            const ck = p ? ('cz_' + p) : 'cz';
            const dk = p ? ('dt_' + p) : 'dt';
            if (!(S[ck] && S[ck].trim()) && typeof DEF_CZ !== 'undefined') S[ck] = DEF_CZ;
            if (S[dk] === undefined) S[dk] = S.dt || 'הקדשה';
          }
        }
        try {
          if ($('dd')) $('dd').checked = !!S.dd;
          if ($('ddn') && typeof ddCount === 'function') $('ddn').value = String(ddCount());
          if (typeof window.ddUI === 'function') window.ddUI();
        } catch (_) {}
      }
    },
    {
      id: 'pf',
      title: 'הצגת עמוד הקדמה',
      sub: 'הקדמת המחבר לפני תוכן העניינים (הטקסט נשמר בכיבוי)',
      isOn: () => !!(S.pf && S.pf.on),
      setOn: (on) => {
        if (!S.pf || typeof S.pf !== 'object') S.pf = { on: false };
        S.pf.on = !!on;
        try { if (typeof window.pfInvalidate === 'function') window.pfInvalidate(); } catch (_) {}
        const pfPane = document.querySelector('#galpanes .gpane[data-id="pf"]');
        if (pfPane) {
          pfPane.querySelectorAll('[data-pfc]').forEach((c) => {
            c.classList.toggle('sel', (c.getAttribute('data-pfc') === '1') === !!on);
          });
          const pfn = pfPane.querySelector('#pfn');
          if (pfn) pfn.disabled = !on;
        }
      }
    },
    {
      id: 'toc',
      title: 'הצגת תוכן עניינים',
      sub: 'הוספת תוכן עניינים אוטומטי בתחילת הספר',
      isOn: () => !!S.toc,
      setOn: (on) => {
        S.toc = !!on;
        if ($('toc')) $('toc').checked = !!on;
      }
    },
    {
      id: 'hdr',
      title: 'הצגת כותרת עליונה ומספר עמוד',
      sub: 'ראש עמוד רץ ומספור עמודים בכל עמודי הספר',
      isOn: () => S.hs !== 'no',
      setOn: (on) => {
        if (!on) {
          if (S.hs && S.hs !== 'no') S._prevHs = S.hs;
          const prevLine = getActiveLineId(S);
          if (prevLine !== 'none' && RH_LINE_VALID.has(prevLine)) S.rhLastLine = prevLine;
          S.hs = 'no';
        } else {
          S.hs = (S._prevHs && S._prevHs !== 'no') ? S._prevHs : 'rh';
          if (S.hs === 'rh' && (!S.rhBarStyle || S.rhBarStyle === '')) {
            S.rhBarStyle = (S.rhLastLine && RH_LINE_VALID.has(S.rhLastLine)) ? S.rhLastLine : 'thin';
          }
        }
        if ($('hs')) $('hs').value = S.hs;
        if (typeof window.__v26SyncRhPaneUi === 'function') window.__v26SyncRhPaneUi();
      }
    },
    {
      id: 'fn',
      title: 'הצגת הערות שוליים בספר',
      sub: 'הצגת מספרי ההפניה בטקסט ואזור ההערות בתחתית העמודים (ההערות נשמרות בכיבוי)',
      isOn: () => S.fnOn !== false,
      setOn: (on) => {
        S.fnOn = !!on;
        document.body.classList.toggle('v27-fn-off', !on);
      }
    }
  ];

  function syncGalleryMasterToggles() {
    if (typeof S === 'undefined' || !S) return;
    if (S.divOn === undefined) S.divOn = true;
    if (S.fnOn === undefined) S.fnOn = true;
    if ($('cv')) $('cv').checked = !!S.cv;
    if ($('pg')) $('pg').checked = !!S.pg;
    if ($('divOn')) $('divOn').checked = S.divOn !== false;
    document.body.classList.toggle('v27-fn-off', S.fnOn === false);

    // Part 1.1: Sync the 3 separate cover switches (שער הספר, עמוד פרטים, שער חלק)
    const covItems = [
      { id: 'v29SwCovCv', stId: 'v29StCovCv', on: !!S.cv },
      { id: 'v29SwCovPg', stId: 'v29StCovPg', on: !!S.pg },
      { id: 'v29SwCovDiv', stId: 'v29StCovDiv', on: S.divOn !== false }
    ];
    covItems.forEach(({ id, stId, on }) => {
      const inp = $(id);
      if (inp && inp.checked !== on) inp.checked = on;
      const st = $(stId);
      if (st) st.textContent = on ? 'פעיל' : 'כבוי';
      const card = inp && inp.closest('.v29-cov-sw-item');
      if (card) card.classList.toggle('off', !on);
    });

    V27_TAB_TOGGLES.forEach((cfg) => {
      const pane = document.querySelector('#galpanes .gpane[data-id="' + cfg.id + '"]');
      if (!pane) return;
      const bar = pane.querySelector('.v27-top[data-v27-pane="' + cfg.id + '"]');
      if (!bar) return;
      const on = !!cfg.isOn();
      const inp = bar.querySelector('input[type="checkbox"]');
      const st = bar.querySelector('.v27-st');
      if (inp && inp.checked !== on) inp.checked = on;
      if (st) st.textContent = on ? 'פעיל' : 'כבוי';
      bar.classList.toggle('off', !on);
      const gwrap = pane.querySelector('.gwrap');
      if (gwrap) gwrap.classList.toggle('v27-off', !on);
    });
  }
  window.__v27SyncGalleryToggles = syncGalleryMasterToggles;

  function initGalleryMasterToggles() {
    // 1. Part 1.1: In cov tab, replace the 3 old checkboxes (#cv, #pg, #divOn) with 3 separate switches + #wi note underneath
    const covPane = document.querySelector('#galpanes .gpane[data-id="cov"]');
    if (covPane) {
      // Remove any legacy single master toggle on cov if present
      const legacyCovTop = covPane.querySelector('.v27-top[data-v27-pane="cov"]');
      if (legacyCovTop) legacyCovTop.remove();

      // Hide legacy checkbox group ("מה להציג בתחילת הספר") while keeping hidden inputs for backward compat
      const legacySwGrp = $('v29LegacyCovSw') || ($('cv') && $('cv').closest('.grp'));
      if (legacySwGrp) legacySwGrp.style.display = 'none';

      // Keep hidden #divOn input in DOM if legacy code queries it
      if (!$('divOn') && legacySwGrp) {
        const hidDiv = document.createElement('input');
        hidDiv.type = 'checkbox';
        hidDiv.id = 'divOn';
        hidDiv.checked = S.divOn !== false;
        hidDiv.hidden = true;
        legacySwGrp.appendChild(hidDiv);
      }

      if (!$('v29CovTogglesWrap')) {
        const wrap = document.createElement('div');
        wrap.id = 'v29CovTogglesWrap';
        wrap.className = 'v29-cov-toggles-wrap';
        wrap.innerHTML =
          '<div class="v29-cov-toggles">' +
            '<div class="v29-cov-sw-item">' +
              '<div class="v29-cov-sw-txt"><b>שער הספר</b><small>עמוד שער בתחילת הספר</small></div>' +
              '<div class="v29-cov-sw-ctrl"><span class="v27-st" id="v29StCovCv">פעיל</span><label class="v27-sw"><input type="checkbox" role="switch" id="v29SwCovCv" checked><i></i></label></div>' +
            '</div>' +
            '<div class="v29-cov-sw-item">' +
              '<div class="v29-cov-sw-txt"><b>עמוד פרטים</b><small>עמוד זכויות יוצרים ומהדורה אחרי השער</small></div>' +
              '<div class="v29-cov-sw-ctrl"><span class="v27-st" id="v29StCovPg">פעיל</span><label class="v27-sw"><input type="checkbox" role="switch" id="v29SwCovPg" checked><i></i></label></div>' +
            '</div>' +
            '<div class="v29-cov-sw-item">' +
              '<div class="v29-cov-sw-txt"><b>שער חלק</b><small>עמודי פתיחה לחלקי הספר</small></div>' +
              '<div class="v29-cov-sw-ctrl"><span class="v27-st" id="v29StCovDiv">פעיל</span><label class="v27-sw"><input type="checkbox" role="switch" id="v29SwCovDiv" checked><i></i></label></div>' +
            '</div>' +
          '</div>' +
          '<div class="v29-cov-wi-row" id="v29CovWiRow"></div>';

        const gwrap = covPane.querySelector('.gwrap');
        const gtip = covPane.querySelector('.gtip');
        const gdesc = covPane.querySelector('.gdesc');
        if (gwrap) covPane.insertBefore(wrap, gwrap);
        else if (gtip && gtip.nextSibling) covPane.insertBefore(wrap, gtip.nextSibling);
        else if (gdesc && gdesc.nextSibling) covPane.insertBefore(wrap, gdesc.nextSibling);
        else covPane.appendChild(wrap);

        // Move #wi label ("בשמירה ל-Word: שער, עמוד פרטים, הקדשה ושערי חלק כתמונה זהה לתצוגה") right under the 3 switches
        const wiEl = $('wi');
        const wiLab = wiEl && wiEl.closest('label');
        const wiRow = wrap.querySelector('#v29CovWiRow');
        if (wiLab && wiRow) {
          wiLab.style.margin = '0';
          wiRow.appendChild(wiLab);
        }

        const bindCovSwitch = (swId, applyFn) => {
          const el = $(swId);
          if (!el) return;
          el.addEventListener('change', () => {
            if (typeof commit === 'function') commit();
            applyFn(!!el.checked);
            S.covOn = !!(S.cv || S.pg || (S.divOn !== false));
            if (S.covOn) S._prevCov = { cv: !!S.cv, pg: !!S.pg, divOn: S.divOn !== false };
            try { if (typeof applyLook === 'function') applyLook(); } catch (_) {}
            try { if (typeof setUI === 'function') setUI(); } catch (_) {}
            syncGalleryMasterToggles();
            if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
            else if (typeof render === 'function') render();
            if (typeof sched === 'function') sched();
            if (typeof commit === 'function') commit();
          });
        };

        bindCovSwitch('v29SwCovCv', (on) => { S.cv = on; if ($('cv')) $('cv').checked = on; });
        bindCovSwitch('v29SwCovPg', (on) => { S.pg = on; if ($('pg')) $('pg').checked = on; });
        bindCovSwitch('v29SwCovDiv', (on) => { S.divOn = on; if ($('divOn')) $('divOn').checked = on; });
      }
    }

    // 2. Insert .v27-top bar at the top of each of the 6 single-master-toggle gallery tabs
    V27_TAB_TOGGLES.forEach((cfg) => {
      const pane = document.querySelector('#galpanes .gpane[data-id="' + cfg.id + '"]');
      if (!pane) return;
      if (!pane.querySelector('.v27-top[data-v27-pane="' + cfg.id + '"]')) {
        const bar = document.createElement('div');
        bar.className = 'v27-top';
        bar.setAttribute('data-v27-pane', cfg.id);
        bar.innerHTML =
          '<b>' + cfg.title + '<small>' + cfg.sub + '</small></b>' +
          '<span class="v27-st">פעיל</span>' +
          '<label class="v27-sw"><input type="checkbox" role="switch" id="v27Sw_' + cfg.id + '" checked><i></i></label>';
        const gwrap = pane.querySelector('.gwrap');
        const gtip = pane.querySelector('.gtip');
        const gdesc = pane.querySelector('.gdesc');
        if (gwrap) {
          pane.insertBefore(bar, gwrap);
        } else if (gtip && gtip.nextSibling) {
          pane.insertBefore(bar, gtip.nextSibling);
        } else if (gdesc && gdesc.nextSibling) {
          pane.insertBefore(bar, gdesc.nextSibling);
        } else {
          pane.appendChild(bar);
        }

        const inp = bar.querySelector('input[type="checkbox"]');
        if (inp) {
          inp.addEventListener('change', () => {
            if (typeof commit === 'function') commit();
            cfg.setOn(!!inp.checked);
            try { if (typeof applyLook === 'function') applyLook(); } catch (_) {}
            try { if (typeof setUI === 'function') setUI(); } catch (_) {}
            try { if (typeof syncV10 === 'function') syncV10(); } catch (_) {}
            syncGalleryMasterToggles();
            if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
            else if (typeof render === 'function') render();
            if (typeof sched === 'function') sched();
            if (typeof commit === 'function') commit();
          });
        }
      }
    });

    // Hook #toc checkbox so changing #toc inside #gtoc also updates the master toggle
    const tocChk = $('toc');
    if (tocChk && !tocChk.dataset.v27TocHook) {
      tocChk.dataset.v27TocHook = '1';
      tocChk.addEventListener('change', () => setTimeout(syncGalleryMasterToggles, 10));
    }

    syncGalleryMasterToggles();
  }

  // =========================================================================
  // FOLLOW-UP #7 — MODULAR TABLE OF CONTENTS + PRESET SHORTCUTS + LIVE PREVIEWS
  // =========================================================================
  const V27_TOC_SAMPLE_ENTRIES = [
    { text: 'פרק א: הלכות שבת', kind: 'title', idx: 0 },
    { text: 'דיני הדלקת נרות', kind: 'sub', idx: 1 },
    { text: 'זמן קבלת שבת', kind: 'h3', idx: 2 },
    { text: 'פרק ב: הלכות קידוש', kind: 'title', idx: 3 },
    { text: 'קידוש במקום סעודה', kind: 'sub', idx: 4 },
    { text: 'דין יין ופת', kind: 'h3', idx: 5 }
  ];

  const V27_TOC_PRESETS = [
    {
      id: 'classic',
      title: 'א. מדורג קלאסי',
      sub: 'רשימה מדורגת עם נקודות מובילות',
      opts: { tocLayout: 'list', tocDetail: 'all', tocPgStyle: 'dots', tocHeadAlign: 'right', tocI: true }
    },
    {
      id: 'torah',
      title: 'ב. מפורט תורני',
      sub: 'פרק ממורכז (עמ׳ ה׳) ותתי-נושאים מיושרים ברצף עם ❖',
      opts: { tocLayout: 'chap', tocDetail: 'all', tocHeadAlign: 'center', tocPgStyle: 'paren', tocSubAlign: 'justify', tocS: '❖' }
    },
    {
      id: 'fancy',
      title: 'ג. ממורכז מפואר',
      sub: 'פרק ותתי-נושאים ממורכזים עם עיטור ❧',
      opts: { tocLayout: 'chap', tocDetail: 'all', tocHeadAlign: 'center', tocPgStyle: 'paren', tocSubAlign: 'center', tocS: '❧' }
    },
    {
      id: 'cols2',
      title: 'ד. דו-טורי',
      sub: 'שני טורים שווים עם נקודות מובילות',
      opts: { tocLayout: 'cols2', tocDetail: '12', tocPgStyle: 'dots', tocHeadAlign: 'right', tocColRule: true }
    },
    {
      id: 'flow',
      title: 'ה. ברצף',
      sub: 'הכול בפסקה רציפה אחת עם (עמ׳ ה׳) וסימן ❖',
      opts: { tocLayout: 'flow', tocDetail: '12', tocPgStyle: 'paren', tocSubAlign: 'justify', tocS: '❖' }
    }
  ];

  const V27_TOC_SEP_SYMBOLS = [
    { v: '❖', lbl: 'עיטור' },
    { v: '❧', lbl: 'עלה' },
    { v: '◇', lbl: 'מעוין' },
    { v: '•', lbl: 'נקודה' },
    { v: '*', lbl: 'כוכבית' },
    { v: '|', lbl: 'קו אנכי' },
    { v: '─', lbl: 'קו אופקי' }
  ];

  function renderTocMiniPreviewHtml(overrideOpts) {
    if (typeof tocBody !== 'function') return '';
    const merged = Object.assign({}, S, overrideOpts || {}, { filterByDetail: true });
    const rawHtml = tocBody(V27_TOC_SAMPLE_ENTRIES, merged);
    const wrap = document.createElement('div');
    wrap.innerHTML = rawHtml;
    const nums = [1, 3, 5, 9, 12, 15];
    wrap.querySelectorAll('[data-toc-i]').forEach((el, idx) => {
      const n = nums[idx % nums.length];
      el.textContent = typeof label === 'function' ? label(n) : String(n);
    });
    return wrap.innerHTML;
  }

  function buildModularTocGalleryPane() {
    const pane = document.querySelector('#galpanes .gpane[data-id="toc"]');
    if (!pane) return;
    const gctl = pane.querySelector('.gctl');
    if (!gctl) return;

    // Wrap refreshTocPrev once so the sticky preview and all card mini-previews always use tocBody()
    if (typeof window.refreshTocPrev === 'function' && !window.refreshTocPrev.__v27Wrapped) {
      window.refreshTocPrev = function() {
        const a = document.querySelector('.gpane[data-id="toc"] .gprev');
        if (a && a.closest('.gpane.on')) {
          const cl = { 's-title': 'title', 's-sub': 'sub', 's-h3': 'h3' };
          let es = [...ed.querySelectorAll('p.s-title,p.s-sub,p.s-h3')]
            .map((p, i) => ({ text: p.textContent.trim(), kind: cl[[...p.classList].find(c => cl[c])], idx: i }))
            .filter(e => e.text);
          const hasSub = es.some(e => e.kind === 'sub' || e.kind === 'h3');
          if (es.length < 3 || !hasSub) {
            es = V27_TOC_SAMPLE_ENTRIES.slice();
          }
          const filtered = es.filter(e => tocOK(e, S)).slice(0, 12);
          a.innerHTML =
            '<h4>דוגמה חיה</h4>' +
            '<div class="tocprev">' +
              '<h2 style="text-align:center;font-size:1.1em;margin:0 0 6px">' + esc(S.tocT || 'תוכן עניינים') + '</h2>' +
              tocBody(filtered.length ? filtered : V27_TOC_SAMPLE_ENTRIES.slice(0, 2)) +
            '</div>' +
            '<p class="hint" style="margin-top:6px">התצוגה המקדימה נבנית מאותו קוד שמעמד את תוכן העניינים בספר.</p>';
          let n = 0;
          a.querySelectorAll('[data-toc-i]').forEach((el) => {
            n += 1 + Math.floor(n / 2);
            el.textContent = typeof label === 'function' ? label(n) : String(n);
          });
        }
        if (typeof window.__v27RenderTocMiniPreviews === 'function') {
          window.__v27RenderTocMiniPreviews();
        }
      };
      window.refreshTocPrev.__v27Wrapped = true;
    }

    if (!$('v27TocModularHost')) {
      const host = document.createElement('div');
      host.id = 'v27TocModularHost';
      host.innerHTML =
        // 1. כותרת התוכן
        '<div class="grp" id="v27TocGrpTitle">' +
          '<h3>כותרת תוכן העניינים</h3>' +
          '<div id="v27TocTitleSlot"></div>' +
        '</div>' +

        // 2. שילובים מוכנים
        '<div class="grp" id="v27TocGrpPresets">' +
          '<h3>שילובים מוכנים — נקודת פתיחה מהירה</h3>' +
          '<p class="hint" style="margin-top:0">לחיצה על כרטיס קובעת את האפשרויות המתאימות למטה. אחרי הבחירה אפשר לשנות כל אפשרות בנפרד.</p>' +
          '<div class="v27-toc-preset-grid" id="v27TocPresetGrid">' +
            V27_TOC_PRESETS.map(p =>
              '<button type="button" class="v27-toc-card" data-toc-preset="' + p.id + '">' +
                '<div>' +
                  '<div class="v27-toc-card-hd"><span>' + p.title + '</span><span class="v27-toc-badge">✓ נבחר</span></div>' +
                  '<div class="v27-toc-card-sub">' + p.sub + '</div>' +
                '</div>' +
                '<div class="v27-toc-mini" data-toc-mini-preset="' + p.id + '"></div>' +
              '</button>'
            ).join('') +
          '</div>' +
        '</div>' +

        // 3. מבנה ופירוט
        '<div class="grp" id="v27TocGrpStruct">' +
          '<h3>מבנה ופירוט</h3>' +
          '<div class="v27-toc-sec-lbl"><span>1. מבנה תוכן העניינים</span></div>' +
          '<div class="v27-toc-opt-grid" id="v27TocLayoutGrid">' +
            [
              ['list', 'רשימה (שורה לכל פריט)', 'כל כותרת וכותרת משנה בשורה נפרדת'],
              ['chap', 'פרק + תתי-נושאים ברצף', 'כל כותרת 1 בשורה משלה, ותתי-הנושאים בפסקה מתחתיה'],
              ['flow', 'הכול ברצף בפסקה אחת', 'כל הכותרות ברצף עם סימן הפרדה ביניהן'],
              ['cols2', 'דו-טורי', 'שני טורים שווים לחיסכון במקום']
            ].map(([val, t, sub]) =>
              '<button type="button" class="v27-toc-card" data-toc-opt="tocLayout" data-toc-val="' + val + '">' +
                '<div>' +
                  '<div class="v27-toc-card-hd"><span>' + t + '</span><span class="v27-toc-badge">✓ נבחר</span></div>' +
                  '<div class="v27-toc-card-sub">' + sub + '</div>' +
                '</div>' +
                '<div class="v27-toc-mini" data-toc-mini-opt="tocLayout" data-toc-mini-val="' + val + '"></div>' +
              '</button>'
            ).join('') +
          '</div>' +
          '<div class="v27-toc-disabled-wrap" id="v27TocColRuleWrap" style="margin-top:8px">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
              '<label class="chk" style="margin:0"><input type="checkbox" id="v27TocColRule" checked> קו מפריד דק בין שני הטורים</label>' +
              '<span class="v27-toc-note">פעיל במבנה «דו-טורי»</span>' +
            '</div>' +
          '</div>' +
          '<div class="v27-toc-sec-lbl" style="margin-top:12px"><span>2. רמת פירוט</span></div>' +
          '<div class="v27-toc-opt-grid cols3" id="v27TocDetailGrid">' +
            [
              ['all', 'מפורט', 'כותרות 1, 2 ו-3'],
              ['12', 'מקוצר', 'כותרות 1 ו-2 בלבד'],
              ['1', 'ראשי פרקים בלבד', 'רק כותרות 1']
            ].map(([val, t, sub]) =>
              '<button type="button" class="v27-toc-card" data-toc-opt="tocDetail" data-toc-val="' + val + '">' +
                '<div class="v27-toc-card-hd"><span>' + t + '</span><span class="v27-toc-badge">✓ נבחר</span></div>' +
                '<div class="v27-toc-card-sub" style="margin-bottom:0">' + sub + '</div>' +
              '</button>'
            ).join('') +
          '</div>' +
          '<div id="v27TocTkSlot" style="margin-top:8px"></div>' +
        '</div>' +

        // 4. יישור
        '<div class="grp" id="v27TocGrpAlign">' +
          '<h3>יישור</h3>' +
          '<div class="v27-toc-sec-lbl"><span>3. יישור כותרת הפרק</span></div>' +
          '<div class="v27-toc-opt-grid cols3" id="v27TocHeadAlignGrid">' +
            [
              ['right', 'ימין', 'ברירת מחדל ברשימה'],
              ['center', 'מרכז', 'כותרת הפרק במרכז השורה'],
              ['justify', 'מיושר לשני הצדדים', 'פריסה מלאה לימין ולשמאל']
            ].map(([val, t, sub]) =>
              '<button type="button" class="v27-toc-card" data-toc-opt="tocHeadAlign" data-toc-val="' + val + '">' +
                '<div>' +
                  '<div class="v27-toc-card-hd"><span>' + t + '</span><span class="v27-toc-badge">✓ נבחר</span></div>' +
                  '<div class="v27-toc-card-sub">' + sub + '</div>' +
                '</div>' +
                '<div class="v27-toc-mini" data-toc-mini-opt="tocHeadAlign" data-toc-mini-val="' + val + '"></div>' +
              '</button>'
            ).join('') +
          '</div>' +
          '<div class="v27-toc-disabled-wrap" id="v27TocSubAlignWrap" style="margin-top:10px">' +
            '<div class="v27-toc-sec-lbl">' +
              '<span>4. יישור תתי-הנושאים</span>' +
              '<span class="v27-toc-note">פעיל במבנה «פרק + תתי-נושאים ברצף» או «הכול ברצף»</span>' +
            '</div>' +
            '<div class="v27-toc-opt-grid cols3" id="v27TocSubAlignGrid">' +
              [
                ['right', 'ימין', 'מיושר לימין בלבד'],
                ['center', 'מרכז', 'כל שורת תתי-הנושאים ממורכזת'],
                ['justify', 'מיושר לשני הצדדים', 'בלוק מלא לימין ולשמאל']
              ].map(([val, t, sub]) =>
                '<button type="button" class="v27-toc-card" data-toc-opt="tocSubAlign" data-toc-val="' + val + '">' +
                  '<div>' +
                    '<div class="v27-toc-card-hd"><span>' + t + '</span><span class="v27-toc-badge">✓ נבחר</span></div>' +
                    '<div class="v27-toc-card-sub">' + sub + '</div>' +
                  '</div>' +
                  '<div class="v27-toc-mini" data-toc-mini-opt="tocSubAlign" data-toc-mini-val="' + val + '"></div>' +
                '</button>'
              ).join('') +
            '</div>' +
          '</div>' +
        '</div>' +

        // 5. מספר העמוד וסימן ההפרדה
        '<div class="grp" id="v27TocGrpPgSep">' +
          '<h3>מספר העמוד וסימן ההפרדה</h3>' +
          '<div class="v27-toc-sec-lbl"><span>5. צורת מספר העמוד בפרק</span></div>' +
          '<div class="v27-toc-opt-grid" id="v27TocPgStyleGrid">' +
            [
              ['dots', 'נקודות מובילות עד המספר', 'שורת נקודות בין הכותרת למספר העמוד'],
              ['paren', 'בסוגריים אחרי הכותרת (עמ׳ ה׳)', 'צמוד לכותרת הפרק בסוגריים'],
              ['side', 'בלי נקודות, מספר בצד', 'מספר העמוד בקצה השורה ללא נקודות'],
              ['none', 'בלי מספר', 'ללא הצגת מספרי עמודים בתוכן']
            ].map(([val, t, sub]) =>
              '<button type="button" class="v27-toc-card" data-toc-opt="tocPgStyle" data-toc-val="' + val + '">' +
                '<div>' +
                  '<div class="v27-toc-card-hd"><span>' + t + '</span><span class="v27-toc-badge">✓ נבחר</span></div>' +
                  '<div class="v27-toc-card-sub">' + sub + '</div>' +
                '</div>' +
                '<div class="v27-toc-mini" data-toc-mini-opt="tocPgStyle" data-toc-mini-val="' + val + '"></div>' +
              '</button>'
            ).join('') +
          '</div>' +
          '<div class="v27-toc-disabled-wrap" id="v27TocSideNoteWrap" style="margin-top:4px">' +
            '<span class="v27-toc-note">במבנה «הכול ברצף» המספר מופיע צמוד לכותרת</span>' +
          '</div>' +

          '<div class="v27-toc-disabled-wrap" id="v27TocSepWrap" style="margin-top:12px">' +
            '<div class="v27-toc-sec-lbl">' +
              '<span>6. סימן ההפרדה בין תתי-הנושאים</span>' +
              '<span class="v27-toc-note">פעיל במבנה «פרק + תתי-נושאים ברצף» או «הכול ברצף»</span>' +
            '</div>' +
            '<div id="v27TocSepInteractive">' +
              '<div class="v27-toc-sep-chips" id="v27TocSepChips">' +
                V27_TOC_SEP_SYMBOLS.map(s =>
                  '<button type="button" class="v27-toc-sep-chip" data-toc-sep="' + esc(s.v) + '"><span>' + esc(s.v) + '</span><small>' + s.lbl + '</small></button>'
                ).join('') +
              '</div>' +
              '<div class="frow" style="margin-top:8px;align-items:end;gap:10px;flex-wrap:wrap">' +
                '<label class="f" style="min-width:140px;flex:1">סימן מותאם אישית<input type="text" id="v27TocSepCustom" dir="rtl" maxlength="8" placeholder="למשל: ❖ או •"></label>' +
                '<label class="f" style="min-width:110px">7. צבע העיטור<div style="display:flex;align-items:center;gap:6px"><input type="color" id="v27TocSepColor" value="#334155" style="width:36px;height:30px;padding:0;border:1px solid #cbd5e1;border-radius:6px"><button type="button" class="btn" id="v27TocSepColorRst" style="padding:4px 8px;font-size:11.5px">↺ צבע רגיל</button></div></label>' +
                '<label class="f" style="width:115px">גודל העיטור (נק׳)<input type="number" id="v27TocSepSize" min="6" max="28" step="0.5" placeholder="רגיל"></label>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="v27-toc-sec-lbl" style="margin-top:12px"><span>הזחה של תתי-כותרות</span></div>' +
          '<div id="v27TocIndentSlot"></div>' +
        '</div>' +

        // 6. מספר שורות בעמוד ושולי העמוד — סגור כברירת מחדל (.grp.fold)
        '<div class="grp fold" id="v27TocGrpPage">' +
          '<h3>מספר שורות בעמוד ושולי העמוד</h3>' +
          '<div id="v27TocPageSlot"></div>' +
        '</div>' +

        '<div id="v27TocLegacyHidden" hidden></div>';

      gctl.insertBefore(host, gctl.firstChild);

      // Attach fold click handlers to all .grp > h3 inside #v27TocModularHost
      host.querySelectorAll('.grp > h3').forEach((h3) => {
        h3.onclick = () => h3.parentElement.classList.toggle('fold');
      });
    }

    // Move existing controls into their designated slots (safe to run multiple times, e.g. after print-controls.js 120ms timeout)
    const moveEl = (el, slotId) => {
      const slot = $(slotId);
      if (el && slot && !slot.contains(el)) slot.appendChild(el);
    };
    if ($('toct')) moveEl($('toct').closest('label'), 'v27TocTitleSlot');
    if ($('tk1')) {
      const hblk = $('tk1').closest('.hblk');
      if (hblk) moveEl(hblk, 'v27TocTkSlot');
    }
    if ($('tocI')) moveEl($('tocI').closest('label'), 'v27TocIndentSlot');
    if ($('v25TocInd1')) {
      const indGrid = $('v25TocInd1').closest('.grid2');
      if (indGrid) moveEl(indGrid, 'v27TocIndentSlot');
    }
    if ($('tocn')) moveEl($('tocn').closest('label'), 'v27TocPageSlot');
    if ($('tocMt')) {
      const mBlk = $('tocMt').closest('.hblk');
      if (mBlk) moveEl(mBlk, 'v27TocPageSlot');
    }
    if ($('v26TocStartMode')) {
      const startGrid = $('v26TocStartMode').closest('.grid2');
      if (startGrid) moveEl(startGrid, 'v27TocPageSlot');
    }
    if ($('v26TocExcludeBody')) moveEl($('v26TocExcludeBody').closest('label'), 'v27TocPageSlot');

    // Keep legacy #tocf, #tocs, #v25TocDotsChk synced in hidden slot so existing code referencing them works seamlessly
    ['tocf', 'tocs', 'v25TocDotsChk'].forEach((id) => {
      const el = $(id);
      if (el) moveEl(el.closest('label') || el, 'v27TocLegacyHidden');
    });

    // Hide leftover empty legacy wrappers (#gtoc and the old "הזחה" group) once their inputs have moved
    const gtoc = $('gtoc');
    if (gtoc) gtoc.style.display = 'none';
    [...gctl.querySelectorAll(':scope > .grp')].forEach((g) => {
      if (!g.id || !g.id.startsWith('v27TocGrp')) {
        if (!g.querySelector('input,select,textarea')) g.style.display = 'none';
      }
    });

    const renderMiniPreviews = () => {
      const host = $('v27TocModularHost');
      if (!host) return;
      const norm = typeof window.__v27NormalizeTocState === 'function'
        ? window.__v27NormalizeTocState(S)
        : { layout: 'list', detail: 'all', headAlign: 'right', subAlign: 'justify', pgStyle: 'dots', sep: '❖', colRule: true, indent: true };

      // 1. Preset cards mini-previews
      V27_TOC_PRESETS.forEach((p) => {
        const box = host.querySelector('[data-toc-mini-preset="' + p.id + '"]');
        if (box) box.innerHTML = renderTocMiniPreviewHtml(p.opts);
      });

      // 2. Structure option cards mini-previews
      host.querySelectorAll('[data-toc-mini-opt="tocLayout"]').forEach((box) => {
        const val = box.getAttribute('data-toc-mini-val');
        box.innerHTML = renderTocMiniPreviewHtml({ tocLayout: val, tocF: val === 'list' ? '' : val });
      });

      // 3. Chapter heading alignment mini-previews
      host.querySelectorAll('[data-toc-mini-opt="tocHeadAlign"]').forEach((box) => {
        const val = box.getAttribute('data-toc-mini-val');
        box.innerHTML = renderTocMiniPreviewHtml({
          tocLayout: norm.layout === 'flow' ? 'chap' : norm.layout,
          tocHeadAlign: val
        });
      });

      // 4. Sub-topic alignment mini-previews (shown in chap/flow context so user sees the exact effect)
      host.querySelectorAll('[data-toc-mini-opt="tocSubAlign"]').forEach((box) => {
        const val = box.getAttribute('data-toc-mini-val');
        box.innerHTML = renderTocMiniPreviewHtml({
          tocLayout: norm.layout === 'flow' ? 'flow' : 'chap',
          tocSubAlign: val
        });
      });

      // 5. Page number style mini-previews
      host.querySelectorAll('[data-toc-mini-opt="tocPgStyle"]').forEach((box) => {
        const val = box.getAttribute('data-toc-mini-val');
        box.innerHTML = renderTocMiniPreviewHtml({
          tocPgStyle: val,
          tocDots: val === 'dots'
        });
      });
    };
    window.__v27RenderTocMiniPreviews = renderMiniPreviews;

    const syncTocPaneUi = () => {
      const host = $('v27TocModularHost');
      if (!host) return;
      const norm = typeof window.__v27NormalizeTocState === 'function'
        ? window.__v27NormalizeTocState(S)
        : { layout: 'list', detail: 'all', headAlign: 'right', subAlign: 'justify', pgStyle: 'dots', sep: '❖', sepColor: '', sepSize: null, colRule: true, indent: true };

      // Sync legacy inputs without triggering loops
      if ($('tocf')) $('tocf').value = norm.layout === 'chap' ? 'chap' : norm.layout === 'flow' ? 'flow' : '';
      if ($('tocs') && [...$('tocs').options].some(o => o.value === norm.sep)) $('tocs').value = norm.sep;
      if ($('v25TocDotsChk')) $('v25TocDotsChk').checked = norm.pgStyle === 'dots';
      if ($('tk1')) $('tk1').checked = tocKhas('title', S);
      if ($('tk2')) $('tk2').checked = tocKhas('sub', S);
      if ($('tk3')) $('tk3').checked = tocKhas('h3', S);
      if ($('tocI')) $('tocI').checked = norm.indent;
      if ($('v27TocColRule')) $('v27TocColRule').checked = norm.colRule;

      // Sync active state on option cards
      host.querySelectorAll('[data-toc-opt="tocLayout"]').forEach((b) => {
        b.classList.toggle('sel', b.getAttribute('data-toc-val') === norm.layout);
      });
      host.querySelectorAll('[data-toc-opt="tocDetail"]').forEach((b) => {
        b.classList.toggle('sel', b.getAttribute('data-toc-val') === norm.detail);
      });
      host.querySelectorAll('[data-toc-opt="tocHeadAlign"]').forEach((b) => {
        b.classList.toggle('sel', b.getAttribute('data-toc-val') === norm.headAlign);
      });
      host.querySelectorAll('[data-toc-opt="tocSubAlign"]').forEach((b) => {
        b.classList.toggle('sel', b.getAttribute('data-toc-val') === norm.subAlign);
      });
      host.querySelectorAll('[data-toc-opt="tocPgStyle"]').forEach((b) => {
        const val = b.getAttribute('data-toc-val');
        b.classList.toggle('sel', val === norm.pgStyle);
        if (val === 'side') {
          b.classList.toggle('v27-toc-disabled', norm.layout === 'flow');
        }
      });

      // Sync preset cards selection badge (highlighted whenever current settings match that preset)
      V27_TOC_PRESETS.forEach((p) => {
        const card = host.querySelector('[data-toc-preset="' + p.id + '"]');
        if (!card) return;
        const o = p.opts;
        const match =
          (!o.tocLayout || o.tocLayout === norm.layout) &&
          (!o.tocDetail || o.tocDetail === norm.detail) &&
          (!o.tocHeadAlign || o.tocHeadAlign === norm.headAlign) &&
          (!o.tocSubAlign || o.tocSubAlign === norm.subAlign) &&
          (!o.tocPgStyle || o.tocPgStyle === norm.pgStyle) &&
          (!o.tocS || o.tocS === norm.sep);
        card.classList.toggle('sel', match);
      });

      // Sync separator chips & custom input + color + size
      host.querySelectorAll('[data-toc-sep]').forEach((chip) => {
        chip.classList.toggle('sel', chip.getAttribute('data-toc-sep') === norm.sep);
      });
      if ($('v27TocSepCustom') && document.activeElement !== $('v27TocSepCustom')) {
        $('v27TocSepCustom').value = norm.sep;
      }
      if ($('v27TocSepColor') && document.activeElement !== $('v27TocSepColor')) {
        $('v27TocSepColor').value = norm.sepColor || '#334155';
      }
      if ($('v27TocSepSize') && document.activeElement !== $('v27TocSepSize')) {
        $('v27TocSepSize').value = norm.sepSize != null ? String(norm.sepSize) : '';
      }

      // Non-destructive graying out + explanation notes for options irrelevant to current structure
      const hasSubFlow = norm.layout === 'chap' || norm.layout === 'flow';
      const isCols2 = norm.layout === 'cols2';
      if ($('v27TocColRuleWrap')) {
        $('v27TocColRuleWrap').classList.toggle('is-disabled', !isCols2);
        const lbl = $('v27TocColRule') && $('v27TocColRule').closest('label');
        if (lbl) lbl.classList.toggle('v27-toc-disabled', !isCols2);
      }
      if ($('v27TocSubAlignWrap')) {
        $('v27TocSubAlignWrap').classList.toggle('is-disabled', !hasSubFlow);
        if ($('v27TocSubAlignGrid')) $('v27TocSubAlignGrid').classList.toggle('v27-toc-disabled', !hasSubFlow);
      }
      if ($('v27TocSepWrap')) {
        $('v27TocSepWrap').classList.toggle('is-disabled', !hasSubFlow);
        if ($('v27TocSepInteractive')) $('v27TocSepInteractive').classList.toggle('v27-toc-disabled', !hasSubFlow);
      }
      if ($('v27TocSideNoteWrap')) {
        $('v27TocSideNoteWrap').classList.toggle('is-disabled', norm.layout === 'flow');
      }

      renderMiniPreviews();
    };
    window.__v27SyncTocPaneUi = syncTocPaneUi;

    const host = $('v27TocModularHost');
    if (host && !host.dataset.v27Bound) {
      host.dataset.v27Bound = '1';

      const applyTocMutation = (mutator) => {
        if (typeof commit === 'function') commit();
        mutator();
        const norm = window.__v27NormalizeTocState(S);
        S.tocLayout = norm.layout;
        S.tocF = norm.layout === 'chap' ? 'chap' : norm.layout === 'flow' ? 'flow' : norm.layout === 'cols2' ? 'cols2' : '';
        S.tocDots = norm.pgStyle === 'dots';
        if (typeof commit === 'function') commit();
        syncTocPaneUi();
        if (typeof refreshTocPrev === 'function') refreshTocPrev();
        if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
        else if (typeof render === 'function') render();
        if (typeof sched === 'function') sched();
      };

      // Preset card clicks
      host.querySelectorAll('[data-toc-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pid = btn.getAttribute('data-toc-preset');
          const preset = V27_TOC_PRESETS.find(p => p.id === pid);
          if (!preset) return;
          applyTocMutation(() => {
            Object.entries(preset.opts).forEach(([k, v]) => {
              S[k] = v;
            });
            if (preset.opts.tocDetail === 'all') S.tocK = ['title', 'sub', 'h3'];
            else if (preset.opts.tocDetail === '12') S.tocK = ['title', 'sub'];
            else if (preset.opts.tocDetail === '1') S.tocK = ['title'];
          });
        });
      });

      // Individual option card clicks (never mutating unrelated user choices!)
      host.querySelectorAll('[data-toc-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const optKey = btn.getAttribute('data-toc-opt');
          const optVal = btn.getAttribute('data-toc-val');
          applyTocMutation(() => {
            S[optKey] = optVal;
            if (optKey === 'tocDetail') {
              if (optVal === 'all') S.tocK = ['title', 'sub', 'h3'];
              else if (optVal === '12') S.tocK = ['title', 'sub'];
              else if (optVal === '1') S.tocK = ['title'];
            }
          });
        });
      });

      // Column rule checkbox
      if ($('v27TocColRule')) {
        $('v27TocColRule').addEventListener('change', (e) => {
          applyTocMutation(() => {
            S.tocColRule = !!e.target.checked;
          });
        });
      }

      // Separator symbol chips
      host.querySelectorAll('[data-toc-sep]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const sym = chip.getAttribute('data-toc-sep');
          applyTocMutation(() => {
            S.tocS = sym;
          });
        });
      });

      // Custom separator input
      if ($('v27TocSepCustom')) {
        $('v27TocSepCustom').addEventListener('input', (e) => {
          const val = String(e.target.value || '').trim();
          if (!val) return;
          applyTocMutation(() => {
            S.tocS = val;
          });
        });
      }

      // Separator color picker & reset
      if ($('v27TocSepColor')) {
        $('v27TocSepColor').addEventListener('input', (e) => {
          applyTocMutation(() => {
            S.tocSepColor = e.target.value;
          });
        });
      }
      if ($('v27TocSepColorRst')) {
        $('v27TocSepColorRst').addEventListener('click', () => {
          applyTocMutation(() => {
            S.tocSepColor = '';
          });
        });
      }

      // Separator size in points
      if ($('v27TocSepSize')) {
        $('v27TocSepSize').addEventListener('input', (e) => {
          const raw = String(e.target.value || '').trim();
          applyTocMutation(() => {
            S.tocSepSize = raw === '' ? null : Math.max(6, Math.min(28, parseFloat(raw) || 11));
          });
        });
      }
    }

    syncTocPaneUi();
  }

  /* ============================================================================
     V28 — Dual Footnote Series (Type A & Type B), Keyboard Shortcuts Recorder,
     Heading & Footnote CSS Ornaments, Label Styling, and Inline Divider Heading
     ============================================================================ */
  const FN_KEYS_STORAGE_KEY = 'book_editor_user_fn_keys_v1';
  const DEFAULT_FN_KEYS = {
    a: { ctrl: false, alt: true, shift: false, meta: false, code: 'Digit1' },
    b: { ctrl: false, alt: true, shift: false, meta: false, code: 'Digit2' }
  };

  const RESERVED_SHORTCUTS = [
    { ctrl: true, alt: false, shift: false, code: 'KeyC', reason: 'העתקה (Ctrl+C)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyV', reason: 'הדבקה (Ctrl+V)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyX', reason: 'גזירה (Ctrl+X)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyZ', reason: 'ביטול פעולה (Ctrl+Z)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyY', reason: 'ביצוע מחדש (Ctrl+Y)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyA', reason: 'בחירת הכול (Ctrl+A)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyS', reason: 'שמירה (Ctrl+S)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyP', reason: 'הדפסה (Ctrl+P)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyF', reason: 'חיפוש (Ctrl+F)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyN', reason: 'חלון חדש בדפדפן (Ctrl+N)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyT', reason: 'לשונית חדשה בדפדפן (Ctrl+T)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyW', reason: 'סגירת לשונית בדפדפן (Ctrl+W)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyR', reason: 'רענון דפדפן (Ctrl+R)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyL', reason: 'שורת כתובת בדפדפן (Ctrl+L)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyB', reason: 'הדגשת טקסט בעורך (Ctrl+B)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyI', reason: 'נטייה בעורך (Ctrl+I)' },
    { ctrl: true, alt: false, shift: false, code: 'KeyU', reason: 'קו תחתון בעורך (Ctrl+U)' },
    { ctrl: false, alt: true, shift: false, code: 'F4', reason: 'סגירת חלון במערכת ההפעלה (Alt+F4)' },
    { ctrl: false, alt: false, shift: false, code: 'F5', reason: 'רענון דפדפן (F5)' },
    { ctrl: false, alt: false, shift: false, code: 'F11', reason: 'מסך מלא בדפדפן (F11)' },
    { ctrl: false, alt: false, shift: false, code: 'F12', reason: 'כלי מפתחים בדפדפן (F12)' }
  ];

  function cloneKeyDef(k) {
    if (!k) return null;
    return {
      ctrl: !!k.ctrl,
      alt: !!k.alt,
      shift: !!k.shift,
      meta: !!k.meta,
      code: String(k.code || '')
    };
  }

  function getActiveFnKeys() {
    if (typeof S === 'undefined' || !S) return { a: cloneKeyDef(DEFAULT_FN_KEYS.a), b: cloneKeyDef(DEFAULT_FN_KEYS.b) };
    if (!S.fnKeys || typeof S.fnKeys !== 'object') {
      let saved = null;
      try {
        const raw = localStorage.getItem(FN_KEYS_STORAGE_KEY);
        if (raw) saved = JSON.parse(raw);
      } catch (_) {}
      S.fnKeys = {
        a: saved && saved.a !== undefined ? cloneKeyDef(saved.a) : cloneKeyDef(DEFAULT_FN_KEYS.a),
        b: saved && saved.b !== undefined ? cloneKeyDef(saved.b) : cloneKeyDef(DEFAULT_FN_KEYS.b)
      };
    }
    return S.fnKeys;
  }

  function saveActiveFnKeys(keys) {
    if (typeof S !== 'undefined' && S) {
      S.fnKeys = {
        a: keys.a ? cloneKeyDef(keys.a) : null,
        b: keys.b ? cloneKeyDef(keys.b) : null
      };
    }
    try {
      localStorage.setItem(FN_KEYS_STORAGE_KEY, JSON.stringify({
        a: keys.a ? cloneKeyDef(keys.a) : null,
        b: keys.b ? cloneKeyDef(keys.b) : null
      }));
    } catch (_) {}
    updateFnShortcutTooltipsAndDocs();
  }

  function formatCodeName(code) {
    if (!code) return '';
    if (code.startsWith('Digit')) return code.slice(5);
    if (code.startsWith('Key')) return code.slice(3).toUpperCase();
    if (code.startsWith('Numpad')) return 'Num' + code.slice(6);
    const map = {
      Minus: '-',
      Equal: '=',
      BracketLeft: '[',
      BracketRight: ']',
      Backslash: '\\',
      Semicolon: ';',
      Quote: "'",
      Comma: ',',
      Period: '.',
      Slash: '/',
      Backquote: '`'
    };
    return map[code] || code;
  }

  function formatFnKeyBinding(k, forMacHint) {
    if (!k || !k.code) return 'ללא קיצור';
    const parts = [];
    if (k.ctrl) parts.push('Ctrl');
    if (k.alt) parts.push('Alt');
    if (k.shift) parts.push('Shift');
    if (k.meta) parts.push('Cmd');
    const keyLabel = formatCodeName(k.code);
    parts.push(keyLabel);
    const base = parts.join(' + ');
    if (forMacHint && k.alt && !k.ctrl && !k.meta) {
      const macParts = ['Option'];
      if (k.shift) macParts.push('Shift');
      macParts.push(keyLabel);
      return base + ' (ב-Mac: ' + macParts.join(' + ') + ')';
    }
    return base;
  }

  function sameKeyBinding(k1, k2) {
    if (!k1 || !k2) return false;
    return !!k1.ctrl === !!k2.ctrl &&
      !!k1.alt === !!k2.alt &&
      !!k1.shift === !!k2.shift &&
      !!k1.meta === !!k2.meta &&
      k1.code === k2.code;
  }

  function matchKeyEvent(e, k) {
    if (!k || !k.code) return false;
    return !!e.ctrlKey === !!k.ctrl &&
      !!e.altKey === !!k.alt &&
      !!e.shiftKey === !!k.shift &&
      !!e.metaKey === !!k.meta &&
      e.code === k.code;
  }

  function validateCandidateKeyBinding(cand, otherKey) {
    if (!cand || !cand.code) return { ok: false, msg: 'יש ללחוץ על מקש אות, מספר או סימן יחד עם Alt/Ctrl' };
    const modOnlyCodes = ['AltLeft', 'AltRight', 'ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight', 'MetaLeft', 'MetaRight'];
    if (modOnlyCodes.includes(cand.code)) {
      return { ok: false, msg: 'יש ללחוץ על מקש נוסף יחד עם מקש הצירוף (Alt / Ctrl)' };
    }
    if (!cand.alt && !cand.ctrl && !cand.meta) {
      return { ok: false, msg: 'קיצור חייב לכלול לפחות Alt או Ctrl (או Cmd ב-Mac) כדי לא להפריע להקלדה רגילה' };
    }
    for (const r of RESERVED_SHORTCUTS) {
      if (
        (!!cand.ctrl || !!cand.meta) === !!r.ctrl &&
        !!cand.alt === !!r.alt &&
        !!cand.shift === !!r.shift &&
        cand.code === r.code
      ) {
        return { ok: false, msg: 'הצירוף הזה תפוס על ידי ' + r.reason + ', בחר אחר' };
      }
    }
    if (otherKey && sameKeyBinding(cand, otherKey)) {
      return { ok: false, msg: 'הצירוף הזה כבר מוגדר להערה מהסוג השני, בחר צירוף אחר' };
    }
    return { ok: true, msg: '' };
  }

  function updateFnShortcutTooltipsAndDocs() {
    const keys = getActiveFnKeys();
    const labelA = formatFnKeyBinding(keys.a, false);
    const labelB = formatFnKeyBinding(keys.b, false);
    const shortA = keys.a ? labelA.replace(/\s+\+\s+/g, '+') : '';
    const shortB = keys.b ? labelB.replace(/\s+\+\s+/g, '+') : '';
    const btnA = $('v2fn');
    if (btnA) {
      btnA.title = 'הוספת הערת שוליים ממערכת א׳ (הראשית) במקום הסמן' + (shortA ? ' — קיצור: ' + shortA : '');
    }
    const btnB1 = $('v2fnb_tb');
    const btnB2 = $('v2fnb');
    [btnB1, btnB2].forEach((b) => {
      if (b) {
        b.title = 'הוספת הערת שוליים ממערכת ב׳ (המשנית) במקום הסמן' + (shortB ? ' — קיצור: ' + shortB : '');
      }
    });
    const guideKeyA = $('v28GuideKeyA');
    if (guideKeyA) guideKeyA.textContent = formatFnKeyBinding(keys.a, true);
    const guideKeyB = $('v28GuideKeyB');
    if (guideKeyB) guideKeyB.textContent = formatFnKeyBinding(keys.b, true);
    const howKeyA = $('v29HowToKeyA');
    if (howKeyA) howKeyA.textContent = shortA || 'לא הוגדר';
    const howKeyB = $('v29HowToKeyB');
    if (howKeyB) howKeyB.textContent = shortB || 'לא הוגדר';
    const recBtnA = $('v28KeyRecBtnA');
    if (recBtnA && !recBtnA.classList.contains('recording')) {
      recBtnA.textContent = formatFnKeyBinding(keys.a, false);
    }
    const recBtnB = $('v28KeyRecBtnB');
    if (recBtnB && !recBtnB.classList.contains('recording')) {
      recBtnB.textContent = formatFnKeyBinding(keys.b, false);
    }
  }

  function syncFnbVisibilityV28() {
    if (typeof S === 'undefined' || !S) return;
    if (S.fnbOn === undefined) {
      S.fnbOn = true;
    }
    const fnbActive = !!S.fnbOn && S.fnOn !== false;
    document.body.classList.toggle('fnb-off', !fnbActive);
    const tbBtn = $('v2fnb_tb');
    if (tbBtn) tbBtn.style.display = fnbActive ? '' : 'none';
    const tbToggle = $('v2fnb_tb_toggle');
    if (tbToggle) tbToggle.checked = !!S.fnbOn;
    const toggleCb = $('v28FnbOnToggle');
    if (toggleCb) toggleCb.checked = !!S.fnbOn;
    const secB = $('v28FnSecB');
    if (secB) secB.classList.toggle('v28-sec-b-off', !S.fnbOn);
    const offNote = $('v28FnbOffNote');
    if (offNote) offNote.style.display = S.fnbOn ? 'none' : 'inline-flex';
  }

  function isValidEditorCaretForFootnoteShortcut() {
    const active = document.activeElement;
    if (!active) return false;
    const tag = (active.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
    if (active.closest && active.closest('#gal:not([hidden]), .modal:not([hidden]), #fnEditModal, #v28KeyRecBox')) {
      return false;
    }
    const sel = window.getSelection && window.getSelection();
    if (!sel || !sel.rangeCount) return false;
    const node = sel.anchorNode;
    if (!node) return false;
    const el = node.nodeType === 1 ? node : node.parentElement;
    if (!el) return false;
    const inEd = !!el.closest('#ed');
    const inLivePage = !!el.closest('#pages .mc p.liveedit, #pages .mc [contenteditable="true"]');
    if (!inEd && !inLivePage) return false;
    return true;
  }

  function ensureSelectionCollapsedToEndAndOutsideFnRef() {
    try {
      const sel = window.getSelection && window.getSelection();
      if (!sel || !sel.rangeCount) return;
      const r = sel.getRangeAt(0);
      if (!r.collapsed) {
        r.collapse(false);
      }
      const node = r.startContainer;
      const el = node && (node.nodeType === 1 ? node : node.parentElement);
      const insideRef = el && el.closest && el.closest('sup.fnref');
      if (insideRef && insideRef.parentNode) {
        const nr = document.createRange();
        nr.setStartAfter(insideRef);
        nr.collapse(true);
        sel.removeAllRanges();
        sel.addRange(nr);
      }
    } catch (_) {}
  }

  let activeRecordingTarget = null; // 'a' | 'b' | null

  function setFnbEnabledState(on) {
    if (typeof S === 'undefined' || !S) return;
    if (typeof commit === 'function') commit();
    S.fnbOn = !!on;
    S._fnbOnExplicit = true;
    syncFnbVisibilityV28();
    if (typeof applyV9 === 'function') applyV9();
    if (typeof window.setUI === 'function') window.setUI();
    if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
    else if (typeof window.render === 'function') window.render();
    if (typeof sched === 'function') sched();
    if (typeof say === 'function') {
      say(S.fnbOn ? "הופעלו הערות שוליים מסוג ב׳" : "הערות סוג ב׳ הוסתרו (ההערות הקיימות נשמרות במסמך)");
    }
  }

  function initFootnoteKeyboardShortcutsV28() {
    if (window.__v28FnShortcutsInstalled) return;
    window.__v28FnShortcutsInstalled = true;

    getActiveFnKeys();
    updateFnShortcutTooltipsAndDocs();
    syncFnbVisibilityV28();

    // Wire toolbar quick-toggle caret & checkbox for Type B notes
    const caretBtn = $('v2fnb_caret');
    const popMenu = $('v2fnb_tb_pop');
    const tbToggle = $('v2fnb_tb_toggle');
    if (caretBtn && popMenu) {
      caretBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = popMenu.hidden;
        popMenu.hidden = !isHidden;
        caretBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
        if (tbToggle && typeof S !== 'undefined' && S) tbToggle.checked = !!S.fnbOn;
      });
      popMenu.addEventListener('click', (e) => e.stopPropagation());
      document.addEventListener('click', () => {
        if (!popMenu.hidden) {
          popMenu.hidden = true;
          caretBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
    if (tbToggle) {
      tbToggle.addEventListener('change', (e) => {
        setFnbEnabledState(!!e.target.checked);
      });
    }

    window.addEventListener('keydown', (e) => {
      // 1. Handle shortcut recorder if active
      if (activeRecordingTarget) {
        e.preventDefault();
        e.stopPropagation();
        const target = activeRecordingTarget;
        const errEl = $('v28KeyRecErr');
        if (e.code === 'Escape') {
          activeRecordingTarget = null;
          const btn = $(target === 'a' ? 'v28KeyRecBtnA' : 'v28KeyRecBtnB');
          if (btn) btn.classList.remove('recording');
          if (errEl) errEl.textContent = '';
          updateFnShortcutTooltipsAndDocs();
          return;
        }
        if ((e.code === 'Backspace' || e.code === 'Delete') && !e.altKey && !e.ctrlKey && !e.metaKey) {
          const keys = getActiveFnKeys();
          keys[target] = null;
          activeRecordingTarget = null;
          const btn = $(target === 'a' ? 'v28KeyRecBtnA' : 'v28KeyRecBtnB');
          if (btn) btn.classList.remove('recording');
          if (errEl) errEl.textContent = '';
          saveActiveFnKeys(keys);
          return;
        }
        const modOnlyCodes = ['AltLeft', 'AltRight', 'ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight', 'MetaLeft', 'MetaRight'];
        if (modOnlyCodes.includes(e.code)) {
          return; // wait for actual main key
        }
        const cand = {
          ctrl: !!e.ctrlKey,
          alt: !!e.altKey,
          shift: !!e.shiftKey,
          meta: !!e.metaKey,
          code: e.code
        };
        const keys = getActiveFnKeys();
        const other = target === 'a' ? keys.b : keys.a;
        const v = validateCandidateKeyBinding(cand, other);
        if (!v.ok) {
          if (errEl) errEl.textContent = v.msg;
          return;
        }
        keys[target] = cand;
        activeRecordingTarget = null;
        const btn = $(target === 'a' ? 'v28KeyRecBtnA' : 'v28KeyRecBtnB');
        if (btn) btn.classList.remove('recording');
        if (errEl) errEl.textContent = '';
        saveActiveFnKeys(keys);
        return;
      }

      // 2. Normal editor shortcut handling
      const keys = getActiveFnKeys();
      const isA = matchKeyEvent(e, keys.a);
      const isB = matchKeyEvent(e, keys.b);
      if (!isA && !isB) return;

      if (!isValidEditorCaretForFootnoteShortcut()) return;

      e.preventDefault();
      e.stopPropagation();

      if (isB) {
        if (typeof S === 'undefined' || !S || !S.fnbOn || S.fnOn === false) {
          if (typeof window.toast === 'function') {
            window.toast("הערות סוג ב' כבויות, אפשר להפעיל בהגדרות");
          }
          return;
        }
        ensureSelectionCollapsedToEndAndOutsideFnRef();
        if (typeof window.addFootnoteB === 'function') {
          window.addFootnoteB();
        }
        return;
      }

      if (isA) {
        if (typeof S !== 'undefined' && S && S.fnOn === false) {
          if (typeof window.toast === 'function') {
            window.toast('הערות שוליים כבויות, אפשר להפעיל בהגדרות');
          }
          return;
        }
        ensureSelectionCollapsedToEndAndOutsideFnRef();
        if (typeof window.addFootnote === 'function') {
          window.addFootnote();
        }
      }
    }, true);
  }

  function renderFnOrnamentMiniPreview(container, ruleVal, capText) {
    if (!container) return;
    container.style.background = '#fff';
    const txt = String(capText || '').trim();
    if (ruleVal === 'glow') {
      const lbl = txt || 'הערות וביאורים';
      container.innerHTML = '<div class="ornament-divider-glow orn-has-wings" title="סרגל מעוטר מובלט"><span class="bm-wing bm-wing-right" aria-hidden="true"></span><span class="bm-title">' + esc(lbl) + '</span><span class="bm-wing bm-wing-left" aria-hidden="true"></span></div>';
    } else if (ruleVal === 'classic') {
      const lbl = txt || 'הערות וביאורים';
      container.innerHTML = '<div class="ornament-divider-classic orn-has-wings" title="סרגל קלאסי מעוטר"><span class="fn-wing fn-wing-right" aria-hidden="true"></span><span class="footnotes-title">' + esc(lbl) + '</span><span class="fn-wing fn-wing-left" aria-hidden="true"></span></div>';
    } else if (ruleVal === 'orn') {
      container.innerHTML = '<div style="text-align:center;font-size:12px;color:#475569">─── ❖ ───</div>';
    } else if (ruleVal === 'none') {
      container.innerHTML = '<span style="font-size:11px;color:#94a3b8">ללא קו מפריד</span>';
    } else {
      const styleMap = {
        right: 'width:35%;margin-left:auto;border-top:1.5px solid #334155',
        short: 'width:35%;margin-left:auto;border-top:1.5px solid #334155',
        half: 'width:35%;margin-left:auto;border-top:1.5px solid #334155',
        full: 'width:92%;margin:0 auto;border-top:1.5px solid #334155',
        center: 'width:45%;margin:0 auto;border-top:1.5px solid #334155',
        dbl: 'width:92%;margin:0 auto;border-top:3px double #334155',
        double: 'width:92%;margin:0 auto;border-top:3px double #334155',
        dot: 'width:92%;margin:0 auto;border-top:1.5px dashed #334155',
        dash: 'width:92%;margin:0 auto;border-top:1.5px dashed #334155'
      };
      container.innerHTML = `<div style="${styleMap[ruleVal] || styleMap.full}"></div>`;
    }
  }

  function buildFontOptionsHtml(selectedFont) {
    const fonts = [
      ['', 'כמו גוף הספר'],
      ['Frank Ruhl Libre', 'פרנק ריהל (Frank Ruhl Libre)'],
      ['David Libre', 'דוד (David Libre)'],
      ['Noto Serif Hebrew', 'נוטו סריף (Noto Serif Hebrew)'],
      ['Heebo', 'היבו (Heebo)'],
      ['Assistant', 'אסיסטנט (Assistant)'],
      ['Rubik', 'רוביק (Rubik)'],
      ['FreeSerif', 'FreeSerif']
    ];
    return fonts.map(([v, l]) => `<option value="${v}"${selectedFont === v ? ' selected' : ''}>${l}</option>`).join('');
  }

  const V29_FN_DEMO_ORN_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 24" width="420" height="24">' +
      '<line x1="0" y1="12" x2="170" y2="12" stroke="#334155" stroke-width="1"/>' +
      '<polygon points="210,3 219,12 210,21 201,12" fill="none" stroke="#334155" stroke-width="1.3"/>' +
      '<circle cx="188" cy="12" r="2.2" fill="#334155"/>' +
      '<circle cx="232" cy="12" r="2.2" fill="#334155"/>' +
      '<line x1="250" y1="12" x2="420" y2="12" stroke="#334155" stroke-width="1"/>' +
    '</svg>'
  );

  const V29_TORAH_PREVIEW_NOTES = {
    s1: [
      {
        paras: [
          'רש״י שם (שבת לא ע״א): «בשעה שמכניסין אדם לדין אומרים לו: נשאת ונתת באמונה, קבעת עתים לתורה».',
          'וראה עוד בטור ובשולחן ערוך (יורה דעה סי׳ רמו סעיף א׳), ובש״ך שם ס״ק א׳.'
        ]
      },
      {
        paras: [
          { cls: 'fh1', text: 'סעיף א' },
          'רמב״ם הלכות תלמוד תורה (פרק א׳ הלכה י״א): ובכסף משנה ובביאור הגר״א שם.'
        ]
      },
      {
        paras: [
          'משנה ברורה (סי׳ קנה ס״ק ד׳): ובספר חפץ חיים שער התורה פרק א׳ בעניין סדר הלימוד וביאור הדברים.'
        ]
      }
    ],
    s2: [
      {
        paras: [
          'בפירוש רש״י שם (שבת לא ע״א): ד״ה «קבעת» — «שלא יבטל ממנה מפני טרדת המלאכה»; וכן הובא ברא״ש ובטור.'
        ]
      },
      {
        paras: [
          'בדפוס ראשון ובכתבי יד קדומים (ד״ו ויניציאה): «להבין ולהשכיל עומק ההלכה לאמיתה של תורה».'
        ]
      }
    ]
  };

  function v29FormatPreviewMark(idx, mode, style, addDot, inText) {
    if (style === 'stars') return '*'.repeat(Math.min(6, ((idx - 1) % 4) + 1));
    const he = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י'];
    const base = mode === 'heb' ? (he[idx - 1] || String(idx)) : String(idx);
    let out = base;
    if (style === 'paren') out = '(' + base + ')';
    else if (style === 'rparen') out = base + ')';
    else if (style === 'bracket') out = '[' + base + ']';
    else if (style === 'dot') out = base + '.';
    else if (style === 'star') out = base + '*';
    if (!inText && style === 'plain' && addDot && !/\.$/.test(out)) out += '.';
    return out;
  }

  function renderFootnotesLivePreviewV29() {
    if (typeof S === 'undefined' || !S) return;
    const area = $('v29FnPrevArea');
    if (!area) return;

    const place = S.fnPlaceMode || 'bottom';
    const badge = $('v29FnPrevBadge');
    if (badge) {
      if (S.fnOn === false) badge.textContent = 'הערות השוליים כבויות בספר';
      else if (place === 'chapter') badge.textContent = 'הערות סוף — בסוף כל פרק';
      else if (place === 'book') badge.textContent = 'הערות סוף — בסוף הספר';
      else badge.textContent = 'הערות שוליים בתחתית העמוד';
    }

    const mh = Math.max(40, parseFloat(S.fnmh) || 180);
    area.style.maxHeight = Math.min(260, mh) + 'pt';
    area.style.display = S.fnOn === false ? 'none' : 'flex';

    const w1 = $('v29PrevWrapS1');
    const w2 = $('v29PrevWrapS2');
    if (w1 && w2) {
      if (S.fnord === 'ba') {
        area.appendChild(w2);
        area.appendChild(w1);
      } else {
        area.appendChild(w1);
        area.appendChild(w2);
      }
      w2.style.display = S.fnbOn === false ? 'none' : 'flex';
    }

    // Dim dependent fields for both systems for clarity
    const s1CapMode = S.fnlp || 'none';
    const s1ShowCap = s1CapMode !== 'none';
    const s1IsHang = (S.fnh === 'hang' && !S.fnr);
    const s1HangMode = S.fnHangMode || 'fixed';
    $('v29S1CapTxtWrap')?.classList.toggle('dimmed', !s1ShowCap);
    $('v29S1CapAlignWrap')?.classList.toggle('dimmed', !(s1CapMode === 'above' || s1CapMode === 'below'));
    $('v29S1HangModeWrap')?.classList.toggle('dimmed', !s1IsHang);
    $('v29S1HangPtWrap')?.classList.toggle('dimmed', !(s1IsHang && s1HangMode === 'fixed'));

    const s2CapMode = S.fnblp || 'none';
    const s2ShowCap = s2CapMode !== 'none';
    const s2IsHang = (S.fnbh === 'hang' && !S.fnbr);
    const s2HangMode = S.fnbHangMode || 'fixed';
    $('v29S2CapTxtWrap')?.classList.toggle('dimmed', !s2ShowCap);
    $('v29S2CapAlignWrap')?.classList.toggle('dimmed', !(s2CapMode === 'above' || s2CapMode === 'below'));
    $('v29S2HangModeWrap')?.classList.toggle('dimmed', !s2IsHang);
    $('v29S2HangPtWrap')?.classList.toggle('dimmed', !(s2IsHang && s2HangMode === 'fixed'));

    // Toggle inline ref2 marks in preview main text when system 2 is off
    document.querySelectorAll('#v29FnBookPage .v29-ref2').forEach((sp) => {
      sp.style.display = (S.fnOn === false || S.fnbOn === false) ? 'none' : '';
    });
    document.querySelectorAll('#v29FnBookPage .v29-ref1').forEach((sp) => {
      sp.style.display = (S.fnOn === false) ? 'none' : '';
    });

    const renderSys = (isB) => {
      const sysKey = isB ? 's2' : 's1';
      const hdr = $(isB ? 'v29PrevHdrS2' : 'v29PrevHdrS1');
      const itemsBox = $(isB ? 'v29PrevItemsS2' : 'v29PrevItemsS1');
      if (!hdr || !itemsBox) return;

      const ruleMode = isB ? (S.fnbl || 'dot') : (S.fnl || 'full');
      const capMode = isB ? (S.fnblp || 'none') : (S.fnlp || 'none');
      const rawCapTxt = isB ? String(S.fnbt || '').trim() : String(S.fnlt || S.fnat || '').trim();
      const capAlign = isB ? (S.fnbal || 'right') : (S.fnal || 'right');
      const imgUrl = isB ? (S.fnbRuleImg || '') : (S.fnRuleImg || '');
      const imgH = Math.max(4, Math.min(100, parseFloat(isB ? S.fnbRuleH : S.fnRuleH) || 18));
      const imgW = Math.max(10, Math.min(100, parseFloat(isB ? S.fnbRuleW : S.fnRuleW) || 100));

      const mtype = isB ? (S.fnbm === 'num' ? 'num' : 'heb') : (S.fnam || 'num');
      const mstyle = isB ? (S.fnbs || 'paren') : (S.fnas || 'plain');
      const addDot = isB ? !!S.fnbDot : (S.fnDot !== false);
      const fsz = Math.max(5, Math.min(18, parseFloat(isB ? (S.fnbSz || S.fnsz || 9) : (S.fnsz || 10)) || 9.5));
      const cols = Math.max(1, Math.min(4, parseInt(isB ? S.fnbc : S.fnc, 10) || 1));
      const flow = (isB ? S.fnbr : S.fnr) ? 'flow' : 'new';
      const bal = isB ? (S.fnbColBal !== false) : (S.fnColBal !== false);
      const shape = (isB ? S.fnbh : S.fnh) === 'hang' ? 'hang' : 'flush';
      const hangMode = (isB ? S.fnbHangMode : S.fnHangMode) || 'fixed';
      const hangPt = Math.max(4, Math.min(80, parseFloat(isB ? S.fnbHangPt : S.fnHangPt) || 18));
      const gap = Math.max(0, parseFloat((isB ? S.fnbNoteGap : S.fnNoteGap) ?? 2) || 0);
      const pgap = Math.max(0, parseFloat((isB ? S.fnbParaGap : S.fnParaGap) ?? 1.2) || 0);
      const firstInd = !!(isB ? S.fnbi : S.fni);
      const textClr = String((isB ? S.fnColorB : S.fnColorA) || '').trim();
      const lblBold = isB ? (S.fnLblBoldB !== false) : (S.fnLblBoldA !== false);
      const lblSz = Math.max(60, Math.min(180, Number(isB ? S.fnLblSizeB : S.fnLblSizeA) || 100));
      const lblClr = String((isB ? S.fnLblColorB : S.fnLblColorA) || '').trim();

      hdr.innerHTML = '';
      const isOrnDiv = (ruleMode === 'glow' || ruleMode === 'classic') && !imgUrl;
      const isOrnCenter = ruleMode === 'orn' && !imgUrl;
      const effCapTxt = (capMode !== 'none') ? (rawCapTxt || (isOrnDiv ? 'הערות וביאורים' : '')) : '';
      const effCapPos = (!isOrnDiv && !isOrnCenter && capMode === 'center') ? 'above' : capMode;

      const makeCap = () => {
        if ((effCapPos !== 'above' && effCapPos !== 'below') || !effCapTxt || isOrnCenter) return null;
        const cap = document.createElement('div');
        cap.className = 'v29-fn-caption';
        cap.style.textAlign = capAlign;
        cap.textContent = effCapTxt;
        return cap;
      };

      if (effCapPos === 'above') {
        const c = makeCap();
        if (c) hdr.appendChild(c);
      }

      if (imgUrl) {
        const img = document.createElement('img');
        img.src = imgUrl;
        img.className = 'v29-fn-custom-img';
        img.style.height = imgH + 'pt';
        img.style.width = imgW + '%';
        img.alt = '';
        hdr.appendChild(img);
      } else if (ruleMode === 'glow' || ruleMode === 'classic') {
        const sc = Math.max(0.45, Math.min(2.2, imgH / 18)).toFixed(3);
        const centerTxt = (capMode === 'center') ? effCapTxt : '';
        const wingCls = ruleMode === 'glow' ? 'bm-wing' : 'fn-wing';
        const titleCls = ruleMode === 'glow' ? 'bm-title' : 'footnotes-title';
        const d = document.createElement('div');
        d.className = 'ornament-divider-' + ruleMode + ' orn-has-wings fnal-' + capAlign + (centerTxt ? '' : ' orn-div-empty');
        d.style.setProperty('--fn-scale', sc);
        d.style.setProperty('--fn-rule-w', imgW + '%');
        d.innerHTML = '<span class="' + wingCls + ' ' + wingCls + '-right" aria-hidden="true"></span>' +
          (centerTxt ? '<span class="' + titleCls + '">' + esc(centerTxt) + '</span>' : '') +
          '<span class="' + wingCls + ' ' + wingCls + '-left" aria-hidden="true"></span>';
        hdr.appendChild(d);
      } else if (ruleMode === 'orn') {
        const d = document.createElement('div');
        d.className = 'v29-fn-rule-orn';
        d.textContent = (capMode !== 'none' && effCapTxt) ? ('─── ❖ ' + effCapTxt + ' ❖ ───') : '❖  ❖  ❖';
        hdr.appendChild(d);
      } else if (ruleMode !== 'none') {
        const d = document.createElement('div');
        const mapCls = ruleMode === 'half' || ruleMode === 'short' || ruleMode === 'right'
          ? 'v29-fn-rule-short'
          : ruleMode === 'dbl' ? 'v29-fn-rule-dbl'
          : ruleMode === 'dot' ? 'v29-fn-rule-dot'
          : 'v29-fn-rule-full';
        d.className = mapCls;
        hdr.appendChild(d);
      }

      if (effCapPos === 'below') {
        const c = makeCap();
        if (c) hdr.appendChild(c);
      }

      itemsBox.innerHTML = '';
      itemsBox.style.fontSize = fsz + 'pt';
      itemsBox.style.lineHeight = (fsz * 1.38).toFixed(2) + 'pt';
      itemsBox.style.columnCount = String(cols);
      itemsBox.style.columnGap = cols >= 3 ? '10pt' : '14pt';
      itemsBox.style.color = textClr || '';
      if (isB && S.fnbFont) {
        itemsBox.style.fontFamily = "'" + String(S.fnbFont).replace(/['"\\;{}<>]/g, '') + "', 'Frank Ruhl Libre', serif";
      } else {
        itemsBox.style.fontFamily = '';
      }
      itemsBox.className = 'v29-fn-items ' + flow + (bal ? ' balanced' : '');

      const refCfg = typeof window.getEffectiveFnRefCfg === 'function' ? window.getEffectiveFnRefCfg(isB) : null;
      V29_TORAH_PREVIEW_NOTES[sysKey].forEach((note, i) => {
        const idx = i + 1;
        const inTextMark = typeof window.formatFnInTextMark === 'function'
          ? window.formatFnInTextMark(idx, isB)
          : v29FormatPreviewMark(idx, mtype, mstyle, addDot, true);
        const listMark = v29FormatPreviewMark(idx, mtype, mstyle, addDot, false);
        const refEl = $('v29_ref_' + sysKey + '_' + idx);
        if (refEl) {
          refEl.textContent = inTextMark;
          if (refCfg) {
            refEl.style.fontFamily = refCfg.font ? (typeof stack === 'function' ? stack('s:' + refCfg.font) : ("'" + refCfg.font + "', serif")) : '';
            refEl.style.fontSize = refCfg.sz + 'pt';
            refEl.style.fontWeight = refCfg.bold ? '700' : '400';
            refEl.style.color = refCfg.color || '';
            refEl.style.verticalAlign = refCfg.pos === 'sub' ? 'sub' : (refCfg.pos === 'inline' ? 'baseline' : 'super');
            refEl.style.lineHeight = refCfg.pos === 'inline' ? 'inherit' : '0';
          }
        }

        const item = document.createElement('div');
        item.className = 'v29-fn-item';
        if (flow === 'new') {
          item.style.marginBottom = gap + 'pt';
          if (shape === 'hang') {
            item.classList.add('hanging');
            item.style.paddingRight = hangMode === 'fixed'
              ? (hangPt + 'pt')
              : (hangMode === 'word' ? '4.2em' : '1.55em');
          }
          if (firstInd) item.classList.add('first-indent');
        }

        const markSpan = document.createElement('span');
        markSpan.className = 'v29-fn-mark';
        markSpan.style.fontWeight = lblBold ? '700' : '400';
        markSpan.style.fontSize = lblSz !== 100 ? (lblSz + '%') : '';
        markSpan.style.color = lblClr || '';
        markSpan.textContent = listMark + ' ';
        item.appendChild(markSpan);

        const autoCfg = typeof window.getEffectiveFnAutoCfg === 'function' ? window.getEffectiveFnAutoCfg(isB) : null;
        note.paras.forEach((pItem, pIdx) => {
          const isObj = pItem && typeof pItem === 'object';
          const pTxt = isObj ? String(pItem.text || '') : String(pItem || '');
          const pCls = isObj ? (pItem.cls || '') : '';
          if (pCls) {
            const lv = pCls === 'fh1' ? 1 : pCls === 'fh2' ? 2 : 3;
            const hCfg = typeof window.getEffectiveFnHeadCfg === 'function' ? window.getEffectiveFnHeadCfg(isB, lv) : null;
            const hEl = document.createElement('div');
            hEl.className = 'v29-fn-head-prev ' + pCls;
            if (hCfg) {
              hEl.style.fontFamily = hCfg.font ? (typeof stack === 'function' ? stack('s:' + hCfg.font) : ("'" + hCfg.font + "', serif")) : '';
              hEl.style.fontSize = (hCfg.hasExplicitSz ? hCfg.sz : fsz) + 'pt';
              hEl.style.fontWeight = hCfg.bold ? '700' : '400';
              hEl.style.color = hCfg.color || '';
              hEl.style.textAlign = hCfg.align;
              hEl.style.marginTop = hCfg.mt + 'pt';
              hEl.style.marginBottom = hCfg.mb + 'pt';
              hEl.textContent = (lv === 1 && hCfg.deco) ? (hCfg.deco + ' ' + pTxt + ' ' + hCfg.deco) : pTxt;
            } else {
              hEl.textContent = pTxt;
            }
            item.appendChild(hEl);
            return;
          }
          const processedHtml = (autoCfg && typeof window.applyFnAutoRulesToHtml === 'function')
            ? window.applyFnAutoRulesToHtml(esc(pTxt), autoCfg)
            : esc(pTxt);
          if (flow === 'flow') {
            const sp = document.createElement('span');
            sp.innerHTML = (pIdx > 0 ? ' ' : '') + processedHtml;
            item.appendChild(sp);
          } else if (pIdx === 0) {
            const sp = document.createElement('span');
            sp.innerHTML = processedHtml;
            item.appendChild(sp);
          } else {
            const p = document.createElement('p');
            p.style.marginTop = pgap + 'pt';
            p.innerHTML = processedHtml;
            item.appendChild(p);
          }
        });

        itemsBox.appendChild(item);
      });
    };

    renderSys(false);
    renderSys(true);
  }

  function enhanceFootnotesGalleryPaneV28() {
    const pane = document.querySelector('#galpanes .gpane[data-id="fn"]') || $('gpane-fn');
    if (!pane || typeof S === 'undefined' || !S) return;
    const gctl = pane.querySelector('.gctl') || pane;
    pane.classList.add('v29-fn-pane');

    if (!$('v29FnContainer')) {
      const existingGrps = [...gctl.querySelectorAll(':scope > .grp')];

      const mountControlIntoField = (ctrlEl, labelText, opts) => {
        const field = document.createElement('div');
        field.className = 'v29-field';
        if (opts && opts.wrapId) field.id = opts.wrapId;
        const lab = document.createElement('label');
        lab.textContent = labelText;
        if (ctrlEl && ctrlEl.id) lab.htmlFor = ctrlEl.id;
        field.appendChild(lab);
        if (ctrlEl) field.appendChild(ctrlEl);
        if (opts && opts.sub) {
          const sm = document.createElement('small');
          sm.textContent = opts.sub;
          field.appendChild(sm);
        }
        return field;
      };

      const mountToggleRow = (cbEl, titleText, subText) => {
        const row = document.createElement('label');
        row.className = 'v29-toggle-row';
        const txt = document.createElement('span');
        txt.className = 'v29-toggle-text';
        txt.textContent = titleText;
        if (subText) {
          const sub = document.createElement('span');
          sub.className = 'v29-toggle-sub';
          sub.textContent = subText;
          txt.appendChild(sub);
        }
        const sw = document.createElement('span');
        sw.className = 'v29-switch';
        if (cbEl) sw.appendChild(cbEl);
        const sl = document.createElement('span');
        sl.className = 'v29-slider';
        sw.appendChild(sl);
        row.appendChild(txt);
        row.appendChild(sw);
        return row;
      };

      const root = document.createElement('div');
      root.className = 'v29-fn-container';
      root.id = 'v29FnContainer';

      // =========================================================================
      // TOP HEADER (Title + Subtitle + Renumber button)
      // =========================================================================
      const topHdr = document.createElement('div');
      topHdr.className = 'v29-top-header';
      topHdr.innerHTML =
        '<div>' +
          '<h1>הגדרות הערות שוליים</h1>' +
          '<p>עיצוב נפרד ומלא לכל מערכת הערות — עם תצוגה מקדימה חיה</p>' +
        '</div>' +
        '<div class="v29-top-actions" id="v29TopActions"></div>';
      const renumBtn = $('v20FnRenumber');
      if (renumBtn) {
        renumBtn.className = 'v29-btn';
        renumBtn.textContent = '🔢 מספור מחדש של כל ההערות';
        topHdr.querySelector('#v29TopActions').appendChild(renumBtn);
      }
      root.appendChild(topHdr);

      // Part 6.3 & 6.4: Concise 3-way help box at top of Footnotes tab (without reordering/restructuring the tab!)
      const initKeys = getActiveFnKeys();
      const kAStr = initKeys.a ? formatFnKeyBinding(initKeys.a, false).replace(/\s+\+\s+/g, '+') : 'Alt+1';
      const kBStr = initKeys.b ? formatFnKeyBinding(initKeys.b, false).replace(/\s+\+\s+/g, '+') : 'Alt+2';
      const howToBox = document.createElement('div');
      howToBox.id = 'v29FnHowToBox';
      howToBox.className = 'v29-fn-howto';
      howToBox.innerHTML =
        '<div class="v29-fn-howto-title">איך מוסיפים הערות שוליים?</div>' +
        '<div class="v29-fn-howto-list">' +
          '<div class="v29-fn-howto-item"><b>1. בסרגל העריכה:</b> לחצו על «הערה א׳» (מערכת ראשית) או «ב׳» (מערכת שנייה, כשהיא פעילה).</div>' +
          '<div class="v29-fn-howto-item"><b>2. בקיצור מקלדת:</b> מערכת א׳ <kbd dir="ltr" id="v29HowToKeyA">' + kAStr + '</kbd> · מערכת ב׳ <kbd dir="ltr" id="v29HowToKeyB">' + kBStr + '</kbd> ' +
            '<button type="button" class="v29-btn sm" id="v29FnJumpKeysBtn">התאמת קיצורים</button></div>' +
          '<div class="v29-fn-howto-item"><b>3. בייבוא מ-Word:</b> ב-Word: הערות שוליים רגילות = מערכת א׳. הערות סוף (הוספת הערת סוף) = מערכת ב׳.</div>' +
        '</div>';
      const jumpBtn = howToBox.querySelector('#v29FnJumpKeysBtn');
      if (jumpBtn) {
        jumpBtn.onclick = () => {
          const det = $('v28FnGenMoreDetails');
          if (det) {
            det.open = true;
            try { det.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
          }
        };
      }
      root.appendChild(howToBox);

      // =========================================================================
      // 1. LIVE BOOK-PAGE PREVIEW CARD (Torah / Halachic content)
      // =========================================================================
      const prevCard = document.createElement('section');
      prevCard.className = 'v29-card';
      prevCard.innerHTML =
        '<div class="v29-card-head">' +
          '<h2>תצוגה מקדימה של העמוד</h2>' +
          '<span class="v29-pill-badge" id="v29FnPrevBadge">הערות שוליים בתחתית העמוד</span>' +
        '</div>' +
        '<div class="v29-preview-stage">' +
          '<div class="v29-book-page" id="v29FnBookPage">' +
            '<div class="v29-main-text">' +
              '<p>' +
                'מבואר בגמרא ובראשונים בדין קביעת עיתים לתורה<span class="v29-ref1" id="v29_ref_s1_1">1</span>, כי אף מי שעוסק בדרך ארץ חייב לקבוע זמן קבוע ללימודו בכל יום ויום<span class="v29-ref2" id="v29_ref_s2_1">(א)</span>. וכתב הרמב״ם בהלכות תלמוד תורה שישלש אדם שנותיו במקרא, במשנה ובגמרא<span class="v29-ref1" id="v29_ref_s1_2">2</span>, וביאר השולחן ערוך שאף בדורותינו עיקר העיון הוא לברר ההלכה למעשה<span class="v29-ref2" id="v29_ref_s2_2">(ב)</span>.' +
              '</p>' +
              '<p>' +
                'וכן כתבו אחרונים שיש להבחין היטב בין עיקר הדין המבואר בגוף הדברים לבין ביאורי המפרשים ומראי המקומות<span class="v29-ref1" id="v29_ref_s1_3">3</span>, כדי שיוכל הלומד לעקוב אחר מהלך הסוגיא בבהירות וביישוב הדעת.' +
              '</p>' +
            '</div>' +
            '<div class="v29-fn-area" id="v29FnPrevArea">' +
              '<div class="v29-fn-sys-wrap" id="v29PrevWrapS1">' +
                '<div class="v29-fn-header-bar" id="v29PrevHdrS1"></div>' +
                '<div class="v29-fn-items" id="v29PrevItemsS1"></div>' +
              '</div>' +
              '<div class="v29-fn-sys-wrap" id="v29PrevWrapS2">' +
                '<div class="v29-fn-header-bar" id="v29PrevHdrS2"></div>' +
                '<div class="v29-fn-items" id="v29PrevItemsS2"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      root.appendChild(prevCard);

      // =========================================================================
      // 2. GENERAL SETTINGS CARD
      // =========================================================================
      const genCard = document.createElement('section');
      genCard.className = 'v29-card';
      genCard.id = 'v28FnSharedBox';
      genCard.innerHTML =
        '<div class="v29-card-head">' +
          '<h2>הגדרות כלליות למיקום ולסדר ההערות</h2>' +
        '</div>' +
        '<div class="v29-card-body" id="v28FnSharedBody">' +
          '<div class="v29-grid3" id="v29GenGrid3"></div>' +
          '<div class="v29-toggles" id="v29GenToggles"></div>' +
        '</div>';
      const genGrid3 = genCard.querySelector('#v29GenGrid3');
      const genToggles = genCard.querySelector('#v29GenToggles');
      const sharedBody = genCard.querySelector('#v28FnSharedBody');

      // Slot 1: Placement (Endnotes box)
      const endnotesSlot = document.createElement('div');
      endnotesSlot.id = 'v28FnEndnotesSlot';
      endnotesSlot.className = 'v29-endnotes-slot';
      const existingEndnotes = $('v25EndnotesBox');
      if (existingEndnotes) endnotesSlot.appendChild(existingEndnotes);
      genGrid3.appendChild(endnotesSlot);

      // Slot 2: Order of systems
      const fnordEl = $('fnord');
      if (fnordEl) {
        genGrid3.appendChild(mountControlIntoField(fnordEl, 'סדר שתי המערכות בעמוד'));
      }

      // Slot 3: Max height
      const fnmhEl = $('fnmh');
      if (fnmhEl) {
        genGrid3.appendChild(mountControlIntoField(fnmhEl, 'גובה מרבי לאזור ההערות (נק׳)'));
      }

      // Full-width toggle
      const fwCb = document.createElement('input');
      fwCb.type = 'checkbox';
      fwCb.id = 'v28FnFullWidthCb';
      genToggles.appendChild(
        mountToggleRow(
          fwCb,
          'אזור ההערות נפרש על כל רוחב העמוד',
          'בספר דו-טורי ההערות ייפרסו לרוחב מלא מתחת לשני הטורים'
        )
      );

      // Collapsible keyboard shortcuts (preserving all legacy shortcut IDs!)
      const keys = getActiveFnKeys();
      const genMore = document.createElement('details');
      genMore.className = 'v28-fn-more-details';
      genMore.id = 'v28FnGenMoreDetails';
      genMore.innerHTML =
        '<summary>⌨️ קיצורי מקלדת להוספת הערות ואפשרויות נוספות</summary>' +
        '<div class="v28-fn-more-body">' +
          '<div class="v28-key-rec-box" id="v28KeyRecBox">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">' +
              '<strong style="font-size:13px;color:#0f172a">⌨️ קיצורי מקלדת להוספת הערות</strong>' +
              '<button type="button" class="btn ghost" id="v28KeyResetAllBtn" style="font-size:11.5px;padding:2px 8px">↺ איפוס הכול</button>' +
            '</div>' +
            '<div class="v28-key-rec-row">' +
              '<span class="v28-key-rec-label">הוספת הערה סוג א׳:</span>' +
              '<div style="display:flex;align-items:center;gap:6px">' +
                '<button type="button" class="v28-key-rec-btn" id="v28KeyRecBtnA"></button>' +
                '<button type="button" class="btn ghost" id="v28KeyResetBtnA" style="font-size:11.5px;padding:3px 8px">איפוס לברירת מחדל</button>' +
              '</div>' +
            '</div>' +
            '<div class="v28-key-rec-row" style="margin-bottom:2px">' +
              '<span class="v28-key-rec-label">הוספת הערה סוג ב׳:</span>' +
              '<div style="display:flex;align-items:center;gap:6px">' +
                '<button type="button" class="v28-key-rec-btn" id="v28KeyRecBtnB"></button>' +
                '<button type="button" class="btn ghost" id="v28KeyResetBtnB" style="font-size:11.5px;padding:3px 8px">איפוס לברירת מחדל</button>' +
              '</div>' +
            '</div>' +
            '<div style="font-size:11px;color:#64748b;margin-top:4px">לחץ על השדה להקלטת צירוף חדש (Escape לביטול, Backspace/Delete לניקוי).</div>' +
            '<div class="v28-key-err" id="v28KeyRecErr"></div>' +
          '</div>' +
        '</div>';
      sharedBody.appendChild(genMore);
      root.appendChild(genCard);

      // =========================================================================
      // 3. TWO-TAB SEGMENTED SWITCHER ONLY (NO 3rd option!)
      // =========================================================================
      const seg = document.createElement('div');
      seg.className = 'v29-segmented';
      seg.setAttribute('role', 'tablist');
      seg.innerHTML =
        '<button class="v29-seg-btn active" type="button" role="tab" aria-selected="true" data-tab="s1"><span class="v29-dot v29-dot-s1"></span>סגנון 1 — מערכת א׳</button>' +
        '<button class="v29-seg-btn" type="button" role="tab" aria-selected="false" data-tab="s2"><span class="v29-dot v29-dot-s2"></span>סגנון 2 — מערכת ב׳</button>';
      root.appendChild(seg);

      // =========================================================================
      // 4. CARD 1 — סגנון 1 — מערכת א׳
      // =========================================================================
      const secA = document.createElement('section');
      secA.className = 'v29-card v29-style-card s1';
      secA.id = 'v28FnSecA';
      secA.innerHTML =
        '<div class="v29-card-head">' +
          '<h2><span class="v29-dot v29-dot-s1"></span>סגנון 1 — מערכת א׳ (הערות ראשיות)</h2>' +
          '<span class="v29-card-sub s1">ברירת מחדל: ביאורים והערות</span>' +
        '</div>' +
        '<div class="v29-card-body" id="v28FnSecABody"></div>';
      const secABody = secA.querySelector('#v28FnSecABody');

      // S1 Group 1: קו הפרדה, כיתוב ועיטור עליון
      const s1g1 = document.createElement('div');
      s1g1.className = 'v29-group';
      s1g1.innerHTML = '<div class="v29-group-title"><span class="v29-group-num">1</span>קו הפרדה, כיתוב ועיטור עליון</div>';
      const s1g1Row1 = document.createElement('div');
      s1g1Row1.className = 'v29-grid2';
      const fnlEl = $('fnl');
      const fnlpEl = $('fnlp');
      if (fnlEl) {
        const f1 = mountControlIntoField(fnlEl, 'סוג הקו מעל ההערות');
        const mp = document.createElement('div');
        mp.className = 'v28-orn-mini-prev';
        mp.id = 'v28MainFnlMiniPrev';
        f1.appendChild(mp);
        fnlEl.addEventListener('change', () => {
          const val = fnlEl.value;
          if ((val === 'glow' || val === 'classic') && (!S.fnlp || S.fnlp === 'none') && !String(S.fnlt || '').trim()) {
            S.fnlp = 'center';
            S.fnlt = 'הערות וביאורים';
            S.fnat = S.fnlt;
            if ($('fnlp')) $('fnlp').value = 'center';
            if ($('fnlt')) $('fnlt').value = S.fnlt;
            if ($('fnat')) $('fnat').value = S.fnlt;
          }
          renderFnOrnamentMiniPreview(mp, val, S.fnlt || S.fnat);
          syncFootnotesGalleryPaneV28();
        });
        s1g1Row1.appendChild(f1);
      }
      if (fnlpEl) s1g1Row1.appendChild(mountControlIntoField(fnlpEl, 'כותרת מעל ההערות'));
      s1g1.appendChild(s1g1Row1);

      const s1ScaleRow = document.createElement('div');
      s1ScaleRow.className = 'v29-scale-row';
      s1ScaleRow.id = 'v29S1RuleScaleRow';
      s1ScaleRow.style.marginTop = '10px';
      s1ScaleRow.innerHTML =
        '<label for="v29S1RuleScale"><b>גודל הסרגל המעוטר (פרופורציונלי):</b></label>' +
        '<input type="range" id="v29S1RuleScale" min="50" max="150" step="5" value="100">' +
        '<span class="v29-scale-val" id="v29S1RuleScaleVal">100%</span>' +
        '<button type="button" class="v29-scale-rst" id="v29S1RuleScaleRst" title="איפוס גודל הסרגל ל-100%">↺ 100%</button>';
      s1g1.appendChild(s1ScaleRow);

      const s1g1Row2 = document.createElement('div');
      s1g1Row2.className = 'v29-grid2';
      s1g1Row2.style.marginTop = '10px';
      const fnltEl = $('fnlt');
      const fnalEl = $('fnal');
      if (fnltEl) s1g1Row2.appendChild(mountControlIntoField(fnltEl, 'נוסח הכותרת', { wrapId: 'v29S1CapTxtWrap' }));
      if (fnalEl) s1g1Row2.appendChild(mountControlIntoField(fnalEl, 'יישור הכותרת', { wrapId: 'v29S1CapAlignWrap' }));
      s1g1.appendChild(s1g1Row2);

      // S1 Custom image upload box (reusing exact existing #v20FnRule* controls!)
      const s1Upload = document.createElement('div');
      s1Upload.className = 'v29-upload-box';
      s1Upload.innerHTML =
        '<div class="v29-upload-head">' +
          '<span>תמונת פס / עיטור אישי מהמחשב (מחליף את הקו הרגיל)</span>' +
          '<div class="v29-btn-row" id="v29S1ImgBtns"></div>' +
        '</div>' +
        '<div class="v29-grid2" id="v29S1ImgDims"></div>';
      const s1Btns = s1Upload.querySelector('#v29S1ImgBtns');
      const s1ImgBtn = $('v20FnRuleImgBtn');
      const s1ImgClr = $('v20FnRuleImgClear');
      if (s1ImgBtn) { s1ImgBtn.className = 'v29-btn'; s1ImgBtn.textContent = '🖼 ייבא תמונה'; s1Btns.appendChild(s1ImgBtn); }
      const s1DemoBtn = document.createElement('button');
      s1DemoBtn.type = 'button';
      s1DemoBtn.className = 'v29-btn';
      s1DemoBtn.id = 'v29S1DemoOrn';
      s1DemoBtn.textContent = 'עיטור לדוגמה';
      s1Btns.appendChild(s1DemoBtn);
      if (s1ImgClr) { s1ImgClr.className = 'v29-btn danger'; s1ImgClr.textContent = 'הסר תמונה'; s1Btns.appendChild(s1ImgClr); }
      const s1Dims = s1Upload.querySelector('#v29S1ImgDims');
      if ($('v20FnRuleH')) s1Dims.appendChild(mountControlIntoField($('v20FnRuleH'), 'גובה התמונה (נקודות)'));
      if ($('v20FnRuleW')) s1Dims.appendChild(mountControlIntoField($('v20FnRuleW'), 'רוחב התמונה (%)'));
      if ($('v20FnRuleImgPrev')) s1Upload.appendChild($('v20FnRuleImgPrev'));
      s1g1.appendChild(s1Upload);
      secABody.appendChild(s1g1);

      // S1 Group 2: אות ציון וגופן
      const s1g2 = document.createElement('div');
      s1g2.className = 'v29-group';
      s1g2.innerHTML = '<div class="v29-group-title"><span class="v29-group-num">2</span>אות ציון וגופן</div>';
      const s1g2Grid = document.createElement('div');
      s1g2Grid.className = 'v29-grid3';
      if ($('fnam')) s1g2Grid.appendChild(mountControlIntoField($('fnam'), 'סוג אות הציון'));
      if ($('fnas')) s1g2Grid.appendChild(mountControlIntoField($('fnas'), 'עיצוב אות הציון'));
      if ($('fnsz')) s1g2Grid.appendChild(mountControlIntoField($('fnsz'), 'גודל הגופן (נקודות)'));
      s1g2.appendChild(s1g2Grid);
      const s1g2Toggles = document.createElement('div');
      s1g2Toggles.className = 'v29-toggles';
      if ($('fnDot')) {
        s1g2Toggles.appendChild(
          mountToggleRow($('fnDot'), 'הוסף נקודה אחרי מספר או אות ההערה', 'חל בעיצוב רגיל (למשל: 1. במקום 1)')
        );
      }
      s1g2.appendChild(s1g2Toggles);
      secABody.appendChild(s1g2);

      // Task 4: Reusable builder for "הפניה בתוך הטקסט" (System A & System B independent)
      const buildFnRefFontOptionsHtml = (selVal) => {
        const cur = String(selVal || '').replace(/^s:/, '').trim();
        const seen = new Set(['']);
        const addOpt = (arr, val, label) => {
          const k = String(val || '').trim();
          if (!k || seen.has(k)) return;
          seen.add(k);
          arr.push('<option value="' + esc(k) + '">' + esc(label || k) + '</option>');
        };
        const topOpts = ['<option value="">גופן הגוף (ברירת מחדל)</option>'];
        addOpt(topOpts, 'David', 'David (דוד)');
        addOpt(topOpts, 'David Libre', 'David Libre (דוד ליברה)');
        addOpt(topOpts, 'FrankRuehl', 'FrankRuehl (פרנק ריהל)');
        const userOpts = [];
        (S.cf || []).forEach((f) => { if (f && f.n) addOpt(userOpts, f.n, f.n); });
        const catOpts = [];
        if (typeof FONT_CATALOG !== 'undefined' && Array.isArray(FONT_CATALOG)) {
          FONT_CATALOG.forEach((item) => {
            if (item && item.id) addOpt(catOpts, item.id, item.title ? (item.title + ' (' + item.id + ')') : item.id);
            (item && item.freeWeb || []).forEach((w) => addOpt(catOpts, w, w));
          });
        }
        const sysOpts = [];
        if (typeof SYSF !== 'undefined' && Array.isArray(SYSF)) {
          SYSF.forEach((n) => addOpt(sysOpts, n, n));
        }
        let html = topOpts.join('');
        if (userOpts.length) html += '<optgroup label="הגופנים שהוספת">' + userOpts.join('') + '</optgroup>';
        if (catOpts.length) html += '<optgroup label="גופני העורך">' + catOpts.join('') + '</optgroup>';
        if (sysOpts.length) html += '<optgroup label="גופני המחשב">' + sysOpts.join('') + '</optgroup>';
        if (cur && !seen.has(cur)) html += '<option value="' + esc(cur) + '">' + esc(cur) + '</option>';
        return html;
      };

      const buildInTextRefGroup = (isB) => {
        const sys = isB ? 'S2' : 'S1';
        const grp = document.createElement('div');
        grp.className = 'v29-group';
        grp.id = 'v29' + sys + 'InTextRefGroup';
        grp.innerHTML =
          '<div class="v29-fnref-head">' +
            '<div class="v29-group-title"><span class="v29-group-num">3</span>הפניה בתוך הטקסט</div>' +
            '<button type="button" class="v29-btn sm" id="v29' + sys + 'RefReset">↺ אפס להגדרות ברירת מחדל</button>' +
          '</div>' +
          '<div class="v29-fnref-preview" id="v29' + sys + 'RefPreview">' +
            '<span class="v29-fnref-preview-lbl">תצוגה מקדימה חיה של ההפניה בטקסט</span>' +
            '<span>וכך מבואר בגמרא</span><span id="v29' + sys + 'RefDemoMark">1</span><span> שאין הדבר כן</span>' +
          '</div>' +
          '<div class="v29-grid2">' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'RefType">סוג ההפניה</label>' +
              '<select id="v29' + sys + 'RefType">' +
                '<option value="num">מספרים (1, 2, 3)</option>' +
                '<option value="heb">אותיות עבריות (א, ב, ג)</option>' +
                '<option value="star">כוכבית (*)</option>' +
                '<option value="custom">סמל אישי</option>' +
              '</select>' +
            '</div>' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'RefBr">סוגריים</label>' +
              '<select id="v29' + sys + 'RefBr">' +
                '<option value="none">ללא</option>' +
                '<option value="paren">עגולים ( )</option>' +
                '<option value="bracket">מרובעים [ ]</option>' +
                '<option value="brace">מסולסלים { }</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div class="v29-field" id="v29' + sys + 'RefCustomWrap" style="margin-top:10px" hidden>' +
            '<label for="v29' + sys + 'RefCustom">סמל אישי (תו אחד או יותר)</label>' +
            '<input id="v29' + sys + 'RefCustom" type="text" placeholder="לדוגמה: † או ✦ או **" autocomplete="off">' +
          '</div>' +
          '<div class="v29-field" style="margin-top:10px">' +
            '<label>צורת ההצגה</label>' +
            '<div class="v29-fnref-pos-seg" id="v29' + sys + 'RefPosSeg" role="radiogroup">' +
              '<button type="button" class="v29-fnref-pos-btn" data-ref-pos="sup">עילי (מעל השורה)</button>' +
              '<button type="button" class="v29-fnref-pos-btn" data-ref-pos="sub">תחתי (מתחת לשורה)</button>' +
              '<button type="button" class="v29-fnref-pos-btn" data-ref-pos="inline">בגובה הטקסט (בקו השורה)</button>' +
            '</div>' +
          '</div>' +
          '<div class="v29-grid3" style="margin-top:10px">' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'RefFont">גופן ההפניה</label>' +
              '<select id="v29' + sys + 'RefFont">' + buildFnRefFontOptionsHtml('') + '</select>' +
            '</div>' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'RefSz">גודל (נקודות)</label>' +
              '<input id="v29' + sys + 'RefSz" type="number" min="5" max="18" step="0.5" value="8">' +
            '</div>' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'RefBold">משקל</label>' +
              '<select id="v29' + sys + 'RefBold">' +
                '<option value="0">רגיל</option>' +
                '<option value="1">מודגש</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div class="v29-field" style="margin-top:10px">' +
            '<label>צבע ההפניה</label>' +
            '<div class="v29-fnref-color-row" id="v29' + sys + 'RefColRow">' +
              '<button type="button" class="v29-fnref-col-btn" data-ref-col=""><span class="v29-fnref-swatch" style="background:#111111"></span>שחור</button>' +
              '<button type="button" class="v29-fnref-col-btn" data-ref-col="#555555"><span class="v29-fnref-swatch" style="background:#555555"></span>אפור</button>' +
              '<button type="button" class="v29-fnref-col-btn" data-ref-col="#1d4ed8"><span class="v29-fnref-swatch" style="background:#1d4ed8"></span>כחול</button>' +
              '<input type="color" class="v29-fnref-col-pick" id="v29' + sys + 'RefColor" value="#111111" title="בחירת צבע חופשית">' +
            '</div>' +
          '</div>';
        return grp;
      };

      window.refreshFnRefFontSelects = function refreshFnRefFontSelects() {
        [['S1', false], ['S2', true]].forEach(([sys, isB]) => {
          const sel = $('v29' + sys + 'RefFont');
          if (!sel) return;
          const cfg = typeof window.getEffectiveFnRefCfg === 'function' ? window.getEffectiveFnRefCfg(isB) : { font: '' };
          sel.innerHTML = buildFnRefFontOptionsHtml(cfg.font);
          sel.value = cfg.font || '';
        });
      };

      secABody.appendChild(buildInTextRefGroup(false));

      // S1 Group 4: טורים וזרימת ההערות
      const s1g3 = document.createElement('div');
      s1g3.className = 'v29-group';
      s1g3.innerHTML = '<div class="v29-group-title"><span class="v29-group-num">4</span>טורים וזרימת ההערות</div>';
      const s1g3Grid = document.createElement('div');
      s1g3Grid.className = 'v29-grid2';
      if ($('fncGal')) s1g3Grid.appendChild(mountControlIntoField($('fncGal'), 'מספר טורים'));
      if ($('fnr')) s1g3Grid.appendChild(mountControlIntoField($('fnr'), 'סידור ההערות'));
      s1g3.appendChild(s1g3Grid);
      const s1g3Toggles = document.createElement('div');
      s1g3Toggles.className = 'v29-toggles';
      if ($('fnColBal')) {
        s1g3Toggles.appendChild(
          mountToggleRow($('fnColBal'), 'יישור ואיזון טורים', 'מיישר את השורות ומאזן את אורך הטורים למראה אחיד')
        );
      }
      s1g3.appendChild(s1g3Toggles);
      secABody.appendChild(s1g3);

      // S1 Group 5: צורת הפסקה, כניסה תלויה ומרווחים
      const s1g4 = document.createElement('div');
      s1g4.className = 'v29-group';
      s1g4.innerHTML = '<div class="v29-group-title"><span class="v29-group-num">5</span>צורת הפסקה, כניסה תלויה ומרווחים</div>';
      const s1g4Row1 = document.createElement('div');
      s1g4Row1.className = 'v29-grid3';
      if ($('fnh')) s1g4Row1.appendChild(mountControlIntoField($('fnh'), 'צורת ההערה'));
      if ($('fnHangMode')) s1g4Row1.appendChild(mountControlIntoField($('fnHangMode'), 'רוחב הכניסה התלויה', { wrapId: 'v29S1HangModeWrap' }));
      if ($('fnHangPt')) s1g4Row1.appendChild(mountControlIntoField($('fnHangPt'), 'רוחב כניסה קבוע (נק׳)', { wrapId: 'v29S1HangPtWrap' }));
      s1g4.appendChild(s1g4Row1);

      const s1g4Row2 = document.createElement('div');
      s1g4Row2.className = 'v29-grid2';
      s1g4Row2.style.marginTop = '10px';
      if ($('fnNoteGap')) s1g4Row2.appendChild(mountControlIntoField($('fnNoteGap'), 'מרווח בין הערה להערה (נק׳)'));
      if ($('fnParaGap')) s1g4Row2.appendChild(mountControlIntoField($('fnParaGap'), 'מרווח בין פסקאות באותה הערה (נק׳)'));
      s1g4.appendChild(s1g4Row2);

      const s1g4Toggles = document.createElement('div');
      s1g4Toggles.className = 'v29-toggles';
      if ($('fni')) {
        s1g4Toggles.appendChild(
          mountToggleRow($('fni'), 'הזחה קלה בתחילת כל הערה חדשה', 'השורה הראשונה נכנסת מעט פנימה ולא צמודה לקצה')
        );
      }
      s1g4.appendChild(s1g4Toggles);
      secABody.appendChild(s1g4);

      // Shared builders for Group 6 ("כותרות בהערות") & Group 7 ("עיצוב פנימי בהערה")
      const activeHeadLevel = { S1: 1, S2: 1 };
      const buildFnHeadingsGroup = (isB) => {
        const sys = isB ? 'S2' : 'S1';
        const grp = document.createElement('div');
        grp.className = 'v29-group';
        grp.id = 'v29' + sys + 'FnHeadingsGroup';
        grp.innerHTML =
          '<div class="v29-fnref-head">' +
            '<div class="v29-group-title"><span class="v29-group-num">6</span>כותרות בהערות' + (isB ? ' (מערכת ב׳)' : '') + '</div>' +
            '<button type="button" class="v29-btn sm" id="v29' + sys + 'HeadReset">↺ איפוס ברירות מחדל</button>' +
          '</div>' +
          '<p class="v29-hint-inline" style="margin:0 0 8px;font-size:11.5px;color:#64748b">כותרות פנימיות להערות שוליים בלבד (מופרדות לגמרי מכותרות הספר, נשארות תמיד צמודות לפסקה שאחריהן).</p>' +
          '<div class="v29-fnh-lvtabs" id="v29' + sys + 'HeadLvTabs" role="tablist">' +
            '<button type="button" class="v29-fnh-lvtab active" data-lv="1">כותרת הערה 1</button>' +
            '<button type="button" class="v29-fnh-lvtab" data-lv="2">כותרת הערה 2</button>' +
            '<button type="button" class="v29-fnh-lvtab" data-lv="3">כותרת הערה 3</button>' +
          '</div>' +
          '<div class="v29-fnh-live-box" id="v29' + sys + 'HeadLivePrev"></div>' +
          '<div class="v29-grid3" style="margin-top:10px">' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'HeadFont">גופן</label>' +
              '<select id="v29' + sys + 'HeadFont">' + buildFnRefFontOptionsHtml('') + '</select>' +
            '</div>' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'HeadSz">גודל (נקודות)</label>' +
              '<input id="v29' + sys + 'HeadSz" type="number" min="5" max="24" step="0.5" placeholder="' + (isB ? 'כמו ההערה' : '10.5') + '">' +
            '</div>' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'HeadBold">הדגשה</label>' +
              '<select id="v29' + sys + 'HeadBold"><option value="1">מודגש</option><option value="0">רגיל</option></select>' +
            '</div>' +
          '</div>' +
          '<div class="v29-grid3" style="margin-top:10px">' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'HeadAlign">יישור</label>' +
              '<select id="v29' + sys + 'HeadAlign">' +
                '<option value="right">ימין</option>' +
                '<option value="center">מרכז</option>' +
                '<option value="left">שמאל</option>' +
                '<option value="justify">דו-צדדי</option>' +
              '</select>' +
            '</div>' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'HeadMt">ריווח לפני (נק׳)</label>' +
              '<input id="v29' + sys + 'HeadMt" type="number" min="0" max="40" step="0.5">' +
            '</div>' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'HeadMb">ריווח אחרי (נק׳)</label>' +
              '<input id="v29' + sys + 'HeadMb" type="number" min="0" max="40" step="0.5">' +
            '</div>' +
          '</div>' +
          '<div class="v29-grid2" style="margin-top:10px">' +
            '<div class="v29-field">' +
              '<label>צבע כותרת</label>' +
              '<div style="display:flex;align-items:center;gap:6px">' +
                '<input type="color" id="v29' + sys + 'HeadColor" value="#111111" style="width:42px;height:34px;padding:2px">' +
                '<button type="button" class="v29-btn sm" id="v29' + sys + 'HeadColorRst">כמו טקסט ההערה</button>' +
              '</div>' +
            '</div>' +
            '<div class="v29-field" id="v29' + sys + 'HeadDecoWrap">' +
              '<label for="v29' + sys + 'HeadDeco">קישוט משני הצדדים (לכותרת 1)</label>' +
              '<div style="display:flex;align-items:center;gap:6px">' +
                '<input id="v29' + sys + 'HeadDeco" type="text" maxlength="6" placeholder="ללא קישוט" style="width:84px;text-align:center">' +
                '<button type="button" class="v29-btn sm" data-deco="">ללא</button>' +
                '<button type="button" class="v29-btn sm" data-deco="❖">❖</button>' +
                '<button type="button" class="v29-btn sm" data-deco="✦">✦</button>' +
                '<button type="button" class="v29-btn sm" data-deco="◆">◆</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        return grp;
      };

      const buildFnAutoRulesGroup = (isB) => {
        const sys = isB ? 'S2' : 'S1';
        const gNum = isB ? '7' : '7';
        const grp = document.createElement('div');
        grp.className = 'v29-group';
        grp.id = 'v29' + sys + 'FnAutoGroup';
        grp.innerHTML =
          '<div class="v29-group-title"><span class="v29-group-num">' + gNum + '</span>עיצוב פנימי בהערה' + (isB ? ' (מערכת ב׳)' : '') + '</div>' +
          '<div class="v29-fna-live-box" id="v29' + sys + 'AutoLivePrev"></div>' +
          '<div class="v29-toggles" style="margin-top:8px" id="v29' + sys + 'AutoToggles"></div>' +
          '<div class="v29-grid3" id="v29' + sys + 'LeadSubRow" style="margin-top:8px">' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'LeadMode">סיום הפתיחה המודגשת</label>' +
              '<select id="v29' + sys + 'LeadMode">' +
                '<option value="colon">עד נקודתיים (:)</option>' +
                '<option value="words">מספר מילים קבוע</option>' +
              '</select>' +
            '</div>' +
            '<div class="v29-field" id="v29' + sys + 'LeadWordsWrap">' +
              '<label for="v29' + sys + 'LeadWords">מספר מילים להדגשה (1–6)</label>' +
              '<input id="v29' + sys + 'LeadWords" type="number" min="1" max="6" step="1" value="2">' +
            '</div>' +
            '<div class="v29-field">' +
              '<label>צבע פתיחה (רשות)</label>' +
              '<div style="display:flex;align-items:center;gap:6px">' +
                '<input type="color" id="v29' + sys + 'LeadColor" value="#111111" style="width:42px;height:34px;padding:2px">' +
                '<button type="button" class="v29-btn sm" id="v29' + sys + 'LeadColorRst">כמו הטקסט</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="v29-toggles" style="margin-top:10px" id="v29' + sys + 'ParToggles"></div>' +
          '<div class="v29-grid2" id="v29' + sys + 'ParSubRow" style="margin-top:8px">' +
            '<div class="v29-field">' +
              '<label for="v29' + sys + 'ParSmallPct">גודל טקסט בסוגריים (% מגופן ההערה)</label>' +
              '<input id="v29' + sys + 'ParSmallPct" type="number" min="50" max="100" step="5" value="80">' +
            '</div>' +
          '</div>' +
          '<p style="margin:8px 0 0;font-size:11px;color:#64748b">פועל באופן לא הרסני בתצוגה, ב-PDF ובייצוא ל-Word (לא משנה את תוכן ההערה ולא חל על כותרות).</p>';

        const leadCb = document.createElement('input');
        leadCb.type = 'checkbox';
        leadCb.id = 'v29' + sys + 'LeadBold';
        grp.querySelector('#v29' + sys + 'AutoToggles').appendChild(
          mountToggleRow(leadCb, 'הדגש פתיחת הערה (דיבור המתחיל)', 'מדגיש אוטומטית את מילות הפתיחה של כל הערה (למשל עד נקודתיים או N מילים)')
        );
        const parCb = document.createElement('input');
        parCb.type = 'checkbox';
        parCb.id = 'v29' + sys + 'ParSmall';
        grp.querySelector('#v29' + sys + 'ParToggles').appendChild(
          mountToggleRow(parCb, 'הקטנה אוטומטית של סוגריים (מראי מקומות)', 'מקטין מראי מקומות בתוך (…) או […] בפסקאות רגילות בהערות')
        );
        return grp;
      };

      window.refreshFnHeadFontSelects = function refreshFnHeadFontSelects() {
        [['S1', false], ['S2', true]].forEach(([sys, isB]) => {
          const sel = $('v29' + sys + 'HeadFont');
          if (!sel) return;
          const lv = activeHeadLevel[sys] || 1;
          const cfg = typeof window.getEffectiveFnHeadCfg === 'function' ? window.getEffectiveFnHeadCfg(isB, lv) : { font: '' };
          sel.innerHTML = buildFnRefFontOptionsHtml(cfg.font).replace('גופן הגוף (ברירת מחדל)', 'כמו גופן ההערה');
          sel.value = cfg.font || '';
        });
      };

      secABody.appendChild(buildFnHeadingsGroup(false));
      secABody.appendChild(buildFnAutoRulesGroup(false));

      // S1 Extra styling & notes manager (collapsible so zero options are lost!)
      const aMore = document.createElement('details');
      aMore.className = 'v28-fn-more-details';
      aMore.id = 'v29FnAMoreDetails';
      aMore.innerHTML =
        '<summary>צבע, עיצוב אות ציון וניהול הערות מערכת א׳</summary>' +
        '<div class="v28-fn-more-body">' +
          '<div class="v29-inline-bar" style="margin-bottom:10px">' +
            '<label class="v29-mini-ctl"><span>צבע טקסט א׳:</span><input type="color" id="v29FnColorA" value="#1b1b1b"><button type="button" class="v29-btn sm" id="v29FnColorARst">צבע רגיל</button></label>' +
            '<label class="v29-mini-ctl"><span>אות ציון:</span><select id="v29FnLblBoldA"><option value="1">מודגש</option><option value="0">רגיל</option></select></label>' +
            '<label class="v29-mini-ctl"><span>גודל (%):</span><input type="number" id="v29FnLblSizeA" min="60" max="180" step="5" style="width:62px"></label>' +
            '<label class="v29-mini-ctl"><span>צבע אות:</span><input type="color" id="v29FnLblColorA" value="#1b1b1b"><button type="button" class="v29-btn sm" id="v29FnLblColorARst">כמו הטקסט</button></label>' +
          '</div>' +
          '<div class="v28-fn-action-row" id="v29SecAActions"></div>' +
          '<div id="v29SecAListSlot"></div>' +
        '</div>';
      if ($('v2fn2')) { $('v2fn2').style.marginTop = '0'; aMore.querySelector('#v29SecAActions').appendChild($('v2fn2')); }
      if ($('fnlist')) aMore.querySelector('#v29SecAListSlot').appendChild($('fnlist'));
      secABody.appendChild(aMore);

      // Keep legacy #fnat hidden and synced with #fnlt so zero IDs break
      if ($('fnat')) {
        $('fnat').hidden = true;
        secABody.appendChild($('fnat'));
      }

      root.appendChild(secA);

      // =========================================================================
      // 5. CARD 2 — סגנון 2 — מערכת ב׳ (hidden initially until tab s2 clicked)
      // =========================================================================
      const secB = document.createElement('section');
      secB.className = 'v29-card v29-style-card s2 v28-fn-sec-b';
      secB.id = 'v28FnSecB';
      secB.hidden = true;
      secB.innerHTML =
        '<div class="v29-card-head">' +
          '<h2><span class="v29-dot v29-dot-s2"></span>סגנון 2 — מערכת ב׳ (הערות משניות)</h2>' +
          '<div class="v29-head-right">' +
            '<button type="button" class="v28-fnb-off-note" id="v28FnbOffNote" title="לחצו להפעלת הערות סוג ב׳">הפעל מערכת ב׳</button>' +
            '<label class="v29-head-switch" title="כאשר כבוי, הערות סוג ב׳ נשמרות במסמך אך מוסתרות מהתצוגה ומהסרגל">' +
              '<span>הפעל מערכת ב׳</span>' +
              '<span class="v29-switch"><input type="checkbox" id="v28FnbOnToggle"><span class="v29-slider"></span></span>' +
            '</label>' +
          '</div>' +
        '</div>' +
        '<div class="v29-card-body v28-fn-sec-b-body" id="v28FnSecBBody"></div>';
      const secBBody = secB.querySelector('#v28FnSecBBody');

      // Part 6.2: Short intro explanation at top of System B (סגנון 2 — מערכת ב׳)
      const s2Intro = document.createElement('div');
      s2Intro.className = 'v29-s2-intro';
      s2Intro.textContent = 'רוב המשתמשים אינם צריכים מערכת שנייה ואין צורך לגעת בה. מי שרוצה שני סוגי הערות, למשל 1 למקורות ו-2 לביאורים והרחבות, מפעיל כאן.';
      secBBody.appendChild(s2Intro);

      // S2 Group 1: קו הפרדה, כיתוב ועיטור עליון
      const s2g1 = document.createElement('div');
      s2g1.className = 'v29-group';
      s2g1.innerHTML =
        '<div class="v29-group-title"><span class="v29-group-num">1</span>קו הפרדה, כיתוב ועיטור עליון</div>' +
        '<div class="v29-grid2">' +
          '<div class="v29-field">' +
            '<label for="v28FnRuleB">סוג הקו מעל ההערות</label>' +
            '<select id="v28FnRuleB">' +
              '<option value="full">קו לרוחב מלא</option>' +
              '<option value="half">קו קצר בימין (חצי קו)</option>' +
              '<option value="dbl">קו כפול</option>' +
              '<option value="dot">קו מקווקו</option>' +
              '<option value="orn">עיטור מרכזי (❖)</option>' +
              '<option value="glow">סרגל מעוטר מובלט</option>' +
              '<option value="classic">סרגל קלאסי מעוטר</option>' +
              '<option value="none">ללא קו</option>' +
            '</select>' +
            '<div class="v28-orn-mini-prev" id="v28FnRulePrevB"></div>' +
          '</div>' +
          '<div class="v29-field">' +
            '<label for="v29FnbCapMode">כותרת מעל ההערות</label>' +
            '<select id="v29FnbCapMode">' +
              '<option value="none">בלי כיתוב</option>' +
              '<option value="center">בתוך הסרגל (במרכז)</option>' +
              '<option value="below">עם כיתוב (מתחת לקו)</option>' +
              '<option value="above">עם כיתוב (מעל הקו)</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="v29-scale-row" id="v29S2RuleScaleRow" style="margin-top:10px">' +
          '<label for="v29S2RuleScale"><b>גודל הסרגל המעוטר (פרופורציונלי):</b></label>' +
          '<input type="range" id="v29S2RuleScale" min="50" max="150" step="5" value="100">' +
          '<span class="v29-scale-val" id="v29S2RuleScaleVal">100%</span>' +
          '<button type="button" class="v29-scale-rst" id="v29S2RuleScaleRst" title="איפוס גודל הסרגל ל-100%">↺ 100%</button>' +
        '</div>' +
        '<div class="v29-grid2" style="margin-top:10px" id="v29S2CapRow"></div>' +
        '<div class="v29-upload-box">' +
          '<div class="v29-upload-head">' +
            '<span>תמונת פס / עיטור אישי מהמחשב (מחליף את הקו הרגיל)</span>' +
            '<div class="v29-btn-row">' +
              '<input type="file" id="v29S2ImgFile" accept="image/*" hidden>' +
              '<button class="v29-btn" type="button" id="v29S2ImgBtn">🖼 ייבא תמונה</button>' +
              '<button class="v29-btn" type="button" id="v29S2DemoOrn">עיטור לדוגמה</button>' +
              '<button class="v29-btn danger" type="button" id="v29S2ImgClear">הסר תמונה</button>' +
            '</div>' +
          '</div>' +
          '<div class="v29-grid2">' +
            '<div class="v29-field"><label for="v29S2ImgH">גובה התמונה (נקודות)</label><input id="v29S2ImgH" type="number" min="4" max="100" step="1" value="18"></div>' +
            '<div class="v29-field"><label for="v29S2ImgW">רוחב התמונה (%)</label><input id="v29S2ImgW" type="number" min="10" max="100" step="5" value="100"></div>' +
          '</div>' +
          '<div id="v29S2ImgPrev" class="hint" style="margin-top:4px"></div>' +
        '</div>';
      const s2CapRow = s2g1.querySelector('#v29S2CapRow');
      const fnbtEl = $('fnbt');
      if (fnbtEl) {
        fnbtEl.placeholder = 'לדוגמה: חילופי נוסחאות ומקורות';
        s2CapRow.appendChild(mountControlIntoField(fnbtEl, 'נוסח הכותרת', { wrapId: 'v29S2CapTxtWrap' }));
      }
      const s2AlSel = document.createElement('select');
      s2AlSel.id = 'v29FnbCapAlign';
      s2AlSel.innerHTML = '<option value="right">לימין</option><option value="center">למרכז</option><option value="left">לשמאל</option>';
      s2CapRow.appendChild(mountControlIntoField(s2AlSel, 'יישור הכותרת', { wrapId: 'v29S2CapAlignWrap' }));
      secBBody.appendChild(s2g1);

      // S2 Group 2: אות ציון וגופן
      const s2g2 = document.createElement('div');
      s2g2.className = 'v29-group';
      s2g2.innerHTML = '<div class="v29-group-title"><span class="v29-group-num">2</span>אות ציון וגופן</div>';
      const s2g2Grid = document.createElement('div');
      s2g2Grid.className = 'v29-grid3';
      if ($('fnbm2')) s2g2Grid.appendChild(mountControlIntoField($('fnbm2'), 'סוג אות הציון'));
      if ($('fnbs')) s2g2Grid.appendChild(mountControlIntoField($('fnbs'), 'עיצוב אות הציון'));
      const szBInp = document.createElement('input');
      szBInp.type = 'number';
      szBInp.id = 'v28FnSzB';
      szBInp.min = '5';
      szBInp.max = '18';
      szBInp.step = '0.5';
      szBInp.placeholder = 'כמו א׳';
      s2g2Grid.appendChild(mountControlIntoField(szBInp, 'גודל הגופן (נקודות)'));
      s2g2.appendChild(s2g2Grid);
      const s2g2Toggles = document.createElement('div');
      s2g2Toggles.className = 'v29-toggles';
      const s2DotCb = document.createElement('input');
      s2DotCb.type = 'checkbox';
      s2DotCb.id = 'v29FnbDot';
      s2g2Toggles.appendChild(
        mountToggleRow(s2DotCb, 'הוסף נקודה אחרי מספר או אות ההערה', 'חל בעיצוב רגיל (למשל: א. במקום א)')
      );
      s2g2.appendChild(s2g2Toggles);
      secBBody.appendChild(s2g2);

      // S2 Group 3: הפניה בתוך הטקסט (מערכת ב׳)
      secBBody.appendChild(buildInTextRefGroup(true));

      // S2 Group 4: טורים וזרימת ההערות
      const s2g3 = document.createElement('div');
      s2g3.className = 'v29-group';
      s2g3.innerHTML =
        '<div class="v29-group-title"><span class="v29-group-num">4</span>טורים וזרימת ההערות</div>' +
        '<div class="v29-grid2">' +
          '<div class="v29-field">' +
            '<label for="v29FnbCols">מספר טורים</label>' +
            '<select id="v29FnbCols">' +
              '<option value="">טור אחד</option>' +
              '<option value="2">2 טורים</option>' +
              '<option value="3">3 טורים</option>' +
              '<option value="4">4 טורים</option>' +
            '</select>' +
          '</div>' +
          '<div class="v29-field">' +
            '<label for="v29FnbFlow">סידור ההערות</label>' +
            '<select id="v29FnbFlow">' +
              '<option value="">כל הערה בשורה חדשה</option>' +
              '<option value="1">ברצף, הערה אחרי הערה באותה פסקה</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="v29-toggles" id="v29S2G3Toggles"></div>';
      const s2BalCb = document.createElement('input');
      s2BalCb.type = 'checkbox';
      s2BalCb.id = 'v29FnbBal';
      s2g3.querySelector('#v29S2G3Toggles').appendChild(
        mountToggleRow(s2BalCb, 'יישור ואיזון טורים', 'מיישר את השורות ומאזן את אורך הטורים למראה אחיד')
      );
      secBBody.appendChild(s2g3);

      // S2 Group 5: צורת הפסקה, כניסה תלויה ומרווחים
      const s2g4 = document.createElement('div');
      s2g4.className = 'v29-group';
      s2g4.innerHTML =
        '<div class="v29-group-title"><span class="v29-group-num">5</span>צורת הפסקה, כניסה תלויה ומרווחים</div>' +
        '<div class="v29-grid3">' +
          '<div class="v29-field">' +
            '<label for="v29FnbShape">צורת ההערה</label>' +
            '<select id="v29FnbShape">' +
              '<option value="">כל השורות מתחילות בימין</option>' +
              '<option value="hang">כניסה תלויה</option>' +
            '</select>' +
          '</div>' +
          '<div class="v29-field" id="v29S2HangModeWrap">' +
            '<label for="v29FnbHangMode">רוחב הכניסה התלויה</label>' +
            '<select id="v29FnbHangMode">' +
              '<option value="mark">לפי רוחב האות או המספר</option>' +
              '<option value="word">לפי רוחב המילה הראשונה בהערה</option>' +
              '<option value="fixed">רוחב קבוע (בנקודות)</option>' +
            '</select>' +
          '</div>' +
          '<div class="v29-field" id="v29S2HangPtWrap">' +
            '<label for="v29FnbHangPt">רוחב כניסה קבוע (נק׳)</label>' +
            '<input id="v29FnbHangPt" type="number" min="4" max="120" step="1" value="18">' +
          '</div>' +
        '</div>' +
        '<div class="v29-grid2" style="margin-top:10px">' +
          '<div class="v29-field"><label for="v29FnbGap">מרווח בין הערה להערה (נק׳)</label><input id="v29FnbGap" type="number" min="0" max="30" step="0.5" value="2"></div>' +
          '<div class="v29-field"><label for="v29FnbParaGap">מרווח בין פסקאות באותה הערה (נק׳)</label><input id="v29FnbParaGap" type="number" min="0" max="24" step="0.2" value="1.2"></div>' +
        '</div>' +
        '<div class="v29-toggles" id="v29S2G4Toggles"></div>';
      const s2IndCb = document.createElement('input');
      s2IndCb.type = 'checkbox';
      s2IndCb.id = 'v29FnbInd';
      s2g4.querySelector('#v29S2G4Toggles').appendChild(
        mountToggleRow(s2IndCb, 'הזחה קלה בתחילת כל הערה חדשה', 'השורה הראשונה נכנסת מעט פנימה ולא צמודה לקצה')
      );
      secBBody.appendChild(s2g4);
      secBBody.appendChild(buildFnHeadingsGroup(true));
      secBBody.appendChild(buildFnAutoRulesGroup(true));

      // S2 Extra styling, management & guide (collapsible, preserving ALL previous V28 options!)
      const bMore = document.createElement('details');
      bMore.className = 'v28-fn-more-details';
      bMore.id = 'v28FnBMoreDetails';
      bMore.innerHTML =
        '<summary>גופן, צבע, מיקום נפרד, ניהול הערות והדרכה למערכת ב׳</summary>' +
        '<div class="v28-fn-more-body">' +
          '<div class="v29-grid3" style="margin-bottom:10px">' +
            '<div class="v29-field">' +
              '<label for="v28FnPlaceB">מיקום הערות סוג ב׳</label>' +
              '<select id="v28FnPlaceB">' +
                '<option value="bottom">בתחתית כל עמוד</option>' +
                '<option value="chapter">בסוף כל פרק</option>' +
                '<option value="book">בסוף הספר</option>' +
              '</select>' +
            '</div>' +
            '<div class="v29-field">' +
              '<label for="v28FnFontB">גופן הערות סוג ב׳</label>' +
              '<select id="v28FnFontB">' + buildFontOptionsHtml(S.fnbFont || '') + '</select>' +
            '</div>' +
            '<div class="v29-field">' +
              '<label>צבע טקסט (סוג ב׳)</label>' +
              '<div style="display:flex;align-items:center;gap:6px">' +
                '<input type="color" id="v28FnColorB" value="#1b1b1b" style="width:42px;height:34px;padding:2px">' +
                '<button type="button" class="v29-btn sm" id="v28FnColorBRst">צבע רגיל</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="v29-inline-bar" style="margin-bottom:10px">' +
            '<strong style="font-size:12px;color:#1e293b">עיצוב אות הציון (סוג ב׳):</strong>' +
            '<label class="v29-mini-ctl"><span>משקל:</span><select id="v28FnLblBoldB"><option value="1">מודגש</option><option value="0">רגיל</option></select></label>' +
            '<label class="v29-mini-ctl"><span>גודל (%):</span><input type="number" id="v28FnLblSizeB" min="60" max="180" step="5" style="width:62px"></label>' +
            '<label class="v29-mini-ctl"><span>צבע:</span><input type="color" id="v28FnLblColorB" value="#1b1b1b"><button type="button" class="v29-btn sm" id="v28FnLblColorBRst">כמו הטקסט</button></label>' +
            '<button type="button" class="v29-btn sm" id="v28FnLblResetB">↺ איפוס</button>' +
          '</div>' +
          '<div class="v28-fn-action-row" id="v29SecBActions"></div>' +
          '<div id="v29SecBListSlot"></div>' +
          '<div class="v28-fn-guide-card" id="v28FnGuideCard" style="margin-top:10px">' +
            '<button type="button" class="v28-fn-guide-hdr" id="v28FnGuideToggle" aria-expanded="false">' +
              '<span>📖 יצירת שתי סדרות נפרדות של הערות שוליים באותו מסמך</span>' +
              '<span class="v28-fn-guide-arrow">▼</span>' +
            '</button>' +
            '<div class="v28-fn-guide-body">' +
              '<p style="margin:0 0 6px;font-weight:600">אם הכוונה היא שיהיו במסמך שני סוגי הערות נפרדים (למשל: הערות ביאורים ממוספרות 1, 2, 3 והערות מקור באותיות א׳, ב׳, ג׳):</p>' +
              '<p style="margin:0 0 6px">ב-Microsoft Word: מפרידים בין הסדרות באמצעות הערות שוליים (Footnotes) מול הערות סיום (Endnotes), וממקמים את שתיהן בתחתית העמוד:</p>' +
              '<ol style="margin:4px 0 8px;padding-inline-start:20px;line-height:1.55">' +
                '<li>בלשונית הפניות (References), לחץ על החץ הקטן בפינה של קבוצת הערות שוליים כדי לפתוח את חלון ההגדרות המלא.</li>' +
                '<li>בחר באפשרות הערות סיום (Endnotes).</li>' +
                '<li>בתיבת המיקום שלידן, שנה מ"סוף המסמך" ל-סוף המקטע (End of section).</li>' +
                '<li>שנה את תבנית המספר (Number format) לאותיות (א, ב, ג או a, b, c) כדי להבדיל בינן לבין הערות השוליים הרגילות, ולחץ על החל (Apply).</li>' +
                '<li>כעת תוכל לבחור בכל פעם דרך לשונית הפניות אם להוסיף הערת שוליים (סדרה 1) או הערת סיום (סדרה 2).</li>' +
              '</ol>' +
              '<div class="v28-fn-guide-summary">בעורך: הערות שוליים רגילות של Word מיובאות כסוג א׳, והערות סיום של Word מיובאות כסוג ב׳.</div>' +
              '<div class="v28-fn-guide-keys">' +
                '<h6>⌨️ קיצורי מקלדת</h6>' +
                '<div>• הוספת הערה סוג א׳ בנקודת הסמן: <b id="v28GuideKeyA">' + formatFnKeyBinding(keys.a, true) + '</b></div>' +
                '<div>• הוספת הערה סוג ב׳ בנקודת הסמן (כאשר הערות סוג ב׳ מופעלות): <b id="v28GuideKeyB">' + formatFnKeyBinding(keys.b, true) + '</b></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      if ($('v2fnb')) { $('v2fnb').style.marginTop = '0'; bMore.querySelector('#v29SecBActions').appendChild($('v2fnb')); }
      if ($('fnlistb')) bMore.querySelector('#v29SecBListSlot').appendChild($('fnlistb'));
      const guideCard = bMore.querySelector('#v28FnGuideCard');
      const hdrBtn = bMore.querySelector('#v28FnGuideToggle');
      if (guideCard && hdrBtn) {
        hdrBtn.addEventListener('click', () => {
          const isOpen = guideCard.classList.toggle('open');
          hdrBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
      }
      secBBody.appendChild(bMore);

      // Preserve legacy hidden #fnbm control so zero IDs break
      if ($('fnbm')) {
        $('fnbm').hidden = true;
        secBBody.appendChild($('fnbm'));
      }

      root.appendChild(secB);

      // Footer note
      const footNote = document.createElement('p');
      footNote.className = 'v29-foot-note';
      footNote.textContent = 'בייצוא לקובץ Word, מערכת א׳ תופיע כהערות שוליים ומערכת ב׳ כהערות סיום.';
      root.appendChild(footNote);

      // Keep emptied legacy .grp shells hidden inside DOM so no IDs (e.g. #gfa) are lost
      const legacyShells = document.createElement('div');
      legacyShells.id = 'v28FnLegacyShells';
      legacyShells.hidden = true;
      legacyShells.style.display = 'none';
      existingGrps.forEach((grpEl) => {
        grpEl.hidden = true;
        grpEl.style.display = 'none';
        legacyShells.appendChild(grpEl);
      });

      gctl.appendChild(root);
      gctl.appendChild(legacyShells);
      pane.dataset.v28FnEnhanced = '1';

      // =========================================================================
      // EVENT WIRING
      // =========================================================================
      const triggerRenderAndSave = () => {
        if (typeof commit === 'function') commit();
        if (typeof applyV9 === 'function') applyV9();
        if (typeof window.setUI === 'function') window.setUI();
        if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
        else if (typeof window.render === 'function') window.render();
        if (typeof sched === 'function') sched();
        renderFootnotesLivePreviewV29();
      };

      // 2-tab switcher (System 1 vs System 2 ONLY)
      seg.querySelectorAll('.v29-seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          seg.querySelectorAll('.v29-seg-btn').forEach((b) => {
            const on = b === btn;
            b.classList.toggle('active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
          });
          const tab = btn.dataset.tab;
          secA.hidden = (tab !== 's1');
          secB.hidden = (tab !== 's2');
        });
      });

      // Live preview refresh on ANY change/input inside the footnotes pane (including master toggle)
      pane.addEventListener('change', () => setTimeout(renderFootnotesLivePreviewV29, 0));
      root.addEventListener('input', () => setTimeout(renderFootnotesLivePreviewV29, 0));

      // Live numeric input preview for System 1 fields whose legacy handlers only listen to change
      $('fnHangPt')?.addEventListener('input', () => {
        const v = parseFloat($('fnHangPt').value);
        if (!isNaN(v)) { S.fnHangPt = Math.max(4, Math.min(120, v)); renderFootnotesLivePreviewV29(); }
      });
      $('fnNoteGap')?.addEventListener('input', () => {
        const v = parseFloat($('fnNoteGap').value);
        if (!isNaN(v)) { S.fnNoteGap = Math.max(0, Math.min(30, v)); renderFootnotesLivePreviewV29(); }
      });
      $('fnParaGap')?.addEventListener('input', () => {
        const v = parseFloat($('fnParaGap').value);
        if (!isNaN(v)) { S.fnParaGap = Math.max(0, Math.min(24, v)); renderFootnotesLivePreviewV29(); }
      });

      // Keep legacy #fnat synced when user edits #fnlt
      if (fnltEl) {
        fnltEl.addEventListener('input', () => {
          S.fnlt = fnltEl.value;
          S.fnat = fnltEl.value;
          if ($('fnat')) $('fnat').value = fnltEl.value;
          renderFnOrnamentMiniPreview($('v28MainFnlMiniPrev'), S.fnl || 'full', S.fnlt);
          renderFootnotesLivePreviewV29();
        });
      }

      // System 1 proportional ornament divider scale slider (reuses S.fnRuleH / S.fnRuleW, 18pt = 100%)
      $('v29S1RuleScale')?.addEventListener('input', (e) => {
        const pct = Math.max(50, Math.min(150, Math.round(parseFloat(e.target.value) || 100)));
        S.fnRuleH = Math.round(18 * pct / 100 * 10) / 10;
        if ($('v29S1RuleScaleVal')) $('v29S1RuleScaleVal').textContent = pct + '%';
        if ($('v20FnRuleH')) $('v20FnRuleH').value = String(S.fnRuleH);
        renderFootnotesLivePreviewV29();
      });
      $('v29S1RuleScale')?.addEventListener('change', () => triggerRenderAndSave());
      $('v29S1RuleScaleRst')?.addEventListener('click', () => {
        S.fnRuleH = 18;
        S.fnRuleW = 100;
        if ($('v20FnRuleH')) $('v20FnRuleH').value = '18';
        if ($('v20FnRuleW')) $('v20FnRuleW').value = '100';
        syncFootnotesGalleryPaneV28();
        triggerRenderAndSave();
      });

      // System 1 demo ornament button
      $('v29S1DemoOrn')?.addEventListener('click', () => {
        S.fnRuleImg = V29_FN_DEMO_ORN_SVG;
        if ($('v20FnRuleImgPrev')) $('v20FnRuleImgPrev').textContent = '✓ עיטור לדוגמה פעיל';
        triggerRenderAndSave();
      });
      $('v20FnRuleImgBtn')?.addEventListener('click', () => setTimeout(renderFootnotesLivePreviewV29, 250));
      $('v20FnRuleImgClear')?.addEventListener('click', () => setTimeout(renderFootnotesLivePreviewV29, 40));

      // System 1 extra color & label styling
      $('v29FnColorA')?.addEventListener('input', (e) => { S.fnColorA = e.target.value; triggerRenderAndSave(); });
      $('v29FnColorARst')?.addEventListener('click', () => {
        S.fnColorA = '';
        if ($('v29FnColorA')) $('v29FnColorA').value = (S.co && S.co.tx) ? S.co.tx : '#1b1b1b';
        triggerRenderAndSave();
      });
      $('v29FnLblBoldA')?.addEventListener('change', (e) => { S.fnLblBoldA = e.target.value === '1'; triggerRenderAndSave(); });
      $('v29FnLblSizeA')?.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (!isNaN(v)) { S.fnLblSizeA = Math.max(60, Math.min(180, v)); triggerRenderAndSave(); }
      });
      $('v29FnLblColorA')?.addEventListener('input', (e) => { S.fnLblColorA = e.target.value; triggerRenderAndSave(); });
      $('v29FnLblColorARst')?.addEventListener('click', () => { S.fnLblColorA = ''; triggerRenderAndSave(); });

      // Full-width & Type B enable/disable
      $('v28FnbOffNote')?.addEventListener('click', () => { setFnbEnabledState(true); renderFootnotesLivePreviewV29(); });
      $('v28FnbOnToggle')?.addEventListener('change', (e) => { setFnbEnabledState(!!e.target.checked); renderFootnotesLivePreviewV29(); });
      $('v28FnFullWidthCb')?.addEventListener('change', (e) => { S.fnFullWidth = !!e.target.checked; triggerRenderAndSave(); });

      // System 2 independent divider, caption, proportional scale & custom image
      $('v28FnRuleB')?.addEventListener('change', (e) => {
        S.fnbl = e.target.value;
        if ((S.fnbl === 'glow' || S.fnbl === 'classic') && (!S.fnblp || S.fnblp === 'none') && !String(S.fnbt || '').trim()) {
          S.fnblp = 'center';
          S.fnbt = 'הערות וביאורים';
          if ($('v29FnbCapMode')) $('v29FnbCapMode').value = 'center';
          if ($('fnbt')) $('fnbt').value = S.fnbt;
        }
        renderFnOrnamentMiniPreview($('v28FnRulePrevB'), S.fnbl, S.fnbt);
        syncFootnotesGalleryPaneV28();
        triggerRenderAndSave();
      });
      $('fnbt')?.addEventListener('input', () => {
        renderFnOrnamentMiniPreview($('v28FnRulePrevB'), S.fnbl || 'dot', $('fnbt').value);
      });
      $('v29S2RuleScale')?.addEventListener('input', (e) => {
        const pct = Math.max(50, Math.min(150, Math.round(parseFloat(e.target.value) || 100)));
        S.fnbRuleH = Math.round(18 * pct / 100 * 10) / 10;
        if ($('v29S2RuleScaleVal')) $('v29S2RuleScaleVal').textContent = pct + '%';
        if ($('v29S2ImgH')) $('v29S2ImgH').value = String(S.fnbRuleH);
        renderFootnotesLivePreviewV29();
      });
      $('v29S2RuleScale')?.addEventListener('change', () => triggerRenderAndSave());
      $('v29S2RuleScaleRst')?.addEventListener('click', () => {
        S.fnbRuleH = 18;
        S.fnbRuleW = 100;
        if ($('v29S2ImgH')) $('v29S2ImgH').value = '18';
        if ($('v29S2ImgW')) $('v29S2ImgW').value = '100';
        syncFootnotesGalleryPaneV28();
        triggerRenderAndSave();
      });
      $('v29FnbCapMode')?.addEventListener('change', (e) => { S.fnblp = e.target.value; triggerRenderAndSave(); });
      $('v29FnbCapAlign')?.addEventListener('change', (e) => { S.fnbal = e.target.value; triggerRenderAndSave(); });
      $('v29S2ImgBtn')?.addEventListener('click', () => $('v29S2ImgFile')?.click());
      $('v29S2ImgFile')?.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          S.fnbRuleImg = String(ev.target.result || '');
          if ($('v29S2ImgPrev')) $('v29S2ImgPrev').textContent = '✓ תמונת קו הערות מערכת ב׳ פעילה';
          triggerRenderAndSave();
        };
        reader.readAsDataURL(f);
      });
      $('v29S2DemoOrn')?.addEventListener('click', () => {
        S.fnbRuleImg = V29_FN_DEMO_ORN_SVG;
        if ($('v29S2ImgPrev')) $('v29S2ImgPrev').textContent = '✓ עיטור לדוגמה פעיל למערכת ב׳';
        triggerRenderAndSave();
      });
      $('v29S2ImgClear')?.addEventListener('click', () => {
        S.fnbRuleImg = '';
        if ($('v29S2ImgFile')) $('v29S2ImgFile').value = '';
        if ($('v29S2ImgPrev')) $('v29S2ImgPrev').textContent = '';
        triggerRenderAndSave();
      });
      $('v29S2ImgH')?.addEventListener('input', (e) => {
        S.fnbRuleH = Math.max(4, Math.min(100, parseFloat(e.target.value) || 18));
        syncFootnotesGalleryPaneV28();
        triggerRenderAndSave();
      });
      $('v29S2ImgW')?.addEventListener('input', (e) => {
        S.fnbRuleW = Math.max(10, Math.min(100, parseFloat(e.target.value) || 100));
        syncFootnotesGalleryPaneV28();
        triggerRenderAndSave();
      });

      // Task 4: Wire in-text footnote reference controls for BOTH System A & System B
      const applyInTextRefUpdate = () => {
        if (typeof applyLook === 'function') applyLook();
        if (typeof window.syncAllFnSupMarkers === 'function') {
          window.syncAllFnSupMarkers(typeof ed !== 'undefined' ? ed : null);
        }
        syncFootnotesGalleryPaneV28();
        triggerRenderAndSave();
      };
      [['S1', false, 'fnRef'], ['S2', true, 'fnbRef']].forEach(([sys, isB, pre]) => {
        $('v29' + sys + 'RefType')?.addEventListener('change', (e) => {
          S[pre + 'Type'] = e.target.value || 'num';
          if (S[pre + 'Br'] === undefined) {
            const curCfg = typeof window.getEffectiveFnRefCfg === 'function' ? window.getEffectiveFnRefCfg(isB) : { br: 'none' };
            S[pre + 'Br'] = curCfg.br;
          }
          applyInTextRefUpdate();
        });
        $('v29' + sys + 'RefCustom')?.addEventListener('input', (e) => {
          S[pre + 'Custom'] = e.target.value;
          applyInTextRefUpdate();
        });
        $('v29' + sys + 'RefBr')?.addEventListener('change', (e) => {
          S[pre + 'Br'] = e.target.value || 'none';
          if (S[pre + 'Type'] === undefined) {
            const curCfg = typeof window.getEffectiveFnRefCfg === 'function' ? window.getEffectiveFnRefCfg(isB) : { type: isB ? 'heb' : 'num' };
            S[pre + 'Type'] = curCfg.type;
          }
          applyInTextRefUpdate();
        });
        $('v29' + sys + 'RefPosSeg')?.querySelectorAll('[data-ref-pos]').forEach((btn) => {
          btn.addEventListener('click', () => {
            S[pre + 'Pos'] = btn.getAttribute('data-ref-pos') || 'sup';
            applyInTextRefUpdate();
          });
        });
        $('v29' + sys + 'RefFont')?.addEventListener('change', (e) => {
          S[pre + 'Font'] = e.target.value || '';
          applyInTextRefUpdate();
        });
        $('v29' + sys + 'RefSz')?.addEventListener('input', (e) => {
          const v = parseFloat(e.target.value);
          if (Number.isFinite(v)) {
            S[pre + 'Sz'] = Math.max(5, Math.min(18, v));
            applyInTextRefUpdate();
          }
        });
        $('v29' + sys + 'RefBold')?.addEventListener('change', (e) => {
          S[pre + 'Bold'] = e.target.value === '1';
          applyInTextRefUpdate();
        });
        $('v29' + sys + 'RefColRow')?.querySelectorAll('[data-ref-col]').forEach((btn) => {
          btn.addEventListener('click', () => {
            S[pre + 'Color'] = btn.getAttribute('data-ref-col') || '';
            applyInTextRefUpdate();
          });
        });
        $('v29' + sys + 'RefColor')?.addEventListener('input', (e) => {
          S[pre + 'Color'] = e.target.value || '';
          applyInTextRefUpdate();
        });
        $('v29' + sys + 'RefReset')?.addEventListener('click', () => {
          S[pre + 'Type'] = isB ? 'heb' : 'num';
          S[pre + 'Custom'] = '';
          S[pre + 'Pos'] = 'sup';
          S[pre + 'Br'] = isB ? 'paren' : 'none';
          S[pre + 'Font'] = '';
          S[pre + 'Sz'] = 8;
          S[pre + 'Bold'] = false;
          S[pre + 'Color'] = '';
          applyInTextRefUpdate();
        });
      });

      // System 2 independent dot, columns, flow, balance, shape, hanging indent, gaps, first-line indent
      $('v29FnbDot')?.addEventListener('change', (e) => { S.fnbDot = !!e.target.checked; triggerRenderAndSave(); });
      $('v29FnbCols')?.addEventListener('change', (e) => { S.fnbc = e.target.value; triggerRenderAndSave(); });
      $('v29FnbFlow')?.addEventListener('change', (e) => { S.fnbr = e.target.value; triggerRenderAndSave(); });
      $('v29FnbBal')?.addEventListener('change', (e) => { S.fnbColBal = !!e.target.checked; triggerRenderAndSave(); });
      $('v29FnbShape')?.addEventListener('change', (e) => { S.fnbh = e.target.value; triggerRenderAndSave(); });
      $('v29FnbHangMode')?.addEventListener('change', (e) => { S.fnbHangMode = e.target.value || 'fixed'; triggerRenderAndSave(); });
      $('v29FnbHangPt')?.addEventListener('input', (e) => {
        const v = Math.max(4, Math.min(120, parseFloat(e.target.value) || 18));
        S.fnbHangPt = v;
        triggerRenderAndSave();
      });
      $('v29FnbGap')?.addEventListener('input', (e) => {
        S.fnbNoteGap = Math.max(0, Math.min(30, parseFloat(e.target.value) || 0));
        triggerRenderAndSave();
      });
      $('v29FnbParaGap')?.addEventListener('input', (e) => {
        S.fnbParaGap = Math.max(0, Math.min(24, parseFloat(e.target.value) || 0));
        triggerRenderAndSave();
      });
      $('v29FnbInd')?.addEventListener('change', (e) => { S.fnbi = !!e.target.checked; triggerRenderAndSave(); });

      // Keyboard shortcut recorder buttons
      const startRecording = (target) => {
        activeRecordingTarget = target;
        const btnA = $('v28KeyRecBtnA');
        const btnB = $('v28KeyRecBtnB');
        if (btnA) btnA.classList.toggle('recording', target === 'a');
        if (btnB) btnB.classList.toggle('recording', target === 'b');
        const activeBtn = target === 'a' ? btnA : btnB;
        if (activeBtn) activeBtn.textContent = 'לחץ על צירוף המקשים הרצוי';
        const errEl = $('v28KeyRecErr');
        if (errEl) errEl.textContent = '';
      };

      $('v28KeyRecBtnA')?.addEventListener('click', () => startRecording('a'));
      $('v28KeyRecBtnB')?.addEventListener('click', () => startRecording('b'));
      $('v28KeyResetBtnA')?.addEventListener('click', () => {
        activeRecordingTarget = null;
        $('v28KeyRecBtnA')?.classList.remove('recording');
        const ks = getActiveFnKeys();
        ks.a = cloneKeyDef(DEFAULT_FN_KEYS.a);
        if ($('v28KeyRecErr')) $('v28KeyRecErr').textContent = '';
        saveActiveFnKeys(ks);
      });
      $('v28KeyResetBtnB')?.addEventListener('click', () => {
        activeRecordingTarget = null;
        $('v28KeyRecBtnB')?.classList.remove('recording');
        const ks = getActiveFnKeys();
        ks.b = cloneKeyDef(DEFAULT_FN_KEYS.b);
        if ($('v28KeyRecErr')) $('v28KeyRecErr').textContent = '';
        saveActiveFnKeys(ks);
      });
      $('v28KeyResetAllBtn')?.addEventListener('click', () => {
        activeRecordingTarget = null;
        $('v28KeyRecBtnA')?.classList.remove('recording');
        $('v28KeyRecBtnB')?.classList.remove('recording');
        if ($('v28KeyRecErr')) $('v28KeyRecErr').textContent = '';
        saveActiveFnKeys({ a: cloneKeyDef(DEFAULT_FN_KEYS.a), b: cloneKeyDef(DEFAULT_FN_KEYS.b) });
      });

      // Series B extra controls (placement, font, size, color, label styling)
      $('v28FnPlaceB')?.addEventListener('change', (e) => { S.fnbPlaceMode = e.target.value; triggerRenderAndSave(); });
      $('v28FnFontB')?.addEventListener('change', (e) => { S.fnbFont = e.target.value; triggerRenderAndSave(); });
      $('v28FnSzB')?.addEventListener('input', (e) => {
        const raw = e.target.value.trim();
        S.fnbSz = raw === '' ? '' : (parseFloat(raw) || '');
        triggerRenderAndSave();
      });
      $('v28FnColorB')?.addEventListener('input', (e) => { S.fnColorB = e.target.value; triggerRenderAndSave(); });
      $('v28FnColorBRst')?.addEventListener('click', () => {
        S.fnColorB = '';
        if ($('v28FnColorB')) $('v28FnColorB').value = (S.co && S.co.tx) ? S.co.tx : '#1b1b1b';
        triggerRenderAndSave();
      });
      $('v28FnLblBoldB')?.addEventListener('change', (e) => { S.fnLblBoldB = e.target.value === '1'; triggerRenderAndSave(); });
      $('v28FnLblSizeB')?.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (!isNaN(v)) { S.fnLblSizeB = Math.max(60, Math.min(180, v)); triggerRenderAndSave(); }
      });
      $('v28FnLblColorB')?.addEventListener('input', (e) => { S.fnLblColorB = e.target.value; triggerRenderAndSave(); });
      $('v28FnLblColorBRst')?.addEventListener('click', () => { S.fnLblColorB = ''; triggerRenderAndSave(); });
      $('v28FnLblResetB')?.addEventListener('click', () => {
        S.fnLblBoldB = true;
        S.fnLblSizeB = 100;
        S.fnLblColorB = '';
        syncFootnotesGalleryPaneV28();
        triggerRenderAndSave();
      });

      // Task 7: Wire "כותרות בהערות" (Group 6) & "עיצוב פנימי בהערה" (Group 7) for System A & System B
      const applyFnTask7Update = () => {
        if (typeof applyLook === 'function') applyLook();
        syncFootnotesGalleryPaneV28();
        triggerRenderAndSave();
      };
      [['S1', false], ['S2', true]].forEach(([sys, isB]) => {
        const preBase = isB ? 'fbh' : 'fh';
        const tabs = $('v29' + sys + 'HeadLvTabs');
        tabs?.querySelectorAll('[data-lv]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const lv = parseInt(btn.getAttribute('data-lv'), 10) || 1;
            activeHeadLevel[sys] = lv;
            tabs.dataset.curLv = String(lv);
            syncFootnotesGalleryPaneV28();
          });
        });
        const curPre = () => preBase + (activeHeadLevel[sys] || 1);
        $('v29' + sys + 'HeadFont')?.addEventListener('change', (e) => {
          S[curPre() + 'Font'] = e.target.value || '';
          applyFnTask7Update();
        });
        $('v29' + sys + 'HeadSz')?.addEventListener('input', (e) => {
          const raw = e.target.value.trim();
          if (!raw && isB) { S[curPre() + 'Sz'] = ''; applyFnTask7Update(); return; }
          const v = parseFloat(raw);
          if (Number.isFinite(v) && v >= 5 && v <= 24) {
            S[curPre() + 'Sz'] = v;
            applyFnTask7Update();
          }
        });
        $('v29' + sys + 'HeadBold')?.addEventListener('change', (e) => {
          S[curPre() + 'Bold'] = e.target.value === '1';
          applyFnTask7Update();
        });
        $('v29' + sys + 'HeadAlign')?.addEventListener('change', (e) => {
          S[curPre() + 'Align'] = e.target.value || 'right';
          applyFnTask7Update();
        });
        $('v29' + sys + 'HeadMt')?.addEventListener('input', (e) => {
          const v = parseFloat(e.target.value);
          if (Number.isFinite(v)) { S[curPre() + 'Mt'] = Math.max(0, Math.min(40, v)); applyFnTask7Update(); }
        });
        $('v29' + sys + 'HeadMb')?.addEventListener('input', (e) => {
          const v = parseFloat(e.target.value);
          if (Number.isFinite(v)) { S[curPre() + 'Mb'] = Math.max(0, Math.min(40, v)); applyFnTask7Update(); }
        });
        $('v29' + sys + 'HeadColor')?.addEventListener('input', (e) => {
          S[curPre() + 'Color'] = e.target.value || '';
          applyFnTask7Update();
        });
        $('v29' + sys + 'HeadColorRst')?.addEventListener('click', () => {
          S[curPre() + 'Color'] = '';
          applyFnTask7Update();
        });
        $('v29' + sys + 'HeadDeco')?.addEventListener('input', (e) => {
          S[(isB ? 'fbh1' : 'fh1') + 'Deco'] = String(e.target.value || '').trim().slice(0, 6);
          applyFnTask7Update();
        });
        $('v29' + sys + 'HeadDecoWrap')?.querySelectorAll('[data-deco]').forEach((btn) => {
          btn.addEventListener('click', () => {
            S[(isB ? 'fbh1' : 'fh1') + 'Deco'] = btn.getAttribute('data-deco') || '';
            applyFnTask7Update();
          });
        });
        $('v29' + sys + 'HeadReset')?.addEventListener('click', () => {
          if (isB) {
            [1, 2, 3].forEach((lv) => {
              const p = 'fbh' + lv;
              S[p + 'Font'] = ''; S[p + 'Sz'] = ''; S[p + 'Bold'] = false;
              S[p + 'Color'] = ''; S[p + 'Align'] = 'right'; S[p + 'Mt'] = 1.5; S[p + 'Mb'] = 1;
            });
            S.fbh1Deco = '';
          } else {
            S.fh1Font = ''; S.fh1Sz = 10.5; S.fh1Bold = true; S.fh1Color = '#111111'; S.fh1Align = 'center'; S.fh1Mt = 5; S.fh1Mb = 2.5; S.fh1Deco = '❖';
            S.fh2Font = ''; S.fh2Sz = 9.5; S.fh2Bold = true; S.fh2Color = '#111111'; S.fh2Align = 'center'; S.fh2Mt = 3.5; S.fh2Mb = 1.5;
            S.fh3Font = ''; S.fh3Sz = 8.5; S.fh3Bold = false; S.fh3Color = '#333333'; S.fh3Align = 'right'; S.fh3Mt = 2; S.fh3Mb = 1;
          }
          applyFnTask7Update();
        });

        // Auto-rules bindings
        const ap = isB ? 'fnb' : 'fn';
        $('v29' + sys + 'LeadBold')?.addEventListener('change', (e) => { S[ap + 'LeadBold'] = !!e.target.checked; applyFnTask7Update(); });
        $('v29' + sys + 'LeadMode')?.addEventListener('change', (e) => { S[ap + 'LeadMode'] = e.target.value === 'words' ? 'words' : 'colon'; applyFnTask7Update(); });
        $('v29' + sys + 'LeadWords')?.addEventListener('input', (e) => {
          const v = parseInt(e.target.value, 10);
          if (Number.isFinite(v)) { S[ap + 'LeadWords'] = Math.max(1, Math.min(6, v)); applyFnTask7Update(); }
        });
        $('v29' + sys + 'LeadColor')?.addEventListener('input', (e) => { S[ap + 'LeadColor'] = e.target.value || ''; applyFnTask7Update(); });
        $('v29' + sys + 'LeadColorRst')?.addEventListener('click', () => { S[ap + 'LeadColor'] = ''; applyFnTask7Update(); });
        $('v29' + sys + 'ParSmall')?.addEventListener('change', (e) => { S[ap + 'ParSmall'] = !!e.target.checked; applyFnTask7Update(); });
        $('v29' + sys + 'ParSmallPct')?.addEventListener('input', (e) => {
          const v = parseFloat(e.target.value);
          if (Number.isFinite(v)) { S[ap + 'ParSmallPct'] = Math.max(50, Math.min(100, v)); applyFnTask7Update(); }
        });
      });

      window.__v26SyncFnHeadingPane = () => syncFootnotesGalleryPaneV28();
    }

    syncFootnotesGalleryPaneV28();
  }

  function renderGalleryFnMirrorLists() {}
  window.__v26RefreshGalleryFnLists = renderGalleryFnMirrorLists;

  function syncFootnotesGalleryPaneV28() {
    if (typeof S === 'undefined' || !S) return;
    // Ensure #v25EndnotesBox always lives in General card slot even if injected lazily by print-controls.js
    const endnotesSlot = $('v28FnEndnotesSlot');
    const endnotesBox = $('v25EndnotesBox');
    if (endnotesSlot && endnotesBox && endnotesBox.parentElement !== endnotesSlot) {
      endnotesSlot.appendChild(endnotesBox);
    }
    syncFnbVisibilityV28();
    updateFnShortcutTooltipsAndDocs();

    if ($('v28FnFullWidthCb')) $('v28FnFullWidthCb').checked = !!S.fnFullWidth;
    const normFnl = (S.fnl === 'right' || S.fnl === 'short') ? 'half' : (S.fnl === 'double' ? 'dbl' : (S.fnl === 'dash' ? 'dot' : (S.fnl || 'full')));
    if ($('fnl') && $('fnl').value !== normFnl && [...$('fnl').options].some((o) => o.value === normFnl)) {
      $('fnl').value = normFnl;
    }
    renderFnOrnamentMiniPreview($('v28MainFnlMiniPrev'), normFnl, S.fnlt || S.fnat);
    const s1ScalePct = Math.max(50, Math.min(150, Math.round((parseFloat(S.fnRuleH) || 18) / 18 * 100)));
    if ($('v29S1RuleScaleRow')) $('v29S1RuleScaleRow').hidden = !(normFnl === 'glow' || normFnl === 'classic') || !!S.fnRuleImg;
    if ($('v29S1RuleScale')) $('v29S1RuleScale').value = String(s1ScalePct);
    if ($('v29S1RuleScaleVal')) $('v29S1RuleScaleVal').textContent = s1ScalePct + '%';

    // Sync System 1 extra controls
    if ($('v29FnColorA')) $('v29FnColorA').value = S.fnColorA || ((S.co && S.co.tx) ? S.co.tx : '#1b1b1b');
    if ($('v29FnLblBoldA')) $('v29FnLblBoldA').value = S.fnLblBoldA !== false ? '1' : '0';
    if ($('v29FnLblSizeA')) $('v29FnLblSizeA').value = S.fnLblSizeA || 100;
    if ($('v29FnLblColorA')) $('v29FnLblColorA').value = S.fnLblColorA || ((S.co && S.co.tx) ? S.co.tx : '#1b1b1b');
    if ($('fnlt') && document.activeElement !== $('fnlt') && !S.fnlt && S.fnat) $('fnlt').value = S.fnat;

    // Sync System 2 controls
    if ($('fnbm2')) $('fnbm2').value = S.fnbm === 'num' ? 'num' : 'heb';
    if ($('fnbs')) $('fnbs').value = S.fnbs || 'paren';
    if ($('fnbt') && document.activeElement !== $('fnbt')) $('fnbt').value = S.fnbt || '';
    if ($('fnord')) $('fnord').value = S.fnord || '';
    if ($('v28FnPlaceB')) $('v28FnPlaceB').value = S.fnbPlaceMode || S.fnPlaceMode || 'bottom';
    if ($('v28FnFontB')) $('v28FnFontB').value = S.fnbFont || '';
    if ($('v28FnSzB') && document.activeElement !== $('v28FnSzB')) $('v28FnSzB').value = S.fnbSz || '';
    if ($('v28FnColorB')) $('v28FnColorB').value = S.fnColorB || ((S.co && S.co.tx) ? S.co.tx : '#1b1b1b');
    const ruleBVal = (S.fnbl === 'right' || S.fnbl === 'short') ? 'half' : (S.fnbl || 'dot');
    if ($('v28FnRuleB')) $('v28FnRuleB').value = ruleBVal;
    renderFnOrnamentMiniPreview($('v28FnRulePrevB'), ruleBVal, S.fnbt);
    const s2ScalePct = Math.max(50, Math.min(150, Math.round((parseFloat(S.fnbRuleH) || 18) / 18 * 100)));
    if ($('v29S2RuleScaleRow')) $('v29S2RuleScaleRow').hidden = !(ruleBVal === 'glow' || ruleBVal === 'classic') || !!S.fnbRuleImg;
    if ($('v29S2RuleScale')) $('v29S2RuleScale').value = String(s2ScalePct);
    if ($('v29S2RuleScaleVal')) $('v29S2RuleScaleVal').textContent = s2ScalePct + '%';
    if ($('v29FnbCapMode')) $('v29FnbCapMode').value = S.fnblp || 'none';
    if ($('v29FnbCapAlign')) $('v29FnbCapAlign').value = S.fnbal || 'right';
    if ($('v29S2ImgH')) $('v29S2ImgH').value = String(S.fnbRuleH ?? 18);
    if ($('v29S2ImgW')) $('v29S2ImgW').value = String(S.fnbRuleW ?? 100);
    if ($('v29S2ImgPrev')) $('v29S2ImgPrev').textContent = S.fnbRuleImg ? '✓ תמונת קו הערות מערכת ב׳ פעילה' : '';
    if ($('v29FnbDot')) $('v29FnbDot').checked = !!S.fnbDot;
    if ($('v29FnbCols')) $('v29FnbCols').value = ['2', '3', '4'].includes(String(S.fnbc)) ? String(S.fnbc) : '';
    if ($('v29FnbFlow')) $('v29FnbFlow').value = S.fnbr ? '1' : '';
    if ($('v29FnbBal')) $('v29FnbBal').checked = S.fnbColBal !== false;
    if ($('v29FnbShape')) $('v29FnbShape').value = S.fnbh === 'hang' ? 'hang' : '';
    if ($('v29FnbHangMode')) $('v29FnbHangMode').value = S.fnbHangMode || 'fixed';
    if ($('v29FnbHangPt')) $('v29FnbHangPt').value = String(S.fnbHangPt ?? 18);
    if ($('v29FnbGap')) $('v29FnbGap').value = String(S.fnbNoteGap ?? 2);
    if ($('v29FnbParaGap')) $('v29FnbParaGap').value = String(S.fnbParaGap ?? 1.2);
    if ($('v29FnbInd')) $('v29FnbInd').checked = !!S.fnbi;
    if ($('v28FnLblBoldB')) $('v28FnLblBoldB').value = S.fnLblBoldB !== false ? '1' : '0';
    if ($('v28FnLblSizeB')) $('v28FnLblSizeB').value = S.fnLblSizeB || 100;
    if ($('v28FnLblColorB')) $('v28FnLblColorB').value = S.fnLblColorB || ((S.co && S.co.tx) ? S.co.tx : '#1b1b1b');

    // Task 4: Sync in-text footnote reference controls & live sentence previews for System A & System B
    if (typeof window.refreshFnRefFontSelects === 'function') window.refreshFnRefFontSelects();
    [['S1', false], ['S2', true]].forEach(([sys, isB]) => {
      const cfg = typeof window.getEffectiveFnRefCfg === 'function'
        ? window.getEffectiveFnRefCfg(isB)
        : { type: isB ? 'heb' : 'num', br: isB ? 'paren' : 'none', pos: 'sup', font: '', sz: 8, bold: false, color: '', custom: '' };
      if ($('v29' + sys + 'RefType')) $('v29' + sys + 'RefType').value = cfg.type;
      if ($('v29' + sys + 'RefCustomWrap')) $('v29' + sys + 'RefCustomWrap').hidden = (cfg.type !== 'custom');
      if ($('v29' + sys + 'RefCustom') && document.activeElement !== $('v29' + sys + 'RefCustom')) $('v29' + sys + 'RefCustom').value = cfg.custom;
      if ($('v29' + sys + 'RefBr')) $('v29' + sys + 'RefBr').value = cfg.br;
      $('v29' + sys + 'RefPosSeg')?.querySelectorAll('[data-ref-pos]').forEach((btn) => {
        btn.classList.toggle('active', (btn.getAttribute('data-ref-pos') || '') === cfg.pos);
      });
      if ($('v29' + sys + 'RefFont')) $('v29' + sys + 'RefFont').value = cfg.font || '';
      if ($('v29' + sys + 'RefSz') && document.activeElement !== $('v29' + sys + 'RefSz')) $('v29' + sys + 'RefSz').value = String(cfg.sz);
      if ($('v29' + sys + 'RefBold')) $('v29' + sys + 'RefBold').value = cfg.bold ? '1' : '0';
      const curColLow = String(cfg.color || '').toLowerCase();
      $('v29' + sys + 'RefColRow')?.querySelectorAll('[data-ref-col]').forEach((btn) => {
        const v = String(btn.getAttribute('data-ref-col') || '').toLowerCase();
        const isBlack = !v && (!curColLow || curColLow === '#000000' || curColLow === '#111111' || curColLow === '#231f20');
        btn.classList.toggle('active', isBlack || (!!v && curColLow === v));
      });
      if ($('v29' + sys + 'RefColor') && document.activeElement !== $('v29' + sys + 'RefColor')) {
        $('v29' + sys + 'RefColor').value = /^#[0-9a-f]{6}$/i.test(cfg.color) ? cfg.color : '#111111';
      }
      const demo = $('v29' + sys + 'RefDemoMark');
      if (demo) {
        demo.textContent = typeof window.formatFnInTextMark === 'function' ? window.formatFnInTextMark(1, isB, cfg) : '1';
        demo.style.fontFamily = cfg.font ? (typeof stack === 'function' ? stack('s:' + cfg.font) : ("'" + cfg.font + "', serif")) : '';
        demo.style.fontSize = cfg.sz + 'pt';
        demo.style.fontWeight = cfg.bold ? '700' : '400';
        demo.style.color = cfg.color || '#111827';
        demo.style.verticalAlign = cfg.pos === 'sub' ? 'sub' : (cfg.pos === 'inline' ? 'baseline' : 'super');
        demo.style.lineHeight = cfg.pos === 'inline' ? 'inherit' : '0';
      }
    });

    // Task 7: Sync Footnote Headings ("כותרות בהערות") & Auto-Rules ("עיצוב פנימי בהערה") for System A & System B
    if (typeof window.refreshFnHeadFontSelects === 'function') window.refreshFnHeadFontSelects();
    [['S1', false], ['S2', true]].forEach(([sys, isB]) => {
      const lvTabs = $('v29' + sys + 'HeadLvTabs');
      let curLv = 1;
      const activeBtn = lvTabs?.querySelector('.v29-fnh-lvtab.active');
      if (activeBtn) curLv = parseInt(activeBtn.getAttribute('data-lv'), 10) || 1;
      // Check activeHeadLevel lookup fallback via data attribute on tabs container
      if (lvTabs && lvTabs.dataset.curLv) curLv = parseInt(lvTabs.dataset.curLv, 10) || curLv;
      lvTabs?.querySelectorAll('[data-lv]').forEach((b) => {
        const bLv = parseInt(b.getAttribute('data-lv'), 10);
        if (!b._lvSavedBound) {
          b._lvSavedBound = true;
          b.addEventListener('click', () => { if (lvTabs) lvTabs.dataset.curLv = String(bLv); });
        }
        b.classList.toggle('active', bLv === curLv);
      });
      if (typeof window.getEffectiveFnHeadCfg === 'function') {
        const cfg = window.getEffectiveFnHeadCfg(isB, curLv);
        const hFontSel = $('v29' + sys + 'HeadFont');
        if (hFontSel) hFontSel.value = cfg.font || '';
        const hSzInp = $('v29' + sys + 'HeadSz');
        if (hSzInp && document.activeElement !== hSzInp) {
          hSzInp.value = cfg.hasExplicitSz ? String(cfg.sz) : '';
          hSzInp.placeholder = isB ? 'כמו ההערה' : String(cfg.sz);
        }
        if ($('v29' + sys + 'HeadBold')) $('v29' + sys + 'HeadBold').value = cfg.bold ? '1' : '0';
        if ($('v29' + sys + 'HeadAlign')) $('v29' + sys + 'HeadAlign').value = cfg.align;
        if ($('v29' + sys + 'HeadMt') && document.activeElement !== $('v29' + sys + 'HeadMt')) $('v29' + sys + 'HeadMt').value = String(cfg.mt);
        if ($('v29' + sys + 'HeadMb') && document.activeElement !== $('v29' + sys + 'HeadMb')) $('v29' + sys + 'HeadMb').value = String(cfg.mb);
        if ($('v29' + sys + 'HeadColor') && document.activeElement !== $('v29' + sys + 'HeadColor')) {
          $('v29' + sys + 'HeadColor').value = /^#[0-9a-f]{6}$/i.test(cfg.color) ? cfg.color : '#111111';
        }
        const decoWrap = $('v29' + sys + 'HeadDecoWrap');
        if (decoWrap) decoWrap.hidden = curLv !== 1;
        if (curLv === 1 && $('v29' + sys + 'HeadDeco') && document.activeElement !== $('v29' + sys + 'HeadDeco')) {
          $('v29' + sys + 'HeadDeco').value = cfg.deco || '';
        }
        const prevBox = $('v29' + sys + 'HeadLivePrev');
        if (prevBox) {
          const samples = [
            [1, 'סעיף א'],
            [2, 'הכשר הראש לאכילה'],
            [3, 'הכרעת הפוסקים']
          ];
          prevBox.innerHTML = samples.map(([l, label]) => {
            const c = window.getEffectiveFnHeadCfg(isB, l);
            const fCss = c.font ? (typeof stack === 'function' ? stack('s:' + c.font) : ("'" + c.font + "', serif")) : 'var(--bf, serif)';
            const txt = (l === 1 && c.deco) ? (esc(c.deco) + ' ' + label + ' ' + esc(c.deco)) : label;
            return '<div class="v29-fnh-prev-line' + (l === curLv ? ' cur' : '') + '" style="font-family:' + fCss + ';font-size:' + c.sz + 'pt;font-weight:' + (c.bold ? '700' : '400') + ';color:' + (c.color || '#1b1b1b') + ';text-align:' + c.align + ';margin-top:' + Math.min(8, c.mt) + 'pt;margin-bottom:' + Math.min(6, c.mb) + 'pt">' + txt + '</div>';
          }).join('');
        }
      }
      if (typeof window.getEffectiveFnAutoCfg === 'function') {
        const ac = window.getEffectiveFnAutoCfg(isB);
        if ($('v29' + sys + 'LeadBold')) $('v29' + sys + 'LeadBold').checked = !!ac.leadBold;
        if ($('v29' + sys + 'LeadMode')) $('v29' + sys + 'LeadMode').value = ac.leadMode;
        if ($('v29' + sys + 'LeadWords') && document.activeElement !== $('v29' + sys + 'LeadWords')) $('v29' + sys + 'LeadWords').value = String(ac.leadWords);
        if ($('v29' + sys + 'LeadWordsWrap')) $('v29' + sys + 'LeadWordsWrap').classList.toggle('dimmed', !ac.leadBold || ac.leadMode !== 'words');
        if ($('v29' + sys + 'LeadSubRow')) $('v29' + sys + 'LeadSubRow').classList.toggle('dimmed', !ac.leadBold);
        if ($('v29' + sys + 'LeadColor') && document.activeElement !== $('v29' + sys + 'LeadColor')) {
          $('v29' + sys + 'LeadColor').value = /^#[0-9a-f]{6}$/i.test(ac.leadColor) ? ac.leadColor : '#111111';
        }
        if ($('v29' + sys + 'ParSmall')) $('v29' + sys + 'ParSmall').checked = !!ac.parSmall;
        if ($('v29' + sys + 'ParSmallPct') && document.activeElement !== $('v29' + sys + 'ParSmallPct')) $('v29' + sys + 'ParSmallPct').value = String(ac.parSmallPct);
        if ($('v29' + sys + 'ParSubRow')) $('v29' + sys + 'ParSubRow').classList.toggle('dimmed', !ac.parSmall);
        const aPrev = $('v29' + sys + 'AutoLivePrev');
        if (aPrev && typeof window.applyFnAutoRulesToHtml === 'function') {
          const sampleHtml = 'רש״י שם (שבת לא ע״א): שיקבע לו זמן לתורה, וראה עוד (רמב״ם שם).';
          aPrev.innerHTML = '<span style="color:#64748b;font-size:10.5px;margin-left:6px">דוגמה חיה:</span>' + window.applyFnAutoRulesToHtml(esc(sampleHtml), ac);
        }
      }
    });

    renderFootnotesLivePreviewV29();
  }
  window.__v27SyncDualFnUi = syncFootnotesGalleryPaneV28;

  /* ============================================================================
     Task C — Heading Ornaments (.ornament-banner) in Gallery -> "כותרות 1, 2, 3"
     ============================================================================ */
  function renderHeadingBannerMiniPreview(container, val, titleSample) {
    if (!container) return;
    if (val === 'banner') {
      container.innerHTML = `<div class="ornament-banner">${titleSample || 'כותרת מעוטרת'}</div>`;
    } else {
      container.innerHTML = '<span style="font-size:11px;color:#94a3b8">ללא מסגרת מעוטרת</span>';
    }
  }

  // Part 3.3: Classic ornamental heading banner is now a native heading gallery card ('banner').
  // #v28HeadingBannersBox UI removed; keep backward-compat sync for old saved books with h1Banner/h2Banner/h3Banner.
  function enhanceHeadingBannerOrnamentsV28() {
    const oldBox = $('v28HeadingBannersBox');
    if (oldBox) oldBox.remove();
    if (typeof S === 'undefined' || !S) return;
    let migrated = false;
    if (S.h1Banner === 'banner' && S.tst !== 'banner') { S.tst = 'banner'; migrated = true; }
    if (S.h2Banner === 'banner' && S.sbs !== 'banner') { S.sbs = 'banner'; migrated = true; }
    if (S.h3Banner === 'banner' && S.chs !== 'banner') { S.chs = 'banner'; migrated = true; }
    if (migrated && typeof applyLook === 'function') {
      try { applyLook(); } catch (_) {}
    }
  }

  /* ============================================================================
     Follow-up #9 — Parts 4.1, 4.2 & 4.3:
     Redesigned "מילת פתיחה" (6 simple independent toggles) + "סוף פסקה" (#lcb)
     ============================================================================ */
  function enhanceParagraphOpeningV29() {
    const pane = document.querySelector('#galpanes .gpane[data-id="par"]');
    if (!pane || typeof S === 'undefined' || !S) return;
    const gctl = pane.querySelector('.gctl') || pane;
    const legacyGrp = ($('fwm') && $('fwm').closest('.grp')) || $('v29LegacyParFwGrp');
    if (legacyGrp) {
      legacyGrp.id = 'v29LegacyParFwGrp';
      legacyGrp.style.display = 'none';
    }

    if (!$('v29ParOpenBox')) {
      const openBox = document.createElement('div');
      openBox.className = 'grp v29-par-box';
      openBox.id = 'v29ParOpenBox';
      openBox.innerHTML =
        '<h3>מילת פתיחה</h3>' +
        '<div class="v29-par-items">' +
          '<div class="v29-par-item">' +
            '<label class="chk"><input type="checkbox" id="v29FwWin"> <b>חלון</b> — השורה השנייה נכנסת מתחת למילה הפותחת</label>' +
          '</div>' +
          '<div class="v29-par-item">' +
            '<label class="chk"><input type="checkbox" id="v29FwInd"> <b>הזחה קטנה לפני המילה</b></label>' +
            '<div class="v29-par-sub" id="v29FwIndSub" hidden>' +
              '<label class="v29-par-inline">גודל ההזחה (נקודות): <input type="number" id="v29FwIndPt" min="2" max="60" step="0.5" value="14"></label>' +
            '</div>' +
          '</div>' +
          '<div class="v29-par-item">' +
            '<label class="chk"><input type="checkbox" id="v29FwBold"> <b>מודגשת</b> — המילה הראשונה בכל פסקה מודגשת</label>' +
          '</div>' +
          '<div class="v29-par-item">' +
            '<label class="chk"><input type="checkbox" id="v29FwBig"> <b>גדולה יותר</b></label>' +
            '<div class="v29-par-sub" id="v29FwBigSub" hidden>' +
              '<label class="v29-par-inline">גודל המילה הפותחת (% מגודל הטקסט): <input type="number" id="v29FwBigPct" min="105" max="250" step="5" value="125"><span>%</span></label>' +
              '<div class="v29-fwwin-sub">' +
                '<div class="v29-fwwin-row">' +
                  '<span class="v29-fwwin-lbl">יישור אנכי של מילת הפתיחה:</span>' +
                  '<div class="v29-valign-seg" id="v29FwValignSeg" role="radiogroup" aria-label="יישור אנכי של מילת פתיחה">' +
                    '<button type="button" class="v29-valign-btn" data-fw-valign="top" title="החלק העליון של המילה מיושר עם ראש השורה הראשונה וצונח כלפי מטה">עליון (Drop Cap)</button>' +
                    '<button type="button" class="v29-valign-btn" data-fw-valign="middle" title="המילה ממורכזת אנכית ביחס לשורות החלון">אמצע</button>' +
                    '<button type="button" class="v29-valign-btn" data-fw-valign="bottom" title="קו הבסיס מיושר לשורה הראשונה והמילה מתרוממת כלפי מעלה">תחתון (Raised Cap)</button>' +
                  '</div>' +
                '</div>' +
                '<div class="v29-fwwin-row">' +
                  '<span class="v29-fwwin-lbl">היסט אנכי ידני (יישור אופטי):</span>' +
                  '<div class="v29-voff-row">' +
                    '<input type="range" id="v29FwVoffRng" min="-20" max="20" step="0.5" value="0" aria-label="היסט אנכי ידני">' +
                    '<input type="number" id="v29FwVoffNum" min="-20" max="20" step="0.5" value="0" aria-label="ערך היסט אנכי בנקודות">' +
                    '<span class="v29-voff-unit">pt</span>' +
                    '<button type="button" class="btn sm v29-voff-rst" id="v29FwVoffRst" title="איפוס היסט אנכי ל-0">↺ 0</button>' +
                  '</div>' +
                '</div>' +
                '<div class="v29-fwwin-hint">חיובי מוריד למטה, שלילי מעלה למעלה — מתווסף על גבי מצב היישור בלי לשנות את מרווח השורות.</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="v29-par-item">' +
            '<label class="chk"><input type="checkbox" id="v29FwFontOn"> <b>גופן אחר</b> — בחירת גופן שונה למילה הפותחת</label>' +
            '<div class="v29-par-sub" id="v29FwFontSub" hidden>' +
              '<label class="v29-par-inline">גופן למילה הפותחת: <select id="v29FwFontSel"></select></label>' +
            '</div>' +
          '</div>' +
          '<div class="v29-par-item">' +
            '<label class="chk"><input type="checkbox" id="v29FwNumOn"> <b>סוגי סעיפים ממוספרים</b> — קביעה מה מודגש בפתח סעיף</label>' +
            '<div class="v29-par-sub" id="v29FwNumSub" hidden>' +
              '<div class="v29-fwnum-grid" id="v29FwNumGrid">' +
                '<button type="button" class="v29-fwnum-card" data-num-mode="num">' +
                  '<div class="v29-fwnum-samples"><span><b>א)</b> והנה</span><span><b>1.</b> בדברי</span><span><b>(א)</b> אמר</span></div>' +
                  '<div class="v29-fwnum-lbl">האות / המספר בלבד</div>' +
                '</button>' +
                '<button type="button" class="v29-fwnum-card" data-num-mode="after">' +
                  '<div class="v29-fwnum-samples"><span>א) <b>והנה</b></span><span>1. <b>בדברי</b></span><span>(א) <b>אמר</b></span></div>' +
                  '<div class="v29-fwnum-lbl">המילה שאחרי הסימון</div>' +
                '</button>' +
                '<button type="button" class="v29-fwnum-card" data-num-mode="both">' +
                  '<div class="v29-fwnum-samples"><span><b>א) והנה</b></span><span><b>1. בדברי</b></span><span><b>(א) אמר</b></span></div>' +
                  '<div class="v29-fwnum-lbl">הסימון והמילה יחד</div>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      const endBox = document.createElement('div');
      endBox.className = 'grp v29-par-box';
      endBox.id = 'v29ParEndBox';
      endBox.innerHTML =
        '<h3>סוף פסקה</h3>' +
        '<label class="chk" style="margin:0"><input type="checkbox" id="v29ParLastCenter"> <b>השורה האחרונה בכל פסקה ממורכזת</b> (סוף הפסקה באמצע)</label>';

      const quoteBox = document.createElement('div');
      quoteBox.className = 'grp v29-par-box';
      quoteBox.id = 'v29QuoteBox';
      quoteBox.innerHTML =
        '<h3>צורת הציטוט</h3>' +
        '<div class="v29-quote-grid" id="v29QuoteGrid" role="radiogroup" aria-label="צורת הציטוט">' +
          '<button type="button" class="v29-quote-btn" data-qst="bar" role="radio" aria-checked="true">' +
            '<span class="v29-quote-sample v29-qs-bar">לפיכך נקבעו הדברים...</span>' +
            '<span class="v29-quote-lbl">פס בצד (ברירת מחדל)</span>' +
          '</button>' +
          '<button type="button" class="v29-quote-btn" data-qst="italic" role="radio" aria-checked="false">' +
            '<span class="v29-quote-sample v29-qs-italic">לפיכך נקבעו הדברים...</span>' +
            '<span class="v29-quote-lbl">כתב נטוי (ללא פס)</span>' +
          '</button>' +
          '<button type="button" class="v29-quote-btn" data-qst="both" role="radio" aria-checked="false">' +
            '<span class="v29-quote-sample v29-qs-both">לפיכך נקבעו הדברים...</span>' +
            '<span class="v29-quote-lbl">פס בצד + כתב נטוי</span>' +
          '</button>' +
        '</div>';

      if (legacyGrp && legacyGrp.parentNode) {
        legacyGrp.parentNode.insertBefore(openBox, legacyGrp.nextSibling);
        openBox.insertAdjacentElement('afterend', endBox);
        endBox.insertAdjacentElement('afterend', quoteBox);
      } else {
        gctl.appendChild(openBox);
        gctl.appendChild(endBox);
        gctl.appendChild(quoteBox);
      }
      openBox.querySelector('h3').onclick = () => openBox.classList.toggle('fold');
      endBox.querySelector('h3').onclick = () => endBox.classList.toggle('fold');
      quoteBox.querySelector('h3').onclick = () => quoteBox.classList.toggle('fold');

      const syncParFontOptions = () => {
        const dst = $('v29FwFontSel');
        if (!dst) return;
        const src = $('fo_fw') && $('fo_fw').options.length > 1 ? $('fo_fw') : ($('fo_body') || $('fo_head'));
        if (!src) return;
        const cur = (S.fo && S.fo.fw) || S.fwf || '';
        dst.innerHTML = [...src.options].filter((o) => o.value).map((o) =>
          '<option value="' + o.value + '">' + o.textContent + '</option>'
        ).join('');
        if (cur && ![...dst.options].some((o) => o.value === cur)) {
          dst.insertAdjacentHTML('beforeend', '<option value="' + cur + '">' + cur.replace(/^s:/, '') + '</option>');
        }
        if (cur) dst.value = cur;
      };

      const applyParChange = () => {
        if (typeof applyV9 === 'function') applyV9();
        if (typeof applyLook === 'function') applyLook();
        if (typeof refreshParPrev === 'function') { try { refreshParPrev(); } catch (_) {} }
        if (typeof window.renderKeepScroll === 'function') window.renderKeepScroll();
        else if (typeof render === 'function') render();
        if (typeof mark === 'function') mark();
        if (typeof sched === 'function') sched();
      };

      const syncParOpeningUi = () => {
        if (typeof S === 'undefined' || !S) return;
        syncParFontOptions();
        const bs = (+S.bs > 0 ? +S.bs : 11.333);

        // 1. חלון
        const winOn = !!(S.fwd && String(S.fwd).trim() !== '' && S.fwd !== '0');
        if ($('v29FwWin')) $('v29FwWin').checked = winOn;
        const valign = ['top', 'middle', 'bottom'].includes(S.fwValign) ? S.fwValign : 'top';
        document.querySelectorAll('#v29FwValignSeg .v29-valign-btn').forEach((btn) => {
          const isSel = btn.getAttribute('data-fw-valign') === valign;
          btn.classList.toggle('sel', isSel);
          btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        });
        const voffRaw = parseFloat(S.fwVoff);
        const voff = Number.isFinite(voffRaw) ? Math.max(-20, Math.min(20, Math.round(voffRaw * 2) / 2)) : 0;
        if ($('v29FwVoffRng') && document.activeElement !== $('v29FwVoffRng')) $('v29FwVoffRng').value = String(voff);
        if ($('v29FwVoffNum') && document.activeElement !== $('v29FwVoffNum')) $('v29FwVoffNum').value = String(voff);

        // 2. הזחה קטנה לפני המילה
        const indOn = S.ind !== false && (+S.indv > 0 || S.ind === true);
        if ($('v29FwInd')) $('v29FwInd').checked = indOn;
        if ($('v29FwIndSub')) $('v29FwIndSub').hidden = !indOn;
        if ($('v29FwIndPt') && document.activeElement !== $('v29FwIndPt')) {
          $('v29FwIndPt').value = String(+S.indv > 0 ? +S.indv : 14);
        }

        // 3. מודגשת
        if ($('v29FwBold')) $('v29FwBold').checked = !!S.fwb;

        // 4. גדולה יותר (אחוזים, מסונכרן עם S.fwsz)
        const bigOn = (+S.fwsz > 0 && (+S.fwsz > bs * 1.01 || S.fwBigOn === true));
        const pct = (+S.fwBigPct >= 105 && +S.fwBigPct <= 250)
          ? Math.round(+S.fwBigPct)
          : (bigOn ? Math.max(105, Math.min(250, Math.round((+S.fwsz / bs) * 100))) : 125);
        if ($('v29FwBig')) $('v29FwBig').checked = bigOn;
        if ($('v29FwBigSub')) $('v29FwBigSub').hidden = !bigOn;
        if ($('v29FwBigPct') && document.activeElement !== $('v29FwBigPct')) $('v29FwBigPct').value = String(pct);

        // 5. גופן אחר
        const fwFont = (S.fo && S.fo.fw) || S.fwf || '';
        const fontOn = !!fwFont;
        if ($('v29FwFontOn')) $('v29FwFontOn').checked = fontOn;
        if ($('v29FwFontSub')) $('v29FwFontSub').hidden = !fontOn;
        if ($('v29FwFontSel') && fwFont) $('v29FwFontSel').value = fwFont;

        // 6. סוגי סעיפים ממוספרים
        const numMode = ['num', 'after', 'both'].includes(S.fwNumMode) ? S.fwNumMode : (S.fwNum ? 'both' : 'num');
        const numOn = !!(S.fwNumSpecial || S.fwNum || numMode === 'after' || numMode === 'both');
        if ($('v29FwNumOn')) $('v29FwNumOn').checked = numOn;
        if ($('v29FwNumSub')) $('v29FwNumSub').hidden = !numOn;
        document.querySelectorAll('#v29FwNumGrid .v29-fwnum-card').forEach((card) => {
          card.classList.toggle('sel', card.getAttribute('data-num-mode') === numMode);
        });

        // Part 4.3: סוף פסקה (השורה האחרונה ממורכזת)
        if ($('v29ParLastCenter')) $('v29ParLastCenter').checked = !!S.lcb;

        // צורת הציטוט (bar / italic / both)
        const qst = ['bar', 'italic', 'both'].includes(S.qst) ? S.qst : 'bar';
        document.querySelectorAll('#v29QuoteGrid .v29-quote-btn').forEach((btn) => {
          const isSel = btn.getAttribute('data-qst') === qst;
          btn.classList.toggle('sel', isSel);
          btn.setAttribute('aria-checked', isSel ? 'true' : 'false');
        });
      };
      window.__v29SyncParOpeningUi = syncParOpeningUi;

      // Wire events
      $('v29FwWin').onchange = (e) => {
        if (typeof commit === 'function') commit();
        if (e.target.checked) {
          S.fwd = S._prevFwd || '1.6';
        } else {
          if (S.fwd) S._prevFwd = S.fwd;
          S.fwd = '';
        }
        if ($('fwd')) $('fwd').value = S.fwd;
        syncParOpeningUi();
        applyParChange();
        if (typeof commit === 'function') commit();
      };

      document.querySelectorAll('#v29FwValignSeg .v29-valign-btn').forEach((btn) => {
        btn.onclick = () => {
          if (typeof commit === 'function') commit();
          const mode = btn.getAttribute('data-fw-valign') || 'top';
          S.fwValign = ['top', 'middle', 'bottom'].includes(mode) ? mode : 'top';
          syncParOpeningUi();
          applyParChange();
          if (typeof commit === 'function') commit();
        };
      });

      const applyFwVoff = (raw, isCommit) => {
        const parsed = parseFloat(raw);
        const clamped = Number.isFinite(parsed) ? Math.max(-20, Math.min(20, Math.round(parsed * 2) / 2)) : 0;
        S.fwVoff = clamped;
        if ($('v29FwVoffRng') && document.activeElement !== $('v29FwVoffRng')) $('v29FwVoffRng').value = String(clamped);
        if ($('v29FwVoffNum') && document.activeElement !== $('v29FwVoffNum')) $('v29FwVoffNum').value = String(clamped);
        document.body.style.setProperty('--fw-voff', clamped + 'pt');
        document.documentElement.style.setProperty('--fw-voff', clamped + 'pt');
        if (typeof applyV9 === 'function') applyV9();
        if (typeof refreshParPrev === 'function') { try { refreshParPrev(); } catch (_) {} }
        if (isCommit) {
          applyParChange();
          if (typeof commit === 'function') commit();
        }
      };
      if ($('v29FwVoffRng')) {
        $('v29FwVoffRng').oninput = (e) => applyFwVoff(e.target.value, false);
        $('v29FwVoffRng').onchange = (e) => { if (typeof commit === 'function') commit(); applyFwVoff(e.target.value, true); };
      }
      if ($('v29FwVoffNum')) {
        $('v29FwVoffNum').oninput = (e) => { if (e.target.value !== '' && e.target.value !== '-') applyFwVoff(e.target.value, false); };
        $('v29FwVoffNum').onchange = (e) => { if (typeof commit === 'function') commit(); applyFwVoff(e.target.value, true); };
      }
      if ($('v29FwVoffRst')) {
        $('v29FwVoffRst').onclick = () => {
          if (typeof commit === 'function') commit();
          if ($('v29FwVoffRng')) $('v29FwVoffRng').value = '0';
          if ($('v29FwVoffNum')) $('v29FwVoffNum').value = '0';
          applyFwVoff(0, true);
        };
      }

      $('v29FwInd').onchange = (e) => {
        if (typeof commit === 'function') commit();
        const on = !!e.target.checked;
        S.ind = on;
        if (on && !(Number(S.indv) > 0)) S.indv = 14;
        if ($('ind')) $('ind').checked = on;
        if ($('fwm')) $('fwm').value = on ? '1' : '0';
        if ($('indv')) $('indv').value = String(on ? (+S.indv || 14) : 0);
        syncParOpeningUi();
        applyParChange();
        if (typeof commit === 'function') commit();
      };

      $('v29FwIndPt').onchange = (e) => {
        if (typeof commit === 'function') commit();
        const v = Math.max(2, Math.min(60, parseFloat(e.target.value) || 14));
        S.ind = true;
        S.indv = v;
        if ($('ind')) $('ind').checked = true;
        if ($('fwm')) $('fwm').value = '1';
        if ($('indv')) $('indv').value = String(v);
        syncParOpeningUi();
        applyParChange();
        if (typeof commit === 'function') commit();
      };

      $('v29FwBold').onchange = (e) => {
        const nextChecked = !!e.target.checked;
        if (typeof window.__v29SetGlobalFwb === 'function') {
          window.__v29SetGlobalFwb(nextChecked, () => {
            syncParOpeningUi();
            if (typeof refreshParPrev === 'function') { try { refreshParPrev(); } catch (_) {} }
          });
          return;
        }
        if (typeof commit === 'function') commit();
        S.fwb = nextChecked;
        if ($('fwb')) $('fwb').checked = S.fwb;
        applyParChange();
        if (typeof commit === 'function') commit();
      };

      document.querySelectorAll('#v29QuoteGrid .v29-quote-btn').forEach((btn) => {
        btn.onclick = () => {
          if (typeof commit === 'function') commit();
          const v = btn.getAttribute('data-qst') || 'bar';
          S.qst = ['bar', 'italic', 'both'].includes(v) ? v : 'bar';
          syncParOpeningUi();
          applyParChange();
          if (typeof commit === 'function') commit();
        };
      });

      const applyBigPct = (pctRaw) => {
        const bs = (+S.bs > 0 ? +S.bs : 11.333);
        const pct = Math.max(105, Math.min(250, Math.round(parseFloat(pctRaw) || 125)));
        S.fwBigOn = true;
        S.fwBigPct = pct;
        S.fwsz = Math.round((bs * pct / 100) * 100) / 100;
        if ($('fwsz')) $('fwsz').value = String(S.fwsz);
      };

      $('v29FwBig').onchange = (e) => {
        if (typeof commit === 'function') commit();
        if (e.target.checked) {
          applyBigPct($('v29FwBigPct') ? $('v29FwBigPct').value : (S.fwBigPct || 125));
        } else {
          S.fwBigOn = false;
          S.fwsz = null;
          if ($('fwsz')) $('fwsz').value = '';
        }
        syncParOpeningUi();
        applyParChange();
        if (typeof commit === 'function') commit();
      };

      $('v29FwBigPct').onchange = (e) => {
        if (typeof commit === 'function') commit();
        applyBigPct(e.target.value);
        syncParOpeningUi();
        applyParChange();
        if (typeof commit === 'function') commit();
      };

      $('v29FwFontOn').onchange = (e) => {
        if (typeof commit === 'function') commit();
        syncParFontOptions();
        if (!S.fo) S.fo = {};
        if (e.target.checked) {
          const sel = $('v29FwFontSel');
          const pick = S._prevFwFont || (sel && sel.value) || 's:FrankRuehl';
          S.fo.fw = pick;
          S.fwf = pick;
          if ($('fo_fw')) $('fo_fw').value = pick;
        } else {
          if (S.fo.fw || S.fwf) S._prevFwFont = S.fo.fw || S.fwf;
          S.fo.fw = '';
          S.fwf = '';
          if ($('fo_fw')) $('fo_fw').value = '';
        }
        syncParOpeningUi();
        applyParChange();
        if (typeof commit === 'function') commit();
      };

      $('v29FwFontSel').onchange = (e) => {
        if (typeof commit === 'function') commit();
        if (!S.fo) S.fo = {};
        const val = e.target.value || '';
        S.fo.fw = val;
        S.fwf = val;
        if (val) S._prevFwFont = val;
        if ($('fo_fw')) $('fo_fw').value = val;
        syncParOpeningUi();
        applyParChange();
        if (typeof commit === 'function') commit();
      };

      $('v29FwNumOn').onchange = (e) => {
        if (typeof commit === 'function') commit();
        if (e.target.checked) {
          S.fwNumSpecial = true;
          if (!['num', 'after', 'both'].includes(S.fwNumMode)) S.fwNumMode = 'both';
          S.fwNum = (S.fwNumMode === 'both');
        } else {
          S.fwNumSpecial = false;
          S.fwNum = false;
          S.fwNumMode = 'num';
        }
        if ($('v20FwNum')) $('v20FwNum').checked = !!S.fwNum;
        if ($('v20FwNumMode')) $('v20FwNumMode').value = S.fwNumMode;
        syncParOpeningUi();
        applyParChange();
        if (typeof commit === 'function') commit();
      };

      openBox.querySelectorAll('#v29FwNumGrid .v29-fwnum-card').forEach((card) => {
        card.onclick = () => {
          if (typeof commit === 'function') commit();
          const mode = card.getAttribute('data-num-mode') || 'num';
          S.fwNumSpecial = true;
          S.fwNumMode = mode;
          S.fwNum = (mode === 'both');
          if ($('v20FwNum')) $('v20FwNum').checked = !!S.fwNum;
          if ($('v20FwNumMode')) $('v20FwNumMode').value = mode;
          syncParOpeningUi();
          applyParChange();
          if (typeof commit === 'function') commit();
        };
      });

      $('v29ParLastCenter').onchange = (e) => {
        if (typeof commit === 'function') commit();
        S.lcb = !!e.target.checked;
        if ($('lcb')) $('lcb').checked = S.lcb;
        document.body.classList.toggle('lcb', S.lcb);
        applyParChange();
        if (typeof commit === 'function') commit();
      };

      syncParOpeningUi();
    } else if (typeof window.__v29SyncParOpeningUi === 'function') {
      window.__v29SyncParOpeningUi();
    }
  }

  /* ============================================================================
     Task D — Inline Divider Heading ("כותרת מפרידה" — p.s-divhead) Controls
     ============================================================================ */
  function initDivHeadToolbarControlsV28() {
    if (window.__v28DivHeadInstalled) return;
    window.__v28DivHeadInstalled = true;

    const quickBar = $('quick');
    if (!quickBar || !quickBar.parentElement) return;

    const bar = document.createElement('div');
    bar.id = 'v28DivHeadBar';
    bar.innerHTML = `
      <strong>✦ כותרת מפרידה בטור:</strong>
      <label style="display:inline-flex;align-items:center;gap:4px">
        <span>סוג עיטור:</span>
        <select id="v28DivHeadOrnSel">
          <option value="classic">קלאסי (סלסולים)</option>
          <option value="glow">זוהר (לבן עם הצללה)</option>
          <option value="line">רגיל (קו פשוט)</option>
          <option value="none">בלי עיטור</option>
        </select>
      </label>
      <label style="display:inline-flex;align-items:center;gap:4px">
        <span>גודל טקסט (pt):</span>
        <input type="number" id="v28DivHeadSzInp" min="8" max="26" step="0.5" placeholder="רגיל" style="width:58px">
      </label>
      <button type="button" class="btn ghost" id="v28DivHeadResetBtn" style="font-size:11.5px;padding:2px 8px">↺ איפוס לברירת מחדל</button>
    `;
    quickBar.parentElement.insertBefore(bar, quickBar.nextSibling);

    const getActiveDivHeadParagraphs = () => {
      const edEl = $('ed');
      if (!edEl) return [];
      if (typeof window.curPs === 'function') {
        return window.curPs().filter((p) => p && p.classList && p.classList.contains('s-divhead'));
      }
      const p = typeof window.curP === 'function' ? window.curP() : null;
      return p && p.classList && p.classList.contains('s-divhead') ? [p] : [];
    };

    const syncDivHeadBarWithCaret = () => {
      const ps = getActiveDivHeadParagraphs();
      if (!ps.length) {
        bar.classList.remove('visible');
        return;
      }
      const p = ps[0];
      // Ensure newly converted s-divhead gets last chosen defaults
      if (!p.dataset.divOrn) {
        p.dataset.divOrn = (typeof S !== 'undefined' && S && S.divHeadOrn) ? S.divHeadOrn : 'classic';
      }
      if (!p.dataset.divSz && typeof S !== 'undefined' && S && S.divHeadSz) {
        p.dataset.divSz = String(S.divHeadSz);
        p.style.fontSize = S.divHeadSz + 'pt';
      }
      bar.classList.add('visible');
      const ornSel = $('v28DivHeadOrnSel');
      if (ornSel) ornSel.value = p.dataset.divOrn || 'classic';
      const szInp = $('v28DivHeadSzInp');
      if (szInp) szInp.value = p.dataset.divSz || '';
    };

    $('v28DivHeadOrnSel')?.addEventListener('change', (e) => {
      const val = e.target.value;
      if (typeof S !== 'undefined' && S) S.divHeadOrn = val;
      const ps = getActiveDivHeadParagraphs();
      ps.forEach((p) => {
        p.dataset.divOrn = val;
      });
      if (typeof window.render === 'function') window.render();
      if (typeof window.save === 'function') window.save();
    });

    $('v28DivHeadSzInp')?.addEventListener('input', (e) => {
      const raw = e.target.value.trim();
      const num = parseFloat(raw);
      if (typeof S !== 'undefined' && S) S.divHeadSz = (!isNaN(num) && num > 0) ? String(num) : '';
      const ps = getActiveDivHeadParagraphs();
      ps.forEach((p) => {
        if (!isNaN(num) && num > 0) {
          p.dataset.divSz = String(num);
          p.style.fontSize = num + 'pt';
        } else {
          delete p.dataset.divSz;
          p.style.removeProperty('font-size');
        }
      });
      if (typeof window.render === 'function') window.render();
      if (typeof window.save === 'function') window.save();
    });

    $('v28DivHeadResetBtn')?.addEventListener('click', () => {
      if (typeof S !== 'undefined' && S) {
        S.divHeadOrn = 'classic';
        S.divHeadSz = '';
      }
      const ps = getActiveDivHeadParagraphs();
      ps.forEach((p) => {
        p.dataset.divOrn = 'classic';
        delete p.dataset.divSz;
        p.style.removeProperty('font-size');
      });
      if ($('v28DivHeadOrnSel')) $('v28DivHeadOrnSel').value = 'classic';
      if ($('v28DivHeadSzInp')) $('v28DivHeadSzInp').value = '';
      if (typeof window.render === 'function') window.render();
      if (typeof window.save === 'function') window.save();
    });

    document.addEventListener('selectionchange', syncDivHeadBarWithCaret);
    $('ed')?.addEventListener('click', () => setTimeout(syncDivHeadBarWithCaret, 10));
    $('ed')?.addEventListener('keyup', () => setTimeout(syncDivHeadBarWithCaret, 10));
    quickBar.addEventListener('click', () => setTimeout(syncDivHeadBarWithCaret, 20));
    $('pal')?.addEventListener('click', () => setTimeout(syncDivHeadBarWithCaret, 20));
  }

  function refreshGalleryEnhancements() {
    const fns = [
      enhanceHeadingsGalleryPane,
      enhanceHeadingBannerOrnamentsV28,
      enhanceParagraphOpeningV29,
      buildRunningHeaderGalleryPane,
      enhancePrefaceGalleryPane,
      buildModularTocGalleryPane,
      enhanceFootnotesGalleryPaneV28,
      addThemesWarningBanner,
      initGalleryMasterToggles
    ];
    for (const fn of fns) {
      try { fn(); } catch (err) { console.error('[v26]', fn.name, err); }
    }
  }

  function hookGalleryLifecycle() {
    if (typeof window.galTabs === 'function' && !window.galTabs.__v26Wrapped) {
      const origGT = window.galTabs;
      const wrappedGT = function() {
        const res = origGT.apply(this, arguments);
        refreshGalleryEnhancements();
        return res;
      };
      wrappedGT.__v26Wrapped = true;
      window.galTabs = wrappedGT;
    }
    if (typeof window.openGallery === 'function' && !window.openGallery.__v26Wrapped) {
      const origOG = window.openGallery;
      const wrappedOG = function() {
        const res = origOG.apply(this, arguments);
        refreshGalleryEnhancements();
        return res;
      };
      wrappedOG.__v26Wrapped = true;
      window.openGallery = wrappedOG;
    }
    if (typeof window.galShow === 'function' && !window.galShow.__v27Wrapped) {
      const origGS = window.galShow;
      const wrappedGS = function(id) {
        if (id === 'toc') buildModularTocGalleryPane();
        if (id === 'fn') enhanceFootnotesGalleryPaneV28();
        if (id === 'hd') enhanceHeadingBannerOrnamentsV28();
        if (id === 'par') enhanceParagraphOpeningV29();
        const res = origGS.apply(this, arguments);
        syncGalleryMasterToggles();
        if (id === 'toc' && typeof window.__v27SyncTocPaneUi === 'function') window.__v27SyncTocPaneUi();
        if (id === 'fn') syncFootnotesGalleryPaneV28();
        if (id === 'hd' && typeof window.__v29SyncHdActiveCfgUi === 'function') window.__v29SyncHdActiveCfgUi();
        if (id === 'par' && typeof window.__v29SyncParOpeningUi === 'function') window.__v29SyncParOpeningUi();
        return res;
      };
      wrappedGS.__v27Wrapped = true;
      window.galShow = wrappedGS;
    }
    if (typeof window.setUI === 'function' && !window.setUI.__v27Wrapped) {
      const origSU = window.setUI;
      const wrappedSU = function() {
        const res = origSU.apply(this, arguments);
        syncGalleryMasterToggles();
        syncFnbVisibilityV28();
        if (typeof window.__v27SyncTocPaneUi === 'function') window.__v27SyncTocPaneUi();
        if (typeof window.__v29SyncHdActiveCfgUi === 'function') window.__v29SyncHdActiveCfgUi();
        if (typeof window.__v29SyncParOpeningUi === 'function') window.__v29SyncParOpeningUi();
        const fnP = document.querySelector('#galpanes .gpane[data-id="fn"]') || $('gpane-fn');
        if (fnP && fnP.dataset.v28FnEnhanced) syncFootnotesGalleryPaneV28();
        enhanceHeadingBannerOrnamentsV28();
        return res;
      };
      wrappedSU.__v27Wrapped = true;
      window.setUI = wrappedSU;
    }
    const gbtn = $('galbtn');
    if (gbtn && !gbtn.dataset.v26GalHook) {
      gbtn.dataset.v26GalHook = '1';
      gbtn.addEventListener('click', () => setTimeout(refreshGalleryEnhancements, 20));
    }
    const gtabs = $('galtabs');
    if (gtabs && !gtabs.dataset.v26TabHook) {
      gtabs.dataset.v26TabHook = '1';
      gtabs.addEventListener('click', () => setTimeout(refreshGalleryEnhancements, 20));
    }
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (t && t.closest && (t.closest('[data-hk-toggle],[data-hk-add],[data-dd-toggle],[data-dd-add],[data-dd-del],[data-pfc]'))) {
        setTimeout(syncGalleryMasterToggles, 20);
      }
    });
  }

  function initAllV26Items() {
    const safeRun = (fn) => {
      try { fn(); } catch (err) { console.error('[v26]', fn.name, err); }
    };
    safeRun(unifyHeadingSelectsAndSpecialDesign);
    safeRun(initGalleryMasterToggles);
    safeRun(enhanceParagraphOpeningV29);
    safeRun(initFootnoteKeyboardShortcutsV28);
    safeRun(initDivHeadToolbarControlsV28);
    // Build redesigned Footnotes pane immediately on load so it is always ready before Gallery opens
    safeRun(enhanceFootnotesGalleryPaneV28);
    if ($('gal') && !$('gal').hidden) safeRun(refreshGalleryEnhancements);
    safeRun(hookGalleryLifecycle);
    safeRun(addToolbarFontColorButton);
    safeRun(bindManualOrnamentDelete);
    safeRun(addPgioPageShapeShortcut);
    safeRun(enhanceOptionSearch);
    safeRun(applyRhElementCssVars);
    safeRun(applyPrefaceCustomFrame);
  }

  if (typeof window.render === 'function' && !window.render.__v26AllItemsWrapped) {
    const origR = window.render;
    const wrappedR = function() {
      if (window.__tblTyping) {
        window.__tblPendingRender = true;
        return;
      }
      migrateLegacyRhState(S);
      applyRhElementCssVars();
      applyPrefaceCustomFrame();
      syncGalleryMasterToggles();
      syncFnbVisibilityV28();
      const res = origR.apply(this, arguments);
      // Apply .v26-rh-pos-*, --v26-rh-bar-gap, and --v26-rh-bar-gap-top to rendered .rh elements
      try {
        const pos = S.rhPos || 'edges';
        const gap = S.rhBarGap !== undefined && S.rhBarGap !== null && S.rhBarGap !== '' ? parseFloat(S.rhBarGap) : null;
        const gapTop = S.rhBarGapTop !== undefined && S.rhBarGapTop !== null && S.rhBarGapTop !== '' ? parseFloat(S.rhBarGapTop) : null;
        document.querySelectorAll('#pages .page .rh').forEach((rh) => {
          rh.classList.remove('v26-rh-pos-edges', 'v26-rh-pos-right', 'v26-rh-pos-center', 'v26-rh-pos-left');
          rh.classList.add('v26-rh-pos-' + pos);
          if (gap !== null && !isNaN(gap)) {
            rh.style.setProperty('--v26-rh-bar-gap', Math.max(0, Math.min(30, gap)) + 'pt');
          } else {
            rh.style.removeProperty('--v26-rh-bar-gap');
          }
          if (gapTop !== null && !isNaN(gapTop)) {
            rh.style.setProperty('--v26-rh-bar-gap-top', Math.max(0, Math.min(30, gapTop)) + 'pt');
          } else {
            rh.style.removeProperty('--v26-rh-bar-gap-top');
          }
        });
        if ($('gal') && !$('gal').hidden) refreshRhLivePreview();
      } catch (_) {}
      return res;
    };
    wrappedR.__v26AllItemsWrapped = true;
    window.render = wrappedR;
  }

  initAllV26Items();
  if (typeof window.__scheduleFontReadyRender === 'function') {
    window.__scheduleFontReadyRender();
  }
})();

