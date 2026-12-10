// ---- ייצוא Word אמיתי (.docx): טורים, הערות שוליים, תוכן עניינים ומספור עמודים
const CRC=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=-1;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0}})();
function zipStore(files){const te=new TextEncoder(),ch=[],cd=[];let off=0;
  for(const[n,d]of files){const nb=te.encode(n),db=typeof d==='string'?te.encode(d):d,crc=CRC(db),h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,crc,true);h.setUint32(18,db.length,true);h.setUint32(22,db.length,true);h.setUint16(26,nb.length,true);
    ch.push(new Uint8Array(h.buffer),nb,db);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,db.length,true);c.setUint32(24,db.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
    cd.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+db.length}
  const cl=cd.reduce((s,a)=>s+a.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cl,true);e.setUint32(16,off,true);
  return new Blob([...ch,...cd,new Uint8Array(e.buffer)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}

// ---- Word: עמודי פתיחה כתמונה (זהה לתצוגה)
let _DF=null;const _DEFS={};
function defSt(el){const tag=el.namespaceURI+'|'+el.localName;if(_DEFS[tag])return _DEFS[tag];
  if(!_DF){_DF=document.createElement('iframe');_DF.style.cssText='position:fixed;left:-9999px;top:0;width:1234px;height:5678px;border:0;visibility:hidden';document.body.appendChild(_DF);_DF.contentDocument.open();_DF.contentDocument.write('<!doctype html><html><body></body></html>');_DF.contentDocument.close()}
  const d=_DF.contentDocument,e=el.namespaceURI?d.createElementNS(el.namespaceURI,el.localName):d.createElement(el.localName);
  (el.namespaceURI&&el.namespaceURI.indexOf('svg')>0?d.body.appendChild(d.createElementNS(el.namespaceURI,'svg')):d.body).appendChild(e);
  const cs=_DF.contentWindow.getComputedStyle(e),m={};for(const p of cs)m[p]=cs.getPropertyValue(p);return _DEFS[tag]=m}
const _KEEP=/^(width|height|min-|max-|block-size|inline-size|transform-origin|perspective-origin)/;
const _SKIP_PROP=/^(content-visibility|contain|contain-intrinsic-size|will-change)$/;
function styDiff(cs,def){let t='';for(const p of cs){if(p.charCodeAt(0)===45&&p.charCodeAt(1)===45)continue;if(_SKIP_PROP.test(p))continue;const v=cs.getPropertyValue(p);if(!_KEEP.test(p)&&def[p]===v)continue;t+=p+':'+v+';'}return t}
function pseudoEl(el,w){const ps=getComputedStyle(el,w),ct=ps.content;if(!ct||ct==='none'||ct==='normal'||ct==='""'&&ps.display==='none')return null;
  if(ps.display==='none')return null;const sp=document.createElement('span'),dsp=defSt(sp);let txt='';
  if(/^"/.test(ct))txt=ct.slice(1,-1).replace(/\\(["\\])/g,'$1');else if(/^'/.test(ct))txt=ct.slice(1,-1);
  sp.setAttribute('style',styDiff(ps,dsp));if(txt)sp.textContent=txt;return sp}
function cloneSt(el){const c=el.cloneNode(false);if(el.nodeType!==1)return c;const cs=getComputedStyle(el);c.setAttribute('style',styDiff(cs,defSt(el)));
  const b=pseudoEl(el,'::before');if(b)c.appendChild(b);
  for(const ch of el.childNodes)c.appendChild(ch.nodeType===1?cloneSt(ch):ch.cloneNode());
  const a=pseudoEl(el,'::after');if(a)c.appendChild(a);return c}
const _URL_DATA_CACHE=Object.create(null);
async function _fetchAsDataUrl(url){
  if(_URL_DATA_CACHE[url])return _URL_DATA_CACHE[url];
  try{
    const res=await fetch(url);if(!res.ok)return null;
    const ct=res.headers.get('content-type')||'';
    if(/svg/i.test(ct)||/\.svg(\?|$)/i.test(url)){
      const txt=await res.text();
      const du='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(txt);
      return _URL_DATA_CACHE[url]=du;
    }
    const blob=await res.blob();
    const du=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(blob)});
    return _URL_DATA_CACHE[url]=du;
  }catch(_){return null}
}
async function _inlineExternalUrls(xml){
  const urls=new Set();
  xml.replace(/url\((?:&quot;|"|')?([^"')&]+)(?:&quot;|"|')?\)/g,(m,u)=>{if(u&&!/^data:/i.test(u)&&!/^#/.test(u))urls.add(u);return m});
  if(!urls.size)return xml;
  const map={};
  await Promise.all([...urls].map(async u=>{const d=await _fetchAsDataUrl(u);if(d)map[u]=d}));
  return xml.replace(/url\((&quot;|"|')?([^"')&]+)(&quot;|"|')?\)/g,(m,q1,u,q2)=>map[u]?`url(${q1||''}${map[u]}${q2||''})`:m);
}
async function pageJpg(html,sc=3,q=.92){const h=document.createElement('div');h.style.cssText='position:fixed;left:-9999px;top:0;direction:rtl;content-visibility:visible';h.innerHTML=html;document.body.appendChild(h);
  let xml;try{const pg=h.firstElementChild;h.querySelectorAll('.page').forEach(p=>{p.style.contentVisibility='visible';p.style.containIntrinsicSize='none';p.style.contain='none'});h.querySelectorAll('[data-empty="1"]').forEach(x=>x.remove());h.querySelectorAll('.empty-cta,.v20-ui-only').forEach(x=>x.remove());h.querySelectorAll('.liveedit').forEach(x=>x.classList.remove('liveedit'));fitCover(h);xml=new XMLSerializer().serializeToString(cloneSt(pg))}finally{h.remove()}
  xml=await _inlineExternalUrls(xml);
  const W=+(PW*96/72).toFixed(2),H=+(PH*96/72).toFixed(2),svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${xml}</foreignObject></svg>`;
  const img=new Image();await new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(new Error('raster'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
  if(img.decode){try{await img.decode()}catch(_){}}
  const cv=document.createElement('canvas');cv.width=Math.round(W*sc);cv.height=Math.round(H*sc);const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(img,0,0,cv.width,cv.height);
  const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',q));img.src='';const out=new Uint8Array(await b.arrayBuffer());cv.width=cv.height=0;return out}
async function wordPages(){const o={cover:null,cred:null,ded:null,div:[]},lg=logo(),ddn=ddCount(),wrap=h=>typeof wrapSp==='function'?wrapSp(h):h;
  if(S.cv)o.cover=await pageJpg(wrap(coverPage(lg)));if(S.pg)o.cred=await pageJpg(wrap(credPage()));if(ddn){o.ded=[];for(let p=0;p<ddn;p++)o.ded.push(await pageJpg(wrap(dedPage(p))))}
  if(S.divOn!==false){const t=document.createElement('template');t.innerHTML=clean(ed.innerHTML);
  for(const p of t.content.children)if(p.classList.contains('s-div'))o.div.push(await pageJpg(wrap(divPage(p.textContent.trim()))));}return o}

/* V22: ייצוא Word – מדידת סגנון מלאה (מסגרות, רקע, ריפוד, יישור, עיטורים) */
const WSY={};
const _hx=v=>{const m=String(v).match(/[\d.]+/g)||[];if(m.length<3||(m.length>3&&+m[3]===0))return '';return m.slice(0,3).map(n=>Math.round(+n).toString(16).padStart(2,'0')).join('')};
async function loadImg(u){let src=u,iw=0,ih=0;
 if(/^data:image\/svg\+xml/.test(u)){let tx=null;try{tx=/;base64,/.test(u)?new TextDecoder().decode(Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0))):decodeURIComponent(u.split(',').slice(1).join(','))}catch(e){}
  if(tx){const vb=/viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/.exec(tx),root=/<svg\b[^>]*>/.exec(tx);
   if(vb&&root&&!/\swidth=/.test(root[0])){iw=+vb[1];ih=+vb[2];tx=tx.replace(/<svg\b/,`<svg width="${iw}" height="${ih}"`);src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(tx)}}}
 const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(new Error('img'));im.src=src});return{im,iw:iw||im.naturalWidth||1,ih:ih||im.naturalHeight||1}}
async function raster(u,w,h,sc=4){const{im,iw,ih}=await loadImg(u),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(w*sc));cv.height=Math.max(1,Math.round(h*sc));
 const g=cv.getContext('2d'),k=Math.min(cv.width/iw,cv.height/ih),dw=iw*k,dh=ih*k;g.drawImage(im,(cv.width-dw)/2,(cv.height-dh)/2,dw,dh);
 const b=await new Promise(r=>cv.toBlob(r,'image/png')),u8=new Uint8Array(await b.arrayBuffer());cv.width=cv.height=0;return u8}
async function ornRaster(o){const m=$('meas');m.innerHTML=`<div class="mc"><p class="s-sep"${o?` data-o="${o}"`:''}></p></div>`;
 const bi=getComputedStyle(m.querySelector('p')).backgroundImage,u=(bi.match(/url\("?(data:[^")]+)"?\)/)||[])[1];if(!u)return null;
 const W=240,H=24,sc=4,{im,iw,ih}=await loadImg(u),cv=document.createElement('canvas');cv.width=W*sc;cv.height=H*sc;const g=cv.getContext('2d');
 if(!o){const gr=g.createLinearGradient(0,0,cv.width,0);gr.addColorStop(0,'rgba(143,143,143,0)');gr.addColorStop(.18,'#8f8f8f');gr.addColorStop(.82,'#8f8f8f');gr.addColorStop(1,'rgba(143,143,143,0)');g.fillStyle=gr;g.fillRect(cv.width*.11,cv.height/2-sc*.4,cv.width*.78,sc*.8)}
 const k=cv.height/ih,w=iw*k;g.drawImage(im,(cv.width-w)/2,0,w,cv.height);
 const b=await new Promise(r=>cv.toBlob(r,'image/png'));return{png:new Uint8Array(await b.arrayBuffer()),w:W,h:H}}
function wsty(cls,two,ni,el){
 const dyn=!!(el&&el.classList&&(/^s-(title|sub|h3)$/.test(cls)||[...el.classList].some(x=>x==='pd'||/^pd-/.test(x))));
 const ex=dyn?[...el.classList].filter(x=>x!==cls&&x!=='ni'&&x!=='w1').join(' '):'',txt=dyn?((el.textContent||'').trim().slice(0,160)||'א'):'א';
 const k=cls+'|'+(two?1:0)+'|'+(ni?1:0)+'|'+ex+'|'+(dyn?txt:'')+(cls==='s-quote'?'|'+(S.qst||'bar'):'');if(WSY[k])return WSY[k];
 const m=$('meas');m.innerHTML=`<div class="mc${two?' two':''}"><p class="s-body">א</p><p class="${cls}${ni?' ni':''}${ex?' '+ex:''}">${esc(txt)}</p></div>`;
 const[p0,p]=m.querySelectorAll('p'),c=getComputedStyle(p),r0=p0.getBoundingClientRect(),r=p.getBoundingClientRect(),
  pt=v=>(parseFloat(v)||0)*.75,tw=v=>Math.round(pt(v)*20),n2=v=>Math.round(v*.75*20);
 const sd=n=>{const w=pt(c.getPropertyValue('border-'+n+'-width')),st=c.getPropertyValue('border-'+n+'-style');return{has:w>0.05&&st!=='none'&&st!=='hidden',w,st,col:_hx(c.getPropertyValue('border-'+n+'-color')),pad:pt(c.getPropertyValue('padding-'+n))}};
 const T=sd('top'),Bm=sd('bottom'),Rt=sd('right'),Lf=sd('left');
 let bg=_hx(c.backgroundColor);if(!bg&&/url\(/.test(c.backgroundImage))bg='eeeeee';
 const bx=(tag,q)=>{let v,sz,col;if(q.has){v={solid:'single',double:'double',dashed:'dashed',dotted:'dotted'}[q.st]||'single';sz=Math.max(2,Math.min(96,Math.round(q.w*8/(q.st==='double'?3:1))));col=q.col||'000000'}else if(bg&&q.pad>.5){v='single';sz=2;col=bg}else return '';return `<w:${tag} w:val="${v}" w:sz="${sz}" w:space="${Math.min(31,Math.round(q.pad))}" w:color="${col}"/>`};
 const bd=bx('top',T)+bx('left',Lf)+bx('bottom',Bm)+bx('right',Rt);
 const dco=n=>{const q=getComputedStyle(p,n),ct=q.content;if(!ct||ct==='none'||ct==='normal')return null;const mm=/^["'](.*)["']$/.exec(ct),T0=mm?mm[1]:'',abs=q.position==='absolute',w=parseFloat(q.width)||0,h=parseFloat(q.height)||0;
  if(T0.trim())return{t:T0,col:_hx(q.color),sz:Math.round(pt(q.fontSize)*2)};
  const u=(q.backgroundImage.match(/url\("?(data:[^")]+)"?\)/)||[])[1];if(u&&w>0&&h>0)return{img:u,w,h,abs};
  if(pt(q.borderTopWidth)>.3&&q.borderTopStyle!=='none')return{ln:1,col:_hx(q.borderTopColor)};
  if(w>0&&h>0&&_hx(q.backgroundColor))return{dot:1,col:_hx(q.backgroundColor)};return null};
 const dc={before:dco('::before'),after:dco('::after')},iT=!!(dc.before&&dc.before.img&&dc.before.abs),iB=!!(dc.after&&dc.after.img&&dc.after.abs);
 const topB=T.has||(bg&&T.pad>.5)||iT,botB=Bm.has||(bg&&Bm.pad>.5)||iB;
 let al=c.textAlign;if(/flex/.test(c.display)){const j=c.justifyContent;al=/center/.test(j)?'center':/end/.test(j)?'end':'start'}
 const insS=(Rt.has?Rt.w:0)+Rt.pad,insE=(Lf.has?Lf.w:0)+Lf.pad;
 let iS=Math.max(0,n2(r0.right-r.right)+Math.round(insS*20)),iE=Math.max(0,n2(r.left-r0.left)+Math.round(insE*20));
 if(r.width<r0.width-2&&txt){const sl=Math.round((r.width*.75*.12+16)*20);const mS=Math.round(insS*20),mE=Math.round(insE*20);if(iS>mS&&iE>mE){iS=Math.max(mS,iS-Math.round(sl/2));iE=Math.max(mE,iE-Math.round(sl/2))}else if(iE>mE)iE=Math.max(mE,iE-sl);else if(iS>mS)iS=Math.max(mS,iS-sl)}
 return WSY[k]={f:(String(c.fontFamily).split(',').map(x=>x.trim().replace(/["']/g,'')).find(x=>x&&!/^(serif|sans-serif)$/.test(x)))||'Arial',sz:Math.round(pt(c.fontSize)*2)||22,ln:Math.round(pt(c.lineHeight)*20)||340,b:+c.fontWeight>=600,al,ti:tw(c.textIndent),
  indS:iS,indE:iE,
  sb:tw(c.marginTop)+(topB?0:Math.round(T.pad*20)),mb:tw(c.marginBottom)+(botB?0:Math.round(Bm.pad*20)),k:two?.81:1,bd,bg,ls:tw(c.letterSpacing),
  it:cls==='s-quote'&&(S.qst==='italic'||S.qst==='both'),
  col:(_hx(c.color)||'231f20'),dc}}
/* V29: עזרי רסטריזציה לייצוא Word — באנר סימן (כותרות 1-3) וסרגלי הערות שוליים (באר מים / הערות וביאורים) */
const _V29_SIMAN_CROWN_URI="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 280 66'%3E%3Cdefs%3E%3Cfilter id='emb' x='-15%25' y='-20%25' width='130%25' height='150%25'%3E%3CfeGaussianBlur in='SourceAlpha' stdDeviation='1.3' result='b1'/%3E%3CfeOffset dx='0' dy='0.9' result='o1'/%3E%3CfeFlood flood-color='%238c919a' flood-opacity='0.78' result='c1'/%3E%3CfeComposite in='c1' in2='o1' operator='in' result='s1'/%3E%3CfeMerge%3E%3CfeMergeNode in='s1'/%3E%3CfeMergeNode in='SourceGraphic'/%3E%3C/feMerge%3E%3C/filter%3E%3C/defs%3E%3Cpath d='M140 2 C131 2 126 11 119 16 C110 22 98 18 87 24 C77 29 66 28 57 34 C48 40 34 39 27 46 C22 51 25 60 36 60 L244 60 C255 60 258 51 253 46 C246 39 232 40 223 34 C214 28 203 29 193 24 C182 18 170 22 161 16 C154 11 149 2 140 2 Z' fill='%23e3e5e8'/%3E%3Cg filter='url(%23emb)'%3E%3Cpath fill='%23ffffff' d='M140 7 C142.2 12 142.8 18 140 22.5 C137.2 18 137.8 12 140 7 Z M138.5 22 C135 21 131.5 18 130.2 14.8 C129.6 13.3 131.3 12.6 132.4 13.8 C134 15.5 135.8 18 138.8 19.5 Z M141.5 22 C145 21 148.5 18 149.8 14.8 C150.4 13.3 148.7 12.6 147.6 13.8 C146 15.5 144.2 18 141.2 19.5 Z'/%3E%3Crect x='135.5' y='22.5' width='9' height='2.2' rx='1.1' fill='%23ffffff'/%3E%3Ccircle cx='140' cy='29' r='2.1' fill='%23ffffff'/%3E%3Cpath fill='%23ffffff' d='M140 34 C141.8 36.8 141.8 43 140 46.5 C138.2 43 138.2 36.8 140 34 Z'/%3E%3Ccircle cx='140' cy='51' r='2' fill='%23ffffff'/%3E%3Cg fill='none' stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath stroke-width='2.9' d='M132 51 C124 51 121 43 121 35 C121 25 109 21 98 27 C87 33 86 47 96 51 C104 54 111 46 107 39 C104.5 34.8 98.5 35.5 98.5 40 C98.5 42.5 101 44 103 43'/%3E%3Cpath stroke-width='2.5' d='M90 50 C81 53 72 48 72 39.5 C72 32.5 62 30.5 56 36.5 C51 41.5 54 50.5 61.5 51 C66.5 51.3 68.5 46 65 43.2 C62.8 41.5 60 42.8 60.5 45'/%3E%3Cpath stroke-width='2.2' d='M52 50 C45 52 38 48.5 39 43.5 C40 39.5 45 39.5 46.2 43'/%3E%3Cpath stroke-width='1.9' d='M121 39 C117 39 114 43 116 47'/%3E%3C/g%3E%3Cg transform='translate(280,0) scale(-1,1)' fill='none' stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath stroke-width='2.9' d='M132 51 C124 51 121 43 121 35 C121 25 109 21 98 27 C87 33 86 47 96 51 C104 54 111 46 107 39 C104.5 34.8 98.5 35.5 98.5 40 C98.5 42.5 101 44 103 43'/%3E%3Cpath stroke-width='2.5' d='M90 50 C81 53 72 48 72 39.5 C72 32.5 62 30.5 56 36.5 C51 41.5 54 50.5 61.5 51 C66.5 51.3 68.5 46 65 43.2 C62.8 41.5 60 42.8 60.5 45'/%3E%3Cpath stroke-width='2.2' d='M52 50 C45 52 38 48.5 39 43.5 C40 39.5 45 39.5 46.2 43'/%3E%3Cpath stroke-width='1.9' d='M121 39 C117 39 114 43 116 47'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E";
const _V29_BM_WING_URI="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 265 46'%3E%3Cdefs%3E%3Cfilter id='glow' x='-12%25' y='-40%25' width='124%25' height='180%25'%3E%3CfeGaussianBlur in='SourceAlpha' stdDeviation='2.4' result='b1'/%3E%3CfeFlood flood-color='%23818791' flood-opacity='0.82' result='c1'/%3E%3CfeComposite in='c1' in2='b1' operator='in' result='s1'/%3E%3CfeGaussianBlur in='SourceAlpha' stdDeviation='0.75' result='b2'/%3E%3CfeFlood flood-color='%23686e78' flood-opacity='0.52' result='c2'/%3E%3CfeComposite in='c2' in2='b2' operator='in' result='s2'/%3E%3CfeMerge%3E%3CfeMergeNode in='s1'/%3E%3CfeMergeNode in='s2'/%3E%3CfeMergeNode in='SourceGraphic'/%3E%3C/feMerge%3E%3C/filter%3E%3ClinearGradient id='fade' x1='0' y1='0' x2='1' y2='0'%3E%3Cstop offset='0' stop-color='%23ffffff'/%3E%3Cstop offset='0.72' stop-color='%23ffffff'/%3E%3Cstop offset='1' stop-color='%23000000'/%3E%3C/linearGradient%3E%3Cmask id='m'%3E%3Crect x='0' y='0' width='265' height='46' fill='url(%23fade)'/%3E%3C/mask%3E%3C/defs%3E%3Cg mask='url(%23m)'%3E%3Cg filter='url(%23glow)' fill='%23ffffff'%3E%3Cpath d='M12 6 C3 14 3 32 12 40 C6.2 31.8 6.2 14.2 12 6 Z'/%3E%3Cg transform='translate(0,46) scale(1,-1)'%3E%3Cpath d='M67 6 C64 15.5 58 20.5 51 21 C41 21.5 37 11.5 27 11.5 C18.5 11.5 14.5 17.5 14.5 25 C14.5 33.5 19.5 39 26.5 39 C33 39 36.8 34.5 36.8 29 C36.8 23.5 33 21 29.2 21 C25.6 21 24.8 24.4 26.8 26.2 C28.2 27.4 30.2 26 29.8 24.3 C30.4 23.6 31.6 23.8 32.2 25 C33.4 27 33.6 27.8 33.6 29 C33.6 32.8 31 35.8 26.5 35.8 C22 35.8 18 31.5 18 25 C18 19.2 21.2 15.2 27 15.2 C35.5 15.2 40 23.8 51.5 23.5 C59.8 23.2 66.2 17 67 6 Z'/%3E%3Cpath d='M42 17.8 C50 20 55.2 25 55.2 31 C55.2 36.8 51.5 40 47.2 40 C43.2 40 40.5 37.4 40.5 34.4 C40.5 32 42.5 31 44.2 32.2 C45.4 33 45 35.2 43.8 35.3 C44.8 36.4 45.8 37 47.2 37 C50 37 52.2 34.4 52.2 31 C52.2 26 47.5 21.5 39.8 19 Z'/%3E%3C/g%3E%3Ccircle cx='63' cy='16.5' r='2.4'/%3E%3Crect x='64.5' y='15.4' width='198' height='2.2' rx='1.1'/%3E%3Ccircle cx='66' cy='28.5' r='2.4'/%3E%3Crect x='67.5' y='27.4' width='195' height='2.2' rx='1.1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E";
const _V29_FN_WING_URI="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 230 46'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='0'%3E%3Cstop offset='0' stop-color='%23c3c6cb'/%3E%3Cstop offset='0.48' stop-color='%23c3c6cb' stop-opacity='0.82'/%3E%3Cstop offset='1' stop-color='%23c3c6cb' stop-opacity='0'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cg fill='%23c3c6cb'%3E%3Cpath d='M13 5 C3.5 13 3.5 34 13 42 C6.6 33.8 6.6 13.2 13 5 Z'/%3E%3Cpath d='M86 3 C85.8 14.8 78 21.5 68.5 21.5 C54.5 21.5 46.5 10.2 31.5 10.2 C20.5 10.2 16 17 16 25.5 C16 34.5 21.2 40.2 28.5 40.2 C35.5 40.2 39.6 35.2 39.6 29.2 C39.6 23.2 35.6 20.6 31.6 20.6 C27.6 20.6 26.6 24.2 28.6 26.2 C30.2 27.6 32.4 26.2 31.9 24.3 C32.6 23.4 33.9 23.6 34.6 24.8 C36 26.8 36.2 27.8 36.2 29.2 C36.2 33.6 33.2 36.8 28.5 36.8 C23.5 36.8 19.6 32.2 19.6 25.5 C19.6 19 23.5 14.2 31.5 14.2 C44.5 14.2 53.5 24.2 69 24.2 C79.5 24.2 87 15.8 86 3 Z'/%3E%3Cpath d='M46.5 17.4 C55.5 19.8 61.2 24.8 61.2 31.2 C61.2 37.4 57.2 41 52.6 41 C48.2 41 45.2 38.2 45.2 35 C45.2 32.4 47.4 31.4 49.2 32.6 C50.5 33.6 50 35.8 48.8 35.9 C49.8 37 51 37.8 52.6 37.8 C55.6 37.8 58 35 58 31.2 C58 25.6 52.5 20.8 43.8 18.4 Z'/%3E%3C/g%3E%3Crect x='59.5' y='34.2' width='168' height='1.25' fill='url(%23g)'/%3E%3Crect x='59.5' y='37.5' width='168' height='1.25' fill='url(%23g)'/%3E%3C/svg%3E";
function _isBannerHeading(cls,el){
  if(el&&el.classList&&el.classList.contains('pd-none'))return false;
  if(el&&el.classList&&el.classList.contains('pd-t-banner'))return true;
  if(cls==='s-title')return S.tst==='banner'||S.h1Banner==='banner';
  if(cls==='s-sub')return S.sbs==='banner'||S.h2Banner==='banner';
  if(cls==='s-h3')return S.chs==='banner'||S.h3Banner==='banner';
  return false;
}
async function bannerCapRaster(wPt,scale,flipped){
  const W=Math.max(80,wPt),H=40.5*scale,sc=3,cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(W*sc));cv.height=Math.max(1,Math.round(H*sc));
  const g=cv.getContext('2d');
  if(flipped){g.translate(0,cv.height);g.scale(1,-1)}
  const stripes=[
    [17.25,3,'rgba(215,218,223,0.82)',0.18],
    [20.25,1.875,'rgba(255,255,255,1)',0.16],
    [22.125,0.9,'rgba(198,201,207,1)',0.18],
    [23.25,1.875,'rgba(255,255,255,1)',0.16],
    [25.125,0.9,'rgba(198,201,207,1)',0.18],
    [26.25,3,'rgba(255,255,255,1)',0.16],
    [29.25,1.125,'rgba(190,194,200,0.68)',0.18]
  ];
  for(const[y0,h0,col,edge]of stripes){
    const gr=g.createLinearGradient(0,0,cv.width,0);
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(edge,col);gr.addColorStop(1-edge,col);gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr;g.fillRect(0,y0*scale*sc,cv.width,Math.max(1,h0*scale*sc));
  }
  try{
    const{im}=await loadImg(_V29_SIMAN_CROWN_URI);
    const cw=Math.min(177*scale,W*0.86)*sc,ch=H*sc;
    g.drawImage(im,(cv.width-cw)/2,0,cw,ch);
  }catch(e){console.warn(e)}
  const b=await new Promise(r=>cv.toBlob(r,'image/png')),png=new Uint8Array(await b.arrayBuffer());
  cv.width=cv.height=0;return{png,w:W,h:H};
}
async function fnDivRaster(mode,capText,wPt,imgH,fontFam){
  const scale=Math.max(0.5,Math.min(1.5,(parseFloat(imgH)||18)/18));
  const baseH=mode==='glow'?28:26,W=Math.max(90,wPt),H=baseH*scale,sc=3;
  const cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(W*sc));cv.height=Math.max(1,Math.round(H*sc));
  const g=cv.getContext('2d');
  const txt=String(capText||'').trim();
  const fPt=(mode==='glow'?12.5:11)*scale,fPx=fPt*sc;
  let txtW=0;
  if(txt){
    g.font='900 '+fPx+'px '+(fontFam?JSON.stringify(fontFam)+', serif':'serif');
    const pad=(mode==='glow'?7.5:5.5)*scale*sc;
    txtW=Math.min(cv.width*0.62,g.measureText(txt).width+pad*2);
  }
  const uri=mode==='glow'?_V29_BM_WING_URI:_V29_FN_WING_URI;
  try{
    const{im,iw,ih}=await loadImg(uri);
    const drawH=cv.height,natW=iw*(drawH/(ih||1));
    const mid=cv.width/2,gapHalf=txtW/2;
    const rightStart=mid+gapHalf,leftEnd=mid-gapHalf;
    // כנף ימנית (מתחילה ליד הכיתוב ומתפוגגת ימינה)
    g.save();g.beginPath();g.rect(rightStart,0,Math.max(0,cv.width-rightStart),cv.height);g.clip();
    g.drawImage(im,rightStart,0,natW,drawH);g.restore();
    // כנף שמאלית (מראה אופקית: מתחילה ליד הכיתוב ומתפוגגת שמאלה)
    g.save();g.beginPath();g.rect(0,0,Math.max(0,leftEnd),cv.height);g.clip();
    g.translate(leftEnd,0);g.scale(-1,1);g.drawImage(im,0,0,natW,drawH);g.restore();
  }catch(e){console.warn(e)}
  if(txt){
    g.save();g.font='900 '+fPx+'px '+(fontFam?JSON.stringify(fontFam)+', serif':'serif');
    g.fillStyle='#0a0a0a';g.textAlign='center';g.textBaseline='middle';
    try{g.direction='rtl'}catch(_){}
    g.fillText(txt,cv.width/2,cv.height/2+fPx*0.04);g.restore();
  }
  const b=await new Promise(r=>cv.toBlob(r,'image/png')),png=new Uint8Array(await b.arrayBuffer());
  cv.width=cv.height=0;return{png,w:W,h:H};
}
async function wordDeco(){for(const q in WSY)delete WSY[q];
 const out={orn:{},bookImgs:{},banners:{},fnSepA:null,fnSepB:null},t=document.createElement('template');t.innerHTML=clean(ed.innerHTML);
 for(const imEl of t.content.querySelectorAll('img.book-image')){const u=imEl.getAttribute('src')||'';if(!u||out.bookImgs[u])continue;try{const li=await loadImg(u);const isJpg=/^data:image\/jpeg;base64,/i.test(u);let bytes,ext;if(isJpg||/^data:image\/png;base64,/i.test(u)){const b64s=u.split(',')[1]||'';const bin=atob(b64s);bytes=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)bytes[k]=bin.charCodeAt(k);ext=isJpg?'jpg':'png'}else{const cv=document.createElement('canvas');cv.width=Math.max(1,li.iw);cv.height=Math.max(1,li.ih);cv.getContext('2d').drawImage(li.im,0,0);const bl=await new Promise(r=>cv.toBlob(r,'image/png'));bytes=new Uint8Array(await bl.arrayBuffer());ext='png';cv.width=cv.height=0}out.bookImgs[u]={bytes,ext,iw:li.iw,ih:li.ih}}catch(e){console.warn(e)}}
 const M0=marg();
 for(const p of t.content.children){const c=[...p.classList].find(x=>OK.has(x))||'s-body',two=S.cols===2&&!W1(p);
  const _h1Orn=S.ornH1!==undefined?!!S.ornH1:!!S.oe,_h2Orn=S.ornH2!==undefined?!!S.ornH2:!!(S.oe&&S.oel==='12'),_h3Orn=!!S.ornH3;
  if(c==='s-sep'||(c==='s-title'&&_h1Orn)||(c==='s-sub'&&_h2Orn)||(c==='s-h3'&&_h3Orn)){const o=c==='s-sep'?(p.getAttribute('data-o')||''):(S.ornShape||'');if(!(o in out.orn)){out.orn[o]=null;try{out.orn[o]=await ornRaster(o)}catch(e){console.warn(e)}}}
  if(_isBannerHeading(c,p)){
    const bKey=c+'|'+(two?1:0);
    if(!(bKey in out.banners)){
      out.banners[bKey]=null;
      try{
        const colW=two?Math.max(80,(M0.w-M0.cg)/2):M0.w;
        const lvSc=c==='s-sub'?0.8*((parseFloat(S.h2BannerScale)||100)/100):c==='s-h3'?0.68*((parseFloat(S.h3BannerScale)||100)/100):((parseFloat(S.h1BannerScale)||100)/100);
        const effSc=Math.max(0.35,Math.min(1.6,lvSc*(two?0.85:1)));
        const top=await bannerCapRaster(colW,effSc,false),bot=await bannerCapRaster(colW,effSc,true);
        out.banners[bKey]={top,bot,scale:effSc};
      }catch(e){console.warn(e)}
    }
    continue;
  }
  if(/^s-(title|sub|h3)$/.test(c)||p.classList.contains('pd')){const s=wsty(c,two,p.classList.contains('ni'),p);
   for(const sd of['before','after']){const d=s.dc[sd];if(d&&d.img&&d.abs&&!d.png&&!d.fail){try{d.png=await raster(d.img,d.w,d.h)}catch(e){d.fail=1}}}}}
 const fhRaw=(getComputedStyle(document.body).getPropertyValue('--fh')||'').split(',')[0].replace(/["']/g,'').trim();
 if(S.fnOn!==false&&!S.fnRuleImg&&(S.fnl==='glow'||S.fnl==='classic')){
  try{
    const capPos=S.fnlp||'none',rawCap=String(S.fnlt||S.fnat||'').trim();
    const centerCap=capPos==='center'?(rawCap||'הערות וביאורים'):'';
    const wPct=Math.max(20,Math.min(100,parseFloat(S.fnRuleW)||100));
    const imgH=Math.max(9,Math.min(27,parseFloat(S.fnRuleH)||18));
    out.fnSepA=await fnDivRaster(S.fnl,centerCap,M0.w*(wPct/100),imgH,fhRaw);
  }catch(e){console.warn(e)}
 }
 if(S.fnOn!==false&&S.fnbOn!==false&&!S.fnbRuleImg&&(S.fnbl==='glow'||S.fnbl==='classic')){
  try{
    const capPosB=S.fnblp||'none',rawCapB=String(S.fnbt||'').trim();
    const centerCapB=capPosB==='center'?(rawCapB||'הערות וביאורים'):'';
    const wPctB=Math.max(20,Math.min(100,parseFloat(S.fnbRuleW)||100));
    const imgHB=Math.max(9,Math.min(27,parseFloat(S.fnbRuleH)||18));
    out.fnSepB=await fnDivRaster(S.fnbl,centerCapB,M0.w*(wPctB/100),imgHB,fhRaw);
  }catch(e){console.warn(e)}
 }
 return out}

function docxBuild(IM){IM=IM||{div:[]};const MEDIA=[];const _wRep={translated:new Set(),untranslated:new Set()};
  const X=s=>String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const bs=getComputedStyle(document.body),fam1=v=>{const a=String(v).split(',').map(x=>x.trim().replace(/["']/g,'')).filter(x=>x&&!/^(serif|sans-serif)$/.test(x));return a.find(x=>hasFontC(x)&&!GREG[x])||a[0]||'Arial'};
  const FB=fam1(bs.getPropertyValue('--bfb')),FI=fam1(bs.getPropertyValue('--bfb2')),FS=[],FBS=[],FCV=S.fo&&S.fo.cv?fam1(bs.getPropertyValue('--fcv')):'',FFW=(S.fo&&S.fo.fw)||S.fwf?fam1(String((S.fo&&S.fo.fw)||S.fwf).replace(/^s:/,'')):'',FFN=S.fo&&S.fo.fn?fam1(S.fo.fn.replace(/^s:/,'')):'';
  const SY={},sty=(cls,two,ni)=>{const k=cls+two+(ni?'n':'');if(SY[k])return SY[k];const m=$('meas');m.innerHTML=`<div class="mc${two?' two':''}"><p class="${cls}${ni?' ni':''}">א</p></div>`;const p=m.querySelector('p'),c=getComputedStyle(p),pt=v=>(parseFloat(v)||0)*.75,cl=n=>Math.round(pt(c.getPropertyValue(n))*20),
    bg=(c.backgroundColor.match(/\d+/g)||[]).slice(0,4),al=cls==='s-h3'?'center':c.textAlign;
    return SY[k]={f:fam1(c.fontFamily),sz:Math.round(pt(c.fontSize)*2)||22,ln:Math.round(pt(c.lineHeight)*20)||340,b:+c.fontWeight>=600,it:cls==='s-quote'&&(S.qst==='italic'||S.qst==='both'),al,ti:Math.round(pt(c.textIndent)*20),pi:cl('margin-inline-start')+cl('border-inline-start-width')+cl('padding-inline-start'),mb:Math.round(pt(c.marginBottom)*20),sb:cl('margin-top')+cl('padding-top'),k:two?.81:1,bw:Math.round(pt(c.getPropertyValue('border-inline-start-width'))*8),bp:Math.min(31,Math.round(pt(c.getPropertyValue('padding-inline-start')))),bc:(c.getPropertyValue('border-inline-start-color').match(/\d+/g)||[107,105,104]).slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join(''),
      bg:bg.length>=3&&(bg[3]===undefined||+bg[3]>0)?bg.slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join(''):'',col:(c.color.match(/\d+/g)||[35,31,32]).slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join('')}};
  const _pbCol=c=>{if(!S.pureBlackPrint)return c;const h=String(c||'231f20').replace(/^#/,'').toLowerCase();if(/^[0-9a-f]{6}$/.test(h)){const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),bl=parseInt(h.slice(4,6),16);if(Math.max(r,g,bl)<=85&&Math.max(r,g,bl)-Math.min(r,g,bl)<=18)return '000000'}return c||'000000'};const rp=(f,sz,b,col,u,lsTw,shdFill,it)=>{const cc=_pbCol(col);return `<w:rPr><w:rFonts w:ascii="${X(f)}" w:hAnsi="${X(f)}" w:cs="${X(f)}"/>${b?'<w:b/><w:bCs/>':''}${it?'<w:i/><w:iCs/>':''}${cc&&(cc!=='231f20'||S.pureBlackPrint)?`<w:color w:val="${cc}"/>`:''}${shdFill?`<w:shd w:val="clear" w:color="auto" w:fill="${shdFill}"/>`:''}${lsTw?`<w:spacing w:val="${lsTw}"/>`:''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>${u?'<w:u w:val="none"/>':''}<w:rtl/></w:rPr>`};
  const _getRefCfg=isB=>typeof window.getEffectiveFnRefCfg==='function'?window.getEffectiveFnRefCfg(isB):{type:isB?(S.fnbm==='num'?'num':'heb'):(S.fnam==='heb'?'heb':'num'),custom:'*',pos:'sup',br:'none',font:'',sz:8,bold:false,color:''};
  const _refCfgA=_getRefCfg(false),_refCfgB=_getRefCfg(true);
  const _fnNumFmt=(S.fnam==='heb'?'hebrew1':'decimal'),_enNumFmt=(S.fnbm==='num'?'decimal':'hebrew1');
  const _fnRefRpr=(cfg,fallbackFont,colK,styleId)=>{
    const f=cfg.font?fam1(String(cfg.font).replace(/^s:/,'')):fallbackFont;
    const szHalf=Math.max(10,Math.round((parseFloat(cfg.sz)||8)*2*(colK||1)));
    const colHex=(cfg.color&&/^#[0-9a-f]{6}$/i.test(cfg.color))?_pbCol(cfg.color.slice(1).toUpperCase()):'';
    const va=cfg.pos==='sup'?'<w:vertAlign w:val="superscript"/>':cfg.pos==='sub'?'<w:vertAlign w:val="subscript"/>':'';
    return `<w:rPr>${styleId?`<w:rStyle w:val="${styleId}"/>`:''}<w:rFonts w:ascii="${X(f)}" w:hAnsi="${X(f)}" w:cs="${X(f)}"/>${cfg.bold?'<w:b/><w:bCs/>':'<w:b w:val="0"/><w:bCs w:val="0"/>'}${colHex?`<w:color w:val="${colHex}"/>`:''}<w:sz w:val="${szHalf}"/><w:szCs w:val="${szHalf}"/>${va}<w:rtl/></w:rPr>`;
  };
  function runs(el,s){el=fwCl(el);let o='';const lsTw=s._lsTw||0;const R=(t,b,i,u,f,zx)=>{if(!t)return;const z0=zx?Math.round(zx*2*s.k):s.sz,z=u?Math.round(z0*.78):z0;o+=`<w:r>${rp(f||(i?FI:b&&!s.b?FB:s.f),z,b||i||s.b,s.col,0,lsTw,0,!!s.it)}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`};
    (function w(n,b,i,u,f,zx){n.childNodes.forEach(c=>{if(c.nodeType==3)R(c.textContent,b,i,u,f,zx);else if(c.nodeName=='SUP'&&c.hasAttribute('data-fb')){if(S.fnOn===false||S.fnbOn===false)return;const no=c.getAttribute('data-fb');if(S.fnb&&S.fnb[no]!=null){const btmCustomB=!!(S.fnbs&&S.fnbs!=='plain');const btmLbB=typeof window.fbl==='function'?window.fbl(no):String(no);FBS.push(btmCustomB?('\u0001'+btmLbB+'\u0001'+S.fnb[no]):S.fnb[no]);const inTxtB=typeof window.formatFnInTextMark==='function'?window.formatFnInTextMark(no,true,_refCfgB):(c.textContent||btmLbB);const needCustomB=(_refCfgB.br&&_refCfgB.br!=='none')||_refCfgB.type==='star'||_refCfgB.type==='custom'||(_refCfgB.type==='heb'&&_enNumFmt!=='hebrew1')||(_refCfgB.type==='num'&&_enNumFmt!=='decimal');const rprB=_fnRefRpr(_refCfgB,s.f,s.k,'ER');if(needCustomB){o+=`<w:r>${rprB}<w:endnoteReference w:customMarkFollows="1" w:id="${FBS.length}"/></w:r><w:r>${rprB}<w:t>${X(inTxtB)}</w:t></w:r>`}else{o+=`<w:r>${rprB}<w:endnoteReference w:id="${FBS.length}"/></w:r>`}}}else if(c.nodeName=='SUP'&&c.classList.contains('fnref')){if(S.fnOn===false)return;const no=c.getAttribute('data-fn');if(S.fns&&S.fns[no]!=null){const btmCustomA=(S.fnam==='heb'||(S.fnas&&S.fnas!=='plain'));const btmLbA=typeof window.fal==='function'?window.fal(no):String(no);FS.push(btmCustomA?('\u0001'+btmLbA+'\u0001'+S.fns[no]):S.fns[no]);const inTxtA=typeof window.formatFnInTextMark==='function'?window.formatFnInTextMark(no,false,_refCfgA):(c.textContent||btmLbA);const needCustomA=(_refCfgA.br&&_refCfgA.br!=='none')||_refCfgA.type==='star'||_refCfgA.type==='custom'||(_refCfgA.type==='heb'&&_fnNumFmt!=='hebrew1')||(_refCfgA.type==='num'&&_fnNumFmt!=='decimal');const rprA=_fnRefRpr(_refCfgA,s.f,s.k,'FR');if(needCustomA){o+=`<w:r>${rprA}<w:footnoteReference w:customMarkFollows="1" w:id="${FS.length}"/></w:r><w:r>${rprA}<w:t>${X(inTxtA)}</w:t></w:r>`}else{o+=`<w:r>${rprA}<w:footnoteReference w:id="${FS.length}"/></w:r>`}}}
      else if(c.nodeName=='BR')o+='<w:r><w:br/></w:r>';else if(c.nodeName=='IMG'&&c.classList.contains('book-image')){const u=c.getAttribute('src')||'',bi=IM.deco&&IM.deco.bookImgs&&IM.deco.bookImgs[u];if(bi){const mn=medN(bi.bytes,bi.ext||'png'),id=++DPID,M0=marg(),colW=s.k<0.95?Math.max(80,(M0.w-M0.cg)/2):M0.w,wPct=Math.max(10,Math.min(100,parseFloat(c.getAttribute('data-width'))||70)),wPt=colW*(wPct/100),hAttr=parseFloat(c.getAttribute('data-height')||'0'),hPt=hAttr>5?hAttr:wPt*(bi.ih/(bi.iw||1)),E=v=>Math.max(12700,Math.round(v*12700)),cx=E(wPt),cy=E(hPt),wrap=c.getAttribute('data-wrap')||'block',pic='<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="'+id+'" name="img'+mn+'.'+(bi.ext||'png')+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdM'+mn+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>';if(wrap==='float-right'||wrap==='float-left'){const ha=wrap==='float-right'?'right':'left';o+='<w:r><w:drawing><wp:anchor distT="38100" distB="76200" distL="114300" distR="114300" simplePos="0" relativeHeight="'+(251658240+id)+'" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="0"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:align>'+ha+'</wp:align></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapSquare wrapText="bothSides"/><wp:docPr id="'+id+'" name="BookImg '+id+'"/><wp:cNvGraphicFramePr/>'+pic+'</wp:anchor></w:drawing></w:r>'}else{o+='<w:r><w:drawing><wp:inline distT="38100" distB="38100" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+id+'" name="BookImg '+id+'"/><wp:cNvGraphicFramePr/>'+pic+'</wp:inline></w:drawing></w:r>'}}}else{const isFwAuto=(c.nodeName==='B'&&c.getAttribute('data-auto'))||(c.nodeType===1&&c.classList&&c.classList.contains('fwd-main'));const isFwdPre=c.nodeType===1&&c.classList&&c.classList.contains('fwd-pre');const isUnboldAuto=(c.nodeName==='B'&&c.getAttribute('data-auto')&&c.style&&c.style.fontWeight==='400')||(c.nodeType===1&&c.classList&&(c.classList.contains('fwd')||c.classList.contains('fwd-main'))&&!c.classList.contains('fwd-bold'));const nextB=isFwdPre||isUnboldAuto?0:(b||/^(B|STRONG)$/.test(c.nodeName)||(isFwAuto&&!isUnboldAuto));const nextF=(c.nodeName==='SPAN'&&c.getAttribute('data-f'))||(isFwAuto&&FFW?FFW:f);w(c,nextB,i||/^(I|EM)$/.test(c.nodeName),u||c.nodeName==='U',nextF,(c.nodeName=='SPAN'&&parseFloat(c.getAttribute('data-z')))||zx)}})})(el,0,0,0,'',0);return o}
  const jc={justify:'both',center:'center',end:'right',right:'right',left:'right'};
  // פסקה = [pPr, runs]
  const jcm={justify:'both',center:'center',end:'right',left:'right'};let DPID=1000;
  const medN=(bytes,ext)=>{let m=MEDIA.find(x=>x.bytes===bytes);if(!m){m={n:MEDIA.length+1,bytes,ext};MEDIA.push(m)}return m.n};
  const inl=(png,wpt,hpt,o={})=>{const n=medN(png,'png'),E=v=>Math.round(v*12700),cx=E(wpt),cy=E(hpt),id=++DPID;
    return[`${o.keep?'<w:keepNext/>':''}${o.pb?'<w:pageBreakBefore/>':''}<w:bidi/><w:spacing w:before="${o.sb||0}" w:after="${o.mb||0}"/><w:jc w:val="center"/>`,`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Deco ${id}"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="deco${n}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdM${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`]};
  const flank=(d,s,after)=>{if(!d||d.img)return '';let t='',sz=s.sz,col=d.col||'8a8a8a';if(d.t!==undefined){t=d.t.trim();sz=d.sz||s.sz;col=d.col||s.col}else if(d.ln)t='───';else if(d.dot){t='●';sz=14}if(!t)return '';
    return `<w:r>${rp(s.f,sz,0,col)}<w:t xml:space="preserve">${after?'  '+t:t+'  '}</w:t></w:r>`};
  const paraSet=(cls,two,el,o={})=>{const s=wsty(cls,two,!!(el&&el.classList&&el.classList.contains('ni')),el),lv=cls==='s-title'?0:cls==='s-sub'?1:cls==='s-h3'?2:-1,sh=s.bg?`<w:shd w:val="clear" w:color="auto" w:fill="${s.bg}"/>`:'',
      dB=s.dc.before,dA=s.dc.after,iT=!!(dB&&dB.png),iB=!!(dA&&dA.png),out=[];
    const pmtAttr=el&&el.getAttribute?parseFloat(el.getAttribute('data-pmt')) : NaN;
    const pmbAttr=el&&el.getAttribute?parseFloat(el.getAttribute('data-pmb')) : NaN;
    const plhAttr=el&&el.getAttribute?parseFloat(el.getAttribute('data-plh')) : NaN;
    const sb=o.sb??(Number.isFinite(pmtAttr)?Math.round(pmtAttr*20):s.sb),mb=o.mb??(Number.isFinite(pmbAttr)?Math.round(pmbAttr*20):s.mb),lnVal=Number.isFinite(plhAttr)&&plhAttr>0?Math.round(plhAttr*20):s.ln;
    if(iT)out.push(inl(dB.png,dB.w,dB.h,{sb,keep:1,pb:o.pb}));
    const ind=(s.indS||s.indE||s.ti)?`<w:ind w:start="${s.indS+(s.ti<0?-s.ti:0)}" w:end="${s.indE}"${s.ti>0?` w:firstLine="${s.ti}"`:s.ti<0?` w:hanging="${-s.ti}"`:''}/>`:'';
    const f=el&&el.classList&&['aj','as','ac','ae'].find(x=>el.classList.contains(x)),jv=f?{aj:'both',ac:'center',ae:'right',as:''}[f]:jcm[s.al],jc=jv?`<w:jc w:val="${jv}"/>`:'';
    const olLvl=(cls==='s-ol'&&el&&el.getAttribute)?Math.max(0,Math.min(2,parseInt(el.getAttribute('data-ol-lvl')||'0',10)||0)):0;
    const olPreRaw=(cls==='s-ol'&&el&&el.getAttribute)?(el.getAttribute('data-ol-n')||'').trim():'';
    const olPre=olPreRaw?(olPreRaw+' '):'';
    const kNext=(lv>=0)||(el&&el.getAttribute&&el.getAttribute('data-kn')==='1');const kLines=!!(el&&el.getAttribute&&el.getAttribute('data-kt')==='1');const wCtl=!!S.keepWidowsOrphans;const olInd=cls==='s-ol'?`<w:ind w:start="${360+olLvl*360}" w:hanging="240"/>`:ind;const pp=`${lv>=0?`<w:pStyle w:val="BookH${lv+1}"/>`:''}${kNext?'<w:keepNext/>':''}${kLines?'<w:keepLines/>':''}${wCtl?'<w:widowControl/>':''}${o.pb&&!iT?'<w:pageBreakBefore/>':''}${s.bd?`<w:pBdr>${s.bd}</w:pBdr>`:''}${sh}<w:bidi/><w:spacing w:before="${iT?0:sb}" w:after="${iB?0:mb}" w:line="${lnVal}" w:lineRule="exact"/>${olInd}${jc}${lv>=0?`<w:outlineLvl w:val="${lv}"/>`:''}`;
    const olRun=olPre?`<w:r>${rp(s.f,s.sz,1,s.col,0,s._lsTw||0)}<w:t xml:space="preserve">${X(olPre)}</w:t></w:r>`:'';
    const chRun=o.chPre?`<w:r>${rp(o.chF||s.f,o.chSz||s.sz,1,o.chCol||s.col,0,s._lsTw||0)}<w:t xml:space="preserve">${X(o.chPre)}</w:t></w:r>`:'';
    out.push([pp,o.raw??(olRun+flank(dB,s,0)+chRun+runs(el,s)+flank(dA,s,1))]);
    if(iB)out.push(inl(dA.png,dA.w,dA.h,{mb}));
    return out};
  const lit=(t,sz,b,al,o={})=>[`${o.ps?`<w:pStyle w:val="${o.ps}"/>`:''}${o.pb?'<w:pageBreakBefore/>':''}<w:bidi/><w:spacing w:before="${o.sb||0}" w:after="${o.mb??120}"/>${al==='start'?'':`<w:jc w:val="${al||'center'}"/>`}`,t?`<w:r>${rp(o.f||(b?FB:sty('s-body',0).f),sz,b,'')}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`:''];
  const PARTS=[],blocks=[];let cur=null;const add=(two,p)=>{if(!cur||cur.two!==two){cur={two,ps:[]};blocks.push(cur)}cur.ps.push(p)};
  const imgP=bytes=>{const n=MEDIA.length+1,E=v=>Math.round(v*12700),cx=E(PW),cy=E(PH);MEDIA.push({n,bytes,ext:'jpg'});cur=null;
    return ['<w:bidi/><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>',`<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="${n}" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${n}" name="Page ${n}"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="page${n}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdM${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`]};
  const useImg=S.wi!==false&&(IM.cover||IM.cred||IM.hk||IM.ded||IM.pf);
  // שער ופרטים
  if(IM.all)IM.all.forEach(b=>add('img',imgP(b)));
  if(S.cv&&IM.cover&&!IM.all)add('img',imgP(IM.cover));else if(S.cv&&!IM.all){add(null,lit(S.c1,56,1,'center',{sb:2600,f:FCV}));add(null,lit(S.c2,56,1,'center',{f:FCV}));S.cs.split('\n').forEach((l,i)=>add(null,lit(l,28,0,'center',{sb:i?0:800,mb:60,f:FCV})));S.ca.split('\n').forEach((l,i)=>add(null,lit(l.replace(/^\*/,''),26,l[0]==='*','center',{sb:i?0:700,mb:60,f:FCV})));if(S.ce)add(null,lit(S.ce,22,0,'center',{sb:700,f:FCV}))}
  if(S.pg&&IM.cred&&!IM.all)add('img',imgP(IM.cred));else if(S.pg&&!IM.all)S.cr.split('\n').forEach((l,i)=>add(null,lit(l.replace(/^\*/,''),20,l[0]==='*','start',{pb:i===0&&S.cv,mb:60})));
  const noF=!!S.noFront;
  const hkRes=!noF&&typeof hkPages==='function'?hkPages():{n:0};
  if(hkRes.n&&IM.hk&&!IM.all){(Array.isArray(IM.hk)?IM.hk:[IM.hk]).forEach(b=>add('img',imgP(b)))}else if(hkRes.n&&!IM.all){if(hkRes.h){const _ht=document.createElement('div');_ht.innerHTML=hkRes.h;[..._ht.querySelectorAll('section.page.hk')].forEach((_spg,hi)=>{let firstL=true;[..._spg.querySelectorAll('.hke')].forEach(el=>{const cls=el.className||'';const ps=[...el.querySelectorAll('p')];const lines=ps.length?ps.map(x=>(x.textContent||'').trim()).filter(Boolean):[(el.textContent||'').trim()].filter(Boolean);const isHdr=/hk-t\b/.test(cls),isSig=/hk-g\b/.test(cls);lines.forEach(ln=>{add(null,lit(ln,isHdr?32:22,isHdr||/hk-n\b/.test(cls)||isSig,isHdr||/hk-[tns]/.test(cls)?'center':(isSig?'end':'both'),{pb:firstL,mb:80}));firstL=false})})})}else if(Array.isArray(S.hk)){S.hk.forEach((h,hi)=>{const f=h&&h.f||{};[f.t,f.n,f.b,f.g].filter(Boolean).forEach((ln,li)=>add(null,lit(String(ln).replace(/<[^>]+>/g,' ').trim(),li===0?28:22,li===0,li===0?'center':'start',{pb:hi>=0&&li===0,mb:100})))})}}
  const ddn=noF?0:ddCount();
  if(ddn&&IM.ded&&!IM.all){(Array.isArray(IM.ded)?IM.ded:[IM.ded]).forEach(b=>add('img',imgP(b)))}else if(ddn&&!IM.all){for(let p=0;p<ddn;p++){const dk=p?'dt_'+p:'dt',ck=p?'cz_'+p:'cz';add(null,lit((S[dk]||S.dt||'').trim(),40,1,'center',{pb:p>0||S.cv||S.pg,sb:1800,mb:300}));(S[ck]||DEF_CZ).split('\n').forEach(l=>add(null,lit(l.replace(/^\*/,''),24,l[0]==='*','center',{mb:80})))}}
  const pfRes=!noF&&typeof pfPages==='function'?pfPages():{n:0};
  if(pfRes.n&&IM.pf&&!IM.all){(Array.isArray(IM.pf)?IM.pf:[IM.pf]).forEach(b=>add('img',imgP(b)))}else if(pfRes.n&&!IM.all&&S.pf&&S.pf.on){if(S.pf.t)add(null,lit(S.pf.t,36,1,'center',{pb:true,mb:120}));if(S.pf.s)add(null,lit(S.pf.s,24,1,'center',{mb:120}));const _pt=document.createElement('div');_pt.innerHTML=String(S.pf.b||'');const _pPs=[..._pt.querySelectorAll('p')].map(pp=>(pp.textContent||'').trim()).filter(Boolean);const _pfLines=_pPs.length?_pPs:String(S.pf.b||'').replace(/<[^>]+>/g,'\n').split(/\n+/).map(x=>x.trim()).filter(Boolean);_pfLines.forEach((tx,pi)=>{add(null,lit(tx,22,0,'both',{pb:!S.pf.t&&!S.pf.s&&pi===0,mb:80}))});if(S.pf.g)add(null,lit(S.pf.g,22,1,'end',{sb:120}))}
  if(S.toc&&!IM.all){
    add(null,lit(S.tocT||'תוכן עניינים',44,1,'center',{pb:S.cv||S.pg||ddn>0||hkRes.n>0||pfRes.n>0,mb:240}));
    const _tNorm=typeof window.__v27NormalizeTocState==='function'?window.__v27NormalizeTocState(S):{layout:S.tocF==='chap'?'chap':S.tocF==='flow'?'flow':'list',detail:'all',headAlign:'right',subAlign:'justify',pgStyle:S.tocDots===false?'side':'dots',sep:S.tocS||'❖',sepColor:'',sepSize:null,colRule:true,indent:S.tocI!==false};
    const _tEntries=[];
    {const _tt=document.createElement('template');_tt.innerHTML=clean(ed.innerHTML);
     let _frontCnt=(S.cv?1:0)+(S.pg?1:0)+(hkRes.n||0)+ddn+(pfRes.n||0)+1,_tocChI=0;
     [..._tt.content.children].forEach((p,idx)=>{
       if(p.classList.contains('s-title')||p.classList.contains('s-sub')||p.classList.contains('s-h3')){
         const kind=p.classList.contains('s-title')?'title':p.classList.contains('s-sub')?'sub':'h3';
         let text=(p.textContent||'').trim();
         if(kind==='title'&&S.chNumOn&&p.getAttribute('data-no-chnum')!=='1'){
           _tocChI++;
           if(S.chNumToc!==false){
             const _tp=String(S.chNumPre!==undefined?S.chNumPre:'פרק').trim();
             const _tn=typeof window.formatChapterNum==='function'?window.formatChapterNum(_tocChI,S.chNumFmt||'he'):String(_tocChI);
             const _tl=_tp?(_tp+' '+_tn):_tn;
             text=text?(_tl+' — '+text):_tl;
           }
         }
         if(text&&(typeof tocOK==='function'?tocOK({text,kind,idx},S):true)){
           const rawPg=PM&&PM[idx]!=null?Math.max(1,PM[idx]-_frontCnt+1):(idx+1);
           const pgLbl=typeof label==='function'?String(label(rawPg-1)):String(rawPg);
           _tEntries.push({text,kind,idx,pgLbl});
         }
       }
     });
    }
    if(_tEntries.length){
      const _tFont=sty('s-body',0).f;
      const _tSz=Math.max(18,sty('s-body',0).sz||22);
      const _sepCol=(_tNorm.sepColor&&/^#[0-9a-f]{6}$/i.test(_tNorm.sepColor))?_tNorm.sepColor.slice(1).toUpperCase():'';
      const _sepSz=_tNorm.sepSize?Math.round(_tNorm.sepSize*2):_tSz;
      const _sepRun=`<w:r>${rp(_tFont,_sepSz,0,_sepCol)}<w:t xml:space="preserve"> ${X(_tNorm.sep)} </w:t></w:r>`;
      const _jcVal=al=>al==='center'?'center':al==='justify'?'both':'start';
      const _tabPosTw=Math.max(2400,Math.round(marg().w*20)-120);
      const _mkRowP=(e,colWTw)=>{
        const isH1=e.kind==='title',b=isH1?1:0,sz=isH1?_tSz+2:_tSz;
        const indPt=_tNorm.indent===false?0:(e.kind==='title'?(+S.tocInd1||0):e.kind==='sub'?(S.tocInd2!=null?+S.tocInd2:14):(S.tocInd3!=null?+S.tocInd3:28));
        const indXml=indPt>0?`<w:ind w:start="${Math.round(indPt*20)}"/>`:'';
        const jc=_jcVal(_tNorm.headAlign);
        const tabW=colWTw||_tabPosTw;
        if(_tNorm.pgStyle==='none'){
          return [`<w:bidi/><w:spacing w:before="${isH1?80:30}" w:after="40"/>${indXml}${jc==='start'?'':`<w:jc w:val="${jc}"/>`}`,`<w:r>${rp(_tFont,sz,b,'')}<w:t xml:space="preserve">${X(e.text)}</w:t></w:r>`];
        }
        if(_tNorm.pgStyle==='paren'){
          return [`<w:bidi/><w:spacing w:before="${isH1?80:30}" w:after="40"/>${indXml}${jc==='start'?'':`<w:jc w:val="${jc}"/>`}`,`<w:r>${rp(_tFont,sz,b,'')}<w:t xml:space="preserve">${X(e.text)} </w:t></w:r><w:r>${rp(_tFont,Math.max(16,sz-2),0,'555555')}<w:t xml:space="preserve">(עמ׳ ${X(e.pgLbl)})</w:t></w:r>`];
        }
        const leader=_tNorm.pgStyle==='side'?'none':'dot';
        return [`<w:bidi/><w:tabs><w:tab w:val="right" w:leader="${leader}" w:pos="${tabW}"/></w:tabs><w:spacing w:before="${isH1?80:30}" w:after="40"/>${indXml}`,`<w:r>${rp(_tFont,sz,b,'')}<w:t xml:space="preserve">${X(e.text)}</w:t></w:r><w:r><w:tab/></w:r><w:r>${rp(_tFont,sz,b,'')}<w:t>${X(e.pgLbl)}</w:t></w:r>`];
      };
      if(_tNorm.layout==='chap'){
        let _subs=[];
        const _flSubs=()=>{
          if(!_subs.length)return;
          const jc=_jcVal(_tNorm.subAlign);
          add(null,[`<w:bidi/><w:spacing w:before="20" w:after="100"/>${jc==='start'?'':`<w:jc w:val="${jc}"/>`}`,_subs.map(s=>`<w:r>${rp(_tFont,Math.max(16,_tSz-2),0,'')}<w:t xml:space="preserve">${X(s.text)}</w:t></w:r>`).join(_sepRun)]);
          _subs=[];
        };
        _tEntries.forEach(e=>{if(e.kind==='title'){_flSubs();add(null,_mkRowP(e))}else _subs.push(e)});
        _flSubs();
      }else if(_tNorm.layout==='flow'){
        const jc=_jcVal(_tNorm.subAlign);
        const flowRuns=_tEntries.map(e=>{
          const isH1=e.kind==='title';
          const pgPart=_tNorm.pgStyle==='none'?'':_tNorm.pgStyle==='paren'?` (עמ׳ ${e.pgLbl})`:` ${e.pgLbl}`;
          return `<w:r>${rp(_tFont,_tSz,isH1?1:0,'')}<w:t xml:space="preserve">${X(e.text+pgPart)}</w:t></w:r>`;
        }).join(_sepRun);
        add(null,[`<w:bidi/><w:spacing w:before="60" w:after="140"/>${jc==='start'?'':`<w:jc w:val="${jc}"/>`}`,flowRuns]);
      }else if(_tNorm.layout==='cols2'){
        const mid=Math.ceil(_tEntries.length/2);
        const col1=_tEntries.slice(0,mid),col2=_tEntries.slice(mid);
        const colTw=Math.max(1200,Math.floor((marg().w*20-240)/2));
        const mkCellPs=arr=>arr.length?arr.map(e=>{const p=_mkRowP(e,colTw-120);return `<w:p><w:pPr>${p[0]}</w:pPr>${p[1]}</w:p>`}).join(''):'<w:p><w:pPr><w:bidi/></w:pPr></w:p>';
        const insideV=_tNorm.colRule?'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>':'<w:insideV w:val="none"/>';
        const tblXml=`</w:p><w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="${colTw*2+240}" w:type="dxa"/><w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/>${insideV}</w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${colTw}"/><w:gridCol w:w="${colTw}"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="${colTw}" w:type="dxa"/></w:tcPr>${mkCellPs(col1)}</w:tc><w:tc><w:tcPr><w:tcW w:w="${colTw}" w:type="dxa"/></w:tcPr>${mkCellPs(col2)}</w:tc></w:tr></w:tbl><w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="0"/></w:pPr>`;
        add(null,['<w:bidi/><w:spacing w:before="0" w:after="0"/>',tblXml]);
      }else{
        _tEntries.forEach(e=>add(null,_mkRowP(e)));
      }
      _wRep.translated.add('תוכן עניינים מודולרי ('+_tNorm.layout+')');
    }
    add(null,['<w:bidi/>','<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t></w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>']);
  }
  // גוף הספר
  const t=document.createElement('template');t.innerHTML=clean(ed.innerHTML);if(typeof window.renumberListsV25==='function')window.renumberListsV25(t.content);let pb=false,first=true,prevHead=false,prevC='',dvI=0,chNumI=0;
  (IM.all?[]:[...t.content.children]).forEach(p=>{const c=[...p.classList].find(x=>OK.has(x))||'s-body',two=S.cols===2&&!W1(p);
    const pc=prevC;prevC=c;
    if(c==='s-pb'){pb=true;return}
    const _h1O=S.ornH1!==undefined?!!S.ornH1:!!S.oe,_h2O=S.ornH2!==undefined?!!S.ornH2:!!(S.oe&&S.oel==='12'),_h3O=!!S.ornH3;
    const _wantAutoOrn=!p.classList.contains('noorn')&&!first&&(((c==='s-title'&&_h1O&&!/s-(sep|pb|div)/.test(pc||''))||(c==='s-sub'&&_h2O&&!/s-(sep|pb|div|title)/.test(pc||''))||(c==='s-h3'&&_h3O&&!/s-(sep|pb|div|title|sub)/.test(pc||''))));
    if(c==='s-sep'||_wantAutoOrn){const oo=c==='s-sep'?(p.getAttribute('data-o')||''):(S.ornShape||''),od=IM.deco&&IM.deco.orn&&IM.deco.orn[oo];add(two,od?inl(od.png,od.w,od.h,{sb:120,mb:120}):lit('\u2756',18,0,'center',{sb:120,mb:120}));if(c==='s-sep'){first=false;return}}
    if(c==='s-div'){if(S.divOn===false)return;cur=null;const dj=IM.div[dvI++];if(dj)add('img',imgP(dj));else{add(null,lit(p.textContent.trim(),48,1,'center',{sb:3600,mb:0,ps:'BookPart'}));PARTS.push(p.textContent.trim())}cur=null;pb=false;first=false;return}
    if(p.nodeName==='TABLE'&&p.classList.contains('bk-tbl')){if(typeof window.__v26DocxTableXml==='function'){const _tx=window.__v26DocxTableXml(p,wsty,X,runs,marg);if(_tx){cur=null;add(two,_tx);first=false;_wRep.translated.add('טבלאות מלאות (w:tbl כולל מיזוג וגבולות)')}}pb=false;return}
    if(!p.textContent.trim()&&c!=='s-title'&&!p.querySelector('sup,img.book-image'))return;
    let pOpts={pb:pb||(c==='s-title'&&S.cn&&!first)};
    const _bKey=c+'|'+(two?1:0),_bDeco=_isBannerHeading(c,p)&&IM.deco&&IM.deco.banners&&IM.deco.banners[_bKey];
    let _chLbl='',_chFnt=undefined,_chSz=undefined,_chCol=undefined;
    if(S.chNumOn&&c==='s-title'&&p.getAttribute('data-no-chnum')!=='1'){
      chNumI++;
      const chPreTxt=String(S.chNumPre!==undefined?S.chNumPre:'פרק').trim();
      const chNumStr=typeof window.formatChapterNum==='function'?window.formatChapterNum(chNumI,S.chNumFmt||'he'):String(chNumI);
      _chLbl=chPreTxt?(chPreTxt+' '+chNumStr):chNumStr;
      _chFnt=S.chNumFont?fam1(S.chNumFont.replace(/^s:/,'')):undefined;
      _chSz=S.chNumSize?Math.round(parseFloat(S.chNumSize)*2):undefined;
      _chCol=(S.chNumColor&&/^#[0-9a-f]{6}$/i.test(S.chNumColor))?S.chNumColor.slice(1).toUpperCase():undefined;
    }
    if(_bDeco){
      const sB=wsty(c,two,!!p.classList.contains('ni'),p),lvB=c==='s-title'?0:c==='s-sub'?1:c==='s-h3'?2:-1;
      add(two,inl(_bDeco.top.png,_bDeco.top.w,_bDeco.top.h,{sb:Math.max(120,sB.sb),mb:0,keep:1,pb:pOpts.pb}));
      const ppB=`${lvB>=0?`<w:pStyle w:val="BookH${lvB+1}"/>`:''}<w:keepNext/><w:shd w:val="clear" w:color="auto" w:fill="E8EAED"/><w:bidi/><w:spacing w:before="60" w:after="60" w:line="${Math.max(240,sB.ln)}" w:lineRule="auto"/><w:jc w:val="center"/>${lvB>=0?`<w:outlineLvl w:val="${lvB}"/>`:''}`;
      let bRuns='';
      if(_chLbl){
        const mainSz=_chSz||Math.round(sB.sz*1.22);
        const subSz=Math.max(16,Math.round(sB.sz*0.72));
        bRuns=`<w:r>${rp(_chFnt||sB.f,mainSz,1,_chCol||sB.col,0,sB._lsTw||0)}<w:t xml:space="preserve">${X(_chLbl)}</w:t></w:r>`;
        if((p.textContent||'').trim()){bRuns+='<w:r><w:br/></w:r>'+runs(p,Object.assign({},sB,{sz:subSz}))}
      }else{
        bRuns=runs(p,sB);
      }
      add(two,[ppB,bRuns]);
      add(two,inl(_bDeco.bot.png,_bDeco.bot.w,_bDeco.bot.h,{sb:0,mb:Math.max(120,sB.mb)}));
      _wRep.translated.add('באנר מעוטר לכותרות (כתר ומסגרת כפולה + טקסט ניתן לעריכה)');
      pb=false;first=false;return;
    }
    if(_chLbl){
      const chPos=S.chNumPos||'inline';
      if(chPos==='above'||chPos==='center'){
        add(two,[`${pOpts.pb?'<w:pageBreakBefore/>':''}<w:keepNext/><w:bidi/><w:spacing w:before="120" w:after="40"/><w:jc w:val="center"/>`,`<w:r>${rp(_chFnt||sty('s-title',two).f,_chSz||sty('s-title',two).sz,1,_chCol||'')}<w:t xml:space="preserve">${X(_chLbl)}</w:t></w:r>`]);
        pOpts.pb=false;
      }else{
        pOpts.chPre=_chLbl+' ';pOpts.chF=_chFnt;pOpts.chSz=_chSz;pOpts.chCol=_chCol;
      }
    }
    paraSet(c,two,p,pOpts).forEach(x=>add(two,x));pb=false;first=false});
  if((S.fnPlaceMode&&S.fnPlaceMode!=='bottom')||(S.fnbPlaceMode&&S.fnbPlaceMode!=='same'&&S.fnbPlaceMode!=='bottom')){_wRep.untranslated.add('הערות סוף פרק/ספר (יוצאו ל-Word כהערות שוליים/סיום סטנדרטיות)')}
  if(S.fnOn!==false&&FS.length>0){_wRep.translated.add('הערות שוליים סוג א׳ (word/footnotes.xml)')}
  if(S.fnOn!==false&&S.fnbOn!==false&&FBS.length>0){_wRep.translated.add('הערות שוליים סוג ב׳ (יוצאו כהערות סיום — word/endnotes.xml)')}
  if(!IM.all&&S.srcIdxOn&&typeof window.__v25CollectSources==='function'){try{const _si=window.__v25CollectSources(window.__v25LastPageRecords||[]);if(_si&&_si.length){cur=null;add(false,lit(S.srcIdxTitle||'מפתח מקורות',36,1,'center',{pb:true,sb:180,mb:180}));let _ltr='';_si.forEach(it=>{if(it.tractate!==_ltr){_ltr=it.tractate;add(false,lit(it.tractate,24,1,'start',{sb:120,mb:40}))}add(false,lit(it.label+' — '+it.pages.join(', '),20,0,'start',{mb:30}))});_wRep.translated.add('מפתח מקורות (בסוף המסמך)')}}catch(e){console.warn('docx srcIdx:',e)}}
  if(!IM.all&&S.abbrIdxOn&&Array.isArray(S.abbrList)){try{const _ab=S.abbrList.filter(x=>x&&x.include!==false&&(x.meaning||'').trim());if(_ab.length){cur=null;add(false,lit(S.abbrTitle||'מפתח קיצורים וראשי תיבות',36,1,'center',{pb:true,sb:180,mb:180}));_ab.forEach(x=>add(false,lit(x.abbr+' — '+x.meaning.trim(),20,0,'start',{mb:40})));_wRep.translated.add('מפתח קיצורים (בסוף המסמך)')}}catch(e){console.warn('docx abbrIdx:',e)}}
  // חלקים (sections)
  const he=S.nt==='he',hdr=S.hs!=='no',bn=[S.l1,S.l2].map(x=>x.trim()).filter(Boolean).join(' ');
  const pgSz=`<w:pgSz w:w="${Math.round(PW*20)}" w:h="${Math.round(PH*20)}"/><w:pgMar w:top="${Math.round((marg().t+15)*20)}" w:right="${Math.round(marg().r*20)}" w:bottom="${Math.round(Math.max(1,marg().b-8.6)*20)}" w:left="${Math.round(marg().l*20)}" w:header="${Math.round((hdrTop()+1)*20)}" w:footer="500" w:gutter="0"/>`;
  let lastSect='';
  const body=blocks.map((b,i)=>{const isI=b.two==='img',hdrRef=isI||b.two===null?'<w:headerReference w:type="default" r:id="rId5"/><w:headerReference w:type="even" r:id="rId7"/>':(hdr?'<w:headerReference w:type="default" r:id="rId4"/><w:headerReference w:type="even" r:id="rId6"/>':''),
    sect=`<w:sectPr>${hdrRef}<w:type w:val="${i>0&&typeof b.two==='boolean'&&typeof blocks[i-1].two==='boolean'?'continuous':'nextPage'}"/>${isI?'<w:pgSz w:w="'+Math.round(PW*20)+'" w:h="'+Math.round(PH*20)+'"/><w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0" w:gutter="0"/>':pgSz}<w:pgNumType w:fmt="${he?'hebrew1':'decimal'}"${i===0?` w:start="${+S.st||1}"`:''}/><w:cols w:num="${b.two===true?2:1}" w:space="${Math.round(marg().cg*20)}"/><w:bidi/></w:sectPr>`,last=i===blocks.length-1;if(last)lastSect=sect;
    return b.ps.map((p,j)=>`<w:p><w:pPr>${p[0]}${j===b.ps.length-1&&!last?sect:''}</w:pPr>${p[1]}</w:p>`).join('')}).join('');
  const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${body}${lastSect}</w:body></w:document>`;
  const fnFont=FFN||sty('s-body',0).f,fnSzPt=Math.max(6,parseFloat(S.fnsz)||7.5),fnSzHalf=Math.max(12,Math.round(fnSzPt*2));
  const fnColorA=(S.fnColorA&&/^#[0-9a-f]{6}$/i.test(S.fnColorA))?S.fnColorA.slice(1).toUpperCase():'';
  const fnbFont=S.fnbFont?fam1(S.fnbFont.replace(/^s:/,''))||fnFont:fnFont;
  const fnbSzPt=Math.max(6,parseFloat(S.fnbSz)||fnSzPt),fnbSzHalf=Math.max(12,Math.round(fnbSzPt*2));
  const fnColorB=(S.fnColorB&&/^#[0-9a-f]{6}$/i.test(S.fnColorB))?S.fnColorB.slice(1).toUpperCase():'';
  const fnNoteGapTw=Math.round(Math.max(0,parseFloat(S.fnNoteGap??2)||0)*20),fnParaGapTw=Math.round(Math.max(0,parseFloat(S.fnParaGap??1.2)||0)*20);
  const fnMeasW=(txt,bold)=>{try{const m=$('meas');if(!m)return txt.length*fnSzPt*0.5;const sp=document.createElement('span');sp.style.cssText='display:inline-block;position:static;visibility:hidden;white-space:pre;font-family:'+JSON.stringify(fnFont)+';font-size:'+fnSzPt+'pt;font-weight:'+(bold?'700':'400');sp.textContent=txt;m.appendChild(sp);const wPt=sp.getBoundingClientRect().width*72/96;sp.remove();return wPt}catch(e){return txt.length*fnSzPt*0.5}};
  const _toHex6=(raw)=>{const s=String(raw||'').trim();if(!s)return'';if(/^#[0-9a-f]{6}$/i.test(s))return _pbCol(s.slice(1).toUpperCase());if(/^#[0-9a-f]{3}$/i.test(s))return _pbCol((s[1]+s[1]+s[2]+s[2]+s[3]+s[3]).toUpperCase());const m=/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(s);if(m)return _pbCol([m[1],m[2],m[3]].map(v=>Math.max(0,Math.min(255,parseInt(v,10)||0)).toString(16).padStart(2,'0')).join('').toUpperCase());return''};
  const _fnRpr=(f,sz,b,i,u,col)=>{const cc=_pbCol(col);return `<w:rPr><w:rFonts w:ascii="${X(f)}" w:hAnsi="${X(f)}" w:cs="${X(f)}"/>${b?'<w:b/><w:bCs/>':''}${i?'<w:i/><w:iCs/>':''}${u?'<w:u w:val="single"/>':''}${cc&&(cc!=='231f20'||S.pureBlackPrint)?`<w:color w:val="${cc}"/>`:''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/><w:rtl/></w:rPr>`};
  const _fnHeadProps=(isB,lv,defF,defSzH,defCol)=>{
    const cfg=typeof window.getEffectiveFnHeadCfg==='function'?window.getEffectiveFnHeadCfg(!!isB,lv):{lv,font:'',sz:defSzH/2,hasExplicitSz:false,bold:!isB&&lv<3,color:'',align:isB?'right':(lv===3?'right':'center'),mt:lv===1?5:lv===2?3.5:2,mb:lv===1?2.5:lv===2?1.5:1,deco:(!isB&&lv===1)?'❖':''};
    const f=cfg.font?fam1(cfg.font):defF;
    const szH=cfg.hasExplicitSz?Math.max(10,Math.round(cfg.sz*2)):defSzH;
    const col=_toHex6(cfg.color)||defCol;
    const jc=({right:'start',left:'end',center:'center',justify:'both'})[cfg.align]||'start';
    return {cfg,f,szH,bold:!!cfg.bold,col,jc,mtTw:Math.round((cfg.mt||0)*20),mbTw:Math.round((cfg.mb||0)*20)};
  };
  const _fnHtmlToRuns=(htmlStr,defF,defSzH,defB,defCol)=>{
    const tpl=document.createElement('template');
    tpl.innerHTML=String(htmlStr||'');
    let out='';
    const walk=(nd,st)=>{
      nd.childNodes.forEach(c=>{
        if(c.nodeType===3){
          if(c.nodeValue)out+=`<w:r>${_fnRpr(st.f,st.sz,st.b,st.i,st.u,st.c)}<w:t xml:space="preserve">${X(c.nodeValue)}</w:t></w:r>`;
          return;
        }
        if(c.nodeType!==1)return;
        const t=c.tagName.toUpperCase();
        if(t==='BR'){out+='<w:r><w:br/></w:r>';return}
        const nst=Object.assign({},st);
        if(t==='B'||t==='STRONG'){nst.b=1;}
        else if(t==='I'||t==='EM'){nst.i=1;}
        else if(t==='U'||t==='INS'){nst.u=1;}
        else if(t==='SMALL'){nst.sz=Math.max(10,Math.round(st.sz*0.78));}
        const rawCol=c.getAttribute('data-c')||(c.style&&c.style.color)||c.getAttribute('color')||'';
        const col6=_toHex6(rawCol);
        if(col6)nst.c=col6;
        const rawSz=String(c.getAttribute('data-z')||(c.style&&c.style.fontSize)||'').trim().toLowerCase();
        if(rawSz){
          const numV=parseFloat(rawSz);
          if(Number.isFinite(numV)&&numV>0){
            if(rawSz.endsWith('%'))nst.sz=Math.max(10,Math.round(st.sz*(numV/100)));
            else if(rawSz.endsWith('px'))nst.sz=Math.max(10,Math.round(numV*0.75*2));
            else nst.sz=Math.max(10,Math.round(numV*2));
          }
        }
        if(c.style){
          const fw=String(c.style.fontWeight||'').toLowerCase();
          if(fw==='bold'||+fw>=600)nst.b=1;
          else if(fw==='normal'||fw==='400')nst.b=0;
          if(String(c.style.fontStyle||'').toLowerCase()==='italic')nst.i=1;
          if(String(c.style.textDecoration||'').toLowerCase().includes('underline'))nst.u=1;
        }
        walk(c,nst);
      });
    };
    walk(tpl.content,{f:defF,sz:defSzH,b:defB?1:0,i:0,u:0,c:defCol});
    return out;
  };
  const _stripFirstTextMarker=(htmlStr)=>{
    const tpl=document.createElement('template');
    tpl.innerHTML=String(htmlStr||'');
    const tw=document.createTreeWalker(tpl.content,NodeFilter.SHOW_TEXT,null);
    const firstNd=tw.nextNode();
    if(firstNd&&firstNd.nodeValue){
      const fnStrip=typeof window.stripLeadingFnMarker==='function'?window.stripLeadingFnMarker:(v=>String(v||'').replace(/^\s*(?:[\(\[]\s*(?:\d+|[א-ת]{1,3}['׳]?)\s*[\)\]]|(?:\d+|[א-ת]{1,3}['׳]?)\s*[\.\)\:\-]|[.,;:\-–—]+)\s*/,''));
      firstNd.nodeValue=fnStrip(firstNd.nodeValue).replace(/^\s*\.+\s*/,'');
    }
    return tpl.innerHTML;
  };
  const buildNoteEntryXml=(x,i,tagName,refStyle,refSelfTag,noteFont,noteSzHalf,noteCol,isB)=>{
    const hasCustom=/^\u0001/.test(x);
    const rawLbl=hasCustom?x.split('\u0001')[1]:String(i+1);
    const rawBody=x.replace(/^\u0001[^\u0001]*\u0001/,'');
    const wantDot=(S.fnDot!==false)&&(!hasCustom||(!/[\.\)\]]$/.test(rawLbl)));
    const lbl=hasCustom?(wantDot?rawLbl+'.':rawLbl):rawLbl;
    const rawParas=typeof window.fnValueToParagraphs==='function'?window.fnValueToParagraphs(rawBody):rawBody.split(/\n+/).map(s=>({cls:'',align:'',mt:'',mb:'',lh:'',z:'',html:X(s.trim())})).filter(p=>p.html);
    if(!rawParas.length)rawParas.push({cls:'',align:'',mt:'',mb:'',lh:'',z:'',html:''});
    const autoCfg=typeof window.getEffectiveFnAutoCfg==='function'?window.getEffectiveFnAutoCfg(!!isB):null;
    const paras=rawParas.map((p,idx)=>{
      let h=p.html||'';
      if(idx===0&&!p.cls)h=_stripFirstTextMarker(h);
      if(!p.cls&&autoCfg&&(autoCfg.leadBold||autoCfg.parSmall)&&typeof window.applyFnAutoRulesToHtml==='function'){
        h=window.applyFnAutoRulesToHtml(h,autoCfg);
      }
      return {cls:p.cls||'',align:p.align||'',mt:p.mt||'',mb:p.mb||'',lh:p.lh||'',z:p.z||'',html:h};
    });
    const firstPlain=typeof window.fnPlainText==='function'?window.fnPlainText(paras[0].html):paras[0].html.replace(/<[^>]+>/g,'');
    let startTw=0,indP1='',indPNext='',tabsP1='',useTabAfterRef=false;
    if(S.fnh==='hang'){
      const hMode=S.fnHangMode||'fixed';
      if(hMode==='fixed'){
        const fixPt=Math.max(4,Math.min(120,parseFloat(S.fnHangPt)||18));
        startTw=Math.round(fixPt*20);useTabAfterRef=true;
      }else if(hMode==='word'){
        const firstW=(firstPlain.trim().match(/^\S+/)||[''])[0];
        const wPt=fnMeasW(lbl,true)+3.5+fnMeasW(firstW+' ',false)+2.0;
        startTw=Math.max(240,Math.round(wPt*20));
      }else{
        const wPt=fnMeasW(lbl,true)+3.5;
        startTw=Math.max(200,Math.round(wPt*20));useTabAfterRef=true;
      }
      indP1=`<w:ind w:start="${startTw}" w:hanging="${startTw}"/>`;
      indPNext=`<w:ind w:start="${startTw}"/>`;
      if(useTabAfterRef)tabsP1=`<w:tabs><w:tab w:val="start" w:pos="${startTw}"/></w:tabs>`;
    }else if(S.fni){indP1='<w:ind w:firstLine="220"/>';}
    const lblRpr=_fnRpr(noteFont,noteSzHalf,1,0,0,noteCol);
    const refRun=`<w:r>${lblRpr}${hasCustom?'<w:t>'+X(lbl)+'</w:t>':'<w:'+refSelfTag+'/>'}</w:r>${!hasCustom&&wantDot?`<w:r>${_fnRpr(noteFont,noteSzHalf,0,0,0,noteCol)}<w:t>.</w:t></w:r>`:''}`;
    const sepRun=useTabAfterRef?'<w:r><w:tab/></w:r>':`<w:r>${_fnRpr(noteFont,noteSzHalf,0,0,0,noteCol)}<w:t xml:space="preserve"> </w:t></w:r>`;
    const alXmlMap={right:'<w:jc w:val="start"/>',left:'<w:jc w:val="end"/>',center:'<w:jc w:val="center"/>',justify:'<w:jc w:val="both"/>'};
    const outPs=[];
    const startsWithHeading=!!paras[0].cls;
    if(startsWithHeading){
      outPs.push(`<w:p><w:pPr><w:keepNext/><w:bidi/><w:spacing w:before="0" w:after="20"/><w:jc w:val="start"/></w:pPr>${refRun}</w:p>`);
    }
    paras.forEach((p,pi)=>{
      const isLast=pi===paras.length-1,afterTw=isLast?fnNoteGapTw:fnParaGapTw;
      const pSzHalf=p.z?Math.max(9,Math.round(parseFloat(p.z)*2)):0;
      const pLhXml=p.lh?` w:line="${Math.round(parseFloat(p.lh)*20)}" w:lineRule="exact"`:'';
      if(p.cls==='fh1'||p.cls==='fh2'||p.cls==='fh3'){
        const lv=p.cls==='fh1'?1:p.cls==='fh2'?2:3;
        const h=_fnHeadProps(!!isB,lv,noteFont,noteSzHalf,noteCol);
        const stId=(isB?'FnBH':'FnH')+lv;
        const jc=(p.align&&alXmlMap[p.align])?alXmlMap[p.align]:`<w:jc w:val="${h.jc}"/>`;
        const hSzHalf=pSzHalf||h.szH;
        const hBefore=p.mt!==''&&p.mt!=null?Math.round(parseFloat(p.mt)*20):h.mtTw;
        const hAfter=p.mb!==''&&p.mb!=null?Math.round(parseFloat(p.mb)*20):(isLast?fnNoteGapTw:h.mbTw);
        const pPr=`<w:pPr><w:pStyle w:val="${stId}"/><w:keepNext/><w:bidi/><w:spacing w:before="${hBefore}" w:after="${hAfter}"${pLhXml}/>${jc}</w:pPr>`;
        let innerRuns=_fnHtmlToRuns(p.html,h.f,hSzHalf,h.bold,h.col);
        if(lv===1&&h.cfg.deco){
          const dRunPre=`<w:r>${_fnRpr(h.f,hSzHalf,0,0,0,h.col)}<w:t xml:space="preserve">${X(h.cfg.deco+' ')}</w:t></w:r>`;
          const dRunPost=`<w:r>${_fnRpr(h.f,hSzHalf,0,0,0,h.col)}<w:t xml:space="preserve">${X(' '+h.cfg.deco)}</w:t></w:r>`;
          innerRuns=dRunPre+innerRuns+dRunPost;
        }
        outPs.push(`<w:p>${pPr}${innerRuns}</w:p>`);
        return;
      }
      const jc=alXmlMap[p.align]||'<w:jc w:val="both"/>';
      const pBefore=p.mt!==''&&p.mt!=null?Math.round(parseFloat(p.mt)*20):0;
      const pAfter=p.mb!==''&&p.mb!=null?Math.round(parseFloat(p.mb)*20):afterTw;
      const innerRuns=_fnHtmlToRuns(p.html,noteFont,pSzHalf||noteSzHalf,0,noteCol);
      if(pi===0&&!startsWithHeading){
        const pPr=`<w:pPr><w:bidi/>${tabsP1}<w:spacing w:before="${pBefore}" w:after="${pAfter}"${pLhXml}/>${indP1}${jc}</w:pPr>`;
        outPs.push(`<w:p>${pPr}${refRun}${sepRun}${innerRuns}</w:p>`);
      }else{
        const pPr=`<w:pPr><w:bidi/><w:spacing w:before="${pBefore}" w:after="${pAfter}"${pLhXml}/>${indPNext}${jc}</w:pPr>`;
        outPs.push(`<w:p>${pPr}${innerRuns}</w:p>`);
      }
    });
    return `<w:${tagName} w:id="${i+1}">${outPs.join('')}</w:${tagName}>`;
  };
  const _buildSepXml=(tagName,sepImg,capPos,capText,noteF,relId)=>{
    if(!sepImg)return `<w:${tagName} w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:${tagName}>`;
    const E=v=>Math.max(12700,Math.round(v*12700)),cx=E(sepImg.w),cy=E(sepImg.h),id=++DPID;
    const capP=(capText&&(capPos==='above'||capPos==='below'))?`<w:p><w:pPr><w:bidi/><w:spacing w:before="20" w:after="20"/><w:jc w:val="center"/></w:pPr><w:r>${rp(noteF,20,1,'0A0A0A')}<w:t xml:space="preserve">${X(capText)}</w:t></w:r></w:p>`:'';
    const imgPara=`<w:p><w:pPr><w:bidi/><w:spacing w:before="40" w:after="40"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="FnSep ${id}"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="fnsep${id}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${relId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
    return `<w:${tagName} w:type="separator" w:id="-1">${capPos==='above'?capP:''}${imgPara}${capPos==='below'?capP:''}</w:${tagName}>`;
  };
  const _fnSepA=IM.deco&&IM.deco.fnSepA,_fnSepAMed=_fnSepA?medN(_fnSepA.png,'png'):0;
  const _fnSepB=IM.deco&&IM.deco.fnSepB,_fnSepBMed=_fnSepB?medN(_fnSepB.png,'png'):0;
  if(_fnSepA||_fnSepB)_wRep.translated.add('סרגל מפריד מעוטר להערות שוליים (סרגל מעוטר מובלט / סרגל קלאסי מעוטר)');
  const _fnNs=`${W}${_fnSepA?' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"':''}`;
  const _fnSepAXml=_buildSepXml('footnote',_fnSepA,S.fnlp||'none',String(S.fnlt||S.fnat||'').trim(),fnFont,'rIdFnSep');
  const fn=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:footnotes ${_fnNs}>${_fnSepAXml}<w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>${FS.map((x,i)=>buildNoteEntryXml(x,i,'footnote','FR','footnoteRef',fnFont,fnSzHalf,fnColorA,false)).join('')}</w:footnotes>`;
  const hasEndnotes=(S.fnOn!==false&&S.fnbOn!==false&&FBS.length>0);
  const _enNs=`${W}${_fnSepB?' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"':''}`;
  const _fnSepBXml=_buildSepXml('endnote',_fnSepB,S.fnblp||'none',String(S.fnbt||'').trim(),fnbFont,'rIdEnSep');
  const en=hasEndnotes?`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:endnotes ${_enNs}>${_fnSepBXml}<w:endnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:endnote>${FBS.map((x,i)=>buildNoteEntryXml(x,i,'endnote','ER','endnoteRef',fnbFont,fnbSzHalf,fnColorB,true)).join('')}</w:endnotes>`:'';
  if(FS.length>0||FBS.length>0)_wRep.translated.add('כותרות פנימיות ועיצוב עשיר בהערות שוליים');
  if(typeof window.__v26MigrateRhState==='function')window.__v26MigrateRhState(S);
  const FHD=fam1(bs.getPropertyValue('--fn'))||sty('s-body',0).f,HC='333333',TW=Math.round(marg().w*20);
  const rhClr=(c,def)=>c&&/^#[0-9a-f]{6}$/i.test(c)?c.slice(1).toUpperCase():def;
  const rhFnt=(f)=>f?fam1(f.replace(/^s:/,''))||FHD:FHD;
  const rhSz=(sz,def)=>Math.round((parseFloat(sz)||def)*2);
  const rhLineId=typeof window.__v26GetRhLineId==='function'?window.__v26GetRhLineId(S):(S.rhBarStyle||(S.hrl==='none'?'none':'thin'));
  const rhLineW=(defPt)=>{const v=parseFloat(S.rhLineWidth);const pt=(v&&v>0)?v:defPt;return Math.max(2,Math.min(48,Math.round(pt*8)))};
  const rhBdrXml=()=>{
    if(S.hs==='no'||rhLineId==='none')return '';
    const parseGap=(v,def)=>{const n=parseFloat(v);return Math.max(0,Math.round(Number.isFinite(n)?n:def))};
    const gapSp=parseGap(S.rhBarGap,3);
    const gapSp4=parseGap(S.rhBarGap,4);
    const gapTopSp=parseGap(S.rhBarGapTop,2.5);
    const lc=(def)=>rhClr(S.rhLineColor,def);
    if(rhLineId==='thin')return `<w:pBdr><w:bottom w:val="single" w:sz="${rhLineW(0.75)}" w:space="${gapSp}" w:color="${lc('7A7A7A')}"/></w:pBdr>`;
    if(rhLineId==='thick')return `<w:pBdr><w:bottom w:val="single" w:sz="${rhLineW(2.4)}" w:space="${gapSp}" w:color="${lc('2A2A2A')}"/></w:pBdr>`;
    if(rhLineId==='thickthin')return `<w:pBdr><w:bottom w:val="thickThinSmallGap" w:sz="${rhLineW(1.8)}" w:space="${gapSp}" w:color="${lc('222222')}"/></w:pBdr>`;
    if(rhLineId==='dbl')return `<w:pBdr><w:bottom w:val="double" w:sz="${rhLineW(1.5)}" w:space="${gapSp}" w:color="${lc('333333')}"/></w:pBdr>`;
    if(rhLineId==='dotted')return `<w:pBdr><w:bottom w:val="dotted" w:sz="${rhLineW(1)}" w:space="${gapSp}" w:color="${lc('555555')}"/></w:pBdr>`;
    if(rhLineId==='gray')return `<w:pBdr><w:bottom w:val="single" w:sz="${rhLineW(1.5)}" w:space="${gapSp4}" w:color="${lc('B8B8B8')}"/></w:pBdr>`;
    if(rhLineId==='sharp')return `<w:pBdr><w:bottom w:val="single" w:sz="${rhLineW(1)}" w:space="${gapSp}" w:color="${lc('111111')}"/></w:pBdr>`;
    if(rhLineId==='topbot')return `<w:pBdr><w:top w:val="single" w:sz="${Math.max(2,Math.round(rhLineW(0.75)*0.6))}" w:space="${gapTopSp}" w:color="${lc('666666')}"/><w:bottom w:val="single" w:sz="${rhLineW(1.5)}" w:space="${gapSp}" w:color="${lc('222222')}"/></w:pBdr>`;
    if(rhLineId==='modern')return `<w:pBdr><w:bottom w:val="single" w:sz="${rhLineW(0.9)}" w:space="${gapSp}" w:color="${lc('999999')}"/></w:pBdr>`;
    if(rhLineId==='silver')return `<w:pBdr><w:bottom w:val="double" w:sz="${rhLineW(1.4)}" w:space="${gapSp}" w:color="${lc('9A9A9A')}"/></w:pBdr>`;
    if(rhLineId==='capsule'){const c=lc('444444'),sz=rhLineW(0.8);return `<w:pBdr><w:top w:val="single" w:sz="${sz}" w:space="${gapTopSp}" w:color="${c}"/><w:bottom w:val="single" w:sz="${sz}" w:space="${gapSp}" w:color="${c}"/><w:left w:val="single" w:sz="${sz}" w:space="4" w:color="${c}"/><w:right w:val="single" w:sz="${sz}" w:space="4" w:color="${c}"/></w:pBdr>`;}
    if(rhLineId==='logo')return `<w:pBdr><w:bottom w:val="single" w:sz="${rhLineW(1.5)}" w:space="${gapSp4}" w:color="${lc('BDBCBC')}"/></w:pBdr>`;
    return `<w:pBdr><w:bottom w:val="single" w:sz="${rhLineW(0.75)}" w:space="${gapSp}" w:color="${lc('7A7A7A')}"/></w:pBdr>`;
  };
  const isSplit=(S.hct||'alt')==='split'&&rhLineId==='none';
  const rhShapeFill=rhClr(S.rhBg,''),rhAllFill=rhClr(S.rhBgAll,'');
  const rhParaShd=rhAllFill?`<w:shd w:val="clear" w:color="auto" w:fill="${rhAllFill}"/>`:(rhShapeFill&&rhLineId==='capsule'?`<w:shd w:val="clear" w:color="auto" w:fill="${rhShapeFill}"/>`:'');
  const rhRunShd=(rhShapeFill&&(rhLineId!=='capsule'||rhAllFill))?rhShapeFill:'';
  const hrp=(t,f,sz,b,col,shd)=>`<w:r>${rp(f||FHD,sz||22,b?1:0,col||HC,0,0,shd||'')}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`,
    fld=(ins,res,f,sz,b,col,shd)=>{const q=rp(f||FHD,sz||22,b?1:0,col||HC,0,0,shd||'');return `<w:r>${q}<w:fldChar w:fldCharType="begin"/></w:r><w:r>${q}<w:instrText xml:space="preserve"> ${ins} </w:instrText></w:r><w:r>${q}<w:fldChar w:fldCharType="separate"/></w:r><w:r>${q}<w:t xml:space="preserve">${X(res)}</w:t></w:r><w:r>${q}<w:fldChar w:fldCharType="end"/></w:r>`},
    TAB='<w:r><w:tab/></w:r>',
    numF=rhFnt(S.rhNumFont),numSz=rhSz(S.rhNumSize,isSplit?12:11),numCol=rhClr(S.rhNumColor,HC),numBold=S.rhNumBold==='700'?1:0,
    bkF=rhFnt(S.rhBookFont),bkSz=rhSz(S.rhBookSize,isSplit?17:11.5),bkCol=rhClr(S.rhBookColor,HC),bkBold=S.rhBookBold?(S.rhBookBold==='700'?1:0):(isSplit?1:0),
    chF=rhFnt(S.rhChapFont),chSz=rhSz(S.rhChapSize,isSplit?10:11),chCol=rhClr(S.rhChapColor,HC),chBold=S.rhChapBold==='700'?1:0,
    PGF=fld('PAGE','1',numF,numSz,numBold,numCol),
    rule=rhLineId!=='none',
    rhPrTw=Math.max(0,Math.round((parseFloat(S.rhPadR)||0)*20)),
    rhPlTw=Math.max(0,Math.round((parseFloat(S.rhPadL)||0)*20)),
    rhIndXml=(rhPrTw||rhPlTw)?`<w:ind w:start="${rhPrTw}" w:end="${rhPlTw}"/>`:'',
    jcPos=S.rhPos==='center'?'<w:jc w:val="center"/>':S.rhPos==='right'?'<w:jc w:val="start"/>':S.rhPos==='left'?'<w:jc w:val="end"/>':'',
    hdrP=(inner,r)=>`<w:p><w:pPr>${r?rhBdrXml():''}${rhParaShd}${jcPos}${rhIndXml}<w:tabs><w:tab w:val="end" w:pos="${Math.max(1000,TW-rhPrTw-rhPlTw)}"/></w:tabs><w:bidi/><w:spacing w:before="0" w:after="0"/></w:pPr>${inner}</w:p>`;
  const t1=[...ed.querySelectorAll('p.s-title')].map(p=>p.textContent.trim()).find(Boolean)||'',hasT=!!t1&&!IM.all,hasP=PARTS.length>0&&!IM.all;
  const runT=[hasP?fld('STYLEREF "BookPart"',PARTS[0],chF,chSz,chBold,chCol,rhRunShd):'',hasP&&hasT?hrp(' ◆ ',chF,chSz,0,chCol,rhRunShd):'',hasT?fld('STYLEREF "BookH1"',t1,chF,chSz,chBold,chCol,rhRunShd):''].join('');
  let hdO,hdE;
  if(S.hs==='no'){hdO=hdE='<w:p><w:pPr><w:bidi/></w:pPr></w:p>'}
  else if(rhLineId==='logo'){
    const showPg=S.rhShowPg!==false,showBk=S.rhShowBook!==false;
    const lg1=(S.l1||'').trim()||bn,lg2=(S.l2||'').trim();
    const lgSz=rhSz(S.rhBookSize,9.5);
    const lgTitle=showBk?((lg1?hrp(lg1,bkF,lgSz,bkBold,bkCol,rhRunShd):'')+(lg1&&lg2?'<w:r><w:br/></w:r>':'')+(lg2?hrp(lg2,bkF,lgSz,bkBold,bkCol,rhRunShd):'')):'';
    const bO=!showPg?'':(S.hbar===false?PGF:hrp('| ',numF,numSz,numBold,numCol)+PGF);
    const bE=!showPg?'':(S.hbar===false?PGF:PGF+hrp(' |',numF,numSz,numBold,numCol));
    hdO=hdrP(lgTitle+(lgTitle&&bO?TAB:'')+bO,true);
    hdE=hdrP(bE+(bE&&lgTitle?TAB:'')+lgTitle,true);
  }
  else if(S.hr||S.hl){hdO=hdE=hdrP(hrp(S.hr||'',undefined,undefined,undefined,undefined,rhRunShd)+TAB+(S.hl?hrp(S.hl+'   ',undefined,undefined,undefined,undefined,rhRunShd):'')+(S.rhShowPg===false?'':PGF),rule)}
  else{
    const showPg=S.rhShowPg!==false,showBk=S.rhShowBook!==false,showCh=S.rhShowChap!==false&&!!runT;
    const sepStr=' '+(S.rhSep||'◆')+' ';
    const bO=!showPg?'':(S.hbar===false?PGF:hrp('| ',numF,numSz,numBold,numCol)+PGF);
    const bE=!showPg?'':(S.hbar===false?PGF:PGF+hrp(' |',numF,numSz,numBold,numCol));
    const bkR=showBk&&bn?hrp(bn,bkF,bkSz,bkBold,bkCol,rhRunShd):'';
    const chR=showCh?runT:'';
    const m=S.hct||'alt',eo=S.rhElemOrder||'auto';
    const sepF=rhFnt(S.rhSepFont||S.rhChapFont),sepSz=rhSz(S.rhSepSize||S.rhChapSize,isSplit?10:11),sepCol=rhClr(S.rhSepColor||S.rhChapColor,HC);
    const sepXml=hrp(sepStr,sepF,sepSz,0,sepCol,rhRunShd);
    const pair=(odd)=>{
      let ub=false,uc=false;
      if(!showBk&&!showCh){ub=false;uc=false}
      else if(showBk&&!showCh){ub=true}
      else if(!showBk&&showCh){uc=true}
      else if(m==='book'){ub=true}
      else if(m==='chap'){uc=true}
      else if(m==='both'){ub=true;uc=true}
      else if(m==='alt-rev'){if(odd)uc=true;else ub=true}
      else{if(odd)ub=true;else uc=true}
      const firstCh=(eo==='chap-book-num'||eo==='num-chap-book');
      return (ub&&uc)?(firstCh?(chR+sepXml+bkR):(bkR+sepXml+chR)):(ub?bkR:(uc?chR:''));
    };
    const gapTab=S.rhPos&&S.rhPos!=='edges'?hrp('   '):TAB;
    if(!showBk&&!showCh){
      const pnOnly=!showPg?'':(S.hbar===false?PGF:(hrp('| ',numF,numSz,numBold,numCol)+PGF+hrp(' |',numF,numSz,numBold,numCol)));
      hdO=hdE=`<w:p><w:pPr>${rule?rhBdrXml():''}${rhParaShd}<w:bidi/><w:jc w:val="center"/></w:pPr>${pnOnly}</w:p>`;
    }else if(m==='split'&&showBk){
      const sp=rhSplit(true,bn);
      const w1=hrp(sp[0]||bn,bkF,bkSz,bkBold,bkCol),w2=sp[1]?hrp(sp[1],bkF,bkSz,bkBold,bkCol):'';
      hdO=hdrP(w1+gapTab+chR+gapTab+w2+gapTab+bO,rule);
      hdE=hdrP(bE+gapTab+w1+gapTab+chR+gapTab+w2,rule);
    }else if(eo==='book-chap-num'||eo==='chap-book-num'){
      hdO=hdrP(pair(true)+gapTab+bO,rule);hdE=hdrP(pair(false)+gapTab+bO,rule);
    }else if(eo==='num-book-chap'||eo==='num-chap-book'){
      hdO=hdrP(bE+gapTab+pair(true),rule);hdE=hdrP(bE+gapTab+pair(false),rule);
    }else if(eo==='book-num-chap'){
      hdO=hdrP(bkR+gapTab+(showPg?PGF:'')+gapTab+chR,rule);hdE=hdrP(bkR+gapTab+(showPg?PGF:'')+gapTab+chR,rule);
    }else{
      hdO=hdrP(pair(true)+gapTab+bO,rule);hdE=hdrP(bE+gapTab+pair(false),rule);
    }
  }
  const HX=x=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr ${W}>${x}</w:hdr>`,hd=HX(hdO),hd2=HX(hdE),hd0=HX('<w:p><w:pPr><w:bidi/></w:pPr></w:p>');
  const bf=sty('s-body',0).f,frStyleRpr=_fnRefRpr(_refCfgA,bf,1,''),erStyleRpr=_fnRefRpr(_refCfgB,bf,1,'');
  const fnHeadStylesXml=[false,true].map(isB=>[1,2,3].map(lv=>{
    const h=_fnHeadProps(isB,lv,isB?fnbFont:fnFont,isB?fnbSzHalf:fnSzHalf,isB?fnColorB:fnColorA);
    const stId=(isB?'FnBH':'FnH')+lv;
    return `<w:style w:type="paragraph" w:customStyle="1" w:styleId="${stId}"><w:name w:val="${stId}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:bidi/><w:spacing w:before="${h.mtTw}" w:after="${h.mbTw}"/><w:jc w:val="${h.jc}"/></w:pPr>${_fnRpr(h.f,h.szH,h.bold,0,0,h.col)}</w:style>`;
  }).join('')).join('');
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${X(bf)}" w:hAnsi="${X(bf)}" w:cs="${X(bf)}"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="he-IL" w:bidi="he-IL"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${[1,2,3].map(n=>`<w:style w:type="paragraph" w:customStyle="1" w:styleId="BookH${n}"><w:name w:val="BookH${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="${n-1}"/></w:pPr></w:style>`).join("")}${fnHeadStylesXml}<w:style w:type="paragraph" w:customStyle="1" w:styleId="BookPart"><w:name w:val="BookPart"/><w:basedOn w:val="Normal"/><w:qFormat/></w:style><w:style w:type="character" w:styleId="FR"><w:name w:val="footnote reference"/>${frStyleRpr}</w:style><w:style w:type="character" w:styleId="ER"><w:name w:val="endnote reference"/>${erStyleRpr}</w:style></w:styles>`;
  const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',CT='application/vnd.openxmlformats-officedocument.wordprocessingml.';
  const fnNumFmt=_fnNumFmt,enNumFmt=_enNumFmt;
  const zipEntries=[
    ['[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="${CT}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${CT}styles+xml"/><Override PartName="/word/settings.xml" ContentType="${CT}settings+xml"/><Override PartName="/word/footnotes.xml" ContentType="${CT}footnotes+xml"/>${hasEndnotes?`<Override PartName="/word/endnotes.xml" ContentType="${CT}endnotes+xml"/>`:''}<Override PartName="/word/header1.xml" ContentType="${CT}header+xml"/><Override PartName="/word/header0.xml" ContentType="${CT}header+xml"/><Override PartName="/word/header2.xml" ContentType="${CT}header+xml"/><Override PartName="/word/header3.xml" ContentType="${CT}header+xml"/></Types>`],
    ['_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/_rels/document.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${R}/settings" Target="settings.xml"/><Relationship Id="rId3" Type="${R}/footnotes" Target="footnotes.xml"/>${hasEndnotes?`<Relationship Id="rIdEndnotes" Type="${R}/endnotes" Target="endnotes.xml"/>`:''}<Relationship Id="rId4" Type="${R}/header" Target="header1.xml"/><Relationship Id="rId5" Type="${R}/header" Target="header0.xml"/><Relationship Id="rId6" Type="${R}/header" Target="header2.xml"/><Relationship Id="rId7" Type="${R}/header" Target="header3.xml"/>${MEDIA.map(m=>`<Relationship Id="rIdM${m.n}" Type="${R}/image" Target="media/page${m.n}.${m.ext||'jpg'}"/>`).join('')}</Relationships>`],
    ['word/document.xml',doc],['word/styles.xml',styles],['word/footnotes.xml',fn],['word/header1.xml',hd],['word/header2.xml',hd2],['word/header0.xml',hd0],['word/header3.xml',hd0],...MEDIA.map(m=>['word/media/page'+m.n+'.'+(m.ext||'jpg'),m.bytes]),
    ['word/settings.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings ${W}>${S.mirrorMargins?'<w:mirrorMargins/>':''}${hdr?'<w:evenAndOddHeaders/>':''}${S.toc?'<w:updateFields w:val="true"/>':''}<w:footnotePr><w:numFmt w:val="${fnNumFmt}"/><w:footnote w:id="-1"/><w:footnote w:id="0"/></w:footnotePr>${hasEndnotes?`<w:endnotePr><w:numFmt w:val="${enNumFmt}"/><w:endnote w:id="-1"/><w:endnote w:id="0"/></w:endnotePr>`:''}</w:settings>`]
  ];
  if(_fnSepAMed)zipEntries.push(['word/_rels/footnotes.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdFnSep" Type="${R}/image" Target="media/page${_fnSepAMed}.png"/></Relationships>`]);
  if(hasEndnotes){
    zipEntries.push(['word/endnotes.xml',en]);
    if(_fnSepBMed)zipEntries.push(['word/_rels/endnotes.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdEnSep" Type="${R}/image" Target="media/page${_fnSepBMed}.png"/></Relationships>`]);
  }
  window.__v25LastWordReport={translated:[..._wRep.translated],untranslated:[..._wRep.untranslated]};return zipStore(zipEntries)}
$('word').onclick=async()=>{const hasCss=!!(S.themeCustomCss&&S.themeCustomCss.trim());if(hasCss&&typeof uiModal==='function'){const ch=await uiModal('בערכה הפעילה יש עיצובי CSS מותאמים. עיצובי CSS אינם נתמכים במלואם ב-Word (תתבצע המרה חלקית לתכונות בסיסיות בלבד). מומלץ לייצא ל-PDF לשמירה מדויקת של כל העיצוב.',{buttons:[['ייצא PDF במקום (מומלץ)','pdf',1],['המשך לייצוא Word (המרה חלקית)','word',0],['ביטול',null,0]]});if(ch==='pdf'){render();doPrint();return}if(ch!=='word')return}render();try{let IM=null;if(S.wi!==false){try{IM=await wordPages()}catch(e){console.warn(e);say('לא ניתן לצלם את עמודי הפתיחה בדפדפן הזה, הם נשמרים כטקסט')}}IM=IM||{div:[]};try{IM.deco=await wordDeco()}catch(e){console.warn(e)}const saved=await saveOut('ספר_מעוצב.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document',docxBuild(IM));if(saved){say('נשמר קובץ Word (docx) עם טורים, הערות שוליים ומספור עמודים');const rep=window.__v25LastWordReport;if(rep&&(rep.translated.length||rep.untranslated.length)&&typeof uiAlert==='function'){const lines=['דוח ייצוא ל-Word:'];if(rep.translated.length)lines.push('\n✓ תורגם ל-Word:\n• '+rep.translated.join('\n• '));if(rep.untranslated.length)lines.push('\n⚠ לא נתמך ב-Word ודולג:\n• '+rep.untranslated.join('\n• '));uiAlert(lines.join('\n'))}}}catch(x){console.error(x);say('שמירת ה-Word נכשלה: '+x.message)}};

$('cfont').onchange=()=>{const v=$('cfont').value;if(v)excApply(v.replace(/^s:/,''),0);syncCT()};
$('ccols').onchange=()=>{$('v2cols').value=$('ccols').value;$('v2cols').onchange()};
let _cbsT=null,_cbsLast=null;
const _cbsApply=v=>{_cbsLast=v;excApply('',v)};
$('cbs').addEventListener('focus',()=>{_cbsLast=null});
$('cbs').onchange=()=>{clearTimeout(_cbsT);const v=Math.min(120,Math.max(5,+$('cbs').value||0));if(v&&v!==_cbsLast)_cbsApply(v);_cbsLast=null;syncCT()};
$('cbs').oninput=()=>{clearTimeout(_cbsT);const raw=+$('cbs').value;if(raw>=5&&raw<=120)_cbsT=setTimeout(()=>{if(raw!==_cbsLast)_cbsApply(raw)},140)};
$('cbs').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();clearTimeout(_cbsT);const v=Math.min(120,Math.max(5,+$('cbs').value||0));if(v&&v!==_cbsLast)_cbsApply(v);syncCT()}});
$('calj').onclick=()=>setAlign('justify');$('cals').onclick=()=>setAlign('start');$('calm').onclick=()=>setAlign('center');$('caln').onclick=()=>setAlign('end');
$('print').onclick=()=>{render();doPrint()};
$('save').onclick=()=>{saveOut('ספר.json','application/json',new Blob([JSON.stringify({S,html:clean(ed.innerHTML)})],{type:'application/json'}))};
async function loadProject(text){try{const d=JSON.parse(text);adopt(d.S||{});commit();ed.innerHTML=clean(d.html||'');setUI();render();commit();ioDone('הפרויקט נפתח בהצלחה. אפשר לחזור לתפריט הראשי.')}catch(x){uiAlert('הקובץ אינו תקין')}}
$('load').onclick=async()=>{if(OZ){const r=await pickIn(['json'],true);if(r)loadProject(r.text)}else $('file').click()};
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;await loadProject(await f.text());e.target.value=''};
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{document.body.dataset.tab=b.dataset.t;document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x===b));fit()});
addEventListener('resize',fit);
// ---- Word import (.docx)
async function unzip(buf){const u=new Uint8Array(buf),dv=new DataView(buf),td=new TextDecoder();let e=-1;
  for(let i=u.length-22;i>=Math.max(0,u.length-70000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw 1;const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const files={};
  for(let k=0;k<n;k++){const m=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=td.decode(u.subarray(p+46,p+46+nl));p+=46+nl+el+cl;
    if(name!=='word/document.xml'&&name!=='word/styles.xml'&&name!=='word/footnotes.xml'&&name!=='word/endnotes.xml'&&name!=='word/settings.xml'&&name!=='word/theme/theme1.xml')continue;
    const a=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true),d=u.subarray(a,a+cs);
    files[name]=td.decode(m===0?d:await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
  if(!files['word/document.xml'])throw 1;return files}
function docxToHtml(files){
  const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',A='http://schemas.openxmlformats.org/drawingml/2006/main',P=new DOMParser();
  const kid=(el,t)=>el&&[...el.children].find(c=>c.localName===t);
  const at=(el,a)=>el?(el.getAttributeNS(W,a)||el.getAttribute('w:'+a)||el.getAttribute(a)):null;
  const num=el=>el?parseInt(at(el,'left')||at(el,'start')||at(el,'leftChars')||0):0;
  const escTxt=s=>esc(String(s||''));

  // ===== גופני ערכת הנושא של Word =====
  const th={};
  if(files['word/theme/theme1.xml']){const td=P.parseFromString(files['word/theme/theme1.xml'],'application/xml');
    [['major','majorFont'],['minor','minorFont']].forEach(([k,tag])=>{const el=td.getElementsByTagNameNS(A,tag)[0];if(!el)return;
      const lat=el.getElementsByTagNameNS(A,'latin')[0],cs=el.getElementsByTagNameNS(A,'cs')[0];let he='';
      for(const f of el.getElementsByTagNameNS(A,'font'))if(f.getAttribute('script')==='Hebr')he=f.getAttribute('typeface')||'';
      th[k]={latin:lat?lat.getAttribute('typeface')||'':'',cs:he||(cs?cs.getAttribute('typeface')||'':'')}})}
  // הגופן שבו Word מציג עברית: קודם גופן ה-cs, ואחריו הלטיני
  const fontOf=rf=>{if(!rf)return'';let n=at(rf,'cs');const ct=at(rf,'cstheme'),it=at(rf,'asciiTheme');
    if(!n&&ct)n=(th[/major/i.test(ct)?'major':'minor']||{}).cs;
    if(!n)n=at(rf,'ascii');if(!n&&it)n=(th[/major/i.test(it)?'major':'minor']||{}).latin;if(!n)n=at(rf,'hAnsi');
    n=String(n||'').trim();return n&&n[0]!=='+'?n:''};

  // ===== סגנונות Word: כותרת 1/2/3, ציטוט, וגופנים =====
  const SI={};let defF='',normId=null;
  if(files['word/styles.xml']){const sd=P.parseFromString(files['word/styles.xml'],'application/xml');
    const dd=sd.getElementsByTagNameNS(W,'rPrDefault')[0];if(dd)defF=fontOf(kid(kid(dd,'rPr'),'rFonts'));
    for(const st of sd.getElementsByTagNameNS(W,'style')){if(at(st,'type')!=='paragraph')continue;
      const id=at(st,'styleId'),ol=kid(kid(st,'pPr'),'outlineLvl'),ov=ol?parseInt(at(ol,'val')):NaN;
      SI[id]={nm:at(kid(st,'name'),'val')||'',bo:at(kid(st,'basedOn'),'val'),ol:Number.isFinite(ov)&&ov<9?ov:null,f:fontOf(kid(kid(st,'rPr'),'rFonts'))};
      if(at(st,'default')==='1')normId=id}}
  const memo={};
  const kindOf=(id,d=0)=>{if(!id||!SI[id]||d>8)return null;if(id in memo)return memo[id];const s=SI[id];let r=null,m;
    if(m=/^(?:heading|כותרת)\s*(\d)$/i.exec(s.nm))r={k:'h',n:+m[1]};
    else if(/^(?:title|כותרת)$/i.test(s.nm))r={k:'h',n:1};
    else if(/^(?:subtitle|כותרת משנה)$/i.test(s.nm))r={k:'h',n:2};
    else if(/quote|ציטוט|block\s*text/i.test(s.nm))r={k:'q'};
    else if(s.ol!=null)r={k:'h',n:s.ol+1};
    else r=kindOf(s.bo,d+1);
    return memo[id]=r};
  const sfont=(id,d=0)=>{if(!id||!SI[id]||d>8)return'';return SI[id].f||sfont(SI[id].bo,d+1)};
  const baseF=sfont(normId)||defF;
  const cnt={},hcnt={};

  // ===== הערות שוליים (סוג א׳) והערות סיום (סוג ב׳) של Word =====
  const fns={},fnb={};
  const parseNotesXml=(xmlStr,tagName,targetMap)=>{
    if(!xmlStr)return;
    const fd=P.parseFromString(xmlStr,'application/xml');
    const stripLead=typeof window.stripLeadingFnMarker==='function'?window.stripLeadingFnMarker:(v=>String(v||'').replace(/^\s*(?:[\(\[]\s*(?:\d+|[א-ת]{1,3}['׳]?)\s*[\)\]]|(?:\d+|[א-ת]{1,3}['׳]?)\s*[\.\)\:\-]|[.,;:\-–—]+)\s*/,''));
    const isBTag=tagName==='endnote';
    const defBasePt=Math.max(5,parseFloat(isBTag?(S.fnbSz||S.fnsz):S.fnsz)||7.5);
    const defNoteGapTw=Math.round(Math.max(0,parseFloat((isBTag?S.fnbNoteGap:S.fnNoteGap)??2)||0)*20);
    const defParaGapTw=Math.round(Math.max(0,parseFloat((isBTag?S.fnbParaGap:S.fnParaGap)??1.2)||0)*20);
    for(const fp of fd.getElementsByTagNameNS(W,tagName)){
      const id=parseInt(at(fp,'id'),10);
      const tp=at(fp,'type');
      if(!Number.isFinite(id)||id<1||tp==='separator'||tp==='continuationSeparator')continue;
      const pEls=[...fp.getElementsByTagNameNS(W,'p')];
      const paraItems=[];
      let hasRich=false;
      for(let pi=0;pi<pEls.length;pi++){
        const pp=pEls[pi];
        const pPr=kid(pp,'pPr');
        const pStyleId=String(at(kid(pPr,'pStyle'),'val')||'');
        const jcRaw=String(at(kid(pPr,'jc'),'val')||'').toLowerCase();
        let cls='';
        const fm=/^FnB?H([123])$/i.exec(pStyleId);
        if(fm)cls='fh'+fm[1];
        else{
          const hk=pStyleId?kindOf(pStyleId):null;
          if(hk&&hk.k==='h')cls='fh'+Math.min(3,Math.max(1,hk.n||1));
        }
        if(cls)hasRich=true;
        const align=jcRaw==='center'?'center':jcRaw==='end'?'left':jcRaw==='start'||jcRaw==='right'?'right':jcRaw==='both'?'justify':'';
        if(align&&align!=='justify')hasRich=true;
        const spEl=kid(pPr,'spacing');
        const headCfg=(cls&&typeof window.getEffectiveFnHeadCfg==='function')?window.getEffectiveFnHeadCfg(isBTag,cls==='fh1'?1:cls==='fh2'?2:3):null;
        const defPt=headCfg?(headCfg.hasExplicitSz?headCfg.sz:defBasePt):defBasePt;
        let mt='',mb='',lh='';
        if(spEl){
          const bef=parseInt(at(spEl,'before'),10);
          const defBef=headCfg?Math.round((headCfg.mt||0)*20):0;
          if(Number.isFinite(bef)&&bef>=0&&bef!==defBef&&bef<=1600){
            const pt=Math.round((bef/20)*100)/100;
            if(pt>0||headCfg){mt=String(pt);hasRich=true;}
          }
          const aft=parseInt(at(spEl,'after'),10);
          const defAft=headCfg?Math.round((headCfg.mb||0)*20):defParaGapTw;
          if(Number.isFinite(aft)&&aft>=0&&aft!==defAft&&aft!==defNoteGapTw&&aft<=1600){
            const pt=Math.round((aft/20)*100)/100;
            if(pt>0){mb=String(pt);hasRich=true;}
          }
          const lr=String(at(spEl,'lineRule')||'').toLowerCase();
          const ln=parseInt(at(spEl,'line'),10);
          if((lr==='exact'||lr==='atleast')&&Number.isFinite(ln)&&ln>0){
            const pt=Math.round((ln/20)*100)/100;
            if(pt>=5&&pt<=40){lh=String(pt);hasRich=true;}
          }
        }
        const segRuns=[];
        let pText='',sawRefOnly=false;
        for(const r of pp.getElementsByTagNameNS(W,'r')){
          const rPr=kid(r,'rPr');
          const bNd=kid(rPr,'b'),bv=at(bNd,'val'),isB=!!(bNd&&bv!=='0'&&bv!=='false')&&!cls;
          const iNd=kid(rPr,'i'),iv=at(iNd,'val'),isI=!!(iNd&&iv!=='0'&&iv!=='false');
          const uNd=kid(rPr,'u'),uv=at(uNd,'val'),isU=!!(uNd&&uv&&uv!=='none');
          const colNd=kid(rPr,'color'),colV=String(at(colNd,'val')||'').trim();
          const colHex=/^[0-9a-f]{6}$/i.test(colV)&&colV.toLowerCase()!=='auto'&&colV.toLowerCase()!=='231f20'?('#'+colV.toLowerCase()):'';
          const szNd=kid(rPr,'sz')||kid(rPr,'szCs');
          const szRaw=parseInt(at(szNd,'val'),10);
          const runPt=(Number.isFinite(szRaw)&&szRaw>=9&&szRaw<=72)?Math.round((szRaw/2)*100)/100:0;
          let rHasRef=false;
          for(const c of r.children){
            if(c.localName==='footnoteReference'||c.localName==='endnoteReference'||c.localName==='footnoteRef'||c.localName==='endnoteRef'){sawRefOnly=true;rHasRef=true;continue;}
            let chunk='';
            if(c.localName==='t')chunk=c.textContent||'';
            else if(c.localName==='tab')chunk=' ';
            else if(c.localName==='br'){segRuns.push({br:true});pText+='\n';hasRich=true;continue;}
            else continue;
            if(!chunk)continue;
            pText+=chunk;
            segRuns.push({txt:chunk,isB,isI,isU,colHex,runPt:rHasRef?0:runPt});
          }
        }
        const textSizes=[...new Set(segRuns.filter(s=>!s.br&&s.txt&&s.txt.trim()&&s.runPt>0).map(s=>s.runPt))];
        let z='';
        if(textSizes.length===1&&Math.abs(textSizes[0]-defPt)>0.05){
          z=String(textSizes[0]);
          hasRich=true;
        }
        let pHtml='';
        segRuns.forEach(s=>{
          if(s.br){pHtml+='<br>';return;}
          let seg=escTxt(s.txt);
          if(!z&&s.runPt>0&&Math.abs(s.runPt-defPt)>0.05){
            seg=`<span data-z="${s.runPt}pt" style="font-size:${s.runPt}pt">${seg}</span>`;
            hasRich=true;
          }
          if(s.colHex){seg=`<span data-c="${s.colHex}" style="color:${s.colHex}">${seg}</span>`;hasRich=true;}
          if(s.isU){seg=`<u>${seg}</u>`;hasRich=true;}
          if(s.isI){seg=`<i>${seg}</i>`;hasRich=true;}
          if(s.isB){seg=`<b>${seg}</b>`;hasRich=true;}
          pHtml+=seg;
        });
        const trimmedTxt=pText.replace(/\s+/g,' ').trim();
        if(!trimmedTxt&&sawRefOnly)continue;
        if(trimmedTxt||pHtml.includes('<br>'))paraItems.push({cls,align,mt,mb,lh,z,html:pHtml,txt:trimmedTxt});
      }
      if(!paraItems.length){targetMap[id]='';continue;}
      if(!hasRich){
        const plainJoined=paraItems.map(pt=>pt.txt).filter(Boolean).join('\n');
        targetMap[id]=stripLead(plainJoined)||'';
      }else{
        const rawHtml=paraItems.map((it,idx)=>{
          let inner=it.html;
          if(idx===0&&!it.cls){
            const tmp=document.createElement('template');tmp.innerHTML=inner;
            const tw=document.createTreeWalker(tmp.content,NodeFilter.SHOW_TEXT,null);
            const t0=tw.nextNode();
            if(t0&&t0.nodeValue)t0.nodeValue=stripLead(t0.nodeValue);
            inner=tmp.innerHTML;
          }
          const cAttr=it.cls?` class="${it.cls}"`:'';
          const aAttr=it.align?` data-al="${it.align}"`:'';
          const mtAttr=it.mt?` data-mt="${it.mt}"`:'';
          const mbAttr=it.mb?` data-mb="${it.mb}"`:'';
          const lhAttr=it.lh?` data-lh="${it.lh}"`:'';
          const zAttr=it.z?` data-z="${it.z}"`:'';
          const st=[it.mt?`margin-top:${it.mt}pt`:'',it.mb?`margin-bottom:${it.mb}pt`:'',it.lh?`line-height:${it.lh}pt`:'',it.z?`font-size:${it.z}pt`:''].filter(Boolean).join(';');
          const stAttr=st?` style="${st}"`:'';
          return `<p${cAttr}${aAttr}${mtAttr}${mbAttr}${lhAttr}${zAttr}${stAttr}>${inner}</p>`;
        }).join('');
        targetMap[id]=typeof window.sanitizeFnRichHtml==='function'?window.sanitizeFnRichHtml(rawHtml):rawHtml;
      }
    }
  };
  parseNotesXml(files['word/footnotes.xml'],'footnote',fns);
  parseNotesXml(files['word/endnotes.xml'],'endnote',fnb);
  let fnbm='heb';
  if(files['word/settings.xml']){
    try{
      const std=P.parseFromString(files['word/settings.xml'],'application/xml');
      const epr=std.getElementsByTagNameNS(W,'endnotePr')[0]||[...std.getElementsByTagName('*')].find(x=>x.localName==='endnotePr');
      const nf=epr&&(kid(epr,'numFmt')||[...epr.getElementsByTagName('*')].find(x=>x.localName==='numFmt'));
      const fv=nf?String(at(nf,'val')||'').toLowerCase():'';
      if(fv==='decimal')fnbm='num';
      else if(fv)fnbm='heb';
    }catch(_){}
  }

  const dx=P.parseFromString(files['word/document.xml'],'application/xml');let o='';
  const importedFnOrder=[],importedFbOrder=[];
  for(const p of dx.getElementsByTagNameNS(W,'p')){
    const pr=kid(p,'pPr'),sid=at(kid(pr,'pStyle'),'val'),ind=kid(pr,'ind'),bidi=!!kid(pr,'bidi');
    const pf=sfont(sid||normId)||baseF,pfs={};
    let ht='',pt='',refs=[],skipCustomMark=false;
    for(const r of p.getElementsByTagNameNS(W,'r')){
      const rPr=kid(r,'rPr');
      const rf=fontOf(kid(rPr,'rFonts'))||pf;
      const b=kid(rPr,'b'),bv=at(b,'val'),isBold=!!(b&&bv!=='0'&&bv!=='false');
      for(const c of r.children){
        if(c.localName==='footnoteReference'){
          const id=parseInt(at(c,'id'),10);
          const cm=at(c,'customMarkFollows');
          if(cm==='1'||cm==='true')skipCustomMark=true;
          if(Number.isFinite(id)&&Object.prototype.hasOwnProperty.call(fns,id)){
            let n=importedFnOrder.indexOf(id)+1;
            if(n===0){importedFnOrder.push(id);n=importedFnOrder.length;}
            refs.push({type:'a',id,n});
            const lbl=typeof window.fal==='function'?window.fal(n):String(n);
            ht+=`<sup class="fnref" data-fn="${n}">${escTxt(lbl)}</sup>`;
          }
        }else if(c.localName==='endnoteReference'){
          const id=parseInt(at(c,'id'),10);
          const cm=at(c,'customMarkFollows');
          if(cm==='1'||cm==='true')skipCustomMark=true;
          if(Number.isFinite(id)&&Object.prototype.hasOwnProperty.call(fnb,id)){
            let n=importedFbOrder.indexOf(id)+1;
            if(n===0){importedFbOrder.push(id);n=importedFbOrder.length;}
            refs.push({type:'b',id,n});
            const lbl=typeof window.fbl==='function'?window.fbl(n):String(n);
            ht+=`<sup class="fnref fb" data-fb="${n}">${escTxt(lbl)}</sup>`;
          }
        }else if(c.localName==='t'||c.localName==='tab'||c.localName==='br'){
          const t=c.localName==='t'?(c.textContent||''):' ';
          if(!t)continue;
          if(c.localName==='t'&&skipCustomMark){skipCustomMark=false;continue;}
          pt+=t;
          if(t.trim())pfs[rf]=(pfs[rf]||0)+t.trim().length;
          ht+=isBold?'<b>'+escTxt(t)+'</b>':escTxt(t);
        }
      }
    }
    ht=ht.replace(/<\/b><b>/g,'').trim();
    const tt=pt.trim();
    if(!tt&&!refs.length)continue;
    const hk=sid?kindOf(sid):null,dol=kid(pr,'outlineLvl'),dv=dol?parseInt(at(dol,'val')):NaN;
    const lv=dol?(Number.isFinite(dv)&&dv<9?dv+1:0):(hk&&hk.k==='h'?hk.n:0);
    let m,c,x=ht;
    if(m=/^\*{4}\s*(.*?)\s*\*{4}$/.exec(tt)){c='title';x=ht.replace(/<\/?b>/gi,'').replace(/^\s*\*{4}\s*|\s*\*{4}\s*$/g,'')}
    else if(m=/^\*{3}\s*(.*?)\s*\*{3}$/.exec(tt)){c='h3';x=ht.replace(/<\/?b>/gi,'').replace(/^\s*\*{3}\s*|\s*\*{3}\s*$/g,'')}
    else if(lv>0){c=lv===1?'title':lv===2?'sub':'h3';x=ht.replace(/<\/?b>/gi,'')}
    else if(hk&&hk.k==='q')c='quote';
    else if(num(ind)>0||(bidi&&ind&&parseInt(at(ind,'right')||at(ind,'end')||0)>0))c='quote';else c='body';
    const tgt=(c==='title'||c==='sub'||c==='h3')?hcnt:cnt;for(const k in pfs)tgt[k]=(tgt[k]||0)+pfs[k];
    o+=`<p class="s-${c}">${x}</p>`;
  }

  const orderedFns={},orderedFnb={};
  importedFnOrder.forEach((oldId,i)=>{orderedFns[i+1]=fns[oldId]??''});
  importedFbOrder.forEach((oldId,i)=>{orderedFnb[i+1]=fnb[oldId]??''});
  const top=q=>(Object.entries(q).sort((a,b)=>b[1]-a[1])[0]||[''])[0];
  const fonts={body:top(cnt)||baseF,head:top(hcnt)};
  return {html:o,fns:orderedFns,fnb:orderedFnb,fnbm,fonts};
}
function applyImpFonts(f){S.cf=S.cf||[];
  [f.body,f.head].filter(Boolean).forEach(n=>{n=clnN(n);if(n&&!S.cf.some(x=>x.n===n))S.cf.push({k:'s',n})});
  if(!S.fo||!S.fo.body)S.fo=Object.assign({},DEFFO);
  buildFonts();
  say('הקובץ יובא והותאם לגופן הספר ('+clnN((S.fo.body||DEFFO.body).slice(2))+')')}
function applyBookNameFromFile(fileName){
  if(!fileName)return;
  const raw=String(fileName).replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();
  if(!raw)return;
  const parts=raw.split(' ');
  if(parts.length===1){S.l1=S.c1=parts[0];S.l2=S.c2=''}
  else{S.l1=S.c1=parts[0];S.l2=S.c2=parts.slice(1).join(' ')}
  S.cvRich=S.cvRich||{};S.cvPlain=S.cvPlain||{};
  S.cvRich.c1=esc(S.c1);S.cvPlain.c1=S.c1;
  S.cvRich.c2=esc(S.c2);S.cvPlain.c2=S.c2;
  cvSyncInputs();
}
async function importDocx(ab,fileName){
  try{const r=docxToHtml(await unzip(ab));let h=r.html;if(!h)throw 2;if(S.ibr!=='none'){const tp=document.createElement('template');tp.innerHTML=h;[...tp.content.children].forEach(p=>{if(p.tagName==='P')flipP(p,S.ibr==='all')});h=tp.innerHTML}
    const pristine=!ed.textContent.trim()||clean(ed.innerHTML)===clean(defHTML());
    if(!pristine){
      const off=Math.max(0,...Object.keys(S.fns||{}).map(Number).filter(Number.isFinite));
      if(off&&r.fns&&Object.keys(r.fns).length){
        h=h.replace(/<sup class="fnref" data-fn="(\d+)">([\s\S]*?)<\/sup>/g,(m,a)=>{const nn=+a+off;return '<sup class="fnref" data-fn="'+nn+'">'+esc(typeof window.fal==='function'?window.fal(nn):String(nn))+'</sup>'});
        const nf={};for(const k in r.fns)nf[+k+off]=r.fns[k];r.fns=nf;
      }
      const offB=Math.max(0,...Object.keys(S.fnb||{}).map(Number).filter(Number.isFinite));
      if(offB&&r.fnb&&Object.keys(r.fnb).length){
        h=h.replace(/<sup class="fnref fb" data-fb="(\d+)">([\s\S]*?)<\/sup>/g,(m,a)=>{const nn=+a+offB;return '<sup class="fnref fb" data-fb="'+nn+'">'+esc(typeof window.fbl==='function'?window.fbl(nn):String(nn))+'</sup>'});
        const nfb={};for(const k in r.fnb)nfb[+k+offB]=r.fnb[k];r.fnb=nfb;
      }
    }
    S.fns=Object.assign({},pristine?{}:(S.fns||{}),r.fns||{});
    S.fnb=Object.assign({},pristine?{}:(S.fnb||{}),r.fnb||{});
    if(r.fnb&&Object.keys(r.fnb).length>0){S.fnbOn=true;if(pristine||!S.fnbm)S.fnbm=r.fnbm||'heb';}
    commit();
    if(fileName)applyBookNameFromFile(fileName);
    ed.innerHTML=(!pristine&&ed.textContent.trim())?clean(ed.innerHTML)+h:h;
    if(typeof window.renumberFootnotesByOrder==='function'){try{window.renumberFootnotesByOrder(true)}catch(e){}}
    if(r.fonts&&r.fonts.body)applyImpFonts(r.fonts);
    setUI();render();refreshFnList();try{if(typeof window.refreshFnListB==='function')window.refreshFnListB()}catch(e){}try{if(typeof window.__v27SyncDualFnUi==='function')window.__v27SyncDualFnUi()}catch(e){}sched();commit();if(!window.__quietImp)ioDone('הקובץ עלה ונטען בהצלחה. אפשר לחזור לתפריט הראשי.')}
  catch(x){console.error('importDocx error:',x);uiAlert(x===2?'לא נמצא טקסט בקובץ':'לא ניתן לקרוא את הקובץ. יש לבחור קובץ Word מסוג docx')}}
$('imp').onclick=async()=>{
  let bufs=[];
  if(OZ){let more=true;while(more){const r=await pickIn(['docx']);if(!r)break;bufs.push(r);more=await uiConfirm('נבחרו '+bufs.length+' קבצים. להוסיף קובץ Word נוסף ולאחד לספר אחד?')}}
  else bufs=await new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept='.docx';i.multiple=true;i.onchange=async()=>{const fs=[...i.files].sort((a,b)=>a.name.localeCompare(b.name,'he',{numeric:true}));const out=[];for(const f of fs)out.push({name:f.name,buf:await f.arrayBuffer()});res(out)};i.oncancel=()=>res([]);i.click()});
  if(!bufs.length)return;
  if(bufs.length===1)return importDocx(bufs[0].buf,bufs[0].name);
  const sep=await uiChoose('בין קובץ לקובץ:',[['מעבר עמוד','pb'],['בלי הפרדה','no']]);if(!sep)return;
  window.__quietImp=true;
  try{for(let i=0;i<bufs.length;i++){if(i>0&&sep==='pb')ed.insertAdjacentHTML('beforeend','<p class="s-pb"><br></p>');await importDocx(bufs[i].buf,i===0?bufs[i].name:'')}}finally{window.__quietImp=false}
  say('אוחדו '+bufs.length+' קבצים.');ioDone('אוחדו '+bufs.length+' קבצים והם עלו בהצלחה. אפשר לחזור לתפריט הראשי.')};
$('wfile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)importDocx(await f.arrayBuffer(),f.name)};
$('new').onclick=async()=>{if(!await uiConfirm('ליצור ספר חדש וריק? כל התוכן, ההגדרות והשמירה האוטומטית יימחקו מיידית (כדאי לשמור פרויקט לפני כן).'))return;
  if(window._flushLiveEdit)window._flushLiveEdit();if(window._cancelCvEdit)window._cancelCvEdit();
  Object.keys(S).forEach(k=>delete S[k]);
  let savedKeys=null;try{const sk=localStorage.getItem('book_editor_user_fn_keys_v1');if(sk)savedKeys=JSON.parse(sk)}catch(e){}
  Object.assign(S,{rshSize:9,l1:'שם',l2:'הספר',nt:'he',st:1,cn:false,cv:true,pg:true,dd:true,ddn:1,wi:true,c1:'שם',c2:'הספר',cs:'הנחיות פשוטות\nלעימוד ועיצוב\nשל ספרים',ca:'מאת\n*שם המחבר',ce:'מהדורה ראשונה',fo:Object.assign({},DEFFO),hs:'rh',hc:'plain',ht:'bold',hb:'plain',h1b:'b',h2b:'b',h3b:'b',h1a:'c',h2a:'c',h3a:'c',fnst:'line',tst:'flo',sbs:'center',chs:'box',h3t:false,ta:'justify',bs:11.333,bl:17,cr:DEF_CR,cz:DEF_CZ,css:'',cst:'frame',pst:'frame',dds:'lamp',dvs:'band',cols:1,toc:true,tocMt:null,tocMb:null,tocMl:null,tocMr:null,psz:'b5',hr:'',hl:'',fns:{},fnb:{},fnbOn:true,fnam:'num',fnbm:'heb',fnKeys:savedKeys||undefined,multi:false,ind:false,indv:0,fwb:true,fwd:'1.6',cmt:6,cmb:8,tmt:12,tmb:8,cvs:'white',ibr:'auto',cvRich:{},cvPlain:{},_frDef:1,_crCzDef:1,_vDef3:1,_vDef4:1,_vDef5:1,hk:[{st:'s1',mode:'text',f:{}}],pf:{on:true,t:'הקדמה',s:'',b:'<p><b>והנה</b> מלפנים בישראל רבותינו אשר ממימיהם אנו שותים ומעשינו לאורם אנו מתקנים היו תופסי ישיבה מעמידי תלמידים מתפלפלים עמהם בסוגיות הגמ׳ ומפלפול הסוגיה היו מוציאים חדשות בדרכי הפסק אשר כל המתבונן מעט בדברי רבותינו בעלי ההוראה רואה את מוצא הפסק מתוך הסוגיא והיו לאחדים בידו.</p><p><b>אומנם</b> בדורות האחרונים נתמעטו הלבבות וראו רבותינו ראשי הישיבות שאין לקבוע את לימוד הש״ס וההלכה במקום אחד מטעמים הכמוסים עמם והמובנים למתבונן. אומנם דבר ברור שלא נתכוונו שתיעשה תורה כשתי תורות תורת בעלי התלמוד ותורת בעלי הפסק מפני שכל תורה שאין לה בית אב אינה תורה ותורה שאינה מביאה לידי מעשה היא תורה עקורה ואחר שצורבא מרבנן על דעתיה יעמוד יאחז הוא גם בלימוד ההלכה הצומחת ועולה מתוך סוגית הגמרא.</p><p><b>וכן</b> ראינו לרוב הגדולים ות״ח שבדורנו שכמעט ואין לך בעל תלמוד גדול המעלים עיניו מדברי רבותינו נו״כ השו״ע בעלי ההוראה ואין לך פוסק או דיין מובהק שיסודותיו אינם תמוכים בתלמוד וכן ראיתי לכל רבותי. אך בכללות הלומדים נתמעט ונשכח הדבר קצת ונעשית תורה כשתי תורות יש הלומדים תלמוד לבדו וכשצריכים לידע הוראה אין כלי תשמישם עמם לבררה ונתמעטה מעלת תלמודם באשר אינו מביאם לידי מעשה ויש שלומדים הלכה לבדה ואינם עמלים לברר את שורשי הדברים וטעמיהם ובטור ב״י יצאו ידי חובתם.</p><p><b>ובמדומה</b> שהניתוק בין הגמ׳ להלכה נתחדד דוקא בחלק חו״מ מאחר וחלק הגמ׳ שוכלל ונתעלה בכמה מעלות ומדרגות בדורות האחרונים ואילו חלק ההלכה נשאר על כנו ולא נשתכלל כ״כ כסוגית הגמרא ועי״ז נעשה האיחוד ביניהם קשה יותר כאשר החלק האחד נתעלה ונשתכלל והחלק השני נשאר על מתכונתו.</p>',g:'החותם בברכה'}});
  [...document.body.classList].filter(c=>/^tpl-|^lcb$|^v20-has-page-frame$/.test(c)).forEach(c=>document.body.classList.remove(c));
  UNDO=[];REDO=[];BASE=null;ed.innerHTML='<p class="s-body"><br></p>';setUI();applyLook();render();try{refreshFnList()}catch(e){}try{if(typeof refreshFnListB==='function')refreshFnListB()}catch(e){}try{if(typeof window.__v27SyncDualFnUi==='function')window.__v27SyncDualFnUi()}catch(e){}commit();
  if(typeof window._persistNow==='function')await window._persistNow(true);else{try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(e){}}
  say('נוצר ספר חדש וריק והשמירה האוטומטית אופסה.')};
// ---- bracket fix (pair by pair; a list marker such as "א)" is left alone)
const SWB={'(':')',')':'(','[':']',']':'['};
function revSet(t){const set=new Set();
  for(const[o,c]of[['(',')'],['[',']']]){const st=[],un=[];
    for(let i=0;i<t.length;i++){const ch=t[i];if(ch===o)st.push(i);else if(ch===c){if(st.length)st.pop();else un.push(i)}}
    const all=[...un.map(i=>[i,c]),...st.map(i=>[i,o])].sort((a,b)=>a[0]-b[0]),pend=[];
    for(const[i,ch]of all){if(ch===c){if(c===')'&&/^\s*[0-9A-Za-zא-ת]{1,3}$/.test(t.slice(0,i)))continue;pend.push(i)}else if(pend.length){const j=pend.pop();if(i-j<=300){set.add(j);set.add(i)}}}}
  return set}
const flipS=(t,force)=>{const set=force?null:revSet(t);if(!force&&!set.size)return t;let o='';for(let i=0;i<t.length;i++){const ch=t[i];o+=SWB[ch]&&(force||set.has(i))?SWB[ch]:ch}return o};
function flipP(el,force){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),ns=[];let n;while(n=w.nextNode())ns.push(n);
  const t=ns.map(x=>x.data).join(''),set=force?null:revSet(t);if(!force&&!set.size)return;let off=0;
  ns.forEach(x=>{const d=x.data;let o='';for(let k=0;k<d.length;k++){const ch=d[k];o+=SWB[ch]&&(force||set.has(off+k))?SWB[ch]:ch}if(o!==d)x.data=o;off+=d.length})}