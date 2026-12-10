if (typeof ed !== 'undefined' && typeof S !== 'undefined') {
  // ========================================================================
  // 23. COLLAPSIBLE EXTRA TOOLS BAR ("אפשרויות נוספות ▾") & BOTTOM #msg IN #zbar
  // ========================================================================
  (function initCollapsibleToolsAndBottomMsgV25() {
    if (window.__v25CollapsibleBarInit) return;
    window.__v25CollapsibleBarInit = true;

    const KEEP_IN_MAIN = new Set(['addDiv', 'v20NoFrontBtn', 'v25ParaFmtBtn', 'v26ColForceBtn', 'v26TblInsBtn', 'v27AutoBtn', 'v25MoreToolsBtn']);

    function moveMsgToZbar() {
      const msg = $('msg');
      const zb = $('zbar');
      if (!msg || !zb || msg.parentElement === zb) return;
      const cnt = $('cnt');
      if (cnt && cnt.parentElement === zb) {
        zb.insertBefore(msg, cnt);
      } else {
        zb.appendChild(msg);
      }
    }

    function setupCollapsibleBar() {
      const addDiv = $('addDiv');
      const host = addDiv && addDiv.parentElement;
      const tbEl = $('tb');
      if (!host || !tbEl) return;

      let bar = $('v25ExtraBar');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'v25ExtraBar';
        bar.hidden = true;
        tbEl.appendChild(bar);
      }

      const existingMoreBtn = $('v25MoreToolsBtn');
      if (existingMoreBtn) existingMoreBtn.remove();

      let _sweeping = false;
      const sweepExtra = () => {
        if (_sweeping) return;
        _sweeping = true;
        const obs = host.__v25ExtraObs;
        if (obs) obs.disconnect();
        try {
          const children = [...host.children];
          children.forEach((el) => {
            if (!KEEP_IN_MAIN.has(el.id)) {
              bar.appendChild(el);
            }
          });
        } finally {
          _sweeping = false;
          if (obs) obs.observe(host, { childList: true });
        }
      };

      sweepExtra();
      if (!host.__v25ExtraObs && typeof MutationObserver === 'function') {
        host.__v25ExtraObs = new MutationObserver(() => sweepExtra());
        host.__v25ExtraObs.observe(host, { childList: true });
      }
    }

    moveMsgToZbar();
    setupCollapsibleBar();
    setTimeout(() => { moveMsgToZbar(); setupCollapsibleBar(); }, 60);
    setTimeout(() => { moveMsgToZbar(); setupCollapsibleBar(); }, 250);
  })();

}
