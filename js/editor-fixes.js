
/* א. הפסקה שסומנה נשמרת ברגע שעוברים לשדה גופן/גודל בסרגל, כך שהשינוי חל עליה ולא על שורה אחרת */
(function(){
  const tb=document.getElementById('tb');if(!tb)return;
  const isCtl=el=>el&&el.closest&&el.closest('#cfont,#cbs,#xfont,#xsize');
  tb.addEventListener('focusin',e=>{if(!isCtl(e.target))return;
    if(CV_EL&&document.body.contains(CV_EL)){PIN=null;return}
    const g=getSelection();let r=null;
    if(g.rangeCount&&ed.contains(g.getRangeAt(0).commonAncestorContainer))r=g.getRangeAt(0);else r=LASTR;
    PIN=r?r.cloneRange():null},true);
  tb.addEventListener('focusout',e=>{if(isCtl(e.target))setTimeout(()=>{if(!isCtl(document.activeElement))PIN=null},0)},true);
})();
/* ב. סימון שנשאר גלוי בעמוד ובשער גם אחרי לחיצה על הסרגל (כמו ב-Word) */
(function(){
  if(!(window.CSS&&CSS.highlights&&window.Highlight))return;
  const pages=document.getElementById('pages');if(!pages)return;
  let led=null;
  function segOne(f,s,e){
    let acc=0,sn=null,so=0,en=null,eo=0,lastN=null;
    const w=document.createTreeWalker(f,NodeFilter.SHOW_TEXT);let n;
    while(n=w.nextNode()){const L=n.data.length;lastN=n;
      if(!sn&&s<acc+L){sn=n;so=s-acc}
      if(sn&&e<=acc+L){en=n;eo=e-acc;break}
      acc+=L}
    if(!sn)return null;
    if(!en){en=lastN;eo=lastN.data.length}
    const r=document.createRange();
    try{r.setStart(sn,Math.max(0,so));r.setEnd(en,Math.max(0,Math.min(eo,en.data.length)))}catch(x){return null}
    return r.collapsed?null:r}
  function paint(){
    CSS.highlights.delete('bk-sel');
    const rs=[];
    if(CV_RANGE&&!CV_RANGE.collapsed&&pages.contains(CV_RANGE.commonAncestorContainer)){
      rs.push(CV_RANGE);
    }else if(led&&!led.collapsed&&ed.contains(led.commonAncestorContainer)){
      const map=new Map();
      pages.querySelectorAll('.mc p').forEach(p=>{const i=+p.dataset.i;if(i>=0){if(!map.has(i))map.set(i,[]);map.get(i).push(p)}});
      const a=pos(led.startContainer,led.startOffset),b=pos(led.endContainer,led.endOffset);
      for(let i=a[0];i<=b[0];i++){
        const s=i===a[0]?a[1]:0,e=i===b[0]?b[1]:Infinity;
        (map.get(i)||[]).forEach(p=>{const r=segOne(p,s,e);if(r)rs.push(r)});
      }
    }
    if(rs.length)CSS.highlights.set('bk-sel',new Highlight(...rs))}
  window._paintSel=()=>{if(LASTR&&!LASTR.collapsed)led=LASTR.cloneRange();paint()};
  document.addEventListener('selectionchange',()=>{
    const g=getSelection();if(!g.rangeCount)return;
    const c=g.getRangeAt(0).commonAncestorContainer,inEd=ed.contains(c),inPg=pages.contains(c);
    if(inEd&&!g.isCollapsed){led=g.getRangeAt(0).cloneRange();paint()}
    else if(inPg&&CV_RANGE&&!CV_RANGE.collapsed){led=null;paint()}
    else if(inPg&&!g.isCollapsed){if(window._mapSel&&window._mapSel(false)&&LASTR&&!LASTR.collapsed){led=LASTR.cloneRange();paint()}}
    else if(inEd||inPg){led=null;paint()}
  });
  const _render=window.render;
  if(typeof _render==='function')window.render=function(){const x=_render.apply(this,arguments);try{if(PIN&&!PIN.collapsed)led=PIN.cloneRange();else if(LASTR&&!LASTR.collapsed)led=LASTR.cloneRange();paint()}catch(e){}return x};
})();
