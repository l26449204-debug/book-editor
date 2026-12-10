
(function(){
const nf=document.getElementById('v20NoFrontBtn'),ad=document.getElementById('addDiv'),orb=document.getElementById('orb'),ah=document.getElementById('autoH'),eb=document.getElementById('v25ExtraBar');
if(nf&&ad&&ad.parentNode){nf.className='btn';ad.parentNode.appendChild(nf)}
if(orb){orb.textContent='עיטור ▾'}
if(ah){
  if(!ah.querySelector('i'))ah.innerHTML='<i>🔍</i><b>זיהוי כותרות</b>';
  if(eb&&!eb.contains(ah))eb.insertBefore(ah,eb.firstChild);
}
})();
