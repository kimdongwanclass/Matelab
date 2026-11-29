"use strict";
/* 수학 실험실: 비밀번호 잠금 · 도구 목록 · 화면 전환
   비밀번호는 이 파일에 없다. 서버(/api/unlock)가 확인하고, 맞을 때만 도구 파일을 내려 준다. */
(()=>{
  const $=id=>document.getElementById(id);
  let open=false, cur=null, filter="all";
  const views={gate:$("m-gate"),hub:$("m-hub"),lab:$("m-lab")};
  const show=n=>{ Object.keys(views).forEach(k=>views[k].hidden=k!==n); window.scrollTo(0,0); };
  /* 공유 노트북을 고려해 입장 상태는 저장하지 않는다 — 새로 열 때마다 비밀번호를 묻는다 */
  let busy=false;
  async function tryUnlock(){
    const pin=$("gPin"), err=$("gErr"), pw=pin.value.trim(); if(busy||!pw) return;
    busy=true; $("gGo").disabled=true; err.textContent="확인하는 중…";
    try{
      const r=await fetch("/api/unlock",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({s:"math",pw})});
      if(r.ok&&(r.headers.get("content-type")||"").includes("javascript")){
        const sc=document.createElement("script"); sc.textContent=await r.text(); document.head.appendChild(sc);
        if(typeof LABS==="undefined") throw new Error("load");
        open=true; err.textContent=""; route();
      }
      else if(r.status===401){ err.textContent="비밀번호가 맞지 않습니다."; pin.value=""; pin.focus(); }
      else if(r.status===429) err.textContent="너무 여러 번 시도했습니다. 1분 뒤에 다시 해 주세요.";
      else err.textContent="지금은 열 수 없습니다. 잠시 뒤 다시 해 보고, 계속 안 되면 선생님께 알려 주세요.";
    }catch(e){ console.error(e); err.textContent="연결이 원활하지 않습니다. 인터넷을 확인하고 다시 해 주세요."; }
    busy=false; $("gGo").disabled=false;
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
