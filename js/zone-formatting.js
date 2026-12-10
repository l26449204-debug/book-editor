
/* סרגל העיצוב (גופן, גודל, הדגשות) גם בהסכמות ובהקדמה */
(function(){
const ZS='#pages .pf [data-pf],#pages .hk [data-hk][data-k]';
let Z=null;
const off=(el,n,o)=>{const r=document.createRange();r.selectNodeContents(el);try{r.setEnd(n,o)}catch(x){return 0}return r.toString().length};
function pos(el,i){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,a=0,last=null;while(n=w.nextNode()){last=n;if(i<=a+n.data.length)return[n,i-a];a+=n.data.length}return last?[last,last.data.length]:[el,0]}
const key=el=>el.dataset.pf?'pf:'+el.dataset.pf:'hk:'+el.dataset.hk+':'+el.dataset.k;
const all=k=>[...document.querySelectorAll(ZS)].filter(e=>key(e)===k);
document.addEventListener('selectionchange',()=>{const g=getSelection();if(!g.rangeCount)return;let n=g.anchorNode;n=n&&(n.nodeType===3?n.parentElement:n);if(!n||!n.closest)return;
  const el=n.closest(ZS);if(el){Z={el,range:g.getRangeAt(0).cloneRange()}}else if(n.closest('#ed,#pages [data-cv],#pages .mc'))Z=null});
/* שימור הבחירה בין בניות מחדש של העמודים */
(function(){const r0=window.render;if(typeof r0!=='function')return;
  window.render=function(){let st=null;
    if(Z&&document.body.contains(Z.el)){try{const k=key(Z.el),idx=all(k).indexOf(Z.el),r=Z.range;st={k,idx,s:off(Z.el,r.startContainer,r.startOffset),e:off(Z.el,r.endContainer,r.endOffset),act:document.activeElement&&Z.el.contains(document.activeElement)}}catch(x){}}
    const res=r0.apply(this,arguments);
    if(st){try{const l=all(st.k),el=l[Math.min(st.idx,l.length-1)];if(el){const a=pos(el,st.s),b=pos(el,st.e),rg=document.createRange();rg.setStart(a[0],a[1]);rg.setEnd(b[0],b[1]);Z={el,range:rg};if(st.act){el.focus({preventScroll:true});const g=getSelection();g.removeAllRanges();g.addRange(rg)}}}catch(x){}}
    return res}})();
function begin(){if(!Z||!document.body.contains(Z.el))return null;const el=Z.el;el.focus({preventScroll:true});const g=getSelection();g.removeAllRanges();g.addRange(Z.range);
  let r=g.getRangeAt(0);
  if(r.collapsed){let blk=el;if(el.dataset.pf==='b'||el.dataset.k==='b'){let n=r.startContainer;while(n&&n.parentNode!==el)n=n.parentNode;if(n&&n.nodeType===1)blk=n;else if(n)blk=null}
    const nr=document.createRange();if(blk){nr.selectNodeContents(blk)}else{nr.selectNodeContents(el)}g.removeAllRanges();g.addRange(nr);r=nr}
  return{el,g,r}}
function done(c){c.el.dispatchEvent(new Event('input',{bubbles:true}));Z={el:c.el,range:getSelection().getRangeAt(0).cloneRange()}}
function wrapStyle(prop,val){const c=begin();if(!c)return false;
  const r=c.r,nodes=[],w=document.createTreeWalker(c.el,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){if(!n.data.length)continue;try{if(!r.intersectsNode(n))continue}catch(x){continue}
    const s=n===r.startContainer?r.startOffset:0,e=n===r.endContainer?r.endOffset:n.data.length;if(e>s)nodes.push([n,s,e])}
  const made=[];
  nodes.forEach(([n,s,e])=>{const par=n.parentNode;
    if(par&&par!==c.el&&par.nodeName==='SPAN'&&par.childNodes.length===1&&s===0&&e===n.data.length){par.style.setProperty(prop,val);made.push(par);return}
    const rg=document.createRange();rg.setStart(n,s);rg.setEnd(n,e);const sp=document.createElement('span');sp.style.setProperty(prop,val);
    try{rg.surroundContents(sp);made.push(sp)}catch(x){}});
  made.forEach(sp=>sp.querySelectorAll('span[style]').forEach(x=>{x.style.removeProperty(prop);if(!x.getAttribute('style'))x.removeAttribute('style')}));
  if(made.length){const nr=document.createRange();nr.setStartBefore(made[0]);nr.setEndAfter(made[made.length-1]);c.g.removeAllRanges();c.g.addRange(nr)}
  done(c);return true}
function cmd(name){const c=begin();if(!c)return false;try{document.execCommand('styleWithCSS',false,false);document.execCommand(name,false,null)}catch(x){}done(c);return true}
const inZ=()=>Z&&document.body.contains(Z.el);
function stop(e){e.stopImmediatePropagation();e.preventDefault()}
document.addEventListener('mousedown',e=>{if(inZ()&&e.target.closest&&e.target.closest('#bb,#b2,#sm'))e.preventDefault()},true);
document.addEventListener('click',e=>{if(!inZ())return;const b=e.target.closest&&e.target.closest('#bb,#b2,#sm');if(!b)return;
  stop(e);cmd({bb:'bold',b2:'italic',sm:'underline'}[b.id])},true);
document.addEventListener('change',e=>{if(!inZ())return;const t=e.target;
  if(t.id==='cfont'){stop(e);const v=(t.value||'').replace(/^s:/,'');if(v)wrapStyle('font-family',"'"+v+"',Arial,sans-serif")}
  else if(t.id==='cbs'){stop(e);const v=Math.min(120,Math.max(5,+t.value||0));if(v)wrapStyle('font-size',v+'pt')}},true);
document.addEventListener('input',e=>{if(inZ()&&e.target.id==='cbs'){e.stopImmediatePropagation()}},true);
document.addEventListener('keydown',e=>{if(inZ()&&e.target.id==='cbs'&&e.key==='Enter'){stop(e);const v=Math.min(120,Math.max(5,+e.target.value||0));if(v)wrapStyle('font-size',v+'pt')}},true);
})();
