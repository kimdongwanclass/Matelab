"use strict";
/* 수학 실험실 공통 부품: 수식 읽기(파서) · 그래프 판 · 수식 키패드 · 조절 부품
   외부 라이브러리 없이 동작한다 (오프라인·file:// 에서도 열림). */

/* ===== 숫자 표시 ===== */
function fmt(v,d=3){
  if(typeof v!=="number"||isNaN(v)) return "—";
  if(!isFinite(v)) return v>0?"∞":"−∞";
  let r=+v.toFixed(d); if(Object.is(r,-0)) r=0;
  let s=Math.abs(r)>=1e7?r.toExponential(2):String(r);
  return s.replace("-","−");
}
const sgn=(v,d=3)=>(v<0?"− ":"+ ")+fmt(Math.abs(v),d);
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
const frac=(n,d)=>`<span class="fr"><span class="nu">${n}</span><span class="de">${d}</span></span>`;
/* π의 배수(π/12 단위)면 분수꼴로 */
function piFmt(v,html){
  const n=Math.round(v/(Math.PI/12));
  if(Math.abs(v-n*Math.PI/12)>1e-9) return fmt(v,2);
  if(n===0) return "0";
  const g=gcd(n,12), a=Math.abs(n)/g, b=12/g, s=n<0?"−":"";
  const top=(a===1?"":a)+"π";
  return b===1?s+top:(html?s+frac(top,b):s+top+"/"+b);
}
/* ===== 정확한 값으로 표시 (분수 · 근호 · π) =====
   소수 대신 교과서에 나오는 모양으로 보여 준다. 알아볼 수 없는 수만 소수로 둔다. */
const rtH=s=>`<span class="rt"><span>√</span><span class="rb">${s}</span></span>`;
/* 가까운 유리수 [분자, 분모] (분모 maxQ 이하), 없으면 null */
function ratOf(v,maxQ=12,tol=1e-9){
  if(typeof v!=="number"||!isFinite(v)) return null;
  for(let q=1;q<=maxQ;q++){ const t=v*q, p=Math.round(t); if(Math.abs(t-p)<tol*Math.max(1,Math.abs(t))) return [p,q]; }
  return null;
}
/* n = s²·m (m은 제곱인수가 없는 수) */
function sqfree(n){ let s=1, m=n; for(let i=2;i*i<=m;i++) while(m%(i*i)===0){ m/=i*i; s*=i; } return [s,m]; }
const SQF=[]; for(let n=2;n<=110;n++) if(sqfree(n)[0]===1) SQF.push(n);
/* 유리수 계산 [분자, 분모] */
const Q={
  of(v,maxQ=1000){ return ratOf(v,maxQ,1e-10)||[v,1]; },
  ok:a=>Number.isInteger(a[0])&&Number.isInteger(a[1]),
  red(a){ let [n,d]=a; if(d<0){ n=-n; d=-d; } if(Q.ok([n,d])){ const g=gcd(n,d)||1; n/=g; d/=g; } else { n=n/d; d=1; } return [n,d]; },
  add:(a,b)=>Q.red([a[0]*b[1]+b[0]*a[1],a[1]*b[1]]),
  mul:(a,b)=>Q.red([a[0]*b[0],a[1]*b[1]]),
  div:(a,b)=>Q.red([a[0]*b[1],a[1]*b[0]]),
  neg:a=>[-a[0],a[1]], abs:a=>[Math.abs(a[0]),a[1]],
  val:a=>a[0]/a[1],
  str(a,html=true){ const [n,d]=a; if(d===1||!Q.ok(a)) return fmt(n/d); return (n<0?"−":"")+(html?frac(Math.abs(n),d):Math.abs(n)+"/"+d); }
};
/* (p + q√n)/r  (모두 정수) 를 보기 좋게.  o.pm: ± 로 한 번에, o.i: 허수 단위 i 붙이기 */
function surd(p,q,n,r,html=true,o={}){
  if(r<0){ p=-p; q=-q; r=-r; }
  const g=gcd(gcd(p,q),r)||1; p/=g; q/=g; r/=g;
  if(n===1&&!o.i&&!o.pm){ p+=q; q=0; }
  if(q===0) return Q.str(Q.red([p,r]),html);
  const aq=Math.abs(q);
  const R=n===1?(aq===1&&o.i?"":aq)+(o.i?"<i>i</i>":""):(aq===1?"":aq)+(html?rtH(n):"√"+n)+(o.i?(html?"<i>i</i>":"i"):"");
  if(p===0){ const sg=o.pm?"±":q<0?"−":""; return r===1?sg+R:sg+(html?frac(R,r):R+"/"+r); }
  const num=fmt(p)+(o.pm?" ± ":q<0?" − ":" + ")+R;
  return r===1?num:(html?frac(num,r):"("+num+")/"+r);
}
/* √(P/Q) (P, Q는 정수) → [정수 s, m, 분모]  즉 s√m / 분모 */
function rootOfRat(P,Qd){ const [s,m]=sqfree(P*Qd); const g=gcd(s,Qd)||1; return [s/g,m,Qd/g]; }
/* 수 하나를 정확한 모양으로 알아보기 → {p,q,n,r} 또는 {pi,p,r} 또는 null */
function exParts(v){
  if(typeof v!=="number"||!isFinite(v)) return null;
  let r=ratOf(v,12); if(r) return {p:r[0],q:0,n:1,r:r[1]};
  const k=v*1000; if(Math.abs(k-Math.round(k))<1e-9*Math.max(1,Math.abs(k))) return null;      /* 2.05 같은 소수는 그대로 */
  r=ratOf(v/Math.PI,12); if(r) return {pi:1,p:r[0],r:r[1]};
  r=ratOf(v*v,144); if(r&&r[0]>0&&r[0]*r[1]<4e6){ const [s,m,d]=rootOfRat(r[0],r[1]); if(m<1000) return {p:0,q:v<0?-s:s,n:m,r:d}; }
  for(let d=1;d<=12;d++){ const t=v*d;
    for(const n of SQF){ const w=Math.sqrt(n);
      for(let q=1;q<=12;q++) for(const sg of [1,-1]){ const p=t-sg*q*w, pr=Math.round(p);
        if(Math.abs(p-pr)<1e-8&&Math.abs(pr)<=200) return {p:pr,q:sg*q,n,r:d}; } } }
  return null;
}
/* 정확한 모양(없으면 소수 d자리).  html=false 면 그래프 위에 쓸 글자로 */
function ex(v,html=true,d=3){
  const e=exParts(v); if(!e) return fmt(v,d);
  if(e.pi){ if(e.p===0) return "0"; const a=Math.abs(e.p), top=(a===1?"":a)+"π", s=e.p<0?"−":""; return e.r===1?s+top:s+(html?frac(top,e.r):top+"/"+e.r); }
  return surd(e.p,e.q,e.n,e.r,html);
}
const sgnx=v=>(v<0?"− ":"+ ")+ex(Math.abs(v));
/* 이차방정식 ax² + bx + c = 0 의 근을 정확한 모양으로 (계수가 유리수일 때) */
function quadRoots(a,b,c){
  const qa=Q.of(a), qb=Q.of(b), qc=Q.of(c); if(![qa,qb,qc].every(Q.ok)) return null;
  const L=[qa,qb,qc].reduce((l,x)=>l*x[1]/gcd(l,x[1]),1), A=qa[0]*L/qa[1], B=qb[0]*L/qb[1], C=qc[0]*L/qc[1], D=B*B-4*A*C;
  if(!Number.isSafeInteger(D)||Math.abs(D)>1e12) return null;
  const [s,m]=D===0?[0,1]:sqfree(Math.abs(D)), one=(sg,html)=>surd(-B,sg*s,m,2*A,html,{i:D<0});
  const lo=A>0?-1:1;                                   /* 작은 근의 부호 */
  return {D, lo:[one(lo,true),one(lo,false)], hi:[one(-lo,true),one(-lo,false)], pm:m===1&&D>0?null:surd(-B,s,m,2*A,true,{pm:1,i:D<0})};
}
/* 다항식 계수(높은 차수부터, 수 또는 [분자,분모]) → 보기 좋은 식 */
function polyHTML(c,v="x"){
  const out=[], n=c.length-1;
  c.forEach((k,i)=>{
    const isQ=Array.isArray(k), kv=isQ?k[0]/k[1]:k;
    const p=n-i; if(Math.abs(kv)<1e-12) return;
    const a=Math.abs(kv);
    const term=((p===0||Math.abs(a-1)>1e-12)?(isQ?Q.str(Q.abs(k)):ex(a)):"")+(p>0?`<i>${v}</i>`+(p>1?`<sup>${p}</sup>`:""):"");
    out.push((kv<0?(out.length?" − ":"−"):(out.length?" + ":""))+term);
  });
  return out.join("")||"0";
}

/* ===== 수식 읽기 ===== */
const FNAMES=["sqrt","floor","sin","cos","tan","log","abs","ln"];
function tokenize(src){
  const s=src.replace(/\s+/g,"").replace(/[×·∙]/g,"*").replace(/÷/g,"/").replace(/[−–]/g,"-")
    .replace(/π/g,"pi").replace(/√/g,"sqrt").replace(/²/g,"^2").replace(/³/g,"^3")
    .replace(/≤|=</g,"<=").replace(/≥|=>/g,">=");
  const t=[]; let i=0;
  while(i<s.length){
    const c=s[i];
    if(/[0-9.]/.test(c)){
      let j=i; while(j<s.length&&/[0-9.]/.test(s[j])) j++;
      const raw=s.slice(i,j), v=parseFloat(raw);
      if(isNaN(v)||(raw.match(/\./g)||[]).length>1) throw new Error("숫자를 다시 확인해 주세요");
      t.push({k:"num",v}); i=j; continue;
    }
    if(/[a-zA-Z]/.test(c)){
      const rest=s.slice(i).toLowerCase();
      if(rest.startsWith("pi")){t.push({k:"var",v:"pi"});i+=2;continue}
      const f=FNAMES.find(n=>rest.startsWith(n));
      if(f){ i+=f.length; if(f==="log"&&s[i]==="_"){i++;t.push({k:"fn",v:"logb"})} else t.push({k:"fn",v:f}); continue; }
      t.push({k:"var",v:c}); i++; continue;
    }
    if(c==="<"||c===">"){ if(s[i+1]==="="){t.push({k:"rel",v:c+"="});i+=2} else {t.push({k:"rel",v:c});i++} continue; }
    if(c==="="){t.push({k:"rel",v:"="});i++;continue}
    if("+-*/^(),|[]".includes(c)){t.push({k:c});i++;continue}
    throw new Error(`'${c}'는 쓸 수 없는 글자예요`);
  }
  return t;
}
function parse(src){
  const t=tokenize(src); let p=0, absD=0;
  if(!t.length) throw new Error("식을 입력해 주세요");
  const peek=()=>t[p];
  const eat=k=>(t[p]&&t[p].k===k)?t[p++]:null;
  const close=k=>{ if(p>=t.length) return; if(!eat(k)) throw new Error("괄호를 확인해 주세요"); };
  const starts=x=>x&&(x.k==="num"||x.k==="var"||x.k==="fn"||x.k==="("||x.k==="["||(x.k==="|"&&absD===0));
  function expr(){ let a=term(); while(peek()&&(peek().k==="+"||peek().k==="-")){const op=t[p++].k; a={t:"bin",op,a,b:term()}} return a; }
  function term(){
    let a=unary();
    for(;;){ const x=peek(); if(!x) break;
      if(x.k==="*"||x.k==="/"){p++; a={t:"bin",op:x.k,a,b:unary()}}
      else if(starts(x)) a={t:"bin",op:"*",a,b:power()};
      else break; }
    return a;
  }
  function unary(){ if(eat("-")) return {t:"neg",a:unary()}; eat("+"); return power(); }
  function power(){ const b=primary(); if(eat("^")) return {t:"bin",op:"^",a:b,b:unary()}; return b; }
  function fnArg(){ let a=power(); while(peek()&&peek().k==="var") a={t:"bin",op:"*",a,b:power()}; return a; }
  function primary(){
    const x=t[p++]; if(!x) throw new Error("식이 중간에 끊겼어요");
    if(x.k==="num") return {t:"num",v:x.v};
    if(x.k==="var") return {t:"var",n:x.v};
    if(x.k==="("){ const a=expr(); close(")"); return a; }
    if(x.k==="["){ const a=expr(); close("]"); return {t:"fn",n:"floor",a}; }
    if(x.k==="|"){ absD++; const a=expr(); absD--; if(p<t.length&&!eat("|")) throw new Error("절댓값 기호 | 를 닫아 주세요"); return {t:"fn",n:"abs",a}; }
    if(x.k==="fn"){
      let base=null;
      if(x.v==="logb"){
        const b=t[p++]; if(!b) throw new Error("log의 밑을 써 주세요");
        if(b.k==="num") base={t:"num",v:b.v}; else if(b.k==="var") base={t:"var",n:b.v};
        else if(b.k==="("){ base=expr(); close(")"); } else throw new Error("log의 밑을 써 주세요");
      }
      let a; if(eat("(")){ a=expr(); close(")"); } else a=fnArg();
      return {t:"fn",n:x.v==="logb"?"log":x.v,a,base};
    }
    throw new Error("식을 다시 확인해 주세요");
  }
  const a=expr(); let out=a;
  if(peek()&&peek().k==="rel"){ const op=t[p++].v; const b=expr(); out={t:"rel",op,a,b}; }
  if(p<t.length) throw new Error("식을 다시 확인해 주세요");
  return out;
}
function varsOf(n,set=new Set()){
  if(!n) return set;
  if(n.t==="var"){ if(n.n!=="pi"&&n.n!=="e") set.add(n.n); }
  else { varsOf(n.a,set); varsOf(n.b,set); varsOf(n.base,set); }
  return set;
}
function gen(n){
  switch(n.t){
    case "num": return "("+n.v+")";
    case "var": return n.n==="pi"?"Math.PI":n.n==="e"?"Math.E":(n.n==="x"||n.n==="y")?n.n:`P[${JSON.stringify(n.n)}]`;
    case "neg": return "(-"+gen(n.a)+")";
    case "bin": return n.op==="^"?`Math.pow(${gen(n.a)},${gen(n.b)})`:`(${gen(n.a)}${n.op}${gen(n.b)})`;
    case "fn": { const a=gen(n.a);
      switch(n.n){
        case "sqrt": return `Math.sqrt(${a})`; case "abs": return `Math.abs(${a})`; case "floor": return `Math.floor(${a})`;
        case "sin": return `Math.sin(${a})`; case "cos": return `Math.cos(${a})`; case "tan": return `Math.tan(${a})`;
        case "ln": return `Math.log(${a})`;
        case "log": return n.base?`(Math.log(${a})/Math.log(${gen(n.base)}))`:`Math.log10(${a})`;
      } }
  }
  throw new Error("식을 다시 확인해 주세요");
}
/* 식 → 함수 f(x, y, P)  (P: 그 밖의 문자 값) */
function compile(ast){ return new Function("x","y","P","return "+gen(ast)); }
/* 식 → 교과서처럼 보이는 HTML */
function toHTML(n){
  const prec=m=>m.t==="bin"?(m.op==="+"||m.op==="-"?1:m.op==="*"?2:m.op==="^"?4:5):m.t==="neg"?1:5;
  const wrap=(m,min)=>prec(m)<min?"("+H(m)+")":H(m);
  const startsNum=m=>m.t==="num"||(m.t==="bin"&&(m.op==="^"||m.op==="*")&&startsNum(m.a));
  const atom=m=>m.t==="num"||m.t==="var";
  function H(m){
    switch(m.t){
      case "num": return String(m.v);
      case "var": return m.n==="pi"?"π":`<i>${m.n}</i>`;
      case "neg": return "−"+wrap(m.a,2);
      case "rel": return H(m.a)+" "+({"<=":"≤",">=":"≥"}[m.op]||m.op)+" "+H(m.b);
      case "bin":
        if(m.op==="+") return H(m.a)+" + "+(m.b.t==="neg"?"("+H(m.b)+")":H(m.b));
        if(m.op==="-") return H(m.a)+" − "+wrap(m.b,2);
        if(m.op==="*") return (m.a.t==="neg"?H(m.a):wrap(m.a,2))+(startsNum(m.b)?" × ":"")+wrap(m.b,2);
        if(m.op==="/") return frac(H(m.a),H(m.b));
        if(m.op==="^"){ const b=(atom(m.a)||(m.a.t==="fn"&&(m.a.n==="abs"||m.a.n==="sqrt"||m.a.n==="floor")))?H(m.a):"("+H(m.a)+")"; return b+"<sup>"+H(m.b)+"</sup>"; }
        break;
      case "fn":
        if(m.n==="sqrt") return `<span class="rt"><span>√</span><span class="rb">${H(m.a)}</span></span>`;
        if(m.n==="abs") return "|"+H(m.a)+"|";
        if(m.n==="floor") return "["+H(m.a)+"]";
        return m.n+(m.base?"<sub>"+H(m.base)+"</sub>":"")+(atom(m.a)?" "+H(m.a):"("+H(m.a)+")");
    }
    return "";
  }
  return H(n);
}
/* x에 대한 다항식이면 계수 배열(낮은 차수부터), 아니면 null */
function polyOf(n){
  const trim=a=>{while(a.length>1&&Math.abs(a[a.length-1])<1e-12)a.pop();return a};
  const mul=(a,b)=>{const r=new Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>r[i+j]+=x*y));return r};
  switch(n.t){
    case "num": return [n.v];
    case "var": return n.n==="x"?[0,1]:null;
    case "neg": { const a=polyOf(n.a); return a&&a.map(v=>-v); }
    case "bin": { const a=polyOf(n.a), b=polyOf(n.b); if(!a||!b) return null;
      if(n.op==="+"||n.op==="-"){ const r=[]; for(let i=0;i<Math.max(a.length,b.length);i++) r.push((a[i]||0)+(n.op==="+"?1:-1)*(b[i]||0)); return trim(r); }
      if(n.op==="*") return trim(mul(a,b));
      if(n.op==="/") return (b.length===1&&b[0]!==0)?a.map(v=>v/b[0]):null;
      if(n.op==="^"){ const e=b[0]; if(b.length!==1||!Number.isInteger(e)||e<0||e>12) return null; let r=[1]; for(let i=0;i<e;i++) r=mul(r,a); return trim(r); }
    }
  }
  return null;
}

/* ===== 수치 계산 ===== */
function rootsOf(f,a,b,N=600){
  const out=[], dx=(b-a)/N; let px=a, pv=f(a);
  const add=r=>{ if(!out.some(o=>Math.abs(o-r)<dx*0.5)) out.push(r); };
  for(let i=1;i<=N;i++){
    const x=a+i*dx, v=f(x);
    if(isFinite(v)&&isFinite(pv)){
      if(v===0) add(x);
      else if(pv!==0&&(v<0)!==(pv<0)){
        let lo=px, hi=x, flo=pv;
        for(let k=0;k<60;k++){ const m=(lo+hi)/2, fm=f(m); if(!isFinite(fm)){lo=NaN;break} if((fm<0)===(flo<0)){lo=m;flo=fm}else hi=m; }
        const r=(lo+hi)/2;
        if(isFinite(r)&&Math.abs(f(r))<1e-6*(1+Math.abs(pv)+Math.abs(v))) add(r);
      }
    }
    px=x; pv=v;
  }
  return out.map(r=>Math.abs(r)<1e-9?0:r);
}
const deriv=f=>x=>{ const h=1e-5*Math.max(1,Math.abs(x)); return (f(x+h)-f(x-h))/(2*h); };
function simpson(f,a,b,n=2000){ if(a===b) return 0; const h=(b-a)/n; let s=f(a)+f(b); for(let i=1;i<n;i++) s+=f(a+i*h)*(i%2?4:2); return s*h/3; }
const npdf=(x,m=0,s=1)=>Math.exp(-(((x-m)/s)**2)/2)/(s*Math.sqrt(2*Math.PI));
const Phi=z=>z<-8?0:z>8?1:0.5+simpson(npdf,0,z,400);
function nCr(n,r){ if(r<0||r>n) return 0; r=Math.min(r,n-r); let v=1; for(let i=1;i<=r;i++) v=v*(n-r+i)/i; return Math.round(v); }
function nPr(n,r){ if(r<0||r>n) return 0; let v=1; for(let i=0;i<r;i++) v*=n-i; return v; }

/* ===== 화면 부품 ===== */
function h(tag,cls,html){ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function toast(msg){ const t=h("div","toast",msg); t.setAttribute("role","status"); document.body.appendChild(t); setTimeout(()=>t.remove(),2300); }
/* 식에서 숫자 하나 읽기 (3/2, √2, π/3 도 됨) */
function numOf(str){
  const a=parse(str); if(a.t==="rel"||varsOf(a).size) throw new Error("숫자만 넣어 주세요");
  const v=compile(a)(0,0,{}); if(typeof v!=="number"||!isFinite(v)) throw new Error("숫자로 읽을 수 없어요"); return v;
}
/* 조절 막대. 오른쪽 위 숫자를 누르면 원하는 값을 직접 넣을 수 있다.
   o.inv: 넣은 수 → 막대 값, o.raw: 막대 값 → 넣을 때 보여 줄 수 (표시 단위가 다른 막대용) */
function slider(host,o){
  const dec=(String(o.step).split(".")[1]||"").length, intStep=Number.isInteger(o.step);
  const f=o.fmt||(v=>{ const k=v*1000; return Math.abs(k-Math.round(k))<1e-9*Math.max(1,Math.abs(k))?fmt(v,Math.max(dec,3)):ex(v); });
  const name=o.plain||o.label.replace(/<[^>]+>/g,"");
  const w=h("div","sl",`<span class="sl-n mx">${o.label}</span><span class="sl-v"><output role="button" tabindex="0" title="눌러서 숫자 직접 입력" aria-label="${name} 값 직접 입력"></output><input class="sl-in" type="text" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" hidden aria-label="${name} 값"></span><div class="sl-r"><button type="button" aria-label="${o.plain||""} 줄이기">−</button><input type="range" min="${o.min}" max="${o.max}" step="${o.step}" aria-label="${name}"><button type="button" aria-label="${o.plain||""} 늘리기">+</button></div>`);
  host.appendChild(w);
  const inp=w.querySelector("input[type=range]"), out=w.querySelector("output"), tin=w.querySelector(".sl-in"), [bm,bp]=w.querySelectorAll("button");
  let val=o.value, editing=false;
  const S={ get v(){return val}, set(v,quiet){ val=v; inp.value=v; out.innerHTML=f(val); if(!quiet&&o.on) o.on(val); }, el:w };
  inp.addEventListener("input",()=>{ val=+inp.value; out.innerHTML=f(val); o.on&&o.on(val); });
  const grid=v=>+(Math.round((v-o.min)/o.step)*o.step+o.min).toFixed(6);
  bm.onclick=()=>{ const g=grid(val); S.set(Math.max(o.min,g<val-1e-9?g:+(g-o.step).toFixed(6))); };
  bp.onclick=()=>{ const g=grid(val); S.set(Math.min(o.max,g>val+1e-9?g:+(g+o.step).toFixed(6))); };
  /* 직접 입력 */
  const field={wrap:w,input:tin,onClose:()=>finish()};
  function start(){
    if(editing) return; editing=true;
    const r=o.raw?o.raw(val):val; tin.value=String(+r.toFixed(6)); out.hidden=true; tin.hidden=false;
    tin.focus({preventScroll:true}); tin.select(); Keypad.open(field);
  }
  function finish(){
    if(!editing) return; editing=false; tin.hidden=true; out.hidden=false;
    const t=tin.value.trim(); if(!t) return;
    let v; try{ v=numOf(t); if(o.inv) v=o.inv(v); if(typeof v!=="number"||!isFinite(v)) throw 0; }catch(e){ toast("숫자로 읽을 수 없어요. 예: 2.5, 3/2, √2"); return; }
    if(intStep) v=Math.round(v/o.step)*o.step; else { const g=grid(v); if(Math.abs(g-v)<1e-9) v=g; }
    if(v<o.min||v>o.max){ v=Math.max(o.min,Math.min(o.max,v)); toast(`${f(o.min)}부터 ${f(o.max)}까지 넣을 수 있어요`); }
    S.set(v);
  }
  out.onclick=start; out.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); start(); } };
  tin.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); Keypad.is(field)?Keypad.close():finish(); } if(e.key==="Escape"){ tin.value=""; Keypad.is(field)?Keypad.close():finish(); } });
  tin.addEventListener("blur",()=>setTimeout(()=>{ if(editing&&document.activeElement!==tin){ if(Keypad.is(field)) Keypad.close(); else finish(); } },160));
  S.set(o.value,true); return S;
}
function seg(host,opts,value,on){
  const w=h("div","seg"); w.setAttribute("role","group"); host.appendChild(w);
  const S={ v:value, set(v,quiet){ S.v=v; [...w.children].forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(v)))); if(!quiet&&on) on(v); } };
  opts.forEach(([v,label])=>{ const b=h("button",null,label); b.type="button"; b.dataset.v=v; b.onclick=()=>S.set(v); w.appendChild(b); });
  S.set(value,true); return S;
}
function toggle(host,label,value,on){
  const w=h("label","tg",`<input type="checkbox"${value?" checked":""}><span>${label}</span>`); host.appendChild(w);
  const i=w.querySelector("input"); i.onchange=()=>on(i.checked);
  return { get v(){return i.checked}, set(v){ i.checked=v; on(v); } };
}
function kv(host,label){
  const w=h("div","kv",`<span>${label}</span><b class="mx"></b>`); host.appendChild(w);
  const b=w.querySelector("b"), f=(html,hl)=>{ b.innerHTML=html; b.classList.toggle("hl",!!hl); }; f.el=w; return f;
}
function stepper(host,label,min,max,value,on){
  const w=h("span","stp",`<span class="mx">${label}</span><button type="button" aria-label="${label} 줄이기">−</button><b></b><button type="button" aria-label="${label} 늘리기">+</button>`); host.appendChild(w);
  const b=w.querySelector("b"), [m,p]=w.querySelectorAll("button");
  const S={ v:value, set(v,quiet){ S.v=Math.max(min,Math.min(max,v)); b.textContent=S.v; if(!quiet) on(S.v); } };
  m.onclick=()=>S.set(S.v-1); p.onclick=()=>S.set(S.v+1); S.set(value,true); return S;
}

/* ===== 수식 키패드 ===== */
const Keypad=(()=>{
  let el=null, cur=null, tab=0;
  const TABS=[
    [["x","x"],["y","y"],["(","("],[")",")"],["x²","^2","op"],["xⁿ","^","op"],
     ["7","7"],["8","8"],["9","9"],["÷","/","op"],["√","√(","op"],["|x|","||","op",1],
     ["4","4"],["5","5"],["6","6"],["×","*","op"],["π","π"],["=","=","op"],
     ["1","1"],["2","2"],["3","3"],["−","-","op"],["<","<","op"],[">",">","op"],
     ["0","0"],[".","."],["분수","/","fx"],["+","+","op"],["≤","≤","op"],["≥","≥","op"]],
    [["sin","sin(","op"],["cos","cos(","op"],["tan","tan(","op"],["log","log(","op"],["ln","ln(","op"],["log▫","log_","op"],
     ["a","a"],["b","b"],["c","c"],["k","k"],["m","m"],["n","n"],
     ["p","p"],["q","q"],["r","r"],["t","t"],["e","e"],["[x]","[]","op",1],
     ["x","x"],["y","y"],["(","("],[")",")"],["x²","^2","op"],["xⁿ","^","op"],
     ["+","+","op"],["−","-","op"],["×","*","op"],["÷","/","op"],["π","π"],["=","=","op"]]
  ];
  function render(){
    el.innerHTML=`<div class="kp-g">${TABS[tab].map((k,i)=>`<button type="button" data-i="${i}" class="${k[2]||""}">${k[0]}</button>`).join("")}</div>
      <div class="kp-c"><button type="button" class="fx" data-a="tab">${tab?"숫자":"함수·문자"}</button><button type="button" class="fx" data-a="l" aria-label="왼쪽으로">←</button><button type="button" class="fx" data-a="r" aria-label="오른쪽으로">→</button><button type="button" class="fx" data-a="bk" aria-label="한 글자 지우기">⌫</button><button type="button" class="fx" data-a="clr">모두 지움</button><button type="button" class="go" data-a="done">완료</button></div>`;
  }
  function ins(txt,back=0){
    const i=cur.input, s=i.selectionStart??i.value.length, e=i.selectionEnd??s;
    i.value=i.value.slice(0,s)+txt+i.value.slice(e);
    const c=s+txt.length-back; i.setSelectionRange(c,c); i.dispatchEvent(new Event("input"));
  }
  function act(b){
    if(!cur) return; const i=cur.input;
    if(b.dataset.i!=null){ const k=TABS[tab][+b.dataset.i]; ins(k[1],k[3]||0); }
    else switch(b.dataset.a){
      case "tab": tab=1-tab; render(); break;
      case "l": { const c=Math.max(0,(i.selectionStart||0)-1); i.setSelectionRange(c,c); break; }
      case "r": { const c=Math.min(i.value.length,(i.selectionEnd||0)+1); i.setSelectionRange(c,c); break; }
      case "bk": { const s=i.selectionStart, e=i.selectionEnd; if(s!==e){ins("")} else if(s>0){ i.setSelectionRange(s-1,s); ins(""); } break; }
      case "clr": i.value=""; i.dispatchEvent(new Event("input")); break;
      case "done": close(); return;
    }
    i.focus({preventScroll:true});
  }
  function ensure(){
    if(el) return;
    el=h("div","kp"); el.setAttribute("aria-label","수식 키패드"); render();
    el.addEventListener("mousedown",e=>e.preventDefault());
    el.addEventListener("click",e=>{ const b=e.target.closest("button"); if(b) act(b); });
    document.addEventListener("pointerdown",e=>{ if(cur&&!el.contains(e.target)&&!cur.wrap.contains(e.target)&&!e.target.closest(".mf")) close(); });
  }
  function open(field){
    ensure(); if(cur===field&&el.isConnected) return;
    if(cur&&cur!==field&&cur.onClose){ const c=cur; cur=null; c.onClose(); }
    cur=field; field.wrap.after(el); document.body.classList.add("kp-open");
    /* 모바일: 위에 붙어 있는 그래프와 아래 키패드 사이에 입력칸이 오도록 맞춘다 */
    if(matchMedia("(max-width:900px)").matches) setTimeout(()=>{
      if(cur!==field) return;
      const st=document.querySelector(".stage"), sticky=st&&getComputedStyle(st).position==="sticky";
      const hd=document.querySelector("header"), hb=hd?hd.getBoundingClientRect().bottom:0;
      const r=field.wrap.getBoundingClientRect(), kt=el.getBoundingClientRect().top; let d=0;
      if(sticky){ const sr=st.getBoundingClientRect(); d=r.top-(hb+sr.height+10);      /* 그래프가 위에 붙은 상태 기준 */
        if(d<sr.top-hb) d=Math.max(0,r.bottom-(kt-6)); }                                  /* 아직 안 붙는 위치면 키패드 위로만 */
      else if(r.top<hb+10||r.bottom>kt-6) d=r.top-(hb+10);
      if(Math.abs(d)>2) window.scrollBy({top:d,behavior:"smooth"});
    },140);
  }
  function close(){ const c=cur; cur=null; if(el) el.remove(); document.body.classList.remove("kp-open"); if(c){ c.input.blur(); c.onClose&&c.onClose(); } }
  return {open,close,is:f=>cur===f};
})();
/* 수식 입력칸: 누르면 키패드가 열리고, 아래에 교과서 모양으로 다시 보여 준다 */
function mathField(host,o){
  const w=h("div","mf",`${o.label?`<span class="mf-l">${o.label}</span>`:""}<div class="mf-row">${o.color?`<span class="sw" style="background:${o.color}"></span>`:""}<input class="mf-in" type="text" inputmode="none" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${o.placeholder||"여기를 눌러 식 입력"}" aria-label="${o.aria||o.label||"수식 입력"}">${o.onRemove?`<button type="button" class="mf-x" aria-label="이 식 지우기">×</button>`:""}</div><div class="mf-pv mx"></div><div class="mf-err" role="alert"></div>`);
  host.appendChild(w);
  const input=w.querySelector("input"), pv=w.querySelector(".mf-pv"), er=w.querySelector(".mf-err");
  const F={wrap:w,input,ast:null,
    read(){
      F.ast=null; er.textContent=""; const s=input.value;
      if(!s.trim()){ pv.innerHTML=""; return; }
      try{ const a=parse(s); const msg=o.check&&o.check(a); if(msg) throw new Error(msg); F.ast=a; pv.innerHTML=(o.prefix||"")+toHTML(a); }
      catch(e){ er.textContent=e.message; }
    },
    set(s){ input.value=s; F.read(); o.onChange&&o.onChange(F); },
    error(m){ er.textContent=m; } };
  input.value=o.value||"";
  input.addEventListener("focus",()=>Keypad.open(F));
  input.addEventListener("input",()=>{ F.read(); o.onChange&&o.onChange(F); });
  input.addEventListener("keydown",e=>{ if(e.key==="Enter") Keypad.close(); });
  if(o.onRemove) w.querySelector(".mf-x").onclick=()=>o.onRemove(F);
  F.read(); return F;
}

/* ===== 그래프 판 ===== */
function theme(){
  const s=getComputedStyle(document.body), g=k=>s.getPropertyValue(k).trim();
  return {fg:g("--fg"),mute:g("--mute"),line:g("--line"),card:g("--card"),grid:g("--grid"),ac:g("--accent"),p:[1,2,3,4,5,6].map(i=>g("--p"+i))};
}
function niceStep(raw){ const p=Math.pow(10,Math.floor(Math.log10(raw))), m=raw/p; return (m<=1?1:m<=2?2:m<=5?5:10)*p; }
class Plot{
  constructor(host,o={}){
    this.o=Object.assign({h:340,view:[-6,6,-4,4],equal:true,pan:true,piX:false,grid:true},o);
    this.el=h("div","plot"+(this.o.pan?"":" nopan")); this.el.style.setProperty("--h",this.o.h+"px");
    this.cv=h("canvas"); this.cv.setAttribute("role","img"); this.cv.setAttribute("aria-label",this.o.aria||"그래프");
    this.el.appendChild(this.cv);
    if(this.o.cap) this.el.appendChild(h("span","cap",this.o.cap));
    if(this.o.pan){
      const zb=h("div","zb",`<button type="button" aria-label="확대">+</button><button type="button" aria-label="축소">−</button><button type="button" aria-label="처음 범위로">⌂</button>`);
      const [zi,zo,hm]=zb.children; zi.onclick=()=>this.zoom(0.7); zo.onclick=()=>this.zoom(1/0.7); hm.onclick=()=>{this.home();this.changed()};
      this.el.appendChild(zb);
    }
    host.appendChild(this.el);
    this.ctx=this.cv.getContext("2d"); this.handles=[]; this.W=0; this.H=0;
    this.home();
    this.ro=new ResizeObserver(()=>this.resize()); this.ro.observe(this.el);
    this.bind(); this.resize();
  }
  destroy(){ this.ro.disconnect(); }
  home(){ const v=this.o.view; this.cx=(v[0]+v[1])/2; this.cy=(v[2]+v[3])/2; this.xr=v[1]-v[0]; this.yr=v[3]-v[2]; if(this.W) this.draw(); }
  setView(a,b,c,d){ this.cx=(a+b)/2; this.xr=b-a; if(c!=null){ this.cy=(c+d)/2; this.yr=d-c; } if(this.W) this.draw(); }
  resize(){
    const r=this.el.getBoundingClientRect(); if(!r.width||!r.height) return;
    const d=window.devicePixelRatio||1; this.W=r.width; this.H=r.height;
    this.cv.width=Math.round(this.W*d); this.cv.height=Math.round(this.H*d);
    this.ctx.setTransform(d,0,0,d,0,0); this.draw();
  }
  get sx(){return this.o.fit?Math.min(this.W/this.xr,this.H/this.yr):this.W/this.xr} get sy(){return this.o.equal?this.sx:this.H/this.yr}
  X(x){return (x-this.cx)*this.sx+this.W/2} Y(y){return this.H/2-(y-this.cy)*this.sy}
  ux(px){return (px-this.W/2)/this.sx+this.cx} uy(py){return (this.H/2-py)/this.sy+this.cy}
  get xmin(){return this.ux(0)} get xmax(){return this.ux(this.W)} get ymin(){return this.uy(this.H)} get ymax(){return this.uy(0)}
  zoom(f,px=this.W/2,py=this.H/2){
    const x0=this.ux(px), y0=this.uy(py);
    const nx=this.xr*f; if(nx<1e-4||nx>1e6) return;
    this.xr=nx; this.yr*=f;
    this.cx=x0-(px-this.W/2)/this.sx; this.cy=y0-(this.H/2-py)/this.sy;
    this.changed();
  }
  changed(){ if(this.o.onView) this.o.onView(this); this.draw(); }
  bind(){
    const cv=this.cv, pts=new Map(); let mode=null, st=null, hd=null, pinch=null;
    cv.style.touchAction=(this.o.pan||this.o.lockTouch)?"none":"pan-y";
    const pos=e=>{ const r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; };
    const dist=()=>{ const a=[...pts.values()]; return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]); };
    cv.addEventListener("pointerdown",e=>{
      const [px,py]=pos(e); pts.set(e.pointerId,[px,py]);
      if(pts.size===2&&this.o.pan){ mode="pinch"; pinch={d:dist(),xr:this.xr,yr:this.yr}; return; }
      hd=this.hit(px,py);
      if(hd){ mode="handle"; e.preventDefault(); }
      else { mode=this.o.pan?"pan":"tap"; st={px,py,cx:this.cx,cy:this.cy,moved:false}; }
      try{ cv.setPointerCapture(e.pointerId); }catch(_){}
      if(mode==="pan") cv.style.cursor="grabbing";
    });
    cv.addEventListener("pointermove",e=>{
      const [px,py]=pos(e);
      if(!pts.has(e.pointerId)){ cv.style.cursor=this.hit(px,py)?"pointer":""; return; }
      pts.set(e.pointerId,[px,py]);
      if(mode==="handle"){ hd.drag(this.ux(px),this.uy(py)); if(this.o.onChange) this.o.onChange(); else this.draw(); }
      else if(mode==="pinch"&&pts.size===2){ const f=pinch.d/Math.max(10,dist()); const nx=pinch.xr*f; if(nx>1e-4&&nx<1e6){ this.xr=nx; this.yr=pinch.yr*f; this.changed(); } }
      else if(st){
        if(Math.hypot(px-st.px,py-st.py)>5) st.moved=true;
        if(mode==="pan"&&st.moved){ this.cx=st.cx-(px-st.px)/this.sx; this.cy=st.cy+(py-st.py)/this.sy; this.changed(); }
      }
    });
    const up=e=>{
      const had=pts.has(e.pointerId); pts.delete(e.pointerId);
      if(had&&st&&!st.moved&&(mode==="pan"||mode==="tap")&&this.o.onTap){ const [px,py]=pos(e); this.o.onTap(this.ux(px),this.uy(py),px,py); }
      if(pts.size===0){ mode=null; st=null; hd=null; cv.style.cursor=""; }
    };
    /* 끄는 동안에는 브라우저가 스크롤·튕김(fling)으로 가져가지 못하게 막는다 — 끌던 손을 뗀 직후의 누르기가 씹히는 것도 방지 */
    cv.addEventListener("touchmove",e=>{ if(this.o.pan||this.o.lockTouch||mode==="handle") e.preventDefault(); },{passive:false});
    cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",e=>{ pts.delete(e.pointerId); if(!pts.size){mode=null;st=null;hd=null} });
    if(this.o.pan) cv.addEventListener("wheel",e=>{ e.preventDefault(); const [px,py]=pos(e); this.zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*0.004),px,py); },{passive:false});
  }
  hit(px,py){
    let best=null, bd=26;
    for(const hd of this.handles){ if(hd.off) continue; const d=Math.hypot(this.X(hd.x)-px,this.Y(hd.y)-py); if(d<bd){bd=d;best=hd} }
    return best;
  }
  draw(){
    if(!this.W||!this.live) return;
    const c=this.ctx; this.c=theme();
    c.clearRect(0,0,this.W,this.H);
    if(this.o.grid) this.grid();
    if(this.o.onDraw) this.o.onDraw(this);
    for(const hd of this.handles){ if(hd.off) continue;
      const X=this.X(hd.x), Y=this.Y(hd.y), col=hd.color||this.c.ac;
      c.save(); c.globalAlpha=.2; c.fillStyle=col; c.beginPath(); c.arc(X,Y,13,0,7); c.fill();
      c.globalAlpha=1; c.beginPath(); c.arc(X,Y,7,0,7); c.fill(); c.lineWidth=2; c.strokeStyle=this.c.card; c.stroke(); c.restore();
    }
  }
  grid(){
    const c=this.ctx, T=this.c, W=this.W, H=this.H;
    let stx=niceStep(64/this.sx); const sty=niceStep(52/this.sy);
    if(this.o.piX){ stx=Math.PI/2; while(stx*this.sx<46) stx*=2; if(stx*this.sx>190) stx/=2; if(stx*this.sx>190) stx/=1.5; if(stx*this.sx>190) stx/=2; }
    c.save(); c.lineWidth=1; c.strokeStyle=T.grid; c.beginPath();
    for(let k=Math.ceil(this.xmin/stx);k*stx<=this.xmax;k++){ const X=Math.round(this.X(k*stx))+.5; c.moveTo(X,0); c.lineTo(X,H); }
    for(let k=Math.ceil(this.ymin/sty);k*sty<=this.ymax;k++){ const Y=Math.round(this.Y(k*sty))+.5; c.moveTo(0,Y); c.lineTo(W,Y); }
    c.stroke();
    const ax=Math.round(this.X(0))+.5, ay=Math.round(this.Y(0))+.5;
    c.strokeStyle=T.mute; c.lineWidth=1.2; c.beginPath(); c.moveTo(0,ay); c.lineTo(W,ay); if(!this.o.noY){ c.moveTo(ax,0); c.lineTo(ax,H); } c.stroke();
    c.fillStyle=T.mute; c.font="11px "+getComputedStyle(document.body).fontFamily;
    const ly=Math.max(12,Math.min(H-5,ay+14)), lx=Math.max(4,Math.min(W-30,ax+5));
    c.textAlign="center";
    for(let k=Math.ceil(this.xmin/stx);k*stx<=this.xmax;k++){ if(k===0) continue; const v=k*stx; c.fillText(this.o.piX?piFmt(v):fmt(v,6),this.X(v),ly); }
    if(!this.o.noY){ c.textAlign="left";
      for(let k=Math.ceil(this.ymin/sty);k*sty<=this.ymax;k++){ if(k===0) continue; const v=k*sty; c.fillText(fmt(v,6),lx,this.Y(v)+4); } }
    c.fillText("O",Math.max(4,Math.min(W-12,ax-12)),ly);
    c.restore();
  }
  /* --- 그리기 도구 --- */
  jump(f,a,b,fa,fb){
    const d0=Math.abs(fb-fa);
    for(let i=0;i<8;i++){ const m=(a+b)/2, fm=f(m); if(!isFinite(fm)) return true; if(Math.abs(fm-fa)>Math.abs(fb-fm)){b=m;fb=fm}else{a=m;fa=fm} }
    return Math.abs(fb-fa)>d0*0.5;
  }
  fn(f,color,o={}){
    const c=this.ctx, a=Math.max(this.xmin,o.from??-Infinity), b=Math.min(this.xmax,o.to??Infinity); if(!(b>a)) return;
    const n=Math.max(2,Math.ceil((this.X(b)-this.X(a))/1.25)), dx=(b-a)/n;
    c.save(); c.strokeStyle=color; c.lineWidth=o.w||2.5; c.lineJoin="round"; c.lineCap="round"; if(o.dash) c.setLineDash(o.dash); if(o.alpha) c.globalAlpha=o.alpha;
    c.beginPath(); let pen=false, py=0, pv=0;
    const g=x=>{ try{ return f(x) }catch(e){ return NaN } };
    for(let i=0;i<=n;i++){
      const x=a+i*dx, v=g(x);
      if(!isFinite(v)){ pen=false; continue; }
      const Y=Math.max(-1e4,Math.min(1e4,this.Y(v))), Xp=this.X(x);
      if(pen&&Math.abs(Y-py)>10&&this.jump(g,x-dx,x,pv,v)) pen=false;
      if(pen) c.lineTo(Xp,Y); else c.moveTo(Xp,Y);
      pen=true; py=Y; pv=v;
    }
    c.stroke(); c.restore();
  }
  implicit(F,color,o={}){
    const c=this.ctx, s=o.cell||5, nx=Math.ceil(this.W/s), ny=Math.ceil(this.H/s), v=new Float64Array((nx+1)*(ny+1));
    for(let j=0;j<=ny;j++){ const y=this.uy(j*s); for(let i=0;i<=nx;i++){ let t; try{ t=F(this.ux(i*s),y) }catch(e){ t=NaN } v[j*(nx+1)+i]=t; } }
    c.save(); c.strokeStyle=color; c.lineWidth=o.w||2.5; c.lineCap="round"; if(o.alpha) c.globalAlpha=o.alpha; c.beginPath();
    const ip=(p,q)=>p/(p-q);
    for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){
      const k=j*(nx+1)+i, A=v[k], B=v[k+1], D=v[k+nx+1], E=v[k+nx+2];
      if(!isFinite(A+B+D+E)) continue;
      const m=Math.max(Math.abs(A),Math.abs(B),Math.abs(D),Math.abs(E)); if(m>1e6) continue;
      const q=[];
      if((A<0)!==(B<0)) q.push([i+ip(A,B),j]);
      if((B<0)!==(E<0)) q.push([i+1,j+ip(B,E)]);
      if((D<0)!==(E<0)) q.push([i+ip(D,E),j+1]);
      if((A<0)!==(D<0)) q.push([i,j+ip(A,D)]);
      for(let z=0;z+1<q.length;z+=2){ if(o.dot&&((Math.abs(q[z][0]-q[z+1][0])>=Math.abs(q[z][1]-q[z+1][1])?i:j)%4)>=2) continue; c.moveTo(q[z][0]*s,q[z][1]*s); c.lineTo(q[z+1][0]*s,q[z+1][1]*s); }
    }
    c.stroke(); c.restore();
  }
  region(pred,color,alpha=.16){
    const c=this.ctx, s=4; c.save(); c.fillStyle=color; c.globalAlpha=alpha;
    for(let py=0;py<this.H;py+=s){ const y=this.uy(py+s/2); let run=-1;
      for(let px=0;px<=this.W;px+=s){ let ok=false; if(px<this.W){ try{ ok=!!pred(this.ux(px+s/2),y) }catch(e){} }
        if(ok&&run<0) run=px; if(!ok&&run>=0){ c.fillRect(run,py,px-run,s); run=-1; } }
      if(run>=0) c.fillRect(run,py,this.W-run,s); }
    c.restore();
  }
  area(f,a,b,color,alpha=.22,g){
    if(b<a) [a,b]=[b,a]; a=Math.max(a,this.xmin); b=Math.min(b,this.xmax); if(!(b>a)) return;
    const c=this.ctx, n=Math.max(2,Math.ceil((this.X(b)-this.X(a))/1.5)), dx=(b-a)/n, cl=y=>Math.max(-50,Math.min(this.H+50,this.Y(y)));
    c.save(); c.fillStyle=color; c.globalAlpha=alpha; c.beginPath(); c.moveTo(this.X(a),g?cl(g(a)):this.Y(0));
    for(let i=0;i<=n;i++){ const x=a+i*dx, v=f(x); c.lineTo(this.X(x),cl(isFinite(v)?v:0)); }
    if(g) for(let i=n;i>=0;i--){ const x=a+i*dx, v=g(x); c.lineTo(this.X(x),cl(isFinite(v)?v:0)); } else c.lineTo(this.X(b),this.Y(0));
    c.closePath(); c.fill(); c.restore();
  }
  seg(x1,y1,x2,y2,color,o={}){ const c=this.ctx; c.save(); c.strokeStyle=color; c.lineWidth=o.w||2; if(o.dash) c.setLineDash(o.dash); if(o.alpha) c.globalAlpha=o.alpha; c.lineCap="round"; c.beginPath(); c.moveTo(this.X(x1),this.Y(y1)); c.lineTo(this.X(x2),this.Y(y2)); c.stroke(); c.restore(); }
  vline(x,color,o={}){ this.seg(x,this.ymin,x,this.ymax,color,o); }
  hline(y,color,o={}){ this.seg(this.xmin,y,this.xmax,y,color,o); }
  circle(x,y,r,color,o={}){ const c=this.ctx; c.save(); c.strokeStyle=color; c.lineWidth=o.w||2.5; if(o.dash) c.setLineDash(o.dash); if(o.alpha) c.globalAlpha=o.alpha; c.beginPath(); c.ellipse(this.X(x),this.Y(y),r*this.sx,r*this.sy,0,0,7); if(o.fill){ c.fillStyle=color; c.globalAlpha=o.fill; c.fill(); c.globalAlpha=o.alpha||1; } c.stroke(); c.restore(); }
  rect(x1,y1,x2,y2,color,alpha=.25,stroke){ const c=this.ctx, X=this.X(Math.min(x1,x2)), Y=this.Y(Math.max(y1,y2)), w=Math.abs(x2-x1)*this.sx, hh=Math.abs(y2-y1)*this.sy; c.save(); c.fillStyle=color; c.globalAlpha=alpha; c.fillRect(X,Y,w,hh); if(stroke){ c.globalAlpha=.7; c.strokeStyle=color; c.lineWidth=1; c.strokeRect(X,Y,w,hh); } c.restore(); }
  dot(x,y,color,o={}){ const c=this.ctx, X=this.X(x), Y=this.Y(y); c.save(); c.beginPath(); c.arc(X,Y,o.r||4.5,0,7); if(o.open){ c.fillStyle=this.c.card; c.fill(); c.strokeStyle=color; c.lineWidth=2; c.stroke(); } else { c.fillStyle=color; c.fill(); c.strokeStyle=this.c.card; c.lineWidth=1.5; c.stroke(); } c.restore(); if(o.label) this.text(x,y,o.label,o.lc||this.c.fg,o.dx??8,o.dy??-8); }
  text(x,y,str,color,dx=0,dy=0,align="left"){
    const c=this.ctx; c.save(); c.font="600 12.5px "+getComputedStyle(document.body).fontFamily; c.textAlign=align;
    let X=this.X(x)+dx, Y=this.Y(y)+dy; const w=c.measureText(str).width;
    if(align==="left") X=Math.max(3,Math.min(this.W-w-3,X)); Y=Math.max(13,Math.min(this.H-5,Y));
    c.lineWidth=3.5; c.strokeStyle=this.c.card; c.lineJoin="round"; c.strokeText(str,X,Y); c.fillStyle=color||this.c.fg; c.fillText(str,X,Y); c.restore();
  }
}
