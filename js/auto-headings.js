
(function(){
const L1=/^(שער|חלק|ספר|מסכת|פרק|סימן|מאמר|פרשת|הלכות|קונטרס|מכתב)(?=[\s׳'"”:.,־-]|$)/;
const L3=/^(סעיף|סעי[׳']|הלכה|דין|אות|קטן|ס"ק|סק"|הערה|שאלה|תשובה)(?=[\s׳'"”:.,־-]|$)/;
const LET=/^[א-ת]{1,2}\s*[.)׳'׳:]\s+\S/;
const SKIP=new Set(['s-body','s-bold','s-center']);
function info(el){const t=(el.textContent||'').replace(/\s+/g,' ').trim();if(!t)return null;
  const bt=[...el.querySelectorAll('b,strong')].reduce((n,x)=>n+x.textContent.trim().length,0);
  const bold=el.classList.contains('s-bold')||bt>=t.length*0.9;return{t,bold}}
function nextLen(el){let n=el.nextElementSibling;while(n&&!(n.textContent||'').trim())n=n.nextElementSibling;return n?(n.textContent||'').trim().length:0}
const BSD=/^[\s\u0591-\u05C7"'׳״”“]*(בס["'׳״”“]?ד|ב["'׳״”“]?ה|בעז["'׳״”“]?ה|בע["'׳״”“]?ה)[\s\u0591-\u05C7"'׳״”“.,:!-]*$/;
function analyze(list){list=list.filter(el=>!BSD.test((el.textContent||'').trim()));const res=[];const raw=list.map(el=>{const i=info(el);if(!i||!SKIP.has([...el.classList].find(c=>c.startsWith('s-'))||'s-body'))return null;
    const {t,bold}=i;if(t.length>90||/[.!?]$/.test(t)||t.split(' ').length>14)return null;
    const wc=t.split(' ').length;let lv=0,strong=false;
    if(L1.test(t)){lv=1;strong=true}else if(L3.test(t)){lv=3;strong=true}else if(LET.test(t)&&wc<=8){lv=3;strong=bold||wc<=6}
    else if(bold&&nextLen(el)>t.length*1.5){lv=2;strong=true}
    else if(!bold&&/:$/.test(t)&&wc<=6&&nextLen(el)>40){lv=3;strong=false}
    if(!lv)return null;
    // שורה רגילה שאינה מודגשת ואינה מתחילה במילת מפתח: לא מספיק ודאי
    if(!strong)return null;
    return{el,lv,t}}).filter(Boolean);
  // אין כותרת 1 במסמך: ממנים את הרמה העליונה שנמצאה
  const has=n=>raw.some(r=>r.lv===n);
  if(!has(1)&&has(2)){raw.forEach(r=>{if(r.lv===2)r.lv=1})}
  if(!raw.length){// גיבוי: שורות קצרות בלי הדגשה ובלי מילת מפתח, שאחריהן פסקה ארוכה
    list.forEach(el=>{const i=info(el);if(!i||!SKIP.has([...el.classList].find(c=>c.startsWith('s-'))||'s-body'))return;
      const t=i.t,wc=t.split(' ').length;if(wc>8||t.length>60||/[.!?,;:]$/.test(t)||/^\d+[.)]/.test(t))return;
      if(nextLen(el)<t.length*2.5)return;raw.push({el,lv:raw.length?2:1,t})})}
  return raw}
const NMX={1:'title',2:'sub',3:'h3'};
async function run(){
  if(window._flushLiveEdit)window._flushLiveEdit();
  let list=[...ed.children];let scope='כל הספר';
  const sel=blocks();if(sel.length>1){list=sel;scope='הפסקאות שנבחרו'}
  const found=analyze(list);
  if(!found.length)return say('לא זוהו כותרות ('+scope+'). הזיהוי מחפש מילים כמו סימן, פרק, סעיף, אותיות מונים (א. ב.) ושורות קצרות מודגשות');

  let modal=document.getElementById('v26AutoHModal');
  if(modal)modal.remove();
  modal=document.createElement('div');
  modal.id='v26AutoHModal';
  modal.className='v20-ui-only';
  modal.style.cssText='position:fixed;inset:0;z-index:20000;background:rgba(15,23,42,.52);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl';
  const escH=s=>String(s||'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
  const rowsHtml=found.map((f,idx)=>
    '<label style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-bottom:1px solid #e2e8f0;cursor:pointer;background:#fff">' +
    '<input type="checkbox" class="ah-chk" data-i="'+idx+'" checked style="width:16px;height:16px;accent-color:#2563eb;cursor:pointer;flex:0 0 auto">' +
    '<select class="ah-lvl" data-i="'+idx+'" onclick="event.stopPropagation()" style="height:26px;font-size:12px;border:1px solid #cbd5e1;border-radius:5px;flex:0 0 auto;background:#f8fafc;font-weight:700">' +
    '<option value="1"'+(f.lv===1?' selected':'')+'>כותרת 1</option>' +
    '<option value="2"'+(f.lv===2?' selected':'')+'>כותרת 2</option>' +
    '<option value="3"'+(f.lv===3?' selected':'')+'>כותרת 3</option>' +
    '</select>' +
    '<span style="font-size:13px;color:#0f172a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1" title="'+escH(f.t)+'">'+escH(f.t.slice(0,95))+'</span>' +
    '</label>'
  ).join('');
  modal.innerHTML=
    '<div style="background:#fff;border-radius:12px;width:min(640px,96vw);max-height:84vh;display:flex;flex-direction:column;box-shadow:0 20px 50px rgba(15,23,42,.35);overflow:hidden;font-family:var(--ui,sans-serif)">' +
    '  <div style="padding:12px 16px;background:#f8fafc;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;gap:10px">' +
    '    <div><div style="font-weight:700;font-size:15px;color:#0f172a">זיהוי כותרות אוטומטי ('+escH(scope)+')</div><div style="font-size:12px;color:#475569">סמנו V ליד הכותרות שברצונכם להחיל (ניתן גם לשנות את רמת הכותרת לכל שורה)</div></div>' +
    '    <button type="button" class="btn" id="ahCloseX" style="padding:4px 9px">✕</button>' +
    '  </div>' +
    '  <div style="padding:8px 16px;background:#eff6ff;border-bottom:1px solid #bfdbfe;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
    '    <span id="ahSummary" style="font-size:12.5px;font-weight:700;color:#1e3a8a"></span>' +
    '    <div style="display:flex;gap:6px"><button type="button" class="btn" id="ahAllOn">✓ סמן הכול</button><button type="button" class="btn" id="ahAllOff">✕ בטל סימון הכול</button></div>' +
    '  </div>' +
    '  <div style="overflow-y:auto;flex:1;padding:4px 8px;background:#f8fafc">'+rowsHtml+'</div>' +
    '  <div style="padding:10px 16px;background:#fff;border-top:1px solid #e2e8f0;display:flex;align-items:center;justify-content:flex-end;gap:8px">' +
    '    <button type="button" class="btn" id="ahCancel">ביטול</button>' +
    '    <button type="button" class="btn pri" id="ahApply">✔ החל כותרות מסומנות</button>' +
    '  </div>' +
    '</div>';
  document.body.appendChild(modal);

  const updateSum=()=>{
    const chks=[...modal.querySelectorAll('.ah-chk')];
    let n1=0,n2=0,n3=0,tot=0;
    chks.forEach(c=>{
      if(!c.checked)return;
      tot++;
      const s=modal.querySelector('.ah-lvl[data-i="'+c.dataset.i+'"]');
      const v=s?+s.value:found[+c.dataset.i].lv;
      if(v===1)n1++;else if(v===2)n2++;else n3++;
    });
    const sumEl=modal.querySelector('#ahSummary');
    if(sumEl)sumEl.textContent='נבחרו '+tot+' מתוך '+found.length+' ('+n1+' כותרת 1 · '+n2+' כותרת 2 · '+n3+' כותרת 3)';
    const appBtn=modal.querySelector('#ahApply');
    if(appBtn){appBtn.disabled=tot===0;appBtn.textContent='✔ החל '+tot+' כותרות מסומנות'}
  };
  modal.querySelectorAll('.ah-chk,.ah-lvl').forEach(el=>el.addEventListener('change',updateSum));
  modal.querySelector('#ahAllOn').onclick=()=>{modal.querySelectorAll('.ah-chk').forEach(c=>c.checked=true);updateSum()};
  modal.querySelector('#ahAllOff').onclick=()=>{modal.querySelectorAll('.ah-chk').forEach(c=>c.checked=false);updateSum()};
  const closeModal=()=>modal.remove();
  modal.querySelector('#ahCloseX').onclick=closeModal;
  modal.querySelector('#ahCancel').onclick=closeModal;
  modal.addEventListener('click',ev=>{if(ev.target===modal)closeModal()});
  modal.querySelector('#ahApply').onclick=()=>{
    const chosen=[];
    modal.querySelectorAll('.ah-chk').forEach(c=>{
      if(!c.checked)return;
      const idx=+c.dataset.i;
      const s=modal.querySelector('.ah-lvl[data-i="'+idx+'"]');
      chosen.push({el:found[idx].el,lv:s?+s.value:found[idx].lv});
    });
    closeModal();
    if(!chosen.length)return;
    const c=[1,2,3].map(n=>chosen.filter(f=>f.lv===n).length);
    commit();chosen.forEach(f=>{const w=fl(f.el);f.el.className='s-'+NMX[f.lv]+w});commit();
    if(typeof window.renderKeepScroll==='function')window.renderKeepScroll();else render();
    mark();sched();
    say('הוחלו '+chosen.length+' כותרות ('+c[0]+' / '+c[1]+' / '+c[2]+'). אפשר לבטל ב-Ctrl+Z.');
  };
  updateSum();
}
const b=document.getElementById('autoH');if(b)b.onclick=run;
})();
