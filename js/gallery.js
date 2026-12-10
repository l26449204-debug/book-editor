/* ===== V21: גלריית עיצובים ===== */
(function(){
const THEMES=[
 {n:'קלאסי',d:'נקודות לצד כותרת 3, תווית אפורה לכותרת 2',s:{}},
 {n:'מהודר ומעוטר',d:'שער, פרטים והקדשה מעוטרים, כותרות מסולסלות, מפריד מעוטר בין נושאים',s:{hc:'plain',chs:'flo',sbs:'dia',cst:'orn',pst:'orn',dds:'fil',dvs:'band',oe:true,fnst:'lbl'}},
 {n:'סלסולים ואפור',d:'כותרת בין שני סלסולים, כותרת משנה אפורה, הערות «והוספות»',s:{hc:'plain',ht:'bold',chs:'',tst:'flo',sbs:'grey',cst:'frame',pst:'frame',dds:'fil',dvs:'band',fnst:'lbl'}},
 {n:'נקי ומודרני',d:'כותרות פשוטות עם קו כפול ופס בצד',s:{hc:'plain',ht:'bold',tst:'und2',sbs:'bar2',cst:'classic',pst:'simple',dds:'simple',dvs:'line'}},
 {n:'מסגרות',d:'כל כותרת במסגרת, שער ופרטים במסגרת עדינה',s:{chs:'',hcFrame:'single',tst:'',htFrame:'double',sbs:'pill2',hbFrame:'single',cst:'frame',pst:'frame',dds:'frame',dvs:'frame'}},
 {n:'כהה ונועז',d:'כותרות על רקע כהה, שער לוח אפור',s:{chs:'dark',tst:'dark',sbs:'dark',cst:'panel'}},
 {n:'פסים וקווים',d:'פסים עבים לכותרות, שער עם פסים בצדדים, הקדשה בלוחות',s:{chs:'stripe',tst:'stripe',sbs:'und2',cst:'strips',pst:'orn',dds:'boxes',dvs:'line'}},
 {n:'רך ואפור',d:'כותרות על רקע אפור בהיר, שער מרוקם',s:{chs:'pillc',tst:'shade',sbs:'shade',cst:'tex'}}
];
const BASE={hc:'dots',ht:'bold',hb:'pill',chs:'',tst:'',sbs:'',htFrame:'',hbFrame:'',hcFrame:'',h3t:false,oc:false,op:false,oh:false,ot:false,oe:false,cst:'frame',pst:'plain',dds:'lamp',dvs:'pill',fnst:'line',hs:'rh',rhBarStyle:'thin',rhLastLine:'thin',rhStyle:'',rhOrnType:'none',rhOrnPos:'',rhShowPg:true,rhShowBook:true,rhShowChap:true};
const SAMPLE='כדי להתחיל, כותבים או מדביקים את הטקסט בתיבת העריכה. לכל פסקה יש סגנון, ואפשר להחליף אותו בלחיצה.';
const opts=id=>[...$(id).options].map(o=>[o.value,o.textContent]);
function headCSS(){let out='';const re=/^((html\s+)?(body(\[[^\]]+\]|\.[\w-]+)*\s+)?p\.(s-(h3|title|sub|divhead)|pd)(\.[\w-]+)*(::before|::after)?|\.ornament-banner(::before|::after)?)$/;
  for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules}catch(e){continue}
    for(const r of rs){if(r.type!==1)continue;const ps=r.selectorText.split(',').map(x=>x.trim());if(ps.every(x=>re.test(x)))out+=r.cssText+'\n'}}return out||window.__HEAD_CSS_CACHE__||''}
let HCSS='';
function hdoc(inner,attrs,cls,h){const rt=getComputedStyle(document.documentElement),fix=v=>String(v||'').replace(/url\(\s*(['"]?)\.\.\/assets\//g,'url($1assets/'),need=/(flo|glow)/.test(cls)?`:root{--sv-fl:${fix(rt.getPropertyValue('--sv-fl'))};--sv-glow:${fix(rt.getPropertyValue('--sv-glow'))}}`:'',bs=document.body.getAttribute('style')||'';
  return `<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>${need}${HCSS}body{${bs};--cmb:6pt;--tmt:2pt;--tmb:2pt;--sm:2pt;margin:0;padding:10px 8px;background:#fff;overflow:hidden;font-family:var(--bf,Arial)}html{zoom:.82}p{margin:0}.t{font:11px/1.55 var(--bf,Arial);text-align:justify;margin-top:7px}</style></head><body ${attrs} class="${cls}">${inner}</body></html>`}
const ifr=(doc,h)=>`<iframe style="height:${h}px" srcdoc="${doc.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"></iframe>`;
const withS=(o,f)=>{const old={};for(const k in o){old[k]=S[k];S[k]=o[k]}try{return f()}finally{for(const k in old)S[k]=old[k]}};
const cell=(k,v,label,body,sub)=>`<div class="gc" data-k="${k}:${v}" tabindex="0">${body}<span class="gl">${label}</span>${sub?`<span class="gs2">${sub}</span>`:''}</div>`;
function secHead(id,t,d){return `<h3 class="gt" id="${id}">${t}</h3><p class="gd">${d||''}</p>`}
function headSection(id,title,desc,el,txt,attr,oldId,newId,pre,h,oldKey,newKey){
  const od=opts(oldId),nw=opts(newId).filter(o=>o[0]);let o=secHead(id,title,desc);
  o+=`<h4 class="gsub">עיצובים בסיסיים (גופן וקו)</h4><div class="ggrid">`+od.map(([v,l])=>cell(oldKey,v,l,ifr(hdoc(`<p class="${el}">${txt}</p>`,`data-${attr}="${v}"`,'' ,h),h))).join('')+`</div>`;
  o+=`<h4 class="gsub">מסגרות ועיטורים</h4><div class="ggrid">`+nw.map(([v,l])=>cell(newKey,v,l,ifr(hdoc(`<p class="${el}">${txt}</p>`,`data-${attr}="${S[attr]||od[0][0]}"`,pre+'-'+v,h),h))).join('')+`</div>`;return o}
function pageCells(key,getHtml,sel){return `<div class="ggrid pg">`+opts(sel).map(([v,l])=>cell(key,v,l,`<div class="gp"><div class="gpi">${getHtml(v)}</div></div>`)).join('')+`</div>`}
function marginCells(){const dm=marg().d;return `<div class="ggrid pg">`+opts('mp').filter(o=>o[0]!=='custom').map(([v,l])=>{const a=MP[v]||[null,null,null,null],t=a[0]??dm.t,b=a[1]??dm.b,L=a[2]??dm.l,R=a[3]??dm.r,W=100,k=W/PW,H=PH*k,x0=L*k,x1=W-R*k,y0=t*k,y1=H-b*k;
   let lines='';for(let y=y0+4;y<y1-2;y+=7)lines+=`<line x1="${x0+1}" x2="${x1-1}" y1="${y}" y2="${y}" stroke="#999" stroke-width="1.2"/>`;
   return cell('mp',v,l,`<svg class="gm" viewBox="0 0 ${W} ${H}" width="100" height="${H}"><rect width="${W}" height="${H}" fill="#fff" stroke="#bbb"/><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="#eef2fa" stroke="#7f97c4" stroke-dasharray="3 2"/>${lines}</svg>`,`למעלה ${t} · למטה ${b} · ימין ${R} · שמאל ${L}`)}).join('')+`</div>`}
function mocks(){const hs={rh:'<b style="right:8%;width:30%;top:12px"></b><i style="left:8%;width:8%;top:12px"></i><u style="top:24px"></u>',lg:'<b style="left:50%;margin-left:-22%;width:44%;top:10px"></b><b style="left:50%;margin-left:-16%;width:32%;top:22px"></b>',nm:'<i style="left:50%;margin-left:-4%;width:8%;top:12px"></i>',no:''};
  const body='<i style="right:8%;left:8%;top:38px"></i><i style="right:8%;left:8%;top:48px"></i><i style="right:8%;left:20%;top:58px"></i>';
  const hsC=opts('hs').map(([v,l])=>cell('hs',v,l,`<div class="gmock">${hs[v]}${body}</div>`)).join('');
  const fn=opts('fnst').map(([v,l])=>cell('fnst',v,l,`<div class="gmock"><i style="right:8%;left:8%;top:8px"></i><i style="right:8%;left:8%;top:18px"></i>${v==='lbl'?'<b style="right:8%;width:22%;top:40px"></b><u style="left:8%;right:34%;top:43px;border-top:1px dotted #777"></u>':'<u style="top:42px"></u>'}<i style="right:8%;width:60%;top:50px"></i></div>`)).join('');
  return `<div class="ggrid">${hsC}</div><h4 class="gsub">קו הערות השוליים</h4><div class="ggrid">${fn}</div>`}
function themeCells(){return `<div class="ggrid th">`+THEMES.map((t,i)=>{const c=Object.assign({},BASE,t.s),cl=[c.chs&&'ch-'+c.chs,c.tst&&'tt-'+c.tst,c.sbs&&'ss-'+c.sbs].filter(Boolean).join(' ');
   const inner=`<p class="s-title">כותרת 1</p><p class="s-sub">כותרת 2</p><p class="s-h3">כותרת 3</p><p class="t">${SAMPLE}</p>`;
   return cell('theme',i,t.n,ifr(hdoc(inner,`data-hc="${c.hc}" data-ht="${c.ht}" data-hb="${c.hb}"`,cl),165),t.d)}).join('')+`</div>`}
function build(){HCSS=headCSS();const lg=logo();let h='';
  h+=`<div class="how"><b>איך משתמשים?</b> 1) לוחצים על דוגמה בכל אחד מהחלקים למטה כדי להחליף רק אותו. 2) פרטים (גופנים, מידות, צבעים) נמצאים בלשוניות העורך. כל לחיצה מוחלת מיד, אפשר לנסות הרבה פעמים. התוכן שלכם לא משתנה.</div>`;
  h+=headSection('gal-title','כותרת 1','הכותרת הראשית. «גופן וקו» למעלה, ומתחתיו מסגרות, רקעים ועיטורים.','s-title','כותרת 1','ht','ht','tst','tt',84,'ht','tst');
  h+=headSection('gal-sub','כותרת 2','כותרת משנית לחלוקה בתוך הנושא.','s-sub','כותרת 2','hb','hb','sbs','ss',58,'hb','sbs');
  h+=headSection('gal-h3','כותרת 3','כותרת קטנה ברמה השלישית (אות או סעיף).','s-h3','כותרת 3','hc','hc','chs','ch',58,'hc','chs');

  h+=secHead('gal-cover','שער הספר','הדוגמאות מציגות את הטקסטים שלכם. לחיצה מפעילה גם את השער בספר.')+pageCells('cst',v=>withS({cst:v},()=>coverPage(lg)),'cst');
  h+=secHead('gal-cred','עמוד פרטים (זכויות יוצרים)','אפשר להחליף את העיצוב בלחיצה על תמונת העמוד, או לטעון למטה נוסח פרטים מומלץ לפי סוג הספר.')+pageCells('pst',v=>withS({pst:v},()=>credPage()),'pst');
  h+=`<div class="cr-tpl-bar"><b>טעינת נוסח מומלץ לעמוד הפרטים (יחליף את הטקסט הקיים בעמוד הפרטים):</b><button type="button" class="btn" data-cr-tpl="halacha">הלכה ופסק (קיצורים וזכויות)</button><button type="button" class="btn" data-cr-tpl="chabura">חידושי תורה (הדפסות ודרך הלימוד)</button><button type="button" class="btn" data-cr-tpl="likutim">תפילה וליקוטים (לזכות וברכת מו״ל)</button><button type="button" class="btn" data-cr-tpl="chassidus">חסידות (הקדמת המו״ל)</button></div>`;
  h+=secHead('gal-ded','עמוד הקדשה / הנצחה','בסגנון «שני לוחות» כל בלוק טקסט (מופרד בשורה ריקה) נכנס ללוח נפרד. הדוגמאות להמחשה בלבד: את מספר העמודים והסגנון של כל עמוד בוחרים ברשימה שמתחת.')+pageCells('dds',v=>withS({dds:v,cz:S.cz||'לעילוי נשמת\n*שם הנפטר\nתנצבה\n\nלעילוי נשמת\n*שם נוסף\nתנצבה',dt:S.dt||'הקדשה'},()=>dedPage()),'dds')+'<div class="cr-tpl-bar" style="margin-top:10px"><b>טעינת נוסח מוכן להקדשה / הנצחה:</b><button type="button" class="btn pri" data-ded-tpl="memorial">תבנית לעילוי נשמת</button><button type="button" class="btn" data-ded-tpl="blessing">תבנית להצלחת / לרפואת</button><button type="button" class="btn" data-ded-tpl="dual">שני לוחות הנצחה</button></div><div id="ddmgr"></div>';
  h+=secHead('gal-div','שער חלק','')+pageCells('dvs',v=>withS({dvs:v},()=>divPage('שער חלק')),'dvs');
  h+=secHead('gal-hdr','ראש העמוד והערות שוליים','')+mocks();
  h+='<h4 class="gsub">ראש העמוד</h4><div class="ggrid">';
  h+=rhCard('bc','כותרת ספר ופרק עם מספר עמוד','sample:header-book-chapter','');
  h+=rhCard('daf','שם הספר, כותרת 1 ומספר עמוד','sample:header-daf','');
  h+='<div class="gc" data-k="sample:header-classic" tabindex="0"><div class="gcustom-preview gcustom-header gcustom-classic" aria-label="תצוגה קלאסית מעוטרת"><span class="gline"></span><span class="gorn">❧</span><span class="gline"></span></div></div>';
  h+='<div class="gc" data-k="sample:header-modern" tabindex="0"><div class="gcustom-preview gcustom-header gcustom-modern" aria-label="תצוגה מודרנית נקייה"><span class="gmodern-line"></span><span class="gmodern-dot"></span></div></div>';
  h+='</div><h4 class="gsub">הערות והנצחה</h4><div class="ggrid">';
  h+='<div class="gc" data-k="sample:footnotes" tabindex="0"><div class="gcustom-preview gcustom-foot"><span>הערות והוספות</span><hr></div><span class="gl">קו הערות מעוטר</span><span class="gs2">כותרת קטנה במרכז וקווים דקים משני הצדדים</span></div>';
  h+='<div class="gc" data-k="sample:dedication" tabindex="0"><div class="gcustom-preview gcustom-ded"><span>לעילוי נשמת</span><b>שם להנצחה</b><span>תנצב״ה</span></div><span class="gl">הנצחה – עיטור מסורתי</span><span class="gs2">סגנון הקדשה מעוטר ועדין</span></div>';
  h+='</div>';

  h+=secHead('gal-custom','סגנונות מהדוגמאות שצירפת','בחירה בדוגמה מחילה את הסגנון המתאים. אפשר לשנות אחר כך את הטקסטים והמידות בהגדרות העורך.');
  h+='<h4 class="gsub">כותרות וכותרות משנה</h4><div class="ggrid">';
  h+='<div class="gc" data-k="sample:title-flourish" tabindex="0"><div class="gcustom-preview"><div class="gcustom-orn">❧　כותרת ראשית　❧</div></div><span class="gl">כותרת ראשית בעיטור צדדי</span><span class="gs2">כותרת 1 עם עיטורים סימטריים משני הצדדים</span></div>';
  h+='<div class="gc" data-k="sample:title-under" tabindex="0"><div class="gcustom-preview"><div class="gcustom-under">כותרת ראשית</div><div class="gcustom-mark">❦</div></div><span class="gl">כותרת ראשית עם עיטור תחתון</span><span class="gs2">קו דק ועיטור ממורכז מתחת לכותרת</span></div>';
  h+='<div class="gc" data-k="sample:sub-flourish" tabindex="0"><div class="gcustom-preview"><div class="gcustom-orn">❧　כותרת משנה　❧</div></div><span class="gl">כותרת משנה מעוטרת</span><span class="gs2">כותרת ממורכזת עם עיטור עדין משני הצדדים</span></div></div>';


  function buildFontsHtml(){
    const subBadge=x=>{const st=fontStatus(x);
      if(st.ok&&st.kind==='local')return `<span class="fl-pill ok">${esc(x)} · נקרא במחשב (חינמי)</span>`;
      if(st.ok&&st.kind==='web')return `<span class="fl-pill web">${esc(x)} · נקרא (נטען מ-Google Fonts)</span>`;
      return `<span class="fl-pill miss">${esc(x)} · ${GSUB.has(x)?((typeof navigator!=='undefined'&&navigator.onLine===false)?'לא מותקן מקומית (מצב אופליין)':'זמין מהרשת (טוען…)'):'לא מותקן מקומית'}</span>`};
    const renderItem=item=>{
      const info=resolveFontInfo(item.id);
      const commHits=item.commercial.filter(x=>fontStatus(x).kind==='local');
      const freeAll=[...item.freeLocal.map(x=>({n:x,t:'local'})),...item.freeWeb.map(x=>({n:x,t:'web'}))];
      const cssStack=stack('s:'+item.id).replace(/"/g,'&quot;');
      let stCls='miss',stTxt='⚠ לא נקרא מקומית — נטען תחליף או מוצג גופן ברירת מחדל';
      if(commHits.length){stCls='ok';stTxt='✓ נקרא (מותקן במחשב — מסחרי: '+esc(commHits[0])+')'}
      else if(info.tier==='free-local'){stCls='free';stTxt='✓ נקרא (תחליף חינמי במחשב: '+esc(info.activeName)+')'}
      else if(info.tier==='web'){stCls='web';stTxt='✓ נקרא (תחליף חינמי מהרשת: '+esc(info.activeName)+')'}
      return `<div class="fl-card">
        <div class="fl-top">
          <div><b class="fl-name">${esc(item.he)}</b><div class="fl-role">${esc(item.role)}</div></div>
          <span class="fl-st ${stCls}">${stTxt}</span>
        </div>
        <div class="fl-subs-row"><span class="fl-lbl">תחליפים חינמיים:</span><div class="fl-pills">${freeAll.map(s=>subBadge(s.n)).join('')}</div></div>
        <div class="fl-subs-row"><span class="fl-lbl">אם הגופן לא מותקן יוצג:</span><div class="fl-pills"><span class="fl-pill ${info.readable?'ok':'miss'}">${esc(info.activeName)}${info.tier==='web'?' (מ-Google Fonts)':info.tier==='fallback'?' (גופן ברירת מחדל של המערכת)':''}</span></div></div>
        <div class="fl-sample-row">
          <div class="fl-sample" style="font-family:${cssStack}">אבגדהוזחטי · ברוך הבא — כך נראה ונקרא הגופן בפועל בטקסט רץ ובכותרות (123)</div>
          <div class="fl-acts">
            <button type="button" class="btn" data-font-apply="body:${esc(item.id)}">החל לגוף הספר</button>
            <button type="button" class="btn" data-font-apply="head:${esc(item.id)}">החל לכותרות ושער</button>
            ${window._v20FontCardDlBtn?window._v20FontCardDlBtn(item):''}
          </div>
        </div>
      </div>`};
    const clBody=pickPrefFont(['FrankRuehl','Frank Ruehl CLM']);
    const clHead=pickPrefFont(['Hadassah Friedlaender','Livorno','Guttman Mantova','FrankRuehl']);
    const nbBody=pickPrefFont(['Hadassah Friedlaender','Narkisim']);
    const lcHead=pickPrefFont(['Shofar','Keter YG']);
    const explainPick=id=>{const r=resolveFontInfo(id);if(r.tier==='commercial')return esc(r.activeName)+' (מסחרי במחשב)';if(r.tier==='free-local')return esc(r.activeName)+' (חינמי במחשב)';if(r.tier==='web')return esc(r.activeName)+' (תחליף חינמי מהרשת)';return esc(id)};
    const commercialFonts=['FrankRuehl','FrankRuehlMF','FbFrank','Guttman Frank','Hadassah Friedlaender','Hadassah','Narkisim','Livorno','LivornoMF','Guttman Mantova','Guttman Keren','Guttman Aram','Guttman Vilna','Guttman Rashi','Shofar','Frank Ruehl CLM','Hadasim CLM','Keter YG'];
    const installedCommercial=commercialFonts.filter(n=>fontStatus(n).kind==='local');
    return `<div class="fontlib-note">
      <b>עדיפות אוטומטית (מסחרי במחשב ← תחליף חינמי):</b> העורך בודק אילו גופנים מותקנים במחשבכם. אם מותקן גופן מסחרי, הוא יקבל עדיפות ויוצג ראשון; אם הוא חסר, ייבחר אוטומטית התחליף החינמי הקרוב ביותר (מ-CLM או מ-Google Fonts).
      <br><b>לגבי דוד (David):</b> דוד הוא ברירת המחדל של Word ולכן בספרים מודפסים הוא משדר מראה «משרדי» פשוט. לספרי קודש מומלצים הגופנים התורניים שבקטלוג להלן — וניתן להוריד למחשב את הגופנים החסרים ישירות או בקובץ ZIP אחד.
      <div class="frow" style="margin-top:8px"><button type="button" class="btn" data-font-scan="1">🔄 רענן בדיקת קריאות וטען גופנים מהמחשב</button></div>
    </div>
    ${window._v20FontDownloadBarHtml?window._v20FontDownloadBarHtml():""}
    <h4 class="gsub">לכל גופן: תחליפים חינמיים ובדיקה אם הוא נקרא במחשב זה</h4>
    <div class="fontlib-tab">${FONT_CATALOG.map(renderItem).join('')}</div>
    <h4 class="gsub">גופנים שזוהו בפועל במחשב הזה (מסחריים ומקומיים)</h4>
    ${installedCommercial.length?`<div class="ggrid fontlib-grid">${installedCommercial.map(n=>`<div class="gc" data-k="fontpick:${esc(n)}" tabindex="0"><div class="fontlib-sample" style="font-family:&quot;${esc(n)}&quot;,serif">אבגדהוזחטיכלמנס · שם הספר וכותרת הפרק</div><span class="gl">${esc(n)}</span><span class="gs2">נקרא במחשב — לחיצה תחיל אותו על טקסט הספר</span></div>`).join('')}</div>`:'<p class="fontlib-empty">לא זוהו כרגע גופנים עבריים מסחריים מותקנים. המערכת טוענת אוטומטית את התחליפים החינמיים מ-Google Fonts, ואפשר ללחוץ למעלה על «רענן בדיקת קריאות וטען גופנים מהמחשב».</p>'}
    <h4 class="gsub">חלופות חינמיות להורדה והתקנה במחשב</h4>
    <p class="gd">אלה החלופות שהעורך מפעיל אוטומטית כשהגופן המסחרי חסר. התקנה במחשב מבטיחה עבודה גם ללא אינטרנט וגם בקובץ Word:</p>
    <div class="fontlib-links">
      <a href="https://fonts.google.com/specimen/Frank+Ruhl+Libre" target="_blank" rel="noopener">Frank Ruhl Libre — תחליף חינמי קלאסי לפרנקריהל (Google Fonts)</a>
      <a href="https://fonts.google.com/noto/specimen/Noto+Serif+Hebrew" target="_blank" rel="noopener">Noto Serif Hebrew — תחליף חינמי להדסה, שופר וכתר (Google Fonts)</a>
      <a href="https://fonts.google.com/specimen/David+Libre" target="_blank" rel="noopener">David Libre — תחליף חינמי לדוד (Google Fonts)</a>
      <a href="https://fonts.google.com/specimen/Tinos" target="_blank" rel="noopener">Tinos — תחליף חינמי תואם-מידות לנרקיסים (Google Fonts)</a>
      <a href="https://culmus.sourceforge.io/?page=download.html" target="_blank" rel="noopener">פרויקט קולמוס (CLM) — Frank Ruehl CLM, Hadasim CLM, Shofar, Keter YG, David CLM</a>
      <a href="https://www.sbl-site.org/resources/fonts/" target="_blank" rel="noopener">SBL Hebrew — להורדה חינמית לשימוש אישי/מחקרי בהתאם לרישיון</a>
    </div>
    <p class="fontlib-caution">שימו לב: רישיון «חינמי» אינו בהכרח רישיון לשימוש מסחרי. ב-SBL Hebrew ובחלק מגופני קולמוס בדקו את תנאי הרישיון לפני הדפסה והפצה מסחרית.</p>`;
  }
  window.refreshFontsGal=()=>{const w=document.getElementById('gal-fonts-wrap');if(w)w.innerHTML=buildFontsHtml()};
  h+=`<h3 class="gt" id="gal-fonts">גופנים</h3><div id="gal-fonts-wrap">${buildFontsHtml()}</div>`;

    $('galbody').innerHTML=h;
  $('galnav').innerHTML=[['gal-title','כותרת 1'],['gal-sub','כותרת 2'],['gal-h3','כותרת 3'],['gal-cover','שער'],['gal-cred','פרטים'],['gal-ded','הקדשה'],['gal-div','שער חלק'],['gal-hdr','ראש העמוד'],['gal-custom','סגנונות מהדוגמאות'],['gal-fonts','גופנים']].map(([i,t])=>`<a data-go="${i}">${t}</a>`).join('');
  fitCover($('galbody'));sel()}
function refreshCredCells(){document.querySelectorAll('#gal .gc[data-k^="pst:"]').forEach(c=>{const v=c.dataset.k.split(':')[1],gpi=c.querySelector('.gpi');if(gpi)gpi.innerHTML=withS({pst:v},()=>credPage())})}
function sel(){document.querySelectorAll('#gal .gc[data-k]').forEach(c=>{const [k,v]=c.dataset.k.split(':');let on=false;
  if(k==='hc')on=!S.chs&&(S.hc||'dots')===v;else if(k==='chs')on=S.chs===v;else if(k==='ht')on=!S.tst&&(S.ht||'thin')===v;else if(k==='tst')on=S.tst===v;else if(k==='hb')on=!S.sbs&&(S.hb||'pill')===v;else if(k==='sbs')on=S.sbs===v;else if(k==='h3t')on=(!!S.h3t)===(v==='1');
  else if(k==='cst')on=cstOf()===v;else if(k==='pst')on=pstOf()===v;else if(k==='dds')on=(DDS.includes(S.dds)?S.dds:'lamp')===v;else if(k==='dvs')on=(DVS.includes(S.dvs)?S.dvs:'pill')===v;else if(k==='mp')on=$('mp').value===v;else if(k==='hs')on=(S.hs||'rh')===v&&!(v==='rh'&&rhSrcOn());else if(k==='rhStyle')on=(S.hs||'rh')==='rh'&&(S.rhStyle||'')===v;else if(k==='fnst')on=(S.fnst||'line')===v;
  c.classList.toggle('sel',on)});
  const curC=cstOf(),curP=pstOf();
  const isPill=curC==='pill';
  ['pk','cvs'].forEach(id=>{const el=$(id);const lb=el&&el.closest('label');if(lb)lb.style.display=isPill?'':'none'});
  document.querySelectorAll('#gal .cov-pair-card[data-cov-c]').forEach(card=>{const cs=(card.dataset.covC||'').split(','),p=card.dataset.covP||'';card.classList.toggle('on',cs.includes(curC)&&curP===p)})}
let _galToastT=null;
function showGalToast(msg){
  const g=$('gal');if(!g||g.hidden)return;
  let el=$('galToast');
  if(!el){el=document.createElement('div');el.id='galToast';el.setAttribute('role','status');el.setAttribute('aria-live','polite');g.appendChild(el)}
  el.textContent=msg;el.classList.add('show');
  clearTimeout(_galToastT);
  _galToastT=setTimeout(()=>el.classList.remove('show'),2600);
}
window.__showGalToast=showGalToast;
function apply(k,v){
  commit();
  if(k==='fontpick'){if(!fontStatus(v).ok){say('הגופן «'+v+'» אינו נקרא כרגע במחשב הזה.');showGalToast('הגופן «'+v+'» אינו נקרא כרגע במחשב הזה.');return}S.fo.body='s:'+v;S.fo.head='s:'+v;S.fo.hdr='s:'+v;S.fo.em='s:'+v;setUI();render();sched();sel();commit();try{window.refreshFontsGal&&window.refreshFontsGal()}catch(e){}say('הגופן «'+v+'» הוחל על הטקסט, הכותרות וראש העמוד.');showGalToast('✔ הגופן «'+v+'» הוחל');return}
  let toastMsg='✔ העיצוב הוחל — לחצו «✔ שמירה וחזרה לעריכה»';
  if(k==='sample'){
    if(v==='title-flourish'){S.tst='orn';S.ht='bold';S.hc='plain'}
    else if(v==='title-under'){S.tst='ornline';S.ht='bold';S.hc='plain'}
    else if(v==='sub-flourish'){S.hb='orn';S.sbs=''}
    else if(v==='header-book-chapter'){S.hs='rh';S.rhStyle='';S.rhBarStyle='thick';S.rhLastLine='thick';S.hct='both';S.rhSep='●';S.oh=false;S.rhOrnType='none';S.rhOrnPos='';S.dynRhOn=false;S.hr='';S.hl='';S.hrl=''}
    else if(v==='header-daf'){S.hs='rh';S.rhStyle='';S.rhBarStyle='none';S.hct='split';S.oh=false;S.rhOrnType='none';S.rhOrnPos='';S.dynRhOn=false;S.hr='';S.hl=''}
    else if(v==='header-classic'){S.hs='rh';S.rhStyle='';S.rhBarStyle='thickthin';S.rhLastLine='thickthin';S.oh=false;S.rhOrnType='none';S.rhOrnPos='';S.dynRhOn=false;S.hr='';S.hl='';S.hrl=''}
    else if(v==='header-modern'){S.hs='rh';S.rhStyle='';S.rhBarStyle='modern';S.rhLastLine='modern';S.oh=false;S.rhOrnType='none';S.rhOrnPos='';S.dynRhOn=false;S.hr='';S.hl='';S.hrl=''}
    else if(v==='footnotes'){S.fnst='lbl'}
    else if(v==='dedication'){S.dds='fil';S.dd=true;S.noFront=false;S.ddn=Math.max(1,ddCount());for(let p=1;p<S.ddn;p++)S['dds_'+p]='fil';S.cz='לעילוי נשמת\n*שם להנצחה\nתנצב״ה';S.dt='הנצחה'}
  }
  else if(k==='theme'){Object.assign(S,BASE,THEMES[+v].s);S.oc=S.cst==='orn';S.op=S.pst==='orn'}
  else if(k==='h3t'){S.h3t=v==='1'}else if(k==='hc'){S.hc=v;S.chs=''}else if(k==='ht'){S.ht=v;S.tst=''}else if(k==='hb'){S.hb=v;S.sbs=''}
  else if(k==='cst'){
    S.cst=v;S.oc=v==='orn';S.cv=true;S.noFront=false;
    if(S.themeFrontHide)delete S.themeFrontHide.cover;
    const nfb=$('v20NoFrontBtn');if(nfb){nfb.classList.remove('on');nfb.textContent='בטל שערים'}
    if($('v20NoFrontChk'))$('v20NoFrontChk').checked=false;
    toastMsg='✔ עיצוב שער הספר הוחל';
  }
  else if(k==='pst'){
    S.pst=v;S.op=v==='orn';S.pg=true;S.noFront=false;
    if(S.themeFrontHide)delete S.themeFrontHide.credits;
    const nfb=$('v20NoFrontBtn');if(nfb){nfb.classList.remove('on');nfb.textContent='בטל שערים'}
    if($('v20NoFrontChk'))$('v20NoFrontChk').checked=false;
    toastMsg='✔ עיצוב עמוד הפרטים הוחל';
  }
  else if(k==='dds'){
    S.dds=v;S.dd=true;S.noFront=false;
    if(S.themeFrontHide)delete S.themeFrontHide.dedication;
    const nfb=$('v20NoFrontBtn');if(nfb){nfb.classList.remove('on');nfb.textContent='בטל שערים'}
    if($('v20NoFrontChk'))$('v20NoFrontChk').checked=false;
    S.ddn=Math.max(1,ddCount());
    for(let p=1;p<S.ddn;p++)S['dds_'+p]=v;
    if($('ddn'))$('ddn').value=String(S.ddn);
    if(!(S.cz&&S.cz.trim()))S.cz=DEF_CZ;
    try{ddUI()}catch(e){}
    toastMsg='✔ עיצוב עמוד ההקדשה וההנצחה הוחל';
  }
  else if(k==='dvs'){
    S.dvs=v;
    if(S.themeFrontHide)delete S.themeFrontHide.dividers;
    toastMsg='✔ עיצוב שער החלק הוחל';
  }
  else if(k==='mp'){$('mp').value=v;$('mp').onchange();sel();showGalToast('✔ שולי העמוד הוחלו');return}
  else if(k==='rhStyle'){S.hs='rh';S.rhStyle=v;S.rhBarStyle='';S.dynRhOn=false;S.hr='';S.hl='';if(v==='bc')S.hrl='';toastMsg='✔ סגנון הכותרת העליונה הוחל';setTimeout(()=>{const ex=document.querySelector('.gpane[data-id=hdr] .gex');if(ex&&!$('gal').hidden){hdrExamples(ex);sel()}},0)}
  else{S[k]=v;if(k==='hs'&&v==='rh'){S.rhStyle='';S.dynRhOn=false}}
  try{if(typeof window.__v26MigrateRhState==='function')window.__v26MigrateRhState(S)}catch(e){}
  try{if(typeof applyLook==='function')applyLook()}catch(e){}
  setUI();render();sched();sel();commit();say('העיצוב הוחל');showGalToast(toastMsg)}
const gal=$('gal');
function open(id){if(gal.hidden)window.__gsn=JSON.stringify(S);document.body.classList.add('galopen');gal.hidden=false;build();galTabs();try{ddUI()}catch(e){}if(id)galGoto(id);else galShow(window.__galLast||'cov')}
function close(){gal.hidden=true;document.body.classList.remove('galopen')}
$('galbtn').onclick=()=>open();$('galclose').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!gal.hidden)$('galback').click()});
document.addEventListener('click',e=>{
  const tgt=e.target&&e.target.nodeType===1?e.target:(e.target&&e.target.parentElement);
  if(!tgt||!tgt.closest)return;
  const covPairBtn=tgt.closest('[data-cov-pair]');
  if(covPairBtn){
    const[bk,cstV,pstV]=covPairBtn.dataset.covPair.split(':');
    const bt=$('bktype');
    if(bt){bt.value=bk;bt.onchange()}
    S.cst=cstV;S.pst=pstV;S.oc=cstV==='orn';S.op=pstV==='orn';S.cv=true;S.pg=true;S.noFront=false;
    if(isDefCr(S.cr))S.cr=crTemplateFor(bk);
    try{if(typeof applyLook==='function')applyLook()}catch(x){}
    setUI();render();sched();commit();sel();refreshCredCells();
    say('הוחלה התאמת שער ועמוד פרטים ('+(cstV==='orn'?'cvph':'cvx-'+cstV)+' + '+(pstV==='orn'?'crph':'crx-'+pstV)+')');
    showGalToast('✔ התאמת שער ועמוד פרטים הוחלה');
    return}
  const crTplBtn=tgt.closest('[data-cr-tpl]');
  if(crTplBtn){
    const cat=crTplBtn.dataset.crTpl;
    if(CR_TEMPLATES[cat]){commit();S.cr=CR_TEMPLATES[cat];S.pg=true;S.noFront=false;setUI();render();sched();commit();sel();refreshCredCells();say('נוסח עמוד הפרטים עודכן לפי הסגנון שנבחר (אפשר ללחוץ ישירות על הטקסט בעמוד ולערוך).');showGalToast('✔ נוסח עמוד הפרטים נטען')}
    return}
  const scanBtn=tgt.closest('[data-font-scan]');
  if(scanBtn){loadAllSys().then(()=>{clearFontCache();detectFonts();try{window.refreshFontsGal&&window.refreshFontsGal()}catch(x){}});return}
  const presetBtn=tgt.closest('[data-bkpreset]');
  if(presetBtn){const bt=$('bktype'),fp=presetBtn.dataset.fontpair||'';if(bt){bt.value=presetBtn.dataset.bkpreset;bt.onchange()}if(fp==='noble'){const f=pickPrefFont(['Hadassah Friedlaender','Narkisim']),h=pickPrefFont(['Hadassah Friedlaender','Livorno','Narkisim']);S.fo.body='s:'+f;S.fo.hdr='s:'+f;S.fo.em='s:'+f;S.fo.head='s:'+h;S.fo.cv='s:'+h;setUI();render();sched();commit()}else if(fp==='local'){const h=pickPrefFont(['Shofar','Keter YG']);S.fo.head='s:'+h;S.fo.cv='s:'+h;setUI();render();sched();commit()}try{window.refreshFontsGal&&window.refreshFontsGal()}catch(x){}return}
  const faBtn=tgt.closest('[data-font-apply]');
  if(faBtn){const[role,fn]=faBtn.dataset.fontApply.split(':');const best=pickPrefFont([fn]);if(role==='body'){S.fo.body='s:'+best;S.fo.hdr='s:'+best;S.fo.em='s:'+best;if(S.themeExtra&&S.themeExtra.bodyFont)delete S.themeExtra.bodyFont}else{S.fo.head='s:'+best;S.fo.cv='s:'+best;S.fo.ded='s:'+best;S.fo.cred='s:'+best}if(typeof ensureG==='function'&&((typeof GSUB!=='undefined'&&GSUB.has&&GSUB.has(best))||(typeof GF!=='undefined'&&GF.includes(best)))){try{ensureG(best)}catch(x){}}applyLook();setUI();render();sched();try{window.refreshFontsGal&&window.refreshFontsGal()}catch(x){}const r=resolveFontInfo(best);say('הוחל «'+best+'» ('+(r.tier==='commercial'?'מסחרי במחשב':r.tier==='free-local'?'תחליף חינמי במחשב':r.tier==='web'?'תחליף חינמי: '+r.activeName:'טוען תחליף')+')');showGalToast('✔ הגופן «'+best+'» הוחל');return}
  const b=tgt.closest('[data-gal]');if(b){open(b.dataset.gal);return}
  const a=tgt.closest('#galnav a');if(a){const t=$(a.dataset.go);if(t)t.scrollIntoView({behavior:'smooth',block:'start'});return}
  const c=tgt.closest('#gal .gc[data-k]');if(c){const [k,v]=c.dataset.k.split(':');apply(k,v)}});
gal.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('gc')){e.preventDefault();e.target.click()}});
window.openGallery=open;window.galSel=sel;
})();
