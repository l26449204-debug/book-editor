// ===================== מבנה חדש: הדרכה / ייבוא וייצוא / גלריה בלשוניות =====================
function ovOpen(id){document.querySelectorAll('.ovl').forEach(x=>x.hidden=true);$(id).hidden=false;$(id).scrollTop=0;document.body.classList.add('galopen')}
function ovClose(){document.querySelectorAll('.ovl').forEach(x=>x.hidden=true);if($('gal').hidden)document.body.classList.remove('galopen')}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&[...document.querySelectorAll('.ovl')].some(x=>!x.hidden))ovClose()});
document.querySelectorAll('[data-ovclose]').forEach(b=>b.onclick=ovClose);
function goX(e){
  const el=e.el;if(!el||!el.closest)return false;
  const hl=()=>setTimeout(()=>{try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}const t=el.closest('label,.iob,.grp')||el;t.classList.add('hlx');setTimeout(()=>t.classList.remove('hlx'),3500)},250);
  const gp=el.closest('.gpane');
  if(gp){window.openGallery();galShow(gp.dataset.id);const g=el.closest('.grp');if(g)g.classList.remove('fold');hl();return true}
  if(el.closest('#pgio')){ovOpen('pgio');hl();return true}
  if(el.id==='btnGuide'){ovOpen('pggd');return true}
  if(el.id==='btnIO'){ovOpen('pgio');return true}
  if(el.id==='galbtn'){window.openGallery();return true}
  return false}
(function(){
  // ---- שורה עליונה: הדרכה, ייבוא וייצוא, גלריה, חיפוש
  const h1=document.querySelector('header.top h1');
  const mk=(id,t,tt)=>{const b=document.createElement('button');b.className='btn hk';b.id=id;b.type='button';b.textContent=t;b.title=tt;return b};
  const bg=mk('btnGuide','הדרכה','הסבר על התוכנה והמלצות עימוד'),bi=mk('btnIO','ייבוא וייצוא','ייבוא מ-Word, איחוד קבצים, PDF, שמירה ופתיחת פרויקט');
  $('galbtn').classList.add('hk');
  h1.after(bg);bg.after(bi);bi.after($('galbtn'));$('galbtn').after($('osw'));
  bg.onclick=()=>ovOpen('pggd');bi.onclick=()=>ovOpen('pgio');
  document.querySelectorAll('[data-proxy]').forEach(b=>b.onclick=()=>{window.__fromIO=true;if(!['save','load'].includes(b.dataset.proxy))ovClose();const t=$(b.dataset.proxy);if(t)t.click()});
  $('pgio').addEventListener('click',e=>{if(e.target.closest('#imp'))window.__fromIO=true},true);
  $('ioUsb').append($('gusb'));$('gusb').classList.remove('fold');$('gusb').querySelector('h3').style.display='none';
  // ---- סרגל תצוגה בתחתית העמודים
  const vc=$('viewCol'),zb=document.createElement('div');zb.id='zbar';
  const zl=document.createElement('span');zl.textContent='גודל התצוגה:';const cnt=$('count'),zmS=$('zm');
  [['1.25','125%'],['0.85','85%'],['0.65','65%']].forEach(([v,t])=>{if(![...zmS.options].some(o=>o.value===v)){const o=document.createElement('option');o.value=v;o.textContent=t;zmS.append(o)}});
  const zOut=document.createElement('button');zOut.type='button';zOut.className='btn';zOut.textContent='−';zOut.title='הקטנת התצוגה המקדימה';zOut.style.cssText='padding:2px 8px;min-width:26px';
  const zIn=document.createElement('button');zIn.type='button';zIn.className='btn';zIn.textContent='+';zIn.title='הגדלת התצוגה המקדימה';zIn.style.cssText='padding:2px 8px;min-width:26px';
  const stepZ=d=>{const cur=parseFloat($('pages').style.zoom)||1,nx=Math.round(Math.max(.35,Math.min(1.8,cur+d))*20)/20;S.zm=String(nx);if(![...zmS.options].some(o=>o.value===S.zm)){const o=document.createElement('option');o.value=S.zm;o.textContent=Math.round(nx*100)+'%';zmS.append(o)}zmS.value=S.zm;fit();sched()};
  zOut.onclick=()=>stepZ(-0.1);zIn.onclick=()=>stepZ(0.1);
  vc.append(zb);zb.append(zl,zOut,zmS,zIn,cnt);
  cnt.style.cssText='font-size:.85rem;color:var(--mut);margin-inline-start:auto';
  const gz=$('gzm');if(gz)gz.remove();
  // ---- לשונית כתיבה: עמודים מיוחדים
  const c=document.querySelector('section.sp[data-p=c]');
  const sp=document.createElement('div');sp.id='spx';
  sp.innerHTML='<h3>עמודים מיוחדים</h3><div class="frow"><button class="btn" type="button" id="addDiv">➕ שער חלק</button><button class="btn" type="button" id="addDed">➕ הקדשה</button></div><div class="frow" style="margin-top:6px"><button class="btn" type="button" data-gal="gal-div">עיצוב שער חלק</button><button class="btn" type="button" data-gal="gal-ded">עיצוב הקדשה</button></div><p class="hint">שער חלק מתווסף במקום הסמן. את טקסט ההקדשה כותבים בלשונית «שער». ההפעלה והכיבוי של השער, הפרטים וההקדשה נמצאים בגלריה ← שערים.</p>';
  c.prepend(sp);
  $('addDiv').onclick=()=>{if(window._flushLiveEdit)window._flushLiveEdit();commit();const b=blocks(),ref=b.length?b[b.length-1]:ed.lastElementChild;const p=document.createElement('p');p.className='s-div';p.textContent='שער חלק';if(ref)ref.after(p);else ed.appendChild(p);const idx=[...ed.children].indexOf(p);commit();render();sched();setTimeout(()=>{const q=document.querySelector(`#pages [data-cv="div"][data-cv-idx="${idx}"]`);if(q){q.scrollIntoView({behavior:'smooth',block:'center'});q.click()}},80);say('נוסף שער חלק – הקלידו את שם החלק ישירות בעמוד')};
  $('addDed').onclick=()=>{S.dd=true;if(!(S.cz&&S.cz.trim()))S.cz=DEF_CZ;setUI();render();sched();say('נוסף עמוד הקדשה. אפשר ללחוץ על המילים בעמוד ההקדשה ולערוך אותן ישירות.')};
})();
function applyHd(){
  const b=document.body;
  const effDefB=n=>{const k=n==='1'?'ht':n==='2'?'hb':'hc';const v=S[k]||'';if(n==='1')return v==='thin'?'n':'b';if(n==='2')return v==='pill'?'n':'b';return v==='lines'?'n':'b'};
  ['1','2','3'].forEach(n=>{b.dataset['h'+n+'b']=S['h'+n+'b']||'';b.dataset['h'+n+'a']=S['h'+n+'a']||'';
    const sb=$('h'+n+'b'),sa=$('h'+n+'a');const uiB=S['h'+n+'b']||effDefB(n);if(sb&&sb.value!==uiB)sb.value=uiB;if(sa&&sa.value!==(S['h'+n+'a']||''))sa.value=S['h'+n+'a']||''});
  [...document.body.attributes].forEach(a=>{if(/^data-h[123][ba]$/.test(a.name)&&!a.value)b.removeAttribute(a.name)});
  try{if(typeof window.__v29SyncHdActiveCfgUi==='function')window.__v29SyncHdActiveCfgUi()}catch(e){}}
// ---- גלריה בלשוניות (גרסה 3.1)
function hdrTx(odd,sec,ht,bn,mode){const ch=[sec,ht].filter(Boolean).join(' ◆ '),m=mode||S.hct||'alt';if(m==='book')return bn;if(m==='chap')return ch;if(m==='both')return [bn,ch].filter(Boolean).join(' ◆ ');return odd?bn:(ch||bn)}
var GT=[
 {id:'cov',t:'שערים',d:'שער הספר, עמוד הפרטים ושער החלק. אפשר להפעיל או לכבות כל אחד מהם ולבחור את עיצובם.',secs:['gal-cover','gal-cred','gal-div'],tip:'את כל הטקסטים (שם הספר, שער, עמוד פרטים ושער חלק) עורכים ישירות בתצוגת העמודים – לוחצים על המילים בעמוד ומקלידים.'},
 {id:'ded',t:'הקדשות והנצחה',d:'עיצובים יפים לעמודי הקדשה, לעילוי נשמת, לרפואה ולהצלחה (מופיעים אחרי ההסכמות) — כולל נר נשמה, מסגרת קלאסית, עיטורים ושני לוחות.',secs:['gal-ded'],tip:'עמודי ההקדשה וההנצחה מופיעים בספר אחרי עמודי ההסכמות. לחצו על כל עיצוב להחלתו מיידית, או השתמשו בכפתורי הנוסחים המוכנים ובניהול מספר עמודי ההקדשה למטה.'},
 {id:'toc',t:'תוכן עניינים',d:'אילו כותרות ייכנסו, באיזו צורה, ואיך ייראה.',secs:[],prev:true,tip:'לספר עם הרבה נושאים מתאים תוכן עם כותרת 1 וכותרת 2 מוזחת מתחתיה. לספר קצר מספיק כותרת 1 בלבד.'},
 {id:'hdr',t:'כותרת עליונה',d:'מה מופיע בראש כל עמוד ואיך נראה מספר העמוד.',secs:[],tip:'בספרים נהוג לשים את מספר העמוד בצד החיצוני של העמוד, ואת שם הספר או הפרק בצד השני. בחירה «בעמוד ימני שם הספר, בעמוד שמאלי שם הפרק» מתאימה לרוב הספרים.'},
 {id:'hd',t:'כותרות 1, 2, 3',d:'עיצוב כותרות הנושאים. בוחרים דוגמה, ומוסיפים הדגשה ויישור לפי הצורך.',secs:['gal-title','gal-sub','gal-h3'],tip:'כותרת 1 לנושא ראשי (סימן, פרק), כותרת 2 לתת-נושא, כותרת 3 לאות או סעיף. כדאי לשמור על הבדל ברור בגודל בין הרמות.'},
 {id:'par',t:'פסקה',d:'גופן, גודל וצבע, יישור, תחילת הפסקה וסופה. הדוגמה בצד משתנה בזמן אמת.',secs:[],prev:true,tip:'לטקסט רץ מתאים גופן בעל תגים בגודל 11 עד 12.5 נקודות בטור אחד, ומעט פחות בשני טורים. גופנים חינמיים מומלצים: Frank Ruehl CLM, David CLM, Frank Ruhl Libre. כדאי לבדוק על דף הדגמה לפני הדפסה.'},
 {id:'pgf',t:'צורת הדף',d:'טור אחד או שני טורים, גודל העמוד והשוליים.',secs:[],tip:'A4 מתאים ליציאה מדויקת ל-PDF. גודל קטן (B5) מתאים לקונטרס. שוליים צרים ממלאים יותר מהעמוד, אבל בהדפסה ובכריכה כדאי להשאיר צד פנימי רחב יותר. שו"ת וחידושים נהוג בשני טורים, ומחשבה ומוסר בטור אחד.'},
 {id:'fn',t:'הערות שוליים',d:'הקו שמעל ההערות והכיתוב שלו, מבנה ההערות, גודל, שני טורים ומערכת שנייה.',secs:[],tip:'הערות קצרות של מראי מקומות מתאימות לשני טורים או לתצוגה ברצף. הערות ארוכות נוחות יותר בשורה נפרדת לכל הערה. בספר עם שני סוגי הערות (למשל מראי מקומות וביאורים) כדאי להשתמש במערכת השנייה המסומנת באותיות.'},
 {id:'fonts',t:'גופנים',d:'עדיפות לגופן מסחרי במחשב ותחליפים חינמיים אוטומטיים — כולל בדיקה חיה לכל גופן אם הוא נקרא, כולל הורדה ישירה למחשב וקובץ ZIP מאוחד לכל הגופנים החסרים.',secs:['gal-fonts'],tip:'אם הגופן המסחרי מותקן במחשב, העורך בוחר בו אוטומטית; אם לא, מופעל התחליף החינמי הקרוב ביותר (CLM או Google Fonts).'},
 {id:'themes',t:'ערכות נושא',d:'יישום, שמירה, ייבוא וייצוא של ערכות נושא שלמות בקובץ JSON. כל שדה אופציונלי וניתן לשנות כל הגדרה ידנית אחרי היישום.',secs:[],tip:'ערכות נושא הן קובצי נתונים (JSON) בלבד — ללא הרצת קוד. אפשר להוריד ערכה לדוגמה, לערוך אותה או לבקש מ-AI ליצור ערכה חדשה ולייבא אותה בלחיצה אחת.'}];
function galShow(id){
  window.__galLast=id;
  document.querySelectorAll('#galtabs .gtab').forEach(b=>b.classList.toggle('on',b.dataset.id===id));
  document.querySelectorAll('#galpanes .gpane').forEach(p=>p.classList.toggle('on',p.dataset.id===id));
  const p=document.querySelector('#galpanes .gpane.on');if(p){$('galpanes').scrollTop=0;try{fitCover(p)}catch(e){}}
  refreshParPrev();refreshTocPrev()}
function galGoto(secId){
  const el=document.getElementById(secId);if(!el)return galShow(window.__galLast||'cov');
  const pane=el.closest('.gpane');galShow(pane?pane.dataset.id:'cov');
  setTimeout(()=>{try{el.scrollIntoView({block:'start'})}catch(e){}},60)}
// ---- תצוגות מקדימות אמיתיות לכותרת העליונה
// ---- עיצוב אוטומטי של מראי מקומות בסוגריים
$('brk').onclick=()=>{
  const sl=getSelection();let rng=null;if(sl.rangeCount&&!sl.isCollapsed&&ed.contains(sl.anchorNode)&&ed.contains(sl.focusNode))rng=sl.getRangeAt(0);
  commit();
  const w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const el=n.parentElement;if(!el||el.closest('u,sup,p.s-title,p.s-sub,p.s-h3,p.s-div,p.s-sep'))return NodeFilter.FILTER_REJECT;if(rng&&!rng.intersectsNode(n))return NodeFilter.FILTER_REJECT;return /[(\[]/.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}}),nodes=[];
  while(w.nextNode())nodes.push(w.currentNode);
  let cnt=0;
  nodes.forEach(n=>{const t=n.nodeValue,re=/\([^()\n]{1,400}\)|\[[^\[\]\n]{1,400}\]/g,f=document.createDocumentFragment();let m,last=0;
    while((m=re.exec(t))){if(m.index>last)f.append(t.slice(last,m.index));const u=document.createElement('u');u.textContent=m[0];f.append(u);last=m.index+m[0].length;cnt++}
    if(last){if(last<t.length)f.append(t.slice(last));n.replaceWith(f)}});
  if(cnt){ed.dispatchEvent(new Event('input',{bubbles:true}));sched()}
  say(cnt?'הוקטנו '+cnt+' מראי מקומות':'לא נמצאו סוגריים שעדיין לא הוקטנו')};
// ---- סגנונות כותרת עליונה לפי המקור: "bc" (ספר ● פרק) ו-"daf" (מילה ראשונה / כותרת 1 / מילה שנייה)
function rhSrcOn(){return (S.rhStyle==='bc'||S.rhStyle==='daf'||S.rhStyle==='split'||S.rhStyle==='orn'||S.rhStyle==='sl'||S.rhStyle==='bg')&&!S.hr&&!S.hl}
function rhSplit(on,t){const w=String(t||'').trim().split(/\s+/).filter(Boolean);if(!on||w.length<2)return[w.join(' '),''];let k=1,best=1e9;for(let i=1;i<w.length;i++){const d=Math.abs(w.slice(0,i).join(' ').length-w.slice(i).join(' ').length);if(d<best){best=d;k=i}}return[w.slice(0,k).join(' '),w.slice(k).join(' ')]}
function rhSrcHtml(st,odd,pnTxt,bookTxt,headTxt,attr){
  const b=esc(String(bookTxt||'')),c=esc(String(headTxt||'')),pn='<span class="rp">'+esc(String(pnTxt))+'</span>';
  if(st==='bc'){
    const bk='<span class="rb"'+(attr||'')+'>'+b+'</span>',dot=c?'<span class="rd">●</span>':'',ch='<span class="rc'+(odd?'':' e')+'">'+c+'</span>';
    return '<div class="rh rh-src rh-bc">'+(odd?bk+dot+ch+pn:pn+ch+dot+bk)+'</div>'}
  if(st==='sl'){const bk='<span class="rb"'+(attr||'')+'>'+b+'</span>',sep=c?'<span class="rd">/</span>':'',ch='<span class="rc'+(odd?'':' e')+'">'+c+'</span>';return '<div class="rh rh-src rh-sl">'+(odd?bk+sep+ch+pn:pn+ch+sep+bk)+'</div>'}
  if(st==='bg'){const big='<span class="rg1"'+(attr||'')+'>'+b+'</span>',sym=c?'<span class="rsy">&#10020;</span>':'',sub='<span class="rsb">'+c+'</span>';return '<div class="rh rh-src rh-bg">'+(odd?big+sym+sub+pn:pn+sub+sym+big)+'</div>'}
  if(st==='orn'){const ch='<span class="ro"'+(attr||'')+'>'+(c||b)+'</span>';return '<div class="rh rh-src rh-orn">'+(odd?ch+pn:pn+ch)+'</div>'}
  const sp=rhSplit(c?bookTxt:'',bookTxt),w1=sp[0],w2=sp[1];
  const mid=c?'<span class="rm">'+c+'</span>':'',a='<span class="rw rw-1">'+esc(w1)+'</span>',z=w2?'<span class="rw rw-2">'+esc(w2)+'</span>':'';
  return '<div class="rh rh-src rh-daf">'+(odd?a+mid+z+pn:pn+a+mid+z)+'</div>'}
function rhDemo(){return{b:[S.l1,S.l2].map(x=>(x||'').trim()).filter(Boolean).join(' ')||'שם הספר',c:((document.querySelector('#ed p.s-title')||{}).textContent||'שם הפרק').trim().slice(0,40)}}
function rhCard(st,desc,key,cls){const d=rhDemo(),kk=((+S.st||1)%2)?0:1;
  return '<div class="gc '+(cls||'hdrvisual')+'" data-k="'+(key||'rhStyle:'+st)+'" tabindex="0"><div class="gcustom-preview rhprev"><div class="rhw">'+rhSrcHtml(st,st==='orn'?false:true,label(kk),d.b,d.c,'',{preview:true})+'</div></div><span class="gl">'+desc+'</span></div>'}
function hdrMini(hs,k,mode,big){
  const odd=((+S.st||1)+k)%2,bn=[S.l1,S.l2].map(x=>(x||'').trim()).filter(Boolean).join(' ')||'שם הספר',
    ch=((document.querySelector('#ed p.s-title')||{}).textContent||'שם הפרק').trim().slice(0,26),
    pn='<span class="pn">'+(S.hbar===false?label(k):(odd?'| '+label(k):label(k)+' |'))+'</span>',tx=hdrTx(odd,'',ch,bn,mode);
  const rh=(hs==='rh'&&rhSrcOn())?rhSrcHtml(S.rhStyle,!!odd,label(k),bn,ch,'',{preview:true}):hs==='nm'?'<div class="rh nm"><span class="pn">'+label(k)+'</span></div>':hs==='rh'?'<div class="rh"><span class="v2-head-right">'+esc(S.hr||'')+'</span><span class="v2-head-left">'+esc(S.hl||'')+'</span>'+(!S.hr&&!S.hl?(odd?'<span class="rt">'+esc(tx)+'</span>'+pn:pn+'<span class="rt e">'+esc(tx)+'</span>'):pn)+'</div>':'';
  const lg=hs==='lg'?logo(true):'',tp=hs==='lg'?119.5:70;
  return '<section class="page hpvx" data-hs="'+hs+'" style="zoom:'+(big||.55)+';height:'+(hs==='lg'?'140pt':'104pt')+'!important">'+lg+rh+(hs==='lg'||hs==='no'?'':'<div class="num" style="display:none"></div>')+'<div class="hfk" style="top:'+tp+'pt"><i></i><i style="width:92%"></i><i style="width:96%"></i></div></section>'}
function hdrExamples(ex){
  if(window.__v26UnifiedHdrReady){ex.innerHTML='';try{if(typeof window.__v26SyncRhPaneUi==='function')window.__v26SyncRhPaneUi()}catch(e){}return}
  const st=[['rh','כותרת רצה עם מספר עמוד'],['lg','לוגו (שתי שורות)'],['nm','מספר עמוד בלבד'],['no','ללא ראש עמוד']];
  const ct=[['alt','בעמוד ימני שם הספר, בעמוד שמאלי שם הפרק'],['book','שם הספר'],['chap','שם הפרק'],['both','שם הספר ושם הפרק']];
  const preview=(v)=>'<div class="gc hdrvisual" data-k="hs:'+v+'" tabindex="0"><div class="hrow hstrip">'+hdrMini(v,1,undefined,.76)+'</div><span class="gl">'+st.find(x=>x[0]===v)[1]+'</span></div>';
  const simple=(v,l,desc)=>'<div class="gc hdrsimple" data-k="hs:'+v+'" tabindex="0"><span class="hdr-symbol">'+(v==='nm'?'¹²³':'—')+'</span><span class="gl">'+l+'</span><span class="hdr-desc">'+desc+'</span></div>';
  const textChoice=([v,l])=>'<div class="gc hdrtext" data-k="hct:'+v+'" tabindex="0"><span class="hdr-choice-title">'+(v==='alt'?'שם הספר / שם הפרק':v==='book'?'שם הספר':v==='chap'?'שם הפרק':'שם הספר ◆ שם הפרק')+'</span><span class="gl">'+l+'</span></div>';
  ex.innerHTML='<h3 class="gt" id="gal-hdrs">סגנון ראש העמוד</h3><p class="gd">בחרו את סוג ראש העמוד.</p><div class="ggrid hg"><span id="gal-hdr-examples"></span>'+preview('rh')+rhCard('bc','שם הספר ● כותרת 1, מספר עמוד בצד וקו עבה')+rhCard('daf','שם הספר משני צדי כותרת 1, ומספר עמוד קטן')+rhCard('orn','כותרת 1 ומספר עמוד, עם קו מעוטר מתחתיהם')+rhCard('sl','שם הספר / כותרת 1, מספר עמוד וקו דק')+rhCard('bg','שם הספר גדול ובולט, סמל ותת-כותרת, ומספר עמוד')+preview('lg')+simple('nm','מספר עמוד בלבד','יוצג רק מספר העמוד, ללא כותרת עליונה.')+simple('no','ללא ראש עמוד','לא יוצגו כותרת, לוגו או מספר בראש העמוד.')+'</div>'
   +'<h3 class="gt" id="gal-hdrc">מה יופיע בכותרת, חוץ ממספר העמוד</h3><p class="gd">בחרו את הטקסט שיופיע בכותרת הרצה.</p><div class="ggrid hdrchoices">'+ct.map(textChoice).join('')+'</div>';
  hdrMarks()}
function hdrMarks(){document.querySelectorAll('#gal .gc[data-k^="hct:"]').forEach(c=>c.classList.toggle('sel',c.dataset.k==='hct:'+(S.hct||'alt')))}
// ---- דוגמה חיה לפסקה
var PSAMPLE=['בטעם הדבר כתב הריטב״א (כה. ד״ה אוכלין) שהוא מפני שאדם אוכל אכילת עראי חוץ לביתו, ובמאירי [כו.] כתב שהוא מפני שאכילת עראי לא חשובה אכילה, ולדברי הריטב״א צ״ע מדין שנת ארעי מדוע מחויבין לישן בסוכה מפני שאדם די לו בקצת שינה.','להלכה פסק השו״ע (תרלט, ב) כדברי אביי וז״ל וכמה אכילת עראי כביצה מפת, ובמפרשים שכתבו שהוא תלוי בשיעור קביעות סעודה.'];
function refreshParPrev(){
  const a=document.querySelector('.gpane[data-id=par] .gprev');if(!a||!a.closest('.gpane.on'))return;
  a.innerHTML='<h4>דוגמה</h4><div class="mc pvx"><p class="s-body">'+PSAMPLE[0]+'</p><p class="s-body">'+PSAMPLE[1]+'</p><p class="s-quote">דוגמה לציטוט: «לפיכך נקבעו הדברים בספר הזיכרון לברכה ולמזכרת עולם».</p></div><p class="hint">הדוגמה משתנה לפי מה שבוחרים כאן.</p>';
  const w=a.querySelector('.pvx');[...w.children].forEach(p=>{rshDo(p);if(!fwdDo(p))fwDo(p)});
  try{if(typeof window.fixFwdWindowLines==='function')window.fixFwdWindowLines(w)}catch(e){}}
function refreshTocPrev(){
  const a=document.querySelector('.gpane[data-id=toc] .gprev');if(!a||!a.closest('.gpane.on'))return;
  const cl={'s-title':'title','s-sub':'sub','s-h3':'h3'};
  let es=[...ed.querySelectorAll('p.s-title,p.s-sub,p.s-h3')].map((p,i)=>({text:p.textContent.trim(),kind:cl[[...p.classList].find(c=>cl[c])],idx:i})).filter(e=>e.text);
  if(!es.length)es=[{text:'סימן א',kind:'title',idx:0},{text:'בעניין הדלקת נר חנוכה',kind:'sub',idx:1},{text:'סימן ב',kind:'title',idx:2},{text:'דיני סוכה',kind:'sub',idx:3},{text:'אות א',kind:'h3',idx:4}];
  es=es.filter(e=>tocOK(e,S)).slice(0,9);
  a.innerHTML='<h4>דוגמה</h4><div class="tocprev"><h2 style="text-align:center;font-size:1.1em;margin:0 0 6px">'+esc(S.tocT||'תוכן עניינים')+'</h2>'+tocBody(es)+'</div>';
  let n=0;a.querySelectorAll('[data-toc-i]').forEach(el=>{n+=1+Math.floor(n/2);el.textContent=label(n)})}
// ---- כתב רש"י בסוגריים
function rshDo(p){
  if(!S.rsh||!p||p.nodeType!==1||!p.matches('.s-body,.s-quote,.s-note,.s-bold,.s-label'))return;
  const re=S.rsh==='rs'?/\([^()]*\)|\[[^\[\]]*\]/g:S.rsh==='sq'?/\[[^\[\]]*\]/g:/\([^()]*\)/g,nodes=[],w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){if(n.parentElement&&n.parentElement.closest('sup.fnref,.rsh'))continue;re.lastIndex=0;if(re.test(n.data))nodes.push(n)}
  nodes.forEach(n=>{const t=n.data,f=document.createDocumentFragment();let last=0,m;re.lastIndex=0;
    while((m=re.exec(t))){if(m.index>last)f.append(t.slice(last,m.index));const s=document.createElement('span');s.className='rsh';s.style.fontSize=(Math.min(9,+S.rshSize>0?+S.rshSize:9))+'pt';s.textContent=m[0];f.append(s);last=m.index+m[0].length}
    if(last<t.length)f.append(t.slice(last));n.replaceWith(f)})}
// ---- בניית הלשוניות
function galTabs(){
  const body=$('galbody'),secs={};let cur=null;
  [...body.children].forEach(n=>{if(n.matches&&n.matches('h3.gt')){cur=n.id;secs[cur]=[n]}else if(cur)secs[cur].push(n)});
  GT.forEach(t=>{const ex=document.querySelector('#galpanes .gpane[data-id='+t.id+'] .gex');if(!ex)return;ex.innerHTML='';
    t.secs.forEach(id=>(secs[id]||[]).forEach(n=>ex.append(n)));
    if(t.id==='hdr')hdrExamples(ex)});
  try{fitCover($('galpanes'))}catch(e){}
  if(window.galSel)window.galSel();hdrMarks()}
(function(){
  try{if(typeof buildFonts==='function')buildFonts()}catch(e){}
  const tabs=$('galtabs'),panes=$('galpanes');
  GT.forEach(t=>{
    const b=document.createElement('button');b.type='button';b.className='gtab';b.dataset.id=t.id;b.textContent=t.t;b.onclick=()=>galShow(t.id);tabs.append(b);
    const p=document.createElement('div');p.className='gpane'+(t.prev?' hasprev':'');p.dataset.id=t.id;
    p.innerHTML='<h2>'+t.t+'</h2><p class="gdesc">'+t.d+'</p>'+(t.tip?'<div class="gtip"><b>הדרכה:</b> '+t.tip+'</div>':'')+'<div class="gwrap"><div class="gcol"><div class="gctl"></div><div class="gex"></div></div>'+(t.prev?'<aside class="gprev"></aside>':'')+'</div>';
    panes.append(p)});
  const P=id=>document.querySelector('#galpanes .gpane[data-id='+id+'] .gctl');
  const grp=id=>{const e=$(id);return e&&e.closest('.grp')},lab=id=>{const e=$(id);return e&&e.closest('label')};
  const unfold=e=>{if(e&&e.classList&&e.classList.contains('grp')){e.classList.remove('fold');const h=e.querySelector(':scope>h3');if(h&&!h.onclick)h.onclick=()=>e.classList.toggle('fold')}return e};
  const put=(pane,...els)=>els.forEach(e=>{if(e)P(pane).append(unfold(e))});
  const hide=(...els)=>els.forEach(e=>{if(e)e.style.display='none'});
  const mkgrp=(title,html)=>{const g=document.createElement('div');g.className='grp';g.innerHTML='<h3>'+title+'</h3>'+(html||'');g.querySelector('h3').onclick=()=>g.classList.toggle('fold');return g};
  const opt=a=>a.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');
  const row=id=>{const e=$(id);return e&&e.closest('.fr')};
  // ===== שערים =====
  {const sw=mkgrp('מה להציג בתחילת הספר');sw.id='v29LegacyCovSw';put('cov',sw);['cv','pg'].forEach(i=>{const l=lab(i);if(l)sw.append(l)});
   const ddnW=document.createElement('label');ddnW.className='f';ddnW.innerHTML='מספר עמודי הקדשה (אחרי ההסכמות)<select id="ddn">'+opt([['0','ללא עמוד הקדשה'],['1','עמוד הקדשה אחד (1)'],['2','2 עמודי הקדשה ברצף'],['3','3 עמודי הקדשה ברצף'],['4','4 עמודי הקדשה ברצף'],['5','5 עמודי הקדשה ברצף']])+'</select>';
   ddnW.style.display='none';sw.append(ddnW);if(lab('wi'))sw.append(lab('wi'));hide(lab('dd'),lab('oc'),lab('op'));
   $('ddn').value=String(ddCount());
   $('ddn').onchange=()=>{commit();const v=+$('ddn').value;if(v===0){S.dd=false;if(!S.ddn||+S.ddn<1)S.ddn=1}else{S.dd=true;S.ddn=v;for(let p=0;p<S.ddn;p++){const ck=p?'cz_'+p:'cz',dk=p?'dt_'+p:'dt';if(!(S[ck]&&S[ck].trim()))S[ck]=DEF_CZ;if(S[dk]===undefined)S[dk]=S.dt||'הקדשה'}}if($('dd'))$('dd').checked=S.dd;try{ddUI&&ddUI()}catch(e){}commit();render();sched()};
   const bk=mkgrp('שם הספר','<div class="grid2"><label class="f">שם הספר – שורה 1<input id="bk1" dir="rtl" autocomplete="off"></label><label class="f">שם הספר – שורה 2<input id="bk2" dir="rtl" autocomplete="off"></label></div>');put('cov',bk);hide(bk);
   const sync=()=>{S.c1=S.l1=$('bk1').value;S.c2=S.l2=$('bk2').value;try{setUI()}catch(e){}render();sched()};
   $('bk1').oninput=sync;$('bk2').oninput=sync;
   const sv=document.querySelector('section.sp[data-p=v]'),gs=[...sv.querySelectorAll(':scope>.grp')];
   const og=mkgrp('אפשרויות השער');put('cov',og);
   if($('cvdyTopWrap'))og.append($('cvdyTopWrap'));
   if($('cvdyBotWrap'))og.append($('cvdyBotWrap'));
   ['pk','cvs','cvfont'].forEach(i=>{const l=lab(i);if(l)og.append(l)});
   const f=document.createElement('div');og.append(f);
   gs.forEach(g=>hide(g));
   const g1=$('c1')&&$('c1').closest('.grid2');hide(g1,lab('l1')&&lab('l1').closest('.grid2'));
   hide(lab('cst'),lab('pst'),lab('dds'),lab('dvs'));
   document.querySelectorAll('#galpanes .gpane[data-id=cov] .gctl [data-gal]').forEach(b=>{const w=b.closest('.frow');if(w)w.style.display='none'});
   document.querySelectorAll('section.sp[data-p=v] .hint').forEach(h=>{if(/שני לוחות/.test(h.textContent))h.style.display='none'})}
  // ===== כותרת עליונה =====
  {const hs=grp('hs');hide(hs);const og=grp('nt');
   const g=mkgrp('מספר העמוד ועיצוב הכותרת','<label class="chk"><input type="checkbox" id="hbar"> להציג את הסימן | ליד מספר העמוד</label><label class="chk"><input type="checkbox" id="hrlc"> להסתיר את הקו מתחת לכותרת הרצה</label>');put('hdr',g);$('hrlc').onchange=()=>{commit();S.hrl=$('hrlc').checked?'none':'';if($('hrl'))$('hrl').value=S.hrl;commit();sched()};
   if(og){const nl=lab('nt'),sl=lab('st');if(nl)g.append(nl);if(sl)g.append(sl);hide(og)}
   const o=lab('oh');if(o)g.append(o);
   const fr=row('fo_hdr');if(fr)g.append(fr);
   $('hbar').onchange=()=>{commit();S.hbar=$('hbar').checked;commit();sched();const ex=document.querySelector('.gpane[data-id=hdr] .gex');if(ex&&!$('gal').hidden)hdrExamples(ex)}}
  // ===== כותרות =====
  {const hc=document.createElement('div');hc.className='grp';hc.id='v29LegacyHdBA';
   hc.innerHTML='<h3>הדגשה ויישור הכותרות</h3><div class="hr3">'+[['1','כותרת 1'],['2','כותרת 2'],['3','כותרת 3']].map(([n,t])=>'<label class="f">'+t+': הדגשה<select id="h'+n+'b">'+opt([['b','מודגשת'],['n','לא מודגשת']])+'</select></label><label class="f">'+t+': יישור<select id="h'+n+'a">'+opt([['','ללא שינוי'],['c','באמצע'],['r','בצד ימין'],['l','בצד שמאל']])+'</select></label>').join('')+'</div>';
   put('hd',hc);hide(hc);
   ['1','2','3'].forEach(n=>{$('h'+n+'b').onchange=()=>{commit();S['h'+n+'b']=$('h'+n+'b').value;applyHd();commit();sched()};$('h'+n+'a').onchange=()=>{commit();S['h'+n+'a']=$('h'+n+'a').value;applyHd();commit();sched()}});
   const more=mkgrp('גופן ברירת מחדל לכל הכותרות','');more.id='v29HdGlobalFontGrp';put('hd',more);
   // Section 15: keep legacy #cn / #oe / #oel inputs hidden so #v26H1NewPageProxy & #v26OrnH1/2/3 are the single source of truth
   ['cn','oe','ot','oel'].forEach(i=>{const l=lab(i);if(l)hide(l)});
   const hg=grp('hgrp');hide(hg);const fr=row('fo_head');if(fr)more.append(fr);
   const sp=grp('cmt');if(sp){sp.id='v29LegacyHdSp';put('hd',sp);hide(sp)}}
  // ===== פסקה =====
  {const fgrp=grp('fapply'),cvr=row('fo_cv');
   const fg=mkgrp('גופן הטקסט');put('par',fg);[row('fo_body'),row('fo_em')].forEach(r=>{if(r)fg.append(r)});
   const ad2=$('fadd')&&$('fadd').closest('details');if(ad2){ad2.open=false;fg.append(ad2)}
   const fm=$('fmsg');if(fm)fg.append(fm);
   hide(cvr);if(fgrp&&fgrp!==fg)hide(fgrp);
   put('par',grp('fwm'));
   {const g=grp('fwm'),l=lab('ind'),l2=lab('indv');if(g){if(l)g.append(l);if(l2)g.append(l2)}}
   const ta=grp('ta');put('par',ta);
   const cg=mkgrp('צבע ויישור הטקסט','<div class="frow"><label class="f" style="min-width:150px">צבע הטקסט<input type="color" id="bcol" value="#231f20"></label><button class="btn" type="button" id="bcolr">צבע רגיל</button></div>');put('par',cg);
   $('bcol').oninput=()=>{S.bc=$('bcol').value;applyV9();sched()};$('bcol').onchange=()=>{commit();S.bc=$('bcol').value;applyV9();commit();sched()};$('bcolr').onclick=()=>{commit();S.bc='';applyV9();commit();sched()};
   const rg=mkgrp('גופן מיוחד לטקסט בסוגריים (ברירת מחדל: כתב רש״י)','<label class="f">מה להציג בגופן המיוחד<select id="rsh">'+opt([['','כבוי'],['r','רק סוגריים עגולים ( )'],['sq','רק סוגריים מרובעים [ ]'],['rs','עגולים ( ) ומרובעים [ ]']])+'</select></label><label class="f">בחירת גופן לסוגריים<select id="rshf"></select></label><label class="f">גודל גופן בסוגריים (נקודות, עד 9; בכל מקרה לפחות 2 נקודות קטן מהטקסט הרגיל)<input id="rshSize" type="number" min="6" max="9" step="0.5" value="9"></label><p class="hint">אפשר לבחור כתב רש״י או כל גופן אחר מהרשימה. גודל הגופן חל על התצוגה ועל קובץ ה-PDF.</p>');put('par',rg);
   window.refreshRshFontSelect=function(){
     const sel=$('rshf');if(!sel)return;
     const cur=S.rshf||'Noto Rashi Hebrew';
     const seen=new Set();
     const addOpt=(arr,val,label)=>{const k=String(val||'').trim();if(!k||seen.has(k))return;seen.add(k);arr.push('<option value="'+esc(k)+'">'+esc(label||k)+'</option>')};
     const defOpts=[];
     addOpt(defOpts,'Noto Rashi Hebrew','Noto Rashi Hebrew — כתב רש״י (ברירת מחדל)');
     addOpt(defOpts,'Guttman Rashi','Guttman Rashi (כתב רש״י)');
     addOpt(defOpts,'Rashi','Rashi (כתב רש״י)');
     const userOpts=[];
     (S.cf||[]).forEach(f=>{if(f&&f.n)addOpt(userOpts,f.n,f.n)});
     const catOpts=[];
     if(typeof FONT_CATALOG!=='undefined'&&Array.isArray(FONT_CATALOG)){
       FONT_CATALOG.forEach(item=>{
         if(item&&item.id)addOpt(catOpts,item.id,item.title?item.title+' ('+item.id+')':item.id);
         (item&&item.freeWeb||[]).forEach(w=>addOpt(catOpts,w,w+' (Google Fonts)'));
       });
     }
     const sysOpts=[];
     if(typeof SYSF!=='undefined'&&Array.isArray(SYSF)){SYSF.forEach(n=>addOpt(sysOpts,n,n))}
     let h='<optgroup label="כתב רש״י (ברירת מחדל)">'+defOpts.join('')+'</optgroup>';
     if(userOpts.length)h+='<optgroup label="הגופנים שהוספת">'+userOpts.join('')+'</optgroup>';
     if(catOpts.length)h+='<optgroup label="גופני העורך והרשת">'+catOpts.join('')+'</optgroup>';
     if(sysOpts.length)h+='<optgroup label="גופני המחשב">'+sysOpts.join('')+'</optgroup>';
     sel.innerHTML=h;
     if(!seen.has(cur))sel.insertAdjacentHTML('beforeend','<option value="'+esc(cur)+'">'+esc(cur)+'</option>');
     sel.value=cur;
   };
   window.refreshRshFontSelect();
   $('rsh').onchange=()=>{commit();S.rsh=$('rsh').value;applyV9();commit();sched()};$('rshf').onchange=()=>{commit();S.rshf=$('rshf').value;rashiLoad();applyV9();commit();sched()};$('rshSize').onchange=()=>{commit();S.rshSize=Math.max(6,Math.min(9,+$('rshSize').value||9));$('rshSize').value=S.rshSize;applyV9();commit();sched()}}
  // ===== צורת הדף =====
  put('pgf',grp('gps'),grp('mp'));{const l=lab('v2cols'),g=grp('gps');if(l&&g)g.append(l)}
  // ===== הערות שוליים =====
  {const g1=mkgrp('הקו שמעל ההערות והכיתוב שלו','<label class="f">קו מעל ההערות<select id="fnl">'+opt([['full','קו לרוחב מלא'],['half','קו קצר בימין (חצי קו)'],['dbl','קו כפול'],['dot','קו מקווקו'],['orn','עיטור מרכזי (❖)'],['glow','סרגל מעוטר מובלט'],['classic','סרגל קלאסי מעוטר'],['none','ללא קו']])+'</select></label><label class="f">כיתוב<select id="fnlp">'+opt([['none','בלי כיתוב'],['center','בתוך הסרגל (במרכז)'],['below','עם כיתוב (מתחת לקו)'],['above','עם כיתוב (מעל הקו)']])+'</select></label><label class="f">מה כתוב בכיתוב<input id="fnlt" dir="rtl" placeholder="הערות וביאורים" autocomplete="off"></label>');
   const g2=mkgrp('מבנה ההערות','<label class="f">מספר הטורים בהערות השוליים<select id="fncGal">'+opt([['','טור אחד'],['2','שני טורים'],['3','שלושה טורים'],['4','ארבעה טורים']])+'</select></label><label class="f">שורות ההערה<select id="fnh">'+opt([['','כל השורות מתחילות בתחילת השורה'],['hang','כניסה תלויה כנהוג בספרי קודש (האות/מספר בימין, והשורות הבאות מיושרות אחריו)']])+'</select></label><label class="f" id="fnHangModeWrap">רוחב הכניסה התלויה<select id="fnHangMode">'+opt([['mark','לפי רוחב האות או המספר'],['word','לפי רוחב המילה הראשונה בהערה'],['fixed','ערך קבוע בנקודות']])+'</select></label><label class="f" id="fnHangPtWrap">רוחב כניסה קבוע (בנקודות)<input id="fnHangPt" type="number" min="4" max="120" step="1"></label><div class="grid2"><label class="f">מרווח בין הערה להערה (נק׳)<input id="fnNoteGap" type="number" min="0" max="30" step="0.5"></label><label class="f">מרווח בין פסקאות באותה הערה (נק׳)<input id="fnParaGap" type="number" min="0" max="24" step="0.5"></label></div><label class="chk"><input type="checkbox" id="fnDot"> הוסף נקודה אחרי מספר ההערה</label><label class="chk"><input type="checkbox" id="fni"> תחילת כל הערה חדשה מוזחת מעט (ולא בתחילת השורה ממש)</label>');
   put('fn',g1,g2,grp('gfa'));
   hide(grp('fnst'));
   const lg=[...document.querySelectorAll('section.sp[data-p=r] .grp')].find(g=>/ניהול הערות/.test(g.textContent.slice(0,80)));put('fn',lg);
   const syncFn=(k,el,v)=>{commit();S[k]=v;applyV9();commit();sched()};
   $('fnl').onchange=()=>syncFn('fnl',0,$('fnl').value);$('fnlp').onchange=()=>syncFn('fnlp',0,$('fnlp').value);$('fnlt').oninput=()=>syncFn('fnlt',0,$('fnlt').value);
   $('fnh').onchange=()=>syncFn('fnh',0,$('fnh').value);$('fni').onchange=()=>syncFn('fni',0,$('fni').checked);if($('fnDot'))$('fnDot').onchange=()=>{commit();S.fnDot=$('fnDot').checked;applyV9();commit();if(typeof render==='function')render();sched()};if($('fncGal'))$('fncGal').onchange=()=>{const v=$('fncGal').value;if($('fnc'))$('fnc').value=v;syncFn('fnc',0,v);if(typeof render==='function')render()};if($('fnHangMode'))$('fnHangMode').onchange=()=>{commit();S.fnHangMode=$('fnHangMode').value||'fixed';if($('fnHangPtWrap'))$('fnHangPtWrap').style.opacity=(S.fnHangMode==='fixed'?'1':'0.65');applyV9();commit();if(typeof render==='function')render();sched()};if($('fnHangPt'))$('fnHangPt').onchange=()=>{commit();const v=Math.max(4,Math.min(120,parseFloat($('fnHangPt').value)||18));$('fnHangPt').value=v;S.fnHangPt=v;S.fnHangMode='fixed';if($('fnHangMode'))$('fnHangMode').value='fixed';if($('fnHangPtWrap'))$('fnHangPtWrap').style.opacity='1';applyV9();commit();if(typeof render==='function')render();sched()};if($('fnNoteGap'))$('fnNoteGap').onchange=()=>{commit();const v=Math.max(0,Math.min(30,parseFloat($('fnNoteGap').value)||0));$('fnNoteGap').value=v;S.fnNoteGap=v;applyV9();commit();if(typeof render==='function')render();sched()};if($('fnParaGap'))$('fnParaGap').onchange=()=>{commit();const v=Math.max(0,Math.min(24,parseFloat($('fnParaGap').value)||0));$('fnParaGap').value=v;S.fnParaGap=v;applyV9();commit();if(typeof render==='function')render();sched()}}
  // ===== תוכן עניינים =====
  {const gt=grp('gtoc');put('toc',gt);
   const g=mkgrp('הזחה','<label class="chk"><input type="checkbox" id="tocI"> להזיח את כותרת 2 וכותרת 3 מתחת לכותרת הראשית</label>');put('toc',g);
   $('tocI').onchange=()=>{commit();S.tocI=$('tocI').checked;commit();sched()};
   ['tk1','tk2','tk3','tocf','tocs'].forEach(i=>{const e=$(i);if(e)e.addEventListener('change',()=>setTimeout(refreshTocPrev,50))});
   $('tocI').addEventListener('change',()=>setTimeout(refreshTocPrev,50));$('toct').addEventListener('input',()=>setTimeout(refreshTocPrev,50))}
  // עדכון הדוגמה החיה בכל שינוי בלשוניות
  panes.addEventListener('change',()=>setTimeout(()=>{refreshParPrev();refreshTocPrev()},80));
  panes.addEventListener('input',()=>setTimeout(()=>{refreshParPrev();refreshTocPrev()},120));
  // לשוניות צד שרוקנו
  ['d','l','r','v','x'].forEach(k=>{const b=document.querySelector('#side [data-p='+k+']');if(b)b.hidden=true;const sc=document.querySelector('section.sp[data-p='+k+']');if(sc)sc.setAttribute('data-removed','1')});
  const act=document.querySelector('#side button.on');if(act&&act.hidden){const c0=document.querySelector('#side [data-p=c]');if(c0)c0.click()}
  const rm=grp('gpdf');if(rm)rm.remove();
  TABN['gal:cov']='גלריה ← שערים';TABN['gal:ded']='גלריה ← הקדשות והנצחה';TABN['gal:themes']='גלריה ← ערכות נושא';TABN['gal:hdr']='גלריה ← כותרת עליונה';TABN['gal:hd']='גלריה ← כותרות';TABN['gal:par']='גלריה ← פסקה';TABN['gal:fonts']='גלריה ← גופנים';TABN['gal:pgf']='גלריה ← צורת הדף';TABN['gal:fn']='גלריה ← הערות שוליים';TABN['gal:toc']='גלריה ← תוכן עניינים';TABN.io='ייבוא וייצוא';
  try{applyHd();setUI()}catch(e){}
})();
function syncV10(){
  const set=(id,v)=>{const e=$(id);if(e&&document.activeElement!==e&&e.value!==v)e.value=v},chk=(id,v)=>{const e=$(id);if(e)e.checked=!!v};
  set('bk1',S.c1||S.l1||'');set('bk2',S.c2||S.l2||'');chk('hbar',S.hbar!==false);chk('hrlc',S.hrl==='none');chk('h3t',!!S.h3t);set('ddn',String(ddCount()));
  set('fnl',S.fnl||'full');set('fnlp',S.fnlp||'none');set('fnlt',S.fnlt||'');set('fnh',S.fnh||'');set('fnc',S.fnc||'');set('fncGal',['2','3','4'].includes(String(S.fnc))?String(S.fnc):'');set('fnHangMode',S.fnHangMode||'fixed');set('fnHangPt',String(S.fnHangPt??18));set('fnNoteGap',String(S.fnNoteGap??2));set('fnParaGap',String(S.fnParaGap??1.2));if($('fnHangPtWrap'))$('fnHangPtWrap').style.opacity=(S.fnHangMode==='fixed'?'1':'0.65');chk('fnDot',S.fnDot!==false);chk('fni',S.fni);
  set('rsh',S.rsh||'');set('rshf',S.rshf||'Noto Rashi Hebrew');set('rshSize',String(S.rshSize||9));chk('tocI',S.tocI!==false);set('bktype',(/^mussar/.test(S.bktype||'')?'':S.bktype==='kuntres'?'halacha':S.bktype)||(S.activeThemeId?'theme:'+S.activeThemeId:''));
  const bc=$('bcol');if(bc&&S.bc&&bc.value!==S.bc)bc.value=S.bc}

function migFn(){if(S.fnl===undefined){if(S.fnst==='lbl'){S.fnl='full';S.fnlp='above';S.fnlt='הערות והוספות';S.fnst='line'}else{S.fnl='full';S.fnlp='none'}}}
function rashiLoad(){
  if(!S.rsh||(typeof navigator!=='undefined'&&navigator.onLine===false))return;
  const fn=S.rshf||'Noto Rashi Hebrew';
  if((S.cf||[]).some(f=>f&&f.n===fn))return;
  if(typeof GSUB!=='undefined'&&GSUB.has(fn)){try{ensureG(fn)}catch(e){}}
  else if(fn==='Noto Rashi Hebrew'){try{ensureG('Noto Rashi Hebrew')}catch(e){}}
  else if(typeof resolveFontInfo==='function'){
    const info=resolveFontInfo(fn);
    if(info&&info.item&&Array.isArray(info.item.freeWeb)){info.item.freeWeb.forEach(w=>{if(typeof GSUB!=='undefined'&&GSUB.has(w))try{ensureG(w)}catch(e){}})}
  }
}
