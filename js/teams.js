/* ============================================================
   teams.js — times de batalha: adicionar via modal/card, CRUD de times,
   modal "picker" de seleção, cobertura ofensiva/defensiva e
   renderização dos times
   ============================================================ */

/* ── Pokémon no time (via modal) ── */
function isInAnyTeam(id){return teams.some(t=>t.members.includes(id));}
function updateModalTeamBtn(){
  if(!currentModalPoke)return;
  const btn=document.getElementById("m-team-btn");
  const inTeam=isInAnyTeam(currentModalPoke.id);
  btn.textContent=inTeam?"✓ No Time":"+ Time";
  btn.classList.toggle("in-team",inTeam);
}
function toggleTeamFromModal(){
  if(!currentModalPoke)return;
  const id=currentModalPoke.id;
  if(isInAnyTeam(id)){
    // remove do primeiro time que tiver
    teams.forEach(t=>{const i=t.members.indexOf(id);if(i>-1)t.members[i]=null;});
    saveTeams();
  } else {
    // abre picker pro primeiro time disponível ou cria um
    if(teams.length===0){createTeam();}
    // tenta adicionar ao primeiro time com vaga
    const team=teams.find(t=>t.members.includes(null));
    if(team){
      const i=team.members.indexOf(null);
      team.members[i]=id;
      saveTeams();
    } else {
      showToast("Todos os times estão cheios! Crie um novo time ou remova um Pokémon.");
      return;
    }
  }
  updateModalTeamBtn();
  refreshCardTeamBtns(id);
}
function refreshCardTeamBtns(id){
  const inTeam=isInAnyTeam(id);
  document.querySelectorAll(`.add-team-btn[data-id="${id}"]`).forEach(btn=>{
    btn.textContent=inTeam?"✓":"＋";
    btn.title=inTeam?"No time":"Adicionar ao time";
    btn.classList.toggle("in-team",inTeam);
  });
  document.querySelectorAll(`.poke-card[data-poke-id="${id}"]`).forEach(c=>c.classList.toggle("in-team",inTeam));
}

/* ── Times ── */
function createTeam(){
  const id=Date.now();
  teams.push({id,name:`Time ${teams.length+1}`,members:[null,null,null,null,null,null]});
  saveTeams();
  switchTab("teams");
  renderTeams();
}

async function deleteTeam(id){
  const ok=await showConfirm("Apagar este time?");
  if(!ok)return;
  teams=teams.filter(t=>t.id!==id);
  saveTeams();
  renderTeams();
  // atualizar badges nos cards
  allPokemon.forEach(p=>refreshCardTeamBtns(p.id));
}

function renameTeam(id,val){
  const t=teams.find(t=>t.id===id);
  if(t){t.name=val;saveTeams();}
}

function removeFromTeam(teamId,slotIdx){
  const t=teams.find(t=>t.id===teamId);
  if(!t)return;
  const pokeId=t.members[slotIdx];
  t.members[slotIdx]=null;
  saveTeams();
  renderTeams();
  if(pokeId!==null)refreshCardTeamBtns(pokeId);
}

function openPicker(teamId,slotIdx){
  pickerMode="team";
  pickerTarget={teamId,slotIdx};
  document.getElementById("picker-search").value="";
  renderPickerList("");
  document.getElementById("picker-overlay").classList.add("open");
}
function closePicker(e){
  if(e===null||e.target===document.getElementById("picker-overlay")){
    document.getElementById("picker-overlay").classList.remove("open");
  }
}
function filterPicker(){
  renderPickerList(document.getElementById("picker-search").value.toLowerCase().trim());
}
function renderPickerList(q){
  const list=document.getElementById("picker-list");
  list.innerHTML="";
  const items=allPokemon.filter(p=>!q||(p.name.includes(q)||String(p.id).includes(q))).slice(0,80);
  items.forEach(p=>{
    const el=document.createElement("div");
    el.className="picker-item";
    el.innerHTML=`
      <div class="picker-item-num">#${String(p.id).padStart(3,"0")}</div>
      <img src="${p.img||sprite(p.id)}" alt="${p.name}" style="width:60px;height:60px;image-rendering:pixelated"/>
      <div class="picker-item-name">${p.name}</div>
      <div class="type-badges" style="justify-content:center;margin-top:4px">${renderTypeBadges(p.types)}</div>`;
    el.onclick=()=>pickPokemon(p.id);
    list.appendChild(el);
  });
}
function pickPokemon(pokeId){
  if(pickerMode==="compare"){          // [9] escolhendo para a comparação
    addToCompare(pokeId);
    closePicker(null);
    return;
  }
  const t=teams.find(t=>t.id===pickerTarget.teamId);
  if(!t)return;
  const oldId=t.members[pickerTarget.slotIdx];
  t.members[pickerTarget.slotIdx]=pokeId;
  saveTeams();
  closePicker(null);
  renderTeams();
  if(oldId!==null)refreshCardTeamBtns(oldId);
  refreshCardTeamBtns(pokeId);
}

function renderTeams(){
  const grid=document.getElementById("teams-grid");
  const empty=document.getElementById("empty-teams");
  grid.innerHTML="";
  if(teams.length===0){empty.style.display="block";return;}
  empty.style.display="none";
  teams.forEach(team=>{
    const card=document.createElement("div");
    card.className="team-card";

    const members=team.members.filter(Boolean).map(id=>allPokemon.find(p=>p.id===id)).filter(Boolean);

    // Cobertura ofensiva: tipos presentes no time
    const typeCoverage=new Set();
    members.forEach(p=>p.types.forEach(t=>typeCoverage.add(t)));

    // Cobertura defensiva: tipos aos quais 2+ membros são fracos ao mesmo tempo
    const weakCount={};
    members.forEach(p=>{
      const eff=typeEffectiveness(p.types);
      Object.entries(eff).forEach(([t,m])=>{if(m>1)weakCount[t]=(weakCount[t]||0)+1;});
    });
    const sharedWeak=Object.entries(weakCount).filter(([,c])=>c>=2).sort((a,b)=>b[1]-a[1]);

    const filled=members.length;

    card.innerHTML=`
      <div class="team-card-header">
        <input class="team-name-input" value="${team.name}"
          onchange="renameTeam(${team.id},this.value)"
          onblur="renameTeam(${team.id},this.value)"
          title="Clique para renomear"/>
        <div class="team-actions">
          <span style="font-size:11px;color:var(--text-secondary);margin-right:4px">${filled}/6 Pokémons</span>
          <button class="team-del-btn" onclick="deleteTeam(${team.id})">🗑 Apagar</button>
        </div>
      </div>
      <div class="team-slots" id="slots-${team.id}"></div>
      ${typeCoverage.size>0?`<div class="team-coverage">Tipos cobertos: ${[...typeCoverage].map(t=>{const c=TYPE_COLORS[t]||{bg:"#888",text:"#fff"};return`<span style="background:${c.bg};color:${c.text};padding:1px 7px;border-radius:20px;font-size:9px;font-weight:700;margin:0 2px">${t}</span>`;}).join("")}</div>`:""}
      ${sharedWeak.length?`<div class="team-coverage tc-row">Fraquezas compartilhadas (2+ membros): ${sharedWeak.map(([t,c])=>{const col=TYPE_COLORS[t]||{bg:"#888",text:"#fff"};return`<span class="team-weak-badge" style="background:${col.bg};color:${col.text}">${t} ×${c}</span>`;}).join("")}</div>`:""}
    `;
    grid.appendChild(card);

    const slotsEl=document.getElementById(`slots-${team.id}`);
    team.members.forEach((memberId,idx)=>{
      const slot=document.createElement("div");
      if(memberId===null){
        slot.className="team-slot";
        slot.innerHTML=`<span class="team-slot-empty-icon">＋</span>`;
        slot.onclick=()=>openPicker(team.id,idx);
      } else {
        const p=allPokemon.find(p=>p.id===memberId);
        slot.className="team-slot filled";
        if(p){
          slot.innerHTML=`
            <img class="team-slot-img" src="${p.img||sprite(p.id)}" alt="${p.name}"/>
            <div class="team-slot-name">${p.name}</div>
            <div class="team-slot-types">${p.types.map(t=>{const c=TYPE_COLORS[t]||{bg:"#888"};return`<span class="team-slot-type" style="background:${c.bg}" title="${t}"></span>`;}).join("")}</div>
            <button class="team-slot-remove" onclick="event.stopPropagation();removeFromTeam(${team.id},${idx})" title="Remover">✕</button>`;
          slot.onclick=()=>openModal(p);
        } else {
          // pokémon não carregado ainda
          slot.innerHTML=`<img class="team-slot-img" src="${sprite(memberId)}" alt=""/>
            <button class="team-slot-remove" onclick="event.stopPropagation();removeFromTeam(${team.id},${idx})">✕</button>`;
        }
      }
      slotsEl.appendChild(slot);
    });
  });
}
