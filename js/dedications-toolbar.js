
(function(){
const tb=document.createElement('div');tb.id='ddtb';tb.innerHTML=
 '<button data-a="r" title="יישור לימין">ימין</button><button data-a="c" title="מרכז">מרכז</button><button data-a="l" title="יישור לשמאל">שמאל</button><i></i>'
+'<button data-sz="1" title="הגדלת השורה">A+</button><button data-sz="-1" title="הקטנת השורה">A−</button><i></i>'
+'<button data-mg="1" title="הוספת רווח מעל השורה">רווח ↓</button><button data-mg="-1" title="הקטנת הרווח מעל השורה">רווח ↑</button><i></i>'
+'<button data-rs="1" title="איפוס עיצוב השורה">איפוס</button><button data-a="-" hidden></button>';
document.body.appendChild(tb);
const isDd=el=>el&&el.matches&&el.matches('.ddx [data-cv^="cz"]')&&document.body.contains(el);
function place(){
  const el=(typeof CV_EL!=='undefined')?CV_EL:null;
  if(!isDd(el)||!el.classList.contains('liveedit')){tb.style.display='none';return}
  const r=el.getBoundingClientRect();tb.style.display='flex';
  const w=tb.offsetWidth||300;let x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8),y=r.top-40;if(y<8)y=r.bottom+6;
  tb.style.left=x+'px';tb.style.top=y+'px'}
document.addEventListener('selectionchange',()=>setTimeout(place,0));
document.addEventListener('mouseup',()=>setTimeout(place,30));
document.addEventListener('keyup',()=>setTimeout(place,0));
window.addEventListener('scroll',place,true);window.addEventListener('resize',place);
tb.addEventListener('mousedown',e=>e.preventDefault());
function wrapper(el){
  const t=document.createElement('template');t.innerHTML=el.innerHTML;
  const ws=[...t.content.querySelectorAll('span[data-al],span[data-ls],span[data-lm]')];
  const w=ws[0]||null;const info=w?{al:w.getAttribute('data-al'),ls:w.getAttribute('data-ls'),lm:w.getAttribute('data-lm')}:null;
  ws.forEach(x=>{while(x.firstChild)x.parentNode.insertBefore(x.firstChild,x);x.remove()});
  return{w:info&&{getAttribute:k=>info[k.replace('data-','')]},inner:t.innerHTML}}
tb.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const el=CV_EL;if(!isDd(el))return;
  const {w,inner}=wrapper(el);
  let a=w&&w.getAttribute('data-al')||'',l=parseFloat(w&&w.getAttribute('data-ls'))||1,m=parseFloat(w&&w.getAttribute('data-lm'))||0;
  if(b.dataset.a!==undefined)a=b.dataset.a==='-'?'':b.dataset.a;
  if(b.dataset.sz)l=Math.round(Math.max(.5,Math.min(3,l+.15*(+b.dataset.sz)))*100)/100;
  if(b.dataset.mg)m=Math.max(0,Math.min(80,m+6*(+b.dataset.mg)));
  if(b.dataset.rs){a='';l=1;m=0}
  const html=lnWrap(a,l===1?0:l,m,inner);
  try{commit()}catch(x){}
  el.innerHTML=html||'<br>';
  try{cvSetLine(el.dataset.cv,+(el.dataset.cvIdx||0),el.innerHTML)}catch(x){}
  try{const rg=document.createRange();rg.selectNodeContents(el);rg.collapse(false);const g=getSelection();g.removeAllRanges();g.addRange(rg);el.focus({preventScroll:true})}catch(x){}
  try{fitCover(el.closest('.page'))}catch(x){}
  try{localStorage.setItem('bk3',JSON.stringify({S,html:ed.innerHTML}))}catch(x){}try{mark()}catch(x){}
  setTimeout(place,0)});
})();
