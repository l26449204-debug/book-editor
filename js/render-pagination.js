// ---- pagination (CSS columns: each column = one page)
const mk=l=>l[0]=='*'?'<b>'+esc(l.slice(1))+'</b>':(i=>i>0&&i<25?'<b>'+esc(l.slice(0,i+1))+'</b>'+esc(l.slice(i+1)):esc(l))(l.indexOf(':'));
let CV_EL=null,CV_RANGE=null;
function plainOfHtml(h){if(!h)return '';const t=document.createElement('template');t.innerHTML=String(h).replace(/\u200B/g,'').replace(/<br\s*\/?>/gi,'\n');return t.content.textContent||''}
function sanitizeCvLine(html){const t=document.createElement('template');t.innerHTML=String(html||'').replace(/\u200B/g,'');t.content.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'));return inl(t.content).replace(/^(<br\s*\/?>)+|(<br\s*\/?>)+$/gi,'')}
const ddCount=()=>{if(S.dd===false)return 0;if(S.ddn!==undefined)return Math.max(0,Math.min(5,+S.ddn||0));return S.dd?1:0};
function syncCvRichFromPlain(){
  S.cvRich=S.cvRich||{};S.cvPlain=S.cvPlain||{};
  ['c1','c2','dt','dt_1','dt_2','dt_3','dt_4'].forEach(k=>{if(S[k]===undefined&&k.startsWith('dt_'))S[k]=S.dt||'הקדשה';const curP=String(S[k]||'');if(S.cvRich[k]===undefined||S.cvPlain[k]!==curP){S.cvRich[k]=esc(curP);S.cvPlain[k]=curP}});
  ['cs','ca','ce','cr','cz','cz_1','cz_2','cz_3','cz_4'].forEach(k=>{if(S[k]===undefined&&k.startsWith('cz_'))S[k]=DEF_CZ;const curP=String(S[k]||''),lines=curP.split('\n');if(!Array.isArray(S.cvRich[k])||S.cvPlain[k]!==curP){S.cvRich[k]=lines.map(l=>(k==='ca'||k==='cr'||/^cz(_\d+)?$/.test(k))?mk(l):esc(l));S.cvPlain[k]=curP}});
}
function cvGetHtml(k){syncCvRichFromPlain();return S.cvRich[k]||''}
function cvGetLines(k){syncCvRichFromPlain();const arr=S.cvRich[k];return(Array.isArray(arr)&&arr.length)?arr:['']}
function cvSyncInputs(){
  try{['c1','c2','cs','ca','ce','l1','l2','dt','cr','cz','toct'].forEach(id=>{const e=$(id);if(e&&document.activeElement!==e)e.value=(id==='toct'?S.tocT:S[id])??''});
    if($('bk1')&&document.activeElement!==$('bk1'))$('bk1').value=S.c1||'';
    if($('bk2')&&document.activeElement!==$('bk2'))$('bk2').value=S.c2||'';
    if($('ddn')&&document.activeElement!==$('ddn'))$('ddn').value=String(ddCount());
  }catch(e){}
}
function cvSetLine(k,idx,rawHtml){
  syncCvRichFromPlain();
  const cleanH=sanitizeCvLine(rawHtml);
  if(k==='hdr'){
    const txt=plainOfHtml(cleanH).replace(/\n/g,' ').trim();
    const sp=txt.indexOf(' ');
    S.l1=S.c1=sp>0?txt.slice(0,sp):txt;
    S.l2=S.c2=sp>0?txt.slice(sp+1):'';
    S.cvRich.c1=esc(S.c1);S.cvPlain.c1=S.c1;
    S.cvRich.c2=esc(S.c2);S.cvPlain.c2=S.c2;
    if(S.hct==='chap')S.hct='alt';
  }else if(k==='c1'||k==='c2'||/^dt(_\d+)?$/.test(k)){
    S.cvRich[k]=cleanH;S[k]=plainOfHtml(cleanH).replace(/\n/g,' ');S.cvPlain[k]=S[k];
    if(k==='c1')S.l1=S.c1;if(k==='c2')S.l2=S.c2;
  }else if(k==='toct'){
    S.tocT=plainOfHtml(cleanH).replace(/\n/g,' ').trim()||'תוכן עניינים';
  }else if(k==='div'){
    const p=ed.children[idx];
    if(p&&p.classList.contains('s-div'))p.innerHTML=cleanH||'<br>';
  }else if(k==='fna'||k==='fnb'){
    const fnDiv=document.createElement('div');
    fnDiv.innerHTML=String(rawHtml||'');
    fnDiv.querySelectorAll('.fnno').forEach(el=>el.remove());
    let fnVal='';
    if(typeof window.sanitizeFnRichHtml==='function'){
      fnVal=window.sanitizeFnRichHtml(fnDiv.innerHTML);
    }else{
      fnDiv.innerHTML=String(rawHtml||'').replace(/<span[^>]*class="[^"]*fn-psep[^"]*"[^>]*>[\s\S]*?<\/span>/gi,'\n').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(div|p)>/gi,'\n').replace(/<(div|p)\b[^>]*>/gi,'');
      fnVal=(fnDiv.textContent||'').replace(/\u200B/g,'').replace(/\r/g,'').split('\n').map(l=>l.trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
    }
    if(k==='fna'){S.fns=S.fns||{};S.fns[String(idx)]=fnVal;try{refreshFnList()}catch(e){}}
    else{S.fnb=S.fnb||{};S.fnb[String(idx)]=fnVal;try{refreshFnListB()}catch(e){}}
  }else{
    const arr=[...cvGetLines(k)];
    const val=cleanH.replace(/<br\s*\/?>/gi,' ');
    arr[idx]=val||((k==='cr'||/^cz(_\d+)?$/.test(k))?'\u200B':'');
    S.cvRich[k]=arr;S[k]=arr.map(plainOfHtml).join('\n');S.cvPlain[k]=S[k];
  }
  cvSyncInputs();
}
function cvLineGroups(k,ph){
  if(k==='cr'&&!(S.cr&&S.cr.trim()))S.cr=DEF_CR;
  if(/^cz(_\d+)?$/.test(k)&&!(S[k]&&S[k].trim()))S[k]=DEF_CZ;
  const ls=cvGetLines(k),groups=[];let cur=[];
  ls.forEach((h,i)=>{
    if(h===''&&ls.length>1){if(cur.length){groups.push(cur);cur=[]}}
    else{
      const disp=String(h||'').replace(/\u200B/g,'');
      cur.push(`<div class="cvline" data-cv="${k}" data-cv-idx="${i}" data-cv-ph="${ph}"${!plainOfHtml(disp).trim()?' data-empty="1"':''}>${disp}</div>`);
    }
  });
  if(cur.length)groups.push(cur);
  if(!groups.length)groups.push([`<div class="cvline" data-cv="${k}" data-cv-idx="0" data-cv-ph="${ph}" data-empty="1"></div>`]);
  return groups.map(g=>g.join(''));
}
const CSTS=['pill','orn','strips','frame','panel','tex','classic','notch','royal_arch','pillars','gate','damask','baroque'],PSTS=['plain','orn','frame','simple','notch','framed','sidestrip'],DDS=['lamp','frame','simple','fil','boxes','memorial'],DVS=['pill','band','frame','line','box2'];
const cstOf=()=>CSTS.includes(S.cst)?S.cst:(S.oc?'orn':'frame'),pstOf=()=>PSTS.includes(S.pst)?S.pst:(S.op?'orn':'plain');
const credBlocks=()=>cvLineGroups('cr','שורת פרטים – לחצו לעריכה');
const credPage=()=>{const st=pstOf();if(st==='orn')return credPh();
  const bl=credBlocks();
  if(st!=='plain'){return `<section class="page cvr crx crx-${st}"><div class="bg"></div>${st==='simple'?'<div class="crx-top"></div>':''}<div class="crx-in">${bl.map((b,i)=>(i?'<div class="spf"></div>':'')+`<div class="cb">${b}</div>`).join('')}</div></section>`}
  return `<section class="page cvr"><div class="pat side"></div><div class="cred">${bl.join('<hr>')}</div></section>`};
const cvDyTop=()=>{const raw=(S.cvdyTop!==undefined&&S.cvdyTop!==null&&S.cvdyTop!=='')?S.cvdyTop:S.cvdy;const n=parseFloat(raw);return isFinite(n)?Math.max(-10,Math.min(20,n))*14:0};
const cvDyBot=()=>{const n=parseFloat(S.cvdyBot);return isFinite(n)?Math.max(-10,Math.min(20,n))*14:0};
const cvDy=cvDyTop;
const coverPage=lg=>{const dt=cvDyTop(),db=cvDyBot(),h=coverPage0(lg).replace('class="page ','class="page cvc ');const st=[];if(dt)st.push('--cvdy-top:'+dt.toFixed(1)+'pt');if(db)st.push('--cvdy-bot:'+db.toFixed(1)+'pt');return st.length?h.replace(/^<section([^>]*)>/,'<section$1 style="'+st.join(';')+'">'):h};
const coverPage0=lg=>{const st=cstOf();if(st==='orn')return coverPh(lg);if(st!=='pill')return coverX(st,lg);
  const t1=S.c1.trim(),t2=S.c2.trim(),csL=cvGetLines('cs'),caL=cvGetLines('ca'),ceL=cvGetLines('ce');
  return `<section class="page cvr"><div class="pat"></div><div class="pill cov"><div class="ct"><div class="cvfit" data-cv="c1" data-cv-idx="0" data-cv-ph="כותרת ראשית – שורה 1"${!t1?' data-empty="1"':''}>${cvGetHtml('c1')}</div><div class="cvfit" data-cv="c2" data-cv-idx="0" data-cv-ph="כותרת ראשית – שורה 2"${!t2?' data-empty="1"':''}>${cvGetHtml('c2')}</div></div><div class="cs">${csL.map((h,i)=>`<div class="cvfit" data-cv="cs" data-cv-idx="${i}" data-cv-ph="כותרת משנה"${!plainOfHtml(h).trim()?' data-empty="1"':''}>${h}</div>`).join('')}</div><div class="ca">${caL.map((h,i)=>`<div class="cvfit" data-cv="ca" data-cv-idx="${i}" data-cv-ph="שורת מחבר"${!plainOfHtml(h).trim()?' data-empty="1"':''}>${h}</div>`).join('')}</div><div class="ce">${ceL.map((h,i)=>`<div class="cvfit" data-cv="ce" data-cv-idx="${i}" data-cv-ph="שורת מהדורה"${!plainOfHtml(h).trim()?' data-empty="1"':''}>${h}</div>`).join('')}</div></div></section>`};
function coverX(st,lg){const t1=S.c1.trim(),t2=S.c2.trim(),csL=cvGetLines('cs'),caL=cvGetLines('ca'),ceL=cvGetLines('ce');
  return `<section class="page cvr cvx cvx-${st}"><div class="bg"></div><div class="cvx-in"><div class="cvx-g1"><div class="cvx-t"><div class="cvfit${t2&&t1.length<=4?' pre':''}" data-cv="c1" data-cv-idx="0" data-cv-ph="כותרת ראשית – שורה 1"${!t1?' data-empty="1"':''}>${cvGetHtml('c1')}</div><div class="cvfit" data-cv="c2" data-cv-idx="0" data-cv-ph="כותרת ראשית – שורה 2"${!t2?' data-empty="1"':''}>${cvGetHtml('c2')}</div></div>${st==='frame'||st==='classic'||st==='strips'||st==='notch'?'<div class="cvx-fl"></div>':''}<div class="cvx-s">${csL.map((h,i)=>`<div class="cvfit ${i?'sm':'bn'}" data-cv="cs" data-cv-idx="${i}" data-cv-ph="כותרת משנה"${!plainOfHtml(h).trim()?' data-empty="1"':''}>${h}</div>`).join('')}</div></div><div class="cvx-g2"><div class="cvx-a">${caL.map((h,i)=>`<div class="cvfit" data-cv="ca" data-cv-idx="${i}" data-cv-ph="שורת מחבר"${!plainOfHtml(h).trim()?' data-empty="1"':''}>${h}</div>`).join('')}</div><div class="cvx-e">${ceL.map((h,i)=>`<div class="cvfit" data-cv="ce" data-cv-idx="${i}" data-cv-ph="שורת מהדורה"${!plainOfHtml(h).trim()?' data-empty="1"':''}>${h}</div>`).join('')}</div>${S.hs==='lg'?`<div class="cvx-lg">${lg}</div>`:''}</div></div></section>`}
function dedPage(pIdx){const p=+pIdx||0,dtK=p?'dt_'+p:'dt',czK=p?'cz_'+p:'cz';if(S[dtK]===undefined)S[dtK]=S.dt||'הקדשה';if(!(S[czK]&&S[czK].trim()))S[czK]=DEF_CZ;
  const _dk=p?'dds_'+p:'dds',st=DDS.includes(S[_dk])?S[_dk]:(DDS.includes(S.dds)?S.dds:'lamp'),ps=cvLineGroups(czK,'שורת הקדשה – לחצו לעריכה'),ti=(S[dtK]||'').trim(),tiH=cvGetHtml(dtK);
  if(st==='boxes'){const n=ps.length,bx=n<=1?`<div class="ddx-bx one">${ps[0]||''}</div>`:`<div class="ddx-bx b1">${ps[0]}</div><div class="ddx-bx b2">${ps.slice(1).map((x,i)=>i?`<div class="pg2">${x}</div>`:`<div>${x}</div>`).join('')}</div>`;
    return `<section class="page cvr ddx ddx-boxes"><div class="bg"></div>${n<=1?'<div class="ddx-ring"></div>':''}<div class="ddx-vs" data-cv="${dtK}" data-cv-idx="0" data-cv-ph="כותרת הקדשה"${!ti?' data-empty="1"':''}>${tiH}</div>${bx}</section>`}
  return `<section class="page cvr ddx ddx-${st}"><div class="bg"></div>${st==='lamp'?'<div class="ddx-card"></div><div class="ddx-lampi"></div>':''}<div class="ddx-in">${st!=='lamp'&&st!=='fil'&&st!=='memorial'?'<div class="ddx-fl"></div>':''}<div class="ddx-h cvfit" data-cv="${dtK}" data-cv-idx="0" data-cv-ph="כותרת הקדשה"${!ti?' data-empty="1"':''}>${tiH}</div><div class="ddx-b">${ps.map(x=>`<div class="pg">${x}</div>`).join('')}</div></div></section>`}
const divPage=(t,idx)=>{const st=DVS.includes(S.dvs)?S.dvs:'pill',da=idx!==undefined?` data-cv="div" data-cv-idx="${idx}" data-cv-ph="שם החלק – לחצו לעריכה"${!String(t||'').trim()?' data-empty="1"':''}`:'',delBtn=idx!==undefined?`<button type="button" class="v20-div-del v20-ui-only" contenteditable="false" data-del-div="${idx}" title="מחיקת עמוד שער חלק זה (אפשר לבטל ב-Ctrl+Z)">✕ מחק שער חלק</button>`:'';
  if(st==='pill')return `<section class="page cvr">${delBtn}<div class="pat top"></div><div class="pill dv"><i></i><span class="cvfit"${da}>${esc(t)}</span><i></i></div></section>`;
  return `<section class="page cvr dvx dvx-${st}">${delBtn}<div class="bg"></div><div class="dvx-in">${st==='band'?'<div class="fl2"></div>':''}<div class="dvx-t cvfit"${da}>${esc(t)}</div>${st==='band'?'<div class="fl2"></div>':''}</div></section>`};
function coverPh(lg){const t1=S.c1.trim(),t2=S.c2.trim(),csL=cvGetLines('cs'),n1=Math.ceil(csL.length/2),bn=(a,off)=>a.map((h,i)=>`<div class="cvfit${i?' sm':''}" data-cv="cs" data-cv-idx="${i+off}" data-cv-ph="כותרת משנה"${!plainOfHtml(h).trim()?' data-empty="1"':''}>${h}</div>`).join(''),
  caL=cvGetLines('ca'),ceL=cvGetLines('ce'),
  ft=caL.map((h,i)=>`<div class="cvfit" data-cv="ca" data-cv-idx="${i}" data-cv-ph="שורת מחבר"${!plainOfHtml(h).trim()?' data-empty="1"':''}>${h}</div>`).join('')+ceL.map((h,i)=>`<div class="cvfit sm" data-cv="ce" data-cv-idx="${i}" data-cv-ph="שורת מהדורה"${!plainOfHtml(h).trim()?' data-empty="1"':''}>${h}</div>`).join('');
  return `<section class="page cvr cvph"><div class="cvph-bg"></div><div class="cvph-t"><div class="cvfit" data-cv="c1" data-cv-idx="0" data-cv-ph="כותרת ראשית – שורה 1"${!t1?' data-empty="1"':''}>${cvGetHtml('c1')}</div><div class="cvfit" data-cv="c2" data-cv-idx="0" data-cv-ph="כותרת ראשית – שורה 2"${!t2?' data-empty="1"':''}>${cvGetHtml('c2')}</div></div><div class="cvph-b cvph-b1">${bn(csL.slice(0,n1),0)}</div><div class="cvph-b cvph-b2">${bn(csL.slice(n1),n1)}</div><div class="cvph-f">${ft}</div>${S.hs==='lg'?`<div class="cvph-lg">${lg}</div>`:''}</section>`}
function credPh(){const bl=credBlocks(),z=(S.dd===false||ddCount()>0)?'':(S.cz||'').trim(),zG=z?cvLineGroups('cz','שורת הקדשה – לחצו לעריכה'):[];let h='<div class="fl"></div>';
  bl.forEach((b,i)=>{h+=`<div class="cb">${b}</div>`+(i===0&&bl.length>1?'<div class="fl"></div>':`<div class="sm${i%2?' f':''}"></div>`)});
  return `<section class="page cvr crph"><div class="crph-bg"></div>${zG.length?`<div class="crph-z"><div>${zG.join('<br>')}</div></div>`:''}<div class="crph-t">${h}</div></section>`}
function fitCover(root){const scope=root||document,pre=root?'':'#pages ';scope.querySelectorAll(pre+'.cvfit').forEach(el=>{if(!el.textContent.trim())return;el.style.fontSize='';if(el.querySelector('[data-z]')){el.style.whiteSpace='normal';return}el.style.whiteSpace='';const cw=el.clientWidth;if(!cw||el.scrollWidth<=cw+1)return;let fs=parseFloat(getComputedStyle(el).fontSize),g=60;while(g-->0&&el.scrollWidth>cw+1&&fs>6){fs-=.8;el.style.fontSize=fs+'px'}});scope.querySelectorAll(pre+'.ddx-in, '+pre+'.ddx-bx').forEach(box=>{box.style.fontSize='';box.style.lineHeight='';box.style.justifyContent='';box.querySelectorAll('.ddx-b,.pg,.pg2,.ddx-fl,.ddx-h').forEach(ch=>{ch.style.marginBottom='';ch.style.marginTop='';ch.style.lineHeight=''});const ch=box.clientHeight;if(!ch||box.scrollHeight<=ch+1)return;box.style.justifyContent='flex-start';if(box.scrollHeight<=ch+1)return;const cs=getComputedStyle(box),baseFs=parseFloat(cs.fontSize)||15;let scale=1,g=45;while(g-->0&&box.scrollHeight>ch+1&&scale>0.52){scale=Math.max(0.5,scale-0.04);box.style.fontSize=Math.max(7,baseFs*scale).toFixed(2)+'px';box.style.lineHeight=String(Math.max(1.25,1.72*scale+0.25));if(scale<=0.88){box.querySelectorAll('.pg,.ddx-h,.ddx-fl').forEach(el=>{el.style.marginBottom=Math.max(2,Math.round(8*scale))+'pt'})}}})}
let PM=[],lastG=-1,_lastRenderTs=0;
function count(html,cls,fill,two,ch0){

  const inner=two?`<div class="${cls} two" id="mm">${html}</div>`:`<div class="${cls}" id="mm">${html}</div>`;
  $('meas').innerHTML=inner;const mm=$('mm'),R=mm.getBoundingClientRect(),step=(two?(marg().w-marg().cg)/2+marg().cg:marg().w+marg().cg)*96/72;
  let min=R.right;[...mm.children].forEach(c=>{const r=c.getBoundingClientRect();if(r.width&&r.left<min)min=r.left});
  const cols=Math.max(1,Math.floor((R.right-min-2)/step)+1),n=two?Math.ceil(cols/2):cols,hd=[],pageOf=[];let ch=ch0||'';
  [...mm.children].forEach(c=>{const r=c.getBoundingClientRect();let col=Math.max(0,Math.floor((R.right-r.right)/step+.1));let pg=two?Math.floor(col/2):col;if(fill&&c.dataset.i!==undefined){fill(+c.dataset.i,pg);pageOf[+c.dataset.i]=pg}if(c.classList.contains('s-title'))hd.push({pg,t:c.textContent.trim()})});
  const fnPg={},fbPg={};mm.querySelectorAll('sup.fnref').forEach(sp=>{const r=sp.getBoundingClientRect();if(!r.width&&!r.height)return;const col=Math.max(0,Math.floor((R.right-r.right)/step+.1)),pg=two?Math.floor(col/2):col;if(sp.hasAttribute('data-fn'))fnPg[sp.getAttribute('data-fn')]=pg;else if(sp.hasAttribute('data-fb'))fbPg[sp.getAttribute('data-fb')]=pg});
  return{n,hd,pageOf,ch,fnPg,fbPg};
}
function migEd(){let n=0;ed.querySelectorAll('p.s-chap').forEach(p=>{p.classList.replace('s-chap','s-h3');n++});if(n){S.cn=false;S.oe=false;try{$('cn').checked=false;$('oe').checked=false}catch(e){}}return n}
let _lastRenderMs=0;
function render(){if(window.__tblTyping){window.__tblPendingRender=true;return}const _t0=performance.now();try{return render0()}finally{_lastRenderMs=performance.now()-_t0}}
function render0(){applyV9();try{applyTocStyle()}catch(e){}try{syncBookName()}catch(e){}
  migEd();applyLook();
  const html=clean(ed.innerHTML),cls='mc'+(S.cn?' brk':''),lg=logo(),lgp=logo(true),t=document.createElement('template');t.innerHTML=html;[...t.content.children].forEach((p,i)=>p.dataset.i=i);[...t.content.children].forEach(p=>{rshDo(p);if(!fwdDo(p))fwDo(p)});t.content.querySelectorAll('sup.fnref[data-fn]').forEach(x=>{x.textContent=typeof window.formatFnInTextMark==='function'?window.formatFnInTextMark(x.getAttribute('data-fn'),false):fal(x.getAttribute('data-fn'))});t.content.querySelectorAll('sup.fnref[data-fb]').forEach(x=>{x.textContent=typeof window.formatFnInTextMark==='function'?window.formatFnInTextMark(x.getAttribute('data-fb'),true):fbl(x.getAttribute('data-fb'))});PM=[];
  if(S.oe){const ks=[...t.content.children],mkS=()=>{const e=document.createElement('p');e.className='s-sep';e.innerHTML='<br>';return e};
    ks.forEach((p,i)=>{if(i>0&&!p.classList.contains('noorn')&&((p.classList.contains('s-title')&&!/s-(sep|pb|div)/.test(ks[i-1].className))||(S.oel==='12'&&p.classList.contains('s-sub')&&!/s-(sep|pb|div|title)/.test(ks[i-1].className))))t.content.insertBefore(mkS(),p)});
    const la=t.content.lastElementChild;if(la&&!/s-(sep|div)/.test(la.className)&&ks.some(p=>p.classList.contains('s-title')))t.content.appendChild(mkS())}
  const segs=[];let cu=[];const flush=()=>{if(cu.some(p=>p.textContent.trim()||p.querySelector('sup')||p.querySelector('img.book-image')))segs.push({h:cu.map(p=>p.outerHTML).join(''),two:S.cols===2&&!W1(cu[0])});cu=[]};
  [...t.content.children].forEach(p=>{if(p.classList.contains('s-div')){if(S.divOn===false)return;flush();segs.push({d:p.textContent.trim(),i:+p.dataset.i})}else{if(S.cols===2){if(p.classList.contains('s-pb')){flush();return}if(S.cn&&p.classList.contains('s-title'))flush();if(W1(p))p.classList.add('v20-span-all');else p.classList.remove('v20-span-all')}cu.push(p)}});flush();
  if(!segs.length)segs.push({h:'<p class="s-body" data-i="0"><br></p>',two:false,empty:true});
  const ddn=ddCount();
  let carryA=[],carryB=[],FNMAX=0;
  let out=(S.cv?coverPage(lg):'')+(S.pg?credPage():''),k=0,tot=(S.cv?1:0)+(S.pg?1:0),sec='',chp='';const bn=[S.l1,S.l2].map(x=>x.trim()).filter(Boolean).join(' ');
  const tocEntries=[];
  if(S.toc){
    const all=[];segs.forEach(g=>{if(g.h){const tp=document.createElement('template');tp.innerHTML=g.h;[...tp.content.children].forEach(p=>{if(p.classList.contains('s-title')||p.classList.contains('s-sub')||p.classList.contains('s-h3'))all.push({text:p.textContent.trim(),kind:p.classList.contains('s-title')?'title':p.classList.contains('s-sub')?'sub':'h3',idx:+p.dataset.i})})}});
    tocEntries.push(...all.filter(e=>tocOK(e,S)));
  }
  {const _h=typeof hkPages==='function'?hkPages():{n:0};if(_h.n){out+=_h.h;tot+=_h.n}}if(ddn){out+=Array.from({length:ddn},(_,p)=>dedPage(p)).join('');tot+=ddn}{const _p=typeof pfPages==='function'?pfPages():{n:0};if(_p.n){out+=_p.h;tot+=_p.n}}const showToc=S.toc&&tocEntries.length>0;const FRONTN=tot;
  const tocPgs=showToc?tocSplit(tocEntries):[],tocCount=showToc?Math.max(1,tocPgs.length):0;
  if(showToc){for(let z=0;z<tocCount;z++){out+=`<section class="page toc-page"><div class="toc"><h2 data-cv="toct" data-cv-idx="0" data-cv-ph="תוכן עניינים" title="לחצו לעריכת כותרת תוכן העניינים">${esc(S.tocT||'תוכן עניינים')}</h2>${tocBody(tocPgs[z]||[])}</div></section>`;k++;tot++}}
  window.LZ=Object.create(null);
  segs.forEach(g=>{if(g.d!==undefined){PM[g.i]=tot;out+=divPage(g.d,g.i);sec=g.d;chp='';k++;tot++}else{const c=g.empty?{n:1,hd:[],pageOf:[0],ch:chp}:count(g.h,cls,(i,pg)=>{PM[i]=tot+pg},g.two,chp);if(g.empty)PM[0]=tot;chp=c.ch;
    for(let i=0;i<c.n;i++){const odd=((+S.st||1)+k)%2,h=c.hd.filter(x=>x.pg<=i).pop(),pn=`<span class="pn">${S.hbar===false?label(k):(odd?'| '+label(k):label(k)+' |')}</span>`,tx=hdrTx(odd,sec,h&&h.t,bn);
      const bkAttr=' data-cv="hdr" data-cv-idx="0" data-cv-ph="שם הספר"'+(!bn.trim()?' data-empty="1"':'')+' title="לחצו לעריכת שם הספר בראש כל העמודים"';
      const rtAttr=`data-cv="hdr" data-cv-idx="0" data-cv-ph="שם הספר"${!tx.trim()?' data-empty="1"':''} title="לחצו לעריכת שם הספר בראש כל העמודים"`;
      const rh=(S.hs==='rh'&&rhSrcOn()?rhSrcHtml(S.rhStyle,!!odd,label(k),bn,(h&&h.t)||sec||'',bkAttr):S.hs==='lg'||S.hs==='no'?'':S.hs==='nm'?`<div class="rh nm"><span class="pn">${label(k)}</span></div>`:`<div class="rh${S.rhStyle==='classic'?' rh-classic':S.rhStyle==='modern'?' rh-modern':''}"><span class="v2-head-right">${esc(S.hr||'')}</span><span class="v2-head-left">${esc(S.hl||'')}</span>${!S.hr&&!S.hl?(odd?`<span class="rt" ${rtAttr}>${esc(tx)}</span>${pn}`:`${pn}<span class="rt e" ${rtAttr}>${esc(tx)}</span>`):pn}</div>`);
      const mcClass=cls+(g.two?' two':'');
      let fns=[],fbs=[];
      if(S.fnOn!==false){
        Object.keys((c&&c.fnPg)||{}).filter(no=>c.fnPg[no]===i).sort((a,b)=>a-b).forEach(no=>{if(S.fns&&S.fns[no]&&!fns.some(x=>x.no===no))fns.push({no,text:S.fns[no]})});
        Object.keys((c&&c.fbPg)||{}).filter(no=>c.fbPg[no]===i).sort((a,b)=>a-b).forEach(no=>{if(S.fnb&&S.fnb[no]&&!fbs.some(x=>x.no===no))fbs.push({no,text:S.fnb[no],l:fbl(no)})});
        fns=carryA.concat(fns);fbs=carryB.concat(fbs);carryA=[];carryB=[];
        if(fns.length+fbs.length){const pl=fnPlace(fns,fbs,t,tot+i,FNCAP());fns=pl.a;fbs=pl.b;carryA=pl.ra;carryB=pl.rb;FNMAX=Math.max(FNMAX,pl.h)}
      }
      const foot=S.fnOn===false?'':footHtml(fns,t,tot+i,fbs);
      const emptyCta=g.empty?`<div class="empty-cta" contenteditable="false" style="text-align:center;padding:28pt 16pt;border:1.5pt dashed #9ab3d9;border-radius:10pt;background:#f7faff;margin:14pt 0;font-family:var(--ui,sans-serif)"><div style="font-size:14pt;font-weight:700;color:#185abd;margin-bottom:5pt">הספר ריק ומוכן לעריכה</div><div style="font-size:10pt;color:#555;margin-bottom:12pt">ייבאו קובץ Word (.docx) או לחצו כאן כדי להתחיל להקליד ישירות בעמוד</div><div style="display:flex;gap:8pt;justify-content:center;flex-wrap:wrap"><button type="button" class="btn pri" onclick="event.stopPropagation();document.getElementById('imp').click()" style="font-size:10.5pt;padding:6pt 14pt;cursor:pointer">📄 ייבוא קובץ Word (.docx)</button><button type="button" class="btn" onclick="event.stopPropagation();const p=this.closest('.page').querySelector('.mc p');this.closest('.empty-cta').remove();if(p)p.click()" style="font-size:10pt;padding:6pt 12pt;cursor:pointer">✏️ התחל הקלדה בעמוד</button></div></div>`:'';
      out+=`<section class="page">${lgp}${rh}<div class="num">${label(k)}</div><div class="clip">${emptyCta}<div class="${mcClass}" style="transform:translateX(${(i*(marg().w+marg().cg)).toFixed(1)}pt)"${c.n>24&&!g.empty?(g.lz=g.lz||('z'+i+Math.random().toString(36).slice(2,8)),window.LZ[g.lz]=g.h,' data-lz="'+g.lz+'"'):''}>${c.n>24&&!g.empty?'':g.h}</div></div>${foot}</section>`;k++}tot+=c.n}});
  {const R=FNMAX>0?Math.ceil(Math.min(FNCAP(),FNMAX)+2):0;
   if(Math.abs((window.__fnR||0)-R)>1&&(window.__fnIt||0)<3){window.__fnIt=(window.__fnIt||0)+1;window.__fnR=R;let rv;try{rv=render0()}finally{window.__fnIt=Math.max(0,(window.__fnIt||1)-1)}return rv}}
  if(S.toc){out=out.replace(/(<span class="toc-page-no" data-toc-i=")(\d+)(">)—(<\/span>)/g,(m,a1,idx,a3,a4)=>{const p=PM[+idx];return a1+idx+a3+(p==null?'—':esc(String(label(Math.max(0,p-FRONTN)))))+a4})}
  $('pages').innerHTML=wrapSp(out);$('count').textContent=k===1?'עמוד אחד':k+' עמודים';fit();syncPrev();_lastRenderTs=Date.now();
}
function fit(){const wr=$('pagesWrap'),rawW=wr.clientWidth-14,rawH=wr.clientHeight-14,w=rawW>120?rawW:(window.innerWidth-36),h=rawH>120?rawH:(window.innerHeight-170),pw=PW*96/72,ph=PH*96/72,m=S.zm||'page';let z;if(m==='w')z=Math.min(1.6,w/pw);else if(m==='page')z=Math.min(1.6,w/pw,h/ph);else z=+m||1;z=Math.max(.35,Math.min(2,z));$('pages').style.zoom=z;if($('pages').offsetParent)fitCover()}
function _activeFnParaEl(){if(!(CV_EL&&document.body.contains(CV_EL)&&CV_EL.dataset&&(CV_EL.dataset.cv==='fna'||CV_EL.dataset.cv==='fnb')))return null;const g=getSelection();let anc=(g&&g.rangeCount&&CV_EL.contains(g.anchorNode))?g.anchorNode:null;if(!anc&&CV_RANGE&&CV_EL.contains(CV_RANGE.startContainer))anc=CV_RANGE.startContainer;const el=anc?(anc.nodeType===1?anc:anc.parentElement):null;const hit=el&&el.closest?el.closest('.fn-p'):null;return(hit&&CV_EL.contains(hit))?hit:CV_EL.querySelector('.fn-p')}
function curAl(){const fnP=_activeFnParaEl();if(fnP){const al=fnP.getAttribute('data-al')||(CV_EL.dataset.cv==='fnb'?(S.fnbal||'right'):(S.fnal||'right'));return{right:'start',left:'end',center:'center',justify:'justify'}[al]||'justify'}const b=blocks()[0],m={aj:'justify',as:'start',ac:'center',ae:'end'};if(b)for(const k in m)if(b.classList.contains(k))return m[k];return S.ta||'justify'}
function setAlign(v){if(window._flushLiveEdit)window._flushLiveEdit();const bs=blocks();if(!bs.length)return say('לחצו בתוך הפסקה (או סמנו כמה פסקאות) ואז בחרו יישור. ליישור כל הספר: מראה הספר ← טקסט ופריסה');const K={justify:'aj',start:'as',center:'ac',end:'ae'};commit();bs.forEach(x=>{Object.values(K).forEach(c=>x.classList.remove(c));if(v!==(S.ta||'justify'))x.classList.add(K[v])});commit();render();mark();sched();say('היישור הוחל על '+(bs.length>1?bs.length+' פסקאות':'הפסקה')+'. אפשר לבטל.')}
function selSpan(){
  const g=getSelection();
  if(g.rangeCount){
    let n=g.anchorNode;n=n&&(n.nodeType==3?n.parentElement:n);
    if(n&&n.closest&&(ed.contains(n)||n.closest('#pages [data-cv],#pages .mc p'))){const s=n.closest('span[data-f],span[data-z]');if(s)return s}
  }
  if(CV_RANGE){let n=CV_RANGE.startContainer;n=n&&(n.nodeType==3?n.parentElement:n);if(n&&n.closest){const s=n.closest('span[data-f],span[data-z]');if(s)return s}}
  if(CV_EL&&CV_EL.querySelector){const s=CV_EL.querySelector('span[data-f],span[data-z]');if(s&&s.textContent===CV_EL.textContent)return s}
  if(LASTR){let n=LASTR.startContainer;n=n&&(n.nodeType==3?n.parentElement:n);if(n&&n.closest&&ed.contains(n)){const s=n.closest('span[data-f],span[data-z]');if(s)return s;const p=n.closest('p');if(p){const sp=p.querySelector('span[data-f],span[data-z]');if(sp&&sp.textContent===p.textContent)return sp}}}
  return null}
function syncCT(){const sp0=selSpan(),cb=$('cbs'),xs=$('xsize'),xf=$('xfont');
  const fnP=_activeFnParaEl();
  let defSz=S.bs;
  if(fnP){try{defSz=Math.round(parseFloat(getComputedStyle(fnP).fontSize)*0.75*10)/10||S.bs}catch(e){}}
  else if(CV_EL&&document.body.contains(CV_EL)){try{defSz=Math.round(parseFloat(getComputedStyle(CV_EL).fontSize)*0.75*10)/10||S.bs}catch(e){}}
  const rawOvZ=(sp0&&sp0.getAttribute('data-z'))||(fnP&&fnP.getAttribute('data-z'))||'';
  const numOvZ=rawOvZ?parseFloat(rawOvZ):NaN;
  const ovZ=Number.isFinite(numOvZ)&&numOvZ>0?String(Math.round(numOvZ*100)/100):'';
  const ovF=sp0&&sp0.getAttribute('data-f');
  if(cb&&document.activeElement!==cb)cb.value=ovZ||defSz;
  if(xs&&document.activeElement!==xs)xs.value=ovZ||'';
  const ca=curAl();[['calj','justify'],['cals','start'],['calm','center'],['caln','end']].forEach(([i,v])=>{const e=$(i);if(e)e.classList.toggle('on',ca===v)});
  const f=$('fo_body'),c=$('cfont'),k=$('ccols'),v2k=$('v2cols');if(!c||!k)return;
  if(f){if(c.options.length!==f.options.length)c.innerHTML=f.innerHTML;const cvDef=(CV_EL&&document.body.contains(CV_EL))?(S.fo.cv||S.fo.head||f.value):f.value;const want=ovF?'s:'+ovF:cvDef;if(document.activeElement!==c&&c.value!==want)c.value=want}
  if(xf&&document.activeElement!==xf){const wantX=ovF?'s:'+ovF:'';if(xf.value!==wantX)xf.value=wantX}
  const colV=String(+S.cols===2?2:1);if(k.value!==colV)k.value=colV;if(v2k&&v2k.value!==colV)v2k.value=colV}
let T;function sched(){if(window.__tblTyping){window.__tblPendingRender=true;return}const skip=(Date.now()-_lastRenderTs)<80;clearTimeout(T);T=setTimeout(()=>{if(window.__tblTyping){window.__tblPendingRender=true;return}if(!skip){if(typeof window.renderKeepScroll==='function')window.renderKeepScroll();else render()}syncCT();try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(e){}},skip?100:Math.max(220,Math.min(1000,Math.round(_lastRenderMs*1.2))))}