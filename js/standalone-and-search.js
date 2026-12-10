// ---- חיפוש אפשרויות
(function(){
  const inp=$('osrch'),box=$('osres');let IDX=null,cur=-1,LAST=[];
  const norm=s=>String(s||'').toLowerCase().replace(/[\u0591-\u05C7]/g,'').replace(/[ךםןףץ]/g,c=>({'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'}[c])).replace(/[«»"'״׳()\[\]:.,;!?\-–|\/\\·•←▾]/g,' ').replace(/\s+/g,' ').trim();
  const stem=w=>{w=norm(w);if(w.length>4)w=w.replace(/(ימ|ות)$/,'');if(w.length>3)w=w.replace(/^[הובלכ]/,'');return w};
  const stems=t=>norm(t).split(' ').filter(Boolean).map(stem);
  const SYN=[['גופנ','פונט font אותיות כתב גוגל google'],['שולי','margin מרווח מרווחים רווח קרוב קצה'],['עמוד','דף page גודל נייר'],['pdf','הדפסה ייצוא נייר a4'],['הדפס','pdf ייצוא'],['הערות שולי','טורים footnote'],['הזח','כניסה נכנסת indent שורה ראשונה'],['מודגש','בולד bold הדגשה'],['טור','עמודות columns'],['כותר','heading נושא פרק'],['שער','כריכה'],['word','וורד docx'],['יישור','justify מרכז'],['חיפוש','search']];
  function build(){
    const out=[],seen=new Set();
    const own=el=>{const c=el.cloneNode(true);c.querySelectorAll('select,input,option,datalist,textarea,svg').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim()};
    const push=(el,tab,group,text,extra)=>{if(!el||seen.has(el)||!text||text.length>140)return;seen.add(el);let hay=norm(text+' '+(extra||'')+' '+group);SYN.forEach(([k,v])=>{if(hay.includes(stem(k)))hay+=' '+norm(v)});out.push({el,tab,group,text,sh:stems(text).join(' '),hay:stems(hay).join(' ')})};
    document.querySelectorAll('section.sp:not([data-removed])').forEach(sp=>{
      const tab=sp.dataset.p;
      sp.querySelectorAll('.grp,.hblk').forEach(g=>{const h=g.querySelector('h3,h4');const gn=h?h.textContent.trim():'';if(h)push(h,tab,'',gn,'')});
      sp.querySelectorAll('label.f,label.chk,button.btn,details>summary').forEach(el=>{
        const g=el.closest('.grp'),h=g&&g.querySelector('h3'),gn=h?h.textContent.trim():'';
        push(el,tab,gn,own(el)||el.title||'',el.title||'')});
      sp.querySelectorAll('select[title],input[title]').forEach(el=>push(el,tab,'',el.title,''))});
    document.querySelectorAll('header.top > button.btn.hk').forEach(el=>push(el,'top','',own(el),el.title||''));
    document.querySelectorAll('#galpanes .gpane').forEach(gp=>{const tab='gal:'+gp.dataset.id;gp.querySelectorAll('.gctl .grp>h3').forEach(h=>{if(h.closest('[style*="display: none"],[style*="display:none"]'))return;push(h,tab,'',h.textContent.trim(),'')});gp.querySelectorAll('.gctl label.f,.gctl label.chk,.gctl button.btn').forEach(el=>{if(el.closest('[style*="display: none"],[style*="display:none"]'))return;const g=el.closest('.grp'),h=g&&g.querySelector('h3');push(el,tab,h?h.textContent.trim():'',own(el)||el.title||'',el.title||'')})});
    document.querySelectorAll('#pgio .iob').forEach(el=>push(el,'io','',el.querySelector('b').textContent,el.textContent));
    {const u=$('usbpick');if(u)push(u,'io','שמירה אוטומטית','שמירה אוטומטית בכונן נייד (מצב סייפר)','סייפר סייבר כונן USB נייד קובץ אוטומטית שמירה');const uo=$('usbopen');if(uo)push(uo,'io','שמירה אוטומטית','המשך מקובץ שמור','סייפר סייבר כונן נייד המשך עבודה')}
    UI.forEach(u=>{const el=u[4]&&$(u[4]);if(!el||el.closest('[style*="display: none"],[style*="display:none"]'))return;const c=el.closest('label.f,label.chk,button.btn,.rr')||el;if(seen.has(c)||seen.has(el))return;const gp=el.closest&&el.closest('.gpane');push(el,gp?'gal:'+gp.dataset.id:u[1],u[2]||'',u[3],'')});
    return out}
  function show(list){
    LAST=list;cur=-1;
    if(!list.length){box.innerHTML='<div class="none">לא נמצאה אפשרות מתאימה</div>';box.hidden=false;return}
    box.innerHTML='';list.forEach((e,i)=>{const b=document.createElement('button');b.type='button';
      const t=document.createElement('span');t.textContent=e.text;const sm=document.createElement('small');sm.textContent=[TABN[e.tab]||'',e.group].filter(Boolean).join(' ← ');
      b.append(t,sm);b.onmousedown=ev=>{ev.preventDefault();go(e)};box.append(b)});
    box.hidden=false}
  function go(e){
    box.hidden=true;inp.blur();if(goX(e))return;
    if(e.tab&&e.tab!=='top'){const b=document.querySelector('#side [data-p='+e.tab+']');if(b)b.click()}
    const el=e.el,g=el.closest('.grp');if(g)g.classList.remove('fold');let dt=el.closest('details');while(dt){dt.open=true;dt=dt.parentElement&&dt.parentElement.closest('details')}
    const more=el.closest('.adv');if(more&&more.hidden)more.hidden=false;
    setTimeout(()=>{el.scrollIntoView({block:'center',behavior:'smooth'});const t=el.closest('label,.rr,.fr')||el;t.classList.add('hlx');setTimeout(()=>t.classList.remove('hlx'),3500)},180)}
  function run(){
    const q=inp.value.trim();if(!q){box.hidden=true;return}
    if(!IDX)IDX=build();
    const qs=stems(q);if(!qs.length){box.hidden=true;return}
    const res=[];
    IDX.forEach(e=>{let sc=0,all=true;qs.forEach(w=>{if(e.sh.includes(w))sc+=3;else if(e.hay.includes(w))sc+=1;else all=false});if(all&&sc>0)res.push([sc+(e.tab==='top'?0:.1),e])});
    res.sort((a,b)=>b[0]-a[0]);show(res.slice(0,14).map(x=>x[1]))}
  inp.addEventListener('focus',()=>{IDX=null;if(inp.value.trim())run()});
  inp.addEventListener('input',run);
  inp.addEventListener('keydown',ev=>{
    const bs=[...box.querySelectorAll('button')];
    if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();if(!bs.length)return;cur=(cur+(ev.key==='ArrowDown'?1:-1)+bs.length)%bs.length;bs.forEach((b,i)=>b.classList.toggle('on',i===cur));bs[cur].scrollIntoView({block:'nearest'})}
    else if(ev.key==='Enter'){ev.preventDefault();const e=LAST[cur>=0?cur:0];if(e)go(e)}
    else if(ev.key==='Escape'){box.hidden=true;inp.blur()}});
  inp.addEventListener('blur',()=>setTimeout(()=>{box.hidden=true},150));
})();
