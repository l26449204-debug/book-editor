
(function(){
const HKS={s1:'1 – משובץ, תיבת כותרת אפורה',s2:'2 – מסגרת מעוטרת אפורה',s3:'3 – נקי, שם גדול',s4:'4 – מסגרת דקה עם עיטורי פינה',s5:'5 – נייר מכתבים סרוק',s6:'6 – מכתב הסכמה (בס"ד, מכותב, חתימה)'};
const HKD={t:'הסכמה',n:'הגאון הרב פלוני שליט"א',s:'ראש ישיבת …',d:'בס"ד, יום … לחודש …',b:'<p>כאן כותבים את נוסח ההסכמה. לחצו על הטקסט כדי לערוך אותו.</p><p>אפשר להוסיף פסקאות נוספות.</p>',g:'החותם בברכה'};
const HKD6={t:'הסכמה',n:'הגאון הגדול הרב ר\' <b>פלוני בן פלוני</b> שליט"א',z:'בס"ד',a:'לידידינו הרב ר\' פלוני שליט"א',d:'יום … לחודש …, שנת תשפ"…',b:'<p>כאשר יקרת כתבך הגיע לידי, עיינתי בו בעיון ומצאתי את עמלו הרב של המחבר בעריכת הדברים ובסידורם. דברים מאירים ומבוארים היטב, המעידים על בקיאות ועל יגיעה.</p><p>ידידי נשא וגדל בבית תורה, ורבות עמל בלימוד ובהוראה, וראוי הוא לברכה על שהוא מוציא לאור את חידושיו לרבים.</p><p>יהי רצון שיזכה להמשיך ולהרביץ תורה, ולהוציא עוד ספרים מתחת ידיו, בהצלחה רבה.</p>',g:'פלוני בן פלוני'};
const HKDS={
s1:{t:`הסכמה`,n:`הרה"ג רבי <b>פלוני בן פלוני</b> שליט"א`,s:`ראש הישיבה ומחבר ספרים`,z:`בס"ד`,a:`לכבוד ידידנו הרב פלוני שליט"א`,d:`יום … לחודש …, שנת תשפ"…`,
 b:`<p>הובא לפני הספר שחיבר ידידי הרב הנ"ל, ועברתי עליו בעיון. מצאתי בו דרך ישרה בלימוד, סדר נאה וביאור ברור, ושמחתי על כך שהדברים יוצאים לאור.</p><p>ידעתי את המחבר כבן תורה ירא שמים, ויגע בתורה ובהוראתה, ואין צריך לומר שראוי לעודדו ולסייע בידו.</p><p>יהי רצון שיזכה להגדיל תורה ולהאדירה, ולהמשיך ולהוציא לאור ספרים מועילים.</p>`,g:`החותם בברכה`},
s2:{t:`ברכה והסכמה`,n:`הגאון הרב <b>פלוני בן פלוני</b> שליט"א`,s:`ראש בית המדרש`,z:`בס"ד`,a:`אל ידידי היקר הרב פלוני שליט"א`,d:`ערב ראש חודש …, שנת תשפ"…`,
 b:`<p>קבלתי את חיבורו של ידידי, ועלעלתי בו בשמחה. ראיתי שהוא מביא את הדברים ממקורם, ומסדרם לפי הנושאים באופן המקל על הלומד.</p><p>על כן אני מברכו שיזכה להפיץ מעינותיו חוצה, ושיהיה חיבורו לתועלת רבים.</p>`,g:`בברכת התורה`},
s3:{t:`הסכמה`,n:`<b>הרב פלוני בן פלוני</b> שליט"א`,s:`מרא דאתרא`,z:``,a:``,d:`יום … לחודש …, תשפ"…`,
 b:`<p>ראיתי את הספר שלפניכם, וישר בעיני הדבר. מחבר הספר טרח לבאר את הדברים בלשון קצרה וברורה, וזכה לסדר אותם כראוי.</p><p>תבוא עליו הברכה, ויזכה לראות פרי עמלו מתקבל ומועיל.</p>`,g:`החותם בברכה`},
s4:{t:`ברכת הסכמה`,n:`הגאון הגדול רבי <b>פלוני בן פלוני</b> שליט"א`,s:`ראש הישיבה`,z:`בס"ד`,a:`לכבוד ידידי הרב פלוני שליט"א`,d:`ר"ח … שנת תשפ"…`,
 b:`<p>שמחתי לראות את ספרו של ידידי, הממלא חסרון ומעלה על נס את לימוד התורה. הדברים כתובים בבהירות ובסדר, ויש בהם תועלת רבה לכל לומד.</p><p>אברכו בכל לב שיזכה לברכה והצלחה, ולהגדיל תורה ולהאדירה.</p>`,g:`הכותב וחותם לכבוד התורה`},
s5:{t:`מכתב ברכה והסכמה`,n:`הרב <b>פלוני בן פלוני</b>`,s:`רב ומורה הוראה`,z:`בס"ד`,a:`לכבוד הרב פלוני שליט"א, שלום רב`,d:`… לחודש …, שנת תשפ"…`,
 b:`<p>הגיע לידי ספרך, ועיינתי בו כפי יכולתי. שמחתי לראות בו עמל ויגיעה, ודברים הנאמרים בדרך ברורה ומסודרת.</p><p>יישר כוחך על שהרמת תרומה לכלל הלומדים, ויהי רצון שתזכה להמשיך בעבודתך הקדושה.</p>`,g:`בכבוד רב`},
s6:HKD6};
const dv=(h,k)=>{const D=HKDS[h.st]||HKD;return D[k]!==undefined?D[k]:HKD[k]};
const hkFull=h=>h.st==='s6'||h.v===2;
const SIGSVG='<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M5 28C20 4 30 36 45 15S70 31 85 12S105 26 115 18" fill="none" stroke="#9aa" stroke-width="1.6" stroke-linecap="round"/></svg>';
const hk=()=>(Array.isArray(S.hk)||(S.hk=[]),S.hk);
function pg(h,i){
  const f=k=>`<div class="hke hk-${k}" data-hk="${i}" data-k="${k}" contenteditable="true" spellcheck="false">${h.f&&h.f[k]!==undefined?h.f[k]:dv(h,k)}</div>`;
  const inner=h.mode==='img'
   ?`<div class="hk-img${h.img?' has':''}" data-hkimg="${i}" title="לחצו להחלפת התמונה">${h.img?`<img src="${h.img}" alt="">`:'לחצו להוספת תמונת הסכמה'}</div>`
   :hkFull(h)?`<div class="hk-h">${f('t')}${f('n')}${h.st==='s6'?'':f('s')}</div>${f('z')}${f('a')}${f('d')}${f('b')}<div class="hk-sg${h.sig?' has':''}" data-hksig="${i}" title="לחצו להוספת חתימה סרוקה">${h.sig?`<img src="${h.sig}" alt="">`:SIGSVG}</div>${f('g')}`:`<div class="hk-h">${f('t')}${f('n')}${f('s')}</div>${f('d')}${f('b')}<div class="hk-sg${h.sig?' has':''}" data-hksig="${i}" title="לחצו להוספת חתימה סרוקה">${h.sig?`<img src="${h.sig}" alt="">`:SIGSVG}</div>${f('g')}`;
  return `<section class="page cvr hk hk-${h.st||'s1'}"><div class="hk-bg"></div><div class="hk-fr"></div><div class="hk-in">${inner}</div></section>`}
window.hkPages=function(){const a=hk();if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{if(!document.activeElement||!document.activeElement.closest||!document.activeElement.closest('#hkpanel'))hkUI()});if(S.hkOn===false)return{n:0,h:''};return{n:a.length,h:a.map(pg).join('')}};
function shrink(url,cb,mx){const im=new Image();im.onload=()=>{const m=mx||1600,r=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*r;c.height=im.height*r;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.88))};im.onerror=()=>cb(url);im.src=url}
function pickSig(i){const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{if(!f.files[0])return;const r=new FileReader();r.onload=()=>shrink(r.result,d=>{hk()[i].sig=d;sched();hkUI()},700);r.readAsDataURL(f.files[0])};f.click()}
function pick(i){const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{if(!f.files[0])return;const r=new FileReader();r.onload=()=>shrink(r.result,d=>{hk()[i].img=d;hk()[i].mode='img';sched();hkUI()});r.readAsDataURL(f.files[0])};f.click()}
window.hkUI=function(){const p=document.getElementById('hkpanel');if(!p)return;const a=hk(),hkOn=S.hkOn!==false;
  p.innerHTML=`<div class="grp"><h3>ההסכמות בספר</h3>${!hkOn?'<p class="hint"><b>הסכמות מוסתרות:</b> עמודי ההסכמה אינם מופיעים בתצוגה, ב-PDF וב-Word. כל הטקסט והתמונות שערכתם נשמרים להחזרה בכל עת באמצעות המתג שבראש הלשונית.</p>':''}<p class="hint">כל הסכמה היא עמוד נפרד, לפני תוכן העניינים. לוחצים על הטקסט בעמוד כדי לערוך אותו ישירות. «תמונה במקום הטקסט» מחליף את הטקסט בתמונה סרוקה של ההסכמה, בתוך אותה מסגרת.</p><div class="frow"><button class="btn pri" data-hk-add>＋ הוספת הסכמה</button></div>`+
  a.map((h,i)=>`<div class="hk-card" data-i="${i}"><b>הסכמה ${i+1}</b><label class="f">סגנון<select data-hk-st>${Object.entries(HKS).map(([k,v])=>`<option value="${k}"${(h.st||'s1')===k?' selected':''}>${v}</option>`).join('')}</select></label><label class="f">תוכן<select data-hk-mode><option value="text"${h.mode!=='img'?' selected':''}>טקסט (ניתן לעריכה)</option><option value="img"${h.mode==='img'?' selected':''}>תמונה במקום הטקסט</option></select></label><div class="frow"><button class="btn" data-hk-img>${h.img?'החלפת תמונה':'העלאת תמונה'}</button>${true?`<button class="btn" data-hk-sig>${h.sig?'החלפת חתימה':'העלאת חתימה'}</button>${h.sig?'<button class="btn" data-hk-sigdel>הסרת חתימה</button>':''}`:''}<button class="btn" data-hk-up>↑</button><button class="btn" data-hk-dn>↓</button><button class="btn" data-hk-del>מחיקה</button></div></div>`).join('')+`</div>`}
document.addEventListener('click',e=>{const t=e.target,q=s=>t.closest&&t.closest(s);const im=q('[data-hkimg]');if(im){pick(+im.dataset.hkimg);return}
  const sg=q('[data-hksig]');if(sg){pickSig(+sg.dataset.hksig);return}
  const tog=q('[data-hk-toggle]');if(tog){S.hkOn=tog.dataset.hkToggle==='1';if(S.hkOn&&!hk().length){hk().push({st:'s1',mode:'text',f:{},v:2})}render();sched();hkUI();return}if(q('[data-hk-add]')){S.hkOn=true;hk().push({st:'s'+((hk().length%6)+1),mode:'text',f:{},v:2});render();sched();hkUI();return}
  const c=q('#hkpanel .hk-card');if(!c)return;const i=+c.dataset.i,a=hk();
  if(q('[data-hk-del]')){a.splice(i,1)}else if(q('[data-hk-up]')&&i>0){[a[i-1],a[i]]=[a[i],a[i-1]]}else if(q('[data-hk-dn]')&&i<a.length-1){[a[i+1],a[i]]=[a[i],a[i+1]]}else if(q('[data-hk-img]')){pick(i);return}else if(q('[data-hk-sig]')){pickSig(i);return}else if(q('[data-hk-sigdel]')){delete a[i].sig}else return;
  sched();hkUI()});
document.addEventListener('change',e=>{const t=e.target,c=t.closest&&t.closest('#hkpanel .hk-card');if(!c)return;const h=hk()[+c.dataset.i];if(t.matches('[data-hk-st]'))h.st=t.value;else if(t.matches('[data-hk-mode]')){h.mode=t.value;if(h.mode==='img'&&!h.img){sched();hkUI();pick(+c.dataset.i);return}}else return;sched();hkUI()});
document.addEventListener('input',e=>{const el=e.target.closest&&e.target.closest('[data-hk][data-k]');if(!el)return;const h=hk()[+el.dataset.hk];if(h){h.f=h.f||{};h.f[el.dataset.k]=el.innerHTML}},true);
document.addEventListener('focusout',e=>{if(e.target.closest&&e.target.closest('[data-hk][data-k]'))sched()},true);
document.addEventListener('paste',e=>{if(e.target.closest&&e.target.closest('[data-hk][data-k]')){e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'))}},true);
document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('[data-hk][data-k]'))e.stopPropagation()},true);
try{hkUI()}catch(x){}

try{const tabs=document.getElementById('galtabs'),panes=document.getElementById('galpanes');
const b=document.createElement('button');b.type='button';b.className='gtab';b.dataset.id='hk';b.textContent='הסכמות';tabs.append(b);
const pn=document.createElement('div');pn.className='gpane';pn.dataset.id='hk';
pn.innerHTML='<h2>הסכמות</h2><p class="gdesc">עמודי הסכמות רבנים, לפני תוכן העניינים. הדוגמאות להמחשה בלבד. את ההסכמות מוסיפים ובוחרים להן סגנון ברשימה שמתחת.</p><div class="gtip"><b>הדרכה:</b> אחרי ההוספה לוחצים על הטקסט בעמוד כדי לערוך אותו, או בוחרים «תמונה במקום הטקסט» ומעלים סריקה של ההסכמה. לניהול (כמה הסכמות, טקסט או תמונה, סדר, מחיקה) משתמשים ברשימה שמתחת לדוגמאות.</div><div class="gwrap"><div class="gcol"><div class="gex"></div><div id="hkmgr"></div></div></div>';
panes.append(pn);
const P=document.getElementById('hkpanel');if(P){P.hidden=false;pn.querySelector('#hkmgr').append(P);hkUI()}
const fill=()=>{const ex=pn.querySelector('.gex');ex.innerHTML='<div class="ggrid pg">'+Object.entries(HKS).map(([k,v])=>`<div class="gc hkview" data-hkst="${k}"><div class="hkgp">${pg({st:k,mode:'text',f:{},v:2},0).replace(/ contenteditable="true"/g,'')}</div><span class="gl">${v}</span></div>`).join('')+'</div><p class="hint" id="hkgmsg"></p>';try{fitCover(pn)}catch(e){}};
b.onclick=()=>{galShow('hk');fill()};
}catch(e){console.warn(e)}
})();
