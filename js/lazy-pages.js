
/* טעינה עצלה של עמודים: בספר גדול כל עמוד הכיל עותק של כל הפסקאות (העימוד נעשה בעמודות CSS והחלון חותך את העמוד),
   ולכן מספר האלמנטים גדל בריבוע ומספר העמודים. עכשיו רק עמודים קרובים לאזור הצפייה מקבלים תוכן. */
(function(){
  'use strict';
  const PG=document.getElementById('pages'),WRAP=document.getElementById('pagesWrap');
  if(!PG||!WRAP)return;
  const IN=1.3,OUT=3.2;                       // מרחק במסכים: מתחת לטעינה, מעל לשחרור
  let LIST=null,raf=0;
  const lz=()=>window.LZ||{};
  const mcOf=s=>s.querySelector('.mc[data-lz]');
  function list(){if(!LIST)LIST=[...PG.querySelectorAll('.mc[data-lz]')].map(m=>({mc:m,sec:m.closest('.page')}));return LIST}
  function fill(it){const m=it.mc;if(m.dataset.lzf)return;const h=lz()[m.dataset.lz];if(h==null)return;m.innerHTML=h;m.dataset.lzf='1'}
  function busy(sec){
    if(sec.querySelector('[contenteditable="true"],.liveedit'))return true;
    const g=getSelection();
    if(g.rangeCount&&(sec.contains(g.anchorNode)||sec.contains(g.focusNode)))return true;
    return !!(document.activeElement&&sec.contains(document.activeElement));
  }
  function drop(it){const m=it.mc;if(!m.dataset.lzf||busy(it.sec))return;m.textContent='';delete m.dataset.lzf}
  function update(){
    raf=0;const L=list();if(!L.length)return;
    const wr=WRAP.getBoundingClientRect(),H=Math.max(300,wr.height);
    for(const it of L){
      const r=it.sec.getBoundingClientRect();
      const d=r.bottom<wr.top?wr.top-r.bottom:r.top>wr.bottom?r.top-wr.bottom:0;
      if(d<=IN*H)fill(it);else if(d>OUT*H)drop(it);
    }
  }
  const later=()=>{if(!raf)raf=requestAnimationFrame(update)};
  WRAP.addEventListener('scroll',later,{passive:true});
  window.addEventListener('resize',later);
  // אחרי כל רינדור או שינוי זום
  const wrap=name=>{const f=window[name];if(typeof f!=='function')return;
    window[name]=function(){const x=f.apply(this,arguments);if(name==='render')LIST=null;try{update()}catch(e){}return x}};
  wrap('render');wrap('fit');
  // הדפסה: חייבים תוכן מלא בכל העמודים
  window.addEventListener('beforeprint',()=>{LIST=null;list().forEach(fill)});
  window.addEventListener('afterprint',()=>{LIST=null;later()});
  // סימון כל הספר: ממלאים את העמוד הראשון והאחרון
  window._lzEnds=()=>{const L=list();if(L.length){fill(L[0]);fill(L[L.length-1])}};
  // עמוד בודד כ-HTML מלא (לייצוא PDF)
  window.lzFull=sec=>{const m=sec.querySelector&&sec.querySelector('.mc[data-lz]');
    if(!m||m.dataset.lzf)return sec.outerHTML;
    const c=sec.cloneNode(true),cm=c.querySelector('.mc[data-lz]');cm.innerHTML=lz()[m.dataset.lz]||'';return c.outerHTML};
  window._lzUpdate=update;
  try{update()}catch(e){}
})();

