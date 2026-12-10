// ---- PDF בגודל העמוד המדויק (בלי תלות בגודל הנייר של אוצריא)
function jpgSize(u){let i=2;while(i<u.length){if(u[i]!==0xFF){i++;continue}const m=u[i+1];if(m===0xC0||m===0xC1||m===0xC2)return[(u[i+7]<<8)|u[i+8],(u[i+5]<<8)|u[i+6]];i+=2+((u[i+2]<<8)|u[i+3])}return[0,0]}
function mkPdf(jpgs,wpt,hpt){
  const enc=new TextEncoder(),parts=[],offs=[];let off=0;
  const push=x=>{const u=typeof x==='string'?enc.encode(x):x;parts.push(u);off+=u.length};
  const num=n=>(+n).toFixed(2);
  push(new Uint8Array([0x25,0x50,0x44,0x46,0x2D,0x31,0x2E,0x34,0x0A,0x25,0xE2,0xE3,0xCF,0xD3,0x0A]));
  const N=jpgs.length,kids=jpgs.map((_,i)=>(3+3*i)+' 0 R').join(' ');
  offs[1]=off;push('1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n');
  offs[2]=off;push('2 0 obj\n<</Type/Pages/Kids['+kids+']/Count '+N+'>>\nendobj\n');
  jpgs.forEach((j,i)=>{
    const a=3+3*i,[w,h]=jpgSize(j),cs='q '+num(wpt)+' 0 0 '+num(hpt)+' 0 0 cm /Im0 Do Q';
    offs[a]=off;push(a+' 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+num(wpt)+' '+num(hpt)+']/Resources<</XObject<</Im0 '+(a+2)+' 0 R>>>>/Contents '+(a+1)+' 0 R>>\nendobj\n');
    offs[a+1]=off;push((a+1)+' 0 obj\n<</Length '+cs.length+'>>\nstream\n'+cs+'\nendstream\nendobj\n');
    offs[a+2]=off;push((a+2)+' 0 obj\n<</Type/XObject/Subtype/Image/Width '+w+'/Height '+h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+j.length+'>>\nstream\n');push(j);push('\nendstream\nendobj\n')});
  const total=3+3*N,xr=off;let x='xref\n0 '+total+'\n0000000000 65535 f \n';
  for(let i=1;i<total;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
  push(x+'trailer\n<</Size '+total+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');
  return new Blob(parts,{type:'application/pdf'})}
async function exactPdf(){
  try{
    if(typeof window._hydrateAllPages==='function')window._hydrateAllPages();
    const pages=[...document.querySelectorAll('#pages > .page')].filter(p=>!p.querySelector('.empty-cta'));if(!pages.length)return say('אין עמודים לייצוא');
    const jp=[];
    for(let i=0;i<pages.length;i++){say('מכין PDF בגודל העמוד: עמוד '+(i+1)+' מתוך '+pages.length);jp.push(await pageJpg(window.lzFull?lzFull(pages[i]):pages[i].outerHTML,2.5,.88));await new Promise(r=>setTimeout(r,0))}
    const blob=mkPdf(jp,PW,PH);
    const ok=await saveOut('ספר.pdf','application/pdf',blob);
    if(ok!==false)say('ה-PDF נשמר בגודל העמוד המדויק ('+Math.round(PW*25.4/72)+'×'+Math.round(PH*25.4/72)+' מ"מ).')
  }catch(e){say('יצירת ה-PDF נכשלה: '+(e.message||e))}}
