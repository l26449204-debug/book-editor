
/* תיקוני עריכה בעמודים: מעבר בין פסקאות עם חצים, Shift+חצים, Ctrl+A לכל הספר. */
(function(){
  'use strict';
  if(typeof LASTR==='undefined'||typeof ed==='undefined')return;
  const PG=document.getElementById('pages');if(!PG)return;
  const flush=()=>{if(window._flushLiveEdit)window._flushLiveEdit()};
  const mapNow=(focus)=>{try{return window._mapSel?window._mapSel(focus):false}catch(e){return false}};
  const inPage=t=>t&&t.closest&&t.closest('#pages .mc');
  const skipTarget=t=>t&&t.closest&&t.closest('input,textarea,select,#pages [data-cv],table.bk-tbl,#ed,dialog,.modal,#pal');
  const pEl=n=>{const e=n&&(n.nodeType===1?n:n.parentElement);return e&&e.closest?e.closest('#pages .mc p[data-i]'):null};
  const offIn=(p,node,o)=>{const r=document.createRange();r.selectNodeContents(p);try{r.setEnd(node,o)}catch(e){}return r.toString().length};
  const caretRect=r=>{
    const rs=r.getClientRects();if(rs.length)return rs[rs.length-1];
    const b=r.getBoundingClientRect();if(b&&(b.width||b.height))return b;
    return null};
  function lineEdge(p,r){
    // האם הסמן בשורה האחרונה / הראשונה של הפסקה
    const cr=caretRect(r),pr=p.getBoundingClientRect();
    const lh=parseFloat(getComputedStyle(p).lineHeight)||(parseFloat(getComputedStyle(p).fontSize)||16)*1.4;
    if(!cr)return{first:true,last:true,x:pr.right};
    return{first:cr.top<=pr.top+lh*0.6,last:cr.bottom>=pr.bottom-lh*0.6,x:cr.left};
  }
  function pointOff(p,x,y){
    let off=null;
    try{const c=document.caretRangeFromPoint(x,y);if(c&&p.contains(c.startContainer))off=offIn(p,c.startContainer,c.startOffset)}catch(e){}
    return off;
  }
  function nextPara(i,dir){
    const all=[...PG.querySelectorAll('#pages .mc p[data-i]')];
    for(let j=i+dir;j>=0&&j<4000;j+=dir){
      const c=all.filter(p=>+p.dataset.i===j);
      if(c.length)return dir>0?c[0]:c[c.length-1];
      if(j>(+all[all.length-1].dataset.i)||j<0)return null;
    }
    return null;
  }

  function extend(dir){
    const g=getSelection();
    try{g.modify('extend',dir>0?'forward':'backward','line')}catch(x){}
    if(mapNow(false)){try{syncCT();mark();if(window._paintSel)window._paintSel()}catch(x){}}
  }
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
    const t=e.target;if(skipTarget(t))return;
    const g=getSelection();if(!g.rangeCount)return;
    const p=pEl(g.focusNode||g.anchorNode);
    if(!p||!p.isContentEditable)return;                      // רק בזמן עריכה בתוך פסקה
    const dir=e.key==='ArrowDown'?1:-1;
    const r=g.getRangeAt(0);
    const probe=document.createRange();probe.setStart(g.focusNode,g.focusOffset);probe.collapse(true);
    const edge=lineEdge(p,probe);
    if(dir>0&&!edge.last)return;
    if(dir<0&&!edge.first)return;
    const np=nextPara(+p.dataset.i,dir);
    if(!np)return;
    if(e.shiftKey){
      // הרחבת סימון מעבר לפסקה: סוגרים את העריכה ומרחיבים את הסימון שורה אחת בין הפסקאות
      e.preventDefault();flush();extend(dir);return;
    }
    e.preventDefault();
    const nr=np.getBoundingClientRect();
    const y=dir>0?nr.top+4:nr.bottom-4;
    let off=pointOff(np,edge.x,y);
    flush();
    if(off==null)off=dir>0?0:np.textContent.length;
    if(window._reopenPara)window._reopenPara(+np.dataset.i,off);
    try{np.scrollIntoView({block:'nearest'})}catch(x){}
  },true);

  // אחרי הרחבת סימון במקלדת בעמוד, מתרגמים אותו למקור כדי שפקודות הסרגל, מחיקה וגזירה יפעלו
  document.addEventListener('keyup',e=>{
    if(!e.shiftKey&&!/^Arrow|^Shift/.test(e.key||''))return;
    const g=getSelection();if(!g.rangeCount||g.isCollapsed)return;
    const r=g.getRangeAt(0);
    if(!PG.contains(r.startContainer)||!PG.contains(r.endContainer))return;
    if(pEl(r.startContainer)&&pEl(r.startContainer)===pEl(r.endContainer)&&pEl(r.startContainer).isContentEditable)return;
    if(mapNow(false)){try{syncCT();mark();if(window._paintSel)window._paintSel()}catch(x){}}
  },true);

  // Ctrl+A בתוך העמודים: מסמן את כל הספר
  document.addEventListener('keydown',e=>{
    if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey||(e.key||'').toLowerCase()!=='a')return;
    const t=e.target;if(skipTarget(t))return;
    const g=getSelection();
    const inP=inPage(t)||(g.rangeCount&&PG.contains(g.anchorNode))||(LASTR&&ed.contains(LASTR.commonAncestorContainer)&&(t===document.body||!t));
    if(!inP)return;
    if(window._lzEnds)window._lzEnds();
    const ps=[...PG.querySelectorAll('.mc p[data-i]')];if(!ps.length)return;
    e.preventDefault();e.stopPropagation();
    flush();
    const r=document.createRange(),last=ps[ps.length-1];
    r.setStart(ps[0],0);r.setEnd(last,last.childNodes.length);
    g.removeAllRanges();g.addRange(r);
    mapNow(false);
    try{syncCT();mark();if(window._paintSel)window._paintSel()}catch(x){}
  },true);

  // המשך הרחבת סימון במקלדת כשכבר אין פסקה בעריכה
  document.addEventListener('keydown',e=>{
    if(!e.shiftKey||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
    if(skipTarget(e.target))return;
    const g=getSelection();if(!g.rangeCount||!g.focusNode||!PG.contains(g.focusNode))return;
    const p=pEl(g.focusNode);if(p&&p.isContentEditable)return;
    e.preventDefault();extend(e.key==='ArrowDown'?1:-1);
  },true);
})();

