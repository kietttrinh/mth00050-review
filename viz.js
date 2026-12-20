'use strict';
/* ====================== Step player (SVG graph + controls) ====================== */
const NS='http://www.w3.org/2000/svg';
const R=17;
function S(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
function H(tag,cls,html,parent){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(parent)parent.appendChild(e);return e;}

class Player{
  constructor(root,o){
    this.o=o;this.root=root;this.i=0;this.timer=null;this.steps=[];
    root.classList.add('viz');
    if(o.modes){
      const tb=H('div','vz-tabs',null,root);this.tabs={};
      Object.keys(o.modes).forEach(k=>{const b=H('button','vz-tab',k,tb);b.type='button';b.addEventListener('click',()=>this.mode(k));this.tabs[k]=b;});
    }
    if(o.nodes){
      this.svg=S('svg',{viewBox:`0 0 ${o.w||580} ${o.h||310}`,class:'vz-svg',role:'img','aria-label':o.label||'đồ thị minh họa'},root);
      this.build();
    }
    const c=H('div','vz-ctl',null,root);
    const mk=(t,l,f)=>{const b=H('button','vz-btn',t,c);b.type='button';b.title=l;b.setAttribute('aria-label',l);b.addEventListener('click',f);return b;};
    mk('⏮','Về đầu',()=>this.go(0));
    mk('‹ Trước','Bước trước',()=>this.go(this.i-1));
    this.playBtn=mk('▶ Tự chạy','Tự chạy hoặc dừng',()=>this.toggle());
    mk('Sau ›','Bước sau',()=>this.go(this.i+1));
    mk('⏭','Đến cuối',()=>this.go(this.steps.length-1));
    this.rng=H('input','vz-rng',null,c);this.rng.type='range';this.rng.min=0;this.rng.value=0;this.rng.setAttribute('aria-label','Chọn bước');
    this.rng.addEventListener('input',()=>this.go(+this.rng.value));
    this.cnt=H('span','vz-cnt','',c);
    this.exp=H('div','vz-exp',null,root);
    this.side=H('div','vz-side',null,root);
    if(o.modes)this.mode(Object.keys(o.modes)[0]);else this.setSteps(o.steps);
  }
  geom(e){
    const a=this.o.nodes[e.u],b=this.o.nodes[e.v];
    const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;
    const c=e.curve||0,cx=mx-dy/L*c,cy=my+dx/L*c;
    const sdx=cx-a[0],sdy=cy-a[1],sl=Math.hypot(sdx,sdy)||1;
    const x1=a[0]+sdx/sl*R,y1=a[1]+sdy/sl*R;
    const edx=b[0]-cx,edy=b[1]-cy,el=Math.hypot(edx,edy)||1;
    const x2=b[0]-edx/el*R,y2=b[1]-edy/el*R;
    return{d:`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`,lx:.25*x1+.5*cx+.25*x2,ly:.25*y1+.5*cy+.25*y2,ax:edx/el,ay:edy/el,x2,y2};
  }
  build(){
    const o=this.o;this.eg=S('g',{},this.svg);this.ng=S('g',{},this.svg);this.E=[];this.N={};
    o.edges.forEach(e=>{
      const g=this.geom(e),grp=S('g',{class:'ed'},this.eg);
      S('path',{d:g.d},grp);
      if(e.dir){
        const px=-g.ay,py=g.ax,bx=g.x2-g.ax*11,by=g.y2-g.ay*11;
        S('polygon',{points:`${g.x2},${g.y2} ${bx+px*5},${by+py*5} ${bx-px*5},${by-py*5}`},grp);
      }
      const lb=S('text',{x:g.lx,y:g.ly+4,'text-anchor':'middle',class:'el'},grp);
      this.E.push({grp,lb,e});
    });
    for(const id in o.nodes){
      const [x,y]=o.nodes[id],g=S('g',{class:'nd'},this.ng);
      S('circle',{cx:x,cy:y,r:R},g);
      const t=S('text',{x,y:y+5,'text-anchor':'middle',class:'nt'},g);
      const sb=S('text',{x,y:y+R+14,'text-anchor':'middle',class:'ns'},g);
      this.N[id]={g,t,sb};
    }
  }
  mode(k){
    if(this.tabs)for(const n in this.tabs)this.tabs[n].classList.toggle('on',n===k);
    this.setSteps(this.o.modes[k]());
  }
  setSteps(s){this.stop();this.steps=s;this.rng.max=Math.max(0,s.length-1);this.go(0);}
  go(i){
    this.i=Math.max(0,Math.min(this.steps.length-1,i));
    this.rng.value=this.i;this.render();
    if(this.timer&&this.i>=this.steps.length-1)this.stop();
  }
  render(){
    const st=this.steps[this.i];if(!st)return;
    if(this.N){
      for(const id in this.N){
        const n=this.N[id];
        n.g.setAttribute('class','nd '+((st.n&&st.n[id])||''));
        n.t.textContent=(st.nt&&st.nt[id]!=null)?st.nt[id]:id;
        n.sb.textContent=(st.nl&&st.nl[id]!=null)?st.nl[id]:'';
      }
      this.E.forEach((E,idx)=>{
        E.grp.setAttribute('class','ed '+((st.e&&st.e[idx])||''));
        E.lb.textContent=(st.el&&st.el[idx]!=null)?st.el[idx]:(E.e.w!=null?E.e.w:'');
      });
    }
    this.exp.innerHTML=st.html||'';this.side.innerHTML=st.side||'';
    this.cnt.textContent=`${this.i+1} / ${this.steps.length}`;
  }
  toggle(){
    if(this.timer){this.stop();return;}
    if(this.i>=this.steps.length-1)this.go(0);
    this.playBtn.textContent='⏸ Dừng';
    this.timer=setInterval(()=>this.go(this.i+1),1300);
  }
  stop(){if(this.timer){clearInterval(this.timer);this.timer=null;}if(this.playBtn)this.playBtn.textContent='▶ Tự chạy';}
}

/* ====================== Shared graphs ====================== */
const G10={
  nodes:{A:[50,150],C:[120,55],B:[120,245],D:[210,150],J:[300,215],E:[300,85],H:[405,160],I:[405,265],F:[485,60],G:[530,190]},
  edges:[['A','C',2],['B','J',2],['J','E',2],['C','D',3],['D','B',3],['J','H',3],['A','D',4],['J','I',4],['D','J',5],['A','B',5],['F','G',5],['F','H',5],['G','H',6],['E','F',7],['H','I',7],['D','E',7],['E','H',8]].map(([u,v,w])=>({u,v,w}))
};
const E1={
  nodes:{A:[60,235],B:[60,70],C:[170,150],D:[300,65],H:[300,235],G:[430,150]},
  edges:[{u:'A',v:'B'},{u:'B',v:'C'},{u:'C',v:'A'},{u:'C',v:'D'},{u:'C',v:'H'},{u:'D',v:'G'},{u:'G',v:'H'},{u:'D',v:'H',curve:14},{u:'D',v:'H',curve:-14}]
};
const TREE={
  nodes:{A:[290,40],B:[160,120],C:[420,120],D:[95,205],E:[225,205],G:[355,205],H:[485,205]},
  edges:[['A','B'],['A','C'],['B','D'],['B','E'],['C','G'],['C','H']].map(([u,v])=>({u,v}))
};
const HEAP={
  nodes:{1:[290,40],2:[170,115],3:[410,115],4:[110,195],5:[230,195],6:[350,195]},
  edges:[[1,2],[1,3],[2,4],[2,5],[3,6]].map(([u,v])=>({u,v}))
};
const NET={
  nodes:{s:[40,150],a:[170,60],b:[170,240],c:[345,60],d:[345,240],t:[500,150]},
  edges:[['s','a',10],['s','b',10],['a','b',2],['a','c',4],['a','d',8],['b','d',9],['c','t',10],['d','c',6],['d','t',10]].map(([u,v,w])=>({u,v,w,dir:true}))
};
const BFG={
  nodes:{s:[60,150],t:[190,50],x:[400,50],y:[190,250],z:[400,250]},
  edges:[['s','t',6,0],['s','y',7,0],['t','x',5,0],['t','y',8,0],['t','z',-4,0],['x','t',-2,22],['y','x',-3,0],['y','z',9,0],['z','s',2,-45],['z','x',7,0]].map(([u,v,w,curve])=>({u,v,w,curve,dir:true}))
};
const FWG={
  nodes:{A:[60,150],B:[190,55],C:[340,55],D:[470,150]},
  edges:[['A','B',5],['A','D',10],['B','C',3],['C','D',1]].map(([u,v,w])=>({u,v,w,dir:true}))
};

function adjOf(G){
  const a={};for(const v in G.nodes)a[v]=[];
  G.edges.forEach((e,idx)=>{a[e.u].push({v:e.v,w:e.w,idx});if(!e.dir)a[e.v].push({v:e.u,w:e.w,idx});});
  for(const v in a)a[v].sort((p,q)=>p.v<q.v?-1:p.v>q.v?1:p.idx-q.idx);
  return a;
}
const fin=x=>x===Infinity?'∞':x;

/* ====================== Step generators ====================== */
function bfsSteps(G,s){
  const adj=adjOf(G),seen=new Set([s]),q=[s],dist={[s]:0},nc={[s]:'q'},ec={},nl={[s]:'0'},steps=[];
  const snap=html=>steps.push({n:{...nc},e:{...ec},nl:{...nl},html,side:`<p><b>Hàng đợi (FIFO, lấy từ đầu):</b> [${q.join(', ')}]</p>`});
  snap(`Bắt đầu: đưa <b>${s}</b> vào hàng đợi với khoảng cách 0. Số dưới mỗi đỉnh là số cạnh từ ${s}.`);
  while(q.length){
    const u=q.shift();nc[u]='cur';
    snap(`Lấy <b>${u}</b> ra khỏi đầu hàng đợi, xét các láng giềng theo thứ tự chữ cái.`);
    const added=[];
    for(const {v,idx} of adj[u]){
      if(!seen.has(v)){seen.add(v);dist[v]=dist[u]+1;ec[idx]='pick';nc[v]='q';nl[v]=String(dist[v]);q.push(v);added.push(v);}
    }
    nc[u]='fix';
    snap(added.length?`Đỉnh mới: <b>${added.join(', ')}</b> (khoảng cách ${dist[u]+1}); đưa vào cuối hàng. Cạnh xanh là cạnh của cây BFS.`:`<b>${u}</b> không có láng giềng mới.`);
  }
  steps.push({...steps[steps.length-1],html:`Xong. Mọi đỉnh nhận khoảng cách đúng bằng số cạnh ít nhất từ ${s}. Các cạnh xanh tạo cây khung BFS.`});
  return steps;
}
function dfsSteps(G,s){
  const adj=adjOf(G),seen=new Set(),stk=[],nc={},ec={},steps=[];
  const snap=html=>steps.push({n:{...nc},e:{...ec},html,side:`<p><b>Ngăn xếp đệ quy (đường đang đi):</b> ${stk.join(' → ')||'—'}</p>`});
  function go(u){
    seen.add(u);stk.push(u);nc[u]='cur';
    snap(`Vào <b>${u}</b> và đánh dấu đã thăm.`);
    for(const {v,idx} of adj[u]){
      if(!seen.has(v)){ec[idx]='pick';go(v);nc[u]='cur';snap(`Quay lại <b>${u}</b>, xét tiếp láng giềng kế.`);}
      else if(ec[idx]===undefined){ec[idx]='rej';snap(`${u} thấy <b>${v}</b> đã thăm: cạnh ${u}${v} là cạnh ngược (tạo chu trình), không đi.`);}
    }
    nc[u]='fix';stk.pop();
    snap(`<b>${u}</b> hết láng giềng chưa thăm: quay lui.`);
  }
  go(s);
  steps.push({...steps[steps.length-1],html:'Xong. Cạnh xanh là cây DFS, cạnh đỏ nét đứt là cạnh ngược. DFS đi sâu nên cây thường dài và hẹp hơn cây BFS.'});
  return steps;
}
function dijkstraSteps(G,s,target){
  const adj=adjOf(G),names=Object.keys(G.nodes).sort(),d={},par={},pe={},fixed=new Set(),steps=[],ec={};let cur=null;
  names.forEach(v=>d[v]=Infinity);d[s]=0;
  const nl=()=>{const o={};names.forEach(v=>o[v]=fin(d[v]));return o;};
  const nc=()=>{const o={};fixed.forEach(v=>o[v]='fix');if(cur)o[cur]='cur';return o;};
  const table=()=>`<table class="tbl"><tr><th>đỉnh</th>${names.map(v=>`<th>${v}</th>`).join('')}</tr><tr><th>d</th>${names.map(v=>`<td class="${fixed.has(v)?'fx':''}${v===cur?' cu':''}">${fin(d[v])}</td>`).join('')}</tr><tr><th>cha</th>${names.map(v=>`<td>${par[v]||'—'}</td>`).join('')}</tr></table><p class="tiny">Ô nền xanh đậm là đỉnh đã cố định, ô viền cam là đỉnh vừa chọn.</p>`;
  const push=html=>steps.push({n:nc(),e:{...ec},nl:nl(),html,side:table()});
  push(`Khởi tạo: d[${s}] = 0, mọi đỉnh khác = ∞. Chưa đỉnh nào được cố định.`);
  for(let it=0;it<names.length;it++){
    let u=null;for(const v of names)if(!fixed.has(v)&&d[v]<Infinity&&(u===null||d[v]<d[u]))u=v;
    if(u===null)break;
    cur=u;push(`Chọn đỉnh chưa cố định có <b>d nhỏ nhất</b>: <b>${u}</b> (d = ${d[u]}). Mọi đường khác đến ${u} phải đi qua một đỉnh chưa cố định có d ≥ ${d[u]}, rồi cộng thêm trọng số không âm, nên không thể ngắn hơn.`);
    fixed.add(u);const ups=[];
    for(const {v,w,idx} of adj[u]){
      if(fixed.has(v))continue;
      if(d[u]+w<d[v]){d[v]=d[u]+w;if(pe[v]!==undefined)delete ec[pe[v]];par[v]=u;pe[v]=idx;ec[idx]='pick';ups.push(`d[${v}] = ${d[u]}+${w} = ${d[v]}`);}
    }
    cur=null;
    push(ups.length?`Cố định <b>${u}</b>, nới lỏng các cạnh ra khỏi ${u}: ${ups.join('; ')}.`:`Cố định <b>${u}</b>; không nhãn nào được cải thiện.`);
  }
  if(target&&d[target]<Infinity){
    const pe2={},pn={},arr=[target];let v=target;pn[v]='cur';
    while(v!==s){pe2[pe[v]]='path';v=par[v];pn[v]='cur';arr.push(v);}
    const e2={};for(const k in ec)e2[k]='dim';Object.assign(e2,pe2);
    steps.push({n:{...nc(),...pn},e:e2,nl:nl(),html:`Lần ngược theo cột “cha” từ ${target}: <b>${arr.reverse().join(' → ')}</b>, độ dài <b>${d[target]}</b>.`,side:table()});
  }
  return steps;
}
function primSteps(G,s){
  const names=Object.keys(G.nodes),inT=new Set([s]),ec={},steps=[],picked=[];let total=0;
  const nc=()=>{const o={};inT.forEach(v=>o[v]='fix');return o;};
  const side=c=>`<p><b>Tổng trọng số:</b> ${total}</p><p><b>Cạnh đã chọn:</b> ${picked.join(', ')||'—'}</p>`+(c?`<p><b>Cạnh ứng viên</b> (một đầu trong cây, một đầu ngoài): ${c}</p>`:'');
  steps.push({n:nc(),e:{},html:`Bắt đầu từ <b>${s}</b>: cây chỉ có một đỉnh.`,side:side()});
  while(inT.size<names.length){
    const cands=[];
    G.edges.forEach((e,idx)=>{if(inT.has(e.u)!==inT.has(e.v))cands.push({idx,e});});
    if(!cands.length)break;
    const e2={...ec};cands.forEach(c=>e2[c.idx]='cand');
    cands.sort((x,y)=>x.e.w-y.e.w||x.idx-y.idx);const best=cands[0];
    steps.push({n:nc(),e:e2,html:`Các cạnh ứng viên (cam). Nhỏ nhất: <b>${best.e.u}${best.e.v}</b> (${best.e.w}).`,side:side(cands.map(c=>`${c.e.u}${c.e.v}(${c.e.w})`).join(', '))});
    const nv=inT.has(best.e.u)?best.e.v:best.e.u;
    inT.add(nv);ec[best.idx]='pick';total+=best.e.w;picked.push(`${best.e.u}${best.e.v}(${best.e.w})`);
    steps.push({n:nc(),e:{...ec},html:`Chọn <b>${best.e.u}${best.e.v}</b>, thêm đỉnh <b>${nv}</b> vào cây.`,side:side()});
  }
  steps.push({n:nc(),e:{...ec},html:`Xong: ${names.length-1} cạnh, tổng trọng số <b>${total}</b>.`,side:side()});
  return steps;
}
function kruskalSteps(G){
  const names=Object.keys(G.nodes),p={};names.forEach(v=>p[v]=v);
  const find=x=>{while(p[x]!==x)x=p[x];return x;};
  const order=G.edges.map((e,idx)=>({e,idx})).sort((a,b)=>a.e.w-b.e.w||a.idx-b.idx);
  const ec={},status=[],steps=[];let total=0,cnt=0;
  const comps=()=>{const m={};names.forEach(v=>{const r=find(v);(m[r]=m[r]||[]).push(v);});return Object.values(m);};
  const nc=()=>{const o={};comps().forEach(c=>{if(c.length>1)c.forEach(v=>o[v]='seen');});return o;};
  const side=()=>`<p><b>Tổng:</b> ${total} &nbsp; <b>Số cạnh:</b> ${cnt}/${names.length-1}</p><p><b>Thành phần liên thông:</b> ${comps().map(c=>'{'+c.join('')+'}').join(' ')}</p><p class="kl">${status.join(' ')}</p>`;
  steps.push({n:{},e:{},html:`Sắp cạnh tăng dần: ${order.map(o=>o.e.u+o.e.v+'('+o.e.w+')').join(', ')}. Ban đầu mỗi đỉnh là một thành phần riêng.`,side:side()});
  for(const {e,idx} of order){
    if(cnt===names.length-1)break;
    const a=find(e.u),b=find(e.v),nm=e.u+e.v;
    if(a!==b){
      p[a]=b;ec[idx]='pick';total+=e.w;cnt++;status.push(`<span class="ok">${nm}✓</span>`);
      steps.push({n:nc(),e:{...ec},html:`Xét <b>${nm}</b> (${e.w}): ${e.u} và ${e.v} ở hai thành phần khác nhau, nên <b>nhận</b> và gộp hai thành phần.`,side:side()});
    }else{
      ec[idx]='rej';status.push(`<span class="bad">${nm}✗</span>`);
      steps.push({n:nc(),e:{...ec},html:`Xét <b>${nm}</b> (${e.w}): ${e.u} và ${e.v} đã cùng thành phần, thêm cạnh này sẽ tạo chu trình, nên <b>loại</b>.`,side:side()});
    }
  }
  steps.push({n:nc(),e:{...ec},html:`Đủ ${names.length-1} cạnh, dừng; các cạnh còn lại không cần xét. Tổng trọng số <b>${total}</b>, trùng với Prim.`,side:side()});
  return steps;
}
function hierSteps(G,start){
  const adj=adjOf(G),used=G.edges.map(()=>false),ptr={};for(const v in adj)ptr[v]=0;
  const stack=[{v:start,via:null}],path=[],ec={},steps=[];
  const nm=idx=>G.edges[idx].u+G.edges[idx].v;
  const side=()=>`<p><b>Stack:</b> ${stack.map(x=>x.v).join(' ')}</p><p><b>Kết quả (ghi khi pop):</b> ${path.join(' ')||'—'}</p>`;
  steps.push({n:{[start]:'cur'},e:{},html:`Bắt đầu ở <b>${start}</b>. Quy tắc: nhìn đỉnh trên cùng của stack; còn cạnh chưa dùng thì đi theo (push), hết cạnh thì pop và ghi vào kết quả.`,side:side()});
  while(stack.length){
    const top=stack[stack.length-1],v=top.v;
    while(ptr[v]<adj[v].length&&used[adj[v][ptr[v]].idx])ptr[v]++;
    if(ptr[v]<adj[v].length){
      const {v:w,idx}=adj[v][ptr[v]];used[idx]=true;ec[idx]='pick';stack.push({v:w,via:idx});
      steps.push({n:{[w]:'cur'},e:{...ec},html:`Từ <b>${v}</b> còn cạnh ${nm(idx)} chưa dùng: đi tới <b>${w}</b>, đánh dấu cạnh đã dùng (xanh lá).`,side:side()});
    }else{
      stack.pop();path.push(v);if(top.via!==null)ec[top.via]='path';
      steps.push({n:{[v]:'fix'},e:{...ec},html:`<b>${v}</b> hết cạnh chưa dùng: pop và ghi vào kết quả. Cạnh dẫn tới ${v} chuyển sang xanh dương (đã chốt vào chu trình).`,side:side()});
    }
  }
  const fin2=path.slice().reverse();
  steps.push({n:{},e:{...ec},html:`Stack rỗng. Kết quả ghi theo thứ tự ngược, nên đảo lại: <b>${fin2.join(' → ')}</b> (${fin2.length-1} cạnh, đủ ${G.edges.length}).`,side:side()});
  return steps;
}
function travSteps(kind){
  const kids={A:['B','C'],B:['D','E'],C:['G','H']},out=[],steps=[];
  const rule={pre:'Nút – Trái – Phải',in:'Trái – Nút – Phải',post:'Trái – Phải – Nút',level:'Từng tầng, trái sang phải (BFS)'};
  const visit=(v,why)=>{out.push(v);const n={};out.forEach(x=>n[x]='fix');n[v]='cur';steps.push({n,e:{},html:`Thăm <b>${v}</b> (thứ ${out.length}). ${why}`,side:`<p><b>Quy tắc:</b> ${rule[kind]}</p><p><b>Kết quả:</b> ${out.join(' ')}</p>`});};
  steps.push({n:{},e:{},html:`Cây hoàn hảo cao 2 có 7 nút. Quy tắc ${kind==='level'?'level-order':kind+'-order'}: <b>${rule[kind]}</b>.`,side:`<p><b>Kết quả:</b> —</p>`});
  if(kind==='level'){
    const q=['A'];
    while(q.length){const v=q.shift();visit(v,'Lấy từ đầu hàng đợi; con của nó xếp vào cuối hàng.');(kids[v]||[]).forEach(c=>q.push(c));}
  }else{
    const rec=v=>{
      if(!v)return;const [l,r]=kids[v]||[];
      if(kind==='pre')visit(v,'Thăm nút ngay khi tới, trước khi xuống hai con.');
      rec(l);
      if(kind==='in')visit(v,'Cây con trái đã xong, giờ thăm nút rồi mới sang phải.');
      rec(r);
      if(kind==='post')visit(v,'Cả hai cây con đã xong, nút được thăm sau cùng.');
    };
    rec('A');
  }
  return steps;
}
function heapSteps(){
  const arr=a=>`<p><b>Mảng (đánh số từ 1):</b> [${a.join(', ')}]</p>`;
  return[
    {nt:{1:9,2:7,3:8,4:3,5:5,6:6},html:'Max-heap: mỗi nút ≥ hai con của nó. Mảng [9, 7, 8, 3, 5, 6]. Con của nút i là 2i và 2i+1.',side:arr([9,7,8,3,5,6])},
    {nt:{1:9,2:7,3:8,4:3,5:5,6:6},n:{1:'cur'},html:'<b>pop()</b>: giá trị lớn nhất luôn ở gốc, đọc ra là <b>9</b> (O(1)).',side:arr([9,7,8,3,5,6])},
    {nt:{1:6,2:7,3:8,4:3,5:5,6:6},n:{1:'cur',6:'gone'},e:{4:'dim'},html:'Đưa phần tử cuối (6) lên gốc rồi xóa vị trí cuối. Hình dạng cây vẫn đủ, nhưng gốc có thể vi phạm điều kiện heap.',side:arr([6,7,8,3,5])},
    {nt:{1:6,2:7,3:8,4:3,5:5,6:6},n:{1:'cur',2:'q',3:'q',6:'gone'},e:{4:'dim'},html:'Heapify: so 6 với hai con 7 và 8. Con lớn nhất là <b>8</b> > 6, nên đổi chỗ 6 với 8.',side:arr([6,7,8,3,5])},
    {nt:{1:8,2:7,3:6,4:3,5:5,6:6},n:{1:'fix',3:'cur',6:'gone'},e:{4:'dim'},html:'Sau khi đổi: [8, 7, 6, 3, 5]. Nút 6 ở vị trí 3 có con ở vị trí 6, nhưng vị trí đó đã bị xóa, nên không còn con để so: dừng.',side:arr([8,7,6,3,5])},
    {nt:{1:8,2:7,3:6,4:3,5:5,6:6},n:{1:'fix',2:'fix',3:'fix',4:'fix',5:'fix',6:'gone'},e:{4:'dim'},html:'Kết quả heap mới: [8, 7, 6, 3, 5]. Heapify đi từ gốc xuống nhiều nhất bằng chiều cao cây, nên một lần pop tốn <b>O(log n)</b>.',side:arr([8,7,6,3,5])}
  ];
}
function ekSteps(){
  const N=['s','a','b','c','d','t'],ix={};N.forEach((v,i)=>ix[v]=i);const n=N.length;
  const cap=Array.from({length:n},()=>Array(n).fill(0)),idxOf={};
  NET.edges.forEach((e,i)=>{cap[ix[e.u]][ix[e.v]]+=e.w;idxOf[ix[e.u]+','+ix[e.v]]=i;});
  const res=cap.map(r=>r.slice()),flowE=NET.edges.map(()=>0),steps=[],log=[];let total=0;
  const labels=()=>{const o={};NET.edges.forEach((e,i)=>o[i]=`${flowE[i]}/${e.w}`);return o;};
  const side=()=>`<p><b>Giá trị luồng hiện tại:</b> ${total}</p>`+(log.length?`<ol class="tiny">${log.map(x=>`<li>${x}</li>`).join('')}</ol>`:'');
  const srcT={s:'src',t:'src'};
  steps.push({n:{...srcT},e:{},el:labels(),html:'Mạng: nhãn <b>f/c</b> là luồng hiện tại trên sức chứa. Ban đầu luồng bằng 0. Mỗi vòng lặp: BFS tìm đường tăng luồng trên đồ thị phần dư (Edmonds–Karp).',side:side()});
  for(;;){
    const par=Array(n).fill(-1);par[0]=0;const q=[0];
    while(q.length&&par[5]===-1){const u=q.shift();for(let v=0;v<n;v++)if(par[v]===-1&&res[u][v]>0){par[v]=u;q.push(v);}}
    if(par[5]===-1)break;
    let b=Infinity,v=5;const seq=[5];
    while(v!==0){const u=par[v];b=Math.min(b,res[u][v]);v=u;seq.push(u);}
    seq.reverse();
    const e={},nn={...srcT};let back=false;
    for(let k=0;k<seq.length-1;k++){
      const u=seq[k],w=seq[k+1],key=u+','+w;
      if(idxOf[key]!==undefined)e[idxOf[key]]='path';else{e[idxOf[w+','+u]]='cand';back=true;}
      if(!nn[N[w]])nn[N[w]]='cur';
    }
    const ps=seq.map(i=>N[i]).join('→');
    steps.push({n:nn,e,el:labels(),html:`BFS tìm được đường tăng luồng <b>${ps}</b>. Nút cổ chai (sức chứa dư nhỏ nhất dọc đường) = <b>${b}</b>.${back?' Đường dùng cạnh ngược (cam): hoàn lại bớt luồng đã đẩy.':''}`,side:side()});
    for(let k=0;k<seq.length-1;k++){
      const u=seq[k],w=seq[k+1],key=u+','+w;
      res[u][w]-=b;res[w][u]+=b;
      if(idxOf[key]!==undefined)flowE[idxOf[key]]+=b;else flowE[idxOf[w+','+u]]-=b;
    }
    total+=b;log.push(`${ps}: +${b}`);
    steps.push({n:{...srcT},e:{},el:labels(),html:`Đẩy ${b} đơn vị dọc đường: giảm sức chứa dư các cạnh thuận, tăng sức chứa dư các cạnh ngược. Luồng = <b>${total}</b>.`,side:side()});
  }
  const seen=new Set([0]),q=[0];
  while(q.length){const u=q.shift();for(let v=0;v<n;v++)if(!seen.has(v)&&res[u][v]>0){seen.add(v);q.push(v);}}
  const cut={},nn={};let cs=0;const names=[];
  seen.forEach(i=>nn[N[i]]='fix');nn.t='src';
  NET.edges.forEach((e,i)=>{if(seen.has(ix[e.u])&&!seen.has(ix[e.v])){cut[i]='pick';cs+=e.w;names.push(e.u+e.v+'('+e.w+')');}});
  steps.push({n:nn,e:cut,el:labels(),html:`Không còn đường tăng luồng. Luồng cực đại = <b>${total}</b>. Các đỉnh còn tới được từ s trong đồ thị phần dư (xanh đậm) tạo phía S của lát cắt nhỏ nhất; cạnh cắt (xanh lá): ${names.join(', ')} có tổng sức chứa <b>${cs}</b> = luồng cực đại.`,side:side()});
  return steps;
}
function bfSteps(){
  const names=Object.keys(BFG.nodes),d={},par={},steps=[];names.forEach(v=>d[v]=Infinity);d.s=0;
  const nl=()=>{const o={};names.forEach(v=>o[v]=fin(d[v]));return o;};
  const side=()=>`<table class="tbl"><tr><th>đỉnh</th>${names.map(v=>`<th>${v}</th>`).join('')}</tr><tr><th>d</th>${names.map(v=>`<td>${fin(d[v])}</td>`).join('')}</tr></table>`;
  steps.push({nl:nl(),html:'Khởi tạo d[s] = 0, còn lại ∞. Mỗi vòng nới lỏng <b>tất cả</b> cạnh theo thứ tự đã cho; cần tối đa n−1 = 4 vòng, vòng thứ 5 để kiểm tra chu trình âm.',side:side()});
  for(let r=1;r<=names.length;r++){
    const ch=[],e={},n={};
    BFG.edges.forEach((ed,i)=>{
      if(d[ed.u]!==Infinity&&d[ed.u]+ed.w<d[ed.v]){d[ed.v]=d[ed.u]+ed.w;par[ed.v]=ed.u;e[i]='pick';n[ed.v]='cur';ch.push(`d[${ed.v}] = ${d[ed.v]} (qua ${ed.u}${ed.v})`);}
    });
    let html;
    if(r<names.length)html=`Vòng ${r}: ${ch.length?ch.join('; '):'<b>không có gì thay đổi</b>, có thể dừng sớm.'}`;
    else html=ch.length?`Vòng ${r} (kiểm tra): vẫn cải thiện được, nghĩa là có chu trình âm.`:`Vòng ${r} (kiểm tra): không còn cải thiện, nên không có chu trình âm đến được từ s. Kết quả đúng: ${names.map(v=>v+'='+d[v]).join(', ')}.`;
    steps.push({n,e,nl:nl(),html,side:side()});
  }
  return steps;
}
function fwSteps(){
  const N=['A','B','C','D'],d=N.map((_,i)=>N.map((_,j)=>i===j?0:Infinity));
  FWG.edges.forEach(e=>{d[N.indexOf(e.u)][N.indexOf(e.v)]=e.w;});
  const tbl=ch=>`<table class="tbl"><tr><th></th>${N.map(v=>`<th>${v}</th>`).join('')}</tr>${d.map((r,i)=>`<tr><th>${N[i]}</th>${r.map((x,j)=>`<td class="${ch&&ch.has(i+','+j)?'ch':''}">${fin(x)}</td>`).join('')}</tr>`).join('')}</table>`;
  const steps=[{n:{},html:'Ma trận khoảng cách ban đầu d₀: 0 trên đường chéo, trọng số cạnh nếu có, ∞ nếu không.',side:tbl()}];
  for(let k=0;k<N.length;k++){
    const ch=new Set(),msgs=[];
    for(let i=0;i<N.length;i++)for(let j=0;j<N.length;j++){
      if(d[i][k]+d[k][j]<d[i][j]){const nv=d[i][k]+d[k][j];msgs.push(`d[${N[i]}][${N[j]}] = d[${N[i]}][${N[k]}] + d[${N[k]}][${N[j]}] = ${d[i][k]}+${d[k][j]} = ${nv}`);d[i][j]=nv;ch.add(i+','+j);}
    }
    steps.push({n:{[N[k]]:'cur'},html:`Cho phép dùng <b>${N[k]}</b> làm đỉnh trung gian (k = ${k+1}). ${msgs.length?'Ô cải thiện (cam): '+msgs.join('; ')+'.':'Không ô nào cải thiện.'}`,side:tbl(ch)});
  }
  return steps;
}

/* ====================== Mount visualizers ====================== */
function mount(id,o){const r=document.getElementById(id);if(r)return new Player(r,o);}
function mountAll(){
  mount('viz-bfs',{nodes:G10.nodes,edges:G10.edges,label:'Đồ thị 10 đỉnh',modes:{'BFS từ A':()=>bfsSteps(G10,'A'),'DFS từ A':()=>dfsSteps(G10,'A')}});
  mount('viz-hier',{nodes:E1.nodes,edges:E1.edges,h:300,label:'Đồ thị Euler ví dụ 1',steps:hierSteps(E1,'C')});
  mount('viz-dij',{nodes:G10.nodes,edges:G10.edges,label:'Dijkstra trên đồ thị 10 đỉnh',steps:dijkstraSteps(G10,'A','G')});
  mount('viz-bf',{nodes:BFG.nodes,edges:BFG.edges,h:300,label:'Bellman–Ford',steps:bfSteps()});
  mount('viz-fw',{nodes:FWG.nodes,edges:FWG.edges,h:210,label:'Floyd–Warshall',steps:fwSteps()});
  mount('viz-trav',{nodes:TREE.nodes,edges:TREE.edges,h:250,label:'Cây nhị phân',modes:{'Pre-order':()=>travSteps('pre'),'In-order':()=>travSteps('in'),'Post-order':()=>travSteps('post'),'Level-order':()=>travSteps('level')}});
  mount('viz-heap',{nodes:HEAP.nodes,edges:HEAP.edges,h:250,label:'Heap',steps:heapSteps()});
  mount('viz-mst',{nodes:G10.nodes,edges:G10.edges,label:'MST',modes:{'Prim từ A':()=>primSteps(G10,'A'),'Kruskal':()=>kruskalSteps(G10)}});
  mount('viz-flow',{nodes:NET.nodes,edges:NET.edges,h:300,label:'Mạng luồng',steps:ekSteps()});
}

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
  const tbl=(A,hl)=>`<div class="tblwrap"><table class="tbl"><tr><th></th>${V.map(v=>`<th>${v}</th>`).join('')}</tr>${A.map((r,i)=>`<tr><th>${V[i]}</th>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const degRow=dir?`<tr><th>d⁺</th>${dout.map(x=>`<td>${x}</td>`).join('')}</tr><tr><th>d⁻</th>${din.map(x=>`<td>${x}</td>`).join('')}</tr>`:`<tr><th>deg</th>${deg.map(x=>`<td>${x}</td>`).join('')}</tr>`;
  const sumTxt=dir?`Σd⁺ = ${dout.reduce((a,b)=>a+b,0)}, Σd⁻ = ${din.reduce((a,b)=>a+b,0)}, m = ${m}`:`Σdeg = ${deg.reduce((a,b)=>a+b,0)} = 2m = ${2*m}`;
  out.innerHTML=`<p><b>n = ${n}, m = ${m}</b> &nbsp;·&nbsp; ${sumTxt} &nbsp;·&nbsp; thành phần liên thông (bỏ qua hướng): ${comps} &nbsp;·&nbsp; hai phía: ${bip?'<span class="ok">có</span>':'<span class="bad">không</span>'}</p>
  <table class="tbl"><tr><th></th>${V.map(v=>`<th>${v}</th>`).join('')}</tr>${degRow}</table>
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
    document.getElementById('tsp-out').innerHTML=`<table class="dt"><tr><th>Cách làm</th><th class="n">Số phép tính</th><th class="n">Thời gian (10<sup>8</sup> phép/giây)</th></tr>
    <tr><td>Vét cạn, (n−1)! tour</td><td class="n">${fmtBig(f)}</td><td class="n">${fmtTime(f/ops)}</td></tr>
    <tr><td>Held–Karp, 2<sup>n</sup>·n²</td><td class="n">${fmtBig(hk)}</td><td class="n">${fmtTime(hk/ops)}</td></tr></table>`;
  };
  r.addEventListener('input',run);run();
}
function initEulerCalc(){
  const r=document.getElementById('eu-n');if(!r)return;
  const run=()=>{
    const n=+r.value;document.getElementById('eu-nv').textContent=n;const m=n*(n-1)/2;
    document.getElementById('eu-out').innerHTML=`<table class="dt"><tr><th>Đồ thị đầy đủ K<sub>${n}</sub> (m = ${fmtBig(m)})</th><th class="n">Số phép tính</th><th class="n">Thời gian (10<sup>8</sup>/giây)</th></tr>
    <tr><td>Fleury, |E|²</td><td class="n">${fmtBig(m*m)}</td><td class="n">${fmtTime(m*m/1e8)}</td></tr>
    <tr><td>Hierholzer, |E|</td><td class="n">${fmtBig(m)}</td><td class="n">${fmtTime(m/1e8)}</td></tr></table>`;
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
/* ---- tô màu cú pháp Python (tự viết, không cần thư viện) ---- */
const PY_KW=new Set('False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const PY_BI=new Set('print len range sum min max sorted reversed list dict set tuple enumerate zip any all abs int float str iter next isinstance map filter self frozenset bool type repr'.split(' '));
const PY_RE=/(#[^\n]*)|((?:[rRbBfFuU]{1,2})?(?:'''[\s\S]*?'''|"""[\s\S]*?"""|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"))|(\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g;
function hlPython(src){
  const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  let out='',prev='',m;PY_RE.lastIndex=0;
  while((m=PY_RE.exec(src))){
    if(m[1]){out+=`<span class="tk-c">${e(m[1])}</span>`;}
    else if(m[2]){out+=`<span class="tk-s">${e(m[2])}</span>`;prev='';}
    else if(m[3]){out+=`<span class="tk-n">${m[3]}</span>`;prev='';}
    else if(m[4]){
      const w=m[4];
      if(PY_KW.has(w))out+=`<span class="tk-k">${w}</span>`;
      else if(prev==='def'||prev==='class')out+=`<span class="tk-f">${w}</span>`;
      else if(PY_BI.has(w))out+=`<span class="tk-b">${w}</span>`;
      else out+=w;
      prev=w;
    }else{out+=e(m[5]);if(!/\s/.test(m[5]))prev='';}
  }
  return out;
}
function copyText(t){
  try{return navigator.clipboard.writeText(t);}catch(_){}
  const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy');}catch(_){}ta.remove();return Promise.resolve();
}
function fillCode(){
  document.querySelectorAll('[data-code]').forEach(el=>{
    const c=CODE[el.dataset.code];if(!c)return;
    el.innerHTML=hlPython(c);
    const pre=el.closest('details');if(!pre||pre.querySelector('.copy'))return;
    const b=document.createElement('button');b.type='button';b.className='copy';b.textContent='Sao chép';
    b.addEventListener('click',()=>{Promise.resolve(copyText(c)).then(()=>{b.textContent='Đã chép';setTimeout(()=>{b.textContent='Sao chép';},1400);});});
    pre.appendChild(b);
  });
}
function loadDone(){try{return new Set(JSON.parse(localStorage.getItem('mth50-done')||'[]'));}catch(e){return new Set();}}
function saveDone(s){try{localStorage.setItem('mth50-done',JSON.stringify([...s]));}catch(e){}}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function renderEx(){
  const host=document.getElementById('ex-host');if(!host)return;
  const done=loadDone();let html='';
  EX.forEach(sec=>{
    html+=`<div class="ex" id="${sec.id}"><h3>${esc(sec.title)} <span class="tiny" id="cnt-${sec.id}"></span></h3>
    <p class="back"><a href="#${sec.sec}" data-jump>↑ Quay lại phần lý thuyết</a></p>
    <h4>Dạng bài thường gặp</h4><ul class="pats">${sec.pats.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
    ${sec.more.length?`<div class="more"><b>Tìm thêm bài:</b> ${sec.more.map(([l,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(l)}</a>`).join('')}</div>`:''}
    <div class="tblwrap"><table class="dt xt"><tr><th></th><th>Bài</th><th>Nguồn</th><th>Dạng, kỹ thuật</th><th>Mức</th><th>Gợi ý</th></tr>
    ${sec.rows.map((r,i)=>{const key=sec.id+':'+i,ck=done.has(key);return `<tr class="${ck?'done':''}"><td><input type="checkbox" data-k="${key}" data-s="${sec.id}" aria-label="Đã làm" ${ck?'checked':''}></td><td>${r.u?`<a href="${r.u}" target="_blank" rel="noopener">${esc(r.n)}</a>`:esc(r.n)}</td><td>${esc(r.s)}</td><td>${esc(r.t)}</td><td><span class="badge ${LV[r.l]}">${r.l}</span></td><td>${esc(r.h)}</td></tr>`;}).join('')}
    </table></div></div>`;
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
  t.innerHTML=`<tr><th>Trang</th><th>Có gì</th><th>Dùng thế nào</th></tr>`+SITES.map(s=>`<tr><td><a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a></td><td>${esc(s[2])}</td><td>${esc(s[3])}</td></tr>`).join('');
}
function renderPlan(){
  const t=document.getElementById('plan-t');if(!t)return;
  t.innerHTML=`<tr><th>Giai đoạn</th><th>Nội dung</th><th>Việc cần xong</th><th>Bài tập</th></tr>`+PLAN.map(p=>`<tr><td>${p[0]}</td><td>${esc(p[1])}</td><td>${esc(p[2])}</td><td>${p[3].split(', ').map(x=>`<a href="#${x}" data-jump>${x}</a>`).join(', ')}</td></tr>`).join('');
}
function renderJumps(){
  document.querySelectorAll('[data-ex]').forEach(box=>{
    const ids=box.dataset.ex.split(' ');
    box.innerHTML='<span class="lbl">Luyện tập:</span>'+ids.map(id=>{const s=EX.find(x=>x.id===id);return s?`<a class="jump" href="#${id}" data-jump>${esc(s.title)} ↓</a>`:'';}).join('');
  });
}
function initNav(){
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');if(!a)return;
    const id=a.getAttribute('href').slice(1),t=document.getElementById(id);if(!t)return;
    e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'});
    try{history.replaceState(null,'','#'+id);}catch(x){}
    if(t.classList.contains('ex')){t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash');}
    document.getElementById('rail').classList.remove('open');
  });
  const mb=document.getElementById('menu-btn');
  if(mb)mb.addEventListener('click',()=>document.getElementById('rail').classList.toggle('open'));
  const links=[...document.querySelectorAll('#rail a')],map={};
  links.forEach(a=>map[a.getAttribute('href').slice(1)]=a);
  try{
    const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){links.forEach(l=>l.classList.remove('on'));const a=map[en.target.id];if(a)a.classList.add('on');}});},{rootMargin:'-20% 0px -70% 0px'});
    Object.keys(map).forEach(id=>{const el=document.getElementById(id);if(el)io.observe(el);});
  }catch(e){}
}
function renderMath(){
  try{if(window.renderMathInElement)renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});}catch(e){}
}
function boot(){
  fillCode();renderEx();renderSites();renderPlan();renderJumps();
  mountAll();initLab();initTsp();initEulerCalc();initChooser();initNav();renderMath();
  if(location.hash){const t=document.getElementById(location.hash.slice(1));if(t)setTimeout(()=>t.scrollIntoView(),50);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
