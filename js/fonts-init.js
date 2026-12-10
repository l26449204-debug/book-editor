// ---- fonts: installed on the computer only (default: Arial, like Word)
const ROLES=[['body','גופן הטקסט'],['head','גופן הכותרות (כותרת 1, 2, 3 ותיבות)'],['hdr','גופן ראש העמוד ומספרי העמודים'],['em','גופן «הדגשה 2» (Ctrl+I)'],['cv','גופן שער הספר (שם הספר והכותרות בשער)'],['ded','גופן עמודי הקדשה'],['cred','גופן עמוד הפרטים']];
const SYSC=['Arial','David','Frank Ruehl CLM','FrankRuehl','FrankRuehlMF','FbFrank','Miriam','Miriam Fixed','Miriam CLM','Narkisim','NarkisTamMF','NarkisClassicMF','Hadassah Friedlaender','Hadassah','Hadasim CLM','Livorno','LivornoMF','FbLivorno','Nachlieli','Aharoni','Gisha','Rod','Levenim MT','Guttman Yad','Guttman Yad-Brush','Guttman Aram','Guttman Frank','Guttman Hodes','Guttman Keren','Guttman Miryam','Guttman Mantova','Guttman Stam','Guttman Rashi','Guttman Vilna','Keter YG','Keter Aram Tsova','Shofar','Shofar CLM','Ezra SIL','SBL Hebrew','Taamey Frank CLM','Taamey David CLM','Simple CLM','Stam Ashkenaz CLM','Stam Sefarad CLM','Times New Roman','Tahoma','Segoe UI','Calibri','Cambria','Lucida Sans Unicode','Courier New','Verdana','Georgia','Noto Sans Hebrew','Noto Serif Hebrew','Noto Rashi Hebrew','Frank Ruhl Libre','David Libre','Miriam Libre','Cardo','Suez One','Bellefair','Karantina','Secular One','Bona Nova','Bona Nova SC','IBM Plex Sans Hebrew','Lunasima','Solitreo','Varela Round','Playpen Sans Hebrew','Rubik Doodle Shadow','Rubik Vinyl','Rubik Bubbles','Fredoka','Amatic SC','M PLUS Rounded 1c','Heebo','Rubik','Alef','Assistant','Open Sans','Arimo','Tinos','Cousine','Liberation Serif'];
let SYSF=[],SYSALL=false,LOCAL_FONTS_SET=new Set();
const clnN=n=>String(n||'').replace(/["'\\;{}<>]/g,'').trim();
function hasFont(n){try{const c=document.createElement('canvas').getContext('2d'),t='אבגדהוזחטיכלמנסעפצקרשת םןץףך 123',w=f=>{c.font='72px '+f;return c.measureText(t).width};return['monospace','serif','sans-serif'].some(b=>w('"'+n+'",'+b)!==w(b))}catch(e){return false}}
// קטלוג הגופנים: עדיפות לגופן מסחרי במחשב -> תחליף חינמי מותקן (CLM/מערכת) -> תחליף חינמי מהרשת (Google Fonts)
const FONT_CATALOG=[
  {id:'FrankRuehl',he:'פרנקריהל (FrankRuehl)',commercial:['FrankRuehl','Guttman Frank','FrankRuehlMF','FbFrank'],freeLocal:['Frank Ruehl CLM'],freeWeb:['Frank Ruhl Libre'],bestFor:'body',role:'הבחירה הקלאסית והבטוחה לטקסט רץ לאורך מאות עמודים. עם מרווח אוורירי (11.5pt / 18pt) ושוליים רחבים הוא מקבל מראה ספרותי יוקרתי ואינו כבד כמו ספר הלכה.'},
  {id:'Hadassah Friedlaender',he:'הדסה (Hadassah)',commercial:['Hadassah Friedlaender','Hadassah','HadassahMF','FbHadassah'],freeLocal:['Hadasim CLM'],freeWeb:['Noto Serif Hebrew'],bestFor:'both',role:'גופן עברי אצילי, רגוע ובעל נוכחות אמנותית ומכובדת (אינו שגרתי כמו דוד). מתאים מאוד לספרי מחשבה, הגות ומוסר ולכותרות ושערים.'},
  {id:'Narkisim',he:'נרקיסים (Narkisim)',commercial:['Narkisim','NarkisTamMF','NarkisClassicMF','FbNarkis'],freeLocal:['Liberation Serif'],freeWeb:['Tinos','Noto Serif Hebrew'],bestFor:'both',role:'גופן רך, בהיר ושמש המשמש רבות בספרות יפה ובספרי עיון ומחשבה איכותיים.'},
  {id:'Livorno',he:'ליוורנו (Livorno)',commercial:['Livorno','LivornoMF','FbLivorno','Guttman Mantova'],freeLocal:['Frank Ruehl CLM'],freeWeb:['Frank Ruhl Libre','Noto Serif Hebrew'],bestFor:'head',role:'גופן תורני-ספרותי בעל אופי ייחודי. מצוין לכותרות ולשער הספר בשילוב פרנקריהל לטקסט הרץ.'},
  {id:'Shofar',he:'שופר (Shofar)',commercial:['Shofar'],freeLocal:['Shofar CLM'],freeWeb:['Noto Serif Hebrew'],bestFor:'both',role:'גופן מקומי בעל צורה ייחודית, ועדיין קריא ונקי בהרבה מווילנא הכבד.'},
  {id:'Keter YG',he:'כתר ארם צובא (Keter YG)',commercial:['Keter Aram Tsova'],freeLocal:['Keter YG','Ezra SIL','SBL Hebrew'],freeWeb:['Noto Serif Hebrew'],bestFor:'both',role:'גופן מסורתי מוקפד בסגנון כתר ארם צובא; מקומי ומכובד ונוח בהרבה מווילנא.'},
  {id:'Guttman Mantova',he:'גוטמן מנטובה (Guttman Mantova)',commercial:['Guttman Mantova'],freeLocal:['Frank Ruehl CLM'],freeWeb:['Frank Ruhl Libre','Noto Serif Hebrew'],bestFor:'head',role:'כותרות ושערים חגיגיים בסגנון איטלקי-קלאסי.'},
  {id:'Guttman Vilna',he:'וילנא (Guttman Vilna)',commercial:['Guttman Vilna','VilnaMF'],freeLocal:['Frank Ruehl CLM'],freeWeb:['Frank Ruhl Libre'],bestFor:'head',role:'גופן וילנא מסורתי; כבד יותר לטקסט רץ של מחשבה ומוסר, מתאים בעיקר לספרי קודש מסורתיים ושערים.'},
  {id:'David',he:'דוד (David)',commercial:['David','DavidMF','Guttman David'],freeLocal:['David CLM'],freeWeb:['David Libre'],bestFor:'avoid_body',role:'מוכר כברירת המחדל של Word ולכן נוטה לשדר מראה "משרדי" בספרים; עדיף לשמור לציטוטים קצרים או לקונטרסים ולהעדיף פרנקריהל/הדסה/נרקיסים לספר מוסר והגות.'},
  {id:'Miriam',he:'מרים (Miriam)',commercial:['Miriam','MiriamMF','Guttman Miryam'],freeLocal:['Miriam CLM'],freeWeb:['Miriam Libre'],bestFor:'head',role:'אות סריף-קווית נקייה לתוויות, תתי-כותרות והערות קצרות.'},
  {id:'Guttman Rashi',he:'כתב רש"י (Guttman Rashi)',commercial:['Guttman Rashi','Rashi'],freeLocal:['Rashi'],freeWeb:['Noto Rashi Hebrew'],bestFor:'rashi',role:'לסוגריים, מראי מקומות והדגשה שנייה (Ctrl+I).'},
  {id:'Frank Ruhl Libre',he:'פרנק ריהל ליברה (Frank Ruhl Libre)',commercial:['Frank Ruhl Libre'],freeLocal:['Frank Ruhl Libre','Frank Ruehl CLM'],freeWeb:['Frank Ruhl Libre'],bestFor:'body',role:'גרסה חופשית ומדויקת של פרנקריהל הקלאסי — אידיאלית לטקסט רץ בספרי קודש ועיון.'},
  {id:'David Libre',he:'דוד ליברה (David Libre)',commercial:['David Libre'],freeLocal:['David Libre','David CLM'],freeWeb:['David Libre'],bestFor:'both',role:'גרסה ספרותית חופשית של גופן דוד — חדה ונקייה במיוחד לקונטרסים דו-טוריים ושו״ת.'},
  {id:'Noto Serif Hebrew',he:'נוטו סריף עברי (Noto Serif Hebrew)',commercial:['Noto Serif Hebrew'],freeLocal:['Noto Serif Hebrew'],freeWeb:['Noto Serif Hebrew'],bestFor:'both',role:'אות סריף תורנית-מודרנית עשירה במשקלים ותומכת בניקוד מלא — מתאימה לגוף הספר ולכותרות.'},
  {id:'Noto Rashi Hebrew',he:'כתב רש״י חופשי (Noto Rashi Hebrew)',commercial:['Noto Rashi Hebrew'],freeLocal:['Noto Rashi Hebrew'],freeWeb:['Noto Rashi Hebrew'],bestFor:'rashi',role:'כתב רש״י חופשי ברור ומאוזן להערות, ביאורים, מראי מקומות ופירוש משני.'},
  {id:'Cardo',he:'קארדו (Cardo — תורני-מחקרי)',commercial:['Cardo'],freeLocal:['Cardo'],freeWeb:['Cardo'],bestFor:'body',role:'אות תורנית-מחקרית קלאסית עם תמיכה עשירה בניקוד ופיסוק — מצוינת לספרי מדרש, תנ״ך, ביאורים ופירושים.'},
  {id:'Suez One',he:'סואץ (Suez One — כותרות ושערים)',commercial:['Suez One'],freeLocal:['Suez One'],freeWeb:['Suez One'],bestFor:'head',role:'אות כותרות ושערים עבה, בולטת ומסורתית במראה דפוס קודש מרשים לשערים וכותרות 1.'},
  {id:'Bellefair',he:'בלפייר (Bellefair — ליוורנו ספרדי)',commercial:['Bellefair'],freeLocal:['Bellefair'],freeWeb:['Bellefair'],bestFor:'both',role:'אות ספרדית-אצילית בסגנון ליוורנו לפיוטים, הקדמות, שערים, דרשות וקטעי פתיחה חגיגיים.'},
  {id:'Karantina',he:'קרנטינה (Karantina — שערים צרים)',commercial:['Karantina'],freeLocal:['Karantina'],freeWeb:['Karantina'],bestFor:'head',role:'אות כותרות צרה וגבוהה בסגנון דפוס מסורתי לשערי ספרים, כותרות חלק ועמודי הנצחה.'},
  {id:'Alef',he:'אלף (Alef — הערות ומפתחות)',commercial:['Alef'],freeLocal:['Alef'],freeWeb:['Alef'],bestFor:'body',role:'אות עברית נקייה, קריאה ומאוזנת במיוחד להערות שוליים צפופות, מפתחות עניינים ואינדקסים.'},
  {id:'Bona Nova',he:'בונה נובה (Bona Nova — סריף קלאסי)',commercial:['Bona Nova'],freeLocal:['Bona Nova'],freeWeb:['Bona Nova'],bestFor:'body',role:'אות סריף קלאסית אצילית וחדה — מתאימה במיוחד לספרי עיון, פירושים, מדרשים וביאורים ארוכים.'},
  {id:'Bona Nova SC',he:'בונה נובה כותרות (Bona Nova SC)',commercial:['Bona Nova SC'],freeLocal:['Bona Nova SC'],freeWeb:['Bona Nova SC'],bestFor:'head',role:'גרסת כותרות מהודרת וחגיגית לשערי ספרים, עמודי הקדשה והנצחה וכותרות סימנים.'},
  {id:'Tinos',he:'טינוס (Tinos — ביאורים וחבורות)',commercial:['Tinos'],freeLocal:['Tinos'],freeWeb:['Tinos'],bestFor:'body',role:'אות סריף חדה ומדויקת המשתלבת מצוין בספרי חבורות, שיעורים, שו״ת והערות שוליים.'},
  {id:'Miriam Libre',he:'מרים ליברה (Miriam Libre)',commercial:['Miriam Libre'],freeLocal:['Miriam CLM','Miriam Libre'],freeWeb:['Miriam Libre'],bestFor:'both',role:'אות עברית צלולה ומסודרת לכותרות משנה, מראי מקומות, טבלאות והערות שוליים.'},
  {id:'Secular One',he:'סקולר (Secular One — כותרות עבות)',commercial:['Secular One'],freeLocal:['Secular One'],freeWeb:['Secular One'],bestFor:'head',role:'אות כותרות מודגשת ובולטת במיוחד לשערי קונטרסים, כותרות חלק ומדורי שו״ת.'},
  {id:'IBM Plex Sans Hebrew',he:'IBM פלקס עברי (IBM Plex Sans Hebrew)',commercial:['IBM Plex Sans Hebrew'],freeLocal:['IBM Plex Sans Hebrew'],freeWeb:['IBM Plex Sans Hebrew'],bestFor:'body',role:'אות מדויקת ומקצועית במיוחד להלכה למעשה, טבלאות השוואה, פסקי דין ומפתחות.'},
  {id:'Noto Sans Hebrew',he:'נוטו סנס עברי (Noto Sans Hebrew)',commercial:['Noto Sans Hebrew'],freeLocal:['Noto Sans Hebrew'],freeWeb:['Noto Sans Hebrew'],bestFor:'body',role:'אות עברית צלולה עם תמיכה מלאה בניקוד וטעמים — מצוינת להערות שוליים וכותרות רצות.'},
  {id:'Assistant',he:'אסיסטנט (Assistant — הערות ומראי מקומות)',commercial:['Assistant'],freeLocal:['Assistant'],freeWeb:['Assistant'],bestFor:'body',role:'אות מודרנית צפופה וקריאה במיוחד להערות שוליים מרובות, מראי מקומות ותוכן עניינים.'},
  {id:'Heebo',he:'היבו (Heebo — כותרות רצות והערות)',commercial:['Heebo'],freeLocal:['Heebo'],freeWeb:['Heebo'],bestFor:'both',role:'אות עברית ברורה ומאוזנת לכותרות עליונות רצות, מספרי עמודים והערות שוליים.'},
  {id:'Rubik',he:'רוביק (Rubik — חוברות ומדריכים)',commercial:['Rubik'],freeLocal:['Rubik'],freeWeb:['Rubik'],bestFor:'both',role:'אות נקייה ונעימה לקריאה המתאימה לחוברות לימוד, מדריכי הלכה וכותרות משנה.'},
  {id:'Lunasima',he:'לונסימה (Lunasima — ביאורים נקיים)',commercial:['Lunasima'],freeLocal:['Lunasima'],freeWeb:['Lunasima'],bestFor:'body',role:'אות עברית אלגנטית, אחידה ונוחה לקריאה ממושכת בביאורים, הערות וקונטרסים.'},
  {id:'Solitreo',he:'סוליטריאו (Solitreo — חצי קולמוס ספרדי)',commercial:['Solitreo'],freeLocal:['Solitreo'],freeWeb:['Solitreo'],bestFor:'head',role:'כתב יד ספרדי-מסורתי («חצי קולמוס») המוסיף הדר היסטורי להקדשות, פתיחות וציטוטים.'},
  {id:'Varela Round',he:'וארלה עגול (Varela Round — עלונים ונוער)',commercial:['Varela Round'],freeLocal:['Varela Round'],freeWeb:['Varela Round'],bestFor:'both',role:'אות רכה, עגולה וברורה במיוחד לעלוני שבת, חוברות שאלות ותשובות ולימוד לנוער.'},
  {id:'Arimo',he:'ארימו (Arimo — טבלאות ומפתחות)',commercial:['Arimo'],freeLocal:['Arimo'],freeWeb:['Arimo'],bestFor:'body',role:'אות עברית חדה ונייטרלית לטבלאות הלכתיות, לוחות זמנים, מפתחות ואינדקסים.'},
  {id:'Open Sans',he:'אופן סנס (Open Sans — הערות ומבואות)',commercial:['Open Sans'],freeLocal:['Open Sans'],freeWeb:['Open Sans'],bestFor:'body',role:'אות קריאה ונוחה במיוחד להערות ארוכות, מבואות, הקדמות ונספחים.'},
  {id:'Playpen Sans Hebrew',he:'פלייפן כתב יד (Playpen Sans Hebrew)',commercial:['Playpen Sans Hebrew'],freeLocal:['Playpen Sans Hebrew'],freeWeb:['Playpen Sans Hebrew'],bestFor:'head',role:'כתב יד עברי חינני וברור לחוברות לילדים, עלוני נוער ודפי עבודה.'},
  {id:'Cousine',he:'קוזין מונוספייס (Cousine)',commercial:['Cousine'],freeLocal:['Cousine'],freeWeb:['Cousine'],bestFor:'body',role:'גופן ברוחב אחיד (Monospace) לטבלאות מדויקות, לוחות זמנים, קוד ומפתחות.'},
  {id:'Rubik Doodle Shadow',he:'רוביק דודל צל (Rubik Doodle Shadow)',commercial:['Rubik Doodle Shadow'],freeLocal:['Rubik Doodle Shadow'],freeWeb:['Rubik Doodle Shadow'],bestFor:'head',role:'גופן ראווה מצויר עם הצללה לכותרות חגיגיות, כרזות ושערי עלונים.'},
  {id:'Rubik Vinyl',he:'רוביק ויניל (Rubik Vinyl)',commercial:['Rubik Vinyl'],freeLocal:['Rubik Vinyl'],freeWeb:['Rubik Vinyl'],bestFor:'head',role:'גופן ראווה קווי ובולט לשערים מודרניים, חוברות וכותרות נוער.'},
  {id:'Rubik Bubbles',he:'רוביק בועות (Rubik Bubbles)',commercial:['Rubik Bubbles'],freeLocal:['Rubik Bubbles'],freeWeb:['Rubik Bubbles'],bestFor:'head',role:'גופן עגול ומשחקי במיוחד לחוברות ילדים, פעילויות ועלוני חגים.'},
  {id:'Fredoka',he:'פרדוקה (Fredoka)',commercial:['Fredoka'],freeLocal:['Fredoka'],freeWeb:['Fredoka'],bestFor:'both',role:'אות עגולה, ידידותית ועשירה במשקלים לחוברות חינוכיות ועלוני שבת.'},
  {id:'Amatic SC',he:'אמטיק (Amatic SC)',commercial:['Amatic SC'],freeLocal:['Amatic SC'],freeWeb:['Amatic SC'],bestFor:'head',role:'כתב יד גבוה וצר בסגנון ידני להקדשות קלילות, ציטוטים ושערי חוברות.'},
  {id:'M PLUS Rounded 1c',he:'M פלוס עגול (M PLUS Rounded 1c)',commercial:['M PLUS Rounded 1c'],freeLocal:['M PLUS Rounded 1c'],freeWeb:['M PLUS Rounded 1c'],bestFor:'both',role:'אות סנס עגולה ומאוזנת היטב המתאימה למדריכים, שאלות ותשובות ועלונים.'}
];
const FREE_SUB={'FrankRuehl':['Frank Ruehl CLM','Frank Ruhl Libre'],'Frank Ruehl CLM':['Frank Ruhl Libre'],'David':['David CLM','David Libre'],'Miriam':['Miriam CLM','Miriam Libre'],'Hadassah Friedlaender':['Hadasim CLM','Noto Serif Hebrew'],'Hadassah':['Hadasim CLM','Noto Serif Hebrew'],'Narkisim':['Tinos','Liberation Serif','Noto Serif Hebrew'],'Livorno':['Frank Ruehl CLM','Frank Ruhl Libre','Noto Serif Hebrew'],'Shofar':['Shofar CLM','Noto Serif Hebrew'],'Keter YG':['Ezra SIL','SBL Hebrew','Noto Serif Hebrew'],'Guttman Mantova':['Frank Ruehl CLM','Frank Ruhl Libre'],'Guttman Keren':['Frank Ruhl Libre'],'Guttman Aram':['Frank Ruhl Libre'],'Guttman Vilna':['Frank Ruehl CLM','Frank Ruhl Libre'],'Guttman Rashi':['Noto Rashi Hebrew']};
const GSUB=new Set(['Frank Ruhl Libre','David Libre','Miriam Libre','Noto Serif Hebrew','Noto Rashi Hebrew','Tinos','Bellefair','Suez One','Cardo','Karantina','Alef','Secular One','Assistant','Heebo','Rubik','Bona Nova','Bona Nova SC','IBM Plex Sans Hebrew','Noto Sans Hebrew','Lunasima','Solitreo','Varela Round','Arimo','Open Sans','Playpen Sans Hebrew','Cousine','Rubik Doodle Shadow','Rubik Vinyl','Rubik Bubbles','Fredoka','Amatic SC','M PLUS Rounded 1c']),_hfc={},_autoG={};
function clearFontCache(){for(const k in _hfc)delete _hfc[k]}
function hasFontC(n){if(!n)return false;if(n in _hfc&&_hfc[n])return true;const ok=LOCAL_FONTS_SET.has(n.toLowerCase())||hasFont(n);_hfc[n]=ok;return ok}
function isWebFontLoaded(n){try{if(!document.fonts)return false;const low=n.toLowerCase();for(const ff of document.fonts){if(ff.status==='loaded'&&ff.family.replace(/["']/g,'').trim().toLowerCase()===low)return true}}catch(e){}return false}
function fontStatus(n){if(!n)return{ok:false,kind:'none'};const low=n.toLowerCase(),inLocal=LOCAL_FONTS_SET.has(low),inWeb=isWebFontLoaded(n),measured=hasFontC(n);
  if(inLocal||(measured&&!GSUB.has(n)))return{ok:true,kind:'local'};
  if(inWeb||(measured&&GSUB.has(n)))return{ok:true,kind:'web'};
  return{ok:false,kind:'none'}}
function catalogItem(n){const low=String(n||'').toLowerCase();return FONT_CATALOG.find(it=>it.id.toLowerCase()===low||it.commercial.some(x=>x.toLowerCase()===low)||it.freeLocal.some(x=>x.toLowerCase()===low))}
function resolveFontInfo(n){const item=catalogItem(n);
  if(!item){const subs=FREE_SUB[n]||[],st=fontStatus(n),subHit=subs.find(x=>fontStatus(x).ok)||'';return{item:null,activeName:st.ok?n:(subHit||subs[0]||n),tier:st.ok?(GSUB.has(n)?'web':'commercial'):(subHit?(GSUB.has(subHit)?'web':'free-local'):'fallback'),readable:st.ok||!!subHit,chain:[n,...subs]}}
  const commHit=item.commercial.find(x=>fontStatus(x).ok);
  const localHit=item.freeLocal.find(x=>fontStatus(x).ok);
  const webHit=item.freeWeb.find(x=>fontStatus(x).ok);
  const chain=[...new Set([n,...item.commercial,...item.freeLocal,...item.freeWeb])];
  if(commHit)return{item,activeName:commHit,tier:'commercial',readable:true,chain};
  if(localHit)return{item,activeName:localHit,tier:'free-local',readable:true,chain};
  if(webHit)return{item,activeName:webHit,tier:'web',readable:true,chain};
  return{item,activeName:item.freeWeb[0]||item.freeLocal[0]||n,tier:'none',readable:false,chain}}
function pickPrefFont(candidates){const list=Array.isArray(candidates)?candidates:[candidates];
  for(const cand of list){const item=catalogItem(cand);const checks=item?item.commercial:[cand];const hit=checks.find(x=>fontStatus(x).kind==='local');if(hit)return hit}
  for(const cand of list){const item=catalogItem(cand);if(item){const hit=item.freeLocal.find(x=>fontStatus(x).kind==='local');if(hit)return hit}}
  return list[0]||'FrankRuehl'}
function stack(v){v=v||'s:FrankRuehl';const n=clnN(v.slice(2))||'FrankRuehl',info=resolveFontInfo(n);
  if(info.tier!=='commercial'&&info.tier!=='free-local'&&(typeof navigator==='undefined'||navigator.onLine!==false)){const webs=info.item?info.item.freeWeb:(FREE_SUB[n]||[]);webs.forEach(x=>{if(GSUB.has(x)&&!_autoG[x]){_autoG[x]=1;try{ensureG(x)}catch(e){}}})}
  return info.chain.map(x=>'"'+x+'"').join(',')+',serif'}
let FT;function fmsg(t,isErr){const m=$('fmsg');if(!m)return;m.textContent=t;m.classList.toggle('err',!!isErr);clearTimeout(FT);FT=setTimeout(()=>{m.textContent='';m.classList.remove('err')},isErr?14000:9000)}
function stackFor(r){return stack(S.fo[r]||(r==='cv'||r==='ded'||r==='cred'?S.fo.head:''))}
function normHeadFrame(v){return v==='double'?'double':(v==='single'||v===true)?'single':''}
function migrateHeadingFrames(o,checkPill){if(!o||typeof o!=='object')return o;[['tst','ht','htFrame'],['sbs','hb','hbFrame'],['chs','hc','hcFrame']].forEach(([fk,bk,frk])=>{const f=o[fk];if(f==='box'){o[fk]='';if(!o[bk])o[bk]='plain';o[frk]='single'}else if(f==='dbox'){o[fk]='';if(!o[bk])o[bk]='plain';o[frk]='double'}else if(checkPill&&(f==='pill'||f==='pill2')&&o[frk]===undefined){o[frk]='single'}if(o[frk]!==undefined)o[frk]=normHeadFrame(o[frk])});return o}
function applyLook(){applyV9();migrateHeadingFrames(S,false);
  if(S.h1Banner==='banner'&&!S.tst)S.tst='banner';
  if(S.h2Banner==='banner'&&!S.sbs)S.sbs='banner';
  if(S.h3Banner==='banner'&&!S.chs)S.chs='banner';
  const b=document.body,d=b.dataset,st=b.style;d.hs=S.hs||'rh';d.hc=S.hc||'dots';d.ht=S.ht||'bold';d.hb=S.hb||'pill';d.ta=S.ta||'justify';d.cols=S.cols||1;d.cv=S.cvs||'ring';
  if(S.htFrame)d.htFrame=S.htFrame;else delete d.htFrame;
  if(S.hbFrame)d.hbFrame=S.hbFrame;else delete d.hbFrame;
  if(S.hcFrame)d.hcFrame=S.hcFrame;else delete d.hcFrame;
  {const effInd=S.ind===false?0:(+S.indv>0?+S.indv:14);st.setProperty('--ind',effInd+'pt');st.setProperty('--indv',(+S.indv>0?+S.indv:effInd)+'pt')}st.setProperty('--cmt',(S.cmt??6)+'pt');st.setProperty('--cmb',(S.cmb??8)+'pt');st.setProperty('--tmt',(S.tmt??12)+'pt');st.setProperty('--tmb',(S.tmb??8)+'pt');st.setProperty('--smt',(S.smt??8)+'pt');st.setProperty('--smb',(S.smb??8)+'pt');
  st.setProperty('--bf',stack(S.fo.body));st.setProperty('--bfb',stack(S.fo.body));st.setProperty('--fh',stack(S.fo.head));st.setProperty('--fn',stack(S.fo.hdr));st.setProperty('--fcv',S.fo.cv?stack(S.fo.cv):'');st.setProperty('--fded',stack(S.fo.ded||S.fo.head));st.setProperty('--fcred',stack(S.fo.cred||S.fo.head));b.classList.toggle('has-fcv',!!S.fo.cv);st.setProperty('--bfb2',stack(S.fo.em));st.setProperty('--bfi',(S.fo.em&&S.fo.em!==DEFFO.em)?stack(S.fo.em):'inherit');
  ['1','2','3'].forEach(n=>{
    const fVal=S.fo&&S.fo['h'+n];
    if(fVal)st.setProperty('--fh'+n,stack(fVal));else st.removeProperty('--fh'+n);
    b.classList.toggle('has-fh'+n,!!fVal);
    const colVal=S['h'+n+'Color']||(S.themeExtra&&S.themeExtra['h'+n+'Color'])||'';
    if(colVal)st.setProperty('--h'+n+'-col',colVal);else st.removeProperty('--h'+n+'-col');
    b.classList.toggle('has-h'+n+'-col',!!colVal);
    const szRaw=S['h'+n+'Size']!==undefined&&S['h'+n+'Size']!==''&&S['h'+n+'Size']!==null?S['h'+n+'Size']:(S.themeExtra&&S.themeExtra['h'+n+'Size']);
    const szNum=parseFloat(szRaw);
    const hasSz=Number.isFinite(szNum)&&szNum>0;
    if(hasSz)st.setProperty('--h'+n+'-sz',szNum+'pt');else st.removeProperty('--h'+n+'-sz');
    b.classList.toggle('has-h'+n+'-sz',hasSz);
    const bnScRaw=parseFloat(S['h'+n+'BannerScale']);
    const bnScPct=Number.isFinite(bnScRaw)?Math.max(50,Math.min(150,bnScRaw)):100;
    st.setProperty('--h'+n+'-bn-scale',(bnScPct/100).toFixed(3));
  });
  st.setProperty('--bs',(+S.bs||11.333)+'pt');st.setProperty('--bl',(+S.bl||17)+'pt');st.setProperty('--ta',S.ta||'justify');
  [['a','fnRef'],['b','fnbRef']].forEach(([sys,pre])=>{
    const pos=['sup','sub','inline'].includes(S[pre+'Pos'])?S[pre+'Pos']:'sup';
    d[sys==='a'?'fnrefAPos':'fnrefBPos']=pos;
    const fRaw=String(S[pre+'Font']||'').replace(/^s:/,'').trim();
    if(fRaw)st.setProperty('--fnref-'+sys+'-font',stack('s:'+fRaw));else st.removeProperty('--fnref-'+sys+'-font');
    const szRaw=parseFloat(S[pre+'Sz']);
    const szVal=Number.isFinite(szRaw)?Math.max(5,Math.min(18,szRaw)):8;
    st.setProperty('--fnref-'+sys+'-sz',szVal+'pt');
    st.setProperty('--fnref-'+sys+'-wt',S[pre+'Bold']?'700':'400');
    const colRaw=String(S[pre+'Color']||'').trim();
    if(colRaw&&/^#[0-9a-f]{3,8}$/i.test(colRaw))st.setProperty('--fnref-'+sys+'-col',colRaw);else st.removeProperty('--fnref-'+sys+'-col');
  });
  if(typeof window.getEffectiveFnHeadCfg==='function'){
    [[false,'fha'],[true,'fhb']].forEach(([isB,pref])=>{
      [1,2,3].forEach(lv=>{
        const cfg=window.getEffectiveFnHeadCfg(isB,lv);
        if(cfg.font)st.setProperty('--'+pref+'-h'+lv+'-font',stack('s:'+cfg.font));else st.removeProperty('--'+pref+'-h'+lv+'-font');
        if(cfg.hasExplicitSz)st.setProperty('--'+pref+'-h'+lv+'-sz',cfg.sz+'pt');else st.removeProperty('--'+pref+'-h'+lv+'-sz');
        st.setProperty('--'+pref+'-h'+lv+'-wt',cfg.bold?'700':'400');
        if(cfg.color)st.setProperty('--'+pref+'-h'+lv+'-col',cfg.color);else st.removeProperty('--'+pref+'-h'+lv+'-col');
        st.setProperty('--'+pref+'-h'+lv+'-al',cfg.align);
        st.setProperty('--'+pref+'-h'+lv+'-mt',cfg.mt+'pt');
        st.setProperty('--'+pref+'-h'+lv+'-mb',cfg.mb+'pt');
        if(lv===1){
          if(cfg.deco){st.setProperty('--'+pref+'-h1-deco',JSON.stringify(' '+cfg.deco+' '));b.classList.add('has-'+pref+'-deco')}
          else{st.removeProperty('--'+pref+'-h1-deco');b.classList.remove('has-'+pref+'-deco')}
        }
      });
    });
  }
  d.fwValign=['top','middle','bottom'].includes(S.fwValign)?S.fwValign:'top';
  {const voff=parseFloat(S.fwVoff);st.setProperty('--fw-voff',(Number.isFinite(voff)?Math.max(-20,Math.min(20,voff)):0)+'pt')}
  b.classList.toggle('has-fwsz',+S.fwsz>0);
  {const pmtRaw=S.pmt,hasPmt=pmtRaw!==null&&pmtRaw!==undefined&&pmtRaw!==''&&Number.isFinite(parseFloat(pmtRaw));if(hasPmt)st.setProperty('--pmt',Math.max(0,Math.min(80,parseFloat(pmtRaw)))+'pt');else st.removeProperty('--pmt');b.classList.toggle('has-pmt',hasPmt);const pmbRaw=S.pmb,hasPmb=pmbRaw!==null&&pmbRaw!==undefined&&pmbRaw!==''&&Number.isFinite(parseFloat(pmbRaw));if(hasPmb)st.setProperty('--pmb',Math.max(0,Math.min(80,parseFloat(pmbRaw)))+'pt');else st.removeProperty('--pmb');b.classList.toggle('has-pmb',hasPmb);const lspNum=parseFloat(S.lsp),hasLsp=Number.isFinite(lspNum)&&Math.abs(lspNum)>0.0001;if(hasLsp)st.setProperty('--lsp',Math.max(-0.1,Math.min(0.2,lspNum))+'em');else st.removeProperty('--lsp');b.classList.toggle('has-lsp',hasLsp)}
  const M=marg();st.setProperty('--mr',M.r+'pt');st.setProperty('--ml',M.l+'pt');st.setProperty('--tw',M.w+'pt');st.setProperty('--ct',M.t+'pt');st.setProperty('--ht',hdrTop()+'pt');st.setProperty('--lgd',lgShift()+'pt');st.setProperty('--ch',M.h+'pt');st.setProperty('--wsp',(+S.wsp||0)+'em');st.setProperty('--cg',M.cg+'pt');st.setProperty('--fb',Math.max(10,(M.b0!==undefined?M.b0:M.b)-43.6)+'pt');
  b.classList.toggle('rh-nl',S.hrl==='none');b.classList.toggle('fwb-on',!!S.fwb);const qst=['bar','italic','both'].includes(S.qst)?S.qst:'bar';b.classList.toggle('q-italic',qst==='italic');b.classList.toggle('q-both',qst==='both');[['oc','orn-c'],['op','orn-p'],['ot','orn-t'],['oe','orn-e']].forEach(([k,c])=>b.classList.toggle(c,!!S[k]));b.classList.remove('orn-h');if(S.tst||S.sbs||S.chs)b.classList.remove('orn-t');b.classList.toggle('h3-tight',!!S.h3t);[...b.classList].filter(c=>/^(tt|ss|ch)-/.test(c)).forEach(c=>b.classList.remove(c));if(S.tst&&/^[a-z0-9_-]+$/.test(S.tst))b.classList.add('tt-'+S.tst);if(S.chs&&/^[a-z0-9_-]+$/.test(S.chs))b.classList.add('ch-'+S.chs);if(S.sbs&&/^[a-z0-9_-]+$/.test(S.sbs))b.classList.add('ss-'+S.sbs);b.classList.toggle('fn-l',S.fnst==='lbl');
  [['mt','t'],['mb','b'],['mr','r'],['ml','l']].forEach(([k,x])=>{const e=$(k);if(e)e.placeholder=String(M.d[x])});{const g=hdrGeo();$('hto').placeholder=String(g.top);$('hgap').placeholder=String(Math.round((M.d.t-g.top-g.h)*10)/10)}
  document.body.classList.toggle('bw-bold',S.bw==='700');document.body.classList.toggle('multi-preview',!!S.multi);$('ucss').textContent=S.css||'';updFontPrev()}
function updFontPrev(){ROLES.forEach(([r])=>{const e=$('fp_'+r);if(e){e.style.fontFamily=stackFor(r);e.style.fontWeight=r==='body'?'400':'700'}})}
function buildFonts(){const o=(v,l)=>`<option value="${esc(v)}">${esc(l)}</option>`;
  S.cf=(S.cf||[]).filter(f=>f&&clnN(f.n)).map(f=>f.k==='f'&&f.d?({k:'f',n:clnN(f.n),w:f.w==='700'?'700':'400',d:f.d}):({k:f.k==='g'?'g':'s',n:clnN(f.n)}));regCF();
  const sys=[...new Set(['FrankRuehl','Frank Ruehl CLM','Hadassah Friedlaender','Hadasim CLM','Narkisim','Livorno','Shofar','Keter YG','Guttman Mantova','Guttman Keren','Guttman Rashi','Guttman Aram','Arial',...SYSF])];
  const opts=(S.cf.length?'<optgroup label="הגופנים שהוספת">'+[...new Set(S.cf.map(f=>f.n))].map(n=>o('s:'+n,n)).join('')+'</optgroup>':'')
   +'<optgroup label="'+(SYSALL?'כל גופני המחשב':'גופני המחשב שזוהו ומומלצים')+'">'+sys.map(n=>o('s:'+n,n)).join('')+'</optgroup>';
  const host=$('fontRoles');if(!$('fo_body'))host.innerHTML=ROLES.map(([r,l])=>`<div class="fr"><label class="f">${l}<select id="fo_${r}"></select></label><div class="fprev" id="fp_${r}">אבגד הוז חטי · כותרת 1 · 123 · Abc</div></div>`).join('');
  ROLES.forEach(([r])=>{const s=$('fo_'+r);s.innerHTML=(['cv','ded','cred'].includes(r)?'<option value="">כמו גופן הכותרות</option>':'')+opts;const v=S.fo[r]??DEFFO[r];s.value=v;if(s.value!==v){s.insertAdjacentHTML('beforeend','<optgroup label="אחר">'+o(v,v.slice(2))+'</optgroup>');s.value=v}
    s.onchange=()=>{S.fo[r]=s.value;if(r==='cv'&&$('cvfont'))$('cvfont').value=s.value;updFontPrev();sched()}});
  const c2=$('cvfont');if(c2){const cv=S.fo.cv||'';c2.innerHTML='<option value="">כמו גופן הכותרות</option>'+opts;c2.value=cv;if(c2.value!==cv){c2.insertAdjacentHTML('beforeend','<optgroup label="אחר">'+o(cv,cv.slice(2))+'</optgroup>');c2.value=cv}c2.onchange=()=>{S.fo.cv=c2.value;const a=$('fo_cv');if(a)a.value=c2.value;updFontPrev();sched()}}
  const pf=$('palFont');if(pf){pf.innerHTML=`<option value="" disabled selected hidden>גופן הטקסט</option>`+opts;pf.value=S.fo.body||DEFFO.body;pf.onchange=()=>{S.fo.body=pf.value;$('cfont').value=pf.value;updFontPrev();sched()}}
  $('fdl').innerHTML=sys.map(n=>`<option value="${esc(n)}">`).join('');const xf=$('xfont');if(xf){xf.innerHTML='<option value="">גופן אחר…</option>'+opts;xf.value=''}updFontPrev();syncCT();try{window.refreshRshFontSelect&&window.refreshRshFontSelect()}catch(e){}try{window.refreshFnRefFontSelects&&window.refreshFnRefFontSelects()}catch(e){}try{window.refreshFnHeadFontSelects&&window.refreshFnHeadFontSelects()}catch(e){}}
function addFont(){const n=clnN($('fadd').value);if(!n)return fmsg('הקלידו קודם את שם הגופן',true);
  const installed=hasFont(n)||(typeof LOCAL_FONTS_SET!=='undefined'&&LOCAL_FONTS_SET.has(n.toLowerCase()))||(S.cf||[]).some(f=>f.n.toLowerCase()===n.toLowerCase());
  if(!installed){const msg='לא ניתן להוסיף את «'+n+'»: הגופן לא מותקן במחשב. התקינו אותו במערכת או העלו קובץ גופן (TTF / OTF / WOFF / WOFF2 / TTC).';fmsg(msg,true);say(msg);return}
  if(!S.cf.some(f=>f.n===n))S.cf.push({k:'s',n});
  const t=$('fapply').value;if(t)S.fo[t]='s:'+n;
  fmsg('«'+n+'» נמצא במחשב ונוסף בהצלחה.');
  $('fadd').value='';buildFonts();render();sched()}
async function loadAllSys(){if(!window.queryLocalFonts)return fmsg('הדפדפן הזה לא מאפשר לקרוא את רשימת הגופנים המותקנים. ב-Chrome או Edge זה זמין. אפשר גם להקליד שם גופן ידנית.');
  try{const l=await queryLocalFonts();l.forEach(f=>LOCAL_FONTS_SET.add(f.family.toLowerCase()));clearFontCache();SYSF=[...new Set([...l.map(f=>f.family),...SYSF])].sort((a,b)=>a.localeCompare(b));SYSALL=true;buildFonts();try{window.refreshFontsGal&&window.refreshFontsGal()}catch(e){}fmsg('נטענו '+SYSF.length+' משפחות גופנים מהמחשב.')}catch(e){fmsg('לא ניתנה הרשאה לקריאת הגופנים המותקנים.')}}
$('faddS').onclick=addFont;$('fall').onclick=loadAllSys;
// כל גופני המחשב בכל הרשימות: נטען אוטומטית אם ההרשאה כבר ניתנה, ואחרת בלחיצה הראשונה על רשימת גופנים
let FLOADED=false;
async function autoFonts(quiet){if(FLOADED||!window.queryLocalFonts)return;
  try{const l=await queryLocalFonts();FLOADED=true;l.forEach(f=>LOCAL_FONTS_SET.add(f.family.toLowerCase()));clearFontCache();SYSF=[...new Set([...l.map(f=>f.family),...SYSF])].sort((a,b)=>a.localeCompare(b));SYSALL=true;buildFonts();try{window.refreshFontsGal&&window.refreshFontsGal()}catch(e){}if(!quiet)fmsg('נטענו '+SYSF.length+' משפחות גופנים מהמחשב. פתחו שוב את רשימת הגופנים.')}
  catch(e){if(!quiet)fmsg('לא ניתנה הרשאה לקריאת גופני המחשב. אפשר להקליד שם גופן ידנית.')}}
document.addEventListener('pointerdown',e=>{if(!FLOADED&&e.target.closest&&e.target.closest('#fontRoles select,#fadd'))autoFonts(false)},true);
try{navigator.permissions&&navigator.permissions.query({name:'local-fonts'}).then(p=>{if(p.state==='granted')autoFonts(true)}).catch(()=>{})}catch(e){}

// ---- החרגה: גופן וגודל שונים לטקסט מסומן (או לכל הפסקה / שורת השער אם לא סומן טקסט)
let LASTR=null,PIN=null;
document.addEventListener('selectionchange',()=>{const g=getSelection();if(!g.rangeCount)return;const r=g.getRangeAt(0),anc=r.commonAncestorContainer,el=anc&&(anc.nodeType===1?anc:anc.parentElement);
  const cvEl=el&&el.closest&&el.closest('#pages [data-cv]'),pgCv=el&&el.closest&&el.closest('#pages .page.cvc,#pages .page.cvr');
  if(cvEl||(pgCv&&!r.collapsed)){CV_EL=cvEl||(r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentElement).closest('#pages [data-cv]');CV_RANGE=r.cloneRange();syncCT();return}
  if(el&&el.closest&&el.closest('#pages .mc')){CV_EL=null;CV_RANGE=null}
  if(ed.contains(anc)){LASTR=r.cloneRange();CV_EL=null;CV_RANGE=null}});
function restoreSel(){const g=getSelection(),inTb=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#cfont,#cbs,#xfont,#xsize');
  if(PIN&&ed.contains(PIN.commonAncestorContainer)){if(!inTb)ed.focus({preventScroll:true});g.removeAllRanges();g.addRange(PIN.cloneRange());return true}
  if(g.rangeCount&&ed.contains(g.getRangeAt(0).commonAncestorContainer))return true;
  if(!LASTR)return false;if(!inTb)ed.focus({preventScroll:true});g.removeAllRanges();g.addRange(LASTR);return true}
function unwrapEl(s){while(s.firstChild)s.parentNode.insertBefore(s.firstChild,s);s.remove()}
function applySpanToRange(b,R,whole,f,z){
  const r=document.createRange();
  if(whole)r.selectNodeContents(b);else{
    if(b.contains(R.startContainer))r.setStart(R.startContainer,R.startOffset);else r.setStart(b,0);
    if(b.contains(R.endContainer))r.setEnd(R.endContainer,R.endOffset);else r.setEnd(b,b.childNodes.length)}
  if(r.collapsed)return null;
  let ef=f,ez=z;
  const ancEl=r.commonAncestorContainer.nodeType===1?r.commonAncestorContainer:r.commonAncestorContainer.parentElement;
  const ancSp=ancEl&&ancEl.closest&&ancEl.closest('span[data-f],span[data-z]');
  if(ancSp&&b.contains(ancSp)){
    if(!ef&&ancSp.getAttribute('data-f'))ef=ancSp.getAttribute('data-f');
    if(!ez&&ancSp.getAttribute('data-z'))ez=parseFloat(ancSp.getAttribute('data-z'))||0;
    if(ancSp.textContent===rText(r))r.selectNode(ancSp);
  }
  const fr=r.extractContents();
  fr.querySelectorAll('span[data-f],span[data-z]').forEach(sp=>{
    if(!ef&&sp.getAttribute('data-f')&&sp.textContent===fr.textContent)ef=sp.getAttribute('data-f');
    if(!ez&&sp.getAttribute('data-z')&&sp.textContent===fr.textContent)ez=parseFloat(sp.getAttribute('data-z'))||0;
    if(ef)sp.removeAttribute('data-f');if(ez)sp.removeAttribute('data-z');
    if(!sp.getAttribute('data-f')&&!sp.getAttribute('data-z'))unwrapEl(sp);else sp.setAttribute('style',spStyle(sp.getAttribute('data-f'),sp.getAttribute('data-z')))});
  const sp=document.createElement('span');if(ef)sp.setAttribute('data-f',ef);if(ez)sp.setAttribute('data-z',ez);sp.setAttribute('style',spStyle(ef,ez));
  sp.appendChild(fr);r.insertNode(sp);return sp}
function cvExcApply(f,z){
  const pg=$('pages');if(!pg)return false;
  let R=CV_RANGE&&pg.contains(CV_RANGE.commonAncestorContainer)?CV_RANGE:null;
  const targets=[];
  if(R&&!R.collapsed){pg.querySelectorAll('[data-cv]').forEach(el=>{if(R.intersectsNode(el))targets.push(el)})}
  if(!targets.length&&CV_EL&&pg.contains(CV_EL))targets.push(CV_EL);
  if(!targets.length)return false;
  f=clnF(f);z=parseFloat(z);if(!(z>0))z=0;if(!f&&!z)return true;
  if(targets.length===1&&(targets[0].dataset.cv==='fna'||targets[0].dataset.cv==='fnb')){
    const b=targets[0],k=b.dataset.cv,idx=+(b.dataset.cvIdx||0);
    const whole=!R||R.collapsed;
    const fnPs=[...b.querySelectorAll('.fn-p')];
    const g=getSelection();
    const curR=(g&&g.rangeCount&&b.contains(g.anchorNode))?g.getRangeAt(0):R;
    let savedOff=0;
    try{
      if(curR){
        const cmp=document.createRange();cmp.selectNodeContents(b);cmp.setEnd(curR.startContainer,curR.startOffset);
        const tw=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let nd;
        while((nd=tw.nextNode())){
          if(nd.parentElement&&nd.parentElement.closest('.fnno,[contenteditable="false"]'))continue;
          if(nd===curR.startContainer){savedOff+=Math.min(curR.startOffset,nd.data.length);break}
          if(cmp.comparePoint(nd,0)>0)break;
          if(cmp.comparePoint(nd,nd.data.length)<=0)savedOff+=nd.data.length;
        }
      }
    }catch(e){}
    commit();
    if(fnPs.length){
      const hitPs=whole?(()=>{
        const anc=curR?(curR.startContainer.nodeType===1?curR.startContainer:curR.startContainer.parentElement):null;
        const p=anc&&anc.closest?anc.closest('.fn-p'):null;
        return (p&&b.contains(p))?[p]:[fnPs[0]];
      })():fnPs.filter(fp=>{try{return R.intersectsNode(fp)}catch(e){return false}});
      const usePs=hitPs.length?hitPs:[fnPs[0]];
      usePs.forEach(fp=>{
        if(whole&&z){
          fp.querySelectorAll('span[data-z]').forEach(sp=>{
            if(sp.textContent===fp.textContent){
              sp.removeAttribute('data-z');
              if(sp.getAttribute('data-f'))sp.setAttribute('style',spStyle(sp.getAttribute('data-f'),0));
              else unwrapEl(sp);
            }
          });
          const zClamp=Math.round(Math.max(4.5,Math.min(36,z))*100)/100;
          fp.setAttribute('data-z',String(zClamp));
          fp.style.fontSize=zClamp+'pt';
        }
        const needF=f;
        const needZ=(!whole&&z)?z:0;
        if(needF||needZ){
          const sr=document.createRange();
          if(whole)sr.selectNodeContents(fp);
          else{
            if(fp.contains(R.startContainer))sr.setStart(R.startContainer,R.startOffset);else sr.setStart(fp,0);
            if(fp.contains(R.endContainer))sr.setEnd(R.endContainer,R.endOffset);else sr.setEnd(fp,fp.childNodes.length);
          }
          if(!sr.collapsed)applySpanToRange(fp,sr,false,needF,needZ);
        }
      });
    }else{
      const sr=document.createRange();sr.selectNodeContents(b);
      applySpanToRange(b,sr,false,f,z);
    }
    cvSetLine(k,idx,b.innerHTML);
    commit();
    try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(e){}
    if(b.classList.contains('liveedit')){
      if(window._cancelCvEdit)window._cancelCvEdit();
      if(typeof window.renderKeepScroll==='function')window.renderKeepScroll();else render();
      if(typeof window._reopenFnCv==='function')window._reopenFnCv(k,idx,savedOff,true);
    }else{
      if(typeof window.renderKeepScroll==='function')window.renderKeepScroll();else render();
    }
    syncCT();mark();
    say('העיצוב הוחל'+(whole?' על הפסקה בהערה':' על המילים המסומנות')+'. אפשר לבטל.');return true;
  }
  commit();const made=[],whole=!R||R.collapsed;
  const subRanges=targets.map(b=>{
    const sr=document.createRange();
    if(whole)sr.selectNodeContents(b);
    else{if(b.contains(R.startContainer))sr.setStart(R.startContainer,R.startOffset);else sr.setStart(b,0);
      if(b.contains(R.endContainer))sr.setEnd(R.endContainer,R.endOffset);else sr.setEnd(b,b.childNodes.length)}
    return[b,sr]});
  subRanges.forEach(([b,sr])=>{const sp=applySpanToRange(b,sr,false,f,z);if(sp){made.push(sp);cvSetLine(b.dataset.cv,+(b.dataset.cvIdx||0),b.innerHTML)}});
  if(made.length){
    const nr=document.createRange();
    if(whole)nr.selectNodeContents(made[made.length-1]);else{nr.setStart(made[0],0);nr.setEnd(made[made.length-1],made[made.length-1].childNodes.length)}
    CV_RANGE=nr.cloneRange();
    const inTb=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#cfont,#cbs,#xfont,#xsize');
    if(!inTb){const g=getSelection();g.removeAllRanges();g.addRange(nr)}
    fitCover(targets[0].closest('.page'));
  }
  commit();try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(e){}syncCT();mark();
  say('העיצוב הוחל'+(whole?' על השורה':' על המילים המסומנות')+'. אפשר לבטל.');return true}
function excApply(f,z){
  if(((CV_EL&&document.body.contains(CV_EL))||(CV_RANGE&&$('pages').contains(CV_RANGE.commonAncestorContainer)))&&cvExcApply(f,z))return;
  if(window._flushLiveEdit)window._flushLiveEdit();
  f=clnF(f);z=parseFloat(z);if(!(z>0))z=0;if(!f&&!z)return;
  const inTb=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#cfont,#cbs,#xfont,#xsize');
  let R=null;
  if(PIN&&ed.contains(PIN.commonAncestorContainer))R=PIN.cloneRange();
  else if(restoreSel()){const g=getSelection();if(g.rangeCount)R=g.getRangeAt(0).cloneRange()}
  else if(LASTR&&ed.contains(LASTR.commonAncestorContainer))R=LASTR.cloneRange();
  const bs=(R&&ed.contains(R.commonAncestorContainer))?blocks():[];
  if(!R||!ed.contains(R.commonAncestorContainer)||!bs.length){
    commit();
    if(f){S.fo.body='s:'+f;S.fo.head='s:'+f;if($('fo_body'))$('fo_body').value='s:'+f;if($('fo_head'))$('fo_head').value='s:'+f;updFontPrev()}
    if(z){S.bs=z;S.bl=Math.round(z*1.5*10)/10;if($('bs'))$('bs').value=S.bs;if($('bl'))$('bl').value=S.bl}
    commit();render();sched();syncCT();mark();
    return say(f?'גופן הספר שונה ל-«'+f+'».':'גודל הטקסט בספר שונה ל-'+z+' נקודות.');
  }
  commit();const made=[],whole=R.collapsed;
  const subRanges=bs.map(b=>{
    const sr=document.createRange();
    if(whole)sr.selectNodeContents(b);
    else{if(b.contains(R.startContainer))sr.setStart(R.startContainer,R.startOffset);else sr.setStart(b,0);
      if(b.contains(R.endContainer))sr.setEnd(R.endContainer,R.endOffset);else sr.setEnd(b,b.childNodes.length)}
    return[b,sr]});
  subRanges.forEach(([b,sr])=>{const sp=applySpanToRange(b,sr,false,f,z);if(sp)made.push(sp)});
  if(made.length){const nr=document.createRange();if(whole){nr.selectNodeContents(made[made.length-1]);nr.collapse(false)}else{nr.setStart(made[0],0);nr.setEnd(made[made.length-1],made[made.length-1].childNodes.length)}
    LASTR=nr.cloneRange();if(PIN)PIN=nr.cloneRange();
    if(!inTb){const g=getSelection();g.removeAllRanges();g.addRange(nr)}}
  commit();render();sched();syncCT();mark();say('ההחרגה הוחלה'+(whole?' על הפסקה':bs.length>1?' על '+bs.length+' פסקאות':' על הטקסט המסומן')+'. אפשר לבטל.')}
function clearExc(){
  const pg=$('pages');
  if((CV_EL&&document.body.contains(CV_EL))||(CV_RANGE&&pg&&pg.contains(CV_RANGE.commonAncestorContainer))){
    const R=CV_RANGE&&pg.contains(CV_RANGE.commonAncestorContainer)?CV_RANGE:null,targets=[];
    if(R&&!R.collapsed)pg.querySelectorAll('[data-cv]').forEach(el=>{if(R.intersectsNode(el))targets.push(el)});
    if(!targets.length&&CV_EL&&pg.contains(CV_EL))targets.push(CV_EL);
    if(targets.length){
      commit();let n=0;
      targets.forEach(b=>{b.querySelectorAll('span[data-f],span[data-z]').forEach(sp=>{if(!R||R.collapsed||R.intersectsNode(sp)){unwrapEl(sp);n++}});if(b.dataset.cv==='fna'||b.dataset.cv==='fnb'){b.querySelectorAll('.fn-p[data-z]').forEach(fp=>{if(!R||R.collapsed||R.intersectsNode(fp)){fp.removeAttribute('data-z');fp.style.removeProperty('font-size');n++}})}cvSetLine(b.dataset.cv,+(b.dataset.cvIdx||0),b.innerHTML)});
      commit();fitCover(targets[0].closest('.page'));try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(e){}if(targets.some(b=>b.dataset.cv==='fna'||b.dataset.cv==='fnb')){if(typeof window.renderKeepScroll==='function')window.renderKeepScroll();else render()}syncCT();mark();
      return say(n?'עיצוב הגופן/גודל המיוחד בוטל.':'לא נמצאה החרגה בשורה זו.')}}
  if(window._flushLiveEdit)window._flushLiveEdit();
  if(!restoreSel()&&!LASTR)return say('סמנו טקסט או לחצו בתוך פסקה');
  const g=getSelection(),R=(g.rangeCount&&ed.contains(g.getRangeAt(0).commonAncestorContainer))?g.getRangeAt(0):LASTR,bs=blocks();
  if(!bs.length||!R)return say('סמנו טקסט או לחצו בתוך פסקה');
  commit();let n=0;bs.forEach(b=>b.querySelectorAll('span[data-f],span[data-z]').forEach(sp=>{if(R.collapsed||R.intersectsNode(sp)){unwrapEl(sp);n++}}));
  commit();render();sched();mark();say(n?'ההחרגה בוטלה.':'לא נמצאה החרגה בטקסט המסומן.')}
$('xfont').onchange=()=>{const v=$('xfont').value;if(!v)return;excApply(v.replace(/^s:/,''),0);syncCT()};
$('xsize').onchange=()=>{const v=$('xsize').value;if(!(parseFloat(v)>0))return;excApply('',v);syncCT()};
$('fadd').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addFont()}});
SYSF=[...new Set(SYSC.filter(hasFont))];
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>{clearFontCache();sched();try{window.refreshFontsGal&&window.refreshFontsGal()}catch(e){}});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{clearFontCache();try{window.refreshFontsGal&&window.refreshFontsGal()}catch(e){}});
// legacy projects: ft/hd -> per-element settings
function migrate(o){if(o.ft!==undefined&&!o.fo)o.fo=Object.assign({},DEFFO);
  if(o.fo)for(const k in o.fo){const v=String(o.fo[k]||'');o.fo[k]=v[0]==='b'||v.length<3?'s:FrankRuehl':'s:'+v.slice(2)}
  if(Array.isArray(o.cf))o.cf=o.cf.filter(f=>f&&f.n).map(f=>({k:'s',n:f.n}));
  if(o.hd!==undefined&&!o.hc){const c=o.hd==='cl';o.hc=c?'lines':'dots';o.ht='bold';o.hb=c?'under':'pill'}
  migrateHeadingFrames(o,true);
  delete o.ft;delete o.hd;return o}
function adopt(o){o=migrate(Object.assign({},o));if(o.fo)o.fo=Object.assign({},DEFFO,o.fo);
  // ברירות מחדל חדשות לאזורים מיוחדים בלבד; גופן גוף הספר והכותרות נשארים ללא שינוי.
  if(o.fo){if(!o.fo.cv||o.fo.cv==='s:FrankRuehl')o.fo.cv=DEFFO.cv;if(!o.fo.ded||o.fo.ded==='s:FrankRuehl')o.fo.ded=DEFFO.ded;if(!o.fo.cred||o.fo.cred==='s:FrankRuehl')o.fo.cred=DEFFO.cred}
  if(!Array.isArray(o.cf))delete o.cf;
  Object.assign(S,{cols:1,toc:true,tocMt:null,tocMb:null,tocMl:null,tocMr:null,psz:'b5',hr:'',hl:'',fns:{},multi:false,ind:false,indv:0,fwb:true,fwd:'1.6',qst:'bar',cmt:6,cmb:8,tmt:12,tmb:8,cvs:'white',ibr:'auto',cr:DEF_CR,cz:DEF_CZ,cv:true,pg:true,dd:true,ddn:1,wi:true,cst:'frame',pst:'frame',dt:'הקדשה',dds:'lamp',dvs:'band',fnst:'line',tst:'flo',sbs:'center',chs:'',htFrame:'',hbFrame:'',hcFrame:'',ht:'bold',hb:'plain',hc:'plain',h1b:'b',h2b:'b',h3b:'b',h1a:'c',h2a:'c',h3a:'c',mt:null,mb:null,ml:null,mr:null,hto:null,hgap:null,cg:20,oc:false,op:false,oh:false,ot:false,oe:false},o);
  S.qst=(['bar','italic','both'].includes(S.qst)?S.qst:'bar');
  S.cols=(+S.cols===2?2:1);
  if(S.ind!==false&&!(+S.indv>0))S.indv=14;
  if(o.cst===undefined&&o.oc!==undefined)S.cst=o.oc?'orn':(S.cst==='orn'?'frame':S.cst);
  if(o.pst===undefined&&o.op!==undefined)S.pst=o.op?'orn':(S.pst==='orn'?'frame':S.pst);
  S.oc=(cstOf()==='orn');S.op=(pstOf()==='orn');
  if(o.ddn===undefined)S.ddn=S.dd?1:0;else S.dd=S.ddn>0;
  if(!(S.cr&&S.cr.trim()))S.cr=DEF_CR;
  if(!(S.cz&&S.cz.trim()))S.cz=DEF_CZ;
  if(!o.cvv){S.cvs='white';S.cvv=2}if(!S.fo)S.fo=Object.assign({},DEFFO)}
// ---- init
let saved=null;try{saved=JSON.parse(localStorage.getItem('bk3'))}catch(e){}
if(saved){
  adopt(saved.S||{});ed.innerHTML=clean(saved.html);
  if(!Array.isArray(S.hk)||S.hk.length===0)S.hk=[{st:'s1',mode:'text',f:{}}];
  if(!S.pf||typeof S.pf!=='object')S.pf={on:true,t:'הקדמה',s:'',b:'<p><b>והנה</b> מלפנים בישראל רבותינו אשר ממימיהם אנו שותים ומעשינו לאורם אנו מתקנים היו תופסי ישיבה מעמידי תלמידים מתפלפלים עמהם בסוגיות הגמ׳ ומפלפול הסוגיה היו מוציאים חדשות בדרכי הפסק אשר כל המתבונן מעט בדברי רבותינו בעלי ההוראה רואה את מוצא הפסק מתוך הסוגיא והיו לאחדים בידו.</p><p><b>אומנם</b> בדורות האחרונים נתמעטו הלבבות וראו רבותינו ראשי הישיבות שאין לקבוע את לימוד הש״ס וההלכה במקום אחד מטעמים הכמוסים עמם והמובנים למתבונן. אומנם דבר ברור שלא נתכוונו שתיעשה תורה כשתי תורות תורת בעלי התלמוד ותורת בעלי הפסק מפני שכל תורה שאין לה בית אב אינה תורה ותורה שאינה מביאה לידי מעשה היא תורה עקורה ואחר שצורבא מרבנן על דעתיה יעמוד יאחז הוא גם בלימוד ההלכה הצומחת ועולה מתוך סוגית הגמרא.</p><p><b>וכן</b> ראינו לרוב הגדולים ות״ח שבדורנו שכמעט ואין לך בעל תלמוד גדול המעלים עיניו מדברי רבותינו נו״כ השו״ע בעלי ההוראה ואין לך פוסק או דיין מובהק שיסודותיו אינם תמוכים בתלמוד וכן ראיתי לכל רבותי. אך בכללות הלומדים נתמעט ונשכח הדבר קצת ונעשית תורה כשתי תורות יש הלומדים תלמוד לבדו וכשצריכים לידע הוראה אין כלי תשמישם עמם לבררה ונתמעטה מעלת תלמודם באשר אינו מביאם לידי מעשה ויש שלומדים הלכה לבדה ואינם עמלים לברר את שורשי הדברים וטעמיהם ובטור ב״י יצאו ידי חובתם.</p><p><b>ובמדומה</b> שהניתוק בין הגמ׳ להלכה נתחדד דוקא בחלק חו״מ מאחר וחלק הגמ׳ שוכלל ונתעלה בכמה מעלות ומדרגות בדורות האחרונים ואילו חלק ההלכה נשאר על כנו ולא נשתכלל כ״כ כסוגית הגמרא ועי״ז נעשה האיחוד ביניהם קשה יותר כאשר החלק האחד נתעלה ונשתכלל והחלק השני נשאר על מתכונתו.</p>',g:'החותם בברכה'};
  if(!S._vDef5){S.fo=Object.assign({},DEFFO);S.cst='frame';S.pst='frame';S.dds='lamp';S.dvs='band';S.cv=true;S.pg=true;if(S.ddn===undefined)S.ddn=S.dd?1:0;S.dd=S.ddn>0;S.wi=true;S.ht='bold';S.hb='plain';S.hc='plain';S.h1b='b';S.h2b='b';S.h3b='b';S.h1a='c';S.h2a='c';S.h3a='c';S.toc=true;S.psz='b5';S.tst='flo';S.sbs='center';S.chs='';S.htFrame='';S.hbFrame='';S.hcFrame='';S.fwb=true;S.fwd='1.6';S.ind=false;if(S.l1==='עורך'&&S.l2==='ספרים'){S.l1=S.c1='שם';S.l2=S.c2='הספר'}if(/הוראות עריכה/.test(ed.textContent))ed.innerHTML=defHTML();if(!(S.cr&&S.cr.trim()))S.cr=DEF_CR;if(!(S.cz&&S.cz.trim()))S.cz=DEF_CZ;S._frDef=1;S._crCzDef=1;S._vDef3=1;S._vDef4=1;S._vDef5=1;try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(e){}}
}else{S._frDef=1;S._crCzDef=1;S._vDef3=1;S._vDef4=1;S._vDef5=1;ed.innerHTML=defHTML()}
document.querySelectorAll('.sp[data-p=d] .grp,.sp[data-p=x] .grp,.sp[data-p=l] .grp,.sp[data-p=r] .grp').forEach(g=>{const h=g.querySelector('h3');if(!h||g.dataset.open)return;g.classList.add('fold');h.onclick=()=>g.classList.toggle('fold')});
try{if(localStorage.getItem('bkhi'))$('hello').hidden=true}catch(e){}
$('helloX').onclick=()=>{$('hello').hidden=true;try{localStorage.setItem('bkhi','1')}catch(e){}};
setUI();BASE=snapNow();
