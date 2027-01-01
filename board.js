// board.js
// 게시판 탭: 세부 게시판 목록·글 보기·댓글, 관리자 토큰으로 글과 첨부를 사이트 저장소에 쓴다
(function(){
const REPO='https://api.github.com/repos/bs2fob/bs2fob.github.io';
const BOARDS=[['0','상식기억','Memory'],['1','잡문서고','Essays'],['3','링크스냅','Links'],['2','자작유틸','Utils']];
const SUBS=[['w','인지공리','Axioms']].concat(BOARDS);
const PER=15;
let root=null,adm='',lang='ko',room='w',cur='w',names={},wr={},view=null,pg=0,mode='list',part='',data={},sha={},pend=[],edit=null,replyTo=null,busy=false,blobs={};

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);}
function L(ko,en){return lang==='en'?en:ko;}
// 방마다 책이 여러 권이다. 0책은 방 이름과 방 번호를 쓰고, 1책부터 이름은 0책 파일의 books, 번호는 0b1 형식이다
function books(r,l){
  const b=BOARDS.find(x=>x[0]===r);
  return [{part:'',name:l==='en'?b[2]:b[1]}].concat((names[r]||[]).map((n,i)=>({part:String(i+1),name:typeof n==='string'?n:l==='en'?n.en||n.ko:n.ko})));
}
function bname(k){const [r,n]=k.split('b');return (books(r,lang).find(b=>b.part===(n||''))||{name:''}).name;}
function pickBook(r,p){room=r;part=p||'';if(r!=='w'&&!books(r).some(b=>b.part===part))part='';cur=r!=='w'&&part?r+'b'+part:r;}
// 책은 뒤에 덧붙기만 하므로 긴 목록이 최신이다
function learn(k,d){const a=d.books||[];if(!k.includes('b')&&a.length>=(names[k]||[]).length)names[k]=a;}
async function setup(token){
  adm=token||'';
  await Promise.all(BOARDS.map(async([k])=>{const r=await fetch('board/'+k+'.json?t='+Date.now());if(r.ok)learn(k,await r.json());}).concat(adm?BOARDS.map(b=>load(b[0])):[]).map(p=>p.catch(()=>{})));
}
async function addBook(token,r,ko,en){
  adm=token;
  await saveBoard(r,d=>{const a=d.books||[],b=names[r]||[];d.books=(a.length<b.length?b:a).concat(en?{ko,en}:ko);},'책 추가 '+r);
  names[r]=data[r].books;
}
function now(){const d=new Date(),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+' '+z(d.getHours())+':'+z(d.getMinutes());}
function gh(path,opt){opt=opt||{};opt.headers=Object.assign({Authorization:'Bearer '+adm,Accept:'application/vnd.github+json'},opt.headers||{});return fetch(REPO+path,opt);}
function b64enc(s){return btoa(unescape(encodeURIComponent(s)));}
function b64dec(s){return decodeURIComponent(escape(atob(s.replace(/\n/g,''))));}
function fileExt(n){const m=n.match(/\.([^.]+)$/);return m?m[1].toLowerCase():'bin';}
function kindOf(n){const e=fileExt(n);return /^(webp|jpg|jpeg|png|gif)$/.test(e)?'image':/^(mp3|m4a)$/.test(e)?'audio':e==='pdf'?'pdf':e==='zip'?'zip':e==='md'?'md':e==='html'?'html':'file';}
function src(f){return blobs[f]||f;}
function no5(id){return String(id).padStart(5,'0');}
function code(k,id){return k+'-'+no5(id);}

async function load(k){
  if(adm){
    const r=await gh('/contents/board/'+k+'.json?ref=main&t='+Date.now());
    if(r.ok){const j=await r.json();sha[k]=j.sha;data[k]=JSON.parse(b64dec(j.content));learn(k,data[k]);return;}
  }
  const r=await fetch('board/'+k+'.json?t='+Date.now());
  data[k]=r.ok?await r.json():{posts:[]};learn(k,data[k]);
}

async function putFile(path,b64,msg,s){
  const body={message:msg,content:b64,branch:'main'};if(s)body.sha=s;
  const r=await gh('/contents/'+path,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(r.status===403||r.status===404)throw new Error(L('토큰에 bs2fob.github.io 저장소 Contents 쓰기 권한이 없습니다.','The token lacks Contents write permission on bs2fob.github.io.'));
  if(!r.ok)throw new Error('HTTP '+r.status);
  return r.json();
}
async function delFile(path){
  const r=await gh('/contents/'+path+'?ref=main&t='+Date.now(),{cache:'no-store'});if(!r.ok)return;
  const j=await r.json();
  await gh('/contents/'+path,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'게시판 첨부 삭제',sha:j.sha,branch:'main'})});
}
function sharePage(k,p){
  const c=code(k,p.id),txt=(p.blocks||[]).filter(b=>b.t||b.desc).map(b=>bare(b.t||b.desc)).join(' ').replace(/\s+/g,' ').trim(),d=esc(txt.length>120?txt.slice(0,120)+'…':txt);
  const img=(p.blocks||[]).map(b=>b.og||b.f).find(f=>f&&/\.(webp|png|jpe?g)$/i.test(f)),t=esc(p.title);
  return '<!DOCTYPE html>\n<html>\n<head>\n<meta charset="UTF-8">\n<title>'+t+' — Bs2FoB</title>\n'+(p.nx?'<meta name="robots" content="noindex">\n':'')+'<meta name="description" content="'+d+'">\n'+
    '<meta property="og:type" content="article">\n<meta property="og:site_name" content="Bs2FoB">\n<meta property="og:title" content="'+t+'">\n<meta property="og:description" content="'+d+'">\n'+
    '<meta property="og:url" content="https://bs2fob.com/s/b/'+c+'.html">\n<meta property="og:image" content="https://bs2fob.com/'+(img||'apple-touch-icon.png')+'">\n'+
    '<script>location.replace(\'/?b='+c+'&lang=\'+(new URLSearchParams(location.search).get(\'lang\')===\'en\'?\'en\':\'ko\'));</script>\n</head>\n<body><a href="/?b='+c+'">'+t+'</a></body>\n</html>\n';
}
async function blobSha(s){const b=new TextEncoder().encode(s),h=new TextEncoder().encode('blob '+b.length+'\0'),a=new Uint8Array(h.length+b.length);a.set(h);a.set(b,h.length);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1',a))].map(x=>x.toString(16).padStart(2,'0')).join('');}
async function syncShare(k){
  await load(k);
  const r=await gh('/contents/s/b?ref=main&t='+Date.now(),{cache:'no-store'}),have={};
  if(r.ok)for(const f of await r.json())have[f.name]=f.sha;
  const want={};for(const p of (data[k]&&data[k].posts)||[])want[code(k,p.id)+'.html']=sharePage(k,p);
  for(const n in want){const s=await blobSha(want[n]);if(have[n]!==s)await putFile('s/b/'+n,b64enc(want[n]),'게시판 공유 페이지 '+n,have[n]).catch(()=>{});}
  for(const n in have)if(n.startsWith(k+'-')&&!want[n])
    await gh('/contents/s/b/'+n,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'게시판 공유 페이지 삭제',sha:have[n],branch:'main'})}).catch(()=>{});
}
async function sweep(k){
  await load(k);
  const r=await gh('/contents/board/raw?ref=main&t='+Date.now(),{cache:'no-store'});if(!r.ok)return;
  const keep=new Set(((data[k]&&data[k].posts)||[]).flatMap(files));
  for(const f of await r.json())if(f.name.startsWith(k+'-')&&!keep.has(f.path))
    await gh('/contents/'+f.path,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'게시판 첨부 삭제',sha:f.sha,branch:'main'})}).catch(()=>{});
}
async function fileSha(path){const r=await gh('/contents/'+path+'?ref=main&t='+Date.now(),{cache:'no-store'});return r.ok?(await r.json()).sha:null;}
function freeSlot(list){const used=new Set(list.map(p=>p.id));let i=1;while(used.has(i))i++;return i;}
function plan(list){
  const fixed=new Set(list.filter(p=>p.pin||(p.comments||[]).length).map(p=>p.id)),map={};let s=1;
  list.filter(p=>!fixed.has(p.id)).sort((a,b)=>a.id-b.id).forEach(p=>{while(fixed.has(s))s++;map[p.id]=s++;});
  return map;
}
async function compact(k){
  await load(k);
  const map=plan(posts());
  if(!Object.keys(map).some(id=>map[id]!==+id))return;
  await saveBoard(k,d=>{const m=plan(d.posts);d.posts.forEach(p=>{const n=m[p.id];if(n!=null)p.id=n;});},'게시판 번호 정리 '+k);
}
async function saveBoard(k,fn,msg){
  for(let i=0;i<2;i++){
    await load(k);
    fn(data[k]);
    try{const j=await putFile('board/'+k+'.json',b64enc(JSON.stringify(data[k],null,1)),msg,sha[k]);sha[k]=j.content.sha;return;}
    catch(e){if(!/409/.test(e.message)||i)throw e;}
  }
}

function encodeImage(file){
  return new Promise((res,rej)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;
      const ctx=cv.getContext('2d');ctx.drawImage(img,0,0);
      cv.toBlob(b=>{URL.revokeObjectURL(url);if(!b)return rej(new Error('이미지 변환 실패'));res({blob:b,ext:b.type==='image/webp'?'webp':'png'});},'image/webp',0.90);
    };
    img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('이미지 로드 실패'));};
    img.src=url;
  });
}
function toB64(blob){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(',')[1]);r.onerror=rej;r.readAsDataURL(blob);});}

async function upload(k,id,list,start){
  const out=[];let n=start;
  for(const p of list){
    n++;
    let blob=p.file,ext=fileExt(p.file.name);
    if(p.type==='image'){const e=await encodeImage(p.file);blob=e.blob;ext=e.ext;}
    const path='board/raw/'+code(k,id)+'_'+String(n).padStart(2,'0')+'_'+Date.now().toString(36)+'.'+ext;
    msg(L('첨부 올리는 중','Uploading')+' '+n+' · '+p.file.name);
    await putFile(path,await toB64(blob),'게시판 첨부 '+path);
    blobs[path]=URL.createObjectURL(blob);
    const q=ext==='html'?new DOMParser().parseFromString(await blob.text(),'text/html').querySelector('p'):null;
    out.push(Object.assign({f:path,name:p.file.name,size:blob.size},q?{desc:q.textContent.trim()}:{}));
  }
  return out;
}

function msg(t){const m=root&&root.querySelector('.bd-msg');if(m)m.textContent=t||'';}
// 영문판이 있는 글은 en 에 제목과 글단락을 따로 두고, 수정은 보고 있는 언어판에 한다
function ver(p){return lang==='en'&&p.en?p.en:p;}
function files(p){return (p.blocks||[]).concat((p.en&&p.en.blocks)||[]).flatMap(b=>[b.f,b.og]).filter(Boolean);}
function posts(){return (data[cur]&&data[cur].posts)||[];}
function sorted(){const a=posts().slice().sort((x,y)=>y.id-x.id);return a.filter(p=>p.pin).concat(a.filter(p=>!p.pin));}

function bar(){
  return adm&&mode==='list'&&cur!=='w'?'<div class="bd-bar"><button class="bd-btn" data-act="book">'+L('책 추가','Add book')+'</button><button class="bd-btn" data-act="new">'+L('작성','Write')+'</button></div>':'';
}
// 작문 줄은 index.html 이 넘긴 글 목록이며 누르면 사이트의 글 보기로 연다
function writeRow(p){
  return '<tr class="bd-row bd-wr" data-w="'+esc(p.stamp)+'"><td class="no">'+esc(p.no)+'</td><td>'+(p.series?'<span class="sr">'+esc(p.series)+'</span>':'')+'<span class="ttl">'+esc(p.title)+'</span>'+(p.tag?'<span class="cm">'+esc(p.tag)+'</span>':'')+
    '<div class="ld">'+esc(p.lede)+'</div></td><td class="dt">'+esc(p.date)+'</td></tr>';
}
// 인지공리는 연작 번호 앞 두 자리로 부를 가르고, 번호 없는 글은 기타로 모은다
function partOf(p){return String(p.no||'').split('_')[0];}
function parts(){return [...new Set((wr.write||[]).map(partOf))].sort((a,b)=>!a-!b||(a<b?-1:1));}
function partsHtml(){
  if(cur!=='w'){const a=books(room,lang);return a.length<2?'':'<div class="bd-parts">'+a.map(b=>'<button class="bd-part'+(b.part===part?' on':'')+'" data-part="'+b.part+'">'+esc(b.name)+'</button>').join('')+'</div>';}
  return '<div class="bd-parts">'+parts().map(k=>'<button class="bd-part'+(k===part?' on':'')+'" data-part="'+esc(k)+'">'+(k?L(esc(k)+'부','Part '+esc(k)):L('기타','Etc'))+'</button>').join('')+'</div>';
}
function listHtml(){
  const w=cur==='w';
  if(w&&!parts().includes(part))part=parts()[0]||'';
  const a=w?(wr.write||[]).filter(p=>partOf(p)===part):sorted(),pc=Math.max(1,Math.ceil(a.length/PER));pg=Math.min(pg,pc-1);
  const rows=a.slice(pg*PER,pg*PER+PER).map(p=>{
    if(w)return writeRow(p);
    const c=(p.comments||[]).length;
    return '<tr class="bd-row'+(p.pin?' pin':'')+'" data-id="'+p.id+'"><td class="no">'+(p.pin?L('공지','Notice'):no5(p.id))+'</td><td><span class="ttl">'+esc(ver(p).title)+'</span>'+(c?'<span class="cm">['+c+']</span>':'')+'</td><td class="dt">'+esc(p.date.slice(2,10))+'</td></tr>';
  }).join('');
  let nav='';
  if(pc>1){nav='<div class="bd-nav">'+(pg>0?'<span data-pg="'+(pg-1)+'">'+L('이전','Prev')+'</span>':'');for(let i=0;i<pc;i++)nav+=i===pg?'<b>'+(i+1)+'</b>':'<span data-pg="'+i+'">'+(i+1)+'</span>';nav+=(pg<pc-1?'<span data-pg="'+(pg+1)+'">'+L('다음','Next')+'</span>':'')+'</div>';}
  return bar()+partsHtml()+'<table class="bd-tb"><tr><th class="no">'+L('번호','No.')+'</th><th>'+L('제목','Title')+'</th><th class="dt">'+L('작성일','Date')+'</th></tr>'+
    (rows||'<tr><td colspan="3" class="bd-empty">'+(!w&&!data[cur]?'…':L('글이 없습니다.','No posts.'))+'</td></tr>')+'</table>'+nav+'<div class="bd-msg"></div>';
}
function attHtml(b){
  const f=src(b.f),k=kindOf(b.f),nm=esc(b.name||b.f.split('/').pop());
  if(k==='image'&&(b.cap||b.fig))return '<figure class="bd-att"'+(b.fig?' data-fig="'+esc(b.fig)+'" data-lang="'+L('ko','en')+'"':'')+'><img data-f="'+esc(b.f)+'" src="'+esc(f)+'" alt="'+esc(b.cap||'')+'" loading="lazy">'+(b.cap?'<figcaption>'+esc(b.cap)+'</figcaption>':'')+'</figure>';
  if(k==='image')return '<div class="bd-att"><img data-f="'+esc(b.f)+'" src="'+esc(f)+'" alt="'+nm+'" loading="lazy"></div>';
  if(k==='audio')return '<div class="bd-att"><audio data-f="'+esc(b.f)+'" controls preload="none" src="'+esc(f)+'"></audio><div class="bd-an">'+nm+'</div></div>';
  if(k==='pdf')return '<div class="bd-att">'+(PdfView.phone()?'<div class="bd-pdf pdf-doc" data-f="'+esc(b.f)+'" data-src="'+esc(f)+'"></div>':'<iframe class="bd-pdf" data-f="'+esc(b.f)+'" src="'+esc(f)+'#navpanes=0&view=FitH" loading="lazy" title="'+nm+'"></iframe>')+'<a class="bd-an bd-pdfl" data-f="'+esc(b.f)+'" href="'+esc(f)+'" target="_blank" rel="noopener">PDF · '+nm+' · '+L('새창열기','Open')+'</a></div>';
  if(k==='html')return '<iframe class="bd-html" data-f="'+esc(b.f)+'" src="'+esc(f)+'" scrolling="no" title="'+nm+'"></iframe>';
  if(k==='md')return '<div class="bd-att"><div class="md-doc" data-f="'+esc(b.f)+'" data-src="'+esc(f)+'"></div><a class="bd-an bd-pdfl" data-f="'+esc(b.f)+'" href="'+esc(f)+'" download="'+nm+'">MD · '+nm+' · '+L('내려받기','Download')+'</a></div>';
  return '<div class="bd-att"><a class="bd-file" data-f="'+esc(b.f)+'" href="'+esc(f)+'" download="'+nm+'">'+(k==='zip'?'ZIP':L('파일','File'))+' · '+nm+' '+L('내려받기','Download')+'</a></div>';
}
// 완성된 html 글은 파일 그대로 띄우고 창 높이만 본문에 맞춘다
function sheetFill(){
  root.querySelectorAll('.bd-html').forEach(fr=>{fr.onload=()=>{
    const d=fr.contentDocument;if(!d||!d.body)return;
    const size=()=>{const h=Math.ceil(d.body.getBoundingClientRect().height);if(h)fr.style.height=h+'px';};
    new fr.contentWindow.ResizeObserver(size).observe(d.body);size();
    d.addEventListener('keydown',e=>{if(e.key==='Escape')root.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));});
    d.addEventListener('click',e=>{if(mode==='view'&&e.target.matches('img')&&e.target.naturalWidth)zoomOpen(e.target);});
  };});
}
// 첨부 이미지 확대. 화면 맞춤 → 원본 크기(화면보다 클 때) → 닫기
let zoomEl=null;
function zoomClose(){if(zoomEl){zoomEl.hidden=true;zoomEl.classList.remove('full');}}
function zoomClick(e){
  const im=zoomEl.firstChild,r=im.getBoundingClientRect();
  if(e.target!==im||zoomEl.classList.contains('full')||im.naturalWidth<=Math.ceil(r.width))return zoomClose();
  const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  zoomEl.classList.add('full');
  zoomEl.scrollLeft=im.offsetLeft+x*im.offsetWidth-zoomEl.clientWidth/2;
  zoomEl.scrollTop=im.offsetTop+y*im.offsetHeight-zoomEl.clientHeight/2;
}
function zoomOpen(im){
  if(!zoomEl){
    zoomEl=document.createElement('div');zoomEl.className='bd-zoom';zoomEl.hidden=true;zoomEl.innerHTML='<img alt="">';
    document.body.appendChild(zoomEl);
    zoomEl.addEventListener('click',zoomClick);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')zoomClose();});
    window.addEventListener('popstate',zoomClose);
  }
  zoomEl.classList.remove('full');
  zoomEl.firstChild.src=im.currentSrc||im.src;zoomEl.hidden=false;
}
// 글단락 표식: 장 제목 '## ', 붉은 강조 {-…-}, 호박색 강조 {+…+}
// 본문의 <인지공리04_2> 표기를 그 글로 가는 링크로 바꾼다
function axiom(s,no){const w=(wr.write||[]).find(x=>x.no===no);return w?'<a class="xref" href="/?p='+w.stamp+'&amp;lang='+lang+'" target="_blank" rel="noopener">'+s+'</a>':s;}
function textHtml(t){return String(t).split(/\n{2,}/).map(p=>{
  const h=esc(p).replace(/\{-(.+?)-\}/g,'<strong class="zb">$1</strong>').replace(/\{\+(.+?)\+\}/g,'<strong class="on">$1</strong>').replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/&lt;(?:인지공리|Cognitive Axioms )(\d\d_\d)&gt;/g,axiom);
  return /^## [^\n]+$/.test(p)?'<h2>'+h.slice(3)+'</h2>':'<p>'+h.replace(/\n/g,'<br>')+'</p>';
}).join('');}
function bare(t){return t.replace(/^## /gm,'').replace(/\{[-+](.+?)[-+]\}/g,'$1');}
function depth(p,c){let d=0,x=c;while(x.parent){x=(p.comments||[]).find(y=>y.id===x.parent);if(!x)break;d++;}return d;}
function commentsHtml(p){
  const cs=p.comments||[],out=[];
  const walk=(par,d)=>cs.filter(c=>(c.parent||0)===par).forEach(c=>{out.push([c,d]);walk(c.id,d+1);});
  walk(0,0);
  let h='<div class="bd-cmh">'+L('댓글','Comments')+'<b>'+cs.length+'</b></div>';
  h+=out.map(([c,d])=>{
    const can=adm&&d<2;
    return '<div class="bd-ci d'+Math.min(d,2)+'"><div class="bd-ca"><span class="nm">'+esc(c.by)+'</span>'+(c.op?'<span class="op">'+L('운영자','Admin')+'</span>':'')+'<span class="t">'+esc(c.date.slice(5))+'</span><span class="bd-sp"></span>'+
      (can?'<a data-act="reply" data-c="'+c.id+'">'+L('답글','Reply')+'</a>':'')+(adm?'<a data-act="cdel" data-c="'+c.id+'">'+L('삭제','Delete')+'</a>':'')+'</div><div class="bd-cb">'+esc(c.text).replace(/\n/g,'<br>')+'</div>'+
      (replyTo===c.id?cwHtml(true):'')+'</div>';
  }).join('');
  if(adm&&!replyTo)h+=cwHtml(false);
  return h;
}
function cwHtml(re){return '<div class="bd-cw"><textarea class="bd-ct" placeholder="'+(re?L('답글 입력','Reply'):L('댓글 입력','Comment'))+'"></textarea><button class="bd-btn" data-act="csave">'+L('등록','Post')+'</button>'+(re?'<button class="bd-btn" data-act="ccancel">'+L('취소','Cancel')+'</button>':'')+'</div>';}
const ZIP_ICON='<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M3 1h12l6 6v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" fill="#f2c14e"/><path d="M15 1l6 6h-6z" fill="#b98a1c"/><path d="M8 1v2h2v2H8v2h2v2H8v2h2" fill="none" stroke="#5a4310" stroke-width="1.6"/><path d="M1 15h20v9H1z" fill="#2c3350"/><path d="M5 17h3.6L5 22h3.6M11 16.4v6.2M14 22.6v-5.6h1.8a1.7 1.7 0 0 1 0 3.4H14" fill="none" stroke="#fff" stroke-width="1.4"/></svg>';
function zipHtml(b){const n=esc(b.name||b.f.split('/').pop()),t=n+' '+L('내려받기','Download');return '<a class="bd-zip" data-f="'+esc(b.f)+'" href="'+esc(src(b.f))+'" download="'+n+'" title="'+t+'" aria-label="'+t+'">'+ZIP_ICON+'</a>';}
function viewHtml(){
  const p=posts().find(x=>x.id===view);if(!p){if(!data[cur])return bar()+'<div class="bd-empty">…</div>';mode='list';return listHtml();}
  const blocks=ver(p).blocks||[],zips=blocks.filter(b=>b.f&&kindOf(b.f)==='zip');
  return bar()+'<div class="bd-vh"><div class="bd-vt">'+esc(ver(p).title)+'</div><div class="bd-vm"><span>'+esc(p.date)+' · '+esc(bname(cur))+'</span><button class="bd-copy" data-act="copy">'+L('URL 복사','Copy URL')+'</button>'+zips.map(zipHtml).join('')+'</div></div>'+
    '<div class="bd-vb">'+linkHtml(p)+blocks.filter(b=>!zips.includes(b)).map(b=>b.f?attHtml(b):textHtml(b.t)).join('')+'</div>'+commentsHtml(p)+
    '<div class="bd-vf"><button class="bd-btn" data-act="list">'+L('목록','List')+'</button><span>'+(adm?'<button class="bd-btn" data-act="edit">'+L('수정','Edit')+'</button> <button class="bd-btn" data-act="del">'+L('삭제','Delete')+'</button>':'')+'</span></div><div class="bd-msg"></div>';
}
const CHARS=['✶','✦','✧','⛧','◅','▻','➢'];
function qcode(d){
  const j=new Date(d.getFullYear(),0,1),s=new Date(j);s.setDate(j.getDate()-j.getDay());
  const ww=String(Math.floor((d-s)/86400000/7)+1).padStart(2,'0');
  return String(d.getFullYear()).slice(-2)+'w'+ww+d.getDay()+'v'+String(d.getHours()).padStart(2,'0')+Math.floor(d.getMinutes()/10);
}
function edBox(ta){return '<div class="sc-ed"><div class="sc-chars">'+CHARS.map(c=>'<button class="sc-char" data-act="char">'+c+'</button>').join('')+'</div>'+ta+'</div>';}
function fit(ta){if(!ta.offsetParent)return;ta.style.height='0';ta.style.height=(ta.scrollHeight+parseFloat(getComputedStyle(ta).lineHeight)+ta.offsetHeight-ta.clientHeight)+'px';}
function fitAll(){root.querySelectorAll('textarea.sc-input').forEach(fit);}
function attBar(){
  return '<div class="sc-attach-bar"><button class="sc-btn ghost" data-act="clip">'+L('클립보드','Clipboard')+'</button>'+
    '<label class="sc-btn ghost">'+L('이미지','Image')+'<input type="file" multiple accept="image/*" data-type="image"></label>'+
    '<label class="sc-btn ghost">'+L('오디오','Audio')+'<input type="file" multiple accept=".mp3,.m4a,audio/mpeg,audio/mp4,audio/x-m4a" data-type="audio"></label>'+
    '<label class="sc-btn ghost">PDF<input type="file" multiple accept="application/pdf" data-type="pdf"></label>'+
    '<label class="sc-btn ghost">MD<input type="file" multiple accept=".md,text/markdown" data-type="md"></label>'+
    '<label class="sc-btn ghost">HTML<input type="file" multiple accept=".html,text/html" data-type="html"></label>'+
    '<label class="sc-btn ghost">ZIP<input type="file" multiple accept=".zip,application/zip,application/x-zip-compressed" data-type="zip"></label></div>';
}
function pendHtml(){
  return pend.map((p,i)=>{
    const u=p.url,nm=esc(p.file.name);
    const inner=p.type==='image'?'<img src="'+u+'">':p.type==='audio'?'<audio controls src="'+u+'"></audio>':p.type==='pdf'?PdfView.phone()?'<div class="bd-pdf pdf-doc" data-src="'+u+'"></div>':'<iframe class="bd-pdf" src="'+u+'#navpanes=0&view=FitH"></iframe>':p.type==='md'?'<div class="md-doc" data-src="'+u+'"></div>':'<div class="bd-file">'+(p.type==='html'?'HTML':'ZIP')+' · '+nm+'</div>';
    return '<div class="bd-att bd-pend">'+inner+'<div class="bd-an">'+nm+' · '+Math.ceil(p.file.size/1024)+'KB</div><button class="bd-x" data-act="pdel" data-i="'+i+'">✕</button></div>';
  }).join('');
}
function edBlocksHtml(){
  return edit.blocks.map((b,i)=>'<div class="bd-eb">'+(b.f?attHtml(b):edBox('<textarea class="sc-input bd-et" data-i="'+i+'">'+esc(b.t)+'</textarea>'))+
    '<div class="bd-ec"><button class="bd-btn" data-act="up" data-i="'+i+'">↑</button><button class="bd-btn" data-act="down" data-i="'+i+'">↓</button><button class="bd-btn" data-act="bdel" data-i="'+i+'">✕</button></div></div>').join('')+
    '<button class="bd-btn" data-act="addtext">+ '+L('글단락','Text')+'</button>';
}
// 유튜브 링크는 주소에서 영상 id 와 시작·끝 초를 읽고, 글에 적은 구간이 있으면 그쪽을 쓴다
function secs(s){
  s=String(s||'').trim();
  if(/^\d+(:\d{1,2}){0,2}$/.test(s))return s.split(':').reduce((a,x)=>a*60+ +x,0);
  const m=s&&s.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
  return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):NaN;
}
function clock(n){
  if(!n)return '';
  const h=Math.floor(n/3600),p=x=>String(x).padStart(2,'0'),m=Math.floor(n/60)%60;
  return (h?h+':'+p(m):m)+':'+p(n%60);
}
function ytOf(lk){
  let u;try{u=new URL(lk.url);}catch(e){return null;}
  const host=u.hostname.replace(/^(www|m|music)\./,'');
  const m=host==='youtu.be'?u.pathname.match(/^\/([\w-]{11})(?:\/|$)/)
    :/^youtube(-nocookie)?\.com$/.test(host)?(u.pathname==='/watch'?[0,u.searchParams.get('v')]:u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{11})(?:\/|$)/)):null;
  if(!m||!/^[\w-]{11}$/.test(m[1]||''))return null;
  const q=k=>secs(u.searchParams.get(k))||0,own=q('t')||q('start');
  const start=lk.start==null?own:lk.start,end=lk.end==null?q('end'):lk.end;
  return {id:m[1],start,end,tall:/^\/shorts\//.test(u.pathname),
    page:start===own?lk.url:'https://www.youtube.com/watch?v='+m[1]+(start?'&t='+start+'s':'')};
}
function ytSrc(y,auto){
  const q=[y.start?'start='+y.start:'',y.end?'end='+y.end:'',auto?'autoplay=1':''].filter(Boolean).join('&');
  return 'https://www.youtube-nocookie.com/embed/'+y.id+(q?'?'+q:'');
}
function linkHtml(p){
  if(!p.link||!p.link.url)return '';
  const y=ytOf(p.link);
  if(y)return '<div class="bd-link"><span class="bd-lname">'+esc(p.link.name||p.link.url)+'</span><button class="bd-btn on" data-act="yt">'+L('바로보기','Watch here')+'</button><a class="bd-btn" href="'+esc(y.page)+'" target="_blank" rel="noopener">'+L('원본보기','Original')+'</a></div>'+
    '<iframe class="bd-yt'+(y.tall?' tall':'')+'" src="'+esc(ytSrc(y))+'" title="'+esc(p.link.name||p.title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
  return '<div class="bd-link"><span class="bd-lname">'+esc(p.link.name||p.link.url)+'</span><a class="bd-btn" href="'+esc(p.link.url)+'" target="_blank" rel="noopener">'+L('새창열기','Open')+'</a></div>';
}
function formHtml(){
  const isEd=!!edit,lk=(isEd&&edit.link)||{},y=ytOf(lk);
  return bar()+'<div class="sc-card bd-f"><div class="sc-stamp">'+(isEd?code(cur,edit.id):qcode(new Date()))+'</div>'+
    '<input class="bd-title" placeholder="'+L('제목','Title')+'" value="'+esc(isEd?edit.title:'')+'">'+
    (room==='3'?'<div class="bd-lin"><input class="bd-lname-in" placeholder="'+L('링크약칭','Link name')+'" value="'+esc(lk.name||'')+'"><input class="bd-lurl-in" placeholder="https://" value="'+esc(lk.url||'')+'"></div><div class="bd-lin bd-ytr"'+(y?' data-id="'+y.id+'"':' hidden')+'><span>'+L('재생 구간','Range')+'</span><input class="bd-yts" placeholder="'+L('시작 33:50','From 33:50')+'" value="'+(y?clock(y.start):'')+'"><span>~</span><input class="bd-yte" placeholder="'+L('끝 1:19:34','To 1:19:34')+'" value="'+(y?clock(y.end):'')+'"></div>':'')+
    (isEd?'<div class="bd-eblocks">'+edBlocksHtml()+'</div>':edBox('<textarea class="sc-input bd-body" placeholder="'+L('입력..','Write..')+'"></textarea>'))+
    '<div class="bd-pends">'+pendHtml()+'</div>'+attBar()+
    '<div class="sc-row"><button class="sc-btn" data-act="save">'+L('저장','Save')+'</button><button class="sc-btn ghost" data-act="cancel">'+L('취소','Cancel')+'</button><label class="bd-pin"><input type="checkbox" class="bd-pinck"'+(isEd&&edit.pin?' checked':'')+'> '+L('공지','Notice')+'</label></div><div class="bd-msg"></div></div>';
}
function render(){
  if(!root)return;
  root.innerHTML=mode==='view'?viewHtml():mode==='form'?formHtml():listHtml();
  const read=mode==='view'&&room==='1',sheet=mode==='view'&&!!root.querySelector('.bd-html');
  root.classList.toggle('bd-read',read);
  root.classList.toggle('bd-sheet',sheet);
  if(cur!=='w'&&wr.fit)wr.fit(read&&!sheet);
  if(mode==='form')fitAll();
  sheetFill();MdView.fill(root);PdfView.fill(root);
  if(mode==='view')Fig.mount(root);
  if(adm)hydrate();
  Hall.title();
}
async function hydrate(){
  const els=[...root.querySelectorAll('[data-f]')];
  for(const el of els){
    const f=el.dataset.f;if(blobs[f])continue;
    const h=await fetch(f,{method:'HEAD'}).catch(()=>null);if(h&&h.ok)continue;
    const r=await gh('/contents/'+f+'?ref=main',{headers:{Accept:'application/vnd.github.raw'}});if(!r.ok)continue;
    const bl=await r.blob(),t={pdf:'application/pdf',webp:'image/webp',png:'image/png',jpg:'image/jpeg',mp3:'audio/mpeg',m4a:'audio/mp4',zip:'application/zip',md:'text/markdown',html:'text/html'}[fileExt(f)]||bl.type;
    blobs[f]=URL.createObjectURL(new Blob([bl],{type:t}));
    root.querySelectorAll('[data-f="'+f+'"]').forEach(x=>{if(x.matches('.md-doc,.pdf-doc')){x.dataset.src=blobs[f];return;}const a=x.tagName==='A'?'href':'src';x.setAttribute(a,blobs[f]+(x.matches('.bd-pdf')?'#navpanes=0&view=FitH':''));});
    MdView.fill(root);PdfView.fill(root);
  }
}
function syncEdit(){if(!edit)return;root.querySelectorAll('.bd-et').forEach(t=>{edit.blocks[+t.dataset.i].t=t.value;});const ti=root.querySelector('.bd-title');if(ti)edit.title=ti.value;}

async function savePost(){
  if(busy)return;
  const title=root.querySelector('.bd-title').value.trim();
  if(!title){msg(L('제목을 넣으십시오.','Enter a title.'));return;}
  const pin=root.querySelector('.bd-pinck').checked;
  let link=null;
  if(room==='3'){
    const n=root.querySelector('.bd-lname-in').value.trim();let u=root.querySelector('.bd-lurl-in').value.trim();
    if(u&&!/^https?:\/\//i.test(u))u='https://'+u;
    if(!u){msg(L('링크를 넣으십시오.','Enter a link.'));return;}
    link={name:n||u,url:u};
    if(ytOf(link)){
      const s=root.querySelector('.bd-yts').value.trim(),t=root.querySelector('.bd-yte').value.trim();
      link.start=s?secs(s):0;link.end=t?secs(t):0;
      if(isNaN(link.start)||isNaN(link.end)){msg(L('재생 구간은 33:50 이나 1:19:34 처럼 적으십시오.','Write the range like 33:50 or 1:19:34.'));return;}
      if(link.end&&link.end<=link.start){msg(L('끝 시각이 시작 시각보다 뒤여야 합니다.','The end must be after the start.'));return;}
    }
  }
  const old=pin?posts().find(p=>p.pin&&(!edit||p.id!==edit.id)):null;
  if(old&&!confirm(L('기존 공지 「'+old.title+'」 를 지우고 새 공지를 올립니다.','The current notice "'+old.title+'" will be deleted.')))return;
  busy=true;
  try{
    if(edit){
      syncEdit();
      await load(cur);
      const p=posts().find(x=>x.id===edit.id);if(!p)throw new Error(L('원본 글이 없습니다.','Post not found.'));
      const used=Math.max(0,...files(p).concat(files(edit)).map(f=>+(f.match(/_(\d{2})(?:_[0-9a-z]+)?\.[^.]+$/)||[0,0])[1]));
      const added=await upload(cur,edit.id,pend,used);
      const blocks=edit.blocks.filter(b=>b.f||b.t.trim()).concat(added);
      const keep=blocks.concat((edit.en?p:p.en||{}).blocks||[]);
      const gone=[...new Set(files(p))].filter(f=>!keep.some(x=>x.f===f));
      msg(L('저장 중','Saving'));
      const oldFiles=old?(old.blocks||[]).filter(b=>b.f).map(b=>b.f):[];
      await saveBoard(cur,d=>{const q=d.posts.find(x=>x.id===edit.id);const v=edit.en?q.en:q;v.title=title;v.blocks=blocks;q.pin=pin;if(link)q.link=link;if(old)d.posts=d.posts.filter(x=>x.id!==old.id);},'게시판 글 수정 '+cur+' '+edit.id);
      for(const f of gone.concat(oldFiles))await delFile(f).catch(()=>{});
      if(old)await compact(cur);
      await sweep(cur);await syncShare(cur);
      view=edit.id;
    }else{
      await load(cur);
      if(old){
        msg(L('기존 공지 삭제 중','Deleting old notice'));
        const files=(old.blocks||[]).filter(b=>b.f).map(b=>b.f);
        await saveBoard(cur,d=>{d.posts=d.posts.filter(x=>x.id!==old.id);},'게시판 공지 교체 삭제 '+cur+' '+old.id);
        for(const f of files)await delFile(f).catch(()=>{});
        await sweep(cur);await syncShare(cur);
      }
      const id=old?old.id:freeSlot(posts());
      const body=root.querySelector('.bd-body').value;
      const added=await upload(cur,id,pend,0);
      const blocks=(body.trim()?[{t:body}]:[]).concat(added);
      msg(L('저장 중','Saving'));
      await saveBoard(cur,d=>{if(d.posts.some(p=>p.id===id))throw new Error(L('번호가 그사이 쓰였습니다. 다시 저장하십시오.','Number taken. Save again.'));d.posts.push(Object.assign({id,title,date:now(),pin,blocks,comments:[]},link?{link}:{}));},'게시판 글 '+cur+' '+id);
      view=id;
    }
    if(!edit)await syncShare(cur);
    pend=[];edit=null;mode='view';render();msg(L('저장했습니다. 방문자 화면 반영은 사이트 빌드 뒤입니다.','Saved. Visitors see it after the site rebuilds.'));
  }catch(e){msg(e.message);}
  busy=false;
}
async function saveComment(){
  if(busy)return;
  const t=root.querySelector('.bd-ct');if(!t||!t.value.trim())return;
  const text=t.value.trim(),parent=replyTo||0,pid=view;
  busy=true;
  try{
    await saveBoard(cur,d=>{const p=d.posts.find(x=>x.id===pid);p.comments=p.comments||[];
      const c={id:Math.max(0,...p.comments.map(x=>x.id))+1,parent,by:'Bs2FoB',op:1,date:now(),text};
      if(parent&&depth(p,{parent})>=2)throw new Error(L('답글 깊이 제한입니다.','Reply depth limit.'));
      p.comments.push(c);},'게시판 댓글 '+cur+' '+pid);
    replyTo=null;render();
  }catch(e){msg(e.message);}
  busy=false;
}
async function delComment(cid){
  if(!confirm(L('이 댓글과 그 답글을 지웁니까?','Delete this comment and its replies?')))return;
  const pid=view;
  try{await saveBoard(cur,d=>{const p=d.posts.find(x=>x.id===pid);const kill=new Set([cid]);let ch=true;
    while(ch){ch=false;p.comments.forEach(c=>{if(c.parent&&kill.has(c.parent)&&!kill.has(c.id)){kill.add(c.id);ch=true;}});}
    p.comments=p.comments.filter(c=>!kill.has(c.id));},'게시판 댓글 삭제 '+cur+' '+pid);render();}
  catch(e){msg(e.message);}
}
async function delPost(){
  if(!confirm(L('이 글을 지웁니까?','Delete this post?')))return;
  const pid=view;let files=[];
  try{
    await saveBoard(cur,d=>{const p=d.posts.find(x=>x.id===pid);files=(p.blocks||[]).filter(b=>b.f).map(b=>b.f);d.posts=d.posts.filter(x=>x.id!==pid);},'게시판 글 삭제 '+cur+' '+pid);
    mode='list';view=null;render();
    msg(L('삭제했습니다. 번호 정리 중입니다.','Deleted. Renumbering.'));
    for(const f of files)await delFile(f).catch(()=>{});
    await compact(cur);
    await sweep(cur);await syncShare(cur);
    render();msg(L('삭제와 번호 정리를 마쳤습니다.','Delete and renumbering done.'));
  }catch(e){mode='list';view=null;render();msg(e.message);}
}
async function clip(){
  try{
    const items=await navigator.clipboard.read();
    for(const it of items){const ty=it.types.find(t=>t.startsWith('image/'));if(!ty)continue;
      const f=new File([await it.getType(ty)],'clipboard.'+(ty.split('/')[1]||'png'),{type:ty});
      pend.push({file:f,type:'image',url:URL.createObjectURL(f)});root.querySelector('.bd-pends').innerHTML=pendHtml();return;}
    msg(L('클립보드에 이미지가 없습니다.','No image on the clipboard.'));
  }catch(e){msg(L('클립보드에 이미지가 없습니다.','No image on the clipboard.'));}
}

function onClick(e){
  const w=e.target.closest('.bd-wr');if(w){wr.onWrite(w.dataset.w,pg,part);return;}
  const pt=e.target.closest('[data-part]');if(pt){pg=0;if(cur==='w')part=pt.dataset.part;else pickBook(room,pt.dataset.part);render();if(cur!=='w')fetchCur();wr.onPart(part);return;}
  const r=e.target.closest('.bd-row');if(r){view=+r.dataset.id;mode='view';replyTo=null;render();window.toTop();return;}
  if(mode==='view'&&e.target.matches('.bd-att>img')){if(e.target.naturalWidth)zoomOpen(e.target);return;}
  const g=e.target.closest('[data-pg]');if(g){pg=+g.dataset.pg;render();return;}
  const a=e.target.closest('[data-act]');if(!a)return;
  const act=a.dataset.act,i=+a.dataset.i;
  if(act==='char'){const ta=a.closest('.sc-ed').querySelector('textarea'),s=ta.selectionStart,t=a.textContent;
    ta.value=ta.value.slice(0,s)+t+ta.value.slice(ta.selectionEnd);ta.selectionStart=ta.selectionEnd=s+t.length;ta.focus();fit(ta);return;}
  if(act==='book')wr.onBook(room);
  else if(act==='new'){edit=null;pend=[];mode='form';render();}
  else if(act==='list'){mode='list';view=null;render();}
  else if(act==='cancel'){pend=[];mode=edit?'view':'list';edit=null;render();}
  else if(act==='save')savePost();
  else if(act==='edit'){const p=posts().find(x=>x.id===view);edit={id:p.id,en:ver(p)===p.en,title:ver(p).title,pin:!!p.pin,link:p.link,blocks:JSON.parse(JSON.stringify(ver(p).blocks||[]))};pend=[];mode='form';render();}
  else if(act==='del')delPost();
  else if(act==='copy'){
    const u='https://bs2fob.com/s/b/'+code(cur,view)+'.html?lang='+lang;
    const done=()=>{a.textContent=L('복사됨','Copied');a.classList.add('done');setTimeout(()=>{a.textContent=L('URL 복사','Copy URL');a.classList.remove('done');},1500);};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,()=>prompt('URL',u));else prompt('URL',u);
  }
  else if(act==='yt'){const p=posts().find(x=>x.id===view),y=p&&ytOf(p.link||{});if(y)root.querySelector('.bd-yt').src=ytSrc(y,true);}
  else if(act==='clip')clip();
  else if(act==='pdel'){pend.splice(i,1);root.querySelector('.bd-pends').innerHTML=pendHtml();}
  else if(act==='up'||act==='down'||act==='bdel'||act==='addtext'){
    syncEdit();const B=edit.blocks;
    if(act==='up'&&i>0)[B[i-1],B[i]]=[B[i],B[i-1]];
    if(act==='down'&&i<B.length-1)[B[i+1],B[i]]=[B[i],B[i+1]];
    if(act==='bdel')B.splice(i,1);
    if(act==='addtext')B.push({t:''});
    root.querySelector('.bd-eblocks').innerHTML=edBlocksHtml();fitAll();
  }
  else if(act==='reply'){replyTo=+a.dataset.c;render();const t=root.querySelector('.bd-ct');if(t)t.focus();}
  else if(act==='ccancel'){replyTo=null;render();}
  else if(act==='csave')saveComment();
  else if(act==='cdel')delComment(+a.dataset.c);
}
function onChange(e){
  const inp=e.target;if(!inp.matches('input[type=file]'))return;
  for(const f of inp.files){
    if(inp.dataset.type==='audio'&&!/^(mp3|m4a)$/.test(fileExt(f.name))){msg(L('오디오는 mp3·m4a 만 받습니다.','Audio: mp3 or m4a only.'));continue;}
    pend.push({file:f,type:inp.dataset.type,url:URL.createObjectURL(f)});
  }
  inp.value='';root.querySelector('.bd-pends').innerHTML=pendHtml();MdView.fill(root);PdfView.fill(root);
}

// 유튜브 주소를 넣으면 재생 구간 칸을 열고 주소에 든 시각을 채운다
function syncRange(inp){
  let u=inp.value.trim();if(u&&!/^https?:\/\//i.test(u))u='https://'+u;
  const y=ytOf({url:u}),s=root.querySelector('.bd-yts'),t=root.querySelector('.bd-yte');
  const row=root.querySelector('.bd-ytr');
  row.hidden=!y;
  if(!y)return;
  const other=row.dataset.id&&row.dataset.id!==y.id;
  row.dataset.id=y.id;
  if(other||!s.value)s.value=clock(y.start);
  if(other||!t.value)t.value=clock(y.end);
}
function mount(el,opt){
  const stay=root&&root.isConnected;
  adm=opt.admin||'';lang=opt.lang||'ko';wr=opt;
  if(!stay||(!adm&&mode==='form')){mode='list';view=null;edit=null;pend=[];replyTo=null;pg=0;}
  if(!opt.keep||opt.sub!==room){pickBook(opt.sub,opt.part);mode='list';view=null;edit=null;pend=[];replyTo=null;pg=opt.page||0;}
  root=document.createElement('div');root.className='bd';
  el.innerHTML='';el.appendChild(root);
  root.addEventListener('click',onClick);root.addEventListener('change',onChange);
  root.addEventListener('input',e=>{if(e.target.matches('textarea.sc-input'))fit(e.target);else if(e.target.matches('.bd-lurl-in'))syncRange(e.target);});
  if(opt.open&&BOARDS.some(b=>b[0]===opt.open.room)){pickBook(opt.open.room,opt.open.part);view=opt.open.id||opt.open.was;mode='view';edit=null;pend=[];settle();}
  render();
  if(cur!=='w')fetchCur();
}
// 옮겨 온 글은 옛 스탬프(was)로 찾아 번호로 바꾼다
function settle(){if(typeof view!=='string'||!data[cur])return;const p=posts().find(x=>x.was===view);view=p?p.id:null;}
function fetchCur(){const k=cur,done=()=>{if(k===cur)settle();if(k===cur&&mode!=='form')render();};load(k).then(done,done);}
window.Board={mount,setup,books,addBook,PER,SUBS,partOf};
})();
