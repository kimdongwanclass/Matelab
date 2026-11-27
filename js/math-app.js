"use strict";
/* 수학 실험실: 비밀번호 잠금 · 도구 목록 · 화면 전환
   비밀번호는 index.html과 같은 방식("MATELAB:" + 비밀번호의 SHA-256)으로 해시만 둔다. */
const MATH_PWH="ccc08606b63826845cf339dec43c044151e3878d0854bc6ae497186b46e0cc76";
function sha256(str){
  const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const b=Array.from(new TextEncoder().encode(str)), l=b.length*8;
  b.push(0x80); while(b.length%64!==56) b.push(0);
  for(let i=7;i>=0;i--) b.push(i>=4?0:(l>>>(i*8))&255);
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const r=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let o=0;o<b.length;o+=64){
    const w=new Array(64);
    for(let i=0;i<16;i++) w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];
    for(let i=16;i<64;i++){const s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3), s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10); w[i]=(w[i-16]+s0+w[i-7]+s1)|0;}
    let [a,bb,c,d,e,f,g,hh]=H;
    for(let i=0;i<64;i++){
      const S1=r(e,6)^r(e,11)^r(e,25), ch=(e&f)^(~e&g), t1=(hh+S1+ch+K[i]+w[i])|0;
      const S0=r(a,2)^r(a,13)^r(a,22), mj=(a&bb)^(a&c)^(bb&c), t2=(S0+mj)|0;
      hh=g; g=f; f=e; e=(d+t1)|0; d=c; c=bb; bb=a; a=(t1+t2)|0;
    }
    H=[H[0]+a,H[1]+bb,H[2]+c,H[3]+d,H[4]+e,H[5]+f,H[6]+g,H[7]+hh].map(x=>x|0);
  }
  return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}
(()=>{
  const $=id=>document.getElementById(id);
  let open=false, cur=null, filter="all";
  const views={gate:$("m-gate"),hub:$("m-hub"),lab:$("m-lab")};
  const show=n=>{ Object.keys(views).forEach(k=>views[k].hidden=k!==n); window.scrollTo(0,0); };
  /* 공유 노트북을 고려해 입장 상태는 저장하지 않는다 — 새로 열 때마다 비밀번호를 묻는다 */
  function tryUnlock(){
    if(sha256("MATELAB:"+$("gPin").value.trim())===MATH_PWH){ open=true; route(); }
    else { $("gErr").textContent="비밀번호가 맞지 않습니다."; $("gPin").value=""; $("gPin").focus(); }
  }
  $("gGo").onclick=tryUnlock;
  $("gPin").addEventListener("keydown",e=>{ if(e.key==="Enter") tryUnlock(); });
  setTimeout(()=>$("gPin").focus(),60);

  function hub(){
    $("subChips").innerHTML=[["all","전체"],...SUBS].map(([k,n])=>`<button class="chip" data-k="${k}" aria-pressed="${filter===k}">${n}</button>`).join("");
    $("hubList").innerHTML=SUBS.filter(([k])=>filter==="all"||filter===k).map(([k,n])=>{
      const ls=LABS.filter(l=>l.sub.includes(k));
      return `<div class="grp"><h2>${n} <small>도구 ${ls.length}개</small></h2><div class="menu">${ls.map(l=>`<button class="tile" data-id="${l.id}"><span class="u">${l.unit}</span><h3>${l.title}</h3><p>${l.desc.split(". ")[0].replace(/\.$/,"")}.</p></button>`).join("")}</div></div>`;
    }).join("");
  }
  $("subChips").addEventListener("click",e=>{ const b=e.target.closest("button"); if(b){ filter=b.dataset.k; hub(); } });
  $("hubList").addEventListener("click",e=>{ const b=e.target.closest(".tile"); if(b) location.hash=b.dataset.id; });
  $("heroBtn").onclick=()=>{ location.hash="graph"; };
  $("labBack").onclick=()=>{ location.hash=""; };

  function route(){
    if(cur){ cur.destroy(); cur=null; $("labBody").innerHTML=""; }
    if(!open){ show("gate"); return; }
    const def=LABS.find(l=>l.id===location.hash.slice(1));
    if(!def){ $("crumb").innerHTML=""; hub(); show("hub"); return; }
    const sub=SUBS.find(([k])=>def.sub.includes(k));
    $("labEye").textContent=sub?`${sub[1]} · ${def.unit}`:"모든 과목에서 쓰는 도구";
    $("labTitle").textContent=def.title; $("labDesc").textContent=def.desc;
    $("crumb").innerHTML=`<b>${def.title}</b>`;
    show("lab");
    try{ cur=mountLab($("labBody"),def); window.__lab=cur; }
    catch(e){ console.error(e); $("labBody").innerHTML=`<p class="err">도구를 여는 중에 문제가 생겼습니다. 새로 고침해 주세요.</p>`; }
  }
  window.addEventListener("hashchange",route);
  route();
})();
