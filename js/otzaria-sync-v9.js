// ---- אוצריא: שחזור ושמירה אוטומטית באחסון התוסף
if(OZ){
  let _lastS='',_ozDirty=false,_ozTimer=null,_ozIdle=null;
  const _ozSaveNow=async(force)=>{
    if(!force&&!_ozDirty)return;
    _ozDirty=false;
    try{
      const t=JSON.stringify({S,html:ed.innerHTML});
      if((force||t!==_lastS)&&t.length<4e6){_lastS=t;await ozCall('storage.set',{key:'project',value:t})}
    }catch(e){}
  };
  const _ozSchedule=()=>{
    _ozDirty=true;
    clearTimeout(_ozTimer);
    if(_ozIdle&&typeof cancelIdleCallback==='function'){try{cancelIdleCallback(_ozIdle)}catch(e){}}
    _ozTimer=setTimeout(()=>{
      if(typeof requestIdleCallback==='function'){
        _ozIdle=requestIdleCallback(()=>{_ozIdle=null;_ozSaveNow(false)},{timeout:2500});
      }else{_ozSaveNow(false)}
    },4000);
  };
  window._ozSyncNow=_ozSaveNow;
  window._ozMarkDirty=_ozSchedule;
  if(ed){ed.addEventListener('input',_ozSchedule);ed.addEventListener('change',_ozSchedule)}
  document.addEventListener('change',_ozSchedule,true);
  if(Otzaria&&typeof Otzaria.on==='function'){Otzaria.on('plugin.boot',async()=>{try{let has=false;try{has=!!localStorage.getItem('bk3')}catch(e){}if(!has){const d=await ozCall('storage.get',{key:'project'});const v=d&&d.success?d.data:null;if(v){const o=typeof v==='string'?JSON.parse(v):v;adopt(o.S||{});commit();ed.innerHTML=clean(o.html||'');setUI();applyLook();render();commit();const t=JSON.stringify({S,html:ed.innerHTML});_lastS=t;_ozDirty=false;try{localStorage.setItem('bk3',t)}catch(e){}}}}catch(e){}});}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')_ozSaveNow(false)});
  window.addEventListener('pagehide',()=>_ozSaveNow(false));
}

// ===================== V9: תוספות =====================
// ---- מילה ראשונה בפסקה (מודגשת)
function fwBase(p){return !!S.fwb&&!!p.classList&&(p.classList.contains('s-body')||p.classList.contains('s-quote'))}
function fwOn(p){const c=p&&p.classList;if(!c)return false;if(c.contains('nf'))return false;if(c.contains('fw'))return true;return fwBase(p)}
// המילה הראשונה מודגשת בפועל אך ורק אם נבחרה הדגשה (לא כפויה אוטומטית בגלל חלון)
function fwShown(p){return fwOn(p)}
function fwDo(p,force){
  if(!p||p.nodeType!==1||(!force&&!fwOn(p))||(force&&!fwShown(p)))return p;
  const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT,{acceptNode:n=>(n.parentElement&&n.parentElement.closest('sup.fnref'))?NodeFilter.FILTER_REJECT:(n.data.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP)});
  const n=w.nextNode();if(!n)return p;
  if(n.parentElement&&n.parentElement.closest('b,strong'))return p;
  const m=/^(\s*)(\S+)/.exec(n.data);if(!m)return p;
  const b=document.createElement('b');b.setAttribute('data-auto','1');b.textContent=m[2];
  n.data=n.data.slice(m[0].length);
  n.parentNode.insertBefore(b,n);
  if(m[1])n.parentNode.insertBefore(document.createTextNode(m[1]),b);
  return p}
function fwCl(el){if(!el||!el.cloneNode||!el.classList||!fwOn(el))return el;const c=el.cloneNode(true);if(typeof window.fwDo==='function')window.fwDo(c,true);else fwDo(c,true);return c}
function toggleFW(){
  const b=blocks();if(!b.length)return say('לחצו בתוך הפסקה שרוצים לשנות');
  const on=b.every(x=>fwShown(x));commit();
  b.forEach(x=>{if(on){x.classList.remove('fw');if(fwBase(x))x.classList.add('nf')}else{x.classList.remove('nf');if(!fwBase(x))x.classList.add('fw')}});
  commit();mark();sched();say(on?'המילה הראשונה בפסקה אינה מודגשת.':'המילה הראשונה בפסקה מודגשת.')}
$('fwbtn').onclick=toggleFW;
window.__v29SetGlobalFwb=async function(checked,afterDone){
  const on=!!checked;
  let clearPerPara=false;
  if(!on&&ed){
    const fwPs=[...ed.querySelectorAll('p.fw')];
    if(fwPs.length>0&&typeof uiModal==='function'){
      const choice=await uiModal('קיימות '+fwPs.length+' פסקאות המסומנות אישית להדגשת מילה ראשונה. האם להסיר את ההדגשה גם מהן?\n(מילים שסימנתם ידנית כמודגשות בטקסט יישמרו תמיד.)',{buttons:[['הסר מכל הפסקאות','clear',1],['השאר פסקאות מסומנות','keep',0]]});
      clearPerPara=(choice==='clear');
    }
  }
  if(typeof commit==='function')commit();
  S.fwb=on;
  if(clearPerPara&&ed)ed.querySelectorAll('p.fw').forEach(p=>p.classList.remove('fw'));
  if($('fwb'))$('fwb').checked=S.fwb;
  if($('v29FwBold'))$('v29FwBold').checked=S.fwb;
  try{if(typeof applyLook==='function')applyLook()}catch(e){}
  try{if(typeof afterDone==='function')afterDone()}catch(e){}
  if(typeof commit==='function')commit();
  try{if(typeof renderKeepScroll==='function')renderKeepScroll();else if(typeof render==='function')render()}catch(e){}
  if(typeof mark==='function')mark();
  if(typeof sched==='function')sched();
};
$('fwb').onchange=()=>{window.__v29SetGlobalFwb($('fwb').checked,()=>{if(typeof window.__v29SyncParOpeningUi==='function')window.__v29SyncParOpeningUi();try{if(typeof refreshParPrev==='function')refreshParPrev()}catch(e){}})};
$('fwm').onchange=()=>{commit();S.ind=$('fwm').value==='1';if($('ind'))$('ind').checked=S.ind;if(S.ind&&!(+S.indv>0)){S.indv=14;if($('indv'))$('indv').value='14'}try{applyLook()}catch(e){}commit();sched()};
$('ind').addEventListener('change',()=>{$('fwm').value=$('ind').checked?'1':'0'});
$('fnc').addEventListener('input',()=>{S.fnc=$('fnc').value;if($('fncGal'))$('fncGal').value=(S.fnc==='2'?'2':'');applyV9();if(typeof render==='function')render();sched()});

// ---- גופנים: זיהוי אוטומטי, קובץ גופן, Google Fonts
var FFREG={},GREG={};
var FCAND=['Arial','Arial Narrow','Tahoma','Segoe UI','Calibri','Cambria','Times New Roman','Courier New','Verdana','Georgia','Palatino Linotype','Book Antiqua','Lucida Sans Unicode','Microsoft Sans Serif','Century Gothic','Trebuchet MS',
 'David','David CLM','David Libre','Miriam','Miriam Fixed','Miriam CLM','Miriam Libre','FrankRuehl','Frank Ruehl CLM','Frank Ruhl Libre','Narkisim','Nachlieli','Gisha','Aharoni','Levenim MT','Rod','Simple CLM','Droid Sans Hebrew','Keter YG','Taamey David CLM','Taamey Frank CLM','Ezra SIL','Ezra SIL SR','SBL Hebrew','Cardo',
 'Noto Sans Hebrew','Noto Serif Hebrew','Noto Rashi Hebrew','Noto Sans','Noto Serif','Rubik','Heebo','Assistant','Alef','Secular One','Suez One','Varela Round','Open Sans Hebrew','Open Sans Hebrew Condensed','Open Sans','IBM Plex Sans Hebrew','Bellefair','Karantina','Amatic SC','Playpen Sans Hebrew',
 'Guttman Yad','Guttman Yad-Brush','Guttman Aram','Guttman Stam','Guttman Keren','Guttman Frank','Guttman Hatzvi','Guttman Hodes','Guttman Logo','Guttman Toledo','Guttman Vilna','Guttman Rashi','Guttman Drogolin','Guttman Mantova','Guttman CLM','Guttman David','Guttman Miryam','Guttman Haim','Guttman Adii','Guttman Kav','Guttman Ketav',
 'Hadassah Friedlaender','Shofar','Shlomo','Stam','Stam Ashkenaz CLM','Stam Sefarad CLM','Yehuda CLM','Hillel CLM','Ellinia CLM','Dana Yad','Almoni Tzar','Almoni Neue','Almoni DL','Mixed Hebrew','Arimo','Tinos','Cousine','Caladea','Carlito','Liberation Sans','Liberation Serif','DejaVu Sans','DejaVu Serif','FreeSans','FreeSerif','Helvetica','Helvetica Neue','Arial Hebrew','New Peninim MT','Raanana','Corsiva Hebrew','Lucida Grande','Segoe UI Historic'];
function detectFonts(){
  try{const f=FCAND.filter(n=>hasFont(n));if(!f.length)return;
    const before=SYSF.length;SYSF=[...new Set([...f,...SYSF])].sort((a,b)=>a.localeCompare(b));
    if(SYSF.length!==before)buildFonts()}catch(e){}}
function regFontFile(n,w,d){
  const key=n+'|'+w;if(FFREG[key])return;FFREG[key]=1;
  try{const ff=new FontFace(n,'url('+d+')',{weight:w==='700'?'700':'400'});
    ff.load().then(f=>{document.fonts.add(f);try{render()}catch(e){}}).catch(()=>{FFREG[key]=0;const m='לא ניתן לטעון את קובץ הגופן «'+n+'»: הקובץ פגום או שאינו נתמך.';fmsg(m,true);say(m)})}catch(e){FFREG[key]=0;fmsg('לא ניתן לטעון את קובץ הגופן «'+n+'»: הקובץ פגום או שאינו נתמך.',true)}}
function ensureG(n,onErr){
  if(typeof navigator!=='undefined'&&navigator.onLine===false){
    if(onErr){const msg='אין חיבור לאינטרנט — לא ניתן לטעון את «'+n+'» מ-Google Fonts. מוצג גופן חלופי מהמחשב.';fmsg(msg,true);say(msg)}
    return;
  }
  if(GREG[n])return;GREG[n]=1;
  const q=encodeURIComponent(n).replace(/%20/g,'+'),mk=u=>{const l=document.createElement('link');l.rel='stylesheet';l.href=u;l.setAttribute('data-gf',n);return l},done=()=>{try{document.fonts.load('16px "'+n+'"').then(()=>{try{render()}catch(e){}})}catch(e){}};
  const a=mk('https://fonts.googleapis.com/css2?family='+q+':wght@400;700&display=swap');
  a.onload=done;
  a.onerror=()=>{a.remove();const b=mk('https://fonts.googleapis.com/css2?family='+q+'&display=swap');b.onload=done;b.onerror=()=>{GREG[n]=0;b.remove();const msg=(typeof navigator!=='undefined'&&navigator.onLine===false)?'אין חיבור לאינטרנט — הגופן «'+n+'» מ-Google Fonts לא נטען.':'לא ניתן לטעון את «'+n+'» מ-Google Fonts (שם הגופן שגוי או שאין חיבור לאינטרנט).';if(onErr||GREG[n]===0)fmsg(msg,true);if(onErr)say(msg)};document.head.append(b)};
  document.head.append(a)}
if(typeof addEventListener==='function'){addEventListener('online',()=>{try{regCF()}catch(e){}})}
function regCF(){(S.cf||[]).forEach(f=>{if(f.k==='g'){if(typeof navigator==='undefined'||navigator.onLine!==false)ensureG(f.n)}else if(f.k==='f'&&f.d)regFontFile(f.n,f.w||'400',f.d)})}
var GF=['Heebo','Assistant','Rubik','Frank Ruhl Libre','David Libre','Alef','Secular One','Suez One','Varela Round','Noto Serif Hebrew','Noto Sans Hebrew','Noto Rashi Hebrew','Miriam Libre','Bellefair','Amatic SC','Karantina','Arimo','Tinos','Cousine','Playpen Sans Hebrew','IBM Plex Sans Hebrew','Open Sans'];
$('gfl').innerHTML=GF.map(n=>'<option value="'+n+'">').join('');
function applyTo(n){const t=$('fapply').value;if(t)S.fo[t]='s:'+n}
$('gaddS').onclick=()=>{
  const n=clnN($('gadd').value);if(!n)return fmsg('הקלידו קודם את שם הגופן ב-Google Fonts',true);
  if(typeof navigator!=='undefined'&&navigator.onLine===false){const msg='אין חיבור לאינטרנט — לא ניתן להוסיף גופן מ-Google Fonts במצב אופליין. השתמשו בגופני המחשב או העלו קובץ גופן.';fmsg(msg,true);say(msg);return}
  S.cf=S.cf||[];if(!S.cf.some(f=>f.k==='g'&&f.n===n))S.cf.push({k:'g',n});
  applyTo(n);ensureG(n,true);fmsg('מנסה לטעון את «'+n+'» מ-Google Fonts...');
  $('gadd').value='';buildFonts();render();sched()};
function b64(buf){let s='',u=new Uint8Array(buf);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
function unpackTtcFonts(buf){
  const u=new Uint8Array(buf),dv=new DataView(buf);
  if(buf.byteLength<16)return null;
  const tag=(o)=>String.fromCharCode(u[o],u[o+1],u[o+2],u[o+3]);
  if(tag(0)!=='ttcf')return null;
  const numFonts=dv.getUint32(8,false);
  if(!numFonts||numFonts>256||12+numFonts*4>buf.byteLength)return null;
  const sfntSum=(bytes,start,len)=>{let s=0;for(let p=0;p<len;p+=4){const v=((bytes[start+p]||0)<<24)|((bytes[start+p+1]||0)<<16)|((bytes[start+p+2]||0)<<8)|(bytes[start+p+3]||0);s=(s+v)>>>0}return s};
  const decUtf16=(arr)=>{let o='';for(let i=0;i+1<arr.length;i+=2)o+=String.fromCharCode((arr[i]<<8)|arr[i+1]);return o.replace(/\u0000/g,'').trim()};
  const decMac=(arr)=>{let o='';for(let i=0;i<arr.length;i++)o+=String.fromCharCode(arr[i]);return o.replace(/\u0000/g,'').trim()};
  const faces=[];
  for(let fi=0;fi<numFonts;fi++){
    const off=dv.getUint32(12+fi*4,false);
    if(off+12>buf.byteLength)continue;
    const sfntVer=dv.getUint32(off,false);
    if(sfntVer!==0x00010000&&sfntVer!==0x4F54544F&&sfntVer!==0x74727565)continue;
    const numTables=dv.getUint16(off+4,false);
    if(!numTables||numTables>128||off+12+numTables*16>buf.byteLength)continue;
    const tbls=[];let bad=false,totalOut=12+numTables*16;
    for(let ti=0;ti<numTables;ti++){
      const rOff=off+12+ti*16;
      const tName=tag(rOff),tOffset=dv.getUint32(rOff+8,false),tLen=dv.getUint32(rOff+12,false);
      if(tOffset+tLen>buf.byteLength){bad=true;break}
      const padded=(tLen+3)&~3;
      tbls.push({name:tName,srcOff:tOffset,len:tLen,padded});
      totalOut+=padded;
    }
    if(bad||totalOut>6*1024*1024)continue;
    const out=new ArrayBuffer(totalOut),ou=new Uint8Array(out),odv=new DataView(out);
    odv.setUint32(0,sfntVer,false);odv.setUint16(4,numTables,false);
    let maxP2=1,entrySel=0;while(maxP2*2<=numTables){maxP2*=2;entrySel++}
    odv.setUint16(6,maxP2*16,false);odv.setUint16(8,entrySel,false);odv.setUint16(10,(numTables*16)-maxP2*16,false);
    let writeOff=12+numTables*16,headOff=-1,family='',sub='',full='';
    tbls.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
    for(let ti=0;ti<tbls.length;ti++){
      const tb=tbls[ti],rOff=12+ti*16;
      ou.set(u.subarray(tb.srcOff,tb.srcOff+tb.len),writeOff);
      if(tb.name==='head'&&tb.len>=12){headOff=writeOff;odv.setUint32(headOff+8,0,false)}
      if(tb.name==='name'&&tb.len>=6){
        const ndv=new DataView(out,writeOff,tb.len),nCount=ndv.getUint16(2,false),strOff=ndv.getUint16(4,false);
        const rec={};
        for(let ni=0;ni<nCount;ni++){
          const no=6+ni*12;if(no+12>tb.len)break;
          const pid=ndv.getUint16(no,false),eid=ndv.getUint16(no+2,false),lid=ndv.getUint16(no+4,false),nid=ndv.getUint16(no+6,false),sLen=ndv.getUint16(no+8,false),sOff=strOff+ndv.getUint16(no+10,false);
          if(sOff+sLen>tb.len||!sLen)continue;
          const sl=ou.subarray(writeOff+sOff,writeOff+sOff+sLen);
          const val=(pid===3||pid===0)?decUtf16(sl):(pid===1?decMac(sl):'');
          if(!val)continue;
          const rank=(pid===3&&lid===1037)?4:(pid===3&&lid===1033)?3:(pid===3)?2:1;
          if(!rec[nid]||rank>rec[nid].rank)rec[nid]={val,rank};
        }
        family=(rec[16]&&rec[16].val)||(rec[1]&&rec[1].val)||'';
        sub=(rec[17]&&rec[17].val)||(rec[2]&&rec[2].val)||'';
        full=(rec[4]&&rec[4].val)||'';
      }
      const csum=sfntSum(ou,writeOff,tb.padded);
      for(let k=0;k<4;k++)ou[rOff+k]=tb.name.charCodeAt(k);
      odv.setUint32(rOff+4,csum,false);odv.setUint32(rOff+8,writeOff,false);odv.setUint32(rOff+12,tb.len,false);
      writeOff+=tb.padded;
    }
    if(headOff>=0){const wholeSum=sfntSum(ou,0,totalOut);odv.setUint32(headOff+8,(0xB1B0AFBA-wholeSum)>>>0,false)}
    const isOtf=(sfntVer===0x4F54544F);
    const disp=full||(family+(sub&&!/^regular$/i.test(sub)?' '+sub:''))||('גופן #'+(fi+1));
    faces.push({index:fi,family:family||disp,subfamily:sub||'Regular',label:disp,buf:out,ext:isOtf?'otf':'ttf',mime:isOtf?'font/otf':'font/ttf'});
  }
  return faces;
}
function validateFontMagic(buf,ext){
  if(!buf||buf.byteLength<32)return{ok:false,reason:'הקובץ ריק או קטן מדי'};
  const dv=new DataView(buf),m=dv.getUint32(0,false);
  if(ext==='ttc'||m===0x74746366)return{ok:m===0x74746366,reason:'קובץ אוסף גופנים (TTC) אינו תקין או פגום'};
  if(m===0x774F4646)return{ok:true,ext:'woff',mime:'font/woff'};
  if(m===0x774F4632)return{ok:true,ext:'woff2',mime:'font/woff2'};
  if(m===0x00010000||m===0x4F54544F||m===0x74727565)return{ok:true,ext:m===0x4F54544F?'otf':'ttf',mime:m===0x4F54544F?'font/otf':'font/ttf'};
  return{ok:false,reason:'תוכן הקובץ אינו גופן תקין (ייתכן שהקובץ פגום או שונה שמו)'};
}
async function addFontBuf(name,buf){
  const extMatch=String(name||'').match(/\.([a-z0-9]+)$/i);
  const ext=extMatch?extMatch[1].toLowerCase():'';
  const SUPP=new Set(['ttf','otf','woff','woff2','ttc']);
  if(!SUPP.has(ext)){const msg='לא ניתן לטעון את «'+name+'»: פורמט לא נתמך (נתמכים: TTF, OTF, WOFF, WOFF2, TTC).';fmsg(msg,true);say(msg);return}
  if(!buf||buf.byteLength<32){const msg='לא ניתן לטעון את «'+name+'»: קובץ פגום או ריק.';fmsg(msg,true);say(msg);return}
  if(ext!=='ttc'&&buf.byteLength>4*1024*1024){const msg='לא ניתן לטעון את «'+name+'»: קובץ הגופן גדול מדי (מעל 4MB).';fmsg(msg,true);say(msg);return}
  if(ext==='ttc'&&buf.byteLength>16*1024*1024){const msg='לא ניתן לטעון את «'+name+'»: קובץ ה-TTC גדול מדי (מעל 16MB).';fmsg(msg,true);say(msg);return}
  let useBuf=buf,useExt=ext,useMime={ttf:'font/ttf',otf:'font/otf',woff:'font/woff',woff2:'font/woff2'}[ext]||'font/ttf';
  let defName=String(name||'font').replace(/\.[^.]+$/,''),defWeight='400';
  const chk=validateFontMagic(buf,ext);
  if(!chk.ok){const msg='לא ניתן לטעון את «'+name+'»: '+chk.reason+'.';fmsg(msg,true);say(msg);return}
  if(ext==='ttc'||new DataView(buf).getUint32(0,false)===0x74746366){
    const faces=unpackTtcFonts(buf);
    if(!faces||!faces.length){const msg='לא ניתן לטעון את «'+name+'»: קובץ ה-TTC פגום או שאינו מכיל גופנים תקינים.';fmsg(msg,true);say(msg);return}
    let chosen=faces[0];
    if(faces.length>1){
      const pickedIdx=await uiChoose('קובץ אוסף הגופנים (TTC) מכיל '+faces.length+' גופנים. איזה גופן לטעון?',faces.map((f,idx)=>[f.label,String(idx),idx===0]));
      if(pickedIdx==null)return;
      chosen=faces[+pickedIdx]||faces[0];
    }
    useBuf=chosen.buf;useExt=chosen.ext;useMime=chosen.mime;
    defName=chosen.family||defName;
    if(/bold|black|heavy/i.test(chosen.subfamily||''))defWeight='700';
    if(useBuf.byteLength>4*1024*1024){const msg='לא ניתן לטעון את «'+chosen.label+'»: הגופן שחולץ מהאוסף גדול מדי (מעל 4MB).';fmsg(msg,true);say(msg);return}
  }else if(chk.mime){useMime=chk.mime;useExt=chk.ext}
  const nm=await uiPrompt('שם הגופן (כך יופיע ברשימות, ובקובץ Word):',defName);if(!nm)return;
  const w=await uiChoose('משקל הקובץ:',[['רגיל','400',defWeight==='400'?1:0],['מודגש','700',defWeight==='700'?1:0]]);if(!w)return;
  const n=clnN(nm);if(!n)return;
  const dataUrl='data:'+useMime+';base64,'+b64(useBuf);
  try{
    const testFf=new FontFace(n,'url('+dataUrl+')',{weight:w==='700'?'700':'400'});
    const loaded=await testFf.load();
    document.fonts.add(loaded);
    FFREG[n+'|'+w]=1;
  }catch(err){
    const msg='לא ניתן לטעון את הגופן «'+n+'»: הקובץ פגום או שהדפדפן אינו תומך בפורמט זה.';
    fmsg(msg,true);say(msg);return;
  }
  S.cf=S.cf||[];S.cf=S.cf.filter(f=>!(f.k==='f'&&f.n===n&&(f.w||'400')===w));
  S.cf.push({k:'f',n,w,d:dataUrl});
  applyTo(n);fmsg('הגופן «'+n+'» נטען ונוסף בהצלחה ('+(w==='700'?'מודגש':'רגיל')+').');
  buildFonts();render();sched()}
$('ffile').onclick=async()=>{
  if(OZ){const r=await pickIn(['ttf','otf','woff','woff2','ttc']);if(r&&r.buf)await addFontBuf(r.name||'font.ttf',r.buf)}
  else $('ffin').click()};
$('ffin').onchange=async()=>{const f=$('ffin').files[0];$('ffin').value='';if(f)await addFontBuf(f.name,await f.arrayBuffer())};

setTimeout(detectFonts,700);
