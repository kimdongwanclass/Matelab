"use strict";
/* 수학 실험실 도구 ①: 틀 · 그래프 계산기 · 공통수학1 · 공통수학2 */
const LABS=[]; const lab=d=>LABS.push(d);
const SUBS=[["c1","공통수학1"],["c2","공통수학2"],["al","대수"],["ca","미적분Ⅰ"],["ps","확률과 통계"]];
/* 좌표는 분수·근호·π 모양 그대로 (알아볼 수 없으면 소수) */
const pt=(x,y,d=2)=>{ const t=`(${ex(x,false,d)}, ${ex(y,false,d)})`; return t.length>17?`(${fmt(x,d)}, ${fmt(y,d)})`:t; };   /* 너무 길면 그래프 위에서는 소수로 */
const M=s=>`<span class="mx">${s}</span>`;
/* (x − p)² 꼴 */
const sq=(v,p)=>Math.abs(p)<1e-12?`<i>${v}</i><sup>2</sup>`:`(<i>${v}</i> ${sgnx(-p)})<sup>2</sup>`;
const tail=q=>Math.abs(q)<1e-12?"":" "+sgnx(q);

function mountLab(root,def){
  root.innerHTML="";
  const grid=h("div","lab-grid"), stage=h("div","stage"), ctrl=h("div","ctrl"); grid.append(stage,ctrl); root.appendChild(grid);
  const L={stage,ctrl,plots:[],ms:[],clean:[],ready:false,
    showStage(v){ stage.hidden=!v; grid.classList.toggle("one",!v); },
    plot(o){ o=Object.assign({onChange:()=>L.update()},o); const p=new Plot(stage,o); L.plots.push(p); if(L.plots.length>1) stage.classList.add("multi"); return p; },
    one(){ grid.classList.add("one"); stage.remove(); },
    box(title,cls){ const b=h("section","box"+(cls?" "+cls:"")); if(title) b.appendChild(h("h3",null,title)); ctrl.appendChild(b); return b; },
    missions(list){
      L.ms=list.map(m=>({...m,done:false})); const b=L.box("해 보기","try"), ul=h("ul","ms");
      L.ms.forEach(m=>{ m.el=h("li",null,`<span>${m.t}</span>`); ul.appendChild(m.el); }); b.appendChild(ul);
    },
    update(){
      try{ L.onUpdate&&L.onUpdate(); }catch(e){ console.error(e); }
      L.plots.forEach(p=>p.draw());
      L.ms.forEach(m=>{ if(m.done||!L.ready) return; let ok=false; try{ ok=!!m.ok(); }catch(e){}
        if(ok){ m.done=true; m.el.classList.add("done"); toast("해냈어요 ✓"); } });
    },
    destroy(){ L.plots.forEach(p=>p.destroy()); L.clean.forEach(f=>f()); Keypad.close(); }
  };
  def.build(L); L.plots.forEach(p=>p.live=true); L.update(); L.ready=true; return L;
}

/* ───────── 그래프 계산기 ───────── */
lab({id:"graph",sub:[],unit:"",title:"그래프 계산기",
desc:"식을 쓰면 그래프가 그려집니다. a, k 같은 문자를 넣으면 값을 움직이는 막대가 생기고, 그래프를 누르면 그 점의 좌표가 보여요.",
build(L){
  const P={}, rows=[]; let sel=null, pts=[], pkey="";
  const pl=L.plot({h:440,view:[-8,8,-5,5],onDraw:draw,onTap:tap,onView:()=>calc(),aria:"입력한 식의 그래프"});
  const bx=L.box("식 입력"), list=h("div"); bx.appendChild(list);
  const addB=h("button","btn sm plain","+ 식 추가"); addB.type="button"; bx.appendChild(addB);
  bx.appendChild(h("p","note","y = … 꼴의 함수, x² + y² = 9 같은 도형, y &lt; x + 1 같은 부등식의 영역을 그릴 수 있어요. sin, cos, tan 이 들어가면 x축 눈금이 π 로 바뀝니다."));
  const pb=L.box("문자 값 바꾸기"); pb.hidden=true; pb.appendChild(h("p","note","막대 오른쪽 위의 숫자를 누르면 원하는 값을 직접 넣을 수 있어요."));
  const rb=L.box("그래프 읽기");
  const eb=L.box("예시 눌러 보기"), ec=h("div","chips"); ec.style.margin="0"; eb.appendChild(ec);
  [["포물선",["y=x^2-2x-3"]],["절댓값",["y=|x^2-4|"]],["원과 직선",["x^2+y^2=9","y=x+1"]],["삼각함수",["y=2sin(x)","y=cos(2x)"]],
   ["지수와 로그",["y=2^x","y=log_2(x)","y=x"]],["부등식의 영역",["y>x^2-4","y<x+2"]],["문자 넣기",["y=a(x-p)^2+q"]],["유리함수",["y=1/(x-2)+1"]]]
  .forEach(([n,ss])=>{ const b=h("button","chip",n); b.type="button"; b.onclick=()=>{ Keypad.close(); rows.slice().forEach(r=>r.F.wrap.remove()); rows.length=0; ss.forEach(s=>addRow(s)); sel=null; pl.home(); refresh(); }; ec.appendChild(b); });
  addB.onclick=()=>{ addRow(""); refresh(); };
  function addRow(s){
    if(rows.length>=6){ toast("식은 6개까지 넣을 수 있어요"); return; }
    let ci=0; while(rows.some(r=>r.ci===ci)) ci++;
    const r={ci};
    r.F=mathField(list,{value:s,color:`var(--p${ci+1})`,aria:"식 "+(rows.length+1),placeholder:"예: y=x^2-1",
      onChange:()=>{ setup(r); sel=null; refresh(); },
      onRemove:()=>{ Keypad.close(); r.F.wrap.remove(); rows.splice(rows.indexOf(r),1); if(!rows.length) addRow(""); sel=null; refresh(); }});
    rows.push(r); setup(r);
  }
  function setup(r){
    r.kind=null; const a=r.F.ast; if(!a) return;
    try{
      const has=(n,v)=>varsOf(n).has(v);
      if(a.t==="rel"){
        if(a.op==="="&&a.a.t==="var"&&a.a.n==="y"&&!has(a.b,"y")){ r.kind="fn"; r.f=compile(a.b); }
        else if(a.op==="="&&a.b.t==="var"&&a.b.n==="y"&&!has(a.a,"y")){ r.kind="fn"; r.f=compile(a.a); }
        else if(a.op==="="&&a.a.t==="var"&&a.a.n==="x"&&!has(a.b,"x")&&!has(a.b,"y")){ r.kind="vx"; r.f=compile(a.b); }
        else { r.kind=a.op==="="?"imp":"ineq"; r.op=a.op; r.G=compile({t:"bin",op:"-",a:a.a,b:a.b}); }
      } else {
        if(has(a,"y")) throw new Error("x와 y가 함께 있으면 등호(=)나 부등호가 필요해요");
        r.kind="fn"; r.f=compile(a);
      }
      r.vars=[...varsOf(a)].filter(v=>v!=="x"&&v!=="y"); r.trig=hasTrig(a);
    }catch(e){ r.kind=null; r.F.error(e.message); }
  }
  const hasTrig=n=>!!n&&((n.t==="fn"&&(n.n==="sin"||n.n==="cos"||n.n==="tan"))||hasTrig(n.a)||hasTrig(n.b)||hasTrig(n.base));
  function refresh(){
    pl.o.piX=rows.some(r=>r.kind&&r.trig);            /* 삼각함수가 있으면 x축 눈금을 π 로 */
    const vs=[...new Set(rows.filter(r=>r.kind).flatMap(r=>r.vars))].sort();
    if(vs.join()!==pkey){
      pkey=vs.join(); pb.hidden=!vs.length; pb.querySelectorAll(".sl").forEach(e=>e.remove());
      vs.forEach(v=>{ if(P[v]==null) P[v]=1; slider(pb,{label:`<i>${v}</i>`,plain:v,min:-10,max:10,step:.1,value:P[v],on:x=>{ P[v]=x; sel=null; calc(); L.update(); }}); });
    }
    calc(); L.update();
  }
  const ptH=(x,y)=>`(${ex(x)}, ${ex(y)})`;
  function calc(){
    pts=[]; const a=pl.xmin, b=pl.xmax, fns=rows.filter(r=>r.kind==="fn");
    const few=l=>l.length<=24?l:[];
    fns.forEach(r=>{
      const f=x=>r.f(x,0,P); r.info=[];
      const rt=few(rootsOf(f,a,b)); rt.forEach(x=>pts.push({x,y:0,c:r.ci,t:"x절편"}));
      if(rt.length) r.info.push("x절편 "+rt.slice(0,6).map(x=>ex(x)).join(", "));
      const y0=f(0); if(isFinite(y0)){ pts.push({x:0,y:y0,c:r.ci,t:"y절편"}); r.info.push("y절편 "+ex(y0)); }
      const d=deriv(f), e=(b-a)*2e-3;
      few(rootsOf(d,a,b)).forEach(x=>{ const y=f(x); if(!isFinite(y)) return; const l=d(x-e), g=d(x+e);
        const k=l>0&&g<0?"극대":l<0&&g>0?"극소":null; if(k){ pts.push({x,y,c:r.ci,t:k}); r.info.push(k+" "+ptH(x,y)); } });
    });
    for(let i=0;i<fns.length;i++) for(let j=i+1;j<fns.length;j++){
      const f=x=>fns[i].f(x,0,P), g=x=>fns[j].f(x,0,P);
      few(rootsOf(x=>f(x)-g(x),a,b)).forEach(x=>pts.push({x,y:f(x),c:-1,t:"교점"}));
    }
    const its=pts.filter(p=>p.c<0);
    rb.querySelectorAll(".kv,.note").forEach(e=>e.remove());
    fns.forEach(r=>{ const w=h("div","kv",`<span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--p${r.ci+1});margin-right:6px"></span>식</span><b class="mx">${r.info.slice(0,5).join(" · ")||"—"}</b>`); rb.appendChild(w); });
    if(its.length) rb.appendChild(h("div","kv",`<span>교점</span><b class="mx">${its.slice(0,6).map(p=>ptH(p.x,p.y)).join(" · ")}</b>`));
    rb.appendChild(h("p","note",fns.length?"그래프 위의 점을 누르면 좌표가 보여요. 화면을 끌면 이동, 두 손가락이나 + − 로 확대·축소.":"함수(y = …)를 넣으면 x절편·극값·교점을 찾아 줍니다."));
  }
  function draw(){
    rows.forEach(r=>{ if(!r.kind) return; const col=pl.c.p[r.ci];
      if(r.kind==="fn") pl.fn(x=>r.f(x,0,P),col);
      else if(r.kind==="vx"){ const v=r.f(0,0,P); if(isFinite(v)) pl.vline(v,col,{w:2.5}); }
      else { const G=(x,y)=>r.G(x,y,P);
        if(r.kind==="ineq"){ const lt=r.op[0]==="<"; pl.region((x,y)=>{ const v=G(x,y); return lt?v<0:v>0; },col); }
        pl.implicit(G,col,{dot:r.kind==="ineq"&&r.op.length===1}); }
    });
    pts.forEach(p=>pl.dot(p.x,p.y,p.c<0?pl.c.fg:pl.c.p[p.c],{r:3.5}));
    if(sel) pl.dot(sel.x,sel.y,sel.c<0?pl.c.fg:pl.c.p[sel.c],{r:6,label:(sel.t?sel.t+" ":"")+pt(sel.x,sel.y)});
  }
  function tap(x,y,px,py){
    let best=null, bd=22;
    pts.forEach(p=>{ const d=Math.hypot(pl.X(p.x)-px,pl.Y(p.y)-py); if(d<bd){bd=d;best=p} });
    if(!best){ bd=30; rows.forEach(r=>{ if(r.kind!=="fn") return; const v=r.f(x,0,P); if(!isFinite(v)) return; const d=Math.abs(pl.Y(v)-py); if(d<bd){bd=d;best={x,y:v,c:r.ci,t:""}} }); }
    sel=best; pl.draw();
  }
  addRow("y=x^2-2x-3"); addRow(""); refresh();
}});

/* ───────── 공통수학1 ───────── */
lab({id:"synth",sub:["c1"],unit:"다항식",title:"조립제법",
desc:"다항식을 일차식으로 나누는 과정을 한 단계씩 따라가 보세요. 2x − 1 처럼 x의 계수가 1이 아닌 식으로 나눌 때 몫을 어떻게 고쳐야 하는지도 연습할 수 있습니다.",
build(L){
  /* 나누는 식은 ax + d, 왼쪽에 적는 수는 k = −d/a. 계산은 분수 그대로 한다. */
  let c=null, a=1, d=-1, k=[1,1], step=0; const found=new Set();
  const fv=x=>c.reduce((s,v)=>s*x+Q.val(v),0);
  const pl=L.plot({h:320,view:[-3,6,-8,8],equal:false,onDraw(){ if(!c) return; const kx=Q.val(k);
    pl.fn(fv,pl.c.p[0]); pl.vline(kx,pl.c.p[1],{dash:[5,5],w:1.5}); pl.dot(kx,fv(kx),pl.c.p[1],{label:`f(${Q.str(k,false)}) = ${ex(fv(kx),false)}`}); }});
  const b1=L.box("나눌 식과 나누는 식");
  const F=mathField(b1,{label:"나눌 식 f(x)",value:"x^3-6x^2+11x-6",prefix:"<i>f</i>(<i>x</i>) = ",
    check:a=>{ if(a.t==="rel") return "등호 없이 x에 대한 다항식만 써 주세요"; const p=polyOf(a); if(!p) return "x에 대한 다항식만 쓸 수 있어요"; if(p.length<2) return "일차 이상의 식을 써 주세요"; if(p.length>8) return "7차 이하의 식만 쓸 수 있어요"; },
    onChange:()=>{ read(); step=0; found.clear(); L.update(); }});
  b1.appendChild(h("span","mf-l","나누는 식 (일차식)"));
  const dv=h("p"); dv.style.cssText="margin:2px 0 8px;font-size:17px;font-weight:700"; dv.className="mx"; b1.appendChild(dv);
  const setK=()=>{ k=Q.red([-d,a]); step=0; L.update(); };
  stepper(b1,"<i>x</i>의 계수",1,9,1,v=>{ a=v; setK(); });
  stepper(b1,"상수항",-9,9,-1,v=>{ d=v; setK(); });
  const kn=h("p","note"); b1.appendChild(kn);
  const b2=L.box("조립제법"), tw=h("div","scroll"); tw.style.maxHeight="none"; b2.appendChild(tw);
  const br=h("div","row"); b2.appendChild(br);
  const bn=h("button","btn sm","다음 단계"), ba=h("button","btn sm plain","한 번에 보기"), b0=h("button","btn sm plain","처음부터");
  [bn,ba,b0].forEach(b=>{b.type="button";br.appendChild(b)});
  const b3=L.box("결과"), oq=kv(b3,"몫"), oq2=kv(b3,"몫"), or=kv(b3,"나머지"), ot=kv(b3,"알 수 있는 것");
  const why=h("p","note"); b3.appendChild(why);
  const b4=L.box("그래프로 확인하기 (선택)");
  toggle(b4,"f(x)의 그래프 보기",false,v=>{ L.showStage(v); L.update(); });
  b4.appendChild(h("p","note","삼차·사차함수의 그래프를 아직 배우지 않았다면 꺼 둔 채로 연습해도 됩니다. 켜면 x = k 에서의 함숫값이 나머지와 같다는 것을 그림으로 볼 수 있어요."));
  L.showStage(false);
  const read=()=>{ c=F.ast?polyOf(F.ast).slice().reverse().map(v=>Q.of(v)):null; };
  const total=()=>c?2*c.length-1:0;
  bn.onclick=()=>{ if(step<total()){ step++; L.update(); } };
  ba.onclick=()=>{ step=total(); L.update(); };
  b0.onclick=()=>{ step=0; L.update(); };
  read();
  const qs=v=>Q.str(v), par=v=>Q.val(v)<0?"("+qs(v)+")":qs(v);
  L.onUpdate=()=>{
    const div=polyHTML([a,d]), xk=`<i>x</i> ${Q.val(k)<0?"+":"−"} ${qs(Q.abs(k))}`, one=a===1;
    dv.innerHTML=div;
    const ro=a===3||a===6?"으로":"로";
    kn.innerHTML=`왼쪽에 적는 수: ${qs(k)} &nbsp;(${div} = 0 이 되는 <i>x</i>의 값)`+(one?"":`<br><i>x</i>의 계수가 1이 아니므로, 끝난 뒤에 몫을 ${a}${ro} 한 번 더 나눠야 해요.`);
    oq.el.firstChild.innerHTML=one?"몫":`조립제법으로 나온 몫<br><small>(${xk} 로 나눈 몫)</small>`;
    oq2.el.hidden=one; oq2.el.firstChild.innerHTML=`${div} 로 나눈 몫<br><small>(위의 몫 ÷ ${a})</small>`;
    if(!c){ tw.innerHTML=""; oq("—"); oq2("—"); or("—"); ot("—"); why.innerHTML=""; return; }
    const n=c.length, b=[c[0]], m=[null]; for(let i=1;i<n;i++){ m[i]=Q.mul(k,b[i-1]); b[i]=Q.add(c[i],m[i]); }
    const showB=i=>step>=2*i+1, showM=i=>i>0&&step>=2*i, done=step>=total();
    const now=(kind,i)=>(kind==="b"?step===2*i+1:(i>0&&step===2*i))?" now":"";
    const si=step/2, mi=(step-1)/2;
    tw.innerHTML=`<table class="syn mx"><tr><td class="k" rowspan="2">${qs(k)}</td>${c.map(v=>`<td>${qs(v)}</td>`).join("")}</tr>
      <tr>${m.map((v,i)=>`<td class="${now("m",i).trim()}">${showM(i)?qs(v):""}</td>`).join("")}</tr>
      <tr class="sum"><td></td>${b.map((v,i)=>`<td class="${(i===n-1?"rem":"")+now("b",i)}">${showB(i)?qs(v):""}</td>`).join("")}</tr></table>
      <p class="note">${step===0?"‘다음 단계’를 눌러 시작하세요. 맨 앞 계수를 그대로 내려 적습니다.":done?"끝! 맨 오른쪽 수가 나머지, 그 앞의 수들이 몫의 계수입니다."+(one?"":` 단, 이 몫은 ${xk} 로 나눈 몫이에요. 아래 ‘결과’를 확인하세요.`):step%2?`아래 줄의 수와 왼쪽의 수를 곱해 다음 칸 위에 적습니다: ${qs(b[mi])} × ${par(k)} = ${qs(m[mi+1])}`:`위아래 두 수를 더합니다: ${qs(c[si])} ${Q.val(m[si])<0?"−":"+"} ${qs(Q.abs(m[si]))} = ${qs(b[si])}`}</p>`;
    bn.disabled=done;
    if(done){
      const R=b[n-1], q=b.slice(0,n-1), q2=q.map(v=>Q.div(v,[a,1])), zero=Q.val(R)===0;
      oq(polyHTML(q)); oq2(polyHTML(q2),true); or(qs(R),true);
      const fk=`<i>f</i>(${qs(k)})`;
      ot(zero?`${fk} = 0 → 인수정리: <i>f</i>(<i>x</i>) = (${div})(${polyHTML(q2)})`:`나머지정리: ${fk} = ${qs(R)}`);
      why.innerHTML=one?"":`<i>f</i>(<i>x</i>) = (${xk})(${polyHTML(q)})${zero?"":` ${Q.val(R)<0?"−":"+"} ${qs(Q.abs(R))}`} 에서 ${xk} = ${frac(1,a)}(${div}) 이므로, 몫의 계수를 모두 ${a}${ro} 나누면 ${div} 로 나눈 몫이 됩니다. 나머지는 바뀌지 않아요.`;
      if(zero) found.add(k.join("/"));
    } else { oq("?"); oq2("?"); or("?"); ot("단계를 끝까지 진행해 보세요"); why.innerHTML=""; }
  };
  const is=str=>c&&c.map(Q.val).join()===str&&step>=total();
  L.missions([
    {t:"나머지가 0이 되는 나누는 식을 하나 찾아보세요. (인수 찾기)",ok:()=>found.size>=1},
    {t:"같은 식에서 나머지가 0이 되는 경우를 세 개 모두 찾아보세요.",ok:()=>found.size>=3},
    {t:`식을 ${M("<i>x</i><sup>4</sup> − 1")} 로 바꾸고 ${M("<i>x</i> − 1")} 로 나눠 보세요. 빈 자리에는 0이 들어갑니다.`,ok:()=>is("1,0,0,0,-1")&&a===1&&d===-1},
    {t:`식을 ${M("2<i>x</i><sup>3</sup> + <i>x</i><sup>2</sup> − 5<i>x</i> + 2")} 로 바꾸고 ${M("2<i>x</i> − 1")} 로 나눠 보세요. 조립제법으로 나온 몫과 진짜 몫이 어떻게 다른가요?`,ok:()=>is("2,1,-5,2")&&a===2&&d===-1}
  ]);
}});

lab({id:"quad",sub:["c1"],unit:"방정식과 부등식",title:"이차함수와 판별식",
desc:"a, b, c를 움직여 보세요. 그래프가 x축과 만나는 모습에 따라 판별식의 부호와 이차방정식·이차부등식의 해가 어떻게 달라지는지 볼 수 있습니다.",
build(L){
  const s={a:1,b:-2,c:-3,line:false,m:1,n:-1,iq:""}; let R={};
  const pl=L.plot({h:420,view:[-7,7,-6,6],onDraw:draw,aria:"이차함수의 그래프"});
  const b1=L.box("y = ax² + bx + c");
  const sa=slider(b1,{label:"<i>a</i>",plain:"a",min:-3,max:3,step:.5,value:1,on:v=>{ if(v===0){ v=s.a>0?-.5:.5; sa.set(v,true); } s.a=v; L.update(); }});
  slider(b1,{label:"<i>b</i>",plain:"b",min:-8,max:8,step:.5,value:-2,on:v=>{s.b=v;L.update()}});
  slider(b1,{label:"<i>c</i>",plain:"c",min:-8,max:8,step:.5,value:-3,on:v=>{s.c=v;L.update()}});
  const b2=L.box("읽어 보기"), o1=kv(b2,"식"), o2=kv(b2,"완전제곱 꼴"), o3=kv(b2,"꼭짓점"), o4=kv(b2,"판별식 D = b² − 4ac"), o5=kv(b2,"ax² + bx + c = 0 의 근");
  const b3=L.box("이차부등식의 해");
  seg(b3,[["","끔"],[">","&gt; 0"],[">=","≥ 0"],["<","&lt; 0"],["<=","≤ 0"]],"",v=>{s.iq=v;L.update()});
  const o6=kv(b3,"해");
  const b4=L.box("직선과의 위치 관계");
  toggle(b4,"직선 y = mx + n 그리기",false,v=>{ s.line=v; lw.hidden=!v; L.update(); });
  const lw=h("div"); lw.hidden=true; b4.appendChild(lw);
  slider(lw,{label:"<i>m</i>",plain:"m",min:-5,max:5,step:.5,value:1,on:v=>{s.m=v;L.update()}});
  slider(lw,{label:"<i>n</i>",plain:"n",min:-8,max:8,step:.5,value:-1,on:v=>{s.n=v;L.update()}});
  const o7=kv(lw,"두 식을 연립한 방정식"), o8=kv(lw,"그 판별식"), o9=kv(lw,"위치 관계");
  L.onUpdate=()=>{
    const {a,b,c}=s, D=b*b-4*a*c, p=-b/(2*a), q=c-b*b/(4*a);
    let x1=null,x2=null; if(D>=0){ const r=Math.sqrt(D); x1=(-b-r)/(2*a); x2=(-b+r)/(2*a); if(x1>x2)[x1,x2]=[x2,x1]; }
    const E=quadRoots(a,b,c), H1=E?E.lo[0]:fmt(x1), H2=E?E.hi[0]:fmt(x2);
    R={D,p,q,x1,x2,t1:E?E.lo[1]:fmt(x1),t2:E?E.hi[1]:fmt(x2)};
    o1("<i>y</i> = "+polyHTML([a,b,c]));
    o2("<i>y</i> = "+(a===1?"":a===-1?"−":fmt(a))+sq("x",p)+tail(q));
    o3(pt(p,q));
    o4(`${ex(D)} ${D>0?"&gt; 0":D<0?"&lt; 0":"= 0"}`,true);
    o5(D>0?`서로 다른 두 실근 <i>x</i> = ${E&&E.pm?E.pm+` <small>(${fmt(x1)}, ${fmt(x2)})</small>`:H1+", "+H2}`:D===0?`중근 <i>x</i> = ${H1}`:`서로 다른 두 허근 <i>x</i> = ${E&&E.pm?E.pm:`${fmt(p)} ± ${(v=>Math.abs(v-1)<1e-12?"":fmt(v))(Math.sqrt(-D)/(2*Math.abs(a)))}<i>i</i>`}`);
    if(s.iq){
      let op=s.iq; if(a<0) op=op.replace(/[<>]/,ch=>ch==="<"?">":"<");
      const eq=op.length===2, gt=op[0]===">", le=eq?"≤":"&lt;";
      let t, kind;
      if(D>0){ if(gt){ t=`<i>x</i> ${le} ${H1} 또는 <i>x</i> ${eq?"≥":"&gt;"} ${H2}`; kind="out"; } else { t=`${H1} ${le} <i>x</i> ${le} ${H2}`; kind="in"; } }
      else if(D===0){ if(gt){ t=eq?"모든 실수":`<i>x</i> ≠ ${H1} 인 모든 실수`; kind=eq?"all":"allbut"; } else { t=eq?`<i>x</i> = ${H1}`:"해는 없다"; kind=eq?"point":"none"; } }
      else { t=gt?"모든 실수":"해는 없다"; kind=gt?"all":"none"; }
      R.kind=kind; R.eq=eq; o6(t,true);
    } else { R.kind=null; o6("위에서 부등호를 골라 보세요"); }
    if(s.line){
      const B=b-s.m, C=c-s.n, D2=B*B-4*a*C; R.D2=D2; R.ix=[];
      if(D2>=0){ const r=Math.sqrt(D2); R.ix=D2===0?[-B/(2*a)]:[(-B-r)/(2*a),(-B+r)/(2*a)]; }
      o7(polyHTML([a,B,C])+" = 0"); o8(`${ex(D2)} ${D2>0?"&gt; 0":D2<0?"&lt; 0":"= 0"}`);
      o9(D2>0?"서로 다른 두 점에서 만난다":D2===0?"한 점에서 만난다 (접한다)":"만나지 않는다",true);
    }
  };
  function draw(){
    const {a,b,c}=s, f=x=>a*x*x+b*x+c, C=pl.c;
    if(R.kind){ const col=C.p[2], o={w:6,alpha:.75}, A=pl.xmin, B=pl.xmax;
      if(R.kind==="in") pl.seg(R.x1,0,R.x2,0,col,o);
      if(R.kind==="out"){ pl.seg(A,0,R.x1,0,col,o); pl.seg(R.x2,0,B,0,col,o); }
      if(R.kind==="all"||R.kind==="allbut") pl.seg(A,0,B,0,col,o);
      pl.region((x,y)=>{ const v=f(x), inS=R.kind==="in"?x>R.x1&&x<R.x2:R.kind==="out"?(x<R.x1||x>R.x2):R.kind==="all"||R.kind==="allbut"; return inS&&((y>0&&y<v)||(y<0&&y>v)); },col,.13);
    }
    pl.vline(R.p,C.mute,{dash:[4,5],w:1});
    pl.fn(f,C.p[0]);
    if(s.line){ pl.fn(x=>s.m*x+s.n,C.p[1]); R.ix.forEach(x=>pl.dot(x,f(x),C.p[1],{label:pt(x,f(x))})); }
    pl.dot(R.p,R.q,C.p[0],{label:"꼭짓점 "+pt(R.p,R.q),dy:R.q<0||s.a<0?18:-10});
    if(R.x1!=null){ const open=R.kind&&!R.eq; pl.dot(R.x1,0,C.p[0],{open,label:R.t1,dx:-6,dy:-10}); if(R.D>0) pl.dot(R.x2,0,C.p[0],{open,label:R.t2,dy:-10}); }
  }
  L.missions([
    {t:"판별식 D가 0이 되게 만들어 보세요. 그래프가 x축에 어떻게 닿나요?",ok:()=>R.D===0},
    {t:"두 근이 모두 양수가 되게 만들어 보세요.",ok:()=>R.D>0&&R.x1>0},
    {t:`모든 실수 x에서 ${M("<i>ax</i><sup>2</sup> + <i>bx</i> + <i>c</i> &gt; 0")} 이 되게 만들어 보세요.`,ok:()=>s.a>0&&R.D<0},
    {t:"직선을 켜고, 포물선에 접하도록 m과 n을 맞춰 보세요.",ok:()=>s.line&&R.D2===0}
  ]);
}});

function listCases(mode,n,r){
  const it="ABCDEFGHIJ".slice(0,n).split(""), out=[];
  (function go(cur,start,used){
    if(out.length>200) return;
    if(cur.length===r){ out.push(cur.join("")); return; }
    for(let i=0;i<n;i++){
      if(mode==="P"&&used&(1<<i)) continue;
      if((mode==="C"||mode==="H")&&i<start) continue;
      go(cur.concat(it[i]),mode==="C"?i+1:i,used|(1<<i));
    }
  })([],0,0);
  return out;
}
function countLab(id,sub,unit,modes,desc,ms){
  lab({id,sub:[sub],unit,title:modes.length>2?"순열과 조합 (중복 포함)":"순열과 조합",desc,
  build(L){
    L.one(); const s={n:4,r:2,mode:modes[0][0]}; const seen=new Set();
    const b1=L.box("고르기");
    seg(b1,modes,s.mode,v=>{s.mode=v;L.update()});
    const row=h("div"); b1.appendChild(row);
    stepper(row,"전체 <i>n</i> =",1,10,4,v=>{s.n=v;L.update()});
    stepper(row,"뽑는 수 <i>r</i> =",0,10,2,v=>{s.r=v;L.update()});
    const b2=L.box("계산"), o1=kv(b2,"뜻"), o2=kv(b2,"기호"), o3=kv(b2,"계산 과정"), o4=kv(b2,"경우의 수");
    const b3=L.box("직접 나열해 보기"), ls=h("div","lst"); b3.appendChild(ls); const nt=h("p","note"); b3.appendChild(nt);
    const sym=(c,n,r)=>`<sub>${n}</sub>${c}<sub>${r}</sub>`;
    const prod=(from,cnt,dir)=>cnt<=0?"1":Array.from({length:cnt},(_,i)=>from+dir*i).join(" × ");
    L.onUpdate=()=>{
      const {n,r,mode}=s; let v, t, c, bad=false;
      if(mode==="P"){ t=`서로 다른 ${n}개에서 ${r}개를 골라 <b>한 줄로 세우기</b> (순서 O, 중복 X)`; bad=r>n; v=nPr(n,r); c=sym("P",n,r)+" = "+prod(n,r,-1); }
      if(mode==="C"){ t=`서로 다른 ${n}개에서 ${r}개를 <b>고르기만</b> 하기 (순서 X, 중복 X)`; bad=r>n; v=nCr(n,r); c=sym("C",n,r)+" = "+(r?frac(prod(n,r,-1),prod(r,r,-1)):"1"); }
      if(mode==="R"){ t=`서로 다른 ${n}개에서 <b>중복을 허락해</b> ${r}개를 골라 한 줄로 세우기`; v=Math.pow(n,r); c=sym("Π",n,r)+` = ${n}<sup>${r}</sup>`; }
      if(mode==="H"){ t=`서로 다른 ${n}개에서 <b>중복을 허락해</b> ${r}개를 고르기만 하기`; v=nCr(n+r-1,r); c=sym("H",n,r)+" = "+sym("C",n+r-1,r); }
      o1(t); o2(sym({P:"P",C:"C",R:"Π",H:"H"}[mode],n,r));
      if(bad){ o3("r이 n보다 클 수 없어요"); o4("—"); ls.innerHTML=""; nt.textContent=""; return; }
      o3(c); o4(v.toLocaleString(),true); seen.add(mode+n+"_"+r);
      if(v<=200){ const all=listCases(mode==="R"?"R":mode,n,r); ls.innerHTML=all.map(x=>`<span>${x||"∅"}</span>`).join(""); nt.textContent=`${"ABCDEFGHIJ".slice(0,n).split("").join(", ")} 중에서 뽑은 ${v}가지를 모두 적었습니다.`+(mode==="P"&&r>1?" AB와 BA를 다른 것으로 셉니다.":mode==="C"&&r>1?" AB와 BA는 같은 것으로 셉니다.":""); }
      else { ls.innerHTML=""; nt.textContent="경우가 200가지를 넘어 다 적지는 않습니다. n이나 r을 줄이면 직접 볼 수 있어요."; }
    };
    L.s=s; L.seen=seen; L.missions(ms(s,seen));
  }});
}
countLab("count","c1","경우의 수",[["P","순열"],["C","조합"]],
  "순서를 따지면 순열, 따지지 않으면 조합입니다. n과 r을 바꾸면서 실제로 어떤 경우들이 나오는지 직접 세어 보세요.",
  (s,seen)=>[
    {t:"5명 중에서 회장 1명, 부회장 1명을 뽑는 경우의 수를 구해 보세요.",ok:()=>s.mode==="P"&&s.n===5&&s.r===2},
    {t:"5명 중에서 대표 2명을 뽑는 경우의 수는? 위의 답과 왜 다른지 나열된 것을 비교해 보세요.",ok:()=>s.mode==="C"&&s.n===5&&s.r===2},
    {t:`${M("<sub>6</sub>C<sub>2</sub>")} 와 ${M("<sub>6</sub>C<sub>4</sub>")} 를 각각 구해 보세요. 왜 같을까요?`,ok:()=>seen.has("C6_2")&&seen.has("C6_4")}
  ]);

lab({id:"matrix",sub:["c1"],unit:"행렬",title:"행렬의 연산",
desc:"행렬에 수를 직접 넣고 더하기·빼기·실수배·곱하기를 해 보세요. 결과의 한 칸을 누르면 그 수가 어떻게 나왔는지 보여 줍니다.",
build(L){
  L.one();
  const s={A:[[1,2],[3,4]],B:[[0,1],[1,0]],op:"AB",k:2,sel:null}; const seen=new Set();
  const b1=L.box("행렬 A, B"), sz=h("div"); b1.appendChild(sz);
  const mk=(name)=>{ const cur=s[name];
    stepper(sz,`${name} 행`,1,3,cur.length,v=>resize(name,v,s[name][0].length));
    stepper(sz,"열",1,3,cur[0].length,v=>resize(name,s[name].length,v)); sz.appendChild(h("br")); };
  mk("A"); mk("B");
  const mw=h("div","matrow"); b1.appendChild(mw);
  const b2=L.box("연산");
  seg(b2,[["A+B","A + B"],["A-B","A − B"],["kA","kA"],["AB","AB"],["BA","BA"]],"AB",v=>{s.op=v;s.sel=null;kw.hidden=v!=="kA";L.update()});
  const kw=h("div"); kw.hidden=true; b2.appendChild(kw); stepper(kw,"<i>k</i> =",-9,9,2,v=>{s.k=v;L.update()});
  const rw=h("div","matrow"); b2.appendChild(rw); const ex=h("p","note"); b2.appendChild(ex);
  function resize(n,r,c){ const o=s[n]; s[n]=Array.from({length:r},(_,i)=>Array.from({length:c},(_,j)=>(o[i]&&o[i][j]!=null)?o[i][j]:0)); s.sel=null; seen.clear(); inputs(); L.update(); }
  function inputs(){
    mw.innerHTML="";
    ["A","B"].forEach(n=>{ const grp=h("span","matrow"); grp.style.cssText="flex-wrap:nowrap;margin:0;gap:10px"; grp.appendChild(h("b",null,`<i>${n}</i> =`)); const g=h("div","mat"); g.style.gridTemplateColumns=`repeat(${s[n][0].length},auto)`;
      s[n].forEach((row,i)=>row.forEach((v,j)=>{ const inp=h("input"); inp.type="number"; inp.step="any"; inp.value=v; inp.dataset.m=n; inp.dataset.i=i; inp.dataset.j=j; inp.setAttribute("aria-label",`${n}의 ${i+1}행 ${j+1}열`);
        inp.oninput=()=>{ const x=parseFloat(inp.value); s[n][i][j]=isNaN(x)?0:x; seen.clear(); L.update(); };
        inp.onfocus=()=>inp.select(); g.appendChild(inp); }));
      grp.appendChild(g); mw.appendChild(grp); });
  }
  inputs();
  function calc(op){
    const {A,B,k}=s, same=A.length===B.length&&A[0].length===B[0].length;
    if(op==="A+B"||op==="A-B"){ if(!same) return {err:"두 행렬의 꼴(행과 열의 수)이 같아야 더하거나 뺄 수 있어요."}; const g=op==="A+B"?1:-1; return {m:A.map((r,i)=>r.map((v,j)=>v+g*B[i][j])),why:(i,j)=>`${fmt(A[i][j])} ${g>0?"+":"−"} ${B[i][j]<0?"("+fmt(B[i][j])+")":fmt(B[i][j])}`}; }
    if(op==="kA") return {m:A.map(r=>r.map(v=>k*v)),why:(i,j)=>`${fmt(k)} × ${A[i][j]<0?"("+fmt(A[i][j])+")":fmt(A[i][j])}`};
    const [X,Y,xn,yn]=op==="AB"?[A,B,"A","B"]:[B,A,"B","A"];
    if(X[0].length!==Y.length) return {err:`${xn}의 열의 수(${X[0].length})와 ${yn}의 행의 수(${Y.length})가 달라서 ${op}는 계산할 수 없어요.`};
    return {m:X.map((r,i)=>Y[0].map((_,j)=>r.reduce((t,v,q)=>t+v*Y[q][j],0))),X:xn,Y:yn,why:(i,j)=>X[i].map((v,q)=>`${fmt(v)}×${Y[q][j]<0?"("+fmt(Y[q][j])+")":fmt(Y[q][j])}`).join(" + ")};
  }
  L.onUpdate=()=>{
    const R=calc(s.op); rw.innerHTML=""; mw.querySelectorAll(".hi").forEach(e=>e.classList.remove("hi"));
    if(R.err){ ex.textContent=R.err; return; }
    seen.add(s.op);
    rw.appendChild(h("b",null,`<i>${s.op.replace("-"," − ").replace("+"," + ")}</i> =`));
    const g=h("div","mat"); g.style.gridTemplateColumns=`repeat(${R.m[0].length},auto)`;
    R.m.forEach((row,i)=>row.forEach((v,j)=>{ const c=h("span",s.sel&&s.sel[0]===i&&s.sel[1]===j?"sel":"",fmt(v)); c.setAttribute("role","button"); c.tabIndex=0; c.onclick=()=>{ s.sel=[i,j]; L.update(); }; c.onkeydown=e=>{ if(e.key==="Enter") c.onclick(); }; g.appendChild(c); }));
    rw.appendChild(g);
    if(s.sel&&R.m[s.sel[0]]&&R.m[s.sel[0]][s.sel[1]]!=null){
      const [i,j]=s.sel; ex.innerHTML=`${i+1}행 ${j+1}열: ${M(R.why(i,j)+" = "+fmt(R.m[i][j]))}`+(R.X?` — ${R.X}의 ${i+1}행과 ${R.Y}의 ${j+1}열을 차례로 곱해 더합니다.`:"");
      if(R.X){ mw.querySelectorAll(`input[data-m="${R.X}"][data-i="${i}"],input[data-m="${R.Y}"][data-j="${j}"]`).forEach(e=>e.classList.add("hi")); }
    } else ex.textContent="결과의 한 칸을 눌러 보세요.";
  };
  const nz=m=>m.some(r=>r.some(v=>v!==0));
  L.missions([
    {t:"AB와 BA를 둘 다 계산해 보세요. 두 결과가 같은가요?",ok:()=>seen.has("AB")&&seen.has("BA")},
    {t:"A도 B도 영행렬이 아닌데 AB는 모든 칸이 0이 되게 만들어 보세요.",ok:()=>{ const R=calc("AB"); return s.op==="AB"&&R.m&&!nz(R.m)&&nz(s.A)&&nz(s.B); }},
    {t:"A를 2행 3열, B를 3행 2열로 바꾸면 AB와 BA의 꼴은 각각 어떻게 될까요? 직접 해 보세요.",ok:()=>s.A.length===2&&s.A[0].length===3&&s.B.length===3&&s.B[0].length===2&&seen.has("AB")&&seen.has("BA")}
  ]);
}});

/* ───────── 공통수학2 ───────── */
lab({id:"move",sub:["c2"],unit:"도형의 방정식",title:"도형의 이동",
desc:"점·직선·포물선·원을 평행이동하거나 대칭이동해 보세요. 도형이 움직일 때 식에서는 무엇이 바뀌는지 나란히 볼 수 있습니다.",
build(L){
  const s={fig:"pt",op:"T",p:3,q:-2,rf:"x",px:2,py:3};
  const pl=L.plot({h:420,view:[-8,8,-6,6],onDraw:draw,aria:"도형의 이동"});
  const hd={x:2,y:3,drag(x,y){ s.px=hd.x=Math.round(x*2)/2; s.py=hd.y=Math.round(y*2)/2; }}; pl.handles.push(hd);
  const b1=L.box("도형");
  seg(b1,[["pt","점"],["ln","직선"],["pb","포물선"],["cr","원"]],"pt",v=>{s.fig=v;hd.off=v!=="pt";L.update()});
  const b2=L.box("이동");
  seg(b2,[["T","평행이동"],["R","대칭이동"]],"T",v=>{s.op=v;tw.hidden=v!=="T";rw.hidden=v!=="R";L.update()});
  const tw=h("div"), rw=h("div"); rw.hidden=true; b2.append(tw,rw);
  slider(tw,{label:"x축 방향으로 <i>p</i>",plain:"p",min:-6,max:6,step:.5,value:3,on:v=>{s.p=v;L.update()}});
  slider(tw,{label:"y축 방향으로 <i>q</i>",plain:"q",min:-6,max:6,step:.5,value:-2,on:v=>{s.q=v;L.update()}});
  seg(rw,[["x","x축"],["y","y축"],["o","원점"],["d","직선 y = x"]],"x",v=>{s.rf=v;L.update()});
  const b3=L.box("식의 변화"), o1=kv(b3,"처음 도형"), o2=kv(b3,"바꾸는 규칙"), o3=kv(b3,"옮긴 도형");
  const T=(x,y)=>s.op==="T"?[x+s.p,y+s.q]:s.rf==="x"?[x,-y]:s.rf==="y"?[-x,y]:s.rf==="o"?[-x,-y]:[y,x];
  const Ti=(x,y)=>s.op==="T"?[x-s.p,y-s.q]:T(x,y);
  const FIG={ln:(x,y)=>y-(2*x+1), pb:(x,y)=>y-(x*x-2*x), cr:(x,y)=>(x-1)**2+(y-2)**2-4};
  const REF={pt:()=>[s.px,s.py],ln:()=>[0,1],pb:()=>[1,-1],cr:()=>[1,2]};
  L.onUpdate=()=>{
    const {fig,op,p,q,rf}=s;
    o2(op==="T"?`<i>x</i> 대신 <i>x</i> ${sgn(-p)}, <i>y</i> 대신 <i>y</i> ${sgn(-q)}`:rf==="x"?"<i>y</i> 대신 −<i>y</i>":rf==="y"?"<i>x</i> 대신 −<i>x</i>":rf==="o"?"<i>x</i> 대신 −<i>x</i>, <i>y</i> 대신 −<i>y</i>":"<i>x</i>와 <i>y</i>를 서로 바꾼다");
    if(fig==="pt"){ const [a,b]=T(s.px,s.py); o1("점 "+pt(s.px,s.py)); o3("점 "+pt(a,b),true); o2(op==="T"?`<i>x</i>좌표에 ${fmt(p)}, <i>y</i>좌표에 ${fmt(q)}를 더한다`:rf==="x"?"<i>y</i>좌표의 부호를 바꾼다":rf==="y"?"<i>x</i>좌표의 부호를 바꾼다":rf==="o"?"두 좌표의 부호를 모두 바꾼다":"<i>x</i>좌표와 <i>y</i>좌표를 서로 바꾼다"); }
    if(fig==="ln"){ o1("<i>y</i> = 2<i>x</i> + 1");
      o3(op==="T"?"<i>y</i> = "+polyHTML([2,1-2*p+q]):rf==="x"?"<i>y</i> = −2<i>x</i> − 1":rf==="y"?"<i>y</i> = −2<i>x</i> + 1":rf==="o"?"<i>y</i> = 2<i>x</i> − 1":`<i>x</i> = 2<i>y</i> + 1, 즉 <i>y</i> = ${frac(1,2)}<i>x</i> − ${frac(1,2)}`,true); }
    if(fig==="pb"){ o1("<i>y</i> = <i>x</i><sup>2</sup> − 2<i>x</i>");
      if(op==="T"){ const a=1+p, b=-1+q; o3(`<i>y</i> = ${sq("x",a)}${tail(b)} = ${polyHTML([1,-2*a,a*a+b])}`,true); }
      else o3(rf==="x"?"<i>y</i> = −<i>x</i><sup>2</sup> + 2<i>x</i>":rf==="y"?"<i>y</i> = <i>x</i><sup>2</sup> + 2<i>x</i>":rf==="o"?"<i>y</i> = −<i>x</i><sup>2</sup> − 2<i>x</i>":"<i>x</i> = <i>y</i><sup>2</sup> − 2<i>y</i>",true); }
    if(fig==="cr"){ const [a,b]=T(1,2); o1(`${sq("x",1)} + ${sq("y",2)} = 4`); o3(`${sq("x",a)} + ${sq("y",b)} = 4`,true); }
  };
  function draw(){
    const C=pl.c, f=s.fig, [rx,ry]=REF[f](), [ix,iy]=T(rx,ry);
    if(s.op==="R"&&s.rf==="d") pl.fn(x=>x,C.mute,{dash:[5,5],w:1.2});
    if(f==="pt"){ pl.seg(rx,ry,ix,iy,C.mute,{dash:[4,4],w:1.5}); pl.dot(ix,iy,C.p[1],{r:6,label:"옮긴 점 "+pt(ix,iy)}); pl.text(rx,ry,"처음 점 "+pt(rx,ry)+" · 끌어서 이동",C.mute,10,18); return; }
    pl.implicit(FIG[f],C.mute,{w:2,alpha:.7});
    pl.implicit((x,y)=>{ const [u,v]=Ti(x,y); return FIG[f](u,v); },C.p[1]);
    pl.seg(rx,ry,ix,iy,C.mute,{dash:[4,4],w:1.5}); pl.dot(rx,ry,C.mute,{r:3.5}); pl.dot(ix,iy,C.p[1],{r:4,label:(f==="cr"?"중심 ":f==="pb"?"꼭짓점 ":"")+pt(ix,iy)});
  }
  L.missions([
    {t:"점 (2, 3)을 점 (−1, 5)로 옮기는 평행이동을 찾아보세요.",ok:()=>s.fig==="pt"&&s.op==="T"&&s.px===2&&s.py===3&&s.p===-3&&s.q===2},
    {t:"포물선을 평행이동해서 꼭짓점이 원점에 오게 해 보세요. 식은 어떻게 되나요?",ok:()=>s.fig==="pb"&&s.op==="T"&&s.p===-1&&s.q===1},
    {t:"원을 직선 y = x에 대하여 대칭이동해 보세요. 중심의 좌표는 어떻게 바뀌나요?",ok:()=>s.fig==="cr"&&s.op==="R"&&s.rf==="d"}
  ]);
}});

lab({id:"circle",sub:["c2"],unit:"도형의 방정식",title:"원과 직선의 위치 관계",
desc:"원의 중심을 끌고 직선을 움직여 보세요. 중심과 직선 사이의 거리 d와 반지름 r을 비교하면 위치 관계가 정해집니다. 거리는 손으로 푼 답과 비교하기 쉽게 근호(√) 모양 그대로 보여 줍니다.",
build(L){
  const s={a:0,b:0,r:3,m:1,n:2}; let R={};
  const pl=L.plot({h:420,view:[-8,8,-6,6],onDraw:draw,aria:"원과 직선"});
  const hd={x:0,y:0,drag(x,y){ s.a=hd.x=Math.round(x*2)/2; s.b=hd.y=Math.round(y*2)/2; }}; pl.handles.push(hd);
  const b1=L.box("원 — 중심은 그래프에서 끌어서 옮기세요");
  slider(b1,{label:"반지름 <i>r</i>",plain:"반지름",min:.5,max:5,step:.5,value:3,on:v=>{s.r=v;L.update()}});
  const b2=L.box("직선 y = mx + n");
  slider(b2,{label:"<i>m</i>",plain:"m",min:-4,max:4,step:.25,value:1,on:v=>{s.m=v;L.update()}});
  slider(b2,{label:"<i>n</i>",plain:"n",min:-8,max:8,step:.05,value:2,on:v=>{s.n=v;L.update()}});
  const b3=L.box("읽어 보기"), o1=kv(b3,"원"), o2=kv(b3,"직선"), o3=kv(b3,"중심과 직선 사이의 거리 d"), o4=kv(b3,"d와 r 비교"), o5=kv(b3,"위치 관계"), o6=kv(b3,"현의 길이");
  L.onUpdate=()=>{
    const {a,b,r,m,n}=s, den=Math.sqrt(m*m+1), d=Math.abs(m*a-b+n)/den;
    const st=Math.abs(d-r)<1e-5?0:d<r?-1:1, near=st!==0&&Math.abs(d-r)<.06;
    /* d와 현의 길이를 근호 모양 그대로: d = N/√(m²+1), 현 = 2√(r² − d²) */
    let dH=ex(d), dT=ex(d,false), cH=st<0?ex(2*Math.sqrt(r*r-d*d)):"";
    const qN=Q.of(Math.abs(m*a-b+n)), qm=Q.of(m), qr=Q.of(r);
    if(Q.ok(qN)&&Q.ok(qm)&&Q.ok(qr)&&st!==0){
      const K=qm[0]*qm[0]+qm[1]*qm[1], [ks,km]=sqfree(K);                 /* √(m²+1) = ks√km / qm[1] */
      dH=surd(0,qN[0]*qm[1],km,qN[1]*ks*km); dT=surd(0,qN[0]*qm[1],km,qN[1]*ks*km,false);
      if(st<0){ const d2=Q.red([qN[0]*qN[0]*qm[1]*qm[1],qN[1]*qN[1]*K]), h2=Q.add(Q.mul(qr,qr),Q.neg(d2));
        if(Q.ok(h2)&&h2[0]>0&&h2[0]*h2[1]<1e12){ const [hs,hm,hd]=rootOfRat(h2[0],h2[1]); cH=surd(0,2*hs,hm,hd); } }
    } else if(st===0){ dH=ex(r); dT=ex(r,false); }
    const ap=(v,H)=>H.includes("√")?` <small>(≈ ${fmt(v)})</small>`:"";
    R={d,st,dT};
    o1(`${sq("x",a)} + ${sq("y",b)} = ${ex(r*r)}`); o2("<i>y</i> = "+polyHTML([m,n]));
    o3(`${frac(`|${ex(m)}×${a<0?"("+ex(a)+")":ex(a)} − ${b<0?"("+ex(b)+")":ex(b)} ${sgnx(n)}|`,rtH(`${m<0?"("+ex(m)+")":ex(m)}<sup>2</sup> + 1`))} = ${dH}${ap(d,dH)}`);
    o4(`<i>d</i> ${st<0?"&lt;":st>0?"&gt;":"="} <i>r</i> &nbsp;(<i>d</i> = ${dH}, <i>r</i> = ${ex(r)})`,true);
    let hint=""; if(near){ const base=b-m*a, c1=base+r*den, c2=base-r*den, nt=Math.abs(n-c1)<Math.abs(n-c2)?c1:c2, e=exParts(nt);
      hint=`<br><small>거의 접해요. 정확히 접하게 하려면 n의 숫자를 눌러 직접 넣어 보세요: <i>n</i> = ${e?ex(nt):fmt(nt,6)}</small>`; }
    o5((st<0?"서로 다른 두 점에서 만난다":st>0?"만나지 않는다":"한 점에서 만난다 (접한다)")+hint,true);
    o6(st<0?`2${rtH("<i>r</i><sup>2</sup> − <i>d</i><sup>2</sup>")} = ${cH}${ap(2*Math.sqrt(r*r-d*d),cH)}`:st===0?"0 (접점 하나)":"—");
    const t=-(m*a-b+n)/(m*m+1); R.fx=a+m*t; R.fy=b-t;
    R.ix=[]; if(st<=0){ const hh=Math.sqrt(Math.max(0,r*r-d*d)), ux=1/den, uy=m/den; R.ix=st===0?[[R.fx,R.fy]]:[[R.fx-hh*ux,R.fy-hh*uy],[R.fx+hh*ux,R.fy+hh*uy]]; }
  };
  function draw(){ const C=pl.c;
    pl.circle(s.a,s.b,s.r,C.p[0],{fill:.07}); pl.fn(x=>s.m*x+s.n,C.p[1]);
    pl.seg(s.a,s.b,R.fx,R.fy,C.p[2],{dash:[5,4],w:2}); pl.text((s.a+R.fx)/2,(s.b+R.fy)/2,"d = "+R.dT,C.p[2],8,-6);
    R.ix.forEach(([x,y])=>pl.dot(x,y,C.p[1],{label:pt(x,y)}));
  }
  L.missions([
    {t:"직선이 원에 접하게 만들어 보세요. 이때 d와 r은 어떤 관계인가요?",ok:()=>R.st===0},
    {t:"현의 길이가 지름과 같아지게 해 보세요. 직선이 어디를 지나야 할까요?",ok:()=>R.d<1e-5},
    {t:"기울기가 0인 직선으로 원에 접하게 해 보세요.",ok:()=>R.st===0&&s.m===0}
  ]);
}});

function setMask(tokens,three){
  let p=0; const lim=three?255:15;
  const BASE={A:0xAA,B:0xCC,C:0xF0,U:0xFF};
  function expr(){ let v=un(); const ops=new Set();
    while(p<tokens.length&&"∪∩−".includes(tokens[p])){ const op=tokens[p++]; ops.add(op); if(ops.size>1) throw new Error("∪, ∩, − 가 섞이면 괄호로 순서를 정해 주세요");
      const w=un(); v=op==="∪"?v|w:op==="∩"?v&w:v&~w; }
    return v&255; }
  function un(){ let v=pr(); while(tokens[p]==="ᶜ"){ p++; v=~v&255; } return v; }
  function pr(){ const t=tokens[p++]; if(t==null) throw new Error("식이 아직 끝나지 않았어요");
    if(BASE[t]!=null){ if(t==="C"&&!three) throw new Error("집합 C는 ‘집합 3개’에서 쓸 수 있어요"); return BASE[t]; }
    if(t==="("){ const v=expr(); if(tokens[p++]!==")") throw new Error("괄호를 닫아 주세요"); return v; }
    throw new Error("집합 이름이 올 자리예요"); }
  if(!tokens.length) return null;
  const v=expr(); if(p<tokens.length) throw new Error("식을 다시 확인해 주세요");
  return v&lim;
}
lab({id:"sets",sub:["c2"],unit:"집합과 명제",title:"집합의 연산과 벤다이어그램",
desc:"집합의 식을 만들면 벤다이어그램에 색칠해 줍니다. 식 두 개를 나란히 놓고 같은 집합인지 비교해 보세요. 드모르간의 법칙을 눈으로 확인할 수 있어요.",
build(L){
  const s={three:false,t:[["(","A","∪","B",")","ᶜ"],[]],cur:1}; const mk=[null,null];
  const geo=()=>s.three?{A:[-1.15,.75],B:[1.15,.75],C:[0,-1.2]}:{A:[-1.15,0],B:[1.15,0],C:null};
  const inC=(c,x,y)=>c&&(x-c[0])**2+(y-c[1])**2<4;
  const mkPlot=i=>L.plot({h:250,view:[-4.4,4.4,-3.6,3.3],fit:true,pan:false,grid:false,cap:"식 "+(i+1),aria:"식 "+(i+1)+"의 벤다이어그램",onDraw(pl){
    const g=geo(), C=pl.c, m=mk[i];
    if(m!=null) pl.region((x,y)=>{ if(Math.abs(x)>4||y>3||y<-3.3) return false; const k=(inC(g.A,x,y)?1:0)|(inC(g.B,x,y)?2:0)|(inC(g.C,x,y)?4:0); return m>>k&1; },C.p[i?1:0],.38);
    pl.seg(-4,3,4,3,C.mute,{w:1.5}); pl.seg(-4,-3.3,4,-3.3,C.mute,{w:1.5}); pl.seg(-4,-3.3,-4,3,C.mute,{w:1.5}); pl.seg(4,-3.3,4,3,C.mute,{w:1.5});
    pl.text(3.5,-3,"U",C.mute);
    [["A",-1.2,1],["B",1.2,1],["C",0,-1]].forEach(([n,dx,dy])=>{ const c=g[n]; if(!c) return; pl.circle(c[0],c[1],2,C.fg,{w:1.8}); pl.text(c[0]+dx*1.75,c[1]+dy*1.75+(n==="C"?-.2:.2),n,C.fg,0,0,"center"); });
  }});
  const p1=mkPlot(0), p2=mkPlot(1);
  const b1=L.box("식 만들기");
  const sg3=seg(b1,[["2","집합 2개"],["3","집합 3개"]],"2",v=>{ s.three=v==="3"; kc.hidden=!s.three; L.update(); });
  const xs=[0,1].map(i=>{ const e=h("div","setx"); e.tabIndex=0; e.setAttribute("role","button"); e.onclick=()=>{s.cur=i;L.update()}; b1.appendChild(e); return e; });
  const kb=h("div","setk"); b1.appendChild(kb); let kc;
  ["A","B","C","∪","∩","−","ᶜ","(",")","⌫"].forEach(k=>{ const b=h("button",null,k==="ᶜ"?"▫<sup>c</sup>":k); b.type="button"; if(k==="ᶜ") b.setAttribute("aria-label","여집합"); if(k==="C"){ kc=b; b.hidden=true; } if(k==="⌫") b.setAttribute("aria-label","한 글자 지우기");
    b.onclick=()=>{ const t=s.t[s.cur]; if(k==="⌫") t.pop(); else if(t.length<24) t.push(k); L.update(); }; kb.appendChild(b); });
  const clr=h("button","btn sm plain","이 식 모두 지우기"); clr.type="button"; clr.onclick=()=>{ s.t[s.cur]=[]; L.update(); }; b1.appendChild(clr);
  const vd=L.box("두 식 비교"), ov=h("p"); ov.style.cssText="margin:0;font-weight:700"; vd.appendChild(ov);
  const eb=L.box("예시 눌러 보기"), ec=h("div","chips"); ec.style.margin="0"; eb.appendChild(ec);
  [["드모르간 ①","(A∪B)ᶜ","Aᶜ∩Bᶜ",0],["드모르간 ②","(A∩B)ᶜ","Aᶜ∪Bᶜ",0],["차집합","A−B","A∩Bᶜ",0],["분배법칙","A∩(B∪C)","(A∩B)∪(A∩C)",1]].forEach(([n,a,b,th])=>{
    const e=h("button","chip",n); e.type="button"; e.onclick=()=>{ s.t=[[...a],[...b]]; if(th&&!s.three) sg3.set("3"); else L.update(); }; ec.appendChild(e); });
  L.onUpdate=()=>{
    const err=[null,null];
    [0,1].forEach(i=>{ try{ mk[i]=setMask(s.t[i],s.three); }catch(e){ mk[i]=null; err[i]=e.message; }
      xs[i].className="setx"+(s.cur===i?" on":""); xs[i].innerHTML=`<small>식 ${i+1}${s.cur===i?" · 입력 중":" · 눌러서 고르기"}</small>${s.t[i].join(" ").replace(/ ᶜ/g,"<sup>c</sup>")||"&nbsp;"}${err[i]?`<small style="color:var(--warn)">${err[i]}</small>`:""}`; });
    ov.innerHTML=mk[0]==null||mk[1]==null?`<span style="color:var(--mute);font-weight:500">식 두 개를 모두 완성하면 비교해 줍니다.</span>`:mk[0]===mk[1]?`<span style="color:var(--ok)">같은 집합입니다 ✓</span>`:`<span style="color:var(--warn)">서로 다른 집합입니다.</span> 색칠된 부분을 비교해 보세요.`;
  };
  const has=(i,ch)=>s.t[i].includes(ch);
  L.missions([
    {t:`식 1은 ${M("(A∪B)<sup>c</sup>")} 그대로 두고, 식 2에 ∩ 를 써서 같은 집합을 만들어 보세요.`,ok:()=>mk[0]===(s.three?0x11:0x01)&&mk[1]===mk[0]&&has(1,"∩")&&!has(1,"∪")},
    {t:"A − B 와 같은 집합을 − 기호 없이 만들어 보세요.",ok:()=>{ const t=s.three?0x22:0x02; return (mk[0]===t&&!has(0,"−")&&s.t[0].length)||(mk[1]===t&&!has(1,"−")&&s.t[1].length); }},
    {t:"집합 3개로 바꾸고, 세 원이 모두 겹치는 한가운데만 색칠되는 식을 만들어 보세요.",ok:()=>s.three&&(mk[0]===0x80||mk[1]===0x80)}
  ]);
}});

lab({id:"ratio",sub:["c2"],unit:"함수와 그래프",title:"유리함수와 무리함수",
desc:"k, p, q를 움직이면 점근선과 그래프가 함께 움직입니다. 정의역과 치역이 식의 어느 부분에서 정해지는지 살펴보세요.",
build(L){
  const s={ty:"r",k:2,p:1,q:1,a:1,neg:false,inv:false};
  const pl=L.plot({h:420,view:[-8,8,-6,6],onDraw:draw,aria:"유리함수 또는 무리함수의 그래프"});
  const b1=L.box("함수 고르기");
  seg(b1,[["r","유리함수"],["i","무리함수"]],"r",v=>{s.ty=v;wr.hidden=v!=="r";wi.hidden=v!=="i";L.update()});
  const wr=h("div"), wi=h("div"); wi.hidden=true; b1.append(wr,wi);
  const nz=(S,key,get)=>v=>{ if(v===0){ v=s[key]>0?-.5:.5; get().set(v,true); } s[key]=v; L.update(); };
  const sk=slider(wr,{label:"<i>k</i>",plain:"k",min:-6,max:6,step:.5,value:2,on:nz(0,"k",()=>sk)});
  const sa=slider(wi,{label:"<i>a</i>",plain:"a",min:-4,max:4,step:.5,value:1,on:nz(0,"a",()=>sa)});
  toggle(wi,"√ 앞에 − 붙이기",false,v=>{s.neg=v;L.update()});
  slider(b1,{label:"<i>p</i>",plain:"p",min:-5,max:5,step:.5,value:1,on:v=>{s.p=v;L.update()}});
  slider(b1,{label:"<i>q</i>",plain:"q",min:-5,max:5,step:.5,value:1,on:v=>{s.q=v;L.update()}});
  toggle(b1,"역함수 함께 보기 (직선 y = x 에 대칭)",false,v=>{s.inv=v;L.update()});
  const b2=L.box("읽어 보기"), o1=kv(b2,"식"), o2=kv(b2,"점근선"), o3=kv(b2,"정의역"), o4=kv(b2,"치역"), o5=kv(b2,"기준이 되는 점");
  const f=x=>s.ty==="r"?s.k/(x-s.p)+s.q:(s.neg?-1:1)*Math.sqrt(s.a*(x-s.p))+s.q;
  L.onUpdate=()=>{
    const {k,p,q,a}=s, xp=Math.abs(p)<1e-12?"<i>x</i>":`<i>x</i> ${sgn(-p)}`;
    if(s.ty==="r"){
      o1(`<i>y</i> = ${frac(fmt(k),xp)}${tail(q)}`); o2(`<i>x</i> = ${fmt(p)}, <i>y</i> = ${fmt(q)}`,true);
      o3(`<i>x</i> ≠ ${fmt(p)} 인 실수`); o4(`<i>y</i> ≠ ${fmt(q)} 인 실수`); o5(`두 점근선의 교점 ${pt(p,q)} 에 대하여 대칭`);
    } else {
      const inner=(a===1?"":a===-1?"−":fmt(a))+(Math.abs(p)<1e-12?"<i>x</i>":(Math.abs(a)===1&&a===1?xp:`(${xp})`));
      o1(`<i>y</i> = ${s.neg?"−":""}<span class="rt"><span>√</span><span class="rb">${inner}</span></span>${tail(q)}`); o2("없음");
      o3(`<i>x</i> ${a>0?"≥":"≤"} ${fmt(p)}`,true); o4(`<i>y</i> ${s.neg?"≤":"≥"} ${fmt(q)}`,true); o5(`그래프가 시작하는 점 ${pt(p,q)}`);
    }
  };
  function draw(){ const C=pl.c;
    if(s.ty==="r"){ pl.vline(s.p,C.p[1],{dash:[6,5],w:1.5}); pl.hline(s.q,C.p[1],{dash:[6,5],w:1.5}); }
    if(s.inv){ pl.fn(x=>x,C.mute,{dash:[4,5],w:1.2});
      const c=pl.ctx; c.save(); c.strokeStyle=C.p[3]; c.lineWidth=2.5; c.beginPath(); let pen=false, lx=0;
      for(let py=0;py<=pl.H;py+=1.5){ const t=pl.uy(py), v=f(t); if(!isFinite(v)){pen=false;continue} const X=pl.X(v); if(pen&&Math.abs(X-lx)>pl.W*.5) pen=false; if(pen) c.lineTo(X,py); else c.moveTo(X,py); pen=true; lx=X; }
      c.stroke(); c.restore(); }
    pl.fn(f,C.p[0]); pl.dot(s.p,s.q,s.ty==="r"?C.p[1]:C.p[0],{open:s.ty==="r",label:pt(s.p,s.q)});
  }
  L.missions([
    {t:"점근선이 x = 2, y = −1 인 유리함수를 만들어 보세요.",ok:()=>s.ty==="r"&&s.p===2&&s.q===-1},
    {t:"정의역이 x ≤ 3 인 무리함수를 만들어 보세요.",ok:()=>s.ty==="i"&&s.a<0&&s.p===3},
    {t:"역함수를 켜 보세요. 처음 그래프와 어떤 선을 기준으로 접으면 겹칠까요?",ok:()=>s.inv}
  ]);
}});
