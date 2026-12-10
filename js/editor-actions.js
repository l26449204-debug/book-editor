// ---- editor
// ---- editor toolbar
const rText=r=>{if(!r)return '';try{return r.cloneContents().textContent||''}catch(e){return String(r||'')}};
const txt=(sn,so,en,eo)=>{const t=document.createRange();try{t.setStart(sn,so);t.setEnd(en,eo)}catch(e){return'x'}return rText(t)};
function inEd(){const g=getSelection();return g.rangeCount>0&&ed.contains(g.getRangeAt(0).commonAncestorContainer)}
// paragraphs touched by the selection; a selection that merely brushes the edge of a paragraph (e.g. triple-click) does not count it
function _pidx(n){let i=-1;while(n){i++;n=n.previousElementSibling}return i}
function blocks(){
  const g=getSelection();
  let r=(g&&g.rangeCount&&ed.contains(g.getRangeAt(0).commonAncestorContainer))?g.getRangeAt(0):null;
  if(!r&&PIN&&ed.contains(PIN.commonAncestorContainer))r=PIN;
  if(!r&&LASTR&&ed.contains(LASTR.commonAncestorContainer))r=LASTR;
  if(!r)return[];
  const a=(()=>{const K=ed.children;if(ed.childNodes.length!==K.length)return [...K].filter(c=>r.intersectsNode(c));
    const top=n=>{while(n&&n.parentNode!==ed)n=n.parentNode;return n};
    const si=r.startContainer===ed?r.startOffset:_pidx(top(r.startContainer)),ei=r.endContainer===ed?r.endOffset-1:_pidx(top(r.endContainer));
    if(si<0||ei<0)return [...K].filter(c=>r.intersectsNode(c));
    const o=[];for(let i=si;i<=ei&&i<K.length;i++)o.push(K[i]);return o})();
  if(a.length>1&&!r.collapsed){const f=a[0],l=a[a.length-1];
    if(l.textContent&&!txt(l,0,r.endContainer,r.endOffset))a.pop();
    if(a.length>1&&f.textContent&&!txt(r.startContainer,r.startOffset,f,f.childNodes.length))a.shift()}
  return a}
const cur=b=>[...b.classList].find(x=>OK.has(x));
const NM=Object.fromEntries(ST),QUICK=['title','sub','h3','body','quote'],DESC={};
const GR=[
 ['כותרות',[['title','כותרת ראשית גדולה במרכז העמוד','כותרת 1'],['sub','כותרת משנית לחלוקה בתוך הנושא','כותרת 2'],['h3','כותרת קטנה ברמה השלישית, אפשר גם בלי רווחים','כותרת 3'],['divhead','כותרת עם טקסט במרכז קו מפריד מעוטר (מתאימה גם בראש טור)','כותרת מפרידה']]],
 ['טקסט',[['body','פסקה רגילה','זהו טקסט רגיל של פסקה בספר.'],['quote','ציטוט: פס בצד ופסקה מוזחת פנימה','זהו ציטוט עם פס בצד.'],['bold','פסקה מודגשת','פסקה מודגשת.'],['label','תווית קצרה','לדוגמה:'],['center','טקסט ממורכז','קטע ממורכז'],['source','מקור / מראה מקום','שו״ת פלוני, סימן א׳'],['note','הערת עורך','הערה קצרה לצד הטקסט.'],['poetry','פסוק / שורות קצרות','שורה ראשונה\nשורה שנייה'],['sig','חתימה','בברכה,\nהמחבר'],['bullet','סעיף עם נקודה','סעיף ברשימה'],['ol','רשימה ממוספרת אוטומטית (1, 2, 3 או א, ב, ג)','סעיף ממוספר ברשימה']]],
 ['תיבה אפורה',[['boxt','כותרת בראש תיבה אפורה','כותרת'],['box','טקסט בתוך התיבה. כותרת תיבה וטקסט בתיבה ברצף יוצרים תיבה אחת','טקסט בתוך התיבה.']]],
 ['מבנה הספר',[['pb','העמוד הבא יתחיל בנקודה הזו',null],['div','השורה (שם החלק) הופכת לעמוד שער נפרד',null],['sep','קו מפריד עם עיטור במרכז (עיטור סיום)',null]]]];
GR.forEach(([,l])=>l.forEach(([k,d])=>DESC[k]=d));
const QLAB={title:'שער / סימן',sub:'תת-נושא',h3:'סעיף / אות',divhead:'קו וכיתוב',body:'גוף הספר',quote:'מקור מוזח'};
$('quick').innerHTML=QUICK.map(k=>`<button class="btn tile" data-s="${k}" title="${esc(DESC[k])}"><p class="s-${k}">${NM[k]}</p><span class="tl">${QLAB[k]||''}</span></button>`).join('');
$('pal').innerHTML=`<div id="palFonts"><div class="font-dd" id="fontDD"><button type="button" class="font-dd-btn" id="fontDDBtn" aria-haspopup="listbox" aria-expanded="false"><span class="font-dd-name"></span><span class="font-dd-arrow">▼</span></button><div class="font-dd-list" id="fontDDList" role="listbox" hidden></div></div></div>`+GR.map(([g,l])=>`<h4>${g}</h4>`+l.map(([k,d,sm])=>`<div class="pi" role="button" tabindex="0" data-s="${k}"><span><span class="pn">${NM[k]}</span><span class="pd">${esc(d)}</span></span>${sm?`<span class="pv"><p class="s-${k}">${esc(sm)}</p></span>`:`<span class="pvx${k==='div'?' r':''}">${k==='pb'?'— מעבר עמוד —':'שער חלק'}</span>`}</div>`).join('')).join('');
let MT;function say(t){const m=$('msg');m.textContent=t;m.classList.add('show');clearTimeout(MT);MT=setTimeout(()=>m.classList.remove('show'),5000)}
function closePal(){$('pal').hidden=true;$('moreSt').setAttribute('aria-expanded','false')}
function togglePal(){try{xhide()}catch(e){}const h=!$('pal').hidden;$('pal').hidden=h;$('moreSt').setAttribute('aria-expanded',String(!h));if(!h){const o=$('pal').querySelector('.pi.on');if(o)o.scrollIntoView({block:'nearest'})}}
// ---- undo / redo (covers typing, style changes, bracket fixes, imports)
let UNDO=[],REDO=[],BASE=null,UT;
function pos(n,o){const i=[...ed.children].findIndex(c=>c===n||c.contains(n));if(i<0)return[Math.max(0,ed.children.length-1),0];const r=document.createRange();r.selectNodeContents(ed.children[i]);try{r.setEnd(n,o)}catch(e){}return[i,rText(r).length]}
function getCaret(){const g=getSelection();if(!g.rangeCount||!ed.contains(g.anchorNode)||!ed.contains(g.focusNode))return null;return{a:pos(g.anchorNode,g.anchorOffset),f:pos(g.focusNode,g.focusOffset)}}
function locate(p){const b=ed.children[Math.min(p[0],ed.children.length-1)];if(!b)return null;const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let n,l=p[1],last=null;while(n=w.nextNode()){last=n;if(l<=n.data.length)return[n,l];l-=n.data.length}return last?[last,last.data.length]:[b,0]}
function setCaret(c){if(!c)return;const a=locate(c.a),f=locate(c.f);if(!a||!f)return;ed.focus({preventScroll:true});const g=getSelection(),r=document.createRange();r.setStart(a[0],a[1]);r.collapse(true);g.removeAllRanges();g.addRange(r);if(c.a[0]!==c.f[0]||c.a[1]!==c.f[1])g.extend(f[0],f[1])}
const snapCv=()=>JSON.stringify(S);
const snapNow=()=>({h:ed.innerHTML,c:getCaret(),cv:snapCv()});
function commit(){if(window.__skipCommit)return;clearTimeout(UT);const n=snapNow();if(BASE&&n.h===BASE.h&&n.cv===BASE.cv){BASE.c=n.c||BASE.c;return}if(BASE){UNDO.push(BASE);if(UNDO.length>60)UNDO.shift()}REDO=[];BASE=n}
window.__refreshUndoBase=function(){if(!UNDO.length)BASE=snapNow()};
function restore(x){
  ed.innerHTML=x.h;
  if(x.cv){
    try{
      const parsed=JSON.parse(x.cv);
      Object.keys(S).forEach(k=>{if(!(k in parsed))delete S[k]});
      Object.assign(S,parsed);
      document.body.classList.toggle('lcb',!!S.lcb);
      cvSyncInputs();
      setUI();
      try{if(typeof applyV9==='function')applyV9()}catch(e){}
      try{if(typeof applyHd==='function')applyHd()}catch(e){}
      try{if(typeof window.applyThemeCustomCss==='function')window.applyThemeCustomCss()}catch(e){}
      try{if(typeof window.applyThemePageRules==='function')window.applyThemePageRules()}catch(e){}
      try{if(typeof window.applyThemeFontFiles==='function')window.applyThemeFontFiles()}catch(e){}
      try{if(typeof window.applyThemeExtraCss==='function')window.applyThemeExtraCss()}catch(e){}
      try{if(typeof window.__v26ApplyRhCssVars==='function')window.__v26ApplyRhCssVars()}catch(e){}
      try{if(typeof window.__v26SyncRhPaneUi==='function')window.__v26SyncRhPaneUi()}catch(e){}
      try{if(typeof window.applyLook==='function')window.applyLook()}catch(e){}
      try{if(typeof window.syncV10==='function')window.syncV10()}catch(e){}
      try{if(typeof window.syncV20UI==='function')window.syncV20UI()}catch(e){}
      try{if(typeof window.ddUI==='function')window.ddUI()}catch(e){}
      try{if(typeof window.hkUI==='function')window.hkUI()}catch(e){}
      try{if(typeof window.refreshFnList==='function')window.refreshFnList()}catch(e){}
      try{if(typeof window.refreshFnListB==='function')window.refreshFnListB()}catch(e){}
      try{if(typeof window.galSel==='function')window.galSel()}catch(e){}
    }catch(e){}
  }
  setCaret(x.c);
  if(typeof window.renderKeepScroll==='function')window.renderKeepScroll();else render();
  try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(e){}
  mark();
}
window.addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.altKey)return;
  const tg=e.target;
  if(tg&&tg.closest&&tg.closest('#fnEditorPreview,.fn-rich-ed,#fnlist,#fnlistb'))return;
  if(tg&&tg.tagName){
    const tag=tg.tagName.toUpperCase();
    if(tag==='TEXTAREA'&&!tg.readOnly&&!tg.disabled)return;
    if(tag==='INPUT'&&!tg.readOnly&&!tg.disabled){
      const tp=(tg.type||'text').toLowerCase();
      if(/^(text|search|number|url|email|password|tel)$/.test(tp))return;
    }
  }
  const isZ=e.code==='KeyZ'||e.key==='z'||e.key==='Z'||e.key==='ז'||e.keyCode===90;
  const isY=e.code==='KeyY'||e.key==='y'||e.key==='Y'||e.key==='ט'||e.keyCode===89;
  if(isZ){
    e.preventDefault();e.stopPropagation();
    if(e.shiftKey)redo();else undo();
  }else if(isY){
    e.preventDefault();e.stopPropagation();
    redo();
  }
},true);
function undo(){if(window._flushLiveEdit)window._flushLiveEdit();commit();if(!UNDO.length)return say('אין מה לבטל');REDO.push(BASE);BASE=UNDO.pop();restore(BASE);say('הפעולה האחרונה בוטלה')}
function redo(){if(window._flushLiveEdit)window._flushLiveEdit();commit();if(!REDO.length)return say('אין מה לשחזר');UNDO.push(BASE);BASE=REDO.pop();restore(BASE);say('הפעולה שוחזרה')}
// ---- actions
async function setStyle(n){
  const pw=$('pagesWrap'),oldSt=pw?pw.scrollTop:0,oldWy=window.scrollY||document.documentElement.scrollTop||0;
  let preIdx=-1,oldTop=null;
  try{
    const g=getSelection();
    const anchor=g&&g.rangeCount?g.anchorNode:null;
    const ancEl=anchor&&(anchor.nodeType===1?anchor:anchor.parentElement);
    const liveP=ancEl&&ancEl.closest?ancEl.closest('#pages .mc p[data-i]'):null;
    if(liveP){preIdx=+liveP.dataset.i;oldTop=liveP.getBoundingClientRect().top}
  }catch(e){}
  if(window._flushLiveEdit)window._flushLiveEdit();
  const b=blocks();if(!b.length)return say('לחצו בתוך הטקסט, בפסקה שרוצים לשנות');
  if(b.length>8&&!await uiConfirm('להחיל את הסגנון «'+NM[n]+'» על '+b.length+' פסקאות?'))return;
  const pIdx=preIdx>=0?preIdx:[...ed.children].indexOf(b[0]);
  if(oldTop===null&&pIdx>=0){
    const oldP=document.querySelector('#pages .mc p[data-i="'+pIdx+'"]');
    if(oldP)oldTop=oldP.getBoundingClientRect().top;
  }
  commit();b.forEach(x=>{const w=fl(x);x.className='s-'+n+w});commit();
  if(typeof window.renderKeepScroll==='function')window.renderKeepScroll();else render();
  const restorePos=()=>{
    if(pw)pw.scrollTop=oldSt;
    if(oldWy)window.scrollTo(window.scrollX||0,oldWy);
    if(oldTop!==null&&pIdx>=0){
      const newP=document.querySelector('#pages .mc p[data-i="'+pIdx+'"]');
      if(newP){
        const dy=newP.getBoundingClientRect().top-oldTop;
        if(Math.abs(dy)>2){
          if(pw&&pw.scrollHeight>pw.clientHeight)pw.scrollTop+=dy;
          else window.scrollBy(0,dy);
        }
      }
    }
  };
  restorePos();
  requestAnimationFrame(()=>{restorePos();requestAnimationFrame(restorePos)});
  syncCT();mark();
  try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(e){}
  say('«'+NM[n]+'» הוחל על '+(b.length>1?b.length+' פסקאות':'הפסקה')+(n==='div'?' – נוצר עמוד שער נפרד':n==='pb'?' – העמוד הבא יתחיל כאן':n==='title'&&S.cn?' – כותרת 1 תתחיל בעמוד חדש':'')+'. אפשר לבטל.')}
function isRangeTagged(root,R,tagSel){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n,has=false;
  while(n=w.nextNode()){
    if(!n.data.trim()||(n.parentElement&&n.parentElement.closest('sup.fnref')))continue;
    if(R&&!R.intersectsNode(n))continue;
    has=true;
    if(!(n.parentElement&&n.parentElement.closest(tagSel)&&root.contains(n.parentElement.closest(tagSel))))return false;
  }
  return has;
}
function domToggleTagOnBlock(b,sr,whole,tag,tagSel,forceRemove){
  const r=document.createRange();
  if(whole)r.selectNodeContents(b);
  else{
    if(b.contains(sr.startContainer))r.setStart(sr.startContainer,sr.startOffset);else r.setStart(b,0);
    if(b.contains(sr.endContainer))r.setEnd(sr.endContainer,sr.endOffset);else r.setEnd(b,b.childNodes.length);
  }
  if(r.collapsed)return null;
  if(forceRemove){
    if(whole){b.querySelectorAll(tagSel).forEach(unwrapEl);return b}
    const ancEl=r.commonAncestorContainer.nodeType===1?r.commonAncestorContainer:r.commonAncestorContainer.parentElement;
    const ancTag=ancEl&&ancEl.closest&&ancEl.closest(tagSel);
    if(ancTag&&b.contains(ancTag)){
      const after=document.createRange();after.setStart(r.endContainer,r.endOffset);after.setEnd(ancTag,ancTag.childNodes.length);
      const afterFrag=after.extractContents();
      const midFrag=r.extractContents();
      midFrag.querySelectorAll(tagSel).forEach(unwrapEl);
      const beforeFrag=document.createDocumentFragment();while(ancTag.firstChild)beforeFrag.appendChild(ancTag.firstChild);
      const parent=ancTag.parentNode;
      if(beforeFrag.textContent){const bEl=document.createElement(tag);bEl.appendChild(beforeFrag);parent.insertBefore(bEl,ancTag)}
      const mSpan=document.createElement('span');mSpan.appendChild(midFrag);parent.insertBefore(mSpan,ancTag);
      if(afterFrag.textContent){const aEl=document.createElement(tag);aEl.appendChild(afterFrag);parent.insertBefore(aEl,ancTag)}
      ancTag.remove();
      const nr=document.createRange();nr.selectNodeContents(mSpan);unwrapEl(mSpan);return nr;
    }
    const fr=r.extractContents();fr.querySelectorAll(tagSel).forEach(unwrapEl);r.insertNode(fr);return r;
  }else{
    const fr=r.extractContents();fr.querySelectorAll(tagSel).forEach(unwrapEl);
    const el=document.createElement(tag);el.appendChild(fr);r.insertNode(el);return el;
  }
}
function fmt(c){
  const tag=c==='bold'?'b':c==='italic'?'i':'u',tagSel=c==='bold'?'b,strong':c==='italic'?'i,em':'u';
  if(CV_EL&&document.body.contains(CV_EL)){
    commit();CV_EL.contentEditable='true';CV_EL.focus({preventScroll:true});
    const g=getSelection(),whole=!CV_RANGE||!CV_EL.contains(CV_RANGE.commonAncestorContainer)||CV_RANGE.collapsed;
    const sr=whole?(()=>{const r=document.createRange();r.selectNodeContents(CV_EL);return r})():CV_RANGE.cloneRange();
    const isFnLive=(CV_EL.dataset.cv==='fna'||CV_EL.dataset.cv==='fnb');
    const fnPs=isFnLive?[...CV_EL.querySelectorAll('.fn-p')]:[];
    if(isFnLive&&fnPs.length){
      const hitPs=whole?fnPs:fnPs.filter(fp=>{try{return sr.intersectsNode(fp)}catch(e){return false}});
      const targets=hitPs.length?hitPs:fnPs;
      const rem=targets.every(fp=>{
        const fpr=document.createRange();
        if(whole)fpr.selectNodeContents(fp);
        else{if(fp.contains(sr.startContainer))fpr.setStart(sr.startContainer,sr.startOffset);else fpr.setStart(fp,0);if(fp.contains(sr.endContainer))fpr.setEnd(sr.endContainer,sr.endOffset);else fpr.setEnd(fp,fp.childNodes.length)}
        return isRangeTagged(fp,whole?null:fpr,tagSel);
      });
      let lastRes=null;
      targets.forEach(fp=>{
        const fpr=document.createRange();
        if(whole)fpr.selectNodeContents(fp);
        else{if(fp.contains(sr.startContainer))fpr.setStart(sr.startContainer,sr.startOffset);else fpr.setStart(fp,0);if(fp.contains(sr.endContainer))fpr.setEnd(sr.endContainer,sr.endOffset);else fpr.setEnd(fp,fp.childNodes.length)}
        const r1=domToggleTagOnBlock(fp,fpr,whole,tag,tagSel,rem);
        if(r1)lastRes=r1;
      });
      if(lastRes){const nr=document.createRange();if(lastRes.nodeType===1)nr.selectNodeContents(lastRes);else nr.setStart(lastRes.startContainer,lastRes.startOffset),nr.setEnd(lastRes.endContainer,lastRes.endOffset);CV_RANGE=nr.cloneRange()}
    }else{
      const rem=isRangeTagged(CV_EL,whole?null:sr,tagSel);
      const res=domToggleTagOnBlock(CV_EL,sr,whole,tag,tagSel,rem);
      if(res){const nr=document.createRange();if(res.nodeType===1)nr.selectNodeContents(res);else nr.setStart(res.startContainer,res.startOffset),nr.setEnd(res.endContainer,res.endOffset);CV_RANGE=nr.cloneRange()}
    }
    cvSetLine(CV_EL.dataset.cv,+(CV_EL.dataset.cvIdx||0),CV_EL.innerHTML);
    commit();fitCover(CV_EL.closest('.page'));try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(e){}mark();return}
  if(window._flushLiveEdit)window._flushLiveEdit();
  if(!restoreSel()&&!inEd()){
    if(ed.children.length===1){const r0=document.createRange();r0.selectNodeContents(ed.children[0]);r0.collapse(false);LASTR=r0;restoreSel()}
    else return say('לחצו בתוך הטקסט, או סמנו את המילים שרוצים לעצב');
  }
  const g=getSelection();
  let R=(g.rangeCount&&ed.contains(g.getRangeAt(0).commonAncestorContainer))?g.getRangeAt(0).cloneRange():(PIN&&ed.contains(PIN.commonAncestorContainer)?PIN.cloneRange():(LASTR&&ed.contains(LASTR.commonAncestorContainer)?LASTR.cloneRange():null));
  if(!R)return say('לחצו בתוך הטקסט, או סמנו את המילים שרוצים לעצב');
  const bs=blocks();if(!bs.length)return say('לחצו בתוך הטקסט, או סמנו את המילים שרוצים לעצב');
  const wasCollapsed=R.collapsed;
  if(wasCollapsed&&bs.length===1&&c==='bold'){
    const cl=cur(bs[0]);
    if(cl==='s-title'||cl==='s-sub'||cl==='s-h3'){
      const hk=cl==='s-title'?'h1b':cl==='s-sub'?'h2b':'h3b';
      S[hk]=(S[hk]==='n')?'b':'n';applyHd();setUI();render();sched();mark();
      return say(S[hk]==='b'?'הכותרת הודגשה.':'הדגשת הכותרת בוטלה.');
    }
  }
  commit();
  const rem=bs.every(b=>isRangeTagged(b,wasCollapsed?null:R,tagSel));
  const subRanges=bs.map(b=>{
    const sr=document.createRange();
    if(wasCollapsed)sr.selectNodeContents(b);
    else{if(b.contains(R.startContainer))sr.setStart(R.startContainer,R.startOffset);else sr.setStart(b,0);
      if(b.contains(R.endContainer))sr.setEnd(R.endContainer,R.endOffset);else sr.setEnd(b,b.childNodes.length)}
    return[b,sr]});
  const made=[];
  subRanges.forEach(([b,sr])=>{const m=domToggleTagOnBlock(b,sr,wasCollapsed,tag,tagSel,rem);if(m)made.push(m)});
  if(made.length){
    const nr=document.createRange(),first=made[0],last=made[made.length-1];
    if(wasCollapsed){
      const target=last.nodeType===1?last:bs[bs.length-1];
      nr.selectNodeContents(target);nr.collapse(false);
    }else{
      if(first.nodeType===1)nr.setStart(first,0);else nr.setStart(first.startContainer,first.startOffset);
      if(last.nodeType===1)nr.setEnd(last,last.childNodes.length);else nr.setEnd(last.endContainer,last.endOffset);
    }
    LASTR=nr.cloneRange();if(PIN)PIN=nr.cloneRange();
    try{ed.focus({preventScroll:true});g.removeAllRanges();g.addRange(nr)}catch(e){}
  }
  commit();render();sched();mark();
  say(rem?'ההדגשה הוסרה. אפשר לבטל.':'העיצוב הוחל. אפשר לבטל.')}
function toggleW1(){if(window._flushLiveEdit)window._flushLiveEdit();const b=blocks();if(!b.length)return say('לחצו בתוך הטקסט, בפסקה שרוצים לשנות');const on=b.every(x=>x.classList.contains('w1'));commit();b.forEach(x=>x.classList.toggle('w1',!on));commit();render();mark();sched();
  say(on?'הפסקאות חזרו לפריסת הספר.':'הפסקאות הוגדרו כטור אחד'+(S.cols===2?', ויעומדו ברוחב מלא בעמוד נפרד':'. זה ייכנס לתוקף כשהעימוד בשני טורים')+'. אפשר לבטל.')}
function fixBr(force){if(window._flushLiveEdit)window._flushLiveEdit();force=force===true;const b=blocks();if(!b.length)return say('לחצו בתוך פסקה, או סמנו כמה פסקאות');commit();let n=0;b.forEach(p=>{const h=p.innerHTML;flipP(p,force);if(p.innerHTML!==h)n++});commit();render();sched();
  say(n?(force?'הסוגריים הוחלפו':'הסוגריים תוקנו')+' ב־'+n+' פסקאות. אפשר לבטל.':'לא זוהו סוגריים הפוכים. אם הם עדיין הפוכים, השתמשו בכפתור «הפוך סוגריים».')}
function fixAllBr(force){if(window._flushLiveEdit)window._flushLiveEdit();commit();let n=0;[...ed.children].forEach(p=>{const h=p.innerHTML;flipP(p,force);if(p.innerHTML!==h)n++});commit();render();sched();say(n?'הסוגריים עודכנו ב־'+n+' פסקאות. אפשר לבטל.':'לא נמצאו סוגריים לתיקון')}
function toggleNI(){if(window._flushLiveEdit)window._flushLiveEdit();const b=blocks();if(!b.length)return say('לחצו בתוך הטקסט, בפסקה שרוצים לשנות');const on=b.every(x=>x.classList.contains('ni'));commit();b.forEach(x=>x.classList.toggle('ni',!on));commit();render();mark();sched();say(on?'הזחת השורה הראשונה הוחזרה.':'הזחת השורה הראשונה בוטלה בפסקה. אפשר לבטל.')}
function mark(){try{syncCT()}catch(e){}
  const fnKey=typeof window._getFnParaStyleKeyAtCaret==='function'?window._getFnParaStyleKeyAtCaret():null;
  if(fnKey){
    $('w1b').classList.toggle('on',false);$('nib').classList.toggle('on',false);{const fb=$('fwbtn');if(fb)fb.classList.toggle('on',false)}{const fd=$('fwdbtn');if(fd)fd.classList.toggle('on',false)}
    ['#quick button','#pal .pi','#selbar button[data-s]'].flatMap(q=>[...document.querySelectorAll(q)]).forEach(x=>x.classList.toggle('on',x.dataset.s===fnKey));
    const m=$('moreSt');m.classList.toggle('on',false);m.textContent='עוד סגנונות ▾';try{markX()}catch(e){}
    const g=getSelection();
    const r0=(g&&g.rangeCount&&CV_EL&&CV_EL.contains(g.anchorNode))?g.getRangeAt(0):(typeof CV_RANGE!=='undefined'&&CV_RANGE&&CV_EL&&CV_EL.contains(CV_RANGE.commonAncestorContainer)?CV_RANGE:null);
    [['bb','bold','b,strong'],['b2','italic','i,em'],['sm','underline','u']].forEach(([i,cm,sel])=>{
      let v=false;
      try{if(r0){if(r0.collapsed){const el=r0.startContainer.nodeType===1?r0.startContainer:r0.startContainer.parentElement;v=!!(el&&el.closest(sel)&&CV_EL.contains(el.closest(sel)))}else{v=isRangeTagged(CV_EL,r0,sel)}}else v=document.queryCommandState(cm)}catch(e){}
      if(i==='bb'&&!v&&(fnKey==='title'||fnKey==='sub'||fnKey==='h3')&&typeof window.getEffectiveFnHeadCfg==='function'){
        const lv=fnKey==='title'?1:fnKey==='sub'?2:3;
        if(window.getEffectiveFnHeadCfg(CV_EL&&CV_EL.dataset&&CV_EL.dataset.cv==='fnb',lv).bold)v=true;
      }
      $(i).classList.toggle('on',v);
    });
    try{syncInlineToolbar()}catch(e){}
    return;
  }
  const bs=blocks(),c=bs.length&&cur(bs[0]),k=c&&bs.every(x=>cur(x)===c)?c.slice(2):null,q=QUICK.includes(k);
  $('w1b').classList.toggle('on',bs.length>0&&bs.every(x=>x.classList.contains('w1')));$('nib').classList.toggle('on',bs.length>0&&bs.every(x=>x.classList.contains('ni')));{const fb=$('fwbtn');if(fb)fb.classList.toggle('on',bs.length>0&&bs.every(x=>fwShown(x)))}{const fd=$('fwdbtn');if(fd)fd.classList.toggle('on',bs.length>0&&bs.every(x=>fwdOn(x)))}['#quick button','#pal .pi','#selbar button[data-s]'].flatMap(q=>[...document.querySelectorAll(q)]).forEach(x=>x.classList.toggle('on',x.dataset.s===k));
  const m=$('moreSt');m.classList.toggle('on',!!k&&!q);m.textContent=(k&&!q?NM[k]:'עוד סגנונות')+' ▾';try{markX()}catch(e){}
  if(bs.length){
    const r0=(PIN&&ed.contains(PIN.commonAncestorContainer))?PIN:(LASTR&&ed.contains(LASTR.commonAncestorContainer))?LASTR:null;
    [['bb','bold','b,strong'],['b2','italic','i,em'],['sm','underline','u']].forEach(([i,cm,sel])=>{
      let v=false;
      try{if(r0){if(r0.collapsed){const el=r0.startContainer.nodeType===1?r0.startContainer:r0.startContainer.parentElement;v=!!(el&&el.closest(sel)&&ed.contains(el.closest(sel)))}else{v=bs.every(b=>isRangeTagged(b,r0,sel))}}else v=document.queryCommandState(cm)}catch(e){}
      if(i==='bb'&&!v&&k&&(k==='title'||k==='sub'||k==='h3')){const hk=k==='title'?'h1b':k==='sub'?'h2b':'h3b';if(S[hk]!=='n')v=true}
      $(i).classList.toggle('on',v)});
  }
  try{syncInlineToolbar()}catch(e){}
}

// עדכון סרגל העיצוב לפי העיצוב המחושב בפועל של הטקסט/מיקום הסמן
function syncInlineToolbar(){
  try{
    const g=window.getSelection(); if(!g||!g.rangeCount)return;
    const r=g.getRangeAt(0);
    let root=null;
    const a=r.commonAncestorContainer;
    if(ed.contains(a))root=ed;
    else if($('pages').contains(a))root=$('pages');
    if(!root)return;
    const nodes=[];
    const addNode=n=>{if(n&&n.nodeType===Node.TEXT_NODE&&n.data.length)nodes.push(n)};
    if(r.collapsed){
      let n=g.anchorNode;
      if(n&&n.nodeType===Node.TEXT_NODE&&n.data.length)addNode(n);
      else if(n&&n.nodeType===Node.ELEMENT_NODE){
        const ix=Math.min(g.anchorOffset,n.childNodes.length-1);
        let c=n.childNodes[ix]||n.childNodes[ix-1];
        if(c&&c.nodeType===Node.ELEMENT_NODE)c=c.firstChild||c;
        if(c&&c.nodeType===Node.TEXT_NODE)addNode(c);
      }
      if(!nodes.length){
        let el=a.nodeType===1?a:a.parentElement;
        const p=el&&el.closest('p');
        const t=p&&p.firstChild;
        if(t&&t.nodeType===Node.TEXT_NODE)addNode(t);
      }
    }else{
      const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      let n;while(n=walker.nextNode()){
        try{if(r.intersectsNode(n)&&n.data.length)nodes.push(n)}catch(e){}
      }
    }
    if(!nodes.length)return;
    const styles=nodes.map(n=>{
      const el=n.parentElement||n.parentNode;
      return el&&getComputedStyle(el);
    }).filter(Boolean);
    if(!styles.length)return;
    const first=styles[0],font=String(first.fontFamily||'').replace(/["']/g,'').split(',')[0].trim();
    const size=Math.round(parseFloat(first.fontSize)*.75*100)/100;
    const c=$('cfont'),cb=$('cbs');
    if(c&&document.activeElement!==c){
      const norm=x=>String(x||'').replace(/["']/g,'').trim().toLowerCase();
      let opt=[...c.options].find(o=>norm(o.textContent)===norm(font)||norm(o.value.replace(/^s:/,''))===norm(font));
      if(!opt){
        opt=[...c.options].find(o=>norm(font).startsWith(norm(o.textContent))||norm(o.textContent).startsWith(norm(font)));
      }
      if(opt)c.value=opt.value;
      else if(font){
        const existing=[...c.options].find(o=>o.value==='s:'+font);
        if(existing)existing.textContent=font;
        else c.add(new Option(font,'s:'+font));
        c.value='s:'+font;
      }
    }
    if(cb&&document.activeElement!==cb&&Number.isFinite(size)&&size>0)cb.value=size;
    const weights=styles.map(s=>parseInt(s.fontWeight,10)||((s.fontWeight==='bold')?700:400));
    const bolds=weights.map(w=>w>=600);
    const bb=$('bb');
    if(bb){
      const all=bolds.every(Boolean),none=bolds.every(v=>!v);
      bb.classList.toggle('on',all);
      bb.classList.toggle('mixed',!all&&!none);
      bb.title=all?'כל הטקסט המסומן מודגש':none?'הטקסט המסומן אינו מודגש':'בחירה מעורבת: רק חלק מהטקסט המסומן מודגש';
    }
  }catch(err){console.debug('syncInlineToolbar',err)}
}
document.addEventListener('selectionchange',()=>setTimeout(syncInlineToolbar,0));

$('tb').onmousedown=e=>{if(e.target.closest('button,.pi,.pdt,.ort'))e.preventDefault()};
$('tb').onclick=e=>{const b=e.target.closest('button,.pi');if(!b)return;
  if(b.dataset.s){setStyle(b.dataset.s);closePal();return}
  ({moreSt:togglePal,bb:()=>fmt('bold'),b2:()=>fmt('italic'),sm:()=>fmt('underline'),fx:()=>fixBr(),fx2:()=>fixBr(true),xclr:clearExc,bundo:undo,bredo:redo}[b.id]||(()=>{}))()};
/* V22: עיצוב מיוחד לפסקה + עיטורים בכתיבה */
const ORNS=[['','קו עם עיטור במרכז'],['ln','קו דק עם מעוין'],['dln','קו כפול'],['dia','מעוינים וקו'],['dia3','שלושה מעוינים'],['dots','שלוש נקודות'],['stars','שלושה כוכבים'],['wave','גל'],['endl','קו עצירה'],['star4','כוכב בין קווים'],['inf','סלסול קלאסי']];
const ORN_SVG=(()=>{const G='<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" x2="240" y1="0" y2="0"><stop offset="0" stop-color="#8f8f8f" stop-opacity="0"/><stop offset=".25" stop-color="#8f8f8f"/><stop offset=".75" stop-color="#8f8f8f"/><stop offset="1" stop-color="#8f8f8f" stop-opacity="0"/></linearGradient></defs>',
  st=(cx,r,f)=>`<path d="M${cx} ${12-r}Q${cx} 12 ${cx+r} 12Q${cx} 12 ${cx} ${12+r}Q${cx} 12 ${cx-r} 12Q${cx} 12 ${cx} ${12-r}Z" fill="${f||'#6f6f6f'}"/>`,
  dm=(cx,r,f)=>`<path d="M${cx} ${12-r}l${r} ${r}-${r} ${r}-${r}-${r}z" fill="${f||'#6f6f6f'}"/>`,
  w=b=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 24" width="240" height="24">${b}</svg>`;
 return{
  ln:w(G+'<path d="M0 12H104M136 12H240" stroke="url(#g)" fill="none"/><path d="M120 5.5l6.5 6.5-6.5 6.5-6.5-6.5z" fill="none" stroke="#6f6f6f" stroke-width="1.3"/>'+dm(120,2.8)),
  dln:w(G+'<path d="M0 9.5H240M0 14.5H240" stroke="url(#g)" fill="none"/>'),
  dia:w(G+'<path d="M0 12H84M156 12H240" stroke="url(#g)" fill="none"/>'+dm(120,6.5)+dm(100,3.6,'#9a9a9a')+dm(140,3.6,'#9a9a9a')),
  dia3:w(dm(100,4.6)+dm(120,4.6)+dm(140,4.6)),
  dots:w('<circle cx="108" cy="12" r="2.4" fill="#6f6f6f"/><circle cx="120" cy="12" r="2.4" fill="#6f6f6f"/><circle cx="132" cy="12" r="2.4" fill="#6f6f6f"/>'),
  stars:w(st(92,6)+st(120,8.5)+st(148,6)),
  wave:w('<path d="M45 12q3.75-8 7.5 0'+'t7.5 0'.repeat(19)+'" stroke="#8f8f8f" stroke-width="1.3" fill="none" stroke-linecap="round"/>'),
  endl:w('<path d="M84 12H156" stroke="#555" stroke-width="2" fill="none"/><circle cx="78" cy="12" r="3.2" fill="#555"/><circle cx="162" cy="12" r="3.2" fill="#555"/>'),
  star4:w(G+'<path d="M0 12H100M140 12H240" stroke="url(#g)" fill="none"/>'+st(120,9))}})();
(function(){let c='';const sel=k=>['.mc','.pv','.xpal','#ed'].map(x=>`${x} p.s-sep[data-o="${k}"]`).join(',');
 for(const k in ORN_SVG)c+=sel(k)+'{background:url("data:image/svg+xml,'+encodeURIComponent(ORN_SVG[k])+'") center/auto 100% no-repeat!important}\n';
 const e=document.createElement('style');e.id='ornCSS';e.textContent=c;document.head.appendChild(e)})();
const pdOf=p=>[...p.classList].find(x=>/^pd-/.test(x))||'';
const PD_T=[...$('tst').options].filter(o=>o.value).map(o=>['t-'+o.value,o.textContent.trim()]),PD_S=[...$('sbs').options].filter(o=>o.value).map(o=>['s-'+o.value,o.textContent.trim()]);
const pdTile=(k,l,x)=>`<div class="pdt" role="button" tabindex="0" data-k="${k}" title="${esc(l)}"><div class="pdv">${x||`<p class="pd pd-${k}">טקסט לדוגמה</p>`}</div><span>${esc(l)}</span></div>`;
$('pdpal').innerHTML='<h4>עיצוב מיוחד לפסקה (או לפסקאות מסומנות). הוא לא תלוי בעיצוב הכותרות הכללי</h4><div class="xg">'+pdTile('','חזרה לעיצוב הרגיל של הסגנון','<p style="color:#666">ללא עיצוב מיוחד</p>')+pdTile('none','בלי מסגרת ורקע','<p class="pd pd-none">בלי מסגרת ורקע</p>')+'</div><h4>מסגרות ורקעים בסגנון כותרת 1</h4><div class="xg">'+PD_T.map(([k,l])=>pdTile(k,l)).join('')+'</div><h4>קווים ורקעים בסגנון כותרת 2</h4><div class="xg">'+PD_S.map(([k,l])=>pdTile(k,l)).join('')+'</div>';
const STAMPS=[
 ['tam','תם ונשלם','תם ונשלם שבח לאל בורא עולם',''],
 ['hadran','הדרן עלך','הדרן עלך פרק [שם הפרק]','[שם הפרק]']
];
$('orpal').innerHTML='<h4>הוספת עיטור אחרי הפסקה. מתאים לסוף קטע, כקו עצירה. אם הסמן בעיטור קיים, הצורה שלו תוחלף</h4><div class="xg">'+ORNS.map(([k,l])=>`<div class="ort" role="button" tabindex="0" data-k="${k}" title="${esc(l)}"><div class="ov"><p class="s-sep"${k?` data-o="${k}"`:''}></p></div><span>${esc(l)}</span></div>`).join('')+'</div><h4>חותמות סיום (במסגרת כפולה ממורכזת)</h4><div class="xg">'+STAMPS.map(([k,l,tx])=>`<div class="ort ort-stamp" role="button" tabindex="0" data-stamp="${k}" title="${esc(tx)}"><div class="ov"><p class="pd pd-stamp">${esc(tx)}</p></div><span>${esc(l)}</span></div>`).join('')+'</div>';
function xhide(){['pdpal','orpal'].forEach(i=>{const e=$(i);if(e)e.hidden=true});['pdb','orb'].forEach(i=>$(i).setAttribute('aria-expanded','false'))}
function xopen(id,b){const o=$(id).hidden;xhide();closePal();if(o){$(id).hidden=false;$(b).setAttribute('aria-expanded','true');markX()}}
function setPD(k){const b=blocks();if(!b.length)return say('לחצו בתוך הטקסט, בפסקה שרוצים לעצב');commit();
 b.forEach(p=>{[...p.classList].filter(x=>x==='pd'||/^pd-/.test(x)).forEach(x=>p.classList.remove(x));if(k)p.classList.add('pd','pd-'+k)});commit();mark();sched();
 say(k?'העיצוב המיוחד הוחל על '+(b.length>1?b.length+' פסקאות':'הפסקה')+'. אפשר לבטל.':'העיצוב המיוחד הוסר. אפשר לבטל.')}
function insOrn(o){const b=blocks();let ref=b.length?b[b.length-1]:ed.lastElementChild;commit();
 if(ref&&ref.classList.contains('s-sep')){if(o)ref.setAttribute('data-o',o);else ref.removeAttribute('data-o');commit();mark();sched();return say('צורת העיטור הוחלפה. אפשר לבטל.')}
 const p=document.createElement('p');p.className='s-sep';if(o)p.setAttribute('data-o',o);p.innerHTML='<br>';
 if(ref&&!ref.textContent.trim()&&/(^|\s)s-body(\s|$)/.test(ref.className)&&!ref.querySelector('sup'))ref.replaceWith(p);else if(ref)ref.after(p);else ed.appendChild(p);
 let n=p.nextElementSibling;if(!n){n=document.createElement('p');n.className='s-body';n.innerHTML='<br>';p.after(n)}
 try{const r=document.createRange();r.setStart(n,0);r.collapse(true);const g=getSelection();g.removeAllRanges();g.addRange(r);ed.focus({preventScroll:true})}catch(e){}
 commit();mark();sched();say('העיטור נוסף אחרי הפסקה. אפשר לבטל.')}
function insStamp(kind){const item=STAMPS.find(x=>x[0]===kind);if(!item)return;
 if(window._flushLiveEdit)window._flushLiveEdit();
 const b=blocks();let ref=b.length?b[b.length-1]:ed.lastElementChild;commit();
 const p=document.createElement('p');p.className='s-center pd pd-stamp';p.textContent=item[2];
 if(ref&&!ref.textContent.trim()&&/(^|\s)s-body(\s|$)/.test(ref.className)&&!ref.querySelector('sup'))ref.replaceWith(p);else if(ref)ref.after(p);else ed.appendChild(p);
 let n=p.nextElementSibling;if(!n){n=document.createElement('p');n.className='s-body';n.innerHTML='<br>';p.after(n)}
 try{const g=getSelection(),r=document.createRange();
  const ph=item[3],tn=p.firstChild;
  if(ph&&tn&&tn.nodeType===3&&tn.data.indexOf(ph)>=0){const idx=tn.data.indexOf(ph);r.setStart(tn,idx);r.setEnd(tn,idx+ph.length)}
  else{r.setStart(n,0);r.collapse(true)}
  g.removeAllRanges();g.addRange(r);ed.focus({preventScroll:true})}catch(e){}
 commit();mark();render();sched();say(item[3]?'חותמת הסיום נוספה — הקלידו את שם הפרק במקום המסומן.':'חותמת הסיום נוספה. אפשר לבטל.')}
function markX(){const bs=blocks(),ks=bs.map(pdOf),full=ks.length&&ks.every(x=>x===ks[0])?ks[0]:null,k=full!==null?full.slice(3):null;$('pdb').classList.toggle('on',ks.some(Boolean));
 document.querySelectorAll('#pdpal .pdt').forEach(t=>t.classList.toggle('on',k!==null&&t.dataset.k===k));
 document.querySelectorAll('#pdpal .pdp-card').forEach(t=>t.classList.toggle('on',full!==null&&t.dataset.pd===full));
 const o=bs.length&&bs.every(x=>x.classList.contains('s-sep'))?(bs[0].getAttribute('data-o')||''):null;document.querySelectorAll('#orpal .ort[data-k]').forEach(t=>t.classList.toggle('on',o!==null&&t.dataset.k===o))}
$('pdb').onclick=()=>xopen('pdpal','pdb');$('orb').onclick=()=>xopen('orpal','orb');
$('pdpal').addEventListener('click',e=>{const t=e.target.closest('.pdt');if(!t)return;setPD(t.dataset.k);xhide()});
$('orpal').addEventListener('click',e=>{const st=e.target.closest('.ort[data-stamp]');if(st){insStamp(st.dataset.stamp);xhide();return}const t=e.target.closest('.ort[data-k]');if(!t)return;insOrn(t.dataset.k);xhide()});
['pdpal','orpal'].forEach(id=>$(id).addEventListener('mousedown',e=>{if(e.target.closest('.pdt,.pdp-card,.ort'))e.preventDefault()}));
['pdpal','orpal'].forEach(id=>$(id).addEventListener('keydown',e=>{const t=e.target.closest('.pdt,.pdp-card,.ort');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.click()}}));
document.addEventListener('mousedown',e=>{if(!e.target.closest('#pdpal,#pdb,#orpal,#orb'))xhide()});

$('pal').addEventListener('keydown',e=>{const b=e.target.closest('.pi');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();setStyle(b.dataset.s);closePal();ed.focus()}});
document.addEventListener('mousedown',e=>{if(!e.target.closest('#pal,#moreSt'))closePal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePal()});
// ---- side tabs and design presets
$('side').onclick=e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#side button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.sp').forEach(p=>p.hidden=p.dataset.p!==b.dataset.p);closePal()};




$('au').onchange=()=>{S.au=$('au').checked;sched()};
if($('hrl'))$('hrl').onchange=()=>{S.hrl=$('hrl').value;sched()};

document.execCommand('defaultParagraphSeparator',false,'p');
ed.addEventListener('input',()=>{if(!ed.firstElementChild)ed.innerHTML='<p class="s-body"><br></p>';clearTimeout(UT);UT=setTimeout(commit,600);sched()});
ed.addEventListener('beforeinput',e=>{if(e.inputType==='historyUndo'){e.preventDefault();undo()}else if(e.inputType==='historyRedo'){e.preventDefault();redo()}});
ed.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey){if(e.code==='KeyZ'){e.preventDefault();e.shiftKey?redo():undo()}else if(e.code==='KeyY'){e.preventDefault();redo()}}});
ed.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&S.au!==false)setTimeout(()=>{const b=blocks()[0],p=b&&b.previousElementSibling;if(p&&b.className===p.className&&NEXT[cur(p)]){b.className=NEXT[cur(p)]+fl(b);mark()}},0)});
ed.addEventListener('paste',e=>{e.preventDefault();commit();const t=(e.clipboardData||window.clipboardData).getData('text/plain').replace(/\r/g,'').split('\n');
  t.forEach((l,i)=>{if(i)document.execCommand('insertParagraph');if(l)document.execCommand('insertText',false,S.ibr==='none'?l:flipS(l,S.ibr==='all'))})});
function syncPrev(){if(document.body.classList.contains('no-editcol')||!inEd())return;const b=blocks()[0];if(!b)return;const g=PM[_pidx(b)];if(g===undefined||g===lastG)return;const el=$('pages').children[g],w=$('pagesWrap');if(!el)return;lastG=g;
  w.scrollTo({top:el.getBoundingClientRect().top-w.getBoundingClientRect().top+w.scrollTop-6,behavior:'smooth'})}
document.addEventListener('selectionchange',()=>{mark();syncPrev()});
// ---- settings
const F={l1:'l1',l2:'l2',nt:'nt',st:'st'};
function parseStartPage(raw){const s=String(raw==null?'':raw).trim();if(!s)return 1;if(/^\d+$/.test(s))return Math.max(1,parseInt(s,10)||1);if(typeof window.fromHebrewGematria==='function'){const g=window.fromHebrewGematria(s);if(g>0)return g}return Math.max(1,parseInt(s,10)||1)}
window.parseStartPage=parseStartPage;
function syncStHint(){const h=$('stHint');if(!h)return;const n=Math.max(1,+S.st||1);const f=S.nt||'he';const disp=typeof window.formatPageNumber==='function'?window.formatPageNumber(n,f):(f==='he'?gem(n):String(n));h.textContent='עמוד ראשון: '+disp+' (מספר '+n+')'}
window.syncStHint=syncStHint;
function setUI(){$('l1').value=S.l1;$('l2').value=S.l2;$('nt').value=S.nt;if(document.activeElement!==$('st'))$('st').value=(S.stDisp&&parseStartPage(S.stDisp)===Math.max(1,+S.st||1))?S.stDisp:String(Math.max(1,+S.st||1));syncStHint();$('cn').checked=S.cn;if($('h3t'))$('h3t').checked=!!S.h3t;if($('cv'))$('cv').checked=S.cv;if($('pg'))$('pg').checked=S.pg;['c1','c2','cs','ca','ce','hs','hc','ht','hb','ta','cr','cz','cvs','ibr','dt','fnst','tst','sbs','chs'].forEach(k=>$(k).value=S[k]??'');$('cst').value=cstOf();$('pst').value=pstOf();S.oc=(cstOf()==='orn');S.op=(pstOf()==='orn');$('dds').value=DDS.includes(S.dds)?S.dds:'lamp';$('dvs').value=DVS.includes(S.dvs)?S.dvs:'pill';$('dd').checked=ddCount()>0;if($('ddn'))$('ddn').value=String(ddCount());$('wi').checked=S.wi!==false;['mt','mb','ml','mr','hto','hgap'].forEach(k=>$(k).value=S[k]==null?'':S[k]);$('mt').disabled=hdrSet();if(window.syncMP)syncMP();['oc','op','ot','oe'].forEach(k=>{if($(k))$(k).checked=!!S[k]});$('bs').value=S.bs;$('bl').value=S.bl;if($('pmt'))$('pmt').value=S.pmt==null?'':S.pmt;if($('pmb'))$('pmb').value=S.pmb==null?'':S.pmb;if($('galLsRng')){$('galLsRng').value=String(+S.lsp||0);if($('galLsVal'))$('galLsVal').textContent=String(+S.lsp||0)}if($('galWsRng')){$('galWsRng').value=String(+S.wsp||0);if($('galWsVal'))$('galWsVal').textContent=String(+S.wsp||0)}if(S.ind!==false&&!(+S.indv>0))S.indv=14;$('ind').checked=S.ind!==false;['indv','cmt','cmb','tmt','tmb','smt','smb'].forEach(k=>{if($(k))$(k).value=S[k]??''});$('au').checked=S.au!==false;$('psz').value=S.psz||'b5';$('pwmm').value=S.pw||'';$('phmm').value=S.ph||'';$('pscust').hidden=(S.psz||'b5')!=='custom';$('toct').value=S.tocT||'';$('tk1').checked=tocKhas('title');$('tk2').checked=tocKhas('sub');$('tk3').checked=tocKhas('h3');$('tocf').value=S.tocF||'';$('tocs').value=S.tocS||'❖';$('fnr').value=S.fnr||'';$('fnord').value=S.fnord||'';$('fnbm').value=S.fnbm||'';$('oel').value=S.oel||'';$('lcb').checked=!!S.lcb;$('tocn').value=S.tocN||'';['tocMt','tocMb','tocMl','tocMr'].forEach((id)=>{const key=id;$(id).value=S[key]==null?'':S[key]});$('fnsz').value=S.fnsz||'';$('fnmh').value=S.fnmh||'';$('zm').value=S.zm||'page';$('fwd').value=S.fwd||'';$('pk').value=S.pk||'';const _cvTop=(S.cvdyTop!==undefined&&S.cvdyTop!==null&&S.cvdyTop!=='')?S.cvdyTop:(S.cvdy==null?'':S.cvdy);if($('cvdy'))$('cvdy').value=_cvTop;if($('cvdyTop'))$('cvdyTop').value=_cvTop;if($('cvdyBot'))$('cvdyBot').value=(S.cvdyBot==null?'':S.cvdyBot);$('fwb').checked=!!S.fwb;$('fwm').value=S.ind===false?'0':'1';$('fnc').value=S.fnc||'';if($('hrl'))$('hrl').value=S.hrl||'';if($('ccols'))$('ccols').value=String(+S.cols===2?2:1);if($('v2cols'))$('v2cols').value=String(+S.cols===2?2:1);v2Bind();buildFonts();syncCT();try{if(typeof window.__v26SyncRhPaneUi==='function')window.__v26SyncRhPaneUi();if(typeof window.__v27SyncTocPaneUi==='function')window.__v27SyncTocPaneUi();if(typeof window.__v29SyncParOpeningUi==='function')window.__v29SyncParOpeningUi();if(typeof window.__v29SyncHdActiveCfgUi==='function')window.__v29SyncHdActiveCfgUi()}catch(e){}}
['l1','l2','nt','st','c1','c2','cs','ca','ce','hs','hc','ht','hb','ta','bs','bl','cr','cz','cvs','ibr','cst','pst','dds','dvs','dt','fnst','tst','sbs','chs'].forEach(k=>$(k).addEventListener('input',()=>{commit();const v=$(k).value;if(k==='st'){S.st=parseStartPage(v);S.stDisp=String(v||'').trim();syncStHint()}else{S[k]=k=='bs'?Math.min(18,Math.max(7,+v||11.333)):k=='bl'?Math.min(40,Math.max(9,+v||17)):v;if(k==='nt')syncStHint()}commit();sched()}));
['pmt','pmb'].forEach(k=>{const el=$(k);if(el)el.addEventListener('input',()=>{commit();const raw=el.value.trim();const num=parseFloat(raw);S[k]=(raw!==''&&Number.isFinite(num))?Math.max(0,Math.min(80,Math.round(num*100)/100)):null;try{applyLook();if(typeof refreshParPrev==='function')refreshParPrev()}catch(e){}commit();sched()})});
if($('galLsRng')){$('galLsRng').oninput=()=>{const v=parseFloat($('galLsRng').value)||0;S.lsp=v;if($('galLsVal'))$('galLsVal').textContent=String(v);try{applyLook();if(typeof refreshParPrev==='function')refreshParPrev()}catch(e){}};$('galLsRng').onchange=()=>{commit();S.lsp=parseFloat($('galLsRng').value)||0;try{applyLook()}catch(e){}commit();sched()}}
if($('galWsRng')){$('galWsRng').oninput=()=>{const v=parseFloat($('galWsRng').value)||0;S.wsp=v;if($('galWsVal'))$('galWsVal').textContent=String(v);try{applyLook();if(typeof refreshParPrev==='function')refreshParPrev()}catch(e){}};$('galWsRng').onchange=()=>{commit();S.wsp=parseFloat($('galWsRng').value)||0;try{applyLook()}catch(e){}commit();sched()}}
if($('galSpReset')){$('galSpReset').onclick=()=>{commit();S.pmt=null;S.pmb=null;S.bl=17;S.lsp=0;S.wsp=0;if($('pmt'))$('pmt').value='';if($('pmb'))$('pmb').value='';if($('bl'))$('bl').value='17';if($('galLsRng'))$('galLsRng').value='0';if($('galLsVal'))$('galLsVal').textContent='0';if($('galWsRng'))$('galWsRng').value='0';if($('galWsVal'))$('galWsVal').textContent='0';try{applyLook();if(typeof refreshParPrev==='function')refreshParPrev()}catch(e){}commit();sched()}}
$('cn').onchange=()=>{commit();S.cn=$('cn').checked;commit();sched()};
$('dd').onchange=()=>{commit();S.dd=$('dd').checked;if(S.dd){S.ddn=Math.max(1,+S.ddn||1)}if($('ddn'))$('ddn').value=S.dd?String(ddCount()):'0';if(S.dd&&!(S.cz&&S.cz.trim())){S.cz=DEF_CZ;setUI()}try{ddUI&&ddUI()}catch(e){}commit();render();sched()};$('wi').onchange=()=>{commit();S.wi=$('wi').checked;commit();sched()};
['input','change'].forEach(ev=>{$('cst').addEventListener(ev,()=>{S.cst=$('cst').value;S.oc=S.cst==='orn';if($('oc'))$('oc').checked=S.oc;try{applyLook();window.galSel&&window.galSel()}catch(e){}});$('pst').addEventListener(ev,()=>{S.pst=$('pst').value;S.op=S.pst==='orn';if($('op'))$('op').checked=S.op;try{applyLook();window.galSel&&window.galSel()}catch(e){}})});
const MP={def:[null,null,null,null],narrow:[45,45,45,45],mid:[65,70,62,62],wide:[90,95,85,85],pocket:[36,40,34,34],daat:[56,93,66,93],head:[100,80,70,70]};
  window.MP=MP;const mpOf=()=>{if(window.__mpForceCustom)return'custom';const v=['mt','mb','ml','mr'].map(k=>S[k]==null?null:+S[k]);for(const k in MP)if(MP[k].every((x,i)=>x===v[i]))return k;return'custom'};
  window.syncMP=()=>{const cur=mpOf();$('mp').value=cur;const cw=$('mpCustWrap');if(cw)cw.hidden=(cur!=='custom')};
  $('mp').onchange=()=>{const val=$('mp').value;if(val==='custom'){window.__mpForceCustom=true;const cw=$('mpCustWrap');if(cw)cw.hidden=false;return}window.__mpForceCustom=false;const a=MP[val];if(!a)return;commit();['mt','mb','ml','mr'].forEach((k,i)=>S[k]=a[i]);S.hto=null;S.hgap=null;commit();setUI();sched();say('שולי העמוד הוחלו')};
  ['mt','mb','ml','mr','hto','hgap'].forEach(k=>$(k).addEventListener('input',()=>{window.__mpForceCustom=true;commit();const v=parseFloat($(k).value);S[k]=Number.isFinite(v)?v:null;$('mt').disabled=hdrSet();syncMP();commit();sched()}));
$('mreset').onclick=()=>{window.__mpForceCustom=false;commit();['mt','mb','ml','mr','hto','hgap'].forEach(k=>S[k]=null);commit();setUI();sched();say('השוליים חזרו לברירת המחדל')};
['oc','op','ot','oe'].forEach(k=>{if($(k))$(k).onchange=()=>{commit();S[k]=$(k).checked;if(k==='oc'){S.cst=S.oc?'orn':(S.cst==='orn'?'frame':S.cst);$('cst').value=cstOf()}if(k==='op'){S.pst=S.op?'orn':(S.pst==='orn'?'frame':S.pst);$('pst').value=pstOf()}try{applyLook();window.galSel&&window.galSel()}catch(e){}commit();sched()}});
$('oall').onclick=()=>{commit();['oc','op','ot','oe'].forEach(k=>{S[k]=true;if($(k))$(k).checked=true});S.oh=false;S.cst='orn';S.pst='orn';$('cst').value='orn';$('pst').value='orn';try{applyLook();window.galSel&&window.galSel()}catch(e){}commit();sched()};
$('onone').onclick=()=>{commit();['oc','op','ot','oe'].forEach(k=>{S[k]=false;if($(k))$(k).checked=false});S.oh=false;if(S.cst==='orn')S.cst='frame';if(S.pst==='orn')S.pst='frame';$('cst').value=cstOf();$('pst').value=pstOf();try{applyLook();window.galSel&&window.galSel()}catch(e){}commit();sched()};
$('ind').onchange=()=>{commit();S.ind=$('ind').checked;if($('fwm'))$('fwm').value=S.ind?'1':'0';if(S.ind&&!(+S.indv>0)){S.indv=14;if($('indv'))$('indv').value='14'}try{applyLook()}catch(e){}commit();sched()};
[['indv',0,60,14],['cmt',0,200,6],['cmb',0,200,8],['tmt',0,100,12],['tmb',0,100,8],['smt',0,100,8],['smb',0,100,8]].forEach(([k,lo,hi,df])=>$(k).addEventListener('input',()=>{commit();const v=parseFloat($(k).value);S[k]=Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):df;if(k==='indv'&&Number.isFinite(v)){S.ind=S.indv>0;if($('ind'))$('ind').checked=S.ind;if($('fwm'))$('fwm').value=S.ind?'1':'0'}try{applyLook()}catch(e){}commit();sched()}));
$('brAuto').onclick=()=>fixAllBr(false);$('brAll').onclick=()=>fixAllBr(true);
$('cv').onchange=()=>{commit();S.cv=$('cv').checked;commit();sched()};$('pg').onchange=()=>{commit();S.pg=$('pg').checked;if(S.pg&&!(S.cr&&S.cr.trim())){S.cr=DEF_CR;setUI()}commit();sched()};