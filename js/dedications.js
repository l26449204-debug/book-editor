
(function(){
const K=p=>({cz:p?'cz_'+p:'cz',dt:p?'dt_'+p:'dt',ds:p?'dds_'+p:'dds'});
const get=p=>{const k=K(p);return{cz:S[k.cz],dt:S[k.dt],ds:S[k.ds]}};
const put=(p,d)=>{const k=K(p);['cz','dt','ds'].forEach(x=>{if(d[x]===undefined)delete S[k[x]];else S[k[x]]=d[x]})};
const labels=()=>[...document.querySelectorAll('#dds option')].map(o=>[o.value,o.textContent]);
function fin(){S.dd=ddCount()>0;try{$('dd').checked=S.dd;$('ddn').value=String(ddCount())}catch(e){}render();sched();ddUI()}
window.ddUI=function(){const m=document.getElementById('ddmgr');if(!m)return;const ddOn=S.dd!==false,storedN=S.ddn!==undefined?Math.max(0,Math.min(5,+S.ddn||0)):(S.dd?1:0),n=ddCount(),L=labels();
  m.innerHTML='<div class="grp"><h3>עמודי הקדשה והנצחה בספר</h3>'
   +(!ddOn?'<p class="hint"><b>הקדשה והנצחה מוסתרות:</b> העמודים אינם מופיעים בתצוגה, ב-PDF וב-Word. כל הטקסט והעיצוב שערכתם נשמרים להחזרה בכל עת באמצעות המתג שבראש הלשונית.</p>':'')
   +'<p class="hint">את הטקסט עורכים ישירות בעמוד.</p><div class="frow"><button type="button" class="btn pri" data-dd-add'+(n>=5?' disabled':'')+'>＋ הוספת עמוד הקדשה</button></div>'
   +(n?'':'<p class="hint">'+(storedN?'עמודי ההקדשה מוסתרים כרגע ('+storedN+' עמודים שמורים).':'אין כרגע עמוד הקדשה בספר.')+'</p>')
   +Array.from({length:n},(_,i)=>{const st=get(i).ds,cur=DDS.includes(st)?st:(DDS.includes(S.dds)?S.dds:'lamp');
     return '<div class="hk-card" data-i="'+i+'"><b>עמוד הקדשה '+(i+1)+'</b><label class="f">סגנון<select data-dd-st>'+L.map(([v,t])=>'<option value="'+v+'"'+(v===cur?' selected':'')+'>'+t+'</option>').join('')+'</select></label><div class="frow"><button type="button" class="btn" data-dd-up>↑</button><button type="button" class="btn" data-dd-dn>↓</button><button type="button" class="btn" data-dd-del>מחיקה</button></div></div>'}).join('')+'</div>'};
document.addEventListener('click',e=>{const t=e.target,q=x=>t.closest&&t.closest(x);if(!q('#ddmgr'))return;e.stopPropagation();
  const n=ddCount();
  const ddTog=q('[data-dd-toggle]');if(ddTog){const enable=ddTog.dataset.ddToggle==='1';if(!enable){S.dd=false;if(!S.ddn||+S.ddn<1)S.ddn=1}else{S.dd=true;S.ddn=Math.max(1,+S.ddn||1);for(let p=0;p<S.ddn;p++){const ck=p?'cz_'+p:'cz',dk=p?'dt_'+p:'dt';if(!(S[ck]&&S[ck].trim()))S[ck]=DEF_CZ;if(S[dk]===undefined)S[dk]=S.dt||'הקדשה'}}fin();return}
  if(q('[data-dd-add]')){if(n>=5)return;S.dd=true;const prev=n?get(n-1).ds:undefined;const d={cz:DEF_CZ,dt:S.dt||'הקדשה',ds:DDS.includes(prev)?prev:(DDS.includes(S.dds)?S.dds:'lamp')};
    if(n===0){S.dds=DDS.includes(S.dds)?S.dds:'lamp'}else put(n,d);
    if(n===0&&!(S.cz&&S.cz.trim()))S.cz=DEF_CZ;S.ddn=n+1;fin();return}
  const c=q('.hk-card');if(!c)return;const i=+c.dataset.i;
  if(q('[data-dd-del]')){for(let j=i;j<n-1;j++)put(j,get(j+1));if(n-1>0)put(n-1,{});S.ddn=n-1;fin()}
  else if(q('[data-dd-up]')&&i>0){const a=get(i-1),b=get(i);put(i-1,b);put(i,a);fin()}
  else if(q('[data-dd-dn]')&&i<n-1){const a=get(i+1),b=get(i);put(i+1,b);put(i,a);fin()}},true);
document.addEventListener('change',e=>{const t=e.target;if(!(t.matches&&t.matches('[data-dd-st]')))return;const c=t.closest('.hk-card'),i=+c.dataset.i;
  const d=get(i);d.ds=t.value;put(i,d);if(i===0){S.dds=t.value}S.dd=true;render();sched()});
})();
