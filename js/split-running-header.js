
(function(){
  function enhanceSplitRunningHeaders(){
    try{
      var rhList=document.querySelectorAll('#pages .page .rh');
      if(!rhList||!rhList.length)return;
      for(var i=0;i<rhList.length;i++){
        var rh=rhList[i];
        if(rh.classList.contains('rh-split')&&rh.querySelector('.rm'))continue;
        var rt=rh.querySelector('.rt');
        if(!rt)continue;
        var raw=(rt.textContent||'').trim();
        if(raw.indexOf('•')===-1)continue;
        var parts=raw.split('•');
        var bookStr=(parts[0]||'').trim();
        var chapStr=parts.slice(1).join('•').trim();
        if(bookStr&&chapStr&&bookStr.replace(/\s+/g,' ')===chapStr.replace(/\s+/g,' '))chapStr='';
        if(!bookStr&&!chapStr)continue;
        var words=bookStr.split(/\s+/).filter(Boolean);
        var bookRight=words.length?words[0]:'';
        var bookLeft=words.length>1?words.slice(1).join(' '):'';
        var pnEl=rh.querySelector('.pn');
        var pnTxt=pnEl?(pnEl.textContent||'').trim():'';
        rh.classList.add('rh-split');
        rh.innerHTML='';
        var mk=function(cls,txt){var s=document.createElement('span');s.className=cls;s.textContent=txt;return s;};
        rh.appendChild(mk('pn',pnTxt));
        rh.appendChild(mk('rw rw-r',bookRight));
        rh.appendChild(mk('rm',chapStr));
        rh.appendChild(mk('rw rw-l',bookLeft));
      }
    }catch(e){}
  }
  window.__v26EnhanceSplitRh=enhanceSplitRunningHeaders;
  if(typeof window.render==='function'&&!window.render.__v26SplitRhWrapped){
    var origRender=window.render;
    var wrapped=function(){
      var res=origRender.apply(this,arguments);
      enhanceSplitRunningHeaders();
      return res;
    };
    wrapped.__v26SplitRhWrapped=true;
    window.render=wrapped;
  }
  enhanceSplitRunningHeaders();
})();
