
/* סרגל עליון בסגנון התוסף: לשונית כתיבה + לשונית לכל קבוצת עיצוב.
   הבקרות עצמן (אותם id, אותם מאזינים) מועברות בין הגלריה לסרגל ובחזרה, ולכן כל הלוגיקה הקיימת נשארת כמו שהייתה. */
(function(){
  const $=id=>document.getElementById(id);
  const mk=(tag,cls,id)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(id)e.id=id;return e};
  const hdr=document.querySelector('header.top'),tb=$('tb'),gal=$('gal');
  if(!hdr||!tb)return;

  // ---- שלד: topbar = כותרת + לשוניות + גוף הסרגל
  const top=mk('div','','topbar');hdr.parentNode.insertBefore(top,hdr);top.append(hdr);
  const tabs=mk('nav','','rtabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','סרגל הכלים');
  const body=mk('div','','ribbonBody');top.append(tabs,body);

  // ---- לשונית כתיבה: הסרגל הקיים
  const pw=mk('div','rpanel on','rp-write');body.append(pw);
  const msg=$('msg');
  pw.append(tb);
  // תוויות לקבוצות שאין להן, כמו ב-Word
  const lab={bundo:'עריכה',cfont:'גופן',ccols:'פסקה',calj:'פסקה',xfont:'החרגה',quick:'סגנונות',pdb:'עיצוב אישי'};
  tb.querySelectorAll('.rg').forEach(g=>{
    if(g.querySelector('.rl'))return;
    const k=Object.keys(lab).find(id=>g.querySelector('#'+id));
    if(k){const l=mk('div','rl');l.textContent=lab[k];g.append(l)}
  });

  // קבוצת הסגנונות הרחבה יורדת לשורה השנייה, ו«עיצוב אישי» נשארת בראשונה
  const gq=tb.querySelector('#quick');if(gq&&gq.closest('.rg'))gq.closest('.rg').style.order='9';

  // ---- שורת הלשוניות
  const defs=[];
  const tabBtn={};
  defs.forEach(d=>{const b=mk('button','rt');b.type='button';b.textContent=d.t;b.dataset.rt=d.id;b.setAttribute('role','tab');tabs.append(b);tabBtn[d.id]=b});
  // כפתור AI: אייקון כוכב צבעוני בקצה השמאלי של הסרגל + מגירה צידית צפה משמאל
  const aiSec=document.querySelector('section.sp[data-p=a]');
  const aiBtn=mk('button','rt ai-spark-btn','aiSparkBtn');
  aiBtn.type='button';
  aiBtn.title='עוזר AI';
  aiBtn.setAttribute('aria-label','עוזר AI');
  aiBtn.setAttribute('aria-expanded','false');
  aiBtn.innerHTML='<span class="ai-sparkle-icon" aria-hidden="true"></span>';
  const aiPanel=mk('div','ai-side-drawer','rp-aip');
  aiPanel.hidden=true;
  aiPanel.setAttribute('role','complementary');
  aiPanel.setAttribute('aria-label','עוזר AI');
  const setAiOpen=(open)=>{
    aiPanel.hidden=!open;
    aiBtn.classList.toggle('on',!!open);
    aiBtn.setAttribute('aria-expanded',open?'true':'false');
    document.body.classList.toggle('ai-drawer-open',!!open);
  };
  if(aiSec){
    const drawerHd=mk('div','ai-drawer-hd');
    drawerHd.innerHTML='<div class="ai-drawer-title"><span class="ai-sparkle-icon sm" aria-hidden="true"></span><b>עוזר AI</b></div><div class="ai-drawer-actions"><button type="button" class="ai-drawer-info-btn" id="aiNoteShowBtn" hidden title="הצג שוב את הודעת האזהרה">הצג אזהרה</button><button type="button" class="ai-drawer-x" id="aiDrawerClose" title="סגירת עוזר AI" aria-label="סגירת עוזר AI">✕</button></div>';
    aiSec.classList.remove('sp');
    aiSec.hidden=false;
    aiPanel.append(drawerHd,aiSec);
    document.body.append(aiPanel);
    const closeBtn=drawerHd.querySelector('#aiDrawerClose');
    if(closeBtn)closeBtn.onclick=()=>setAiOpen(false);
    const showNoteBtn=drawerHd.querySelector('#aiNoteShowBtn');
    if(showNoteBtn){
      let noteHidden=false;
      try{noteHidden=localStorage.getItem('bk_ai_note_hidden')==='1'}catch(e){}
      const initNote=aiPanel.querySelector('.ai-note');
      if(initNote&&noteHidden)initNote.hidden=true;
      showNoteBtn.hidden=!noteHidden;
      showNoteBtn.onclick=()=>{
        const n=aiPanel.querySelector('.ai-note');
        if(n)n.hidden=false;
        showNoteBtn.hidden=true;
        try{localStorage.removeItem('bk_ai_note_hidden')}catch(e){}
      };
    }
  }
  aiBtn.onclick=()=>setAiOpen(aiPanel.hidden);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!aiPanel.hidden)setAiOpen(false)});
  tabs.append(mk('span','rsp'));
  if(msg)tabs.append(msg);
  const col=mk('button','','rcol');col.type='button';col.title='הסתרת / הצגת הסרגל';col.textContent='▴';tabs.append(col);
  if(aiSec)tabs.append(aiBtn);
  col.onclick=()=>{const s=body.classList.toggle('shut');col.textContent=s?'▾':'▴';measure()};

  // ---- פאנל AI: רק הפניה לעמודה

  // ---- העברת בקרות הגלריה לסרגל ובחזרה
  let cur=null,activeId='write';
  function home(){
    if(!cur)return;
    if(cur.rgx)cur.rgx.remove();
    cur.mark.replaceWith(cur.g);
    cur=null;
  }
  function clickSide(p){const b=document.querySelector('#side [data-p='+p+']');if(b&&!b.classList.contains('on'))b.click()}
  function panelFor(id){
    let p=$('rp-'+id);
    if(!p){
      p=mk('div','rpanel dz','rp-'+id);body.append(p);
      // לחיצה על כותרת קבוצה בסרגל לא מקפלת אותה
      p.addEventListener('click',e=>{if(e.target.closest('.grp>h3'))e.stopPropagation()},true);
    }
    return p;
  }
  function select(id){
    if(!tabBtn[id])id='write';
    home();
    activeId=id;
    Object.keys(tabBtn).forEach(k=>{const on=k===id;tabBtn[k].classList.toggle('on',on);tabBtn[k].setAttribute('aria-selected',on)});
    if(id!=='write'&&id!=='ai')panelFor(id);
    body.querySelectorAll('.rpanel').forEach(p=>p.classList.toggle('on',p.id==='rp-'+id));
    if(body.classList.contains('shut')&&id!=='write'){body.classList.remove('shut');col.textContent='▴'}
    if(id!=='write'&&id!=='ai'){
      const g=document.querySelector('#galpanes .gpane[data-id='+id+'] .gctl');
      const p=panelFor(id);
      if(g){
        const mark=document.createComment('gctl-'+id);g.replaceWith(mark);
        g.querySelectorAll('.grp.fold').forEach(x=>x.classList.remove('fold'));
        g.querySelectorAll('.grp').forEach(x=>{
          const h=x.querySelector(':scope>h3');if(!h)return;
          const hs=[...x.querySelectorAll('.hint')].map(n=>n.textContent.trim()).filter(Boolean).join('\n');
          if(hs)h.title=hs;
        });
        const rgx=mk('div','rgx');
        rgx.innerHTML='<h3>דוגמאות</h3><button type="button" class="btn pri">פתיחה בגלריה עם דוגמאות</button><p>בגלריה לוחצים על דוגמה והיא מוחלת בספר. ההגדרות כאן משנות את הספר מיד.</p>';
        rgx.querySelector('button').onclick=()=>{
          if(typeof window.openGallery==='function')window.openGallery(id);
          const t=document.querySelector('#galtabs .gtab[data-id='+id+']');if(t)t.click();
        };
        g.prepend(rgx);
        p.append(g);
        cur={g,mark,rgx};
      }
    }
    measure();
  }

  // ---- גובה המסגרת העליונה (לפריסת העמודים והעורך)
  function measure(){document.documentElement.style.setProperty('--topH',top.offsetHeight+'px')}
  try{new ResizeObserver(measure).observe(top)}catch(e){window.addEventListener('resize',measure)}
  measure();setTimeout(measure,300);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);

  // ---- גלריה מלאה: מחזירים את הבקרות אליה, והסרגל חוזר לכתיבה
  if(gal)new MutationObserver(()=>{if(!gal.hidden&&!aiPanel.hidden)aiBtn.onclick()}).observe(gal,{attributes:true,attributeFilter:['hidden']});

  // ---- חיפוש אפשרויות: מאנדקסים כשהבקרות בגלריה, ומקפיצים ללשונית המתאימה בסרגל
  const inp=$('osrch');
  if(inp){
    inp.addEventListener('focus',()=>{home()},true);
    inp.addEventListener('blur',()=>{setTimeout(()=>{if(!cur&&activeId!=='write'&&activeId!=='ai'&&(!gal||gal.hidden))select(activeId)},250)});
  }
  const flash=el=>setTimeout(()=>{try{el.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}catch(x){}
    const t=el.closest('label,.iob,.grp,.rr')||el;t.classList.add('hlx');setTimeout(()=>t.classList.remove('hlx'),3500)},120);
  const orig=window.goX;
  if(typeof orig==='function'){
    window.goX=function(e){
      const el=e&&e.el;
      if(el&&el.closest){
        if(el.closest('#rp-write')){flash(el);return true}
      }
      return orig.apply(this,arguments);
    };
  }

  // ---- «עמודים מיוחדים»: כפתור + שער חלק עובר לסרגל (ללא + הקדשה), והתיבה מהעמודה נמחקת
  (function(){
    const sp=$('spx'),a=$('addDiv');
    if(a){
      const g=mk('div','rg'),r=mk('div','rr'),l=mk('div','rl');l.textContent='עמודים מיוחדים';
      a.textContent=a.textContent.replace('➕','+').trim();
      r.append(a);g.append(r,l);tb.querySelector('.rib').append(g);
    }
    if(sp)sp.remove();
  })();

  // ---- תצוגת שני עמודים זה לצד זה
  (function(){
    const zb=$('zbar');if(!zb)return;
    let two=true;try{const v=localStorage.getItem('bk-two');if(v!==null)two=v==='1'}catch(e){}
    const lab=mk('label','chk');lab.style.cssText='margin:0 0 0 8px;display:flex;gap:6px;align-items:center;white-space:nowrap';
    const cb=mk('input');cb.type='checkbox';cb.id='twoPg';cb.checked=two;lab.append(cb,document.createTextNode('שני עמודים'));
    zb.insertBefore(lab,zb.querySelector('select')||null);
    const apply=()=>{document.body.classList.toggle('two-pages',cb.checked);try{window.fit&&window.fit()}catch(e){}};
    cb.onchange=()=>{try{localStorage.setItem('bk-two',cb.checked?'1':'0')}catch(e){}apply()};
    const of=window.fit;
    if(typeof of==='function'){
      window.fit=function(){
        if(!document.body.classList.contains('two-pages'))return of.apply(this,arguments);
        const wr=$('pagesWrap'),pg=document.querySelector('#pages>.page'),w=wr.clientWidth-14,h=wr.clientHeight-14;
        const pw=pg?pg.offsetWidth:588,ph=pg?pg.offsetHeight:871,gap=16,m=(typeof S!=='undefined'&&S.zm)||'page';
        const two=2*pw+gap;let z;
        if(m==='w')z=w/two;else if(m==='page')z=Math.min(w/two,h/ph);else z=+m||1;
        z=Math.max(.25,Math.min(2,z));$('pages').style.zoom=z;
        try{if($('pages').offsetParent)fitCover()}catch(e){}
      };
    }
    apply();setTimeout(apply,400);
  })();

  // ---- עמודת העריכה נמחקת מהתצוגה: עורכים ישירות בעמודים. האלמנטים נשארים מחוץ למסך כי הלוגיקה נשענת עליהם.
  (function(){
    const au=$('au'),lb=au&&au.closest('label');
    if(lb){
      const g=mk('div','rg'),r=mk('div','rr'),l=mk('div','rl');l.textContent='הקלדה';
      lb.className='chk';lb.style.cssText='margin:0;font-size:12px;display:flex;gap:5px;align-items:center;max-width:190px;line-height:1.2';
      r.append(lb);g.append(r,l);tb.querySelector('.rib').append(g);
    }
    document.body.classList.add('no-editcol');
    const h=$('hello');if(h)h.hidden=true;
  })();
  tb.querySelectorAll('.rg').forEach(g=>{const l=g.querySelector('.rl');if(l&&l.textContent.trim())g.title=l.textContent.trim()});

  // ---- איחוד שורת הכותרת עם שורת הלשוניות, לחיסכון במקום
  (function(){
    const h1=hdr.querySelector('h1'),first=tabs.firstChild;
    [h1,$('btnGuide'),$('btnIO'),$('btnImpTop'),$('galbtn'),$('osw')].forEach(n=>{if(n)tabs.insertBefore(n,tabs.querySelector('.rsp'))});
    if(aiSec&&aiBtn.parentNode===tabs)tabs.append(aiBtn);
    hdr.style.display='none';
    measure();
  })();
  {const x=tb.querySelector('#xfont'),g=x&&x.closest('.rg');if(g)g.style.setProperty('display','none','important')}
  tb.closest('#rp-write').classList.add('on');
  document.getElementById('side')&&(document.getElementById('side').hidden=true);
  window.__scheduleFontReadyRender=function(){
    if(window.__fontReadyRenderScheduled)return;
    window.__fontReadyRenderScheduled=true;
    (document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{
      window.__fontReadyRenderScheduled=false;
      if(typeof render==='function')render();
    });
  };
  try{render();fit();window.__scheduleFontReadyRender();BASE=snapNow();mark()}catch(e){}
})();
