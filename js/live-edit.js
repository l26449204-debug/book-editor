// ---- עריכה ישירה בתוך העמוד (כמו ב-Word) – כולל עריכה ישירה של שער הספר, עמוד פרטים, הקדשה וראש העמוד
(function(){
  const pages=$('pages');let cur=null,src=null,undone=false,cvCur=null,cvUndone=false,_dirtyAfterEdit=false;
  function renderKeepScroll(){
    if(window.__tblTyping){window.__tblPendingRender=true;return}
    const pw=$('pagesWrap');
    const st=pw?pw.scrollTop:0,sl=pw?pw.scrollLeft:0;
    const wy=window.scrollY||document.documentElement.scrollTop||0;
    const wx=window.scrollX||document.documentElement.scrollLeft||0;
    render();
    if(pw){pw.scrollTop=st;pw.scrollLeft=sl}
    if(wy||wx)window.scrollTo(wx,wy);
    requestAnimationFrame(()=>{
      if(pw){pw.scrollTop=st;pw.scrollLeft=sl}
      if(wy||wx)window.scrollTo(wx,wy);
    });
  }
  window.renderKeepScroll=renderKeepScroll;
  const MERGEABLE_TAGS=new Set(['B','STRONG','I','EM','U','S','STRIKE','SPAN','FONT','SUB','SMALL','MARK']);
  function paraParts(p){
    const idx=p&&p.dataset?p.dataset.i:null;
    if(idx==null||idx==='')return p?[p]:[];
    const all=[...pages.querySelectorAll('.mc p[data-i]')].filter(x=>x.dataset.i===idx);
    return all.length?all:[p];
  }
  function sameInlineTag(a,b){
    if(!a||!b||a.nodeType!==1||b.nodeType!==1)return false;
    if(a.nodeName!==b.nodeName||!MERGEABLE_TAGS.has(a.nodeName))return false;
    const aa=a.attributes,ba=b.attributes;
    if(aa.length!==ba.length)return false;
    for(let i=0;i<aa.length;i++){
      if(b.getAttribute(aa[i].name)!==aa[i].value)return false;
    }
    return true;
  }
  function lastLeaf(node){
    let n=node.lastChild;
    while(n){
      if(n.nodeType===3){if(n.data.length)return n}
      else if(n.nodeType===1){
        if(n.nodeName==='SUP'||n.nodeName==='IMG'||n.nodeName==='BR')return n;
        const inner=lastLeaf(n);if(inner)return inner;
      }
      n=n.previousSibling;
    }
    return null;
  }
  function firstLeaf(node){
    let n=node.firstChild;
    while(n){
      if(n.nodeType===3){if(n.data.length)return n}
      else if(n.nodeType===1){
        if(n.nodeName==='SUP'||n.nodeName==='IMG'||n.nodeName==='BR')return n;
        const inner=firstLeaf(n);if(inner)return inner;
      }
      n=n.nextSibling;
    }
    return null;
  }
  function isDuplicateFnAtBoundary(aRoot,bRoot){
    const la=lastLeaf(aRoot),fb=firstLeaf(bRoot);
    if(la&&fb&&la.nodeType===1&&fb.nodeType===1&&la.nodeName==='SUP'&&fb.nodeName==='SUP'&&la.classList.contains('fnref')&&fb.classList.contains('fnref')){
      const aFn=la.getAttribute('data-fn'),bFn=fb.getAttribute('data-fn');
      if(aFn&&aFn===bFn)return fb;
      const aFb=la.getAttribute('data-fb'),bFb=fb.getAttribute('data-fb');
      if(aFb&&aFb===bFb)return fb;
    }
    return null;
  }
  function shouldInsertJoinSpace(aRoot,bRoot,splitSpAttr){
    if(!aRoot.childNodes.length||!bRoot.childNodes.length)return false;
    const la=lastLeaf(aRoot),fb=firstLeaf(bRoot);
    if(la&&la.nodeType===3&&/[\s\u00A0]$/.test(la.data))return false;
    if(fb&&fb.nodeType===3&&/^[\s\u00A0]/.test(fb.data))return false;
    if(la&&la.nodeType===1&&la.nodeName==='BR')return false;
    if(fb&&fb.nodeType===1&&fb.nodeName==='BR')return false;
    if(splitSpAttr==='0')return false;
    if(splitSpAttr==='1')return true;
    if(fb&&fb.nodeType===1&&fb.nodeName==='SUP')return false;
    if(fb&&fb.nodeType===3&&/^[,.;:!?)}\]]/.test(fb.data))return false;
    return true;
  }
  function appendMergedFragment(dst,srcFrag,needSpace){
    while(dst.lastChild&&dst.lastChild.nodeType===3&&dst.lastChild.data==='')dst.removeChild(dst.lastChild);
    while(srcFrag.firstChild&&srcFrag.firstChild.nodeType===3&&srcFrag.firstChild.data==='')srcFrag.removeChild(srcFrag.firstChild);
    if(!srcFrag.childNodes.length)return;
    if(!dst.childNodes.length){dst.appendChild(srcFrag);return}
    const a=dst.lastChild,b=srcFrag.firstChild;
    if(sameInlineTag(a,b)){
      const bKids=document.createDocumentFragment();
      while(b.firstChild)bKids.appendChild(b.firstChild);
      srcFrag.removeChild(b);
      appendMergedFragment(a,bKids,needSpace);
      if(srcFrag.childNodes.length)dst.appendChild(srcFrag);
      return;
    }
    if(needSpace)dst.appendChild(document.createTextNode(' '));
    dst.appendChild(srcFrag);
  }
  function coalesceInline(root){
    let n=root.firstChild;
    while(n){
      if(n.nodeType===1&&MERGEABLE_TAGS.has(n.nodeName)){
        let nx=n.nextSibling;
        while(nx&&nx.nodeType===3&&nx.data===''){const t=nx.nextSibling;nx.remove();nx=t}
        if(nx&&sameInlineTag(n,nx)){
          while(nx.firstChild)n.appendChild(nx.firstChild);
          nx.remove();
          continue;
        }
        coalesceInline(n);
      }
      n=n.nextSibling;
    }
    root.normalize();
  }
  function joinPartsHtml(specs){
    const root=document.createElement('div');
    const offsets=[];
    let prevSplitSp=null,hasContent=false;
    for(let k=0;k<specs.length;k++){
      const raw=clean2(specs[k].html||'');
      const tmp=document.createElement('template');
      tmp.innerHTML=raw;
      const frag=tmp.content;
      if(specs.length>1&&k<specs.length-1&&frag.lastChild&&frag.lastChild.nodeType===1&&frag.lastChild.nodeName==='BR'){
        const pv=frag.lastChild.previousSibling;
        if(!(pv&&pv.nodeType===1&&pv.nodeName==='BR'))frag.removeChild(frag.lastChild);
      }
      const isEmpty=!frag.textContent.replace(/\u200B/g,'').length&&!frag.querySelector('sup,img');
      if(isEmpty){
        offsets.push(root.textContent.length);
        if(prevSplitSp===null)prevSplitSp=specs[k].splitSp;
        continue;
      }
      if(!hasContent){
        offsets.push(0);
        root.appendChild(frag);
        hasContent=true;
      }else{
        const dupFn=isDuplicateFnAtBoundary(root,frag);
        if(dupFn){
          let rm=dupFn;
          while(rm&&rm.parentNode&&rm.parentNode!==frag&&rm.parentNode.childNodes.length===1)rm=rm.parentNode;
          rm.remove();
        }
        if(!frag.textContent.replace(/\u200B/g,'').length&&!frag.querySelector('sup,img')){
          offsets.push(root.textContent.length);
          continue;
        }
        const needSpace=shouldInsertJoinSpace(root,frag,prevSplitSp);
        offsets.push(root.textContent.length+(needSpace?1:0));
        appendMergedFragment(root,frag,needSpace);
      }
      prevSplitSp=specs[k].splitSp;
    }
    coalesceInline(root);
    const hasOut=!!(root.textContent.length||root.querySelector('sup,img'));
    return{html:hasOut?root.innerHTML:'<br>',offsets,textLen:root.textContent.length};
  }
  function assemblePara(p){
    const parts=paraParts(p);
    return joinPartsHtml(parts.map(el=>({html:el.innerHTML,splitSp:el.getAttribute('data-split-sp')})));
  }
  function partBaseOffset(p){
    const parts=paraParts(p);
    if(parts.length<=1)return 0;
    const k=parts.indexOf(p);
    if(k<=0)return 0;
    const res=joinPartsHtml(parts.map(el=>({html:el.innerHTML,splitSp:el.getAttribute('data-split-sp')})));
    return res.offsets[k]||0;
  }
  window._partBaseOffset=partBaseOffset;
  function isNonEditText(n){return !!(n&&n.parentElement&&n.parentElement.closest('sup.fnref,[contenteditable="false"]'))}
  function editableLen(el){
    if(!el)return 0;
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,acc=0;
    while((n=w.nextNode())){if(!isNonEditText(n))acc+=n.data.length}
    return acc;
  }
  function editableTextOff(root,node,offset){
    if(!root||!node)return 0;
    const r=document.createRange();
    r.selectNodeContents(root);
    try{r.setEnd(node,offset)}catch(e){return 0}
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n,acc=0;
    while((n=w.nextNode())){
      if(isNonEditText(n))continue;
      if(n===node)return acc+Math.min(offset,n.data.length);
      if(r.comparePoint(n,0)>0)break;
      if(!n.data.length)continue;
      if(r.comparePoint(n,n.data.length)<=0)acc+=n.data.length;
      else if(n===r.endContainer)acc+=Math.max(0,Math.min(n.data.length,r.endOffset));
    }
    return acc;
  }
  function editToRawOff(el,editOff){
    if(!el)return 0;
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,editAcc=0,rawAcc=0,target=Math.max(0,editOff||0);
    while((n=w.nextNode())){
      const len=n.data.length;
      if(isNonEditText(n)){rawAcc+=len;continue}
      if(editAcc+len>=target)return rawAcc+(target-editAcc);
      editAcc+=len;rawAcc+=len;
    }
    return rawAcc;
  }
  function getFwdRemovedSpans(edP,firstMcP){
    if(!edP||!firstMcP||!firstMcP.classList||!firstMcP.classList.contains('fwdp'))return null;
    const fwdEl=firstMcP.querySelector(':scope > span.fwd');
    if(!fwdEl)return null;
    const fwdText=fwdEl.textContent||'';
    if(!fwdText)return null;
    const w=document.createTreeWalker(edP,NodeFilter.SHOW_TEXT);let n,acc=0;
    while((n=w.nextNode())){
      if(isNonEditText(n))continue;
      if(n.data.trim()){
        const leadLen=(n.data.match(/^\s*/)||[''])[0].length;
        if(!n.data.startsWith(fwdText,leadLen))return null;
        const afterStart=leadLen+fwdText.length;
        const afterLen=(n.data.slice(afterStart).match(/^[ \t]+/)||[''])[0].length;
        return{base:acc,leadLen,afterStart,afterLen};
      }
      acc+=n.data.length;
    }
    return null;
  }
  function srcEditToRenderedEdit(edP,srcEditOff,firstMcP){
    const off=Math.max(0,srcEditOff||0);
    const info=getFwdRemovedSpans(edP,firstMcP);
    if(!info)return off;
    let d=0;
    if(off>info.base)d+=Math.min(info.leadLen,off-info.base);
    if(off>info.base+info.afterStart)d+=Math.min(info.afterLen,off-(info.base+info.afterStart));
    return Math.max(0,off-d);
  }
  function renderedPartOffsetToSrcEdit(srcP,parts,partIdx,offInPart){
    let renderedAcc=0;
    for(let j=0;j<partIdx;j++){
      renderedAcc+=editableLen(parts[j]);
      if(shouldInsertJoinSpace(parts[j],parts[j+1],parts[j].getAttribute('data-split-sp')))renderedAcc+=1;
    }
    renderedAcc+=Math.max(0,offInPart||0);
    const info=getFwdRemovedSpans(srcP,parts[0]);
    if(!info)return renderedAcc;
    let out=renderedAcc+info.leadLen;
    const postTokBoundary=info.base+(info.afterStart-info.leadLen);
    if(renderedAcc>postTokBoundary||(partIdx>0&&renderedAcc===postTokBoundary))out+=info.afterLen;
    return out;
  }
  function findPartForOffset(idx,off){
    const all=[...pages.querySelectorAll('.mc p[data-i]')].filter(x=>+x.dataset.i===idx);
    if(!all.length)return null;
    if(all.length===1)return{p:all[0],off:Math.max(0,off||0)};
    const target=Math.max(0,off||0);
    let cursor=0;
    for(let k=0;k<all.length;k++){
      if(k>0){
        const sp=shouldInsertJoinSpace(all[k-1],all[k],all[k-1].getAttribute('data-split-sp'))?1:0;
        cursor+=sp;
      }
      const pLen=editableLen(all[k]);
      if(k===all.length-1||target<=cursor+pLen){
        return{p:all[k],off:Math.max(0,Math.min(pLen,target-cursor))};
      }
      cursor+=pLen;
    }
    const last=all[all.length-1];
    return{p:last,off:editableLen(last)};
  }
  function deleteSrcRange(el,startOff,endOff){
    const loc=o=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,acc=0,last=null;while(n=w.nextNode()){last=n;if(acc+n.data.length>=o)return[n,Math.max(0,o-acc)];acc+=n.data.length}return last?[last,last.data.length]:[el,0]};
    const a=loc(startOff),b=loc(endOff),rg=document.createRange();
    try{rg.setStart(a[0],a[1]);rg.setEnd(b[0],b[1]);rg.deleteContents();return true}catch(e){return false}
  }
  const persist=()=>{try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(e){}};
  const nm=t=>(t||'').replace(/\s+/g,' ').trim();
  const clean2=h=>{h=h.replace(/\scontenteditable="[^"]*"/g,'');if(!/class="(fwd|rsh)|fwd-pre|fwd-main|data-auto=/.test(h))return h;const t=document.createElement('template');t.innerHTML=h;t.content.querySelectorAll('span.fwd-pre,span.fwd-main').forEach(x=>x.replaceWith(...x.childNodes));t.content.querySelectorAll('span.fwd,span.rsh,b[data-auto]').forEach(x=>{const isFwd=x.classList&&x.classList.contains('fwd');const nx=x.nextSibling;const needSp=isFwd&&nx&&!/^[\s\u00A0]/.test(nx.textContent||'')&&!(nx.nodeType===1&&(nx.nodeName==='SUP'||nx.nodeName==='BR'));if(needSp)x.after(document.createTextNode(' '));x.replaceWith(...x.childNodes)});return t.innerHTML};
  function stripCE(el){if(!el)return;el.removeAttribute('contenteditable');el.classList.remove('liveedit');el.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'))}
  function findSrc(p){const i=+p.dataset.i,kids=[...ed.children];
    if(kids[i]){const full=nm(paraParts(p).map(x=>x.textContent).join(''));
      if(full&&nm(kids[i].textContent)!==full){const nb=[kids[i-1],kids[i+1]].find(k=>k&&nm(k.textContent)===full);if(nb)return nb}
      return kids[i]}
    const t=nm(p.textContent);
    return kids.find(k=>nm(k.textContent)===t)||kids.find(k=>t&&nm(k.textContent).startsWith(t.slice(0,18)))||null}
  const textOff=(p,n,o)=>{const r=document.createRange();r.selectNodeContents(p);try{r.setEnd(n,o)}catch(e){}return rText(r).length};
  function setCaret(p,off){
    const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n,acc=0,last=null;
    const put=(node,o,after)=>{const r=document.createRange();if(after)r.setStartAfter(node);else r.setStart(node,o);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r)};
    while(n=w.nextNode()){if(n.parentElement&&n.parentElement.closest('[contenteditable="false"]'))continue;last=n;if(acc+n.data.length>=off){const sup=n.parentElement&&n.parentElement.closest('sup.fnref');if(sup)return put(sup,0,true);return put(n,off-acc)}acc+=n.data.length}
    if(last)put(last,last.data.length);else{const r=document.createRange();r.selectNodeContents(p);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r)}}
  function syncEdCaretFromCur(){
    if(!cur||!src)return;
    const g=getSelection();
    if(g.rangeCount&&cur.contains(g.anchorNode)){
      const r=g.getRangeAt(0);
      const baseOff=partBaseOffset(cur);
      if(!r.collapsed&&cur.contains(r.endContainer)){
        const so=baseOff+textOff(cur,r.startContainer,r.startOffset),eo=baseOff+textOff(cur,r.endContainer,r.endOffset);
        const loc=o=>{const w=document.createTreeWalker(src,NodeFilter.SHOW_TEXT);let n,acc=0,last=null;while(n=w.nextNode()){last=n;if(acc+n.data.length>=o)return[n,Math.max(0,o-acc)];acc+=n.data.length}return last?[last,last.data.length]:[src,0]};
        const a=loc(so),b=loc(eo),rg=document.createRange();
        try{rg.setStart(a[0],a[1]);rg.setEnd(b[0],b[1]);LASTR=rg.cloneRange();return}catch(e){}
      }
      const off=baseOff+textOff(cur,g.anchorNode,g.anchorOffset);
      const w=document.createTreeWalker(src,NodeFilter.SHOW_TEXT);let n,acc=0,last=null,pt=null;
      while(n=w.nextNode()){last=n;if(acc+n.data.length>=off){pt=[n,Math.max(0,off-acc)];break}acc+=n.data.length}
      if(!pt)pt=last?[last,last.data.length]:[src,0];
      const rg=document.createRange();try{rg.setStart(pt[0],pt[1]);rg.collapse(true);LASTR=rg.cloneRange();return}catch(e){}
    }
    if(!LASTR||!ed.contains(LASTR.commonAncestorContainer)){
      const rg=document.createRange();try{rg.selectNodeContents(src);rg.collapse(true);LASTR=rg.cloneRange()}catch(e){}
    }
  }
  window._flushLiveEdit=function(){
    clearTimeout(LT);
    if(cur){if(undone)save();else syncEdCaretFromCur();stripCE(cur);cur=null;src=null;undone=false}
    _dirtyAfterEdit=false;
  };
  window._cancelCvEdit=function(){if(cvCur){stripCE(cvCur);cvCur=null;cvUndone=false}CV_EL=null;CV_RANGE=null};
  function beginCv(el,off,x,y){
    if(!el)return false;
    if(off==null){off=0;try{const cr=document.caretRangeFromPoint(x,y);if(cr&&el.contains(cr.startContainer))off=textOff(el,cr.startContainer,cr.startOffset)}catch(e){}}
    finish(true);finishCv(true);
    cvCur=el;cvUndone=false;CV_EL=el;
    if(el.dataset.cv==='hdr'){
      const bn=[S.l1,S.l2].map(s=>(s||'').trim()).filter(Boolean).join(' ');
      if(bn&&el.textContent.trim()!==bn)el.textContent=bn;
    }else if(el.dataset.cv==='fna'||el.dataset.cv==='fnb'){
      const idx0=el.dataset.cvIdx||'';
      const raw=(el.dataset.cv==='fna'?(S.fns&&S.fns[idx0]):(S.fnb&&S.fnb[idx0]))||'';
      const fnnoEl=el.querySelector('.fnno');
      if(fnnoEl&&off>0)off=Math.max(0,off-(fnnoEl.textContent||'').length);
      if(typeof window.fnValueToParagraphs==='function'){
        const paras=window.fnValueToParagraphs(raw);
        const frag=document.createDocumentFragment();
        if(fnnoEl){fnnoEl.setAttribute('contenteditable','false');frag.appendChild(fnnoEl);}
        if(!paras.length){
          const d=document.createElement('div');d.className='fn-p fn-p-inline0';d.innerHTML='<br>';frag.appendChild(d);
        }else{
          paras.forEach((p,pi)=>{
            const d=document.createElement('div');
            const isHead=!!(p.cls==='fh1'||p.cls==='fh2'||p.cls==='fh3');
            const inline0=pi===0&&!isHead&&p.align!=='center'&&p.align!=='left'&&!p.mt&&!p.mb;
            d.className='fn-p'+(p.cls?' '+p.cls:'')+(inline0?' fn-p-inline0':'');
            if(p.align){d.setAttribute('data-al',p.align);d.style.textAlign=p.align;}
            if(p.mt){d.setAttribute('data-mt',p.mt);d.style.marginTop=p.mt+'pt';}
            if(p.mb){d.setAttribute('data-mb',p.mb);d.style.marginBottom=p.mb+'pt';}
            if(p.lh){d.setAttribute('data-lh',p.lh);d.style.lineHeight=p.lh+'pt';}
            if(p.z){d.setAttribute('data-z',p.z);d.style.fontSize=p.z+'pt';}
            d.innerHTML=p.html||'<br>';
            frag.appendChild(d);
          });
        }
        el.innerHTML='';
        el.appendChild(frag);
      }else{
        el.innerHTML=raw?esc(raw).replace(/\n/g,'<br>'):'<br>';
      }
    }
    el.removeAttribute('data-empty');
    if(!el.textContent.trim()&&!el.querySelector('br'))el.innerHTML='<br>';
    el.classList.add('liveedit');el.contentEditable='true';el.focus({preventScroll:true});
    setCaret(el,off);
    const g=getSelection();if(g.rangeCount)CV_RANGE=g.getRangeAt(0).cloneRange();
    if((el.dataset.cv==='fna'||el.dataset.cv==='fnb')&&typeof window._setActivePageFnCaret==='function')window._setActivePageFnCaret(el);
    syncCT();mark();return true}
  function saveCv(){
    if(!cvCur)return;
    if(!cvUndone){commit();cvUndone=true}
    const k=cvCur.dataset.cv,idx=+(cvCur.dataset.cvIdx||0);
    cvSetLine(k,idx,cvCur.innerHTML);
    if(!cvCur.textContent.trim())cvCur.setAttribute('data-empty','1');else cvCur.removeAttribute('data-empty');
    if(k==='hdr'||k==='c1'||k==='c2'){
      const bn=[S.l1,S.l2].map(s=>(s||'').trim()).filter(Boolean).join(' ');
      pages.querySelectorAll('.rh [data-cv="hdr"]').forEach(x=>{if(x!==cvCur)x.textContent=bn});
      if(k==='hdr'){
        pages.querySelectorAll('[data-cv="c1"]').forEach(x=>{if(x!==cvCur)x.textContent=S.c1||''});
        pages.querySelectorAll('[data-cv="c2"]').forEach(x=>{if(x!==cvCur)x.textContent=S.c2||''});
      }
      fitCover();
    }else{
      fitCover(cvCur.closest('.page'));
    }
    persist();
  }
  function finishCv(quiet){
    if(!cvCur)return;const had=cvUndone;
    stripCE(cvCur);
    if(!cvCur.textContent.trim()){cvCur.innerHTML='';cvCur.setAttribute('data-empty','1')}
    cvCur=null;cvUndone=false;
    if(had&&!quiet){commit();render();persist()}}
  let _pendOps=null,_reopenTmr=null;
  document.addEventListener('keydown',e=>{
    if(_pendOps===null||!e.isTrusted)return;
    const t=e.target;
    if(t&&t.closest&&t.closest('input,textarea,select,#ed,[data-pf],[data-hk],table.bk-tbl'))return;
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key&&e.key.length===1){e.preventDefault();e.stopImmediatePropagation();_pendOps.push({t:'ch',v:e.key});return}
    if(e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();_pendOps.push({t:'bs'});return}
    if(e.key==='Delete'){e.preventDefault();e.stopImmediatePropagation();_pendOps.push({t:'del'});return}
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();_pendOps.push({t:'enter'});return}
  },true);
  document.addEventListener('pointerdown',()=>{if(_pendOps!==null){clearTimeout(_reopenTmr);_reopenTmr=null;_pendOps=null}},true);
  function flushPendOps(isCv){
    const ops=_pendOps;_pendOps=null;
    if(!ops||!ops.length)return;
    let txt='';
    const flushTxt=()=>{if(!txt)return;try{document.execCommand('insertText',false,txt)}catch(e){}txt=''};
    for(let i=0;i<ops.length;i++){
      const op=ops[i];
      if(op.t==='ch'){txt+=op.v}
      else if(op.t==='bs'){if(txt.length){txt=txt.slice(0,-1)}else{flushTxt();try{document.execCommand('delete',false)}catch(e){}}}
      else if(op.t==='del'){flushTxt();try{document.execCommand('forwardDelete',false)}catch(e){}}
      else if(op.t==='enter'){
        flushTxt();
        const tgt=isCv?cvCur:cur;
        if(tgt){
          const rest=ops.slice(i+1);
          if(rest.length)_pendOps=rest;
          tgt.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
          return;
        }
      }
    }
    flushTxt();
    if(isCv){if(cvCur)saveCv()}else{if(cur)save()}
  }
  function reopenCv(k,idx,off){
    if(_pendOps===null)_pendOps=[];
    clearTimeout(_reopenTmr);
    _reopenTmr=setTimeout(()=>{
      _reopenTmr=null;
      const q=pages.querySelector(`[data-cv="${k}"][data-cv-idx="${idx}"]`)||pages.querySelector(`[data-cv="${k}"]`);
      if(q){beginCv(q,off);flushPendOps(true)}else{_pendOps=null}
    },16)}
  window._reopenFnCv=function(k,idx,editOff,syncImmediate){
    const doOpen=()=>{
      const q=pages.querySelector(`[data-cv="${k}"][data-cv-idx="${idx}"]`);
      if(!q)return false;
      const fnnoEl=q.querySelector('.fnno');
      const fnnoLen=fnnoEl?(fnnoEl.textContent||'').length:0;
      const adjOff=(editOff>0)?(editOff+fnnoLen):0;
      return beginCv(q,adjOff);
    };
    if(syncImmediate)return doOpen();
    if(_pendOps===null)_pendOps=[];
    clearTimeout(_reopenTmr);
    _reopenTmr=setTimeout(()=>{_reopenTmr=null;if(doOpen())flushPendOps(true);else _pendOps=null},16);
  };
  function begin(p,off,x,y){
    const s=findSrc(p);if(!s)return false;
    if(off==null){off=0;try{const cr=document.caretRangeFromPoint(x,y);if(cr&&p.contains(cr.startContainer))off=textOff(p,cr.startContainer,cr.startOffset)}catch(e){}}
    finish(true);finishCv(true);
    pages.querySelectorAll('.empty-cta').forEach(el=>el.remove());
    cur=p;src=s;undone=false;CV_EL=null;CV_RANGE=null;
    p.querySelectorAll('sup.fnref').forEach(e=>e.setAttribute('contenteditable','false'));
    p.classList.add('liveedit');p.contentEditable='true';p.focus({preventScroll:true});setCaret(p,off);syncEdCaretFromCur();syncCT();mark();return true}
  function save(){if(cur&&src){if(!undone){commit();undone=true}src.innerHTML=assemblePara(cur).html;try{if(typeof window.renumberFootnotesByOrder==='function')window.renumberFootnotesByOrder(true)}catch(e){}syncEdCaretFromCur()}}
  function finish(quiet){
    clearTimeout(LT);
    if(!cur){
      if(_dirtyAfterEdit&&!quiet){_dirtyAfterEdit=false;try{if(typeof window.renumberFootnotesByOrder==='function')window.renumberFootnotesByOrder(true)}catch(e){}renderKeepScroll();persist()}
      return;
    }
    const had=undone||_dirtyAfterEdit;
    if(undone)save();else syncEdCaretFromCur();
    stripCE(cur);cur=null;src=null;undone=false;_dirtyAfterEdit=false;
    if(had&&!quiet){try{if(typeof window.renumberFootnotesByOrder==='function')window.renumberFootnotesByOrder(true)}catch(e){}renderKeepScroll();persist()}}
  function findVisibleMcP(idx){
    const all=[...pages.querySelectorAll('.mc p')].filter(x=>+x.dataset.i===idx);
    if(all.length<=1)return all[0]||null;
    for(const x of all){const cl=x.closest('.clip');if(!cl)continue;const cr=cl.getBoundingClientRect(),xr=x.getBoundingClientRect();if(xr.right>cr.left+4&&xr.left<cr.right-4)return x}
    return all[0]}
  function reopen(idx,off){
    if(_pendOps===null)_pendOps=[];
    clearTimeout(_reopenTmr);
    _reopenTmr=setTimeout(()=>{
      _reopenTmr=null;
      const hit=typeof findPartForOffset==='function'?findPartForOffset(idx,off):{p:findVisibleMcP(idx),off:off||0};
      if(hit&&hit.p){begin(hit.p,hit.off);flushPendOps(false)}else{_pendOps=null}
    },16)}
  function reopenFromSrcEdit(idx,srcEditOff){
    if(_pendOps===null)_pendOps=[];
    clearTimeout(_reopenTmr);
    _reopenTmr=setTimeout(()=>{
      _reopenTmr=null;
      const firstMcP=pages.querySelector(`.mc p[data-i="${idx}"]`);
      const edP=ed.children[idx];
      const renOff=srcEditToRenderedEdit(edP,srcEditOff,firstMcP);
      const hit=findPartForOffset(idx,renOff);
      if(hit&&hit.p){begin(hit.p,hit.off);flushPendOps(false)}else{_pendOps=null}
    },16)}
  window._reopenPara=reopen;
  // לפני תחילת גרירה מחוץ לפסקה הפעילה: מסירים contentEditable מפסקה פעילה כדי שהדפדפן יאפשר לסמן כמה פסקאות יחד בחופשיות
  pages.addEventListener('mousedown',e=>{
    if(e.button!==0)return;
    if(e.target.closest&&e.target.closest('[data-del-div]')){e.preventDefault();e.stopPropagation();return}
    const inMc=e.target.closest&&e.target.closest('.mc');
    if(inMc&&cur&&!cur.contains(e.target)){
      const had=undone;
      if(had){save();_dirtyAfterEdit=true}else syncEdCaretFromCur();
      stripCE(cur);cur=null;src=null;undone=false;
      if(had)persist();
    }
  },true);
  pages.addEventListener('mousemove',e=>{
    if(e.buttons===1&&cur&&!cur.contains(e.target)){
      const had=undone;
      if(had){save();_dirtyAfterEdit=true}else syncEdCaretFromCur();
      stripCE(cur);cur=null;src=null;undone=false;
      if(had)persist();
    }
  },true);
  pages.addEventListener('mouseup',()=>{if(cur){syncEdCaretFromCur();syncCT();mark()}else if(cvCur){if((cvCur.dataset.cv==='fna'||cvCur.dataset.cv==='fnb')&&typeof window._setActivePageFnCaret==='function')window._setActivePageFnCaret(cvCur);syncCT();mark()}});
  pages.addEventListener('keyup',()=>{if(cur){syncEdCaretFromCur();syncCT();mark()}else if(cvCur){if((cvCur.dataset.cv==='fna'||cvCur.dataset.cv==='fnb')&&typeof window._setActivePageFnCaret==='function')window._setActivePageFnCaret(cvCur);syncCT();mark()}});
  pages.addEventListener('click',e=>{
    if(e.target.closest&&e.target.closest('table.bk-tbl'))return;
    const delDivBtn=e.target.closest&&e.target.closest('[data-del-div]');
    if(delDivBtn&&pages.contains(delDivBtn)){e.preventDefault();e.stopPropagation();const dIdx=+delDivBtn.dataset.delDiv,ord=[...pages.querySelectorAll('[data-del-div]')].indexOf(delDivBtn);if(cvCur){stripCE(cvCur);cvCur=null;cvUndone=false}CV_EL=null;CV_RANGE=null;if(window._deleteDivByIdx)window._deleteDivByIdx(dIdx,ord);return}
    const cvEl=e.target.closest&&e.target.closest('[data-cv]');
    if(cvEl&&pages.contains(cvEl)){
      if(_dirtyAfterEdit){_dirtyAfterEdit=false;renderKeepScroll();persist()}
      if(cvEl===cvCur){const g=getSelection();if(g.rangeCount)CV_RANGE=g.getRangeAt(0).cloneRange();if((cvEl.dataset.cv==='fna'||cvEl.dataset.cv==='fnb')&&typeof window._setActivePageFnCaret==='function')window._setActivePageFnCaret(cvEl);syncCT();mark();return}
      if(getSelection&&rText(getSelection().rangeCount?getSelection().getRangeAt(0):null).length>0&&!getSelection().isCollapsed)return;
      beginCv(cvEl,null,e.clientX,e.clientY);return}
    const p=e.target.closest&&e.target.closest('.mc p');
    if(!p||!pages.contains(p)){
      if(_dirtyAfterEdit){_dirtyAfterEdit=false;renderKeepScroll();persist()}
      return;
    }
    if(p===cur){syncEdCaretFromCur();syncCT();mark();return}
    if(getSelection&&rText(getSelection().rangeCount?getSelection().getRangeAt(0):null).length>0&&!getSelection().isCollapsed)return;
    if(cvCur)finishCv();
    const needRepag=(!!cur&&undone)||_dirtyAfterEdit;
    if(needRepag){
      const x=e.clientX,y=e.clientY;
      finish();
      const el=document.elementFromPoint(x,y);
      const q=(el&&el.closest&&el.closest('.mc p'))||(pages.contains(p)?p:null);
      if(q)begin(q,null,x,y);
      return;
    }
    begin(p,null,e.clientX,e.clientY)});
  let LT;
  pages.addEventListener('input',e=>{
    if(cvCur&&(e.target===cvCur||cvCur.contains(e.target))){saveCv();return}
    if(cur&&(e.target===cur||cur.contains(e.target))){save();clearTimeout(LT);if(e.isComposing)return;
    LT=setTimeout(()=>{persist()},600)}});
  pages.addEventListener('paste',e=>{
    if(!cur&&!cvCur)return;e.preventDefault();
    const dt=e.clipboardData||window.clipboardData;
    if(cvCur&&(cvCur.dataset.cv==='fna'||cvCur.dataset.cv==='fnb')&&typeof window.sanitizeFnRichHtml==='function'){
      const htmlP=dt?dt.getData('text/html'):'';
      const txtP=dt?dt.getData('text/plain'):'';
      let ins=htmlP?window.sanitizeFnRichHtml(htmlP):'';
      if(!ins&&txtP){
        const u=typeof window._unescapeFnHtmlTags==='function'?window._unescapeFnHtmlTags(txtP):txtP;
        if(/<(?:p|b|i|u|small|br|span|div|strong|em)\b/i.test(u)){
          ins=window.sanitizeFnRichHtml(/<(?:p|div)\b/i.test(u)?u:u.replace(/\r\n?/g,'\n').split(/\n+/).map(l=>'<p>'+l+'</p>').join(''));
        }
      }
      if(ins){
        const tp=document.createElement('template');tp.innerHTML=ins;
        const ps=[...tp.content.querySelectorAll('p')];
        const sel=getSelection(),r=sel&&sel.rangeCount?sel.getRangeAt(0):null;
        if(r&&cvCur.contains(r.startContainer)){
          if(ps.length===1){
            r.deleteContents();
            const fr=document.createDocumentFragment();
            while(ps[0].firstChild)fr.appendChild(ps[0].firstChild);
            r.insertNode(fr);r.collapse(false);sel.removeAllRanges();sel.addRange(r);
            saveCv();return;
          }else if(ps.length>1){
            r.deleteContents();
            const anc=r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentElement;
            const curP=anc&&anc.closest?anc.closest('.fn-p'):null;
            if(curP&&cvCur.contains(curP)){
              let ref=curP;
              const fr0=document.createDocumentFragment();
              while(ps[0].firstChild)fr0.appendChild(ps[0].firstChild);
              r.insertNode(fr0);
              for(let i=1;i<ps.length;i++){
                const np=document.createElement('div');
                np.className='fn-p'+(ps[i].className?' '+ps[i].className:'');
                const al=ps[i].getAttribute('data-al');if(al){np.setAttribute('data-al',al);np.style.textAlign=al;}
                const mt=ps[i].getAttribute('data-mt');if(mt){np.setAttribute('data-mt',mt);np.style.marginTop=mt+'pt';}
                const mb=ps[i].getAttribute('data-mb');if(mb){np.setAttribute('data-mb',mb);np.style.marginBottom=mb+'pt';}
                const lh=ps[i].getAttribute('data-lh');if(lh){np.setAttribute('data-lh',lh);np.style.lineHeight=lh+'pt';}
                const pz=ps[i].getAttribute('data-z');if(pz){np.setAttribute('data-z',pz);np.style.fontSize=pz+'pt';}
                np.innerHTML=ps[i].innerHTML||'<br>';
                ref.after(np);ref=np;
              }
              saveCv();return;
            }
          }
        }
      }
    }
    const t=dt?dt.getData('text/plain'):'';document.execCommand('insertText',false,t)});
  pages.addEventListener('focusout',e=>{
    const rel=e.relatedTarget;
    if(rel&&rel.closest&&rel.closest('#topbar,#tb,#fnEditorPreview,#fnRichToolbar,#v25ParaFmtDlg'))return;
    if(cvCur&&!(rel&&cvCur.contains(rel)))setTimeout(()=>{const a=document.activeElement;if(cvCur&&a!==cvCur&&!(a&&a.closest&&a.closest('#topbar,#tb,#fnEditorPreview,#fnRichToolbar,#v25ParaFmtDlg')))finishCv()},30);
    if(cur&&!(rel&&cur.contains(rel)))setTimeout(()=>{const a=document.activeElement;if(cur&&a!==cur&&!(a&&a.closest&&a.closest('#topbar,#tb,#fnEditorPreview,#fnRichToolbar,#v25ParaFmtDlg')))finish()},30)});
  pages.addEventListener('keydown',e=>{
    if(cvCur){
      if(e.key==='Escape'){e.preventDefault();finishCv();return}
      const sel=getSelection();if(!sel.rangeCount)return;const r=sel.getRangeAt(0);
      const k=cvCur.dataset.cv,idx=+(cvCur.dataset.cvIdx||0),isCz=/^cz(_\d+)?$/.test(k),isDt=/^dt(_\d+)?$/.test(k),isMulti=k==='cs'||k==='ca'||k==='ce'||k==='cr'||isCz;
      const pgScope=cvCur.closest('.page')||pages;
      const allCv=[...pgScope.querySelectorAll('[data-cv]')];
      const curPos=allCv.indexOf(cvCur);
      if(e.key==='ArrowDown'&&curPos>=0&&curPos<allCv.length-1){e.preventDefault();saveCv();beginCv(allCv[curPos+1],0);return}
      if(e.key==='ArrowUp'&&curPos>0){e.preventDefault();saveCv();beginCv(allCv[curPos-1],allCv[curPos-1].textContent.length);return}
      if(e.key==='Enter'&&!e.ctrlKey&&(k==='fna'||k==='fnb')){e.preventDefault();if(!r.collapsed)r.deleteContents();const ancEl=r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentElement;const curP=ancEl&&ancEl.closest?ancEl.closest('.fn-p'):null;if(curP&&cvCur.contains(curP)){const tailR=document.createRange();tailR.setStart(r.startContainer,r.startOffset);tailR.setEnd(curP,curP.childNodes.length);const frag=tailR.extractContents();const np=document.createElement('div');np.className='fn-p';np.appendChild(frag);if(!np.textContent&&!np.querySelector('br'))np.appendChild(document.createTextNode('\u200B'));const hostGrp=curP.parentElement&&curP.parentElement.classList&&curP.parentElement.classList.contains('fn-keep-group')?curP.parentElement:curP;hostGrp.after(np);const nr=document.createRange();nr.setStart(np,0);nr.collapse(true);sel.removeAllRanges();sel.addRange(nr)}else{const np=document.createElement('div');np.className='fn-p';np.appendChild(document.createTextNode('\u200B'));cvCur.appendChild(np);const nr=document.createRange();nr.setStart(np,0);nr.collapse(true);sel.removeAllRanges();sel.addRange(nr)}saveCv();return}
      if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey){
        e.preventDefault();
        if(k==='hdr'||k==='toct'||k==='div'){saveCv();finishCv();return}
        if(!r.collapsed)r.deleteContents();
        const tail=document.createRange();tail.setStart(r.startContainer,r.startOffset);tail.setEnd(cvCur,cvCur.childNodes.length);
        const frag=tail.extractContents(),tmp=document.createElement('div');tmp.append(frag);
        const headH=sanitizeCvLine(cvCur.innerHTML),tailH=sanitizeCvLine(tmp.innerHTML);
        commit();cvUndone=false;stripCE(cvCur);cvCur=null;
        if(isMulti){
          syncCvRichFromPlain();const arr=[...cvGetLines(k)];
          const isBlk=(k==='cr'||isCz);
          if(isBlk&&!plainOfHtml(headH).trim()&&!plainOfHtml(tailH).trim()){
            arr.splice(idx,1,'','\u200B');
          }else{
            arr.splice(idx,1,headH||(isBlk?'\u200B':''),tailH||(isBlk?'\u200B':''));
          }
          S.cvRich[k]=arr;S[k]=arr.map(plainOfHtml).join('\n');S.cvPlain[k]=S[k];cvSyncInputs();
          commit();render();persist();reopenCv(k,idx+1,0);return}
        if(k==='c1'){
          cvSetLine('c1',0,headH);
          if(tailH.trim()){const c2H=cvGetHtml('c2');cvSetLine('c2',0,c2H?tailH+' '+c2H:tailH)}
          commit();render();persist();reopenCv('c2',0,0);return}
        if(k==='c2'){
          cvSetLine('c2',0,headH);
          if(tailH.trim()){syncCvRichFromPlain();const arr=[...cvGetLines('cs')];if(!plainOfHtml(arr[0]).trim())arr[0]=tailH;else arr.unshift(tailH);S.cvRich.cs=arr;S.cs=arr.map(plainOfHtml).join('\n');S.cvPlain.cs=S.cs;cvSyncInputs()}
          commit();render();persist();reopenCv('cs',0,0);return}
        if(isDt){
          cvSetLine(k,0,headH);
          const czK=k==='dt'?'cz':'cz_'+k.slice(3);
          commit();render();persist();reopenCv(czK,0,0);return}
        render();persist();return}
      if((e.key==='Backspace'||e.key==='Delete')&&r.collapsed){
        const off=textOff(cvCur,r.startContainer,r.startOffset),len=cvCur.textContent.replace(/\u200B/g,'').length;
        if(k==='div'&&len===0){e.preventDefault();const dIdx=idx,ord=[...pages.querySelectorAll('[data-del-div]')].findIndex(b=>+b.dataset.delDiv===dIdx);uiConfirm('למחוק את עמוד שער החלק הריק הזה?').then(ok=>{if(!ok)return;if(cvCur){stripCE(cvCur);cvCur=null;cvUndone=false}CV_EL=null;CV_RANGE=null;if(window._deleteDivByIdx)window._deleteDivByIdx(dIdx,ord)});return}
        if(e.key==='Backspace'&&off===0){
          if(isMulti&&idx>0){
            e.preventDefault();commit();syncCvRichFromPlain();const arr=[...cvGetLines(k)];
            let pIdx=idx-1,curIdx=idx;
            if((k==='cr'||isCz)&&arr[pIdx]===''&&pIdx>0){arr.splice(pIdx,1);curIdx--;pIdx--}
            const prevLen=plainOfHtml(arr[pIdx]).length,curH=sanitizeCvLine(cvCur.innerHTML);
            arr[pIdx]=((arr[pIdx]||'').replace(/\u200B/g,''))+curH;arr.splice(curIdx,1);
            S.cvRich[k]=arr;S[k]=arr.map(plainOfHtml).join('\n');S.cvPlain[k]=S[k];cvSyncInputs();
            stripCE(cvCur);cvCur=null;cvUndone=false;commit();render();persist();reopenCv(k,pIdx,prevLen);return}
          if(curPos>0){e.preventDefault();saveCv();beginCv(allCv[curPos-1],allCv[curPos-1].textContent.length);return}
        }
        if(e.key==='Delete'&&off>=len){
          if(isMulti){
            syncCvRichFromPlain();const arr=[...cvGetLines(k)];
            if(idx<arr.length-1){
              e.preventDefault();commit();const curH=sanitizeCvLine(cvCur.innerHTML);
              let nIdx=idx+1;
              if((k==='cr'||isCz)&&arr[nIdx]===''&&nIdx<arr.length-1){arr.splice(nIdx,1)}
              arr[idx]=curH+((arr[nIdx]||'').replace(/\u200B/g,''));arr.splice(nIdx,1);
              S.cvRich[k]=arr;S[k]=arr.map(plainOfHtml).join('\n');S.cvPlain[k]=S[k];cvSyncInputs();
              stripCE(cvCur);cvCur=null;cvUndone=false;commit();render();persist();reopenCv(k,idx,len);return}}
          if(curPos>=0&&curPos<allCv.length-1){e.preventDefault();saveCv();beginCv(allCv[curPos+1],0);return}
        }
      }
      return}
    if(!cur)return;
    if(e.key==='Escape'){e.preventDefault();finish();return}
    const sel=getSelection();if(!sel.rangeCount)return;const r=sel.getRangeAt(0);
    if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey){
      e.preventDefault();if(!r.collapsed)r.deleteContents();
      if(cur.classList.contains('s-ol')&&!(cur.textContent||'').replace(/\u200B/g,'').trim()&&paraParts(cur).length<=1){
        commit();src.classList.remove('s-ol');src.classList.add('s-body');['data-ol-fmt','data-ol-n','data-ol-lvl','data-ol-start','data-ol-cont'].forEach(a=>src.removeAttribute(a));
        const idx=[...ed.children].indexOf(src);stripCE(cur);cur=null;src=null;undone=false;_dirtyAfterEdit=false;renderKeepScroll();persist();reopen(idx,0);return}
      const parts=paraParts(cur),k=Math.max(0,parts.indexOf(cur));
      const tail=document.createRange();tail.setStart(r.startContainer,r.startOffset);tail.setEnd(cur,cur.childNodes.length);
      const frag=tail.extractContents(),tmpTail=document.createElement('div');tmpTail.append(frag);
      commit();undone=true;
      const headSpecs=parts.slice(0,k).map(el=>({html:el.innerHTML,splitSp:el.getAttribute('data-split-sp')}));
      headSpecs.push({html:cur.innerHTML,splitSp:null});
      const tailSpecs=[{html:tmpTail.innerHTML,splitSp:cur.getAttribute('data-split-sp')}].concat(
        parts.slice(k+1).map(el=>({html:el.innerHTML,splitSp:el.getAttribute('data-split-sp')}))
      );
      const np=src.cloneNode(false);np.classList.remove('ni','fd','nfd');
      ['data-ol-start','data-ol-cont','data-ol-n'].forEach(a=>np.removeAttribute(a));
      np.innerHTML=joinPartsHtml(tailSpecs).html;
      np.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'));
      src.innerHTML=joinPartsHtml(headSpecs).html;
      src.after(np);if(window.renumberListsV25)window.renumberListsV25(ed);const idx=[...ed.children].indexOf(np);
      stripCE(cur);cur=null;src=null;undone=false;_dirtyAfterEdit=false;renderKeepScroll();persist();reopen(idx,0);return}
    if((e.key==='Backspace'||e.key==='Delete')&&r.collapsed){
      const off=editableTextOff(cur,r.startContainer,r.startOffset),len=editableLen(cur);
      const parts=paraParts(cur),k=Math.max(0,parts.indexOf(cur));
      if(e.key==='Backspace'&&off===0){
        if(k===0&&cur.classList.contains('s-ol')){
          e.preventDefault();commit();src.classList.remove('s-ol');src.classList.add('s-body');['data-ol-fmt','data-ol-n','data-ol-lvl','data-ol-start','data-ol-cont'].forEach(a=>src.removeAttribute(a));
          if(window.renumberListsV25)window.renumberListsV25(ed);const idx=[...ed.children].indexOf(src);stripCE(cur);cur=null;src=null;undone=false;_dirtyAfterEdit=false;renderKeepScroll();persist();reopen(idx,0);return}
        if(k>0){
          const srcEditBase=renderedPartOffsetToSrcEdit(src,parts,k,0);
          if(srcEditBase>0){
            e.preventDefault();save();
            const rawEnd=editToRawOff(src,srcEditBase),rawStart=editToRawOff(src,srcEditBase-1);
            deleteSrcRange(src,rawStart,rawEnd);
            const idx=[...ed.children].indexOf(src);
            stripCE(cur);cur=null;src=null;undone=false;_dirtyAfterEdit=false;renderKeepScroll();persist();reopenFromSrcEdit(idx,Math.max(0,srcEditBase-1));return;
          }
        }
        const prev=src.previousElementSibling;if(!prev)return;e.preventDefault();commit();
        const fullHtml=assemblePara(cur).html;
        prev.innerHTML=prev.innerHTML.replace(/<br>$/,'');
        const prevEditOff=editableLen(prev);
        prev.innerHTML=prev.innerHTML+(fullHtml==='<br>'?'':fullHtml);src.remove();
        const idx=[...ed.children].indexOf(prev);stripCE(cur);cur=null;src=null;undone=false;_dirtyAfterEdit=false;renderKeepScroll();persist();reopenFromSrcEdit(idx,prevEditOff);return}
      if(e.key==='Delete'&&off>=len){
        if(k<parts.length-1){
          const srcEditPos=renderedPartOffsetToSrcEdit(src,parts,k,len);
          e.preventDefault();save();
          const rawStart=editToRawOff(src,srcEditPos),rawEnd=editToRawOff(src,srcEditPos+1);
          deleteSrcRange(src,rawStart,rawEnd);
          const idx=[...ed.children].indexOf(src);
          stripCE(cur);cur=null;src=null;undone=false;_dirtyAfterEdit=false;renderKeepScroll();persist();reopenFromSrcEdit(idx,srcEditPos);return;
        }
        const nx=src.nextElementSibling;if(!nx)return;e.preventDefault();commit();
        const res=assemblePara(cur);
        src.innerHTML=(res.html==='<br>'?'':res.html).replace(/<br>$/,'');
        const keepEditOff=editableLen(src);
        src.innerHTML=src.innerHTML+nx.innerHTML;nx.remove();
        const idx=[...ed.children].indexOf(src);stripCE(cur);cur=null;src=null;undone=false;_dirtyAfterEdit=false;renderKeepScroll();persist();reopenFromSrcEdit(idx,keepEditOff);return}}});
  const zb=$('zbar');if(zb){const h=document.createElement('span');h.style.cssText='color:var(--mut);font-size:.8rem';h.textContent='אפשר לערוך ישירות בעמוד, בשער ובראש העמוד: לוחצים על הטקסט ומקלידים';zb.insertBefore(h,zb.firstChild)}
})();
// ---- סימון בתוך העמוד: תרגום לטקסט המקורי (עיצוב מהסרט, סימון מרובה פסקאות ומחיקה חוצת פסקאות)
(function(){
  const PG=$('pages');
  const pOf=n=>{const e=n&&(n.nodeType===1?n:n.parentElement);return e&&e.closest?e.closest('.mc p'):null};
  const cvOf=n=>{const e=n&&(n.nodeType===1?n:n.parentElement);return e&&e.closest?e.closest('#pages [data-cv]'):null};
  function selInPages(){const g=getSelection();if(!g.rangeCount)return null;const r=g.getRangeAt(0);
    if(!PG.contains(r.startContainer)||!PG.contains(r.endContainer))return null;return r}
  function endPt(node,off,isEnd){
    const p=pOf(node);
    if(p){const i=+p.dataset.i;if(!(i>=0))return null;
      const rr=document.createRange();rr.selectNodeContents(p);try{rr.setEnd(node,off)}catch(e){return null}
      const base=window._partBaseOffset?window._partBaseOffset(p):0;
      return{i,off:base+rText(rr).length}}
    if(node&&node.nodeType===1){
      const kids=node.childNodes;
      if(!isEnd){
        for(let k=off;k<kids.length;k++){const q=kids[k].nodeType===1?(kids[k].matches&&kids[k].matches('.mc p[data-i]')?kids[k]:kids[k].querySelector&&kids[k].querySelector('.mc p[data-i]')):null;if(q)return{i:+q.dataset.i,off:0}}
      }else{
        for(let k=Math.min(off,kids.length)-1;k>=0;k--){const q=kids[k].nodeType===1?(kids[k].matches&&kids[k].matches('.mc p[data-i]')?kids[k]:kids[k].querySelector&&[...kids[k].querySelectorAll('.mc p[data-i]')].pop()):null;if(q)return{i:+q.dataset.i,off:q.textContent.length}}
      }
    }
    return null}
  function srcPt(i,off){const el=ed.children[i];if(!el)return null;
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,acc=0,last=null;
    while(n=w.nextNode()){last=n;if(acc+n.data.length>=off)return[n,Math.max(0,off-acc)];acc+=n.data.length}
    return last?[last,last.data.length]:[el,0]}
  function mapSel(doFocus){
    const r=selInPages();if(!r)return false;
    if(cvOf(r.startContainer)||cvOf(r.endContainer))return false;
    let a=endPt(r.startContainer,r.startOffset,false),b=endPt(r.endContainer,r.endOffset,true);
    if((!a||!b)&&!r.collapsed){
      const hit=[...PG.querySelectorAll('.mc p[data-i]')].filter(p=>r.intersectsNode(p));
      if(hit.length){
        if(!a)a={i:+hit[0].dataset.i,off:0};
        if(!b){const lp=hit[hit.length-1];b={i:+lp.dataset.i,off:lp.textContent.length}}
      }
    }
    if(!a||!b)return false;
    let ai=a.i,ao=a.off,bi=b.i,bo=b.off;
    if(!r.collapsed&&ai===bi){
      const t=rText(r),kids=[...ed.children];let el=kids[ai];
      if(t.trim()){
        if(!el||!el.textContent.includes(t)){const k=kids.findIndex(x=>x.textContent.includes(t));if(k>=0){ai=bi=k;el=kids[k]}}
        if(el){
          const tx=el.textContent;
          if(tx.slice(ao,ao+t.length)!==t){let best=-1,from=0,x;while((x=tx.indexOf(t,from))>=0){if(best<0||Math.abs(x-ao)<Math.abs(best-ao))best=x;from=x+1}
            if(best>=0)ao=best}
          bo=Math.min(tx.length,ao+t.length)}}}
    if(ai>bi||(ai===bi&&ao>bo)){[ai,bi]=[bi,ai];[ao,bo]=[bo,ao]}
    const s=srcPt(ai,ao),e=srcPt(bi,bo);if(!s||!e)return false;
    const rg=document.createRange();try{rg.setStart(s[0],s[1]);rg.setEnd(e[0],e[1])}catch(x){return false}
    LASTR=rg.cloneRange();
    if(doFocus!==false){ed.focus({preventScroll:true});const g=getSelection();g.removeAllRanges();g.addRange(rg)}
    return true}
  window._mapSel=mapSel;
  const pfHkOf=n=>{const e=n&&(n.nodeType===1?n:n.parentElement);return e&&e.closest?e.closest('[data-pf],[data-hk]'):null};
  PG.addEventListener('mouseup',()=>{
    const r=selInPages();if(r&&!r.collapsed&&!cvOf(r.startContainer)&&!cvOf(r.endContainer)&&!pfHkOf(r.startContainer)&&!pfHkOf(r.endContainer)){if(mapSel(false)){syncCT();mark();if(window._paintSel)window._paintSel()}}
  });
  // כל לחיצה על הסרט: אם הסימון או הסמן בעמוד, מעבירים אותו לטקסט המקורי לפני הפעולה
  $('tb').addEventListener('mousedown',e=>{
    const isInput=e.target.closest&&e.target.closest('select,input');
    const hadSelInPages=!!selInPages();
    if(window._flushLiveEdit)window._flushLiveEdit();
    if(hadSelInPages&&selInPages())mapSel(!isInput);
    if(!inEd()&&!isInput&&LASTR&&ed.contains(LASTR.commonAncestorContainer)&&!(CV_EL&&PG.contains(CV_EL))){
      ed.focus({preventScroll:true});const g=getSelection();g.removeAllRanges();g.addRange(LASTR.cloneRange());
    }
  },true);
  const liveSame=r=>{const a=pOf(r.startContainer),b=pOf(r.endContainer);return a&&b&&a===b&&a.isContentEditable};
  const liveSameCv=r=>{const a=cvOf(r.startContainer),b=cvOf(r.endContainer);return a&&b&&a===b&&a.isContentEditable};
  document.addEventListener('keydown',e=>{
    const t=e.target;if(t&&t.closest&&t.closest('#ed,#fnEditorPreview,.fn-rich-ed,#fnlist,#fnlistb,input,textarea,select,[data-pf],[data-hk],table.bk-tbl'))return;
    if(e.ctrlKey||e.metaKey){const m={b:'bold',i:'italic',u:'underline'}[(e.key||'').toLowerCase()];if(!m||e.altKey)return;
      if(CV_EL&&PG.contains(CV_EL)){e.preventDefault();fmt(m);return}
      if(window._flushLiveEdit)window._flushLiveEdit();
      const r=selInPages();if(r&&!r.collapsed)mapSel(true);
      if(inEd()||LASTR){e.preventDefault();fmt(m)}return}
    if(e.altKey)return;
    const del=e.key==='Backspace'||e.key==='Delete',typ=e.key&&e.key.length===1,ent=e.key==='Enter';if(!(del||typ||ent))return;
    const r=selInPages();if(!r||r.collapsed||liveSame(r)||liveSameCv(r)||pfHkOf(r.startContainer)||pfHkOf(r.endContainer))return;
    if(cvOf(r.startContainer)||cvOf(r.endContainer)){
      e.preventDefault();e.stopPropagation();commit();
      r.deleteContents();
      PG.querySelectorAll('[data-cv]').forEach(el=>cvSetLine(el.dataset.cv,+(el.dataset.cvIdx||0),el.innerHTML));
      commit();render();return}
    e.preventDefault();e.stopPropagation();
    if(!mapSel(true))return say('לא הצלחתי לאתר את הסימון בטקסט המקורי.');
    commit();document.execCommand(del?'delete':typ?'insertText':'insertParagraph',false,typ?e.key:undefined);commit();render();sched();mark()},true);
  document.addEventListener('cut',e=>{const r=selInPages();if(!r||r.collapsed||liveSame(r)||liveSameCv(r)||pfHkOf(r.startContainer)||pfHkOf(r.endContainer))return;
    const t=String(r);e.preventDefault();try{e.clipboardData.setData('text/plain',t)}catch(x){}
    if(mapSel(true)){commit();document.execCommand('delete');commit();render();sched();mark()}},true);
})();