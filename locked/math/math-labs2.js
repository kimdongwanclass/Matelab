"use strict";
/* 수학 실험실 도구 ②: 대수 · 미적분Ⅰ · 확률과 통계 */

/* ───────── 대수 ───────── */
lab({id:"explog",sub:["al"],unit:"지수함수와 로그함수",title:"지수함수와 로그함수",
desc:"밑 a를 움직여 보세요. 지수함수와 로그함수는 직선 y = x에 대하여 서로 대칭이고, a가 1보다 큰지 작은지에 따라 증가·감소가 갈립니다.",
build(L){
  const s={a:2,t:1,ex:true,lg:true};
  const pl=L.plot({h:420,view:[-6,6,-4.5,4.5],onDraw:draw,aria:"지수함수와 로그함수의 그래프"});
  const b1=L.box("밑과 점");
  slider(b1,{label:"밑 <i>a</i>",plain:"밑 a",min:.2,max:4,step:.1,value:2,on:v=>{s.a=v;L.update()}});
  slider(b1,{label:"지수 <i>t</i>",plain:"t",min:-4,max:4,step:.5,value:1,on:v=>{s.t=v;L.update()}});
  toggle(b1,"지수함수 y = aˣ",true,v=>{s.ex=v;L.update()});
  toggle(b1,"로그함수 y = logₐ x",true,v=>{s.lg=v;L.update()});
  const b2=L.box("읽어 보기"), o1=kv(b2,"지수함수 위의 점"), o2=kv(b2,"로그로 바꿔 쓰면"), o3=kv(b2,"증가·감소"), o4=kv(b2,"점근선"), o5=kv(b2,"항상 지나는 점");
  L.onUpdate=()=>{
    const {a,t}=s, v=Math.pow(a,t);
    if(a===1){ o1("a = 1 이면 y = 1 (상수함수)"); o2("밑이 1인 로그는 정의하지 않아요",true); o3("—"); o4("—"); o5("—"); return; }
    o1(`${fmt(a)}<sup>${fmt(t)}</sup> = ${fmt(v)}`); o2(`log<sub>${fmt(a)}</sub> ${fmt(v)} = ${fmt(t)}`,true);
    o3(a>1?"a &gt; 1 : x가 커지면 y도 커진다 (증가)":"0 &lt; a &lt; 1 : x가 커지면 y는 작아진다 (감소)",true);
    o4("지수함수는 <i>x</i>축(<i>y</i> = 0), 로그함수는 <i>y</i>축(<i>x</i> = 0)"); o5("지수함수 (0, 1) · 로그함수 (1, 0)");
  };
  function draw(){ const C=pl.c, {a,t}=s, v=Math.pow(a,t);
    pl.fn(x=>x,C.mute,{dash:[4,5],w:1.2});
    if(a===1){ pl.fn(()=>1,C.p[0]); return; }
    if(s.ex){ pl.fn(x=>Math.pow(a,x),C.p[0]); pl.dot(0,1,C.p[0],{r:3.5}); }
    if(s.lg){ pl.fn(x=>x>0?Math.log(x)/Math.log(a):NaN,C.p[1]); pl.dot(1,0,C.p[1],{r:3.5}); }
    if(s.ex&&s.lg) pl.seg(t,v,v,t,C.mute,{dash:[3,4],w:1.3});
    if(s.ex) pl.dot(t,v,C.p[0],{r:5.5,label:pt(t,v)});
    if(s.lg) pl.dot(v,t,C.p[1],{r:5.5,label:pt(v,t),dy:16});
  }
  L.missions([
    {t:"감소하는 지수함수가 되게 a를 바꿔 보세요.",ok:()=>s.a<1},
    {t:`a = 2 로 두고 ${M("2<sup><i>t</i></sup> = 8")} 이 되는 t를 찾아보세요. 이 값이 ${M("log<sub>2</sub> 8")} 입니다.`,ok:()=>s.a===2&&s.t===3},
    {t:"a를 여러 값으로 바꿔도 지수함수가 항상 지나는 점에 점을 놓아 보세요.",ok:()=>s.t===0&&s.a!==2&&s.a!==1}
  ]);
}});

function trigExact(deg){
  const d=((deg%360)+360)%360; if(d%30&&d%45) return null;
  const r=d%180, ref=r>90?180-r:r;
  const S={0:"0",30:frac(1,2),45:frac("√2",2),60:frac("√3",2),90:"1"}, T={0:"0",30:frac("√3",3),45:"1",60:"√3",90:null};
  const ss=d>180?-1:1, cs=(d>90&&d<270)?-1:1, neg=(v,g)=>v==="0"||g>0?v:"−"+v;
  return {sin:neg(S[ref],ss),cos:neg(S[90-ref],cs),tan:T[ref]==null?null:neg(T[ref],ss*cs)};
}
lab({id:"unit",sub:["al"],unit:"삼각함수",title:"단위원과 삼각함수",
desc:"원 위의 점을 끌어서 돌려 보세요. 점의 y좌표가 sin θ, x좌표가 cos θ 입니다. 각이 커질 때 아래 그래프가 어떻게 그려지는지 함께 보세요.",
build(L){
  const s={d:40,fn:"sin"}; const seen=new Set();
  const rad=()=>s.d*Math.PI/180;
  const pc=L.plot({h:300,view:[-1.9,1.9,-1.35,1.35],fit:true,pan:false,lockTouch:true,aria:"단위원",onDraw:drawC});
  const hd={x:0,y:0,drag(x,y){ let a=Math.atan2(y,x)*180/Math.PI; const base=Math.round((s.d-a)/360)*360; a=Math.round(a+base);
    const sn=Math.round(a/15)*15; if(Math.abs(sn-a)<=3) a=sn; s.d=Math.max(-360,Math.min(720,a)); sd.set(s.d,true); }}; pc.handles.push(hd);
  const pg=L.plot({h:210,view:[-1,7.3,-1.6,1.6],equal:false,piX:true,pan:false,aria:"삼각함수의 그래프",onDraw:drawG});
  const b1=L.box("각 θ");
  const sd=slider(b1,{label:"<i>θ</i>",plain:"각",min:-360,max:720,step:1,value:40,fmt:v=>v+"°",on:v=>{s.d=v;L.update()}});
  const qc=h("div","chips"); qc.style.margin="6px 0 0"; b1.appendChild(qc);
  [30,45,60,90,120,135,150,180,210,270,330].forEach(v=>{ const b=h("button","chip",v+"°"); b.type="button"; b.onclick=()=>sd.set(v); qc.appendChild(b); });
  const b2=L.box("아래 그래프");
  seg(b2,[["sin","y = sin x"],["cos","y = cos x"],["tan","y = tan x"]],"sin",v=>{s.fn=v;pg.setView(-1,7.3,v==="tan"?-4:-1.6,v==="tan"?4:1.6);L.update()});
  const b3=L.box("읽어 보기"), o0=kv(b3,"각 (도 → 라디안)"), o1=kv(b3,"사분면"), o2=kv(b3,"sin θ"), o3=kv(b3,"cos θ"), o4=kv(b3,"tan θ");
  L.onUpdate=()=>{
    const t=rad(), d=((s.d%360)+360)%360, ex=trigExact(s.d);
    hd.x=Math.cos(t); hd.y=Math.sin(t); seen.add(d);
    o0(`${s.d}° = ${s.d%15===0?piFmt(t,true):"약 "+fmt(t,3)}`,true);
    o1(d%90===0?"축 위 (어느 사분면에도 속하지 않음)":`제${Math.floor(d/90)+1}사분면`);
    const ap=v=>"약 "+fmt(v,4);
    o2(ex?ex.sin:ap(Math.sin(t))); o3(ex?ex.cos:ap(Math.cos(t)));
    o4(d===90||d===270?"정의되지 않는다":ex?ex.tan:ap(Math.tan(t)));
    pg.setView(Math.min(-1,t-.6),Math.max(7.3,t+.6));
  };
  function drawC(pl){ const C=pl.c, t=rad(), x=Math.cos(t), y=Math.sin(t);
    pl.seg(-1.8,0,1.8,0,C.mute,{w:1.2}); pl.seg(0,-1.3,0,1.3,C.mute,{w:1.2});
    pl.circle(0,0,1,C.fg,{w:1.8});
    const c=pl.ctx; c.save(); c.strokeStyle=C.p[3]; c.lineWidth=2; c.beginPath(); const n=Math.max(2,Math.ceil(Math.abs(s.d)/4));
    for(let i=0;i<=n;i++){ const a=t*i/n, r=.2+.05*Math.abs(a)/(2*Math.PI); const X=pl.X(r*Math.cos(a)), Y=pl.Y(r*Math.sin(a)); i?c.lineTo(X,Y):c.moveTo(X,Y); } c.stroke(); c.restore();
    pl.seg(0,0,x,y,C.fg,{w:2}); pl.seg(x,0,x,y,C.p[1],{w:3.5}); pl.seg(0,0,x,0,C.p[0],{w:3.5});
    if(Math.abs(x)>1e-9&&Math.abs(y/x)<1.3){ pl.seg(1,-1.3,1,1.3,C.mute,{dash:[3,4],w:1}); pl.seg(0,0,1,y/x,C.mute,{dash:[3,4],w:1}); pl.seg(1,0,1,y/x,C.p[2],{w:3.5}); pl.text(1,y/x/2,"tan",C.p[2],7,4); }
    pl.text(x,y/2,"sin",C.p[1],x>=0?-30:8,4); pl.text(x/2,0,"cos",C.p[0],-10,y>=0?15:-7);
    pl.text(x,y,`P(${fmt(x,2)}, ${fmt(y,2)})`,C.fg,x>=0?12:-92,y>=0?-12:20);
  }
  function drawG(pl){ const C=pl.c, t=rad(), f=Math[s.fn], col=C.p[{sin:1,cos:0,tan:2}[s.fn]];
    pl.fn(f,col,{alpha:.3}); pl.fn(f,col,{from:Math.min(0,t),to:Math.max(0,t),w:3});
    const v=f(t); if(isFinite(v)&&Math.abs(v)<50){ pl.seg(t,0,t,v,col,{w:3}); pl.dot(t,v,col,{r:5.5,label:`${s.fn} θ = ${fmt(v,3)}`}); }
  }
  L.missions([
    {t:`${M("sin <i>θ</i> = "+frac(1,2))} 인 각을 0°와 360° 사이에서 두 개 모두 찾아보세요.`,ok:()=>seen.has(30)&&seen.has(150)},
    {t:"sin θ 와 cos θ 의 값이 서로 같아지는 각을 찾아보세요.",ok:()=>{const d=((s.d%360)+360)%360;return d===45||d===225}},
    {t:"tan θ 가 정의되지 않는 각을 찾아보세요. 원 위의 점이 어디에 있나요?",ok:()=>{const d=((s.d%360)+360)%360;return d===90||d===270}}
  ]);
}});

lab({id:"trig",sub:["al"],unit:"삼각함수",title:"삼각함수 그래프의 변형",
desc:"y = a sin(bx + c) + d 에서 네 수가 각각 그래프의 무엇을 바꾸는지 하나씩 움직여 보세요. 흐린 선은 기본 그래프입니다.",
build(L){
  const s={fn:"sin",a:1,b:1,k:0,d:0};
  const pl=L.plot({h:400,view:[-7.2,7.2,-4.5,4.5],piX:true,onDraw:draw,aria:"삼각함수 그래프"});
  const b1=L.box("y = a sin(bx + c) + d");
  seg(b1,[["sin","sin"],["cos","cos"],["tan","tan"]],"sin",v=>{s.fn=v;L.update()});
  slider(b1,{label:"<i>a</i>",plain:"a",min:-4,max:4,step:.5,value:1,on:v=>{s.a=v;L.update()}});
  slider(b1,{label:"<i>b</i>",plain:"b",min:.5,max:4,step:.5,value:1,on:v=>{s.b=v;L.update()}});
  slider(b1,{label:"<i>c</i>",plain:"c",min:-12,max:12,step:1,value:0,fmt:v=>piFmt(v*Math.PI/6,true),raw:v=>v*Math.PI/6,inv:x=>+(x/(Math.PI/6)).toFixed(9),on:v=>{s.k=v;L.update()}});
  b1.appendChild(h("p","note","막대 오른쪽 위의 숫자를 누르면 값을 직접 넣을 수 있어요. c는 π/2 처럼 π 가 들어간 값으로 넣습니다 (π/6 단위)."));
  slider(b1,{label:"<i>d</i>",plain:"d",min:-4,max:4,step:.5,value:0,on:v=>{s.d=v;L.update()}});
  const b2=L.box("읽어 보기"), o1=kv(b2,"식"), o2=kv(b2,"주기"), o3=kv(b2,"최댓값"), o4=kv(b2,"최솟값"), o5=kv(b2,"기본 그래프에서 x축 방향으로");
  const f=x=>s.a*Math[s.fn](s.b*x+s.k*Math.PI/6)+s.d;
  L.onUpdate=()=>{
    const {fn,a,b,k,d}=s, c=k*Math.PI/6, tan=fn==="tan";
    const inner=(b===1?"":fmt(b))+"<i>x</i>"+(k?(k<0?" − ":" + ")+piFmt(Math.abs(c),true):"");
    o1(`<i>y</i> = ${a===1?"":a===-1?"−":fmt(a)}${fn}${b===1&&!k?" ":"("}${inner}${b===1&&!k?"":")"}${tail(d)}`);
    const per=(tan?Math.PI:2*Math.PI)/b;
    o2(`${frac(tan?"π":"2π","|<i>b</i>|")} = ${piFmt(per,true)}`,true);
    o3(tan||a===0?(a===0?fmt(d):"없다"):`|<i>a</i>| + <i>d</i> = ${fmt(Math.abs(a)+d)}`); o4(tan||a===0?(a===0?fmt(d):"없다"):`−|<i>a</i>| + <i>d</i> = ${fmt(-Math.abs(a)+d)}`);
    o5(k?`${piFmt(-c/b,true)} 만큼 평행이동 (−<i>c</i>/<i>b</i>)`:"이동 없음");
  };
  function draw(){ const C=pl.c;
    pl.fn(Math[s.fn],C.mute,{w:1.6,alpha:.55});
    if(s.fn!=="tan"&&s.a){ pl.hline(Math.abs(s.a)+s.d,C.p[1],{dash:[4,5],w:1,alpha:.7}); pl.hline(-Math.abs(s.a)+s.d,C.p[1],{dash:[4,5],w:1,alpha:.7}); }
    pl.fn(f,C.p[0]);
  }
  const mod=(v,m)=>((v%m)+m)%m;
  L.missions([
    {t:"주기가 π 인 사인함수를 만들어 보세요.",ok:()=>s.fn==="sin"&&s.b===2},
    {t:"최댓값이 5, 최솟값이 −1 인 함수를 만들어 보세요.",ok:()=>s.fn!=="tan"&&Math.abs(s.a)===3&&s.d===2},
    {t:"sin 을 고른 채로 c만 바꿔서 y = cos x 의 그래프와 똑같이 만들어 보세요.",ok:()=>s.fn==="sin"&&s.a===1&&s.b===1&&s.d===0&&mod(s.k,12)===3}
  ]);
}});

lab({id:"seq",sub:["al"],unit:"수열",title:"수열 만들기",
desc:"첫째항과 공차·공비를 정하거나, 일반항·점화식을 직접 써서 수열을 만들어 보세요. 항이 늘어나는 모습과 합 Sₙ을 표와 점으로 볼 수 있습니다.",
build(L){
  const s={mode:"ar",a1:3,d:1,g1:1,r:1.5,N:10,sum:false}; let A=[], S=[];
  const pl=L.plot({h:340,view:[0,11,-2,14],equal:false,pan:false,aria:"수열의 항을 찍은 그래프",onDraw(){ const C=pl.c;
    if(s.sum) S.forEach((v,i)=>{ if(isFinite(v)) pl.dot(i+1,v,C.p[1],{r:4}); });
    A.forEach((v,i)=>{ if(isFinite(v)){ pl.seg(i+1,0,i+1,v,C.p[0],{w:1.5,alpha:.35}); pl.dot(i+1,v,C.p[0],{r:5}); } });
    pl.text(pl.xmax,pl.ymax,s.sum?"● aₙ   ● Sₙ(빨강)":"● aₙ",C.mute,-90,16); }});
  const b1=L.box("수열 정하기");
  seg(b1,[["ar","등차수열"],["ge","등비수열"],["gn","일반항 직접"],["rc","점화식"]],"ar",v=>{s.mode=v;[w1,w2,w3,w4].forEach((w,i)=>w.hidden=["ar","ge","gn","rc"][i]!==v);L.update()});
  const w1=h("div"), w2=h("div"), w3=h("div"), w4=h("div"); [w2,w3,w4].forEach(w=>w.hidden=true); b1.append(w1,w2,w3,w4);
  slider(w1,{label:"첫째항 <i>a</i><sub>1</sub>",plain:"첫째항",min:-10,max:10,step:1,value:3,on:v=>{s.a1=v;L.update()}});
  slider(w1,{label:"공차 <i>d</i>",plain:"공차",min:-5,max:5,step:.5,value:1,on:v=>{s.d=v;L.update()}});
  slider(w2,{label:"첫째항 <i>a</i><sub>1</sub>",plain:"첫째항",min:-5,max:5,step:1,value:1,on:v=>{s.g1=v;L.update()}});
  slider(w2,{label:"공비 <i>r</i>",plain:"공비",min:-3,max:3,step:.25,value:1.5,on:v=>{s.r=v;L.update()}});
  const only=(ok,msg)=>a=>{ if(a.t==="rel") return "등호 없이 식만 써 주세요"; if([...varsOf(a)].some(v=>!ok.includes(v))) return msg; };
  const Fg=mathField(w3,{label:"aₙ = (n에 대한 식)",value:"n^2-1",prefix:"<i>a<sub>n</sub></i> = ",check:only(["n"],"문자는 n만 쓸 수 있어요"),onChange:()=>L.update()});
  const sr=slider(w4,{label:"첫째항 <i>a</i><sub>1</sub>",plain:"첫째항",min:-5,max:5,step:1,value:1,on:()=>L.update()});
  const Fr=mathField(w4,{label:"aₙ₊₁ = (aₙ은 a, 번호는 n 으로)",value:"2a+1",prefix:"<i>a</i><sub><i>n</i>+1</sub> = ",check:only(["a","n"],"문자는 a(= aₙ)와 n만 쓸 수 있어요"),onChange:()=>L.update()});
  slider(b1,{label:"항의 개수",plain:"항의 개수",min:5,max:30,step:1,value:10,on:v=>{s.N=v;L.update()}});
  toggle(b1,"합 Sₙ 도 점으로 보기",false,v=>{s.sum=v;L.update()});
  const b2=L.box("읽어 보기"), o1=kv(b2,"일반항"), o2=kv(b2,"규칙"), o3=kv(b2,"첫째항부터 n항까지의 합");
  const b3=L.box("표"), tw=h("div","scroll"); b3.appendChild(tw);
  L.onUpdate=()=>{
    const N=s.N; A=[];
    if(s.mode==="ar"){ for(let n=1;n<=N;n++) A.push(s.a1+(n-1)*s.d); o1("<i>a<sub>n</sub></i> = "+polyHTML([s.d,s.a1-s.d],"n")); o2(`앞의 항에 ${fmt(s.d)}씩 더한다`); }
    if(s.mode==="ge"){ for(let n=1;n<=N;n++) A.push(s.g1*Math.pow(s.r,n-1)); o1(`<i>a<sub>n</sub></i> = ${s.g1===1?"":fmt(s.g1)+" × "}${s.r<0?"("+fmt(s.r)+")":fmt(s.r)}<sup><i>n</i>−1</sup>`); o2(`앞의 항에 ${fmt(s.r)}씩 곱한다`); }
    if(s.mode==="gn"){ if(Fg.ast){ const f=compile(Fg.ast); for(let n=1;n<=N;n++) A.push(f(0,0,{n})); o1("<i>a<sub>n</sub></i> = "+toHTML(Fg.ast)); } else o1("식을 입력해 주세요"); o2("n에 1, 2, 3, … 을 차례로 넣는다"); }
    if(s.mode==="rc"){ if(Fr.ast){ const f=compile(Fr.ast); let a=sr.v; for(let n=1;n<=N;n++){ A.push(a); a=f(0,0,{a,n}); } o1("점화식으로 정해짐"); } else o1("식을 입력해 주세요"); o2("앞의 항으로 다음 항을 만든다"); }
    S=[]; A.reduce((t,v,i)=>S[i]=t+v,0);
    o3(A.length?`<i>S</i><sub>${N}</sub> = ${fmt(S[N-1])}`:"—",true);
    tw.innerHTML=`<table class="tbl"><tr><th>n</th><th>aₙ</th><th>Sₙ</th></tr>${A.map((v,i)=>`<tr><td>${i+1}</td><td>${fmt(v)}</td><td>${fmt(S[i])}</td></tr>`).join("")}</table>`;
    const vals=(s.sum?A.concat(S):A).filter(isFinite).concat(0); let lo=Math.min(...vals), hi=Math.max(...vals); if(hi-lo<1){hi+=1;lo-=1} const pad=(hi-lo)*.12;
    pl.setView(0,N+1,lo-pad,hi+pad);
  };
  L.missions([
    {t:"첫째항이 3, 제5항이 11인 등차수열을 만들어 보세요.",ok:()=>s.mode==="ar"&&s.a1===3&&A[4]===11},
    {t:"첫째항이 1인 등비수열에서 첫째항부터 제10항까지의 합이 1023이 되게 해 보세요.",ok:()=>s.mode==="ge"&&s.g1===1&&S[9]===1023},
    {t:"공비를 −1과 0 사이로 맞춰 보세요. 항들이 어떻게 움직이나요?",ok:()=>s.mode==="ge"&&s.r<0&&s.r>-1}
  ]);
}});

/* ───────── 미적분Ⅰ ───────── */
function fxField(host,label,value,onChange,extra){
  return mathField(host,{label,value,prefix:"<i>"+label[0]+"</i>(<i>x</i>) = ",onChange,
    check:a=>{ if(a.t==="rel") return "등호 없이 x에 대한 식만 써 주세요"; if([...varsOf(a)].some(v=>v!=="x")) return "문자는 x만 쓸 수 있어요"; return extra&&extra(a); }});
}
lab({id:"limit",sub:["ca"],unit:"함수의 극한과 연속",title:"극한 돋보기",
desc:"x가 a에 가까워질 때 함숫값이 어디로 가는지 왼쪽과 오른쪽에서 따로 살펴보세요. 그 점에서 함숫값이 없어도 극한값은 있을 수 있습니다.",
build(L){
  const PRE=[
    {n:"구멍이 난 함수",src:"(x^2-1)/(x-1)",a:1},
    {n:"|x| / x",src:"|x|/x",a:0},
    {n:"이어 붙인 함수",f:x=>x<1?x*x:2*x+1,html:`<i>f</i>(<i>x</i>) = <i>x</i><sup>2</sup> (<i>x</i> &lt; 1), &nbsp; 2<i>x</i> + 1 (<i>x</i> ≥ 1)`,a:1},
    {n:"1 / x²",src:"1/x^2",a:0},
    {n:"가우스 [x]",src:"[x]",a:2}
  ];
  const s={a:1,pre:0}; let f=null, R={};
  const pl=L.plot({h:400,view:[-5,7,-4,6],onDraw:draw,aria:"함수의 그래프와 극한"});
  const b1=L.box("함수");
  const pc=h("div","chips"); pc.style.margin="0 0 10px"; b1.appendChild(pc);
  const F=fxField(b1,"f(x)","(x^2-1)/(x-1)",()=>{ if(!F.lock){ s.pre=-1; } use(); L.update(); });
  const ph=h("p","mx"); ph.style.margin="0 0 8px"; b1.appendChild(ph);
  PRE.forEach((p,i)=>{ const b=h("button","chip",p.n); b.type="button"; b.onclick=()=>{ s.pre=i; s.a=p.a; sa.set(p.a,true); if(p.src){ F.lock=true; F.set(p.src); F.lock=false; } pl.home(); use(); L.update(); }; pc.appendChild(b); });
  const sa=slider(b1,{label:"<i>x</i> → <i>a</i> 에서 <i>a</i>",plain:"a",min:-5,max:5,step:.5,value:1,on:v=>{s.a=v;L.update()}});
  const zr=h("div","row"); b1.appendChild(zr);
  const zb=h("button","btn sm","이 점 가까이 확대"), zh=h("button","btn sm plain","원래대로"); zb.type=zh.type="button"; zr.append(zb,zh);
  zb.onclick=()=>{ const cy=isFinite(R.Lm)?R.Lm:isFinite(R.Rm)?R.Rm:0; pl.cx=s.a; pl.cy=cy; pl.zoom(.4); };
  zh.onclick=()=>{ pl.home(); pl.changed(); };
  const b2=L.box("가까이 가 보기"), tw=h("div","scroll"); b2.appendChild(tw);
  const b3=L.box("판정"), o1=kv(b3,"좌극한 (x → a−)"), o2=kv(b3,"우극한 (x → a+)"), o3=kv(b3,"극한값"), o4=kv(b3,"함숫값 f(a)"), o5=kv(b3,"x = a 에서");
  function use(){ const p=PRE[s.pre]; if(p&&p.f){ f=p.f; ph.innerHTML=p.html; F.wrap.hidden=true; } else { F.wrap.hidden=false; ph.innerHTML=""; f=F.ast?(c=>x=>c(x,0,{}))(compile(F.ast)):null; } }
  use();
  const side=(a,g)=>{ const v1=f(a+g*1e-4), v2=f(a+g*1e-6), v3=f(a+g*1e-8);
    if(![v1,v2,v3].every(isFinite)) return NaN;
    if(Math.abs(v3)>1e6&&Math.abs(v3)>Math.abs(v1)*10) return v3>0?Infinity:-Infinity;
    return Math.abs(v2-v3)<1e-4*(1+Math.abs(v3))?(Math.abs(v3-Math.round(v3*1e4)/1e4)<1e-5?Math.round(v3*1e4)/1e4:v3):NaN; };
  L.onUpdate=()=>{
    if(!f){ tw.innerHTML=""; [o1,o2,o3,o4,o5].forEach(o=>o("—")); R={}; return; }
    const a=s.a, Lm=side(a,-1), Rm=side(a,1), fa=f(a), has=isFinite(fa);
    const lim=isFinite(Lm)&&isFinite(Rm)&&Math.abs(Lm-Rm)<1e-4;
    R={Lm,Rm,fa,has,lim};
    const xs=[-.1,-.01,-.001,.001,.01,.1];
    tw.innerHTML=`<table class="tbl"><tr><th>x</th>${xs.slice(0,3).map(d=>`<th>${fmt(a+d,3)}</th>`).join("")}<th style="color:var(--accent)">→ ${fmt(a)} ←</th>${xs.slice(3).map(d=>`<th>${fmt(a+d,3)}</th>`).join("")}</tr>
      <tr><td>f(x)</td>${xs.slice(0,3).map(d=>`<td>${fmt(f(a+d),4)}</td>`).join("")}<td style="color:var(--accent);font-weight:700">${has?fmt(fa,4):"없음"}</td>${xs.slice(3).map(d=>`<td>${fmt(f(a+d),4)}</td>`).join("")}</tr></table>`;
    const show=v=>isNaN(v)?"가까워지는 값이 없다":!isFinite(v)?(v>0?"양의 무한대로 발산":"음의 무한대로 발산"):fmt(v,4);
    o1(show(Lm)); o2(show(Rm));
    o3(lim?fmt(Lm,4):(Lm===Rm&&!isFinite(Lm)&&!isNaN(Lm))?(Lm>0?"∞ 로 발산 (극한값은 없다)":"−∞ 로 발산 (극한값은 없다)"):(isFinite(Lm)&&isFinite(Rm)?"존재하지 않는다 (좌극한 ≠ 우극한)":"존재하지 않는다"),true);
    o4(has?fmt(fa,4):"정의되지 않는다");
    o5(lim&&has&&Math.abs(fa-Lm)<1e-4?"연속 (극한값 = 함숫값)":lim&&has?"불연속 (극한값 ≠ 함숫값)":lim?"불연속 (함숫값이 없다)":"불연속 (극한값이 없다)",true);
  };
  function draw(){ if(!f) return; const C=pl.c, a=s.a;
    pl.vline(a,C.mute,{dash:[4,5],w:1}); pl.fn(f,C.p[0]);
    const same=R.lim&&R.has&&Math.abs(R.fa-R.Lm)<1e-4;
    if(!same){ if(isFinite(R.Lm)) pl.dot(a,R.Lm,C.p[0],{open:true,r:5.5}); if(isFinite(R.Rm)&&!R.lim) pl.dot(a,R.Rm,C.p[0],{open:true,r:5.5}); }
    if(R.has) pl.dot(a,R.fa,C.p[1],{r:5,label:`f(${fmt(a)}) = ${fmt(R.fa)}`});
    else if(R.lim) pl.text(a,R.Lm,`극한값 ${fmt(R.Lm)} · 함숫값 없음`,C.p[1],10,-10);
  }
  L.missions([
    {t:"좌극한과 우극한이 서로 다른 점을 찾아보세요. (예시를 바꿔 가며 찾아도 됩니다)",ok:()=>isFinite(R.Lm)&&isFinite(R.Rm)&&!R.lim},
    {t:"‘이어 붙인 함수’를 고르고, 연속인 점으로 a를 옮겨 보세요. 판정이 어떻게 바뀌나요?",ok:()=>s.pre===2&&R.lim&&R.has&&Math.abs(R.fa-R.Lm)<1e-4},
    {t:`식을 직접 써서, x = 2 에서 함숫값은 없지만 극한값이 4인 함수를 만들어 보세요.`,ok:()=>s.pre===-1&&s.a===2&&R.lim&&!R.has&&Math.abs(R.Lm-4)<1e-3}
  ]);
}});

lab({id:"tangent",sub:["ca"],unit:"미분",title:"접선과 미분계수",
desc:"곡선 위의 점을 끌어 보세요. 두 점을 잇는 직선(할선)에서 h를 0에 가깝게 줄이면 접선이 되고, 그 기울기가 미분계수입니다.",
build(L){
  const s={a:.5,e:0,sec:true,tan:true}; let f=null, df=null;
  const pl=L.plot({h:330,view:[-5,5,-4,4],onDraw:draw,onView:()=>p2.setView(pl.xmin,pl.xmax),aria:"함수의 그래프와 접선"});
  const hd={x:.5,y:0,drag(x){ s.a=Math.max(-5,Math.min(5,Math.round(x*20)/20)); }}; pl.handles.push(hd);
  const p2=L.plot({h:190,view:[-5,5,-5,5],equal:false,pan:false,cap:"도함수 y = f′(x)",aria:"도함수의 그래프",onDraw(){ if(!f) return; const C=p2.c; p2.fn(df,C.p[2]); const m=df(s.a); if(isFinite(m)){ p2.seg(s.a,0,s.a,m,C.p[2],{w:2.5}); p2.dot(s.a,m,C.p[2],{r:5,label:`f′(${fmt(s.a,2)}) = ${fmt(m,2)}`}); } }});
  const b1=L.box("함수와 점");
  const F=fxField(b1,"f(x)","x^3-3x",()=>{ use(); L.update(); });
  const sa=slider(b1,{label:"점의 <i>x</i>좌표 <i>a</i>",plain:"a",min:-5,max:5,step:.05,value:.5,on:v=>{s.a=v;L.update()}});
  slider(b1,{label:"두 점 사이 간격 <i>h</i>",plain:"h",min:-3,max:.3,step:.05,value:0,fmt:v=>fmt(Math.pow(10,v),3),raw:v=>Math.pow(10,v),inv:x=>Math.log10(x),on:v=>{s.e=v;L.update()}});
  toggle(b1,"할선 보기 (평균변화율)",true,v=>{s.sec=v;L.update()});
  toggle(b1,"접선 보기 (미분계수)",true,v=>{s.tan=v;L.update()});
  const b2=L.box("읽어 보기"), o1=kv(b2,"점"), o2=kv(b2,"평균변화율"), o3=kv(b2,"미분계수 f′(a)"), o4=kv(b2,"접선의 방정식"), o5=kv(b2,"이 점에서 함수는"), o6=kv(b2,"기울기가 0인 곳");
  function use(){ if(F.ast){ const c=compile(F.ast); f=x=>c(x,0,{}); df=deriv(f); } else f=df=null; }
  use();
  L.onUpdate=()=>{
    if(!f){ [o1,o2,o3,o4,o5,o6].forEach(o=>o("—")); return; }
    const a=s.a, hh=Math.pow(10,s.e), y=f(a), m=df(a), av=(f(a+hh)-y)/hh;
    hd.x=a; hd.y=isFinite(y)?y:0; sa.set(a,true);
    o1(pt(a,y)); o2(`${frac(`<i>f</i>(${fmt(a+hh,3)}) − <i>f</i>(${fmt(a,2)})`,fmt(hh,3))} = ${fmt(av,4)}`);
    o3(isFinite(m)?fmt(m,3):"구할 수 없다",true);
    o4(isFinite(m)?"<i>y</i> = "+polyHTML([+m.toFixed(3),+(y-m*a).toFixed(3)]):"—");
    o5(!isFinite(m)?"—":Math.abs(m)<.02?"기울기 0 (극값일 수 있는 곳)":m>0?"증가하는 중 (f′ &gt; 0)":"감소하는 중 (f′ &lt; 0)",true);
    const z=rootsOf(df,pl.xmin,pl.xmax,400); o6(z.length&&z.length<12?z.map(x=>"<i>x</i> = "+fmt(x,2)).join(", "):"화면 안에는 없다");
  };
  function draw(){ if(!f) return; const C=pl.c, a=s.a, hh=Math.pow(10,s.e), y=f(a), m=df(a);
    pl.fn(f,C.p[0]);
    if(s.sec&&isFinite(y)){ const y2=f(a+hh), k=(y2-y)/hh; if(isFinite(k)){ pl.fn(x=>k*(x-a)+y,C.p[4],{w:2}); pl.seg(a,y,a+hh,y,C.p[4],{dash:[3,3],w:1.3}); pl.seg(a+hh,y,a+hh,y2,C.p[4],{dash:[3,3],w:1.3}); pl.dot(a+hh,y2,C.p[4],{r:4.5}); } }
    if(s.tan&&isFinite(m)) pl.fn(x=>m*(x-a)+y,C.p[1],{w:2.2});
    if(isFinite(y)) pl.text(a,y,"끌어서 이동",C.mute,12,22);
  }
  L.missions([
    {t:"h를 0.01 이하로 줄여 보세요. 평균변화율이 어떤 값에 가까워지나요?",ok:()=>s.sec&&Math.pow(10,s.e)<=.0101},
    {t:"접선의 기울기가 0이 되는 점으로 옮겨 보세요.",ok:()=>f&&Math.abs(df(s.a))<.02},
    {t:"f′(a) < 0 인 곳에 점을 놓아 보세요. 그곳에서 그래프는 올라가나요, 내려가나요?",ok:()=>f&&df(s.a)<-.05}
  ]);
}});

lab({id:"integral",sub:["ca"],unit:"적분",title:"정적분과 넓이",
desc:"구간을 정하고 직사각형으로 넓이를 어림해 보세요. 직사각형을 잘게 쪼갤수록 정적분 값에 가까워집니다. x축 아래 부분은 음수로 계산되는 것도 확인해 보세요.",
build(L){
  const s={a:0,b:2,n:6,mt:"l",rect:true}; let f=null, g=null, R={};
  const pl=L.plot({h:400,view:[-4,5,-3,5],onDraw:draw,aria:"정적분과 넓이"});
  const snap=x=>Math.round(x*4)/4;
  const ha={x:0,y:0,drag(x){ s.a=ha.x=snap(x); }}, hb={x:2,y:0,drag(x){ s.b=hb.x=snap(x); }}; pl.handles.push(ha,hb);
  const b1=L.box("함수와 구간");
  const F=fxField(b1,"f(x)","x^2",()=>{ use(); L.update(); });
  const G=fxField(b1,"g(x) — 비워 두면 x축과의 넓이","",()=>{ use(); L.update(); });
  b1.appendChild(h("p","note","구간의 양 끝은 그래프의 x축 위 두 점을 끌어서 정합니다."));
  const b2=L.box("직사각형으로 어림하기");
  toggle(b2,"직사각형 보기",true,v=>{s.rect=v;L.update()});
  slider(b2,{label:"직사각형의 수 <i>n</i>",plain:"n",min:1,max:120,step:1,value:6,on:v=>{s.n=v;L.update()}});
  seg(b2,[["l","왼쪽 끝 높이"],["m","가운데 높이"],["r","오른쪽 끝 높이"]],"l",v=>{s.mt=v;L.update()});
  const b3=L.box("읽어 보기"), o1=kv(b3,"구간"), o2=kv(b3,"직사각형 넓이의 합"), o3=kv(b3,"정적분"), o4=kv(b3,"둘의 차이"), o5=kv(b3,"넓이 (모두 양수로)");
  function use(){ const mk=X=>X.ast?(c=>x=>c(x,0,{}))(compile(X.ast)):null; f=mk(F); g=mk(G); }
  use();
  L.onUpdate=()=>{
    if(!f){ [o1,o2,o3,o4,o5].forEach(o=>o("—")); R={}; return; }
    const {a,b,n}=s, d=g?x=>f(x)-g(x):f, w=(b-a)/n, off={l:0,m:.5,r:1}[s.mt];
    let S=0; for(let i=0;i<n;i++) S+=d(a+(i+off)*w)*w;
    const I=simpson(d,a,b), Ar=Math.abs(simpson(x=>Math.abs(d(x)),a,b));
    R={S,I,Ar};
    o1(`[${fmt(Math.min(a,b))}, ${fmt(Math.max(a,b))}]`+(b<a?" (b &lt; a : 부호가 바뀜)":""));
    o2(s.rect&&!g?fmt(S,4):g?"(두 곡선일 때는 생략)":"—");
    o3(`∫<sub>${fmt(a)}</sub><sup>${fmt(b)}</sup> ${g?"{<i>f</i>(<i>x</i>) − <i>g</i>(<i>x</i>)}":"<i>f</i>(<i>x</i>)"} <i>dx</i> = ${fmt(I,4)}`,true);
    o4(s.rect&&!g?fmt(Math.abs(S-I),4):"—"); o5(fmt(Ar,4),true);
  };
  function draw(){ if(!f) return; const C=pl.c, {a,b,n}=s, lo=Math.min(a,b), hi=Math.max(a,b);
    if(g){ pl.area(f,lo,hi,C.p[2],.25,g); pl.fn(g,C.p[3]); }
    else { pl.area(x=>Math.max(0,f(x)),lo,hi,C.p[0],.2); pl.area(x=>Math.min(0,f(x)),lo,hi,C.p[1],.2);
      if(s.rect){ const w=(b-a)/n, off={l:0,m:.5,r:1}[s.mt]; for(let i=0;i<n;i++){ const v=f(a+(i+off)*w); if(isFinite(v)) pl.rect(a+i*w,0,a+(i+1)*w,v,v>=0?C.p[0]:C.p[1],.22,n<=60); } } }
    pl.fn(f,C.p[0]); pl.vline(a,C.mute,{dash:[4,4],w:1}); pl.vline(b,C.mute,{dash:[4,4],w:1});
    pl.text(a,0,"a = "+fmt(a),C.fg,-14,20); pl.text(b,0,"b = "+fmt(b),C.fg,-14,20);
  }
  L.missions([
    {t:"직사각형의 수를 늘려서 정적분과의 차이를 0.01보다 작게 만들어 보세요.",ok:()=>f&&!g&&s.rect&&s.a!==s.b&&Math.abs(R.S-R.I)<.01},
    {t:"f(x) = x 로 바꾸고, 정적분 값이 0이 되는 구간을 찾아보세요. 넓이도 0인가요?",ok:()=>f&&!g&&Math.abs(R.I)<1e-6&&R.Ar>.1},
    {t:"g(x)에 식을 넣어 두 곡선 사이의 넓이를 구해 보세요. (예: f는 x, g는 x^2, 구간 0 ~ 1)",ok:()=>f&&g&&R.Ar>0}
  ]);
}});

/* ───────── 확률과 통계 ───────── */
countLab("count2","ps","경우의 수",[["P","순열"],["C","조합"],["R","중복순열"],["H","중복조합"]],
  "같은 것을 여러 번 뽑아도 될 때는 중복순열과 중복조합을 씁니다. 네 가지를 번갈아 눌러 보면서 나열된 경우가 어떻게 달라지는지 비교해 보세요.",
  (s,seen)=>[
    {t:"숫자 1, 2, 3 으로 중복을 허락해 두 자리 수를 만드는 경우의 수를 구해 보세요.",ok:()=>s.mode==="R"&&s.n===3&&s.r===2},
    {t:"세 종류의 과일 중에서 중복을 허락해 4개를 사는 경우의 수를 구해 보세요.",ok:()=>s.mode==="H"&&s.n===3&&s.r===4},
    {t:"n = 3, r = 2 로 두고 네 가지를 모두 눌러 보세요. 어느 것이 가장 많고 왜 그럴까요?",ok:()=>["P","C","R","H"].every(m=>seen.has(m+"3_2"))}
  ]);

lab({id:"pascal",sub:["ps"],unit:"경우의 수",title:"이항정리와 파스칼의 삼각형",
desc:"(a + b)ⁿ 을 전개했을 때의 계수가 파스칼의 삼각형에 그대로 들어 있습니다. 삼각형의 수를 눌러서 위의 두 수와 어떤 관계인지 확인해 보세요.",
build(L){
  L.one(); const s={n:4,sel:null};
  const b1=L.box("(a + b)ⁿ 전개");
  slider(b1,{label:"<i>n</i>",plain:"n",min:1,max:10,step:1,value:4,on:v=>{s.n=v;L.update()}});
  const ex=h("p","mx"); ex.style.cssText="font-size:19px;overflow-x:auto;white-space:nowrap;padding:6px 0;margin:0"; b1.appendChild(ex);
  const o1=kv(b1,"항의 개수"), o2=kv(b1,"계수의 합"), o3=kv(b1,"가장 큰 계수");
  const b2=L.box("파스칼의 삼각형"), tr=h("div","pas"); b2.appendChild(tr); const nt=h("p","note"); b2.appendChild(nt);
  L.onUpdate=()=>{
    const n=s.n, c=Array.from({length:n+1},(_,r)=>nCr(n,r));
    const pw=(v,e)=>e===0?"":`<i>${v}</i>`+(e>1?`<sup>${e}</sup>`:"");
    ex.innerHTML=`(<i>a</i> + <i>b</i>)<sup>${n}</sup> = `+c.map((k,r)=>(r?" + ":"")+(k>1?k:"")+pw("a",n-r)+pw("b",r)).join("");
    o1(n+1+"개"); o2(`${c.join(" + ")} = ${c.reduce((a,b)=>a+b)} = 2<sup>${n}</sup>`,true); o3(String(Math.max(...c)));
    tr.innerHTML=""; const sl=s.sel;
    for(let i=0;i<=10;i++){ const row=h("div");
      for(let j=0;j<=i;j++){ const b=h("button",null,String(nCr(i,j))); b.type="button";
        if(i===n) b.classList.add("r"); if(sl&&sl[0]===i&&sl[1]===j) b.classList.add("s"); if(sl&&i===sl[0]-1&&(j===sl[1]-1||j===sl[1])) b.classList.add("p");
        b.setAttribute("aria-label",`${i}C${j} = ${nCr(i,j)}`); b.onclick=()=>{ s.sel=[i,j]; L.update(); }; row.appendChild(b); }
      tr.appendChild(row); }
    if(sl){ const [i,j]=sl, sym=(a,b)=>`<sub>${a}</sub>C<sub>${b}</sub>`;
      nt.innerHTML=j===0||j===i?M(`${sym(i,j)} = 1`)+" — 양 끝은 언제나 1입니다.":M(`${sym(i,j)} = ${sym(i-1,j-1)} + ${sym(i-1,j)} = ${nCr(i-1,j-1)} + ${nCr(i-1,j)} = ${nCr(i,j)}`)+" — 바로 위의 두 수를 더한 값입니다."; }
    else nt.textContent="초록색 줄이 지금 n의 계수입니다. 수를 하나 눌러 보세요.";
  };
  L.missions([
    {t:"삼각형 안쪽의 수를 하나 눌러서, 위의 두 수를 더한 값인지 확인해 보세요.",ok:()=>s.sel&&s.sel[1]>0&&s.sel[1]<s.sel[0]},
    {t:"가장 큰 계수가 70이 되는 n을 찾아보세요.",ok:()=>s.n===8},
    {t:"계수의 합이 처음으로 1000을 넘는 n을 찾아보세요.",ok:()=>s.n===10}
  ]);
}});

const die=()=>1+Math.floor(Math.random()*6);
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const dieFace=(v,cls="")=>`<span class="df ${cls}" role="img" aria-label="주사위 ${v}">${Array.from({length:9},(_,i)=>`<i${PIPS[v].includes(i)?' class="on"':""}></i>`).join("")}</span>`;
const coinFace=(hd,cls="")=>`<span class="cf ${hd?"h":"t"} ${cls}">${hd?"앞":"뒤"}</span>`;
const noMotion=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const turnTo=(cur,target,extra)=>cur+extra+((((target-(cur+extra))%360)+360)%360);
/* 던져 올렸다 떨어지는 움직임 */
function tossAnim(w,ms){ if(w.animate&&ms>0) w.animate([{transform:"translateY(0) scale(1)"},{transform:"translateY(-30px) scale(1.2)",offset:.42},{transform:"translateY(0) scale(1)",offset:.86},{transform:"translateY(-5px) scale(1)",offset:.93},{transform:"translateY(0) scale(1)"}],{duration:ms,easing:"ease-out"}); }
function bigCoin(){
  const w=h("div","toss"), e=h("div","coin3",`<span class="cs h">앞</span><span class="cs t">뒤</span>`); w.appendChild(e); let ang=0;
  return {el:w,spin(on){ e.classList.toggle("spin",on); },
    land(head,ms){ ang=turnTo(ang,head?0:180,ms>0?1440:0); e.style.transition=ms>0?`transform ${ms}ms cubic-bezier(.15,.6,.3,1)`:"none"; e.style.transform=`rotateX(${ang}deg)`; tossAnim(w,ms); }};
}
function bigDie(){
  const w=h("div","toss"), e=h("div","cube",[1,2,3,4,5,6].map(v=>`<span class="cu f${v}">${dieFace(v)}</span>`).join("")); w.appendChild(e); let rx=0, ry=0;
  const T={1:[0,0],6:[0,180],2:[0,-90],5:[0,90],3:[-90,0],4:[90,0]};
  return {el:w,spin(on){ e.classList.toggle("spin",on); },
    land(v,ms){ const ex=ms>0?720:0; rx=turnTo(rx,T[v][0],ex); ry=turnTo(ry,T[v][1],ex); e.style.transition=ms>0?`transform ${ms}ms cubic-bezier(.15,.6,.3,1)`:"none"; e.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`; tossAnim(w,ms); }};
}
lab({id:"prob",sub:["ps"],unit:"확률",title:"던져 보는 확률",
desc:"동전이나 주사위를 직접 던져 보세요. 몇 번 던졌을 때는 들쭉날쭉하던 상대도수가, 많이 던질수록 수학적 확률에 가까워집니다.",
build(L){
  const EV={coin:{p:1/2,ps:frac(1,2),objs:()=>[bigCoin()],roll(){ const v=Math.random()<.5; return {hit:v,v:[v]}; },mini:r=>coinFace(r.v[0],r.hit?"hit":""),say:r=>r.hit?"앞면!":"뒷면"},
    d3:{p:1/3,ps:frac(1,3),objs:()=>[bigDie()],roll(){ const v=die(); return {hit:v%3===0,v:[v]}; },mini:r=>dieFace(r.v[0],r.hit?"hit":""),say:r=>`${r.v[0]} — ${r.hit?"3의 배수 ✓":"3의 배수가 아님"}`},
    s7:{p:1/6,ps:frac(1,6),objs:()=>[bigDie(),bigDie()],roll(){ const a=die(), b=die(); return {hit:a+b===7,v:[a,b]}; },mini:r=>`<span class="pair${r.hit?" hit":""}">${dieFace(r.v[0])}${dieFace(r.v[1])}</span>`,say:r=>`${r.v[0]} + ${r.v[1]} = ${r.v[0]+r.v[1]}${r.hit?" ✓":""}`}};
  const s={ev:"coin",n:0,k:0,hist:[]}; let objs=[], busy=false, alive=true, timers=[];
  L.clean.push(()=>{ alive=false; timers.forEach(clearTimeout); });
  const later=(f,ms)=>timers.push(setTimeout(()=>{ if(alive) f(); },ms));
  const th=h("div","throw",`<div class="objs"></div><div class="res"><b aria-live="polite"></b></div><div class="minis" aria-label="최근 결과"></div>`); L.stage.appendChild(th); L.stage.classList.add("has-throw");
  const oEl=th.querySelector(".objs"), say=th.querySelector("b"), minis=th.querySelector(".minis");
  const pl=L.plot({h:260,view:[0,50,-.08,1.08],equal:false,pan:false,aria:"던진 횟수에 따른 상대도수",onDraw(){ const C=pl.c, e=EV[s.ev];
    pl.hline(e.p,C.p[1],{dash:[6,5],w:1.8}); pl.text(pl.xmax,e.p,"수학적 확률",C.p[1],-76,-7);
    if(s.hist.length){ const c=pl.ctx; c.save(); c.strokeStyle=C.p[0]; c.lineWidth=2; c.lineJoin="round"; c.beginPath(); s.hist.forEach(([n,v],i)=>{ const X=pl.X(n), Y=pl.Y(v); i?c.lineTo(X,Y):c.moveTo(X,Y); }); c.stroke(); c.restore();
      const [n,v]=s.hist[s.hist.length-1]; pl.dot(n,v,C.p[0],{r:4.5}); } }});
  const b1=L.box("무엇을 던질까요");
  seg(b1,[["coin","동전 앞면"],["d3","주사위 3의 배수"],["s7","주사위 두 개 합 7"]],"coin",v=>{ if(busy) return; s.ev=v; reset(); });
  const br=h("div","row"); b1.appendChild(br); const btns=[];
  [[1,"1번"],[10,"10번"],[100,"100번"],[1000,"1000번"]].forEach(([c,t])=>{ const b=h("button","btn sm",t+" 던지기"); b.type="button"; b.onclick=()=>run(c); br.appendChild(b); btns.push(b); });
  const rb=h("button","btn sm plain","처음부터"); rb.type="button"; rb.onclick=()=>{ if(!busy) reset(); }; br.appendChild(rb); btns.push(rb);
  const b2=L.box("읽어 보기"), o1=kv(b2,"던진 횟수"), o2=kv(b2,"사건이 일어난 횟수"), o3=kv(b2,"상대도수"), o4=kv(b2,"수학적 확률"), o5=kv(b2,"둘의 차이");
  function setObjs(){ oEl.innerHTML=""; objs=EV[s.ev].objs(); objs.forEach(o=>oEl.appendChild(o.el)); }
  function reset(){ s.n=s.k=0; s.hist=[]; setObjs(); say.textContent="아래 버튼을 눌러 던져 보세요"; minis.innerHTML=""; L.update(); }
  function commit(r){ s.n++; if(r.hit) s.k++; const every=Math.max(1,Math.floor(s.n/500)); if(s.n<=500||s.n%every===0) s.hist.push([s.n,s.k/s.n]); }
  function lock(v){ busy=v; btns.forEach(b=>b.disabled=v); }
  function run(c){
    if(busy) return; if(s.n+c>50000){ toast("5만 번까지만 던질 수 있어요"); return; }
    const e=EV[s.ev], rs=Array.from({length:c},()=>e.roll()), last=rs[c-1], still=noMotion();
    const land=ms=>objs.forEach((o,i)=>o.land(last.v[i],ms));
    const finish=()=>{ if(s.hist.length>1200) s.hist=s.hist.filter((_,i)=>i%2===0); s.hist.push([s.n,s.k/s.n]); lock(false); L.update(); };
    lock(true); minis.innerHTML="";
    if(still){ rs.forEach(commit); land(0); say.textContent=c===1?e.say(last):`${c}번 중 ${rs.filter(r=>r.hit).length}번 일어남`; minis.innerHTML=rs.slice(-10).map(e.mini).join(""); minis.scrollLeft=minis.scrollWidth; finish(); return; }
    if(c===1){ say.textContent="던지는 중…"; land(900); later(()=>{ commit(last); say.textContent=e.say(last); finish(); },920); return; }
    if(c===10){ say.textContent="던지는 중…"; land(1000);
      rs.forEach((r,i)=>later(()=>{ commit(r); minis.insertAdjacentHTML("beforeend",e.mini(r)); minis.scrollLeft=minis.scrollWidth; L.update(); if(i===9){ say.textContent=`10번 중 ${rs.filter(x=>x.hit).length}번 일어남`; finish(); } },120+i*95)); return; }
    say.textContent="던지는 중…"; objs.forEach(o=>o.spin(true));
    const dur=c>=1000?1500:1100, t0=performance.now(); let done=0;
    (function step(now){ if(!alive) return; const want=Math.min(c,Math.ceil(c*(now-t0)/dur)); while(done<want) commit(rs[done++]); say.textContent=`던지는 중… ${done}번`; L.update();
      if(done<c) requestAnimationFrame(step);
      else { objs.forEach(o=>o.spin(false)); land(420); say.textContent=`${c}번 중 ${rs.filter(r=>r.hit).length}번 일어남`; minis.innerHTML=rs.slice(-10).map(e.mini).join(""); minis.scrollLeft=minis.scrollWidth; later(finish,430); } })(t0);
  }
  L.onUpdate=()=>{ const e=EV[s.ev], f=s.n?s.k/s.n:NaN;
    o1(s.n.toLocaleString()); o2(s.k.toLocaleString()); o3(s.n?`${frac(s.k,s.n)} ≈ ${fmt(f,4)}`:"—",true); o4(`${e.ps} ≈ ${fmt(e.p,4)}`); o5(s.n?fmt(Math.abs(f-e.p),4):"—");
    pl.setView(0,Math.max(50,s.n*1.05)); };
  setObjs(); say.textContent="아래 버튼을 눌러 던져 보세요";
  L.missions([
    {t:"먼저 10번만 던져서 상대도수를 확인해 보세요.",ok:()=>s.n>=10&&s.n<100},
    {t:"1000번 넘게 던져 보세요. 그래프의 선이 어디로 모이나요?",ok:()=>s.n>=1000},
    {t:"상대도수와 수학적 확률의 차이가 0.005보다 작아질 때까지 던져 보세요.",ok:()=>!busy&&s.n>=500&&Math.abs(s.k/s.n-EV[s.ev].p)<.005}
  ]);
}});

lab({id:"binom",sub:["ps"],unit:"통계",title:"이항분포",
desc:"한 번 성공할 확률이 p인 시행을 n번 했을 때 성공 횟수 X의 분포입니다. n을 키우면 막대들이 종 모양(정규분포)에 가까워지는 것을 볼 수 있어요.",
build(L){
  const s={n:10,p:.5,a:4,b:6,nor:false}; let pm=[];
  const pl=L.plot({h:360,view:[-1,11,-.02,.3],equal:false,pan:false,aria:"이항분포의 확률 막대그래프",onDraw(){ const C=pl.c, m=s.n*s.p, sd=Math.sqrt(s.n*s.p*(1-s.p));
    pm.forEach((v,k)=>pl.rect(k-.4,0,k+.4,v,k>=s.a&&k<=s.b?C.p[1]:C.p[0],k>=s.a&&k<=s.b?.75:.45));
    if(s.nor&&sd>0) pl.fn(x=>npdf(x,m,sd),C.p[2],{w:2.2});
    pl.vline(m,C.mute,{dash:[4,5],w:1}); pl.text(m,pl.ymax,"평균 "+fmt(m,2),C.mute,6,16); }});
  const b1=L.box("B(n, p)");
  slider(b1,{label:"시행 횟수 <i>n</i>",plain:"n",min:1,max:100,step:1,value:10,on:v=>{ s.n=v; [sa,sb].forEach(S=>{ S.o.max=v; S.el.querySelector("input[type=range]").max=v; }); if(s.a>v){s.a=v;sa.set(v,true)} if(s.b>v){s.b=v;sb.set(v,true)} L.update(); }});
  slider(b1,{label:"성공 확률 <i>p</i>",plain:"p",min:.05,max:.95,step:.05,value:.5,on:v=>{s.p=v;L.update()}});
  toggle(b1,"정규분포 곡선 겹쳐 보기",false,v=>{s.nor=v;L.update()});
  const b2=L.box("확률 구하기 P(a ≤ X ≤ b)");
  const mk=(lab,key)=>{ const o={label:lab,plain:key,min:0,max:10,step:1,value:s[key],on:v=>{ s[key]=v; if(s.a>s.b){ if(key==="a"){s.b=v;sb.set(v,true)}else{s.a=v;sa.set(v,true)} } L.update(); }}; const S=slider(b2,o); S.o=o; return S; };
  const sa=mk("<i>a</i>","a"), sb=mk("<i>b</i>","b");
  const b3=L.box("읽어 보기"), o1=kv(b3,"평균 E(X) = np"), o2=kv(b3,"분산 V(X) = np(1 − p)"), o3=kv(b3,"표준편차 σ(X)"), o4=kv(b3,"P(a ≤ X ≤ b)"), o5=kv(b3,"정규분포로 어림하면");
  L.onUpdate=()=>{ const {n,p}=s, q=1-p; pm=[Math.pow(q,n)]; for(let k=0;k<n;k++) pm.push(pm[k]*(n-k)/(k+1)*p/q);
    const m=n*p, v=n*p*q, sd=Math.sqrt(v); let P=0; for(let k=s.a;k<=s.b;k++) P+=pm[k]||0;
    o1(`${n} × ${fmt(p,2)} = ${fmt(m,2)}`,true); o2(`${n} × ${fmt(p,2)} × ${fmt(q,2)} = ${fmt(v,3)}`,true); o3(fmt(sd,3));
    o4(`P(${s.a} ≤ <i>X</i> ≤ ${s.b}) = ${fmt(P,4)}`,true);
    const z1=(s.a-m)/sd, z2=(s.b-m)/sd; o5(`P(${fmt(z1,2)} ≤ <i>Z</i> ≤ ${fmt(z2,2)}) = ${fmt(Phi(z2)-Phi(z1),4)}`);
    pl.setView(-1,n+1,-Math.max(...pm)*.08,Math.max(...pm)*1.2); };
  L.missions([
    {t:"평균이 20, 분산이 16인 이항분포를 만들어 보세요.",ok:()=>Math.abs(s.n*s.p-20)<1e-9&&Math.abs(s.n*s.p*(1-s.p)-16)<1e-9},
    {t:"p = 0.2 로 두고 n을 10에서 100까지 키워 보세요. 치우쳐 있던 모양이 어떻게 바뀌나요?",ok:()=>Math.abs(s.p-.2)<1e-9&&s.n===100},
    {t:"정규분포 곡선을 켜고 n을 50 이상으로 해 보세요. 막대와 곡선이 잘 맞나요?",ok:()=>s.nor&&s.n>=50}
  ]);
}});

lab({id:"normal",sub:["ps"],unit:"통계",title:"정규분포와 넓이",
desc:"평균 m은 곡선의 위치를, 표준편차 σ는 퍼진 정도를 정합니다. 축 위의 두 점을 끌어 구간을 정하면 그 넓이가 곧 확률입니다.",
build(L){
  const s={m:50,sd:10,a:40,b:60};
  const pl=L.plot({h:340,view:[-2,102,-.012,.09],equal:false,pan:false,aria:"정규분포 곡선과 넓이",onDraw(){ const C=pl.c, f=x=>npdf(x,s.m,s.sd);
    pl.area(f,s.a,s.b,C.p[0],.3); pl.fn(f,C.p[0]); pl.vline(s.m,C.mute,{dash:[4,5],w:1}); pl.text(s.m,0,"m",C.mute,-4,30);
    pl.seg(s.a,0,s.a,f(s.a),C.p[0],{w:1.5}); pl.seg(s.b,0,s.b,f(s.b),C.p[0],{w:1.5});
    pl.text((s.a+s.b)/2,f((s.a+s.b)/2)/2,fmt(Phi((s.b-s.m)/s.sd)-Phi((s.a-s.m)/s.sd),4),C.fg,0,0,"center"); }});
  const cl=x=>Math.max(0,Math.min(100,Math.round(x*2)/2));
  const ha={x:40,y:0,drag(x){ s.a=Math.min(cl(x),s.b); }}, hb={x:60,y:0,drag(x){ s.b=Math.max(cl(x),s.a); }}; pl.handles.push(ha,hb);
  const b1=L.box("N(m, σ²)");
  slider(b1,{label:"평균 <i>m</i>",plain:"평균",min:20,max:80,step:1,value:50,on:v=>{s.m=v;L.update()}});
  slider(b1,{label:"표준편차 <i>σ</i>",plain:"표준편차",min:5,max:25,step:1,value:10,on:v=>{s.sd=v;L.update()}});
  const br=h("div","row"); b1.appendChild(br);
  [1,2,3].forEach(k=>{ const b=h("button","btn sm plain",`m ± ${k>1?k:""}σ`); b.type="button"; b.onclick=()=>{ s.a=Math.max(0,s.m-k*s.sd); s.b=Math.min(100,s.m+k*s.sd); L.update(); }; br.appendChild(b); });
  b1.appendChild(h("p","note","구간은 축 위의 두 점을 끌어서 정합니다."));
  const b2=L.box("읽어 보기"), o1=kv(b2,"구간"), o2=kv(b2,"표준화 Z = (X − m) / σ"), o3=kv(b2,"확률 (색칠한 넓이)"), o4=kv(b2,"구간 밖의 확률");
  L.onUpdate=()=>{ ha.x=s.a; hb.x=s.b; const z1=(s.a-s.m)/s.sd, z2=(s.b-s.m)/s.sd, P=Phi(z2)-Phi(z1);
    o1(`${fmt(s.a)} ≤ <i>X</i> ≤ ${fmt(s.b)}`); o2(`${fmt(z1,2)} ≤ <i>Z</i> ≤ ${fmt(z2,2)}`);
    o3(`P(${fmt(s.a)} ≤ <i>X</i> ≤ ${fmt(s.b)}) = ${fmt(P,4)}`,true); o4(fmt(1-P,4)); s.P=P; };
  L.missions([
    {t:"m과 σ를 처음과 다른 값으로 바꾼 뒤 ‘m ± σ’ 를 눌러 보세요. 확률이 달라지나요?",ok:()=>(s.m!==50||s.sd!==10)&&Math.abs(s.a-(s.m-s.sd))<1e-9&&Math.abs(s.b-(s.m+s.sd))<1e-9},
    {t:"평균을 가운데에 두고, 확률이 0.95에 가장 가까운 구간을 만들어 보세요.",ok:()=>Math.abs(s.P-.95)<.006&&Math.abs((s.a+s.b)/2-s.m)<.26},
    {t:"X가 m + 2σ 이상일 확률을 구해 보세요. (구간의 왼쪽 끝을 m + 2σ, 오른쪽 끝을 맨 끝으로)",ok:()=>Math.abs(s.a-(s.m+2*s.sd))<.26&&s.b>=Math.min(100,s.m+4*s.sd)-.01}
  ]);
}});

lab({id:"sample",sub:["ps"],unit:"통계",title:"표본평균의 분포",
desc:"주사위를 n번 던져 나온 눈의 평균(표본평균)을 구하는 일을 수없이 반복해 봅니다. 표본의 크기 n이 커질수록 표본평균들이 모평균 3.5 주위로 좁게 모입니다.",
build(L){
  const s={n:2,means:[],last:null}; const MU=3.5, VAR=35/12; let bins=[], w=1, done={}, shown=0;
  const pl=L.plot({h:340,view:[.5,6.5,-.05,.8],equal:false,pan:false,aria:"표본평균의 분포",onDraw(){ const C=pl.c, T=s.means.length;
    if(T) bins.forEach((c,i)=>{ if(c) pl.rect(1-w/2+i*w+w*.06,0,1+w/2+i*w-w*.06,c/(T*w),C.p[0],.5); });
    pl.fn(x=>npdf(x,MU,Math.sqrt(VAR/s.n)),C.p[1],{w:2,alpha:s.n>=2?1:.35}); pl.vline(MU,C.mute,{dash:[4,5],w:1}); pl.text(MU,pl.ymax,"모평균 3.5",C.mute,6,16); }});
  const b1=L.box("표본 뽑기");
  slider(b1,{label:"표본의 크기 <i>n</i> (한 번에 던지는 횟수)",plain:"표본의 크기",min:1,max:30,step:1,value:2,on:v=>{s.n=v;reset()}});
  const br=h("div","row"); b1.appendChild(br);
  [[1,"1번"],[100,"100번"],[1000,"1000번"]].forEach(([c,t])=>{ const b=h("button","btn sm","표본 "+t+" 뽑기"); b.type="button"; b.onclick=()=>run(c); br.appendChild(b); });
  const rb=h("button","btn sm plain","처음부터"); rb.type="button"; rb.onclick=reset; br.appendChild(rb);
  const le=h("div","note"); le.style.fontSize="14px"; b1.appendChild(le);
  const b2=L.box("읽어 보기"), o0=kv(b2,"뽑은 표본의 수"), o1=kv(b2,"이론: E(X̄) = m"), o2=kv(b2,"이론: V(X̄) = σ² / n"), o3=kv(b2,"실험: 표본평균들의 평균"), o4=kv(b2,"실험: 표본평균들의 분산");
  function setup(){ const n=s.n, g=n<=8?1:Math.ceil(n/8); w=g/n; bins=new Array(Math.round(5/w)+1).fill(0); }
  function reset(){ s.means=[]; s.last=null; setup(); L.update(); }
  function run(c){ if(s.means.length+c>30000){ toast("3만 개까지만 뽑을 수 있어요"); return; }
    for(let i=0;i<c;i++){ let t=0; const fs=[]; for(let j=0;j<s.n;j++){ const v=die(); t+=v; if(i===c-1) fs.push(v); } const m=t/s.n; s.means.push(m); bins[Math.min(bins.length-1,Math.round((m-1)/w))]++; if(i===c-1) s.last=[fs,m]; }
    L.update(); }
  setup();
  L.onUpdate=()=>{ const T=s.means.length, mu=T?s.means.reduce((a,b)=>a+b)/T:NaN, va=T?s.means.reduce((a,b)=>a+(b-mu)**2,0)/T:NaN;
    o0(T.toLocaleString()); o1("3.5"); o2(`${frac(35,12)} ÷ ${s.n} ≈ ${fmt(VAR/s.n,4)}`,true); o3(T?fmt(mu,4):"—"); o4(T?fmt(va,4):"—",true);
    if(s.last!==shown){ shown=s.last; le.innerHTML=s.last?`<span>방금 뽑은 표본 (주사위 ${s.n}개)</span><div class="minis">${s.last[0].map((v,i)=>dieFace(v).replace('class="df ','style="animation-delay:'+Math.min(i*45,900)+'ms" class="df ')).join("")}<b style="margin-left:6px">→ 평균 ${fmt(s.last[1],3)}</b></div>`:"버튼을 눌러 표본을 뽑아 보세요. 막대는 표본평균이 그 값으로 나온 비율입니다."; }
    const top=Math.max(npdf(MU,MU,Math.sqrt(VAR/s.n)),T?Math.max(...bins)/(T*w):0); pl.setView(.5,6.5,-top*.07,top*1.2);
    if(T>=1000) done[s.n]=va; };
  L.missions([
    {t:"n = 2 로 두고 표본을 1000번 넘게 뽑아 보세요. 막대가 어떤 모양이 되나요?",ok:()=>done[2]!=null},
    {t:"n = 30 으로 바꿔 다시 1000번 넘게 뽑아 보세요. 막대가 퍼진 폭이 어떻게 달라졌나요?",ok:()=>done[30]!=null},
    {t:"실험으로 얻은 분산이 이론값 σ²/n 과 0.01 이내로 가까워지게 해 보세요. (n은 5 이상)",ok:()=>s.n>=5&&s.means.length>=1000&&Math.abs(done[s.n]-VAR/s.n)<.01}
  ]);
}});
