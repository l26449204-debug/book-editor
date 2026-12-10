
(()=>{
  const byId=id=>document.getElementById(id);
  const editor=byId('ed');
  if(!editor||typeof keepSel!=='function'||typeof v2InsertAtCaret!=='function')return;

  // Make the prepared box immediately editable by placing the caret in its body text.
  const boxButton=byId('v2box');
  if(boxButton)boxButton.onclick=async()=>{
    if(window._flushLiveEdit)window._flushLiveEdit();
    const pair=['תיבה מוכנה','טקסט התיבה'];
    const selection=window.getSelection();
    if(!selection||!selection.rangeCount||!editor.contains(selection.anchorNode)){
      const last=editor.lastElementChild||editor;const r0=document.createRange();r0.selectNodeContents(last);r0.collapse(false);selection.removeAllRanges();selection.addRange(r0);
    }
    let range=selection.getRangeAt(0);
    if(!range.collapsed)range.deleteContents();
    range=selection.getRangeAt(0);range.collapse(true);
    let paragraph=range.startContainer.nodeType===1?range.startContainer:range.startContainer.parentElement;
    paragraph=paragraph&&paragraph.closest?paragraph.closest('p'):null;
    if(!paragraph||!editor.contains(paragraph))paragraph=null;
    const title=document.createElement('p');title.className='s-boxt';title.textContent=pair[0];
    const body=document.createElement('p');body.className='s-box';body.textContent=pair[1];
    let tailParagraph=null;
    if(paragraph){
      const tailRange=document.createRange();tailRange.setStart(range.startContainer,range.startOffset);tailRange.setEnd(paragraph,paragraph.childNodes.length);
      const tail=tailRange.extractContents();
      if(tail.childNodes.length){tailParagraph=paragraph.cloneNode(false);tailParagraph.appendChild(tail)}
      const beforeText=paragraph.textContent.trim();
      const hasBefore=beforeText.length>0||!!paragraph.querySelector('img,br');
      if(hasBefore)paragraph.after(title,body,...(tailParagraph?[tailParagraph]:[]));
      else{paragraph.replaceWith(title,body,...(tailParagraph?[tailParagraph]:[]))}
    }else{
      editor.append(title,body);
    }
    editor.focus({preventScroll:true});
    const caret=document.createRange();caret.selectNodeContents(body);caret.collapse(false);
    selection.removeAllRanges();selection.addRange(caret);
    v2Commit();
    say('התיבה נוספה. הסמן נמצא בתוך הטקסט שלה — אפשר להקליד, למחוק ולשנות כרגיל.');
  };

  // Optional image upload button. The image is embedded in the HTML so it remains with the project.
  const anchor=byId('v2box');
  if(anchor&&!byId('v2img')){
    const b=document.createElement('button');b.type='button';b.className='btn';b.id='v2img';b.title='הוספת תמונה לטקסט';b.textContent='▧ תמונה';
    anchor.insertAdjacentElement('afterend',b);
  }
  let picker=byId('bookImageFile');
  if(!picker){picker=document.createElement('input');picker.type='file';picker.id='bookImageFile';picker.accept='image/png,image/jpeg,image/webp';picker.hidden=true;document.body.appendChild(picker)}
  const readAsDataURL=file=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result||''));r.onerror=()=>reject(new Error('לא ניתן לקרוא את התמונה'));r.readAsDataURL(file)});
  const clampWidth=value=>Math.max(10,Math.min(100,Math.round(Number(value)||70)));
  const marginFor=align=>align==='center'?'0 auto':align==='left'?'0 auto 0 0':'0 0 0 auto';
  const setImageLayout=(img,width,align)=>{
    const w=clampWidth(width),a=['right','center','left'].includes(align)?align:'center';
    img.classList.add('book-image');img.dataset.width=String(w);img.dataset.align=a;
    img.style.width=w+'%';img.style.height='auto';img.style.maxWidth='100%';img.style.display='block';img.style.margin=marginFor(a);
  };
  const imageButton=byId('v2img');
  if(imageButton)imageButton.onclick=()=>{
    const restore=keepSel();picker.value='';
    picker.onchange=async()=>{
      const file=picker.files&&picker.files[0];if(!file)return;
      if(!/^image\/(png|jpeg|webp)$/i.test(file.type)){say('אפשר להוסיף תמונת PNG, JPG או WEBP.');return}
      if(file.size>10*1024*1024){say('התמונה גדולה מדי. יש לבחור קובץ עד 10MB.');return}
      try{
        const data=await readAsDataURL(file);
        const width=await uiPrompt('רוחב התמונה באחוזים מרוחב הטקסט (10–100):','70');
        if(width===null)return;
        const align=await uiChoose('מיקום התמונה:',[['ימין','right'],['מרכז','center'],['שמאל','left']]);
        if(!align)return;
        restore();
        const w=clampWidth(width),m=marginFor(align);
        v2InsertAtCaret(`<img class="book-image" src="${data}" data-width="${w}" data-align="${align}" style="width:${w}%;height:auto;max-width:100%;display:block;margin:${m}" alt="">`);
        say('התמונה נוספה. לחיצה עליה מאפשרת לשנות גודל ומיקום.');
      }catch(err){say(err&&err.message?err.message:'אירעה שגיאה בהוספת התמונה')}
    };
    picker.click();
  };

  // Clicking an inserted image lets the user resize, reposition or remove it.
  editor.addEventListener('click',async event=>{
    const img=event.target.closest&&event.target.closest('img.book-image');if(!img)return;
    event.preventDefault();event.stopPropagation();
    const action=await uiChoose('עריכת תמונה:',[['שינוי גודל ומיקום','edit'],['מחיקת התמונה','delete']]);
    if(action==='delete'){
      img.remove();commit();render();sched();say('התמונה נמחקה.');return;
    }
    if(action!=='edit')return;
    const width=await uiPrompt('רוחב התמונה באחוזים מרוחב הטקסט (10–100):',img.dataset.width||'70');
    if(width===null)return;
    const align=await uiChoose('מיקום התמונה:',[['ימין','right'],['מרכז','center'],['שמאל','left']]);
    if(!align)return;
    setImageLayout(img,width,align);commit();render();sched();say('גודל ומיקום התמונה עודכנו.');
  });
})();
