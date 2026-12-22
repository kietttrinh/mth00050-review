'use strict';
/* ====================== Graph lab ====================== */
function labRun(){
  const txt=document.getElementById('lab-in').value,dir=document.getElementById('lab-dir').checked;
  const k=Math.max(1,Math.min(8,parseInt(document.getElementById('lab-k').value)||2));
  const out=document.getElementById('lab-out');
  const E=[];const set=new Set();
  txt.split('\n').forEach(l=>{l=l.trim();if(!l||l[0]==='#')return;const t=l.split(/\s+/);if(t.length<2)return;E.push([t[0],t[1]]);set.add(t[0]);set.add(t[1]);});
  const V=[...set].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})),n=V.length,ix={};V.forEach((v,i)=>ix[v]=i);
  if(!n){out.innerHTML='<p class="tiny">Nhập ít nhất một cạnh, mỗi dòng dạng “u v”.</p>';return;}
  const m=E.length,M=Array.from({length:n},()=>Array(n).fill(0)),deg=Array(n).fill(0),din=Array(n).fill(0),dout=Array(n).fill(0),adj=V.map(()=>[]);
  E.forEach(([a,b])=>{const i=ix[a],j=ix[b];
    if(dir){M[i][j]++;dout[i]++;din[j]++;adj[i].push(b);}
    else{M[i][j]++;if(i!==j)M[j][i]++;deg[i]++;deg[j]++;adj[i].push(b);if(i!==j)adj[j].push(a);else adj[i].push(a);}
  });
  // weak connectivity
  const p=V.map((_,i)=>i);const f=x=>{while(p[x]!==x){p[x]=p[p[x]];x=p[x];}return x;};
  E.forEach(([a,b])=>{p[f(ix[a])]=f(ix[b]);});
  const comps=new Set(V.map((_,i)=>f(i))).size;
  // bipartite (ignoring direction)
  const nb=V.map(()=>[]);E.forEach(([a,b])=>{nb[ix[a]].push(ix[b]);nb[ix[b]].push(ix[a]);});
  const col=Array(n).fill(-1);let bip=true;
  for(let s=0;s<n&&bip;s++){if(col[s]!==-1)continue;col[s]=0;const q=[s];while(q.length&&bip){const u=q.shift();for(const v of nb[u]){if(col[v]===-1){col[v]=col[u]^1;q.push(v);}else if(col[v]===col[u]){bip=false;break;}}}}
  // Euler verdict
  let verdict;
  const active=V.map((_,i)=>i).filter(i=>dir?(din[i]+dout[i]>0):deg[i]>0);
  const ac=new Set(active.map(i=>f(i))).size;
  if(ac>1)verdict='Không có đường đi hay chu trình Euler: các đỉnh có cạnh nằm ở nhiều thành phần.';
  else if(!dir){const odd=V.filter((_,i)=>deg[i]%2);verdict=odd.length===0?'Có <b>chu trình Euler</b>: mọi đỉnh bậc chẵn.':odd.length===2?`Có <b>đường đi Euler</b> (không đóng) từ ${odd[0]} đến ${odd[1]}: đúng 2 đỉnh bậc lẻ.`:`Không có Euler: ${odd.length} đỉnh bậc lẻ (${odd.join(', ')}).`;}
  else{const st=[],en=[],bad=[];V.forEach((v,i)=>{const t=dout[i]-din[i];if(t===1)st.push(v);else if(t===-1)en.push(v);else if(t!==0)bad.push(v);});
    verdict=(!bad.length&&!st.length&&!en.length)?'Có <b>chu trình Euler</b>: mọi đỉnh có d⁺ = d⁻.':(!bad.length&&st.length===1&&en.length===1)?`Có <b>đường đi Euler</b> từ ${st[0]} đến ${en[0]}.`:'Không có Euler: điều kiện d⁺, d⁻ không thỏa.';}
  // matrix power
  let P=M.map(r=>r.slice());
  for(let t=1;t<k;t++){const Q=Array.from({length:n},()=>Array(n).fill(0));for(let i=0;i<n;i++)for(let j=0;j<n;j++){let s=0;for(let x=0;x<n;x++)s+=P[i][x]*M[x][j];Q[i][j]=s;}P=Q;}
  const tbl=(A,hl)=>`<div class="table-wrapper"><table><thead><tr><th></th>${V.map(v=>`<th>${v}</th>`).join('')}</tr></thead><tbody>${A.map((r,i)=>`<tr><th>${V[i]}</th>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const degRow=dir?`<tr><th>d⁺</th>${dout.map(x=>`<td>${x}</td>`).join('')}</tr><tr><th>d⁻</th>${din.map(x=>`<td>${x}</td>`).join('')}</tr>`:`<tr><th>deg</th>${deg.map(x=>`<td>${x}</td>`).join('')}</tr>`;
  const sumTxt=dir?`Σd⁺ = ${dout.reduce((a,b)=>a+b,0)}, Σd⁻ = ${din.reduce((a,b)=>a+b,0)}, m = ${m}`:`Σdeg = ${deg.reduce((a,b)=>a+b,0)} = 2m = ${2*m}`;
  out.innerHTML=`<p><b>n = ${n}, m = ${m}</b> &nbsp;·&nbsp; ${sumTxt} &nbsp;·&nbsp; thành phần liên thông (bỏ qua hướng): ${comps} &nbsp;·&nbsp; hai phía: ${bip?'<span class="ok">có</span>':'<span class="bad">không</span>'}</p>
  <table><thead><tr><th></th>${V.map(v=>`<th>${v}</th>`).join('')}</tr></thead><tbody>${degRow}</tbody></table>
  <h4>Danh sách kề</h4><p class="tiny">${V.map((v,i)=>`${v}: ${adj[i].length?adj[i].slice().sort().join(', '):'—'}`).join(' &nbsp;|&nbsp; ')}</p>
  <h4>Ma trận kề A</h4>${tbl(M)}
  <h4>A<sup>${k}</sup>: phần tử (i, j) là số walk độ dài ${k} từ i đến j</h4>${tbl(P)}
  <div class="verdict">${verdict}</div>`;
}
function initLab(){
  const b=document.getElementById('lab-go');if(!b)return;
  ['lab-in','lab-dir','lab-k'].forEach(id=>document.getElementById(id).addEventListener('input',labRun));
  b.addEventListener('click',labRun);labRun();
}

/* ====================== Small calculators ====================== */
function fmtBig(x){return x<1e6?Math.round(x).toLocaleString('vi-VN'):x.toExponential(2).replace('e+','×10^');}
function fmtTime(sec){
  if(sec<1)return 'dưới 1 giây';if(sec<60)return Math.round(sec)+' giây';if(sec<3600)return Math.round(sec/60)+' phút';
  if(sec<86400)return Math.round(sec/3600)+' giờ';if(sec<31557600)return Math.round(sec/86400)+' ngày';
  const y=sec/31557600;return y<1e6?Math.round(y).toLocaleString('vi-VN')+' năm':y.toExponential(1).replace('e+','×10^')+' năm';
}
function initTsp(){
  const r=document.getElementById('tsp-n');if(!r)return;
  const run=()=>{
    const n=+r.value;document.getElementById('tsp-nv').textContent=n;
    let f=1;for(let i=2;i<=n-1;i++)f*=i;const hk=Math.pow(2,n)*n*n,ops=1e8;
    document.getElementById('tsp-out').innerHTML=`<table><thead><tr><th>Cách làm</th><th class="n">Số phép tính</th><th class="n">Thời gian (10<sup>8</sup> phép/giây)</th></tr></thead><tbody>
    <tr><td>Vét cạn, (n−1)! tour</td><td class="n">${fmtBig(f)}</td><td class="n">${fmtTime(f/ops)}</td></tr>
    <tr><td>Held–Karp, 2<sup>n</sup>·n²</td><td class="n">${fmtBig(hk)}</td><td class="n">${fmtTime(hk/ops)}</td></tr></tbody></table>`;
  };
  r.addEventListener('input',run);run();
}
function initEulerCalc(){
  const r=document.getElementById('eu-n');if(!r)return;
  const run=()=>{
    const n=+r.value;document.getElementById('eu-nv').textContent=n;const m=n*(n-1)/2;
    document.getElementById('eu-out').innerHTML=`<table><thead><tr><th>Đồ thị đầy đủ K<sub>${n}</sub> (m = ${fmtBig(m)})</th><th class="n">Số phép tính</th><th class="n">Thời gian (10<sup>8</sup>/giây)</th></tr></thead><tbody>
    <tr><td>Fleury, |E|²</td><td class="n">${fmtBig(m*m)}</td><td class="n">${fmtTime(m*m/1e8)}</td></tr>
    <tr><td>Hierholzer, |E|</td><td class="n">${fmtBig(m)}</td><td class="n">${fmtTime(m/1e8)}</td></tr></tbody></table>`;
  };
  r.addEventListener('input',run);run();
}
function initChooser(){
  const ids=['ch-w','ch-neg','ch-scope'];if(!document.getElementById(ids[0]))return;
  const run=()=>{
    const w=document.getElementById('ch-w').value,neg=document.getElementById('ch-neg').value,sc=document.getElementById('ch-scope').value;
    let t;
    if(w==='no')t=sc==='one'?'<b>BFS</b>: O(n+m). Đường có ít cạnh nhất. Không cần heap.':'<b>BFS từ mỗi đỉnh</b>: O(n(n+m)); với n nhỏ và cần cả ma trận khoảng cách thì Floyd–Warshall viết ngắn hơn.';
    else if(neg==='no')t=sc==='one'?'<b>Dijkstra</b>: O((n+m) log n) với heap, O(n²) với mảng (đồ thị dày).':'<b>Floyd–Warshall</b> O(n³) khi n nhỏ (≲ 400) và cần ma trận; hoặc <b>Dijkstra n lần</b> O(n(n+m) log n) khi đồ thị thưa.';
    else t=sc==='one'?'<b>Bellman–Ford</b>: O(nm), phát hiện được chu trình âm. Dijkstra sai vì cố định nhãn quá sớm.':'<b>Floyd–Warshall</b>: O(n³), chu trình âm hiện ra ở d[i][i] &lt; 0.';
    document.getElementById('ch-out').innerHTML=t;
  };
  ids.forEach(i=>document.getElementById(i).addEventListener('change',run));run();
}

/* ====================== Static content built from data ====================== */
/* ---- code blocks: highlight.js (vendored, see NOTICES.md) and upstream-style buttons ---- */
function copyText(t){
  try{return navigator.clipboard.writeText(t);}catch(_){}
  const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy');}catch(_){}ta.remove();return Promise.resolve();
}
function addButtons(pre,getText,extra){
  if(pre.querySelector(':scope > .buttons'))return;
  const box=document.createElement('div');box.className='buttons';
  const b=document.createElement('button');b.type='button';b.className='clip-button';b.title='Copy to clipboard';b.setAttribute('aria-label','Copy to clipboard');
  const tip=document.createElement('i');tip.className='tooltiptext';tip.textContent='Copied!';b.appendChild(tip);
  b.addEventListener('click',()=>{Promise.resolve(copyText(getText())).then(()=>{b.classList.add('tooltipped');setTimeout(()=>b.classList.remove('tooltipped'),1200);});});
  box.appendChild(b);if(extra)extra(box);pre.appendChild(box);
}
const CHILI={does_not_compile:['?','Mã này không chạy được'],panics:['!','Mã này ném ngoại lệ khi chạy'],not_desired_behavior:['≠','Mã này chạy nhưng cho kết quả không mong muốn']};
function addChili(pre,code){
  for(const k in CHILI){
    if(!code.classList.contains(k))continue;
    const box=document.createElement('div');box.className='ferris-container';
    const src=(window.BOOK?window.BOOK.href('assets/img/chili.png'):'assets/img/chili.png');
    box.innerHTML=`<span class="chili"><img class="ferris ferris-large" src="${src}" alt="${CHILI[k][1]}" title="${CHILI[k][1]}"><b class="mark">${CHILI[k][0]}</b></span>`;
    pre.appendChild(box);
  }
}
function fillCode(){
  document.querySelectorAll('pre > code[data-code]').forEach(el=>{const c=CODE[el.dataset.code];if(c)el.textContent=c;});
  document.querySelectorAll('pre > code').forEach(code=>{
    if(code.closest('.trace')||code.classList.contains('hljs'))return;
    code.classList.add('language-python');
    if(window.hljs)hljs.highlightBlock(code);
    const pre=code.parentElement;
    addButtons(pre,()=>code.textContent);
    addChili(pre,code);
  });
}
function loadDone(){try{return new Set(JSON.parse(localStorage.getItem('mth50-done')||'[]'));}catch(e){return new Set();}}
function saveDone(s){try{localStorage.setItem('mth50-done',JSON.stringify([...s]));}catch(e){}}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
const SEC_PAGE={'s-repr':'graph/representation.html','s-bfs':'graph/bfs-dfs.html','s-euler':'graph/euler.html','s-ham':'graph/hamilton-tsp.html','s-sp':'graph/shortest-paths.html','s-tree':'tree/trees.html','s-mst':'tree/mst.html','s-flow':'network/flow-networks.html','s-proof':'review/proofs.html'};
function bookHref(p){return window.BOOK?window.BOOK.href(p):p;}
function exHref(id){return (document.getElementById(id)?'':bookHref('appendix/exercises.html'))+'#'+id;}
function renderEx(){
  const host=document.getElementById('ex-host');if(!host)return;
  const done=loadDone();let html='';
  EX.forEach(sec=>{
    html+=`<div class="ex" id="${sec.id}"><h3>${esc(sec.title)} <span class="tiny" id="cnt-${sec.id}"></span></h3>
    <p class="back"><a href="${bookHref(SEC_PAGE[sec.sec]||'index.html')}">Xem lại phần lý thuyết</a></p>
    <h4>Dạng bài thường gặp</h4><ul class="pats">${sec.pats.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
    ${sec.more.length?`<div class="more"><b>Tìm thêm bài:</b> ${sec.more.map(([l,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(l)}</a>`).join('')}</div>`:''}
    <div class="table-wrapper"><table class="xt"><thead><tr><th></th><th>Bài</th><th>Nguồn</th><th>Dạng, kỹ thuật</th><th>Mức</th><th>Gợi ý</th></tr></thead><tbody>
    ${sec.rows.map((r,i)=>{const key=sec.id+':'+i,ck=done.has(key);return `<tr class="${ck?'done':''}"><td><input type="checkbox" data-k="${key}" data-s="${sec.id}" aria-label="Đã làm" ${ck?'checked':''}></td><td>${r.u?`<a href="${r.u}" target="_blank" rel="noopener">${esc(r.n)}</a>`:esc(r.n)}</td><td>${esc(r.s)}</td><td>${esc(r.t)}</td><td><span class="badge ${LV[r.l]}">${r.l}</span></td><td>${esc(r.h)}</td></tr>`;}).join('')}
    </tbody></table></div></div>`;
  });
  host.innerHTML=html;
  host.addEventListener('change',e=>{
    const c=e.target.closest('input[data-k]');if(!c)return;
    const d=loadDone();c.checked?d.add(c.dataset.k):d.delete(c.dataset.k);saveDone(d);
    c.closest('tr').classList.toggle('done',c.checked);counts();
  });
  counts();
}
function counts(){
  const d=loadDone();let tot=0,got=0;
  EX.forEach(s=>{const g=s.rows.filter((_,i)=>d.has(s.id+':'+i)).length;tot+=s.rows.length;got+=g;const el=document.getElementById('cnt-'+s.id);if(el)el.textContent=`(${g}/${s.rows.length} đã làm)`;});
  const p=document.getElementById('prog');if(p)p.textContent=`Bài tập: ${got}/${tot}`;
}
function renderSites(){
  const t=document.getElementById('sites');if(!t)return;
  t.innerHTML=`<thead><tr><th>Trang</th><th>Có gì</th><th>Dùng thế nào</th></tr></thead><tbody>`+SITES.map(s=>`<tr><td><a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a></td><td>${esc(s[2])}</td><td>${esc(s[3])}</td></tr>`).join('')+'</tbody>';
}
function renderPlan(){
  const t=document.getElementById('plan-t');if(!t)return;
  t.innerHTML=`<thead><tr><th>Giai đoạn</th><th>Nội dung</th><th>Việc cần xong</th><th>Bài tập</th></tr></thead><tbody>`+PLAN.map(p=>`<tr><td>${p[0]}</td><td>${esc(p[1])}</td><td>${esc(p[2])}</td><td>${p[3].split(', ').map(x=>`<a href="${exHref(x)}" data-jump>${x}</a>`).join(', ')}</td></tr>`).join('')+'</tbody>';
}
function renderJumps(){
  document.querySelectorAll('[data-ex]').forEach(box=>{
    const ids=box.dataset.ex.split(' ');
    box.innerHTML='<strong>Luyện tập:</strong> '+ids.map(id=>{const s=EX.find(x=>x.id===id);return s?`<a href="${exHref(id)}" data-jump>${esc(s.title)}</a>`:'';}).filter(Boolean).join(', ')+'.';
  });
}
/* In-page jumps used by exercise chips: scroll smoothly and flash the target. */
function initNav(){
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-jump]');if(!a)return;
    const id=a.getAttribute('href').split('#')[1],t=id&&document.getElementById(id);if(!t)return;
    e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'});
    try{history.replaceState(null,'','#'+id);}catch(x){}
    if(t.classList.contains('ex')){t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash');}
  });
}
function renderMath(){
  try{if(window.renderMathInElement)renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});}catch(e){}
}
function boot(){
  // Each step is isolated so that a page lacking one widget never blocks the rest (in particular renderMath).
  [fillCode,renderEx,renderSites,renderPlan,renderJumps,()=>window.TraceViewer&&TraceViewer.mountAll(),initLab,initTsp,initEulerCalc,initChooser,initNav,renderMath]
    .forEach(f=>{try{f();}catch(e){console.error(f.name,e);}});
  if(location.hash){const t=document.getElementById(location.hash.slice(1));if(t)setTimeout(()=>t.scrollIntoView(),50);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
