"use strict";
/* 수학 실험실 ③: 개념 정리 + 대표 유형 풀기
   설명과 문제는 모두 직접 쓴 것이고, 문제의 숫자는 열 때마다 새로 만든다. (교재 문장·문제를 옮기지 않는다) */

/* `…` 안의 식을 교과서 모양으로: 문자는 기울이고, ^2 는 위첨자, - 는 − */
const fm=s=>s.replace(/[a-zA-Zα]/g,c=>`<i>${c}</i>`).replace(/\^(-?\d+)/g,"<sup>$1</sup>").replace(/([^(=,\s])-/g,"$1 − ").replace(/-/g,"−").replace(/\+/g," + ").replace(/=/g," = ").replace(/\*/g,"×");
const T=s=>s.replace(/`([^`]+)`/g,(_,m)=>`<span class="mx nb">${fm(m)}</span>`);
/* 식 한 덩어리는 줄 중간에서 끊기지 않게 (휴대폰 화면) */
const nb=s=>`<span class="nb">${s}</span>`;
const PH=(...a)=>nb(polyHTML(...a));
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const rnz=(a,b)=>{ let v=0; while(!v) v=ri(a,b); return v; };
const pick=a=>a[ri(0,a.length-1)];
const lin=p=>p===0?"<i>x</i>":`<i>x</i> ${sgn(-p)}`;                 /* x − p */
/* 숫자 뒤의 조사 (읽는 소리의 받침에 맞춰) */
const BAT={0:1,1:2,3:1,6:1,7:2,8:2};
const bat=n=>BAT[Math.abs(Math.round(n))%10]||0;
const eul=n=>bat(n)?"을":"를", ro=n=>bat(n)===1?"으로":"로", eun=n=>bat(n)?"은":"는";
const linRo=p=>lin(p)+" "+(p===0?"로":ro(p));
const polyTail=c=>{ const n=c.length-1; return c[n]?c[n]:c[n-1]?2:3; };      /* 식의 끝소리: 상수 / x(받침 없음) / 제곱(받침) */
const linP=p=>p===0?"<i>x</i>":`(${lin(p)})`;
const par=v=>v<0?`(${fmt(v)})`:fmt(v);
const pv=(c,x)=>c.reduce((s,v)=>s*x+v,0);                              /* 계수(높은 차수부터)로 함숫값 */
const pmul=(a,b)=>{ const r=new Array(a.length+b.length-1).fill(0); a.forEach((x,i)=>b.forEach((y,j)=>r[i+j]+=x*y)); return r; };
const fx=c=>`<i>f</i>(<i>x</i>) = ${PH(c)}`;
/* f(k) 를 숫자를 넣은 식으로 풀어 쓰기 */
function subst(c,k,ks){ const n=c.length-1; ks=ks||par(k);
  return c.map((v,i)=>{ const p=n-i; if(!v) return null; const a=Math.abs(v), t=p===0?fmt(a):(a===1?"":fmt(a)+"×")+ks+(p>1?`<sup>${p}</sup>`:""); return [v<0,t]; })
    .filter(Boolean).map(([neg,t],i)=>(i?(neg?" − ":" + "):(neg?"−":""))+t).join(""); }
/* 조립제법 표 (계수 c, 왼쪽 수 k 는 [분자,분모]) → {html, b} */
function synTable(c,k){ const cq=c.map(v=>Array.isArray(v)?v:[v,1]), b=[cq[0]], m=[null];
  for(let i=1;i<cq.length;i++){ m[i]=Q.mul(k,b[i-1]); b[i]=Q.add(cq[i],m[i]); }
  const n=cq.length;
  return {b, html:`<div class="scroll" style="max-height:none"><table class="syn mx"><tr><td class="k" rowspan="2">${Q.str(k)}</td>${cq.map(v=>`<td>${Q.str(v)}</td>`).join("")}</tr><tr>${m.map(v=>`<td>${v?Q.str(v):""}</td>`).join("")}</tr><tr class="sum"><td></td>${b.map((v,i)=>`<td class="${i===n-1?"rem":""}">${Q.str(v)}</td>`).join("")}</tr></table></div>`}; }

/* 개념 정리 + 대표 유형 도구 하나 만들기 */
function noteLab(def){
  lab({id:def.id,sub:[def.sub],unit:def.unit,title:"개념·유형: "+def.title,desc:def.desc,
  build(L){
    L.one();
    const top=L.box(null,"nt-top");
    const tabs=seg(top,[["c","개념 정리"],["p","대표 유형 풀기"]],"c",v=>{ cw.hidden=v!=="c"; pw.hidden=v!=="p"; Keypad.close(); });
    const cw=h("div","nt-wrap"), pw=h("div","nt-wrap"); pw.hidden=true; L.ctrl.append(cw,pw);
    /* ── 개념 정리 ── */
    def.concepts.forEach((c,i)=>{
      const b=h("section","box nt-c",`<h3>${i+1}. ${c.t}</h3><div class="nt-key">${c.key.map(T).join("<br>")}</div>`+
        (c.more?c.more.map(s=>`<p>${T(s)}</p>`).join(""):"")+
        (c.ex?`<div class="nt-ex"><b>예</b> ${T(c.ex)}</div>`:"")+
        (c.warn?`<div class="nt-warn"><b>주의</b> ${T(c.warn)}</div>`:""));
      if(c.link){ const a=h("button","btn sm plain",c.link[1]); a.type="button"; a.onclick=()=>{ location.hash=c.link[0]; }; b.appendChild(a); }
      if(c.types){ const a=h("button","btn sm",`유형 ${c.types.map(n=>n+1).join("·")} 풀어 보기`); a.type="button"; a.style.marginLeft="6px"; a.onclick=()=>{ tabs.set("p"); open(c.types[0]); window.scrollTo(0,0); }; b.appendChild(a); }
      cw.appendChild(b);
    });
    /* ── 대표 유형 ── */
    const lb=h("section","box"), lc=h("div","chips nt-chips"); lb.appendChild(h("h3",null,"유형 고르기")); lc.style.margin="0"; lb.appendChild(lc); pw.appendChild(lb);
    const qb=h("section","box nt-q"); pw.appendChild(qb);
    const score=def.types.map(()=>0); let cur=0, P=null, fields=[], tries=0;
    const chips=def.types.map((t,i)=>{ const b=h("button","chip"); b.type="button"; b.onclick=()=>open(i); lc.appendChild(b); return b; });
    const paint=()=>chips.forEach((b,i)=>{ b.innerHTML=`${i+1}. ${def.types[i].t}${score[i]?` <b class="nt-n">✓${score[i]}</b>`:""}`; b.setAttribute("aria-pressed",String(i===cur)); });
    function open(i){
      Keypad.close(); cur=i; tries=0; const ty=def.types[i]; P=ty.make(); paint();
      if(lc.scrollWidth>lc.clientWidth) lc.scrollTo({left:chips[i].offsetLeft-lc.offsetLeft-12,behavior:"smooth"});
      qb.innerHTML=`<h3>유형 ${i+1}. ${ty.t}</h3><p class="nt-tip">${T(ty.tip)}</p><div class="nt-prob mx">${P.q}</div>`;
      const fw=h("div","nt-f"); qb.appendChild(fw);
      fields=P.a.map(a=>{ const F=mathField(fw,{label:a.l,placeholder:"답 입력",aria:a.l.replace(/<[^>]+>/g,"")+" 답",
        check:x=>{ if(x.t==="rel") return "등호 없이 답만 써 주세요"; if(a.poly){ if(!polyOf(x)) return "x에 대한 다항식으로 써 주세요"; } else if(varsOf(x).size) return "숫자로 써 주세요"; }}); F.a=a; return F; });
      const res=h("p","nt-res"); res.setAttribute("role","status"); qb.appendChild(res);
      const row=h("div","row"); qb.appendChild(row);
      const bc=h("button","btn sm","채점하기"), bs=h("button","btn sm plain","풀이 보기"), bn=h("button","btn sm plain","숫자 바꿔서 새 문제");
      [bc,bs,bn].forEach(b=>{ b.type="button"; row.appendChild(b); });
      const sol=h("ol","nt-sol"); sol.hidden=true; sol.innerHTML=P.s.map(s=>`<li>${s}</li>`).join(""); qb.appendChild(sol);
      let done=false;
      bc.onclick=()=>{
        Keypad.close();
        if(fields.some(F=>!F.ast)){ res.className="nt-res no"; res.textContent="답을 모두 써 주세요."; return; }
        const bad=fields.filter(F=>!right(F)); fields.forEach(F=>F.wrap.classList.toggle("bad",bad.includes(F)));
        if(!bad.length){ res.className="nt-res ok"; res.textContent="정답입니다 ✓  풀이와 비교해 보고, 숫자를 바꿔서 한 번 더 풀어 보세요."; if(!done){ done=true; score[cur]++; paint(); } sol.hidden=false; }
        else { tries++; res.className="nt-res no"; res.textContent=(fields.length>1?"빨간 칸의 답이 달라요. ":"답이 달라요. ")+(tries>=2?"‘풀이 보기’를 눌러 어디서 달라졌는지 확인해 보세요.":"계산을 다시 확인해 보세요."); }
      };
      bs.onclick=()=>{ sol.hidden=!sol.hidden; bs.textContent=sol.hidden?"풀이 보기":"풀이 접기"; done=true; };
      bn.onclick=()=>open(cur);
      if(cur<def.types.length-1){ const nx=h("button","btn sm plain","다음 유형 →"); nx.type="button"; nx.onclick=()=>{ open(cur+1); qb.scrollIntoView({block:"start",behavior:"smooth"}); }; row.appendChild(nx); }
      if(ty.link){ const a=h("button","btn sm plain",ty.link[1]); a.type="button"; a.onclick=()=>{ location.hash=ty.link[0]; }; row.appendChild(a); }
    }
    function right(F){
      try{ if(F.a.poly){ const p=polyOf(F.ast), w=F.a.v.slice().reverse(); const n=Math.max(p.length,w.length);
          for(let i=0;i<n;i++) if(Math.abs((p[i]||0)-(w[i]||0))>1e-9) return false; return true; }
        return Math.abs(compile(F.ast)(0,0,{})-F.a.v)<1e-9; }catch(e){ return false; }
    }
    open(0);
  }});
}

/* ───────── 공통수학1 · 다항식 · 항등식과 나머지정리 ───────── */
noteLab({id:"n-rem",sub:"c1",unit:"다항식",title:"항등식과 나머지정리",
desc:"항등식·나머지정리·인수정리·조립제법의 핵심을 한 장으로 정리하고, 대표 유형 8가지를 숫자를 바꿔 가며 풀어 볼 수 있습니다. 채점과 단계별 풀이가 바로 나옵니다.",
concepts:[
  {t:"항등식",
   key:["문자에 <b>어떤 값을 넣어도 항상 성립</b>하는 등식이 항등식입니다.",
        "`ax^2+bx+c=0` 이 `x`에 대한 항등식 ⇔ `a=0`, `b=0`, `c=0`",
        "`ax^2+bx+c=px^2+qx+r` 가 `x`에 대한 항등식 ⇔ `a=p`, `b=q`, `c=r`"],
   more:["문제에서 ‘모든 실수 `x`에 대하여’, ‘`x`의 값에 관계없이’, ‘임의의 `x`에 대하여’ 라는 말이 나오면 모두 항등식이라는 뜻입니다."],
   ex:"`(a-1)x+b+2=0` 이 `x`에 대한 항등식이면 `a=1`, `b=-2` 입니다.",
   warn:"방정식은 특정한 값에서만 성립하는 등식입니다. `x^2=1` 은 `x=1`, `x=-1` 일 때만 성립하므로 항등식이 아닙니다.",types:[0]},
  {t:"미정계수법 — 모르는 계수 정하기",
   key:["<b>계수비교법</b>: 양변을 전개해서 같은 차수의 계수끼리 같다고 놓는다.",
        "<b>수치대입법</b>: 양변의 `x`에 계산이 쉬워지는 수를 넣는다."],
   more:["식이 이미 전개되어 있거나 전개가 쉬우면 계수비교법, `(x-1)(x+2)` 처럼 괄호가 0이 되는 수가 보이면 수치대입법이 빠릅니다. 두 방법을 섞어 써도 됩니다."],
   ex:"`a(x-1)+b(x+1)=4x` 에 `x=1` 을 넣으면 `2b=4`, `x=-1` 을 넣으면 `-2a=-4` 이므로 `a=2`, `b=2`.",types:[0,7]},
  {t:"다항식의 나눗셈을 식으로 쓰기",
   key:["다항식 `A`를 다항식 `B`로 나눈 몫을 `Q`, 나머지를 `R`라 하면  `A=BQ+R`",
        "이 식은 <b>항등식</b>이고, (`R`의 차수) &lt; (`B`의 차수) 입니다."],
   more:["일차식으로 나누면 나머지는 <b>상수</b>, 이차식으로 나누면 나머지는 <b>일차 이하의 식</b> `ax+b` 로 놓습니다. 나머지를 모를 때는 이렇게 문자로 놓고 시작합니다."],
   ex:"`f(x)`를 `(x-1)(x-2)`로 나눈 나머지를 구할 때는 `f(x)=(x-1)(x-2)Q(x)+ax+b` 로 놓습니다.",types:[3]},
  {t:"나머지정리",
   key:["다항식 `f(x)`를 일차식 `x-α` 로 나눈 나머지는 `f(α)`",
        "`f(x)`를 `ax+b` 로 나눈 나머지는 "+M(`<i>f</i>(−${frac("<i>b</i>","<i>a</i>")})`)],
   more:["직접 나누지 않아도, <b>나누는 식이 0이 되는 수</b>를 넣기만 하면 나머지가 나옵니다. `f(x)=(x-α)Q(x)+R` 에 `x=α` 를 넣으면 `f(α)=R` 이기 때문입니다."],
   ex:"`f(x)=x^3-2x+5` 를 `x-2` 로 나눈 나머지는 `f(2)=8-4+5=9`.",
   warn:"나머지정리는 <b>일차식</b>으로 나눌 때 쓰는 정리입니다. 이차식으로 나눈 나머지는 위 3번처럼 `ax+b` 로 놓고 구합니다.",types:[1,2,3]},
  {t:"인수정리",
   key:["`f(α)=0` ⇔ `f(x)`는 `x-α` 로 나누어떨어진다 ⇔ `x-α` 는 `f(x)`의 인수"],
   more:["‘나누어떨어진다’, ‘인수로 가진다’, ‘나머지가 0이다’ 는 모두 같은 말입니다. 문제에서 이 말이 보이면 `f(α)=0` 이라는 식을 바로 세웁니다."],
   ex:"`f(x)=x^3+ax-2` 가 `x-1` 로 나누어떨어지면 `f(1)=1+a-2=0` 이므로 `a=1`.",types:[4]},
  {t:"조립제법",
   key:["다항식을 일차식으로 나눌 때 <b>계수만 써서</b> 몫과 나머지를 구하는 방법",
        "① 계수를 차수 순서대로 쓴다 (없는 차수는 0)  ② 맨 앞 계수를 내린다  ③ 곱해서 올리고, 더해서 내리기를 반복한다"],
   more:["맨 오른쪽 수가 나머지, 그 앞의 수들이 몫의 계수입니다. 몫은 나누어지는 식보다 차수가 1 낮습니다."],
   warn:"`2x-1` 처럼 `x`의 계수가 1이 아닌 식으로 나눌 때는 "+M(frac(1,2))+" 을 써서 조립제법을 한 뒤, <b>몫만 2로 한 번 더 나눕니다.</b> 나머지는 그대로입니다.",
   link:["synth","조립제법 도구에서 한 단계씩 해 보기"],types:[5,6,7]}
],
types:[
  {t:"항등식의 미정계수",tip:"괄호가 0이 되는 수를 넣으면 문자가 하나씩 정해집니다 (수치대입법). 남은 것은 최고차항의 계수를 비교하세요.",
   make(){ const p=ri(-2,3); let q=p; while(q===p) q=ri(-2,3); const a=rnz(-3,3), b=rnz(-4,4), c=ri(-5,5);
     const R=[a,-a*(p+q)+b,a*p*q-b*q+c], am=`<i>a</i>${linP(p)}${linP(q)}`, bm=`<i>b</i>${linP(q)}`;
     return {q:`등식 &nbsp;${nb(`${am} + ${bm} + <i>c</i>`)} = ${PH(R)}&nbsp; 가 <i>x</i>에 대한 항등식일 때, 상수 <i>a</i>, <i>b</i>, <i>c</i>의 값을 구하시오.`,
       a:[{l:"<i>a</i> =",v:a},{l:"<i>b</i> =",v:b},{l:"<i>c</i> =",v:c}],
       s:[`<i>x</i> = ${fmt(q)} ${eul(q)} 넣으면 앞의 두 항이 0이 되어 &nbsp;<i>c</i> = ${subst(R,q)} = <b>${fmt(c)}</b>`,
          `<i>x</i> = ${fmt(p)} ${eul(p)} 넣으면 첫 항이 0이 되어 &nbsp;${p-q===1?"":p-q===-1?"−":fmt(p-q)}<i>b</i> + <i>c</i> = ${fmt(pv(R,p))} 이므로 &nbsp;<i>b</i> = <b>${fmt(b)}</b>`,
          `양변의 <i>x</i><sup>2</sup>의 계수를 비교하면 &nbsp;<i>a</i> = <b>${fmt(a)}</b>`]}; }},
  {t:"나머지정리로 나머지 구하기",tip:"직접 나누지 말고, 나누는 식이 0이 되는 수를 `f(x)`에 넣으세요.",
   make(){ const c=[pick([1,1,2]),ri(-4,4),ri(-5,5),ri(-6,6)], k=rnz(-3,3), r=pv(c,k);
     return {q:`다항식 &nbsp;${fx(c)}&nbsp; ${eul(polyTail(c))} ${linRo(k)} 나누었을 때의 나머지를 구하시오.`,
       a:[{l:"나머지 =",v:r}],
       s:[`${lin(k)} = 0 이 되는 수는 <i>x</i> = ${fmt(k)} 입니다.`,`나머지정리에 의하여 나머지는 &nbsp;<i>f</i>(${fmt(k)}) = ${subst(c,k)} = <b>${fmt(r)}</b>`]}; }},
  {t:"계수가 1이 아닌 일차식으로 나눈 나머지",tip:"`2x-1` 로 나눌 때도 똑같습니다. `2x-1=0` 이 되는 수를 넣으세요. 답은 분수로 써도 됩니다 (키패드의 ‘분수’).",
   make(){ const a=pick([2,2,3]), b=pick(a===2?[1,-1,3,-3]:[1,-1,2,-2]), c=[a*pick([1,2]),ri(-3,3)*a,ri(-4,4),ri(-5,5)], k=[b,a], kv=b/a;
     const ks=`(${Q.str(k)})`, r=Q.of(pv(c,kv));
     return {q:`다항식 &nbsp;${fx(c)}&nbsp; ${eul(polyTail(c))} ${PH([a,-b])} ${ro(b)} 나누었을 때의 나머지를 구하시오.`,
       a:[{l:"나머지 =",v:pv(c,kv)}],
       s:[`${PH([a,-b])} = 0 이 되는 수는 <i>x</i> = ${Q.str(k)} 입니다.`,
          `나머지정리에 의하여 나머지는 &nbsp;<i>f</i>${ks} = ${subst(c,kv,ks)} = <b>${Q.str(Q.red(r))}</b>`,
          `<i>x</i>의 계수가 1이 아니어도 <b>나머지는 그대로</b>입니다. (바뀌는 것은 몫뿐이에요.)`]}; }},
  {t:"이차식으로 나눈 나머지",tip:"이차식으로 나눈 나머지는 `ax+b` 로 놓습니다. 주어진 두 나머지는 `f(α)` 의 값이라는 뜻이에요.",
   make(){ const p=ri(-3,3); let q=p; while(q===p) q=ri(-3,3); const a=rnz(-3,3), b=ri(-5,5), r1=a*p+b, r2=a*q+b;
     const ab=k=>k===0?"<i>b</i>":(k===1?"":k===-1?"−":fmt(k))+"<i>a</i> + <i>b</i>";
     return {q:`다항식 <i>f</i>(<i>x</i>)를 ${linRo(p)} 나누었을 때의 나머지가 ${fmt(r1)}이고, ${linRo(q)} 나누었을 때의 나머지가 ${fmt(r2)}이다. <i>f</i>(<i>x</i>)를 ${linP(p)}${linP(q)} ${q===0?ro(p):ro(q)} 나누었을 때의 나머지를 구하시오.`,
       a:[{l:"나머지 =",v:[a,b],poly:true}],
       s:[`나머지정리에 의하여 &nbsp;<i>f</i>(${fmt(p)}) = ${fmt(r1)}, &nbsp;<i>f</i>(${fmt(q)}) = ${fmt(r2)}`,
          `이차식으로 나눈 나머지를 <i>ax</i> + <i>b</i> 로 놓으면 &nbsp;<i>f</i>(<i>x</i>) = ${linP(p)}${linP(q)}<i>Q</i>(<i>x</i>) + <i>ax</i> + <i>b</i>`,
          `<i>x</i> = ${fmt(p)}, <i>x</i> = ${fmt(q)} ${eul(q)} 넣으면 &nbsp;${ab(p)} = ${fmt(r1)}, &nbsp;${ab(q)} = ${fmt(r2)}`,
          `두 식을 연립하면 <i>a</i> = ${fmt(a)}, <i>b</i> = ${fmt(b)} 이므로 나머지는 &nbsp;<b>${PH([a,b])}</b>`]}; }},
  {t:"인수정리로 미정계수 구하기",tip:"‘나누어떨어진다’ = 나머지가 0 = `f(α)=0`. 식을 두 개 세워서 연립하세요.",
   make(){ let p,q; do{ p=rnz(-3,3); q=rnz(-3,3); }while(Math.abs(p)===Math.abs(q)); const r=ri(-3,3);
     const a=-(p+q+r), B=p*q+q*r+r*p, b=-p*q*r;
     const head=`<i>x</i><sup>3</sup> + <i>ax</i><sup>2</sup>${B?` ${B<0?"−":"+"} ${Math.abs(B)===1?"":Math.abs(B)}<i>x</i>`:""} + <i>b</i>`;
     const eq=k=>`${k*k===1?"":fmt(k*k)}<i>a</i> + <i>b</i> = ${fmt(-(k*k*k+B*k))}`;
     return {q:`다항식 &nbsp;<i>f</i>(<i>x</i>) = ${head}&nbsp; 가 ${lin(p)}, ${linRo(q)} 각각 나누어떨어질 때, 상수 <i>a</i>, <i>b</i>의 값을 구하시오.`,
       a:[{l:"<i>a</i> =",v:a},{l:"<i>b</i> =",v:b}],
       s:[`인수정리에 의하여 &nbsp;<i>f</i>(${fmt(p)}) = 0, &nbsp;<i>f</i>(${fmt(q)}) = 0`,
          `<i>f</i>(${fmt(p)}) = 0 에서 &nbsp;${eq(p)}`,`<i>f</i>(${fmt(q)}) = 0 에서 &nbsp;${eq(q)}`,
          `두 식을 연립하면 &nbsp;<i>a</i> = <b>${fmt(a)}</b>, <i>b</i> = <b>${fmt(b)}</b>`]}; }},
  {t:"조립제법으로 몫과 나머지 구하기",tip:"계수만 차례로 쓰고, 곱해서 올리고 더해서 내립니다. 몫은 `x^2+3x-1` 처럼 식으로 써 주세요.",link:["synth","조립제법 도구 열기"],
   make(){ const qq=[pick([1,1,2,3]),ri(-4,4),ri(-5,5)], k=rnz(-3,3), R=ri(-6,6), c=pmul([1,-k],qq); c[3]+=R; const S=synTable(c,[k,1]);
     return {q:`조립제법을 이용하여 다항식 &nbsp;${PH(c)}&nbsp; ${eul(polyTail(c))} ${linRo(k)} 나누었을 때의 몫과 나머지를 구하시오.`,
       a:[{l:"몫 =",v:qq,poly:true},{l:"나머지 =",v:R}],
       s:[`왼쪽에 쓸 수는 ${fmt(k)} 입니다 (${lin(k)} = 0 이 되는 수). 조립제법을 하면${c.includes(0)?" 없는 차수의 자리에는 0을 씁니다.":""}${S.html}`,
          `맨 오른쪽 수가 나머지, 그 앞의 수들이 몫의 계수이므로 &nbsp;몫: <b>${PH(qq)}</b>, 나머지: <b>${fmt(R)}</b>`]}; }},
  {t:"계수가 1이 아닌 일차식으로 나누는 조립제법",tip:"`2x-1` 로 나눌 때는 왼쪽에 "+M(frac(1,2))+" 을 쓰고 조립제법을 한 뒤, 나온 몫을 2로 한 번 더 나눕니다. 나머지는 그대로!",link:["synth","조립제법 도구 열기"],
   make(){ const a=pick([2,2,3]), b=pick(a===2?[1,-1,3,-3]:[1,-1,2,-2]), qq=[pick([1,1,2]),ri(-3,3),ri(-4,4)], R=ri(-5,5), c=pmul([a,-b],qq); c[3]+=R;
     const k=[b,a], S=synTable(c,k), q1=S.b.slice(0,3), dv=PH([a,-b]), xk=`<i>x</i> ${b<0?"+":"−"} ${Q.str(Q.abs(k))}`;
     return {q:`조립제법을 이용하여 다항식 &nbsp;${PH(c)}&nbsp; ${eul(polyTail(c))} ${dv} ${ro(b)} 나누었을 때의 몫과 나머지를 구하시오.`,
       a:[{l:"몫 =",v:qq,poly:true},{l:"나머지 =",v:R}],
       s:[`왼쪽에 쓸 수는 ${Q.str(k)} 입니다 (${dv} = 0 이 되는 수). 조립제법을 하면${S.html}`,
          `여기서 나온 식 ${PH(q1)} ${eun(polyTail(q1.map(Q.val)))} ${xk} ${ro(b)} 나눈 몫입니다.`,
          `${xk} = ${frac(1,a)}(${dv}) 이므로, ${dv} ${ro(b)} 나눈 몫은 위의 몫을 ${a}${ro(a)} 나눈 &nbsp;<b>${PH(qq)}</b>`,
          `나머지는 바뀌지 않으므로 &nbsp;<b>${fmt(R)}</b>`]}; }},
  {t:"x − k 에 대한 식으로 고쳐 쓰기",tip:"조립제법을 같은 수로 계속 반복하면, 나오는 나머지들이 차례로 `d`, `c`, `b` 가 됩니다.",
   make(){ const a=pick([1,1,2]), b=ri(-4,4), c=ri(-4,4), d=ri(-5,5), k=pick([1,-1,2]);
     const f=[a,-3*a*k+b,3*a*k*k-2*b*k+c,-a*k*k*k+b*k*k-c*k+d], t=linP(k);
     const S1=synTable(f,[k,1]), S2=synTable(S1.b.slice(0,3),[k,1]), S3=synTable(S2.b.slice(0,2),[k,1]);
     return {q:`모든 실수 <i>x</i>에 대하여 등식 &nbsp;${PH(f)} ${nb(`= <i>a</i>${t}<sup>3</sup> + <i>b</i>${t}<sup>2</sup> + <i>c</i>${t} + <i>d</i>`)}&nbsp; 가 성립할 때, 상수 <i>a</i>, <i>b</i>, <i>c</i>, <i>d</i>의 값을 구하시오.`,
       a:[{l:"<i>a</i> =",v:a},{l:"<i>b</i> =",v:b},{l:"<i>c</i> =",v:c},{l:"<i>d</i> =",v:d}],
       s:[`좌변을 ${linRo(k)} 나눈 나머지가 <i>d</i> 입니다. ${S1.html}→ <i>d</i> = <b>${fmt(d)}</b>`,
          `위의 몫을 다시 ${linRo(k)} 나눈 나머지가 <i>c</i> 입니다. ${S2.html}→ <i>c</i> = <b>${fmt(c)}</b>`,
          `한 번 더 나누면 나머지가 <i>b</i>, 마지막에 남는 몫이 <i>a</i> 입니다. ${S3.html}→ <i>b</i> = <b>${fmt(b)}</b>, <i>a</i> = <b>${fmt(a)}</b>`,
          `다른 방법: 최고차항의 계수를 비교해 <i>a</i>를 먼저 정하고, <i>x</i> = ${fmt(k)} ${eul(k)} 넣어 <i>d</i>를 구한 뒤 나머지를 수치대입법으로 구해도 됩니다.`]}; }}
]});
