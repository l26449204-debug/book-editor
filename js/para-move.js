
/* הזזת פסקאות: Alt+חצים וידית גרירה בעמודים. ההזזה נעשית בטקסט המקור (#ed) ואז העמודים מצוירים מחדש. */
(function(){
  'use strict';
  if(typeof blocks!=='function'||typeof commit!=='function'||typeof render!=='function'||typeof ed==='undefined')return;
  const PG=document.getElementById('pages'),WRAP=document.getElementById('pagesWrap');
  if(!PG||!WRAP)return;
  const note=t=>{try{say(t)}catch(e){}};
  const st=document.createElement('style');
  st.textContent=
    '#pmGrip{position:fixed;z-index:60;width:18px;height:26px;display:none;align-items:center;justify-content:center;cursor:grab;border-radius:5px;background:#fff;border:1px solid #9ab3d9;color:#185abd;box-shadow:0 1px 4px rgba(0,0,0,.18);user-select:none;touch-action:none;font:700 13px/1 sans-serif;letter-spacing:-1px}'+
    '#pmGrip:hover{background:#eaf1ff}#pmGrip.on{cursor:grabbing}'+
    '#pmLine{position:fixed;z-index:61;height:3px;border-radius:2px;background:#185abd;pointer-events:none;display:none}'+
    '#pmGhost{position:fixed;z-index:62;pointer-events:none;display:none;padding:4px 10px;border-radius:6px;background:#185abd;color:#fff;font:600 12px sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3)}'+
    '#pages .mc p.pm-src{opacity:.35}';
  document.head.appendChild(st);
  const grip=document.createElement('div');grip.id='pmGrip';grip.textContent='⋮⋮';grip.title='גרירה להזזת הפסקה (אפשר גם Alt+חץ). כשמסומנות כמה פסקאות, כולן יוזזו יחד';
  const line=document.createElement('div');line.id='pmLine';
  const ghost=document.createElement('div');ghost.id='pmGhost';
  document.body.append(grip,line,ghost);

  const kids=()=>[...ed.children];
  const srcOf=p=>{const i=+p.dataset.i;return kids()[i]||null};

  function finishMove(moved){
    if(typeof window.renumberFootnotesByOrder==='function'){try{window.renumberFootnotesByOrder(true)}catch(e){}}
    commit();render();
    try{
      const r=document.createRange();r.setStartBefore(moved[0]);r.setEndAfter(moved[moved.length-1]);
      LASTR=r.cloneRange();if(typeof PIN!=='undefined'&&PIN)PIN=r.cloneRange();
    }catch(e){}
    try{sched();mark()}catch(e){}
    hideGrip();
    if(moved.length===1&&typeof window._reopenPara==='function'){
      let off=0;try{off=pos(LASTR.startContainer,LASTR.startOffset)[1]||0}catch(e){}
      window._reopenPara(kids().indexOf(moved[0]),0);
    }else if(typeof window._paintSel==='function'){
      setTimeout(()=>{try{window._paintSel()}catch(e){}},60);
    }
  }

  function moveBy(dir){
    if(window._flushLiveEdit)window._flushLiveEdit();
    const bs=blocks();
    if(!bs.length){note('לחצו בתוך פסקה (או סמנו כמה פסקאות) ואז לחצו Alt+חץ להזזה');return}
    const first=bs[0],last=bs[bs.length-1];
    if(dir<0){
      const prev=first.previousElementSibling;
      if(!prev){note('הפסקה כבר בתחילת הספר');return}
      commit();prev.before(...bs);
    }else{
      const next=last.nextElementSibling;
      if(!next){note('הפסקה כבר בסוף הספר');return}
      commit();next.after(...bs);
    }
    finishMove(bs);
    note(bs.length>1?bs.length+' פסקאות הוזזו. אפשר לבטל עם ביטול פעולה':'הפסקה הוזזה. אפשר לבטל עם ביטול פעולה');
  }
  window._moveParas=moveBy;

  // ---- מקשי קיצור
  document.addEventListener('keydown',e=>{
    if(!e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
    const t=e.target;
    if(t&&t.closest&&t.closest('input,textarea,select,#pages [data-cv],dialog,.modal,#pal'))return;
    const inPages=t&&t.closest&&t.closest('#pages .mc p');
    const inEd=t&&t.closest&&t.closest('#ed');
    const body=!t||t===document.body||t===document.documentElement;
    if(!inPages&&!inEd&&!body)return;
    if(body&&!(typeof LASTR!=='undefined'&&LASTR&&ed.contains(LASTR.commonAncestorContainer)))return;
    e.preventDefault();e.stopPropagation();
    moveBy(e.key==='ArrowUp'?-1:1);
  },true);

  // ---- ידית גרירה
  let hoverP=null,hideT=null,drag=null;
  function visRect(p){
    const r=p.getBoundingClientRect(),cl=p.closest('.clip');
    if(!cl)return r;
    const c=cl.getBoundingClientRect();
    const top=Math.max(r.top,c.top),bottom=Math.min(r.bottom,c.bottom),left=Math.max(r.left,c.left),right=Math.min(r.right,c.right);
    return{top,bottom,left,right,width:right-left,height:bottom-top};
  }
  function showGrip(p){
    if(drag)return;
    const r=visRect(p);
    if(r.height<6||r.width<6){hideGrip();return}
    hoverP=p;
    const wr=WRAP.getBoundingClientRect();
    let x=r.right+3;                       // עברית: צד ימין הוא תחילת הפסקה, הידית בשוליים
    if(x+18>wr.right-2)x=r.right-20;
    const y=Math.max(wr.top+2,Math.min(r.top+2,wr.bottom-30));
    grip.style.left=x+'px';grip.style.top=y+'px';grip.style.display='flex';
  }
  function hideGrip(){if(drag)return;hoverP=null;grip.style.display='none'}
  PG.addEventListener('mouseover',e=>{
    const p=e.target.closest&&e.target.closest('.mc p[data-i]');
    clearTimeout(hideT);
    if(p&&PG.contains(p))showGrip(p);
  });
  PG.addEventListener('mouseleave',()=>{clearTimeout(hideT);hideT=setTimeout(hideGrip,350)});
  grip.addEventListener('mouseenter',()=>clearTimeout(hideT));
  grip.addEventListener('mouseleave',()=>{clearTimeout(hideT);hideT=setTimeout(hideGrip,350)});
  WRAP.addEventListener('scroll',()=>{if(!drag)hideGrip()},{passive:true});
  PG.addEventListener('input',()=>hideGrip(),true);

  function targetAt(x,y){
    const el=document.elementFromPoint(x,y);
    const p=el&&el.closest&&el.closest('.mc p[data-i]');
    if(!p||!PG.contains(p))return null;
    const s=srcOf(p);if(!s)return null;
    const r=visRect(p);
    return{p,s,after:y>(r.top+r.bottom)/2,r};
  }
  function showLine(t){
    if(!t){line.style.display='none';return}
    const cl=t.p.closest('.clip'),c=cl?cl.getBoundingClientRect():t.r;
    const x1=Math.max(t.r.left,c.left),x2=Math.min(t.r.right,c.right);
    line.style.left=x1+'px';line.style.width=Math.max(20,x2-x1)+'px';
    line.style.top=((t.after?t.r.bottom:t.r.top)-1)+'px';line.style.display='block';
  }
  let scrollV=0,scrollT=null;
  function autoScroll(y){
    const wr=WRAP.getBoundingClientRect();
    scrollV=y<wr.top+50?-14:y>wr.bottom-50?14:0;
    if(scrollV&&!scrollT)scrollT=setInterval(()=>{WRAP.scrollTop+=scrollV;if(drag)showLine(targetAt(drag.x,drag.y))},30);
    if(!scrollV&&scrollT){clearInterval(scrollT);scrollT=null}
  }
  function endDrag(){
    document.removeEventListener('pointermove',onMove,true);
    document.removeEventListener('pointerup',onUp,true);
    document.removeEventListener('keydown',onKey,true);
    clearInterval(scrollT);scrollT=null;scrollV=0;
    line.style.display='none';ghost.style.display='none';
    grip.classList.remove('on');grip.style.pointerEvents='';
    PG.querySelectorAll('.pm-src').forEach(x=>x.classList.remove('pm-src'));
    drag=null;
  }
  function onMove(e){
    if(!drag)return;
    e.preventDefault();
    drag.x=e.clientX;drag.y=e.clientY;
    ghost.style.left=(e.clientX+14)+'px';ghost.style.top=(e.clientY+10)+'px';
    autoScroll(e.clientY);
    drag.t=targetAt(e.clientX,e.clientY);
    showLine(drag.t&&!drag.moved.includes(drag.t.s)?drag.t:null);
  }
  function onKey(e){if(e.key==='Escape'){e.preventDefault();endDrag();note('ההזזה בוטלה')}}
  function onUp(e){
    if(!drag)return;
    const d=drag,t=d.t;endDrag();
    if(!t||d.moved.includes(t.s))return;
    commit();
    if(t.after)t.s.after(...d.moved);else t.s.before(...d.moved);
    finishMove(d.moved);
    note(d.moved.length>1?d.moved.length+' פסקאות הוזזו. אפשר לבטל עם ביטול פעולה':'הפסקה הוזזה. אפשר לבטל עם ביטול פעולה');
  }
  grip.addEventListener('mousedown',e=>e.preventDefault());
  grip.addEventListener('pointerdown',e=>{
    if(e.button!==0||!hoverP)return;
    e.preventDefault();
    if(window._flushLiveEdit)window._flushLiveEdit();
    const s=srcOf(hoverP);if(!s)return;
    let moved=[s];
    try{
      if(window._mapSel)window._mapSel(false);
      const bs=blocks();
      if(bs.length>1&&bs.includes(s))moved=bs;
    }catch(err){}
    drag={moved,x:e.clientX,y:e.clientY,t:null};
    const idxs=new Set(moved.map(m=>kids().indexOf(m)));
    PG.querySelectorAll('.mc p[data-i]').forEach(p=>{if(idxs.has(+p.dataset.i))p.classList.add('pm-src')});
    ghost.textContent=moved.length>1?'↕ '+moved.length+' פסקאות':'↕ פסקה אחת';
    ghost.style.left=(e.clientX+14)+'px';ghost.style.top=(e.clientY+10)+'px';ghost.style.display='block';
    grip.classList.add('on');grip.style.pointerEvents='none';
    document.addEventListener('pointermove',onMove,true);
    document.addEventListener('pointerup',onUp,true);
    document.addEventListener('keydown',onKey,true);
  });
})();

