// pdfview.js
// 폰에서는 브라우저 PDF 창이 깨지거나 안 뜨므로 .pdf-doc 상자에 쪽을 직접 그린다
(function(){
const LIB=new URL('lib/',document.currentScript.src).href,docs=new Map();
let lib=null;
function phone(){return document.documentElement.classList.contains('phone')||innerWidth<=640;}
function open(u){
  if(!lib)lib=import(LIB+'pdf.min.js').then(m=>{m.GlobalWorkerOptions.workerSrc=LIB+'pdf.worker.min.js';return m;});
  if(!docs.has(u))docs.set(u,lib.then(m=>m.getDocument({url:u,isEvalSupported:false}).promise).catch(e=>{docs.delete(u);throw e;}));
  return docs.get(u);
}
async function paint(pdf,cv){
  const page=await pdf.getPage(+cv.dataset.p),w=cv.getBoundingClientRect().width*Math.max(2,devicePixelRatio||1);
  if(!w)return;
  const vp=page.getViewport({scale:w/page.getViewport({scale:1}).width});
  cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);
  await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
}
// 쪽 자리를 비율대로 먼저 잡고, 화면에 가까워진 쪽만 그린다
async function fill(root){
  for(const el of root.querySelectorAll('.pdf-doc[data-src]')){
    const u=el.dataset.src;if(el.dataset.done===u)continue;
    el.dataset.done=u;
    el.innerHTML='<div class="pdf-wait">…</div>';
    try{
      const pdf=await open(u);if(!el.isConnected||el.dataset.done!==u)continue;
      const v=(await pdf.getPage(1)).getViewport({scale:1}),list=[];
      for(let p=1;p<=pdf.numPages;p++){const cv=document.createElement('canvas');cv.dataset.p=p;cv.style.aspectRatio=v.width+'/'+v.height;list.push(cv);}
      el.replaceChildren(...list);
      const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);paint(pdf,e.target).then(()=>{e.target.style.aspectRatio='';},()=>{});}),{root:el,rootMargin:'600px 0px'});
      list.forEach(cv=>io.observe(cv));
    }catch(e){if(el.dataset.done===u)el.innerHTML='<div class="pdf-wait">PDF ✕</div>';}
  }
}
window.PdfView={phone,fill};
})();
