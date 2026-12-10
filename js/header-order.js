(function(){
  const o=document.getElementById('osw'),b=document.getElementById('v20PubTabBtn'),g=document.getElementById('btnGuide'),rp=document.getElementById('btnReport');
  if(g&&b&&b.parentNode)b.parentNode.insertBefore(g,b);
  if(rp&&b&&b.parentNode)b.parentNode.insertBefore(rp,b.nextSibling);
  const afterRef=rp||b;
  if(o&&afterRef&&afterRef.parentNode)afterRef.parentNode.insertBefore(o,afterRef.nextSibling);

  function triggerBlobDownload(blob,filename){
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download=filename;
    a.style.display='none';
    document.body.appendChild(a);
    a.click();
    setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},1500);
  }

  function hasValidZipHeader(buf){
    if(!buf||buf.byteLength<22)return false;
    const v=new DataView(buf);
    return v.getUint32(0,true)===0x04034b50;
  }

  async function tryServerZip(){
    const urls=['api/book-editor-zip','/api/book-editor-zip'];
    for(const u of urls){
      try{
        const r=await fetch(u,{cache:'no-store'});
        if(!r.ok)continue;
        const buf=await r.arrayBuffer();
        if(hasValidZipHeader(buf)&&buf.byteLength>10000){
          return new Blob([buf],{type:'application/zip'});
        }
      }catch(_){}
    }
    return null;
  }

  async function buildClientZipFromFilesJson(onProgress){
    if(typeof zipStore!=='function'){
      throw new Error('פונקציית האריזה zipStore אינה זמינה');
    }
    let list=null;
    try{
      const r=await fetch('files.json',{cache:'no-store'});
      if(r.ok)list=await r.json();
    }catch(_){}
    if(!Array.isArray(list)||list.length===0){
      throw new Error('לא ניתן לטעון את רשימת הקבצים (files.json)');
    }
    const entries=[];
    const failed=[];
    const total=list.length;
    for(let i=0;i<total;i++){
      const relPath=String(list[i]||'').replace(/^\/+/,'');
      if(!relPath)continue;
      if(onProgress)onProgress(i+1,total);
      try{
        const res=await fetch(relPath,{cache:'no-store'});
        if(!res.ok){
          failed.push(relPath+' (HTTP '+res.status+')');
          continue;
        }
        const buf=await res.arrayBuffer();
        if(!buf||buf.byteLength===0){
          failed.push(relPath+' (0 בייט)');
          continue;
        }
        entries.push([relPath,new Uint8Array(buf)]);
      }catch(e){
        failed.push(relPath);
      }
    }
    if(failed.length>0||entries.length!==total){
      throw new Error('חסרים או ריקים קבצים באריזת ה-ZIP: '+failed.join(', '));
    }
    const names=new Set(entries.map(e=>e[0]));
    if(!names.has('manifest.json')||!names.has('index.html')){
      throw new Error('קובצי יסוד חסרים ב-ZIP (manifest.json / index.html)');
    }
    const rawBlob=zipStore(entries);
    return new Blob([rawBlob],{type:'application/zip'});
  }

  async function buildStandaloneHtml(onProgress){
    const idxRes=await fetch('index.html',{cache:'no-store'});
    if(!idxRes.ok)throw new Error('לא ניתן לקרוא את index.html');
    let html=await idxRes.text();

    const cssRe=/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](css\/[^"']+)["'][^>]*>/gi;
    const cssMatches=[...html.matchAll(cssRe)];
    const jsRe=/<script\b[^>]*src=["'](js\/[^"']+)["'][^>]*>\s*<\/script>/gi;
    const jsMatches=[...html.matchAll(jsRe)];
    const total=cssMatches.length+jsMatches.length;
    let step=0;

    for(const m of cssMatches){
      step++;
      if(onProgress)onProgress(step,total);
      const href=m[1];
      const r=await fetch(href,{cache:'no-store'});
      if(!r.ok)throw new Error('שגיאה בטעינת '+href);
      const cssTxt=await r.text();
      if(!cssTxt.trim())throw new Error('קובץ ריק: '+href);
      html=html.replace(m[0],()=>`<style data-inlined="${href}">\n${cssTxt}\n</style>`);
    }

    for(const m of jsMatches){
      step++;
      if(onProgress)onProgress(step,total);
      const src=m[1];
      const r=await fetch(src,{cache:'no-store'});
      if(!r.ok)throw new Error('שגיאה בטעינת '+src);
      const jsTxt=await r.text();
      if(!jsTxt.trim())throw new Error('קובץ ריק: '+src);
      const safeJs=jsTxt.replace(/<\/script>/gi,'<\\/script>');
      html=html.replace(m[0],()=>`<script data-inlined="${src}">\n${safeJs}\n</script>`);
    }

    return new Blob([html],{type:'text/html;charset=utf-8'});
  }

  // Section 11a: Full Otzaria Plugin ZIP download button + standalone HTML button when running outside Otzaria
  const inOz=!!((typeof OZ!=='undefined'&&OZ)||window.Otzaria);
  if(!inOz&&!document.getElementById('btnDlZip')){
    const host=(o&&o.parentNode)||(afterRef&&afterRef.parentNode)||document.getElementById('tabs');
    if(host){
      const dl=document.createElement('button');
      dl.type='button';
      dl.id='btnDlZip';
      dl.className='btn';
      dl.title='הורדת התוסף המלא לאוצריא בקובץ ZIP (כולל manifest.json, css, js ו-assets)';
      dl.textContent='⬇ הורד ZIP';
      dl.style.cssText='white-space:nowrap;flex:none;font-weight:600';
      dl.onclick=async()=>{
        const orig=dl.textContent;
        dl.disabled=true;
        dl.textContent='מכין ZIP…';
        try{
          if(location.protocol==='file:'){
            throw new Error('לא ניתן להוריד מכאן. פתחו את האפליקציה בכתובת שלה והורידו משם');
          }
          let blob=await tryServerZip();
          if(!blob){
            blob=await buildClientZipFromFilesJson((cur,tot)=>{
              dl.textContent=`מוריד ${cur} מתוך ${tot} קבצים…`;
            });
          }
          if(!blob||blob.size===0){
            throw new Error('לא ניתן ליצור קובץ ZIP תקין');
          }
          triggerBlobDownload(blob,'book-editor.zip');
          if(typeof say==='function')say('ירד קובץ book-editor.zip המלא (מוכן להתקנה כתוסף באוצריא או להפעלה מקומית).');
        }catch(err){
          const msg=(err&&err.message)||String(err);
          if(typeof say==='function')say(msg.startsWith('לא ניתן להוריד מכאן')?msg:('שגיאה בהורדת ה-ZIP: '+msg));
        }finally{
          dl.disabled=false;
          dl.textContent=orig;
        }
      };

      const dlHtml=document.createElement('button');
      dlHtml.type='button';
      dlHtml.id='btnDlStandaloneHtml';
      dlHtml.className='btn';
      dlHtml.title='הורדת העורך כקובץ HTML עצמאי אחד שפועל ללא שרת';
      dlHtml.textContent='⬇ HTML עצמאי';
      dlHtml.style.cssText='white-space:nowrap;flex:none;font-weight:600';
      dlHtml.onclick=async()=>{
        const orig=dlHtml.textContent;
        dlHtml.disabled=true;
        dlHtml.textContent='מכין HTML…';
        try{
          if(location.protocol==='file:'){
            throw new Error('לא ניתן להוריד מכאן. פתחו את האפליקציה בכתובת שלה והורידו משם');
          }
          const blob=await buildStandaloneHtml((cur,tot)=>{
            dlHtml.textContent=`מאחד ${cur} מתוך ${tot} קבצים…`;
          });
          triggerBlobDownload(blob,'book-editor-standalone.html');
          if(typeof say==='function')say('ירד קובץ book-editor-standalone.html העצמאי.');
        }catch(err){
          const msg=(err&&err.message)||String(err);
          if(typeof say==='function')say(msg.startsWith('לא ניתן להוריד מכאן')?msg:('שגיאה בהורדת HTML עצמאי: '+msg));
        }finally{
          dlHtml.disabled=false;
          dlHtml.textContent=orig;
        }
      };

      if(o&&o.parentNode===host){
        host.insertBefore(dl,o.nextSibling);
        host.insertBefore(dlHtml,dl.nextSibling);
      }else{
        host.appendChild(dl);
        host.appendChild(dlHtml);
      }
    }
  }
  document.documentElement.classList.add('hdr-ok');
})();
