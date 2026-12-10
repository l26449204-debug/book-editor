const $=id=>document.getElementById(id);
const APP_VERSION='6.0.13';
window.APP_VERSION=APP_VERSION;
(function syncHeaderVersion(){
  const setVer=v=>{const el=$('ver');if(el&&v)el.textContent='גרסה '+v};
  setVer(APP_VERSION);
  try{fetch('manifest.json').then(r=>r.ok?r.json():null).then(m=>{if(m&&m.version){window.APP_VERSION=m.version;setVer(m.version)}}).catch(()=>{})}catch(e){}
})();

// ======== חיבור לאוצריא (תוסף) + חלונות דיאלוג פנימיים ========
const OZ=!!window.Otzaria;
let _ozLast=0;const _wait=ms=>new Promise(r=>setTimeout(r,ms));
async function ozCall(m,p,n=0){if(!OZ)return{success:false,err:'אין חיבור לאוצריא'};const d=140-(Date.now()-_ozLast);if(d>0)await _wait(d);_ozLast=Date.now();
  try{const r=await Otzaria.call(m,p||{});if(r&&!r.success){const e=JSON.stringify(r.error||r);if(/rate/i.test(e)&&n<3){await _wait(600*(n+1));return ozCall(m,p,n+1)}r.err=(r.error&&r.error.message)||e}return r}
  catch(e){const t=String(e&&e.message||e);if(/rate/i.test(t)&&n<3){await _wait(600*(n+1));return ozCall(m,p,n+1)}return{success:false,err:t}}}
function uiModal(msg,o){return new Promise(res=>{const ov=document.createElement('div');ov.className='uim';ov.innerHTML='<div class="box" role="dialog" aria-modal="true"><p></p>'+(o.input?'<input type="text">':'')+'<div class="bt"></div></div>';ov.querySelector('p').textContent=msg;
  const inp=ov.querySelector('input'),bt=ov.querySelector('.bt');if(inp)inp.value=o.def||'';const done=v=>{ov.remove();res(v)};
  o.buttons.forEach(([l,v,pri])=>{const b=document.createElement('button');b.type='button';b.className='btn'+(pri?' pri':'');b.textContent=l;b.onclick=()=>done(inp&&v===true?inp.value:v);bt.append(b)});
  ov.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();done(inp?null:false)}else if(e.key==='Enter'&&inp){e.preventDefault();done(inp.value)}});
  document.body.append(ov);(inp||bt.querySelector('.pri')||bt.firstChild).focus()})}
const uiConfirm=m=>uiModal(m,{buttons:[['אישור',true,1],['ביטול',false]]});
const uiAlert=m=>uiModal(m,{buttons:[['אישור',true,1]]});
const uiPrompt=(m,d)=>uiModal(m,{input:1,def:d,buttons:[['אישור',true,1],['ביטול',null]]});
const uiChoose=(m,items)=>uiModal(m,{buttons:items.concat([['ביטול',null]])});
function keepSel(){const g=getSelection(),r=g&&g.rangeCount&&ed.contains(g.anchorNode)?g.getRangeAt(0).cloneRange():null;return()=>{if(!r)return;ed.focus({preventScroll:true});const q=getSelection();q.removeAllRanges();q.addRange(r)}}
// שמירת קובץ: באוצריא דרך חלון השמירה שלה, אחרת הורדה רגילה
async function saveOut(name,mime,data){const blob=data instanceof Blob?data:new Blob([data],{type:mime});
  const dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return true};
  if(!OZ)return dl();
  const m=name.match(/\.([a-z0-9]+)$/i),ext=m?m[1]:'bin',b=await ozCall('fs.beginBinaryWrite',{purpose:'user-file',expectedSize:blob.size});
  if(!b||!b.success||!b.data){return dl()}
  try{const up=await fetch(b.data.uploadUrl,{method:'PUT',headers:{'Content-Type':mime},body:blob});if(!up.ok)throw new Error('PUT '+up.status)}catch(e){await ozCall('fs.abortBinaryWrite',{writeToken:b.data.writeToken});return dl()}
  const c=await ozCall('fs.commitUserFileWrite',{writeToken:b.data.writeToken,suggestedName:name.replace(/\.[^.]+$/,''),extension:ext,title:'שמירת קובץ'});
  if(!c||!c.success){return dl()}
  if(c.data&&c.data.cancelled)return false;say('נשמר: '+((c.data&&c.data.name)||name));return true}
// בחירת קובץ מהמחשב דרך אוצריא (עם גיבוי לדפדפן במצב סייפר): מחזיר {name, buf} או {name, text}
function pickInBrowser(exts,asText){return new Promise(res=>{const i=document.createElement('input');i.type='file';if(exts&&exts.length)i.accept=exts.map(x=>x[0]==='.'?x:'.'+x).join(',');i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return res(null);res(asText?{name:f.name,text:await f.text()}:{name:f.name,buf:await f.arrayBuffer()})};i.oncancel=()=>res(null);i.click()})}
async function pickIn(exts,asText){const p=await ozCall('fs.pickUserFile',{title:'בחירת קובץ',extensions:exts});
  if(!p||!p.success){return pickInBrowser(exts,asText)}
  if(!p.data||p.data.cancelled)return null;const n=p.data.name||'';
  if(!asText){
    const needZip=/\.(docx|zip)$/i.test(n)||(Array.isArray(exts)&&exts.some(x=>/docx|zip/i.test(String(x))));
    const validBuf=ab=>{if(!ab||ab.byteLength<4)return false;if(!needZip)return true;const u=new Uint8Array(ab);return u[0]===0x50&&u[1]===0x4b};
    const b64ToBuf=s=>{const bin=atob(String(s||'').replace(/^data:[^;]+;base64,/, '').replace(/\s+/g,''));const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer};
    try{const url=p.data.url||p.data.downloadUrl;if(url){const r=await fetch(url);if(r&&r.ok){const ab=await r.arrayBuffer();if(validBuf(ab))return{name:n,buf:ab}}}}catch(e){}
    try{if(p.data.base64){const ab=b64ToBuf(p.data.base64);if(validBuf(ab))return{name:n,buf:ab}}}catch(e){}
    try{if(p.data.token){const b=await ozCall('fs.readBinaryFile',{token:p.data.token});const raw=b&&b.success?b.data:null;if(raw){const ab=raw instanceof ArrayBuffer?raw:(ArrayBuffer.isView(raw)?raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength):(typeof raw==='string'?b64ToBuf(raw):null));if(validBuf(ab))return{name:n,buf:ab}}}}catch(e){}
    return pickInBrowser(exts,asText);
  }
  const t=await ozCall('fs.readTextFile',{token:p.data.token});if(!t||!t.success||typeof t.data!=='string'){return pickInBrowser(exts,asText)}return{name:n,text:t.data}}
// PDF
async function doPrint(){try{await document.fonts.ready}catch(e){}
  if(!OZ){
    const ch=await uiChoose('איך לשמור את קובץ ה-PDF?',[
      ['PDF עם טקסט אמיתי (אפשר להעתיק ולחפש): הדפסה / שמירה כ-PDF דרך הדפדפן','print',1],
      ['PDF בגודל מדויק, כתמונות (בלי טקסט להעתקה)','exact']
    ]);
    if(!ch)return;
    if(ch==='exact')return exactPdf();
    return window.print();
  }
  const base={fileName:'ספר',title:'ייצוא ל-PDF',orientation:'portrait',marginMm:0,printBackgrounds:true};
  const wMm=+(PW*25.4/72).toFixed(2),hMm=+(PH*25.4/72).toFixed(2);
  let r=null,err='';
  try{r=await ozCall('ui.exportPdf',Object.assign({pageSize:{widthMm:wMm,heightMm:hMm}},base))}catch(e){err=String(e&&e.message||e)}
  if(!r||!r.success){
    if(!err)err=String((r&&(r.error&&(r.error.message||r.error)||r.message))||'');
    const ch=await uiChoose('ייצוא PDF עם טקסט אמיתי נכשל'+(err?' ('+err.slice(0,140)+')':'')+'. מה לעשות?',[['שמירה כתמונות (בלי טקסט להעתקה)','img',1],['ביטול','no']]);
    if(ch==='img')return exactPdf();
    return}
  if(r.data&&r.data.saved)say('נשמר PDF עם טקסט אמיתי בגודל העמוד ('+Math.round(wMm)+'×'+Math.round(hMm)+' מ"מ): '+r.data.name)
}
const ST=[['title','כותרת 1'],['sub','כותרת 2'],['h3','כותרת 3'],['divhead','כותרת מפרידה'],['label','תווית'],['body','טקסט רגיל'],['bold','טקסט מודגש'],['quote','ציטוט'],['center','ממורכז'],['source','מקור'],['note','הערה'],['poetry','שורות/פסוק'],['sig','חתימה'],['bullet','נקודה'],['ol','רשימה ממוספרת'],['pb','מעבר עמוד'],['div','שער חלק'],['boxt','כותרת תיבה'],['box','טקסט בתיבה'],['sep','מפריד מעוטר']];
const OK=new Set(ST.map(s=>'s-'+s[0])),NEXT={'s-title':'s-sub','s-sub':'s-body','s-h3':'s-body','s-divhead':'s-body','s-label':'s-quote','s-pb':'s-body','s-div':'s-title','s-boxt':'s-box'};
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const DEF=[];
const defHTML=()=>'<p class="s-body"><br></p>';
const DEFFO={body:'s:FrankRuehl',head:'s:FrankRuehl',hdr:'s:FrankRuehl',em:'s:FrankRuehl',cv:'s:Guttman Mantova',ded:'s:FrankRuehl',cred:'s:FrankRuehl'};
const DEF_CR='כל הזכויות שמורות למחבר ©\nאין להעתיק או להפיץ ללא רשות\n\nלכל ענייני הספר ניתן לפנות:\n*שם המחבר\nכתובת: רחוב ומספר, עיר\nטלפון: 050-0000000 | דוא"ל: name@email.com\n\nעריכה והגהה: שם העורך\nעימוד ועיצוב: שם המעמד\nנדפס בארץ ישראל';
const CR_TEMPLATES={
  halacha:'*שם ההוצאה לאור / מכון הוצאת ספרים\nתאריך ההדפסה: אדר תשפ״ו | מהדורה ראשונה\n\n*מפתח קיצורים וראשי תיבות:\nשו״ע — שולחן ערוך | רמ״א — רבי משה איסרליש\nמ״ב — משנה ברורה | ש״ך / ט״ז — נושאי כלי השו״ע\nביה״ל — ביאור הלכה | א״ר — אליה רבה\n\n*אזהרת זכויות יוצרים:\nכל הזכויות שמורות למחבר ולמוציא לאור ©\nאין להעתיק, לצלם, להקליט או להפיץ בכל דרך שהיא ללא רשות מפורשת בכתב.',
  mussar:'*שנת ההוצאה: תשפ״ו לפ״ק\nמקום הדפוס: ירושלים עיה״ק ת״ו\n\nתודות והוקרה:\nתודה מיוחדת לכל המסייעים במלאכת העריכה, ההגהה והסדר,\nולכל העוסקים בהוצאת הספר לאור עולם.\n\nלפניות, הערות ויצירת קשר עם המחבר:\n*שם המחבר\nטלפון: 050-0000000 | דוא״ל: name@email.com',
  chabura:'*פרטי הדפוס והמהדורה:\nסדר ההדפסות: מהדורה ראשונה (תשפ״ו) | מהדורה שנייה מתוקנת\nעימוד והפקה בארץ ישראל · כל הזכויות שמורות ©\n\n*הקדמה קצרה לדרך הלימוד בספר:\nבכל סימן ומערכה הובאו תחילה יסודות הסוגיה ושיטות הראשונים,\nולאחריהם הבירור, הקושיות והתירוצים, וסיכום הדברים בדברי האחרונים.',
  likutim:'*לזכות ולהצלחת / לעילוי נשמת:\nר׳ פלוני בן פלוני ז״ל (או להוספת שם להנצחה)\n\nשנת ההוצאה: תשפ״ו לפ״ק\nנדפס לתועלת הרבים ולזיכוי הכלל\n\n*ברכת המוציא לאור:\nיהי רצון שיתקבלו התפילות והלימודים לרצון,\nויהא ספר זה לברכה, לשמירה ולהצלחה לכל הלומדים בו.',
  chassidus:'*שנת ההוצאה: תשפ״ו לפ״ק\nמקום הדפוס: ירושלים עיה״ק ת״ו\n\n*הקדמת המו״ל:\nספר זה כולל דברי חסידות ומאמרים, מלוקטים ומסודרים לפי הפרשיות והמועדים,\nעם מראי מקומות והערות בשולי הגליון.\n\n*כל הזכויות שמורות ©\nאין להעתיק או להפיץ ללא רשות בכתב.'
};
const crCatFor=v=>v==='halacha'?'halacha':v==='chabura'?'chabura':v==='likutim'?'likutim':v==='chassidus'?'chassidus':/^mussar/.test(v||'')?'mussar':'';
const crTemplateFor=v=>CR_TEMPLATES[crCatFor(v)]||DEF_CR;
const ALL_DEF_CRS=new Set([DEF_CR.trim(),...Object.values(CR_TEMPLATES).map(x=>x.trim())]);
const isDefCr=t=>!String(t||'').trim()||ALL_DEF_CRS.has(String(t||'').trim());
const DEF_CZ='לעילוי נשמת\n*אבי מורי היקר ר׳ פלוני בן פלוני ז״ל\nת.נ.צ.ב.ה.\n\nולזכות\n*משפחת פלוני שיחיו\nלברכה והצלחה בכל מעשה ידיהם';
let S={rshSize:9,cst:'frame',pst:'frame',dd:true,ddn:1,dt:'הקדשה',dds:'lamp',dvs:'band',l1:'שם',l2:'הספר',nt:'he',st:1,cn:false,cv:true,pg:true,wi:true,c1:'שם',c2:'הספר',cs:'הנחיות פשוטות\nלעימוד ועיצוב\nשל ספרים',ca:'מאת\n*שם המחבר',ce:'מהדורה ראשונה',fo:Object.assign({},DEFFO),cf:[],hs:'rh',hc:'plain',ht:'bold',hb:'plain',h1b:'b',h2b:'b',h3b:'b',h1a:'c',h2a:'c',h3a:'c',fnst:'line',tst:'flo',sbs:'center',chs:'',htFrame:'',hbFrame:'',hcFrame:'',h1BannerScale:100,h2BannerScale:100,h3BannerScale:100,h3t:false,ta:'justify',qst:'bar',bs:11.333,bl:17,pmt:null,pmb:null,lsp:0,wsp:0,css:'',v2:1,cr:DEF_CR,cz:DEF_CZ,cols:1,toc:true,tocMt:null,tocMb:null,tocMl:null,tocMr:null,psz:'b5',hr:'',hl:'',fns:{},fnb:{},fnbOn:true,multi:false,ind:false,indv:0,fwb:true,fwd:'1.6',fwsz:null,fwValign:'top',fwVoff:0,cmt:6,cmb:8,tmt:12,tmb:8,cvs:'white',ibr:'auto',mt:null,mb:null,ml:null,mr:null,hto:null,hgap:null,cg:20,oc:false,op:false,oh:false,ot:false,oe:false,hk:[{st:'s1',mode:'text',f:{}}],pf:{on:true,t:'הקדמה',s:'',b:'<p><b>והנה</b> מלפנים בישראל רבותינו אשר ממימיהם אנו שותים ומעשינו לאורם אנו מתקנים היו תופסי ישיבה מעמידי תלמידים מתפלפלים עמהם בסוגיות הגמ׳ ומפלפול הסוגיה היו מוציאים חדשות בדרכי הפסק אשר כל המתבונן מעט בדברי רבותינו בעלי ההוראה רואה את מוצא הפסק מתוך הסוגיא והיו לאחדים בידו.</p><p><b>אומנם</b> בדורות האחרונים נתמעטו הלבבות וראו רבותינו ראשי הישיבות שאין לקבוע את לימוד הש״ס וההלכה במקום אחד מטעמים הכמוסים עמם והמובנים למתבונן. אומנם דבר ברור שלא נתכוונו שתיעשה תורה כשתי תורות תורת בעלי התלמוד ותורת בעלי הפסק מפני שכל תורה שאין לה בית אב אינה תורה ותורה שאינה מביאה לידי מעשה היא תורה עקורה ואחר שצורבא מרבנן על דעתיה יעמוד יאחז הוא גם בלימוד ההלכה הצומחת ועולה מתוך סוגית הגמרא.</p><p><b>וכן</b> ראינו לרוב הגדולים ות״ח שבדורנו שכמעט ואין לך בעל תלמוד גדול המעלים עיניו מדברי רבותינו נו״כ השו״ע בעלי ההוראה ואין לך פוסק או דיין מובהק שיסודותיו אינם תמוכים בתלמוד וכן ראיתי לכל רבותי. אך בכללות הלומדים נתמעט ונשכח הדבר קצת ונעשית תורה כשתי תורות יש הלומדים תלמוד לבדו וכשצריכים לידע הוראה אין כלי תשמישם עמם לבררה ונתמעטה מעלת תלמודם באשר אינו מביאם לידי מעשה ויש שלומדים הלכה לבדה ואינם עמלים לברר את שורשי הדברים וטעמיהם ובטור ב״י יצאו ידי חובתם.</p><p><b>ובמדומה</b> שהניתוק בין הגמ׳ להלכה נתחדד דוקא בחלק חו״מ מאחר וחלק הגמ׳ שוכלל ונתעלה בכמה מעלות ומדרגות בדורות האחרונים ואילו חלק ההלכה נשאר על כנו ולא נשתכלל כ״כ כסוגית הגמרא ועי״ז נעשה האיחוד ביניהם קשה יותר כאשר החלק האחד נתעלה ונשתכלל והחלק השני נשאר על מתכונתו.</p>',g:'החותם בברכה'}};
const ed=$('ed');
// ---- helpers
function gem(n){if(n<=0)return String(n);const h=['','ק','ר','ש','ת','תק','תר','תש','תת','תתק'],t=['','י','כ','ל','מ','נ','ס','ע','פ','צ'],u=['','א','ב','ג','ד','ה','ו','ז','ח','ט'];
  let p='';if(n>=1000){p=gem(Math.floor(n/1000))+' ';n%=1000}
  let s=h[Math.floor(n/100)];n%=100;if(n==15)return p+s+'טו';if(n==16)return p+s+'טז';return p+s+t[Math.floor(n/10)]+u[n%10]}
const label=(i,fmtOv)=>{const n=(+S.st||1)+i;const f=fmtOv||S.nt||'he';return typeof window.formatPageNumber==='function'?window.formatPageNumber(n,f):(f==='he'?gem(n):String(n))};
const clnF=v=>String(v||'').replace(/["'\\;{}<>&]/g,'').trim();
const fl=el=>['w1','nw1','ni','yi','fw','nf','lc','nlc','fd','nfd','aj','as','ac','ae','noorn','ornament-banner'].filter(f=>el.classList.contains(f)).map(f=>' '+f).concat([...el.classList].filter(f=>/^pd(-[a-z0-9]+)*$/.test(f)).map(f=>' '+f)).join('');
function spStyle(f,z){const st=[];if(f)st.push("font-family:'"+f+"',Arial,sans-serif!important");if(z)st.push('font-size:calc('+z+'pt*var(--k,1))!important');return st.join(';')}
function spn(f,z,h){f=clnF(f);z=parseFloat(z);z=z>0?Math.min(120,z):0;if(!f&&!z)return h;return '<span'+(f?' data-f="'+f+'"':'')+(z?' data-z="'+z+'"':'')+' style="'+spStyle(f,z)+'">'+h+'</span>'}
function lnWrap(a,l,m,h){a=/^[rcl]$/.test(a||'')?a:'';l=parseFloat(l);l=l>0?Math.max(.5,Math.min(3,l)):0;m=parseFloat(m);m=m>0?Math.min(80,m):0;if(!a&&!l&&!m)return h;
  const st=['display:block'];if(a)st.push('text-align:'+({r:'right',c:'center',l:'left'})[a]+'!important');if(l&&l!==1)st.push('font-size:'+l+'em');if(m)st.push('margin-top:'+m+'pt');
  return '<span'+(a?' data-al="'+a+'"':'')+(l?' data-ls="'+l+'"':'')+(m?' data-lm="'+m+'"':'')+' style="'+st.join(';')+'">'+h+'</span>'}
function inl(n){let o='';n.childNodes.forEach(c=>{if(c.nodeType==3)o+=esc(c.textContent);else if(c.nodeName=='B'||c.nodeName=='STRONG')o+='<b>'+inl(c)+'</b>';else if(c.nodeName=='I'||c.nodeName=='EM')o+='<i>'+inl(c)+'</i>';else if(c.nodeName=='U')o+='<u>'+inl(c)+'</u>';else if(c.nodeName=='SUP'&&c.hasAttribute('data-fb'))o+='<sup class="fnref fb" data-fb="'+esc(c.getAttribute('data-fb'))+'">'+esc(c.textContent||'')+'</sup>';else if(c.nodeName=='SUP'&&c.classList.contains('fnref'))o+='<sup class="fnref" data-fn="'+esc(c.getAttribute('data-fn')||c.textContent.trim())+'">'+esc(c.textContent||'')+'</sup>';else if(c.nodeName=='BR')o+='<br>';else if(c.nodeName=='IMG'&&c.classList.contains('book-image')){const src=c.getAttribute('src')||'';if(/^data:image\/(png|jpeg|webp);base64,/i.test(src)){const w=Math.max(10,Math.min(100,parseInt(c.getAttribute('data-width')||'70',10)||70));const a=['right','center','left'].includes(c.getAttribute('data-align'))?c.getAttribute('data-align'):'center';const m=a==='center'?'0 auto':a==='left'?'0 auto 0 0':'0 0 0 auto';o+='<img class="book-image" src="'+src+'" data-width="'+w+'" data-align="'+a+'" style="width:'+w+'%;height:auto;max-width:100%;display:block;margin:'+m+'" alt="">'}}else if(c.nodeName=='SPAN'&&(c.hasAttribute('data-al')||c.hasAttribute('data-ls')||c.hasAttribute('data-lm'))&&!(c.getAttribute('data-f')||c.getAttribute('data-z')||c.getAttribute('data-c')))o+=lnWrap(c.getAttribute('data-al'),c.getAttribute('data-ls'),c.getAttribute('data-lm'),inl(c));else if(c.nodeName=='SPAN'&&(c.getAttribute('data-f')||c.getAttribute('data-z')||c.getAttribute('data-c')||(c.style&&c.style.color))){const clrRaw=(c.getAttribute('data-c')||(c.style&&c.style.color)||'').trim();const clr=/^(?:#[0-9a-f]{3,8}|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\))$/i.test(clrRaw)?clrRaw:'';let inner=inl(c);if(c.getAttribute('data-f')||c.getAttribute('data-z'))inner=spn(c.getAttribute('data-f'),c.getAttribute('data-z'),inner);o+=clr?'<span data-c="'+esc(clr)+'" style="color:'+esc(clr)+'!important">'+inner+'</span>':inner}else o+=inl(c)});return o}
function clean(html){const t=document.createElement('template');t.innerHTML=html;let o='';
  t.content.childNodes.forEach(n=>{if(n.nodeName=='P'){const k0=n.classList.contains('s-chap')?'s-h3':[...n.classList].find(x=>OK.has(x))||'s-body',c=k0+fl(n),divOrn=(k0==='s-divhead'&&/^(classic|glow|line|none)$/.test(n.getAttribute('data-div-orn')||'')?n.getAttribute('data-div-orn'):(k0==='s-divhead'?(S.divHeadOrn||'classic'):'')),divSz=(k0==='s-divhead'&&/^\d+(?:\.\d+)?$/.test(n.getAttribute('data-div-sz')||'')?Math.max(7,Math.min(28,parseFloat(n.getAttribute('data-div-sz')))):(k0==='s-divhead'&&S.divHeadSz?Math.max(7,Math.min(28,parseFloat(S.divHeadSz))):0)),fwSz=(/^\d+(?:\.\d+)?$/.test(n.getAttribute('data-fwsz')||'')?Math.max(6,Math.min(48,parseFloat(n.getAttribute('data-fwsz')))):0),pMt=(n.hasAttribute('data-pmt')&&/^\d+(?:\.\d{1,2})?$/.test(n.getAttribute('data-pmt')||'')?n.getAttribute('data-pmt'):''),pMb=(n.hasAttribute('data-pmb')&&/^\d+(?:\.\d{1,2})?$/.test(n.getAttribute('data-pmb')||'')?n.getAttribute('data-pmb'):''),pLh=(n.hasAttribute('data-plh')&&/^\d+(?:\.\d{1,2})?$/.test(n.getAttribute('data-plh')||'')?n.getAttribute('data-plh'):''),pLs=(n.hasAttribute('data-ls')&&/^-?0?\.\d{1,4}$|^-?0$/.test(n.getAttribute('data-ls')||'')?n.getAttribute('data-ls'):''),pWs=(n.hasAttribute('data-ws')&&/^-?0?\.\d{1,4}$|^-?0$/.test(n.getAttribute('data-ws')||'')?n.getAttribute('data-ws'):''),clrAttr=/^(?:#[0-9a-f]{3,8}|rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\))$/i.test((n.getAttribute('data-c')||'').trim())?n.getAttribute('data-c').trim():'',stArr=[];if(clrAttr)stArr.push(`color:${clrAttr}!important`);if(divSz)stArr.push(`--divhead-sz:${divSz}pt`);if(fwSz)stArr.push(`--fwsz:${fwSz}pt`);if(pMt)stArr.push(`margin-top:${pMt}pt`);if(pMb)stArr.push(`margin-bottom:${pMb}pt`);if(pLh)stArr.push(`line-height:${pLh}pt`);if(pLs)stArr.push(`letter-spacing:${pLs}em`);if(pWs)stArr.push(`word-spacing:${pWs}em`);const dO=(k0==='s-sep'&&/^[a-z0-9]+$/.test(n.getAttribute('data-o')||'')?` data-o="${n.getAttribute('data-o')}"`:'')+(divOrn?` data-div-orn="${divOrn}"`:'')+(divSz?` data-div-sz="${divSz}"`:'')+(fwSz?` data-fwsz="${fwSz}"`:'')+(pMt?` data-pmt="${pMt}"`:'')+(pMb?` data-pmb="${pMb}"`:'')+(pLh?` data-plh="${pLh}"`:'')+(pLs?` data-ls="${pLs}"`:'')+(pWs?` data-ws="${pWs}"`:'')+(n.getAttribute('data-kn')==='1'?' data-kn="1"':'')+(n.getAttribute('data-kt')==='1'?' data-kt="1"':'')+(n.getAttribute('data-toc-hide')==='1'?' data-toc-hide="1"':'')+(n.hasAttribute('data-pnid')&&/^pn_[a-z0-9]+$/i.test(n.getAttribute('data-pnid')||'')?` data-pnid="${n.getAttribute('data-pnid')}"`:'')+(k0==='s-ol'&&/^(num|nump|numpar|heb|hebp|hebpar|alpha|rom)$/.test(n.getAttribute('data-ol-fmt')||'')?` data-ol-fmt="${n.getAttribute('data-ol-fmt')}"`:'')+(k0==='s-ol'&&/^[0-2]$/.test(n.getAttribute('data-ol-lvl')||'')?` data-ol-lvl="${n.getAttribute('data-ol-lvl')}"`:'')+(k0==='s-ol'&&/^\d{1,4}$/.test(n.getAttribute('data-ol-start')||'')?` data-ol-start="${n.getAttribute('data-ol-start')}"`:'')+(k0==='s-ol'&&n.getAttribute('data-ol-cont')==='1'?' data-ol-cont="1"':'')+(k0==='s-title'&&n.getAttribute('data-sec-new')==='1'?' data-sec-new="1"':'')+(k0==='s-title'&&/^(he|dig|ar|rom)$/.test(n.getAttribute('data-sec-fmt')||'')?` data-sec-fmt="${n.getAttribute('data-sec-fmt')}"`:'')+(k0==='s-title'&&/^\d{1,4}$/.test(n.getAttribute('data-sec-start')||'')?` data-sec-start="${n.getAttribute('data-sec-start')}"`:'')+(k0==='s-title'&&/^(0|1)$/.test(n.getAttribute('data-sec-hide-div')||'')?` data-sec-hide-div="${n.getAttribute('data-sec-hide-div')}"`:'')+(clrAttr?` data-c="${clrAttr}"`:'')+(stArr.length?` style="${stArr.join(';')}"`:'');o+=`<p class="${c}"${dO}>${inl(n)||'<br>'}</p>`}else if(n.nodeName==='TABLE'&&n.classList.contains('bk-tbl')){o+=(typeof window.__v26CleanTable==='function'?window.__v26CleanTable(n):n.outerHTML)}
  else if(n.textContent.trim()||n.nodeName=='DIV')o+=`<p class="s-body">${inl(n)||'<br>'}</p>`});return o||'<p class="s-body"><br></p>'}
// ---- logo
function logo(dyn){const bad=new Set(),L=[S.l1.trim(),S.l2.trim()].filter(Boolean),B1=72.9,B2=80.37,R1=115.95,R2=112.84;
  function line(tx,right,base){let cur=right,o='',left=right;for(const ch of tx){if(ch==' '){cur-=1.7;left=Math.min(left,cur);continue}const g=G[ch];if(!g){bad.add(ch);continue}
    const x=cur-g.w;o+=`<path fill="#231f20" transform="translate(${x.toFixed(2)} ${base})" d="${g.d}"/>`;cur=x-.42;left=x}return{o,left}}
  const a=L.length==2?line(L[0],R1,B1):{o:'',left:99},b=L.length?line(L[L.length-1],R2,B2):{o:'',left:99};
  const minX=Math.min(75.9,a.left-1,b.left-1),w=348.6-minX;
  $('warn').textContent=bad.size?'תווים שאינם נתמכים בלוגו ולא הוצגו: '+[...bad].join(' '):'';document.querySelector('#side [data-p=d]').classList.toggle('bad',bad.size>0);
  if(dyn){const M=marg(),lm=Math.min(a.left,b.left,113.6),sx=M.l-lm,rs=141.18+sx,ex=Math.max(rs+20,PW-M.r-15.6),x0=M.l,W=ex+1-x0,r=v=>v.toFixed(2);
    const rules=`<path fill="none" stroke="#bdbcbc" stroke-width="1" d="M ${r(rs)} 79.59 L ${r(ex)} 79.59"/><path fill="none" stroke="#bdbcbc" stroke-width="0.334" d="M ${r(rs)} 80.92 L ${r(ex)} 80.92"/>`;
    return `<div class="logo" style="left:${r(x0)}pt;width:${r(W)}pt"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${r(x0)} 61.5 ${r(W)} 24.2">${rules}<g transform="translate(${r(sx)} 0)">${ORN}${a.o}${b.o}</g></svg></div>`}
  return `<div class="logo" style="left:${minX.toFixed(2)}pt;width:${w.toFixed(2)}pt"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX.toFixed(2)} 61.5 ${w.toFixed(2)} 24.2">${RULES+ORN}${a.o}${b.o}</svg></div>`}
// ---- page geometry (margins)
function hdrTop(){const M=marg();if(hdrSet())return nv(S.hto,hdrGeo().top,0,200);return Math.round(Math.max(6,Math.min(34,34+(M.t-M.d.t)))*10)/10}
function lgShift(){const M=marg();if(hdrSet())return nv(S.hto,61.5,0,200)-61.5;return Math.max(-50,Math.min(0,M.t-M.d.t))}
let PW=441.024,PH=653.622;const nv=(v,d,lo,hi)=>{v=parseFloat(v);return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d};
function hdrGeo(){const lg=S.hs==='lg';return{top:lg?61.5:34,h:lg?24.2:17,none:S.hs==='no'}}
function hdrSet(){return !hdrGeo().none&&(Number.isFinite(parseFloat(S.hto))||Number.isFinite(parseFloat(S.hgap)))}
function marg(){const d={t:S.hs==='lg'?119.5:(S.oh?82:70),b:73.6,l:76.4,r:77.4};let t=nv(S.mt,d.t,0,400),b=nv(S.mb,d.b,0,400),l=nv(S.ml,d.l,0,300),r=nv(S.mr,d.r,0,300);if(S.mirrorMargins){r=nv(S.mInner,r,0,300);l=nv(S.mOuter,l,0,300)}const cg=nv(S.cg,20,0,60);
  if(hdrSet()){const g=hdrGeo(),ho=nv(S.hto,g.top,0,200),dg=d.t-(g.top+g.h);t=ho+g.h+nv(S.hgap,dg,0,200)}
  let e=PW-l-r-120;if(e<0){l+=e/2;r+=e/2}e=PH-t-b-150;if(e<0){t+=e/2;b+=e/2}
  const b0=b;if(window.__fnR>0){const nb=Math.max(10,b-43.6)+window.__fnR+6;if(nb>b)b=Math.min(nb,PH-t-120)}
  return{t,b,b0,l,r,cg,w:PW-l-r,h:PH-t-b,d}}