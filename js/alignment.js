
(function(){
const o=window.setAlign;if(typeof o!=='function')return;
let last=null;
document.addEventListener('focusin',e=>{const t=e.target.closest&&e.target.closest('#pages .pf [data-pf],#pages .hk [data-hk]');if(t)last=t},true);
function target(){
  const g=getSelection();let n=g&&g.rangeCount?g.anchorNode:null;n=n&&(n.nodeType===3?n.parentElement:n);
  let t=n&&n.closest&&n.closest('#pages .pf [data-pf],#pages .hk [data-hk]');
  if(!t&&last&&document.body.contains(last))t=last;return t}
window.setAlign=function(v){
  const el=(typeof CV_EL!=='undefined')?CV_EL:null;
  if(el&&document.body.contains(el)&&el.classList&&el.classList.contains('liveedit')){
    if(el.matches&&el.matches('.ddx [data-cv^="cz"]')){
      const m={start:'r',center:'c',end:'l',justify:'-'}[v];const b=document.querySelector('#ddtb [data-a="'+m+'"]');if(b){b.click();return}}
    if(el.dataset&&(el.dataset.cv==='fna'||el.dataset.cv==='fnb')){
      const fnAl={start:'right',center:'center',end:'left',justify:'justify'}[v]||'justify';
      const b=document.querySelector('#fnRichToolbar [data-fnal="'+fnAl+'"]');
      if(b){b.click();if(typeof syncCT==='function')syncCT();return}}
  }
  const t=target();
  if(t){t.focus({preventScroll:true});
    const cmd={justify:'justifyFull',start:'justifyRight',center:'justifyCenter',end:'justifyLeft'}[v];
    try{document.execCommand(cmd,false,null)}catch(x){}
    t.dispatchEvent(new Event('input',{bubbles:true}));return}
  return o.apply(this,arguments)};
})();
