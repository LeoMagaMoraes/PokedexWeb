/* ============================================================
   filters.js — busca por nome/número, aplicação de filtros
   (geração / tipo / favoritos / capturados) e a marca de
   animação de entrada dos cards [7]
   ============================================================ */

function doSearch(){
  searchVal=document.getElementById("search-input").value.toLowerCase().trim();
  if(showFavs){showFavs=false;updateFavBtn();}
  if(showCaught){showCaught=false;updateCaughtBtn();}
  applyFilters();
}
document.getElementById("search-input").addEventListener("keydown",e=>{if(e.key==="Enter")doSearch();});

function applyFilters(){
  page=0;
  let list=allPokemon;
  if(showFavs){list=list.filter(p=>favorites.has(p.id));}
  else if(showCaught){list=list.filter(p=>captured.has(p.id));}
  else{
    if(activeGen)list=list.filter(p=>p.id>=activeGen.range[0]&&p.id<=activeGen.range[1]);
    if(activeType)list=list.filter(p=>p.types.includes(activeType));
    if(searchVal){const n=parseInt(searchVal);list=list.filter(p=>p.name.includes(searchVal)||(n&&p.id===n));}
  }
  filtered=list;
  const grid=document.getElementById("poke-grid");
  grid.innerHTML="";
  startIntro(grid);   // [7] anima a entrada dos cards
  let infoText=showFavs?`${filtered.length} favorito${filtered.length!==1?"s":""}`:showCaught?`${filtered.length} capturado${filtered.length!==1?"s":""}`:`${filtered.length} Pokémons encontrados`;
  document.getElementById("results-info").textContent=infoText;
  renderPage();
}

// [7] Marca o grid para animar os cards e remove a marca depois
let _introTimer=null;
function startIntro(grid){
  grid.classList.add("intro");
  clearTimeout(_introTimer);
  _introTimer=setTimeout(()=>grid.classList.remove("intro"),1000);
}
