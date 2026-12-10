
(function(){
const PFD={t:'הקדמה',s:'',b:'<p><b>והנה</b> מלפנים בישראל רבותינו אשר ממימיהם אנו שותים ומעשינו לאורם אנו מתקנים היו תופסי ישיבה מעמידי תלמידים מתפלפלים עמהם בסוגיות הגמ׳ ומפלפול הסוגיה היו מוציאים חדשות בדרכי הפסק אשר כל המתבונן מעט בדברי רבותינו בעלי ההוראה רואה את מוצא הפסק מתוך הסוגיא והיו לאחדים בידו.</p><p><b>אומנם</b> בדורות האחרונים נתמעטו הלבבות וראו רבותינו ראשי הישיבות שאין לקבוע את לימוד הש״ס וההלכה במקום אחד מטעמים הכמוסים עמם והמובנים למתבונן. אומנם דבר ברור שלא נתכוונו שתיעשה תורה כשתי תורות תורת בעלי התלמוד ותורת בעלי הפסק מפני שכל תורה שאין לה בית אב אינה תורה ותורה שאינה מביאה לידי מעשה היא תורה עקורה ואחר שצורבא מרבנן על דעתיה יעמוד יאחז הוא גם בלימוד ההלכה הצומחת ועולה מתוך סוגית הגמרא.</p><p><b>וכן</b> ראינו לרוב הגדולים ות״ח שבדורנו שכמעט ואין לך בעל תלמוד גדול המעלים עיניו מדברי רבותינו נו״כ השו״ע בעלי ההוראה ואין לך פוסק או דיין מובהק שיסודותיו אינם תמוכים בתלמוד וכן ראיתי לכל רבותי. אך בכללות הלומדים נתמעט ונשכח הדבר קצת ונעשית תורה כשתי תורות יש הלומדים תלמוד לבדו וכשצריכים לידע הוראה אין כלי תשמישם עמם לבררה ונתמעטה מעלת תלמודם באשר אינו מביאם לידי מעשה ויש שלומדים הלכה לבדה ואינם עמלים לברר את שורשי הדברים וטעמיהם ובטור ב״י יצאו ידי חובתם.</p><p><b>ובמדומה</b> שהניתוק בין הגמ׳ להלכה נתחדד דוקא בחלק חו״מ מאחר וחלק הגמ׳ שוכלל ונתעלה בכמה מעלות ומדרגות בדורות האחרונים ואילו חלק ההלכה נשאר על כנו ולא נשתכלל כ״כ כסוגית הגמרא ועי״ז נעשה האיחוד ביניהם קשה יותר כאשר החלק האחד נתעלה ונשתכלל והחלק השני נשאר על מתכונתו.</p>',g:'החותם בברכה'};
const pf=()=>(S.pf&&typeof S.pf==='object'||(S.pf={on:false}),S.pf);
const val=k=>{const p=pf();return p[k]!==undefined?p[k]:PFD[k]};
let cache={k:'',v:null};
window.pfInvalidate=()=>{cache.k=''};
function tokens(h){return h.split(/(<[^>]+>|\s+)/).filter(x=>x!=='')}
/* מפצל פסקה (HTML) כך שהחלק הראשון כולל n מילים; שומר על תגיות פתוחות */
function splitAt(h,n){const tk=tokens(h);let w=0,out='',stack=[],i=0;
  for(;i<tk.length;i++){const t=tk[i];
    if(/^<\//.test(t)){stack.pop();out+=t;continue}
    if(/^<[^>]+>$/.test(t)){const nm=(t.match(/^<(\w+)/)||[])[1]||'';if(!/\/>$/.test(t)&&!/^(br|img|hr|wbr)$/i.test(nm))stack.push(t);out+=t;continue}
    if(/^\s+$/.test(t)){out+=t;continue}
    if(w>=n)break;w++;out+=t}
  const close=stack.slice().reverse().map(t=>'</'+t.match(/^<(\w+)/)[1]+'>').join('');
  return [out.replace(/\s+$/,'')+close,stack.join('')+tk.slice(i).join('').replace(/^\s+/,'')]}
const words=h=>(h.replace(/<[^>]+>/g,' ').trim().match(/\S+/g)||[]).length;
function items(){const v=val('b');if(!v||!v.replace(/<[^>]+>/g,'').replace(/\u200B/g,'').trim())return[{h:'<br>'}];const t=document.createElement('template');t.innerHTML=v;const a=[];
  [...t.content.childNodes].forEach(n=>{if(n.nodeType===3){if(n.data.trim())a.push({h:n.data.trim()})}else if(n.nodeType===1){a.push({h:n.innerHTML||'<br>',a:(n.style&&n.style.textAlign)||''})}});
  return a.length?a:[{h:'<br>'}]}
function shell(first){return `<section class="page cvr pf"><div class="pf-bg"></div><div class="pf-fr"></div><div class="pf-in">${first?`<div class="pfe pf-t" data-pf="t" contenteditable="true" spellcheck="false">${val('t')}</div><div class="pfe pf-s" data-pf="s" contenteditable="true" spellcheck="false">${val('s')}</div>`:''}<div class="pfe pf-b" data-pf="b" contenteditable="true" spellcheck="false"></div></div></section>`}
function layout(){
  const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:441.024pt;height:653.622pt;visibility:hidden;pointer-events:none';
  document.body.appendChild(host);
  const pages=[];let cur=[];
  let body;
  const mk=f=>{host.innerHTML=shell(f).replace(/ contenteditable="true"/g,'');const sec=host.firstChild;sec.style.cssText='position:absolute;left:0;top:0;width:441.024pt;height:653.622pt;transform:none';body=host.querySelector('.pf-b');return body};
  const over=()=>body.scrollHeight>body.clientHeight+1;
  const put=h=>{const p=document.createElement('p');p.innerHTML=h;body.appendChild(p);return p};
  mk(true);
  let q=items(),guard=0;
  while(q.length&&guard++<600){
    const it=q.shift(),h=it.h,p=put(h);
    if(!over()){cur.push(it);continue}
    body.removeChild(p);
    const n=words(h);let lo=0,hi=n-1;
    while(lo<hi){const m=(lo+hi+1)>>1,pp=put(splitAt(h,m)[0]);const o=over();body.removeChild(pp);if(o)hi=m-1;else lo=m}
    if(lo>0&&n>1){const [x,y]=splitAt(h,lo);cur.push({h:x,c:it.c,a:it.a});q.unshift({h:y,c:1,a:it.a})}
    else if(!cur.length){cur.push(it)}
    else q.unshift(it);
    pages.push(cur);cur=[];mk(false);
  }
  pages.push(cur);
  {const mn=+pf().n||0;while(pages.length<mn)pages.push([])}
  if(val('g')!==''){
    const L=pages[pages.length-1];mk(pages.length===1);
    host.querySelector('.pf-in').insertAdjacentHTML('beforeend','<div class="pf-g">'+val('g')+'</div>');
    L.forEach(x=>put(x.h));
    if(over()){if(L.length>1){pages.push([L.pop()])}else pages.push([])}
  }
  host.remove();
  return pages}
/* פסקאות ממשיכות מסומנות, כדי שהעריכה תחבר אותן בחזרה */
function pageHtml(L,idx,total){const f=idx===0;
  const body=L.map(x=>`<p${x.c?' data-cont="1"':''}${x.a?` style="text-align:${x.a}"`:''}>${x.h}</p>`).join('');
  const g=idx===total-1&&val('g')!==''?`<div class="pfe pf-g" data-pf="g" contenteditable="true" spellcheck="false">${val('g')}</div>`:'';
  return shell(f).replace('<div class="pfe pf-b" data-pf="b" contenteditable="true" spellcheck="false"></div>',`<div class="pfe pf-b" data-pf="b" contenteditable="true" spellcheck="false">${body}</div>${g}`)}
window.pfPages=function(){
  const p=pf();if(!p.on)return{n:0,h:''};
  const key=JSON.stringify(p);
  if(cache.k===key&&cache.v)return cache.v;
  let pages;try{pages=layout()}catch(e){console.warn(e);pages=[items()]}
  const v={n:pages.length,h:pages.map((L,i)=>pageHtml(L,i,pages.length)).join('')};
  cache={k:key,v};return v};
function fromDom(){const chunks=[...document.querySelectorAll('#pages .pf [data-pf="b"]')];
  const allTxt=chunks.map(c=>c.textContent||'').join('').replace(/\u200B/g,'').trim();
  if(!allTxt)return '';
  const out=[];
  chunks.forEach(c=>{[...c.childNodes].forEach(n=>{let h,cont=false,al='';
    if(n.nodeType===3){if(!n.data.trim())return;h=n.data}else if(n.nodeType===1){h=n.innerHTML;cont=n.dataset&&n.dataset.cont==='1';al=(n.style&&n.style.textAlign)||''}else return;
    if(cont&&out.length)out[out.length-1].h+=' '+h;else out.push({h,a:al})})});
  return out.map(o=>'<p'+(o.a?' style="text-align:'+o.a+'"':'')+'>'+o.h+'</p>').join('')}
document.addEventListener('focusin',e=>{if(e.target.closest&&e.target.closest('#pages .pf [data-pf]')){try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(x){}}});
document.addEventListener('input',e=>{const el=e.target.closest&&e.target.closest('#pages .pf [data-pf]');if(!el)return;const k=el.dataset.pf,p=pf();
  if(k==='b')p.b=fromDom();else p[k]=el.textContent.replace(/\u200B/g,'').trim()?el.innerHTML:''},true);
document.addEventListener('focusout',e=>{if(window.__pfBusy)return;if(!(e.target.closest&&e.target.closest('#pages .pf [data-pf]')))return;
  /* עימוד מחדש רק ביציאה מהשדה ורק אם התוכן השתנה */
  setTimeout(()=>{if(JSON.stringify(pf())!==cache.k){try{render()}catch(x){}sched()}},150)},true);
/* שמירת הסמן: אם משהו בונה את העמודים מחדש בזמן הקלדה, חוזרים לאותו מקום */
(function(){const r0=window.render;if(typeof r0!=='function')return;
  window.render=function(){
    const a=document.activeElement,el=a&&a.closest&&a.closest('#pages .pf [data-pf]');let st=null;
    if(el){try{const all=[...document.querySelectorAll('#pages .pf [data-pf="'+el.dataset.pf+'"]')],idx=all.indexOf(el),g=getSelection();let off=0;
      if(g.rangeCount&&el.contains(g.anchorNode)){const rg=document.createRange();rg.selectNodeContents(el);rg.setEnd(g.anchorNode,g.anchorOffset);off=rg.toString().length}
      st={k:el.dataset.pf,idx,off}}catch(x){}}
    window.__pfBusy=true;let res;
    try{res=r0.apply(this,arguments)}finally{window.__pfBusy=false}
    if(st){try{const all=[...document.querySelectorAll('#pages .pf [data-pf="'+st.k+'"]')],t=all[Math.min(st.idx,all.length-1)];
      if(t){t.focus({preventScroll:true});const w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);let n,acc=0,done=false;const rg=document.createRange();
        while(n=w.nextNode()){if(st.off<=acc+n.data.length){rg.setStart(n,st.off-acc);done=true;break}acc+=n.data.length}
        if(!done){rg.selectNodeContents(t);rg.collapse(false)}else rg.collapse(true);
        const g=getSelection();g.removeAllRanges();g.addRange(rg)}}catch(x){}}
    return res}})();
document.addEventListener('paste',e=>{if(e.target.closest&&e.target.closest('#pages .pf [data-pf]')){e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'))}},true);
document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#pages .pf [data-pf]'))e.stopPropagation()},true);
try{document.fonts&&document.fonts.ready.then(()=>window.pfInvalidate())}catch(e){}

/* ===== לשונית בגלריה ===== */
try{const tabs=document.getElementById('galtabs'),panes=document.getElementById('galpanes');
const b=document.createElement('button');b.type='button';b.className='gtab';b.dataset.id='pf';b.textContent='הקדמה';
const hkTab=tabs.querySelector('[data-id="hk"]');if(hkTab&&hkTab.nextSibling)tabs.insertBefore(b,hkTab.nextSibling);else tabs.append(b);
const pn=document.createElement('div');pn.className='gpane';pn.dataset.id='pf';
pn.innerHTML='<h2>הקדמה</h2><p class="gdesc">עמוד הקדמה של המחבר, אחרי ההסכמות וההקדשות ולפני תוכן העניינים. בוחרים אם להוסיף הקדמה לספר.</p><div class="gtip"><b>הדרכה:</b> אחרי הבחירה לוחצים על הטקסט בעמוד כדי לערוך את הכותרת, כותרת המשנה, גוף ההקדמה והחתימה. כשהטקסט ארוך הוא עובר אוטומטית לעמוד הבא. בחירה ב«ללא הקדמה» מסירה את העמודים מהספר, והטקסט נשמר למקרה שתחזרו בכם.</div><div class="gwrap"><div class="gcol"><div class="gex"></div></div></div>';
panes.append(pn);
const sample=()=>{const keep=S.pf;S.pf={on:true,t:'הקדמה',s:'כותרת משנה',b:'<p>כאן יופיע נוסח ההקדמה, בגופן הספר, עם יישור לשני הצדדים. אפשר לכתוב כמה פסקאות, והן ימשיכו לעמוד הבא לפי הצורך.</p><p>הטקסט נערך ישירות בעמוד.</p>',g:'החותם בברכה'};cache={k:'',v:null};let h='';try{h=pageHtml(items(),0,1)}finally{S.pf=keep;cache={k:'',v:null}}return h.replace(/ contenteditable="true"/g,'')};
const fill=()=>{const on=!!pf().on,ex=pn.querySelector('.gex');
  ex.innerHTML='<div class="pfchoice"><div class="gc'+(on?'':' sel')+'" data-pfc="0" tabindex="0"><div class="pfblank">ללא הקדמה</div><span class="gl">ללא הקדמה</span></div><div class="gc'+(on?' sel':'')+'" data-pfc="1" tabindex="0"><div class="hkgp">'+sample()+'</div><span class="gl">עם הקדמה</span></div></div><label class="f" style="max-width:260px;margin:12px auto">מספר עמודי הקדמה<select id="pfn"><option value="0">אוטומטי (לפי אורך הטקסט)</option><option value="1">עמוד אחד</option><option value="2">2 עמודים</option><option value="3">3 עמודים</option><option value="4">4 עמודים</option></select></label><p class="hint" id="pfmsg"></p>';
  const sn=ex.querySelector('#pfn');sn.value=String(+pf().n||0);sn.disabled=!on;sn.onchange=()=>{pf().n=+sn.value;cache={k:'',v:null};try{render()}catch(x){}sched()};
  try{fitCover(pn)}catch(e){}};
b.onclick=()=>{galShow('pf');fill()};
pn.addEventListener('click',e=>{const c=e.target.closest('[data-pfc]');if(!c)return;e.stopPropagation();
  pf().on=c.dataset.pfc==='1';cache={k:'',v:null};try{render()}catch(x){}sched();fill();
  const m=pn.querySelector('#pfmsg');if(m)m.textContent=pf().on?'ההקדמה נוספה אחרי ההסכמות. סגרו את הגלריה ולחצו על הטקסט בעמוד כדי לכתוב.':'ההקדמה הוסרה מהספר.'},true)}catch(e){console.warn(e)}
})();
