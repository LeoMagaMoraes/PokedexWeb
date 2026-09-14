/* ============================================================
   battle.js — [11] simulador de batalha entre times (automático,
   baseado em stats + efetividade de tipos, considerando o melhor
   dos dois tipos do atacante). Mostra log turno a turno.
   ============================================================ */

let _battleRun=0; // invalida animações de batalhas anteriores

function openBattle(){
  if(teams.length<2){showToast("Você precisa de pelo menos 2 times para simular uma batalha.");return;}
  resetBattle();
  document.getElementById("battle-overlay").classList.add("open");
}
function closeBattle(e){
  if(e===null||e.target===document.getElementById("battle-overlay"))
    document.getElementById("battle-overlay").classList.remove("open");
}
function resetBattle(){
  const setup=document.getElementById("battle-setup");
  const opts=teams.map(t=>`<option value="${t.id}">${t.name} (${t.members.filter(Boolean).length})</option>`).join("");
  setup.innerHTML=`
    <select id="battle-team-a">${opts}</select>
    <span class="battle-vs">VS</span>
    <select id="battle-team-b">${opts}</select>`;
  if(teams[1])document.getElementById("battle-team-b").value=teams[1].id;
  setup.style.display="";
  document.getElementById("battle-run").style.display="none";
  document.getElementById("battle-winner").style.display="none";
  document.getElementById("battle-log").innerHTML="";
  document.getElementById("battle-arena").innerHTML="";
  document.getElementById("battle-go").style.display="";
  document.getElementById("battle-again").style.display="none";
  _battleRun++;
}
function buildFighter(id){
  const p=allPokemon.find(p=>p.id===id);
  if(!p)return null;
  const st=k=>{const s=p.data.stats.find(s=>s.stat.name===k);return s?s.base_stat:50;};
  const f={
    id:p.id,name:p.name,img:p.img||sprite(p.id),types:p.types,
    maxHp:Math.round(st("hp")*2.5+50),
    atk:Math.max(st("attack"),st("special-attack")),
    def:(st("defense")+st("special-defense"))/2,
    speed:st("speed"),
  };
  f.hp=f.maxHp;
  return f;
}
function runBattle(){
  const aId=+document.getElementById("battle-team-a").value;
  const bId=+document.getElementById("battle-team-b").value;
  if(aId===bId){showToast("Escolha dois times diferentes.");return;}
  const tA=teams.find(t=>t.id===aId), tB=teams.find(t=>t.id===bId);
  const teamA=tA.members.filter(Boolean).map(buildFighter).filter(Boolean);
  const teamB=tB.members.filter(Boolean).map(buildFighter).filter(Boolean);
  if(!teamA.length||!teamB.length){showToast("Ambos os times precisam ter ao menos 1 Pokémon.");return;}

  const log=[];
  let ia=0,ib=0,turn=0;
  while(ia<teamA.length&&ib<teamB.length&&turn<500){
    turn++;
    const a=teamA[ia], b=teamB[ib];
    const order = a.speed>=b.speed ? [[a,b,tA.name],[b,a,tB.name]] : [[b,a,tB.name],[a,b,tA.name]];
    for(const [atk,def,side] of order){
      if(atk.hp<=0||def.hp<=0)continue;
      // usa o melhor dos tipos do atacante contra o defensor (simula "melhor golpe disponível")
      const {mult}=bestAttackType(atk.types,def.types);
      const rand=0.85+Math.random()*0.3;
      const dmg=Math.max(1,Math.round((atk.atk*1.5/(def.def+30))*22*mult*rand));
      def.hp-=dmg;
      const note = mult>1?" <em>(super eficaz!)</em>" : mult===0?" <em>(não afeta!)</em>" : mult<1?" <em>(pouco eficaz)</em>" : "";
      log.push(`<b>${atk.name}</b> <span style="color:var(--text-secondary)">[${side}]</span> causa <b>${dmg}</b> em <b>${def.name}</b>${note}`);
      if(def.hp<=0)log.push(`💀 <b>${def.name}</b> desmaiou!`);
    }
    if(teamA[ia].hp<=0)ia++;
    if(teamB[ib].hp<=0)ib++;
  }
  const winner = ib>=teamB.length ? tA.name : ia>=teamA.length ? tB.name : "Empate";
  renderBattle(teamA,teamB,tA.name,tB.name,log,winner);
}
function renderBattle(teamA,teamB,nameA,nameB,log,winner){
  document.getElementById("battle-setup").style.display="none";
  document.getElementById("battle-run").style.display="";
  document.getElementById("battle-go").style.display="none";

  const side=(team,name)=>`<div class="battle-side"><h4>${name}</h4>${team.map(f=>`
    <div class="battle-mon ${f.hp>0?"":"fainted"}">
      <img src="${f.img}" alt=""/>
      <span class="battle-mon-name">${f.name}</span>
      <span class="battle-mon-hp"><span style="width:${Math.max(0,f.hp/f.maxHp*100)}%;background:${f.hp>0?"var(--green)":"var(--red)"}"></span></span>
    </div>`).join("")}</div>`;
  document.getElementById("battle-arena").innerHTML =
    side(teamA,nameA) + `<div class="battle-vs" style="align-self:center">VS</div>` + side(teamB,nameB);

  const logEl=document.getElementById("battle-log");
  logEl.innerHTML="";
  const myRun=_battleRun;
  const step=Math.max(30,Math.min(260,Math.round(12000/Math.max(1,log.length)))); // batalha inteira em ~12s no máx
  log.forEach((line,i)=>{
    setTimeout(()=>{
      if(myRun!==_battleRun)return; // batalha foi reiniciada
      const d=document.createElement("div");
      d.innerHTML=line;
      logEl.appendChild(d);
      logEl.scrollTop=logEl.scrollHeight;
      if(i===log.length-1){
        const w=document.getElementById("battle-winner");
        w.textContent = winner==="Empate" ? "🤝 Empate!" : `🏆 ${winner} venceu!`;
        w.style.display="";
        document.getElementById("battle-again").style.display="";
      }
    }, i*step);
  });
}
