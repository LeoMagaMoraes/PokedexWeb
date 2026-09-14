/* ============================================================
   cards.js — renderização da grade de cards, paginação /
   carregamento infinito [1] e atalho de adicionar ao time
   ============================================================ */

function renderPage(){
  const grid=document.getElementById("poke-grid");
  const noRes=document.getElementById("no-results");
  const loadBtn=document.getElementById("load-more");
  const slice=filtered.slice(page*PER,(page+1)*PER);
  if(filtered.length===0){
    noRes.innerHTML=showFavs?"Você ainda não tem favoritos.<br>Clique na ★ em qualquer Pokémon!":showCaught?"Você ainda não capturou nenhum Pokémon.<br>Clique em <strong>Capturar</strong> no modal de qualquer Pokémon!":"Nenhum Pokémon encontrado.";
    noRes.style.display="block";loadBtn.style.display="none";return;
  }
  noRes.style.display="none";
  const staggering=grid.classList.contains("intro");
  slice.forEach((p,i)=>{
    const card=document.createElement("div");
    card.className="poke-card"+(isInAnyTeam(p.id)?" in-team":"");
    card.setAttribute("data-poke-id",p.id);
    card.tabIndex=0;
    card.setAttribute("role","button");
    card.setAttribute("aria-label",`Ver detalhes de ${p.name}, número ${p.id}`);
    if(staggering)card.style.animationDelay=(i*0.03)+"s"; // [7] efeito cascata
    const imgSrc=p.img||sprite(p.id);
    const isFav=favorites.has(p.id);
    const inTeam=isInAnyTeam(p.id);
    const isCaught=captured.has(p.id);
    const gen=genLabel(p.id);
    card.innerHTML=`
      <div class="poke-num">#${String(p.id).padStart(3,"0")}</div>
      <img class="poke-img" src="${imgSrc}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='${sprite(p.id)}'"/>
      <div class="poke-name">${p.name}</div>
      ${gen?`<div style="text-align:center;margin-bottom:5px;position:relative;z-index:1"><span class="poke-gen">${gen}</span></div>`:""}
      <div class="type-badges">${renderTypeBadges(p.types)}</div>
      <button class="fav-btn ${isFav?"faved":""}" data-id="${p.id}" onclick="event.stopPropagation();toggleFav(${p.id})" title="${isFav?"Remover favorito":"Favoritar"}" aria-label="${isFav?`Remover ${p.name} dos favoritos`:`Favoritar ${p.name}`}">${isFav?"★":"☆"}</button>
      <button class="add-team-btn ${inTeam?"in-team":""}" data-id="${p.id}" onclick="event.stopPropagation();quickAddToTeam(${p.id})" title="${inTeam?"No time":"Adicionar ao time"}" aria-label="${inTeam?`Remover ${p.name} do time`:`Adicionar ${p.name} ao time`}">${inTeam?"✓":"＋"}</button>
      <span class="captured-badge ${isCaught?"caught":""}" data-id="${p.id}" title="${isCaught?"Capturado":"Não capturado"}" aria-hidden="true">${isCaught?"🔴":"⚪"}</span>`;
    card.onclick=()=>openModal(p);
    card.addEventListener("keydown",e=>{
      if(e.key==="Enter"||e.key===" "){e.preventDefault();openModal(p);}
    });
    grid.appendChild(card);
  });
  page++;
  loadBtn.style.display=(page*PER)<filtered.length?"block":"none";
}
function loadMore(){renderPage();}

// [1] Carregamento infinito — carrega a próxima página ao chegar perto do fim
function setupInfiniteScroll(){
  const sentinel=document.getElementById("scroll-sentinel");
  if(!sentinel||!("IntersectionObserver"in window))return;
  new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting && (page*PER)<filtered.length) renderPage();
  },{rootMargin:"600px"}).observe(sentinel);
}

function quickAddToTeam(id){
  if(isInAnyTeam(id)){
    teams.forEach(t=>{const i=t.members.indexOf(id);if(i>-1)t.members[i]=null;});
    saveTeams();
    refreshCardTeamBtns(id);
    if(currentModalPoke&&currentModalPoke.id===id)updateModalTeamBtn();
    return;
  }
  if(teams.length===0){
    createTeam();
  }
  const team=teams.find(t=>t.members.includes(null));
  if(team){
    team.members[team.members.indexOf(null)]=id;
    saveTeams();
    refreshCardTeamBtns(id);
    if(currentModalPoke&&currentModalPoke.id===id)updateModalTeamBtn();
  } else {
    showToast("Todos os times estão cheios! Acesse a aba Times para gerenciar.");
  }
}
