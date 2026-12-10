// ===================== גודל עמוד, לשוניות פריסה והפניות, תוכן עניינים =====================
var PSZ={def:[155.58,230.58],a4:[210,297],a5:[148,210],a6:[105,148],b5:[176,250],b6:[125,176]};
function TN(){return Math.max(5,Math.min(60,+S.tocN||18))}
function applyV9(){try{applyHd()}catch(e){}try{syncV10();migFn();rashiLoad()}catch(e){}
  try{
    if(!S.h3m){if(S.cmt===48&&S.cmb===32){S.cmt=6;S.cmb=8;try{$('cmt').value=6;$('cmb').value=8}catch(e){}}S.h3m=1}
    const t=S.psz||'b5';let w,h;
    if(t==='custom'){w=+S.pw||155.58;h=+S.ph||230.58}else{const a=PSZ[t]||PSZ.def;w=a[0];h=a[1]}
    w=Math.min(Math.max(w,60),500);h=Math.min(Math.max(h,60),700);
    if(t==='def'){PW=441.024;PH=653.622}else{PW=w*72/25.4;PH=h*72/25.4}
    const r=document.documentElement.style;
    r.setProperty('--pw',PW.toFixed(3)+'pt');r.setProperty('--ph',PH.toFixed(3)+'pt');
    r.setProperty('--ckx',(PW/441.024).toFixed(6));r.setProperty('--cky',(PH/653.622).toFixed(6));
    r.setProperty('--fnsz',(+S.fnsz>0?+S.fnsz:7.5)+'pt');r.setProperty('--fnmh',(window.__fnR>0?window.__fnR:FNCAP())+'pt');['tocMt','tocMb','tocMl','tocMr'].forEach((key)=>{const v=S[key];const cssKey='--toc-'+({tocMt:'mt',tocMb:'mb',tocMl:'ml',tocMr:'mr'}[key]);if(v!=null&&v!==''&&Number.isFinite(+v))r.setProperty(cssKey,+v+'pt');else r.removeProperty(cssKey)});
    let e=document.getElementById('pgsz');if(!e){e=document.createElement('style');e.id='pgsz';document.head.append(e)}
    const rsfStack=(typeof stack==='function')?stack('s:'+(S.rshf||'Noto Rashi Hebrew')):('"'+((S.rshf||'Noto Rashi Hebrew'))+'","Noto Rashi Hebrew","Guttman Rashi",serif');
    const fwszRule=(+S.fwsz>0?('--fwsz:'+(+S.fwsz)+'pt;'):'');
    const fwVoffVal=parseFloat(S.fwVoff);const fwVoffRule='--fw-voff:'+(Number.isFinite(fwVoffVal)?Math.max(-20,Math.min(20,fwVoffVal)):0)+'pt;';
    e.textContent=':root{--pw:'+PW.toFixed(3)+'pt;--ph:'+PH.toFixed(3)+'pt;--ckx:'+(PW/441.024).toFixed(6)+';--cky:'+(PH/653.622).toFixed(6)+';--pk:'+(+S.pk>0?+S.pk:1.2)+';--fwdk:'+(+S.fwd>0?+S.fwd:1)+';'+fwszRule+fwVoffRule+(S.bc?'--bc:'+S.bc+';':'')+'--rsf:'+rsfStack+';--rsh-size:'+(Math.min(9,+S.rshSize>0?+S.rshSize:9))+'pt;--fnsz:'+(+S.fnsz>0?+S.fnsz:7.5)+'pt;--fnmh:'+(window.__fnR>0?window.__fnR:FNCAP())+'pt}@media print{@page{size:'+PW.toFixed(3)+'pt '+PH.toFixed(3)+'pt;margin:0}.page:not(.cvr):not(.cvw){height:calc(var(--ph,653.622pt) - .8pt)!important;max-height:calc(var(--ph,653.622pt) - .8pt)!important}.page.cvw,.page.cvr{height:calc(var(--ph,653.622pt) - .8pt)!important;max-height:calc(var(--ph,653.622pt) - .8pt)!important}}'
  }catch(e){}}
function wrapSp(out){
  if(Math.abs(PW-441.024)<.2&&Math.abs(PH-653.622)<.2)return out;
  const kx=(PW/441.024).toFixed(6),ky=(PH/653.622).toFixed(6),box='width:'+PW.toFixed(3)+'pt;height:'+PH.toFixed(3)+'pt',inl='position:absolute;left:50%;top:50%;width:441.024pt;height:653.622pt;transform:translate(-50%,-50%) scale('+kx+','+ky+');transform-origin:center center;box-shadow:none;margin:0;';
  return out.replace(/<section class="page [^"]*\bcvr\b[^"]*"[^>]*>[\s\S]*?<\/section>/g,m=>{
    const head=m.match(/^<section[^>]*>/)[0];
    const nh=/style="/.test(head)?head.replace('style="','style="'+inl):head.replace(/>$/,' style="'+inl+'">');
    return '<section class="page cvw" style="'+box+';position:relative;display:block;background:#fff;overflow:hidden;break-after:page">'+m.replace(head,nh)+'</section>'})}
$('psz').onchange=()=>{S.psz=$('psz').value;if(S.psz==='custom'){S.pw=S.pw||155.58;S.ph=S.ph||230.58;$('pwmm').value=S.pw;$('phmm').value=S.ph}$('pscust').hidden=S.psz!=='custom';sched()};
$('pwmm').oninput=()=>{S.pw=+$('pwmm').value;sched()};
$('phmm').oninput=()=>{S.ph=+$('phmm').value;sched()};
$('toct').oninput=()=>{S.tocT=$('toct').value;sched()};
$('tocn').oninput=()=>{S.tocN=$('tocn').value;sched()};
[['tocMt','tocMt'],['tocMb','tocMb'],['tocMl','tocMl'],['tocMr','tocMr']].forEach(([id,key])=>{const el=$(id);if(el)el.oninput=()=>{S[key]=el.value===''?null:+el.value;sched()}});
$('fnsz').oninput=()=>{S.fnsz=$('fnsz').value;sched()};
$('fnmh').oninput=()=>{S.fnmh=$('fnmh').value;sched()};
(function(){
  const sl=document.querySelector('section.sp[data-p=l]'),sr=document.querySelector('section.sp[data-p=r]');
  const grp=(el)=>el&&el.closest('.grp');
  const wrapCard=(card,title)=>{const g=document.createElement('div');g.className='grp fold';const h=document.createElement('h3');h.textContent=title;h.onclick=()=>g.classList.toggle('fold');g.append(h);if(card)g.append(card);return g};
  // פריסה: גודל, שוליים, טורים ויישור, PDF
  [grp($('mp')),grp($('v2cols')),$('gpdf')].forEach(g=>g&&sl.append(g));
  // הפניות: הערות שוליים, מראה, רשימה, תוכן
  const fnG=grp($('fnst')),listG=wrapCard($('fnlist')&&$('fnlist').closest('.v2-card'),'הוספה וניהול הערות שוליים'),tocCard=$('v2toc')&&$('v2toc').closest('.v2-card');
  if(fnG)sr.prepend(fnG);
  $('gfa').after(listG);
  if(tocCard){const h4=tocCard.querySelector('h4');if(h4)h4.remove();$('gtoc').querySelector('h3').after(tocCard)}
  // מפת האפשרויות מתעדכנת ללשוניות החדשות
  TABN.l='פריסה';TABN.r='הפניות';
  UI.forEach(u=>{const el=u[4]&&$(u[4]);const sp=el&&el.closest('section.sp');if(sp)u[1]=sp.dataset.p});
  const fn2=$('v2fn2');if(fn2)fn2.closest('.v2-card')&&0;
})();

// ===================== V10: תיקונים והצעות משתמשים =====================
// ---- טורים לפי סגנון
function W1(p){const c=p.classList;if(!c)return false;if(c.contains('nw1'))return false;if(c.contains('w1'))return true;const k=[...c].find(x=>OK.has(x))||'s-body';return (S.col1||[]).indexOf(k)>=0}
$('ccols').onchange=()=>{
  const v=$('ccols').value==='2'?'2':'1';
  commit();S.cols=v==='2'?2:1;
  if(S.cols===1)S.col1=[];
  else if(Array.isArray(S.col1))S.col1=S.col1.filter(x=>x!=='s-body');
  if($('v2cols'))$('v2cols').value=v;
  try{applyLook()}catch(e){}
  commit();setUI();sched();syncCT();
  say(v==='2'?'הספר יעומד בשני טורים (לפסקה בודדת ברוחב מלא השתמשו בכפתור «פסקה ברוחב מלא» שליד).':'הספר יעומד בטור אחד.')};
if($('bktype'))$('bktype').onchange=()=>{
  const v=$('bktype').value;if(!v)return;
  commit();
  const setM=m=>{const a=MP[m]||MP.def;['mt','mb','ml','mr'].forEach((k,i)=>S[k]=a[i]);S.hto=null;S.hgap=null};
  const BASE={hs:'rh',rhBarStyle:'thin',rhLastLine:'thin',rhStyle:'',rhOrnType:'none',rhOrnPos:'',rhShowPg:true,rhShowBook:true,rhShowChap:true,hct:'alt',hrl:'',hr:'',hl:'',hbar:true,nt:'he',tocF:'',tocS:'❖',tocI:true,tocN:'',tocK:['title','sub'],h3t:false,
    tst:'flo',sbs:'center',chs:'box',ht:'bold',hb:'plain',hc:'plain',h1b:'b',h2b:'b',h3b:'b',bw:'',
    fnl:'full',fnlp:'none',fnlt:'',fnh:'',fnc:'',fnr:'',fnsz:'',
    oc:false,op:false,oh:false,ot:false,oe:false,cst:'frame',pst:'frame',dds:'lamp',bs:11.333,bl:17,ta:'justify',cn:false,fwb:false,ind:false,cols:1,col1:[],psz:'b5',fwd:'',fnh:'',fni:false,fnord:'',fnbm:'',oel:''};
  const fFrank=pickPrefFont(['FrankRuehl','Frank Ruehl CLM']);
  const fMussar=pickPrefFont(['Narkisim','FrankRuehl','Frank Ruehl CLM']);
  const fHeadNoble=pickPrefFont(['Hadassah Friedlaender','Livorno','Guttman Mantova','FrankRuehl']);
  const fTitleCov=pickPrefFont(['Guttman Mantova','Hadassah Friedlaender','FrankRuehl']);
  const BT={
   halacha:{msg:'הוחל סגנון «הלכה ופסק»: עמוד B5, טור אחד, פרנקריהל (12pt / 17pt) עם מרווח מילים מעט רחב, כותרת עליונה מפוצלת (שם הספר משני צדי הפרק ומספר עמוד), תוכן עניינים עם פרקים ותתי-נושאים ברצף, מילה ראשונה מודגשת, שוליים בינוניים, הערות בשני טורים עם תלייה וכיתוב «הערות ומקורות», מספור באותיות, כותרת פסים, שער קלאסי ועמוד פרטים ממוסגר.',
     o:{font:[fFrank,fFrank],cvf:[fTitleCov,fFrank],psz:'b5',fnh:'hang',nt:'he',hs:'rh',rhBarStyle:'none',rhStyle:'',ta:'justify',ind:false,fwb:true,bs:12,bl:17,hct:'split',tocK:['title','sub','h3'],tocI:true,tst:'stripe',ht:'bold',sbs:'box',hb:'plain',chs:'',hc:'lines',h3t:true,wsp:.07,tocF:'chap',tocS:'◇',
        fnl:'half',fnlp:'above',fnlt:'הערות ומקורות',fnc:'1',fnsz:9.5,cst:'classic',pst:'frame',oc:false,op:false,cv:true,pg:true,dds:'boxes',m:'mid'}},
   mussar:{msg:'הוחל סגנון «מוסר ומחשבה»: עמוד A5, טור אחד, '+fMussar+' (11.5pt / 17.5pt), מילה ראשונה גדולה, שוליים רחבים, הערות ברצף, מספור בספרות, כותרת יהלום, שער מסגרת ועמוד פרטים נקי.',
     o:{font:[fMussar,fHeadNoble],cvf:[fHeadNoble,fMussar],psz:'a5',hs:'rh',rhBarStyle:'none',rhShowBook:false,rhShowChap:false,rhShowPg:true,nt:'dig',hrl:'none',ta:'justify',ind:false,fwd:'1.4',bs:11.5,bl:17.5,hct:'alt',tocK:['title'],tocI:false,tocN:14,tst:'dia',ht:'thin',sbs:'shade',hb:'plain',chs:'',hc:'under',
        fnl:'half',fnr:'1',fnsz:7.5,oe:true,cn:true,cst:'frame',pst:'simple',oc:false,op:false,cv:true,pg:true,dds:'simple',m:'wide'}},
   chabura:{msg:'הוחל סגנון «חידושים ועיון»: עמוד B5, שני טורים, פרנקריהל (11pt / 15.5pt) בלי הזחה, שוליים רחבים לכתיבה בצד, הערות בשני טורים, כותרת רצה בשני הצדדים, מספור באותיות, כותרת מסגרת כפולה, שער פאנל ופרטים מעוטר.',
     o:{font:[fFrank,fFrank],cvf:[fTitleCov,fFrank],psz:'b5',cols:2,col1:['s-title','s-quote'],nt:'he',hs:'rh',rhBarStyle:'thin',rhLastLine:'thin',ta:'justify',ind:false,fwb:true,bs:11,bl:15.5,hct:'both',oh:false,tocF:'flow',tocS:'❖',tocK:['title','sub'],tst:'dbox',ht:'bold',sbs:'bar2',hb:'under',chs:'dia',hc:'under',
        fnl:'full',fnc:'2',fnsz:8,cst:'panel',pst:'orn',oc:false,op:true,cv:true,pg:true,dds:'fil',m:'daat'}},
   likutim:{msg:'הוחל סגנון «תפילה וליקוטים»: עמוד B6, טור אחד, פרנקריהל מודגש (12pt / 18pt), יישור לימין בלי הזחה, שוליים קטנים, בלי הערות, מספור בספרות, כותרת מעוטרת, שער מעוטר מלא ועמוד פרטים מעוגל.',
     o:{font:[fFrank,fFrank],cvf:[fTitleCov,fFrank],psz:'b6',ta:'start',ind:false,nt:'dig',bw:'700',bs:12,bl:18,hs:'rh',rhBarStyle:'none',rhShowBook:false,rhShowChap:false,rhShowPg:true,tocK:['title'],tst:'flo',ht:'bold',sbs:'center',hb:'pill',chs:'pillc',hc:'plain',fnl:'none',oc:true,op:false,cst:'orn',pst:'notch',cv:true,pg:true,dds:'fil',m:'pocket'}},
   chassidus:{msg:'הוחל סגנון «חסידות»: עמוד 16.5×23.5 ס״מ, טור אחד, פרנקריהל (12pt / 18pt), כותרות ממורכזות עם עיטור סימטרי בצדדים, מילה ראשונה גדולה, מפריד מעוטר בין פרקים, שוליים בינוניים, הערות ברצף עם קו עדין, מספור באותיות, שער פסים ועמוד פרטים עם פס צד.',
     o:{font:[fFrank,fHeadNoble],cvf:[fHeadNoble,fFrank],psz:'custom',pw:165,ph:235,ta:'justify',ind:false,fwb:false,fwd:'1.25',nt:'he',hs:'rh',hct:'alt',bs:12,bl:18,tocK:['title','sub'],tocI:true,tst:'orn',ht:'bold',sbs:'center',hb:'plain',chs:'',hc:'lines',
        fnl:'half',fnlp:'none',fnlt:'',fnr:'1',fnsz:8,oe:true,cst:'strips',pst:'plain',oc:false,op:false,cv:true,pg:true,dds:'frame',m:'mid'}},
   tm1:{msg:'הוחלה תבנית 1: הלכה עם הערות מעוטרות. עמוד B5, טור אחד, פרנקריהל (12.5pt / 19pt) עם מרווח מילים רחב, כותרת עליונה מפוצלת (שם הספר משני צדי הפרק ומספר עמוד), כותרת פרק גדולה, הערות בשני טורים מתחת לקו מעוטר עם כיתוב, ותוכן עניינים עם פרקים ותתי-נושאים.',
     o:{font:[fFrank,fFrank],cvf:[fTitleCov,fFrank],psz:'b5',hs:'rh',rhBarStyle:'none',rhStyle:'',ta:'justify',ind:false,fwb:true,bs:12.5,bl:19,wsp:.08,hct:'split',tocK:['title','sub','h3'],tocI:true,tocF:'chap',tocS:'◇',tst:'',ht:'bold',sbs:'',hb:'plain',chs:'',hc:'lines',h3t:true,nt:'he',fnh:'hang',
        fnl:'orn',fnlp:'none',fnlt:'הערות',fnc:'2',fnsz:10.5,fnmh:240,cst:'classic',pst:'frame',oc:false,op:false,cv:true,pg:true,dds:'boxes',m:'mid'}},
   tm2:{msg:'הוחלה תבנית 2: קונטס בשני טורים. עמוד B5, שני טורים, פרנקריהל (10.3pt / 16pt), כותרת עליונה «שם הספר / כותרת» עם קו דק, ומילה ראשונה גדולה בכל פסקה.',
     o:{font:[fFrank,fFrank],cvf:[fTitleCov,fFrank],psz:'b5',cols:2,col1:['s-title'],hs:'rh',rhBarStyle:'thin',rhLastLine:'thin',rhSep:'/',rhStyle:'',ta:'justify',ind:false,fwb:false,fwd:'1.35',bs:10.3,bl:16,wsp:.03,hct:'both',tocK:['title'],tocI:true,tocF:'',tst:'',ht:'bold',sbs:'',hb:'plain',chs:'',hc:'lines',nt:'he',
        fnl:'half',fnlp:'none',fnlt:'',fnc:'1',fnsz:8.5,cst:'frame',pst:'simple',oc:false,op:false,cv:true,pg:true,dds:'simple',m:'mid'}},
   tm3:{msg:'הוחלה תבנית 3: קונטרס עם כותרת גדולה. עמוד B5, שני טורים, פרנקריהל (12pt / 20pt), כותרת עליונה עם שם גדול ובולט, סמל ותת-כותרת, מילה ראשונה מודגשת והערות ברצף מתחת לקו.',
     o:{font:[fFrank,fFrank],cvf:[fTitleCov,fFrank],psz:'b5',cols:2,col1:['s-title'],hs:'rh',rhBarStyle:'none',rhStyle:'',ta:'justify',ind:false,fwb:true,bs:12,bl:20,wsp:.05,hct:'both',tocK:['title'],tocI:true,tocF:'',tst:'',ht:'bold',sbs:'',hb:'plain',chs:'',hc:'lines',nt:'he',fnh:'hang',
        fnl:'half',fnlp:'none',fnlt:'',fnc:'1',fnsz:9.5,fnmh:150,cst:'panel',pst:'orn',oc:false,op:true,cv:true,pg:true,dds:'fil',m:'mid'}},
   tm4:{msg:'הוחלה תבנית 4: חבורה בעיון. עמוד B5, שני טורים, פרנקריהל (11.5pt / 18.5pt), כותרת עליונה בשתי מילים גדולות עם כותרת קטנה במרכז, מילה ראשונה מודגשת.',
     o:{font:[fFrank,fFrank],cvf:[fTitleCov,fFrank],psz:'b5',cols:2,col1:['s-title'],hs:'rh',rhBarStyle:'none',rhStyle:'',ta:'justify',ind:false,fwb:true,bs:11.5,bl:18.5,wsp:.04,hct:'split',tocK:['title'],tocI:true,tocF:'',tst:'',ht:'bold',sbs:'',hb:'plain',chs:'',hc:'lines',nt:'he',
        fnl:'half',fnlp:'none',fnlt:'',fnc:'1',fnsz:9,cst:'frame',pst:'frame',oc:false,op:false,cv:true,pg:true,dds:'frame',m:'mid'}}
  };
  const P=BT[v];
  if(P){
    const o=Object.assign({},BASE,P.o),fo=o.font;
    delete o.font;const cf=o.cvf;delete o.cvf;const m=o.m;delete o.m;
    Object.assign(S,o);S.rshSize=Math.min(+S.rshSize||9,9);S.tocK=o.tocK.slice();S.col1=(o.col1||[]).slice();
    S.fo=Object.assign({},S.fo||DEFFO,{body:'s:'+fo[0],hdr:'s:'+fo[0],em:'s:'+fo[0],head:'s:'+fo[1]});
    S.fo.cv='s:'+cf[0];S.fo.ded='s:'+cf[1];S.fo.cred='s:'+cf[1];
    S.oc=S.cst==='orn';S.op=S.pst==='orn';
    if(isDefCr(S.cr))S.cr=crTemplateFor(v);
    setM(m);say(P.msg);
  }
  S.bktype=v;if(typeof window.__v26MigrateRhState==='function')window.__v26MigrateRhState(S);setUI();applyHd();render();sched();commit();
  try{if($('gal')&&!$('gal').hidden){window.galSel&&window.galSel()}}catch(e){}
};

// ---- הערות שוליים: מדידה, העברה לעמוד הבא ושמירת מקום
const FNCAP=()=>+S.fnmh>0?+S.fnmh:Math.round(PH*.26);
function fnMeasure(a,b,t,pg){const h=footHtml(a,t,pg,b);if(!h)return 0;const w=document.createElement('div');w.innerHTML=h;const f=w.firstChild;f.style.cssText='position:static!important;max-height:none!important;overflow:visible!important;width:'+marg().w+'pt;box-sizing:border-box;margin:0;background:none';const host=$('meas');host.append(f);const r=f.getBoundingClientRect().height*72/96;f.remove();return r}
function fnPlace(a,b,t,pg,cap){let h=fnMeasure(a,b,t,pg);if(h<=cap||a.length+b.length<=1)return{a,b,ra:[],rb:[],h};
  const A=a.slice(),B=b.slice(),RA=[],RB=[];
  while(A.length+B.length>1&&fnMeasure(A,B,t,pg)>cap){if(B.length)RB.unshift(B.pop());else RA.unshift(A.pop())}
  return{a:A,b:B,ra:RA,rb:RB,h:fnMeasure(A,B,t,pg)}}
// ---- הערות שוליים: מערכת שנייה (אותיות) וצורת ברצף
function fbl(id){return S.fnbm==='num'?String(id):gem(+id)}
function footHtml(fns,t,pg,fbArr){
  const fb=fbArr||[];
  if(!fbArr)[...t.content.children].forEach(p=>{if(PM[+p.dataset.i]===pg&&p.querySelectorAll)p.querySelectorAll('sup.fnref[data-fb]').forEach(ref=>{const no=ref.getAttribute('data-fb');if(S.fnb&&S.fnb[no]&&!fb.some(x=>x.no===no))fb.push({no,text:S.fnb[no],l:fbl(no)})})});
  if(!fns.length&&!fb.length)return '';
  const grp=(a,cls,lab)=>a.length?'<div class="fng '+cls+'">'+a.map(x=>'<span class="fn"><span class="fnno">'+esc(lab(x))+'</span><span class="fntxt" data-cv="'+(cls==='fb'?'fnb':'fna')+'" data-cv-idx="'+esc(x.no)+'" data-cv-ph="טקסט ההערה" title="לחצו לעריכת הערת השוליים">'+esc(x.text)+'</span></span>').join('')+'</div>':'';
  const A=grp(fns,'fa',x=>x.no+'.'),B=grp(fb,'fb',x=>x.l+'.');
  const cap=esc((S.fnlt||'הערות').trim()||'הערות'),capH='<div class="fncap">'+cap+'</div>',md=S.fnl||'full';
  return '<div class="footnotes fnx'+(md==='half'?' half':'')+(S.fnc==2?' c2':'')+(S.fnr?' run':'')+(S.fnh==='hang'?' hang':'')+(S.fni?' fi':'')+'">'+(S.fnlp==='above'&&md!=='orn'?capH:'')+(md==='none'?'':md==='orn'?'<div class="fnorn"><i></i><b>'+cap+'</b><i></i></div>':'<div class="fnrule"></div>')+(S.fnlp==='below'&&md!=='orn'?capH:'')+(S.fnord==='ba'?B+A:A+B)+'</div>'}
function refreshFnList(){refreshFnListA();refreshFnListB()}
function refreshFnListB(){
  const box=$('fnlistb');if(!box)return;
  const f=S.fnb||{},ks=Object.keys(f).sort((a,b)=>+a-+b);
  box.innerHTML=ks.length?'<div style="font-weight:700;margin:8px 0 2px">הערות מסוג ב׳</div>'+ks.map(n=>'<div style="display:flex;gap:5px;align-items:center;margin:4px 0"><b>'+esc(fbl(n))+'.</b><input data-fb-edit="'+esc(n)+'" value="'+esc(f[n])+'" style="flex:1;padding:5px;border:1px solid var(--bd);border-radius:6px"><button class="btn" data-fb-del="'+esc(n)+'">מחק</button></div>').join(''):'';
  box.querySelectorAll('[data-fb-edit]').forEach(i=>i.onchange=()=>{S.fnb[i.dataset.fbEdit]=i.value;v2Commit();refreshFnListB()});
  box.querySelectorAll('[data-fb-del]').forEach(b=>b.onclick=()=>{const n=b.dataset.fbDel;delete S.fnb[n];ed.querySelectorAll('sup.fnref[data-fb="'+n+'"]').forEach(x=>x.remove());v2Commit();refreshFnListB()})}
async function addFootnoteB(){
  const n=String(Math.max(0,...Object.keys(S.fnb||{}).map(Number).filter(Number.isFinite))+1),back=keepSel(),txt=await uiPrompt('טקסט הערה מסוג ב׳ (למשל שינויי נוסחאות):','');
  if(!txt)return;back();S.fnb=S.fnb||{};S.fnb[n]=txt.trim();
  v2InsertAtCaret('<sup class="fnref fb" data-fb="'+n+'">'+esc(fbl(n))+'</sup>');refreshFnListB();say('הערה ב׳ '+fbl(n)+' נוספה')}
$('v2fnb').onclick=addFootnoteB;
$('fnr').onchange=()=>{commit();S.fnr=$('fnr').value;commit();sched()};
$('fnord').onchange=()=>{commit();S.fnord=$('fnord').value;commit();sched()};
$('fnbm').onchange=()=>{commit();S.fnbm=$('fnbm').value;ed.querySelectorAll('sup.fnref[data-fb]').forEach(x=>{x.textContent=fbl(x.getAttribute('data-fb'))});refreshFnListB();commit();sched()};
$('oel').onchange=()=>{commit();S.oel=$('oel').value;commit();sched()};

// ---- תוכן עניינים: אפשרויות מודולריות, שילובים מוכנים ותצוגה מקדימה אחידה
function __v27NormalizeTocState(raw){
  const st=raw||S||{};
  let layout=st.tocLayout;
  if(!layout||!['list','chap','flow','cols2'].includes(layout)){
    if(st.tocF==='chap')layout='chap';
    else if(st.tocF==='flow')layout='flow';
    else if(st.tocF==='cols2')layout='cols2';
    else layout='list';
  }
  let detail=st.tocDetail;
  if(!detail||!['all','12','1','custom'].includes(detail)){
    if(Array.isArray(st.tocK)){
      const has1=st.tocK.includes('title'),has2=st.tocK.includes('sub'),has3=st.tocK.includes('h3');
      if(has1&&has2&&has3)detail='all';
      else if(has1&&has2&&!has3)detail='12';
      else if(has1&&!has2&&!has3)detail='1';
      else detail='custom';
    }else if(st.tocL==='1')detail='1';
    else if(st.tocL==='12')detail='12';
    else detail='all';
  }
  const headAlign=['right','center','justify'].includes(st.tocHeadAlign)?st.tocHeadAlign:'right';
  const subAlign=['right','center','justify'].includes(st.tocSubAlign)?st.tocSubAlign:'justify';
  let pgStyle=st.tocPgStyle;
  if(!pgStyle||!['dots','paren','side','none'].includes(pgStyle)){
    if(st.tocDots===false)pgStyle='side';
    else pgStyle='dots';
  }
  const sep=(st.tocS!==undefined&&st.tocS!==null&&String(st.tocS)!=='')?String(st.tocS):(layout==='chap'?'◇':'❖');
  const sepColor=(st.tocSepColor&&/^#[0-9a-f]{3,8}$/i.test(String(st.tocSepColor).trim()))?String(st.tocSepColor).trim():'';
  const sepSize=(st.tocSepSize!==undefined&&st.tocSepSize!==null&&String(st.tocSepSize).trim()!==''&&Number.isFinite(+st.tocSepSize))?Math.max(6,Math.min(28,+st.tocSepSize)):null;
  const colRule=st.tocColRule!==false;
  const indent=st.tocI!==false;
  return {layout,detail,headAlign,subAlign,pgStyle,sep,sepColor,sepSize,colRule,indent};
}
window.__v27NormalizeTocState=__v27NormalizeTocState;

function tocKhas(k,rawSt){
  const st=rawSt||S||{};
  if(st.tocDetail==='1')return k==='title';
  if(st.tocDetail==='12')return k==='title'||k==='sub';
  if(st.tocDetail==='all'&&rawSt&&!Array.isArray(rawSt.tocK))return true;
  const a=st.tocK;
  if(Array.isArray(a))return a.indexOf(k)>=0;
  if(st.tocL==='1')return k==='title';
  if(st.tocL==='12')return k!=='h3';
  return true;
}
function tocOK(e,rawSt){return tocKhas(e&&e.kind||'title',rawSt)}
function tocSplit(es){
  if(!es||!es.length)return [];
  const host=$('meas');
  const norm=__v27NormalizeTocState(S);
  const rawExplicitN=(S.tocN!==undefined&&S.tocN!==null&&String(S.tocN).trim()!=='')?Math.max(5,Math.min(60,+S.tocN||0)):0;
  const explicitN=rawExplicitN?(norm.layout==='cols2'?rawExplicitN*2:rawExplicitN):0;
  if(!host){
    const n=explicitN||TN(),r=[];
    for(let i=0;i<es.length;i+=n)r.push(es.slice(i,i+n));
    return r;
  }
  const M=typeof marg==='function'?marg():{t:56,b:56,r:56,l:56,w:PW-112};
  const tocMt=(S.tocMt!=null&&S.tocMt!==''&&Number.isFinite(+S.tocMt))?+S.tocMt:95;
  const tocMb=(S.tocMb!=null&&S.tocMb!==''&&Number.isFinite(+S.tocMb))?+S.tocMb:70;
  const tocMr=(S.tocMr!=null&&S.tocMr!==''&&Number.isFinite(+S.tocMr))?+S.tocMr:M.r;
  const tocMl=(S.tocMl!=null&&S.tocMl!==''&&Number.isFinite(+S.tocMl))?+S.tocMl:M.l;
  const availW=Math.max(120,PW-tocMr-tocMl);
  const availH=Math.max(120,PH-tocMt-tocMb-4);
  const tocExtraCls=(norm.pgStyle==='side'||S.tocDots===false?' v25-toc-nodots':'')+((S.tocInd1!=null&&S.tocInd1!=='')||(S.tocInd2!=null&&S.tocInd2!=='')||(S.tocInd3!=null&&S.tocInd3!=='')?' v25-toc-ind':'');
  const tocIndStyle=((S.tocInd1!=null&&S.tocInd1!=='')?'--toc-ind1:'+Number(S.tocInd1)+'pt;':'')+((S.tocInd2!=null&&S.tocInd2!=='')?'--toc-ind2:'+Number(S.tocInd2)+'pt;':'')+((S.tocInd3!=null&&S.tocInd3!=='')?'--toc-ind3:'+Number(S.tocInd3)+'pt;':'');
  const box=document.createElement('section');
  box.className='page toc-page'+tocExtraCls;
  box.style.cssText='position:static!important;width:'+PW.toFixed(3)+'pt;height:auto!important;min-height:0!important;padding:0!important;margin:0!important;box-shadow:none!important;overflow:visible!important;'+tocIndStyle;
  const inner=document.createElement('div');
  inner.className='toc';
  inner.style.cssText='position:static!important;display:flow-root!important;width:'+availW.toFixed(2)+'pt;padding:0!important;margin:0!important;box-sizing:border-box!important;height:auto!important;max-height:none!important;overflow:visible!important;';
  box.appendChild(inner);
  host.appendChild(box);
  const fits=(slice,isFirst)=>{
    const h2=isFirst?('<h2>'+esc(S.tocT||'תוכן עניינים')+'</h2>'):'';
    inner.innerHTML=h2+tocBody(slice);
    const hPt=inner.getBoundingClientRect().height*72/96;
    return hPt<=availH;
  };
  const pages=[];
  let pos=0;
  try{
    while(pos<es.length){
      const isFirst=pages.length===0;
      const maxEnd=explicitN?Math.min(es.length,pos+explicitN):es.length;
      if(fits(es.slice(pos,maxEnd),isFirst)){
        pages.push(es.slice(pos,maxEnd));
        pos=maxEnd;
        continue;
      }
      let lo=pos+1,hi=maxEnd,best=pos+1;
      while(lo<=hi){
        const mid=(lo+hi)>>1;
        if(fits(es.slice(pos,mid),isFirst)){best=mid;lo=mid+1}
        else{hi=mid-1}
      }
      pages.push(es.slice(pos,best));
      pos=best;
    }
  }finally{
    box.remove();
  }
  return pages;
}
function tocBody(es,opts){
  const merged=opts?Object.assign({},S,opts):S;
  const norm=__v27NormalizeTocState(merged);
  const items=(opts&&opts.filterByDetail)?(es||[]).filter(e=>tocOK(e,merged)):(es||[]);
  const sepStyle=(norm.sepColor||norm.sepSize)?' style="'+(norm.sepColor?'color:'+esc(norm.sepColor)+';':'')+(norm.sepSize?'font-size:'+norm.sepSize+'pt;':'')+'"':'';
  const sp='<span class="toc-sep"'+sepStyle+'>'+esc(norm.sep)+'</span>';
  const renderPg=(idx,inFlow)=>{
    if(norm.pgStyle==='none')return '';
    if(norm.pgStyle==='paren')return '<span class="toc-pg-paren">(עמ׳\u00A0<span class="toc-page-no" data-toc-i="'+idx+'">—</span>)</span>';
    if(norm.pgStyle==='side'||inFlow)return (inFlow?'\u00A0':'')+'<span class="toc-page-no'+(inFlow?'':' toc-pg-side')+'" data-toc-i="'+idx+'">—</span>';
    return '<span class="dots"></span><span class="toc-page-no" data-toc-i="'+idx+'">—</span>';
  };
  const renderRow=(e,forceKind)=>{
    const k=forceKind||e.kind||'title';
    const noInd=norm.indent===false?' no-ind':'';
    const haCls=' toc-ha-'+norm.headAlign;
    const pgCls=' toc-pgs-'+norm.pgStyle;
    return '<div class="toc-row k-'+k+noInd+haCls+pgCls+'"><span class="toc-title">'+esc(e.text)+'</span>'+renderPg(e.idx,false)+'</div>';
  };
  if(norm.layout==='chap'){
    let h='<div class="toc-list toc-chap toc-ha-'+norm.headAlign+' toc-sa-'+norm.subAlign+'">',subs=[];
    const fl=()=>{if(subs.length){h+='<div class="toc-subs toc-sa-'+norm.subAlign+'">'+subs.join(' '+sp+' ')+'</div>';subs=[]}};
    items.forEach(e=>{
      if((e.kind||'title')==='title'){
        fl();
        h+=renderRow(e,'title');
      }else{
        subs.push('<span class="toc-sub-it k-'+(e.kind||'sub')+'">'+esc(e.text)+'</span>');
      }
    });
    fl();
    return h+'</div>';
  }
  if(norm.layout==='flow'){
    return '<div class="toc-flow toc-sa-'+norm.subAlign+' toc-ha-'+norm.headAlign+'">'+items.map(e=>'<span class="toc-it k-'+(e.kind||'title')+'"><span class="toc-title">'+esc(e.text)+'</span>'+renderPg(e.idx,true)+'</span>').join(' '+sp+' ')+'</div>';
  }
  const hasH1=items.some(e=>(e.kind||'title')==='title');
  const colsCls=norm.layout==='cols2'?(' toc-cols2'+(norm.colRule?' toc-col-rule':'')):'';
  return '<div class="toc-list'+colsCls+(hasH1?'':' toc-no-h1')+' toc-ha-'+norm.headAlign+'">'+items.map(e=>renderRow(e)).join('')+'</div>';
}
function tocKset(){
  commit();
  S.tocK=[$('tk1').checked&&'title',$('tk2').checked&&'sub',$('tk3').checked&&'h3'].filter(Boolean);
  const h1=$('tk1').checked,h2=$('tk2').checked,h3=$('tk3').checked;
  if(h1&&h2&&h3)S.tocDetail='all';
  else if(h1&&h2&&!h3)S.tocDetail='12';
  else if(h1&&!h2&&!h3)S.tocDetail='1';
  else S.tocDetail='custom';
  commit();
  if(typeof window.__v27SyncTocPaneUi==='function')window.__v27SyncTocPaneUi();
  sched();
}
['tk1','tk2','tk3'].forEach(i=>$(i).onchange=tocKset);
$('tocf').onchange=()=>{
  commit();
  S.tocF=$('tocf').value;
  S.tocLayout=S.tocF==='chap'?'chap':S.tocF==='flow'?'flow':S.tocF==='cols2'?'cols2':'list';
  if(S.tocLayout==='chap'&&!S.tocS){S.tocS='◇';if($('tocs'))$('tocs').value='◇'}
  commit();
  if(typeof window.__v27SyncTocPaneUi==='function')window.__v27SyncTocPaneUi();
  sched();
};
$('tocs').onchange=()=>{
  commit();
  S.tocS=$('tocs').value;
  commit();
  if(typeof window.__v27SyncTocPaneUi==='function')window.__v27SyncTocPaneUi();
  sched();
};

// ---- שורה אחרונה ממורכזת
$('lcb').onchange=()=>{commit();S.lcb=$('lcb').checked;document.body.classList.toggle('lcb',!!S.lcb);commit();sched()};
function lcOn(p){const c=p.classList;if(c.contains('nlc'))return false;if(c.contains('lc'))return true;return !!S.lcb&&(c.contains('s-body')||c.contains('s-quote'))}
function toggleLC(){
  const b=blocks();if(!b.length)return say('לחצו בתוך הפסקה שרוצים לשנות');
  const on=b.every(lcOn);commit();
  b.forEach(x=>{const base=!!S.lcb&&(x.classList.contains('s-body')||x.classList.contains('s-quote'));if(on){x.classList.remove('lc');if(base)x.classList.add('nlc')}else{x.classList.remove('nlc');if(!base)x.classList.add('lc')}});
  commit();sched();say(on?'השורה האחרונה בפסקה חזרה ליישור הרגיל.':'השורה האחרונה בפסקה ממורכזת.')}
$('lcbtn').onclick=toggleLC;

// ---- גלריה: סגירה


// ---- גלריה: חזרה בלי לשמור / שמירה
function galBack(){
  try{const sn=JSON.parse(window.__gsn||'null');
    if(sn){Object.keys(S).forEach(k=>{if(!(k in sn))delete S[k]});adopt(sn);setUI();render();sched()}}catch(e){}
  $('galclose').click()}
$('galback').onclick=galBack;$('galx').onclick=galBack;$('galsv').onclick=()=>$('galclose').click();

// ---- שמירה בכונן נייד (מצב סייפר): שמירה אוטומטית לקובץ שנבחר, או תזכורת
var USB={h:null,name:'',last:'',timer:null,snooze:0};
function projJson(){return JSON.stringify({S,html:clean(ed.innerHTML)})}
(function(){
  const FSA=!!(window.showSaveFilePicker&&window.showOpenFilePicker);
  const sec=document.querySelector('section.sp[data-p=x]');
  const g=document.createElement('div');g.className='grp fold';g.id='gusb';
  g.innerHTML='<h3>שמירה בכונן נייד (מצב סייפר)</h3>'
   +'<p class="hint">במחשב ציבורי או במצב סייפר: בוחרים פעם אחת קובץ פרויקט (<code>.json</code>) על הכונן הנייד, והעבודה נשמרת בו אוטומטית בזמן העריכה. <b>שימו לב:</b> אל תבחרו קובץ Word (<code>.docx</code>) קיים לשמירה האוטומטית, אלא קובץ <code>.json</code> חדש.</p>'
   +'<div class="frow"><button class="btn pri" id="usbpick" type="button">בחירת קובץ לשמירה אוטומטית (.json)</button><button class="btn" id="usbopen" type="button">המשך מקובץ שמור (.json)</button></div>'
   +'<label class="f">כל כמה זמן לשמור<select id="usbint"><option value="20">כל 20 שניות</option><option value="60" selected>כל דקה</option><option value="180">כל 3 דקות</option></select></label>'
   +'<div class="hint" id="usbst"></div>'
   +'<p class="hint">'+(FSA?'הדפדפן מאפשר שמירה שקטה: אחרי הבחירה הראשונה אין עוד חלונות.':'בסביבה הזו תופיע תזכורת בזמן העריכה, ולחיצה אחת פותחת את חלון השמירה כדי לשמור על הכונן הנייד.')+'</p>';
  const h=g.querySelector('h3');h.onclick=()=>g.classList.toggle('fold');sec.prepend(g);
  const bn=document.createElement('div');bn.id='usbbn';bn.hidden=true;bn.innerHTML='<span>יש שינויים שלא נשמרו בכונן</span><button class="btn pri" id="usbnow" type="button">שמירה עכשיו</button><button class="btn" id="usblater" type="button">אחר כך</button>';document.body.append(bn);
  const st=m=>{$('usbst').textContent=m};
  const hm=()=>new Date().toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});
  async function write(force){
    const t=projJson();if(!force&&t===USB.last)return;
    if(USB.h){
      if(/\.(docx?|pdf)$/i.test(USB.name||'')){USB.h=null;st('השמירה נעצרה כדי להגן על קובץ ה-Word המקורי. בחרו קובץ .json');return}
      try{const w=await USB.h.createWritable();await w.write(t);await w.close();USB.last=t;st('מחובר לקובץ «'+USB.name+'». נשמר אוטומטית ב-'+hm())}catch(e){st('השמירה האוטומטית נכשלה: '+(e.message||e))}}}
  async function manual(){const safeName=(USB.name||'ספר.json').replace(/\.(docx?|pdf)$/i,'')+'.json'.replace(/\.json\.json$/i,'.json');const ok=await saveOut(safeName,'application/json',new Blob([projJson()],{type:'application/json'}));if(ok){USB.last=projJson();bn.hidden=true;st('נשמר ידנית ב-'+hm())}}
  function tick(){
    if(USB.h){write(false);return}
    if(USB.mode==='remind'&&projJson()!==USB.last&&Date.now()>USB.snooze)bn.hidden=false}
  function start(){clearInterval(USB.timer);USB.timer=setInterval(tick,(+$('usbint').value||60)*1000)}
  $('usbint').onchange=()=>{if(USB.h||USB.mode)start()};
  $('usbnow').onclick=manual;$('usblater').onclick=()=>{bn.hidden=true;USB.snooze=Date.now()+(+$('usbint').value||60)*1000};
  $('usbpick').onclick=async()=>{
    if(FSA){try{const h=await window.showSaveFilePicker({suggestedName:((S.l1||'ספר')+'_'+(S.l2||'')).replace(/_$/,'')+'.json',types:[{description:'פרויקט עורך ספרים (.json)',accept:{'application/json':['.json']}}]});
      if(/\.(docx?|pdf)$/i.test(h.name||'')){await uiAlert('לא ניתן לשמור שמירה אוטומטית על קובץ Word (.docx) או PDF כי זה יהרוס את הקובץ המקורי! אנא בחרו שם קובץ חדש עם סיומת .json');return}
      USB.h=h;USB.name=h.name;await write(true);start();say('השמירה האוטומטית פעילה')}catch(e){if(e&&e.name!=='AbortError')st('לא ניתן להתחבר לקובץ: '+(e.message||e))}}
    else{USB.mode='remind';await manual();start();st('מצב תזכורת פעיל. תופיע הודעה כשיש שינויים שלא נשמרו.')}};
  $('usbopen').onclick=async()=>{
    if(FSA){try{const [h]=await window.showOpenFilePicker({types:[{description:'פרויקט עורך ספרים (.json)',accept:{'application/json':['.json']}}]});
      if(/\.(docx?)$/i.test(h.name||'')){const f=await h.getFile();await importDocx(await f.arrayBuffer(),f.name);return}
      const f=await h.getFile();await loadProject(await f.text());USB.h=h;USB.name=h.name;USB.last=projJson();st('מחובר לקובץ «'+h.name+'». השינויים יישמרו בו אוטומטית.');start()}catch(e){if(e&&e.name!=='AbortError')st('לא ניתן לפתוח: '+(e.message||e))}}
    else{USB.mode='remind';const r=await pickIn(['json'],true);if(r){await loadProject(r.text);USB.name=r.name||'ספר.json';USB.last=projJson();start();st('הקובץ נפתח. מצב תזכורת פעיל.')}}};
  addEventListener('beforeunload',e=>{if((USB.h||USB.mode)&&projJson()!==USB.last){e.preventDefault();e.returnValue=''}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&USB.h)write(false)});
})();

// ---- תצוגה
$('zm').onchange=()=>{S.zm=$('zm').value;fit();sched()};
$('gps').after($('gzm'));
(function(){let t=null;const go=()=>{clearTimeout(t);t=setTimeout(()=>{try{fit()}catch(e){}},60)};
  try{new ResizeObserver(go).observe($('pagesWrap'))}catch(e){}
  addEventListener('resize',go);setTimeout(go,300);setTimeout(go,1200)})();

$('pk').onchange=()=>{S.pk=$('pk').value;applyV9();render();sched()};
function applyCoverShiftsLive(){
  const dt=typeof cvDyTop==='function'?cvDyTop():0;
  const db=typeof cvDyBot==='function'?cvDyBot():0;
  document.querySelectorAll('#galpanes .gpane[data-id=cov] .page.cvc, #pages .page.cvc').forEach(p=>{
    if(dt)p.style.setProperty('--cvdy-top',dt.toFixed(1)+'pt');else p.style.removeProperty('--cvdy-top');
    if(db)p.style.setProperty('--cvdy-bot',db.toFixed(1)+'pt');else p.style.removeProperty('--cvdy-bot');
    p.style.removeProperty('--cvdy');
  });
}
if($('cvdy'))$('cvdy').oninput=()=>{const v=$('cvdy').value;S.cvdy=v===''?null:v;S.cvdyTop=S.cvdy;if($('cvdyTop'))$('cvdyTop').value=v;applyCoverShiftsLive();sched()};
if($('cvdyTop'))$('cvdyTop').oninput=()=>{const v=$('cvdyTop').value;S.cvdyTop=v===''?null:v;S.cvdy=null;if($('cvdy'))$('cvdy').value=v;applyCoverShiftsLive();sched()};
if($('cvdyBot'))$('cvdyBot').oninput=()=>{const v=$('cvdyBot').value;S.cvdyBot=v===''?null:v;applyCoverShiftsLive();sched()};
if($('cvdyTopRst'))$('cvdyTopRst').onclick=()=>{commit();S.cvdyTop=null;S.cvdy=null;if($('cvdyTop'))$('cvdyTop').value='';if($('cvdy'))$('cvdy').value='';applyCoverShiftsLive();commit();sched();say('מרווח הכותרת הראשית חזר לברירת המחדל של השער')};
if($('cvdyBotRst'))$('cvdyBotRst').onclick=()=>{commit();S.cvdyBot=null;if($('cvdyBot'))$('cvdyBot').value='';applyCoverShiftsLive();commit();sched();say('מרווח הכותרת התחתונה חזר לברירת המחדל של השער')};
(function verifyOrnamentAssetsOnBoot(){
  // All ornament SVGs are now embedded inline in css/ornaments-inline.css as data URIs.
})();

// ---- מילה ראשונה גדולה (השורה השנייה מתחילה אחריה)
function fwdOn(p){const c=p&&p.classList;if(!c||c.contains('nfd'))return false;if(c.contains('fd'))return true;return !!S.fwd&&(c.contains('s-body')||c.contains('s-quote'))}
function fwdDo(p){
  if(!p||p.nodeType!==1||!fwdOn(p))return false;
  const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT,{acceptNode:n=>(n.parentElement&&n.parentElement.closest('sup.fnref'))?NodeFilter.FILTER_REJECT:(n.data.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP)});
  const n=w.nextNode();if(!n)return false;
  const m=/^(\s*)(\S+)/.exec(n.data);if(!m)return false;
  let fw0=m[2];const cut=fw0.search(/[־—–\/]/);if(cut>0&&cut<fw0.length-1)fw0=fw0.slice(0,cut+1);if(fw0.length>14)return false;
  const sp=document.createElement('span');sp.className='fwd';sp.textContent=fw0;
  n.data=n.data.slice(m[1].length+fw0.length);n.parentNode.insertBefore(sp,n);
  if(m[1])n.parentNode.insertBefore(document.createTextNode(m[1]),sp);
  p.classList.add('fwdp');return true}
$('fwd').onchange=()=>{S.fwd=$('fwd').value;applyV9();sched()};
document.addEventListener('pointerdown',e=>{const p=e.target&&e.target.closest&&e.target.closest('#pages .mc p[data-i],#ed p');if(p){const idx=p.dataset&&p.dataset.i!=null?+p.dataset.i:[...ed.children].indexOf(p);if(idx>=0)window.__v20LastBlockIdx=idx}},true);
$('fwdbtn').onclick=(ev)=>{
  const forceAll=!!(ev&&ev.shiftKey);
  if(window._flushLiveEdit)window._flushLiveEdit();
  let b=forceAll?[]:blocks();
  if(!forceAll&&!b.length&&window._mapSel&&window._mapSel(true))b=blocks();
  if(!forceAll&&!b.length&&window.__v20LastBlockIdx!=null&&ed.children[window.__v20LastBlockIdx]){
    const lp=ed.children[window.__v20LastBlockIdx];
    if(lp&&(lp.classList.contains('s-body')||lp.classList.contains('s-quote')))b=[lp];
  }
  if(!b.length||forceAll){
    commit();
    S.fwd=S.fwd?'':'1.2';
    if($('fwd'))$('fwd').value=S.fwd;
    ed.querySelectorAll('p.fd,p.nfd').forEach(x=>x.classList.remove('fd','nfd'));
    applyV9();mark();render();sched();commit();
    return say(S.fwd?'הופעל «חלון» מתחת למילה הראשונה בכל קטעי הספר! (אפשר לשנות גודל ב-גלריה ← פסקה)':'בוטל ה«חלון» מכל קטעי הספר.');
  }
  const on=b.every(fwdOn);commit();
  b.forEach(x=>{const base=!!S.fwd&&(x.classList.contains('s-body')||x.classList.contains('s-quote'));if(on){x.classList.remove('fd');if(base)x.classList.add('nfd');else x.classList.remove('nfd')}else{x.classList.remove('nfd');if(!base)x.classList.add('fd');else x.classList.remove('fd')}});
  if(!on&&!S.fwd){document.body.style.setProperty('--fwdk','1')}
  commit();mark();render();sched();say(on?'ה«חלון» בוטל בפסקה זו. (לביטול/הפעלה בכל הספר: Shift+לחיצה על Aא או גלריה ← פסקה)':'הוחל «חלון» מתחת למילה הראשונה בפסקה — השורה השנייה מתחילה אחריה. (לכל הספר: Shift+לחיצה על Aא)')};
