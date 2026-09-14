/* ============================================================
   sidebar.js — barra lateral: abrir/fechar, modo rail [2],
   construção dos filtros de geração/tipo (múltipla seleção,
   lógica E) e contadores
   ============================================================ */

function toggleSidebar(){
  document.getElementById("sidebar").classList.toggle("collapsed");
  document.body.classList.toggle("sidebar-open");
}
// [2] Alterna o modo "rail" (só ícones) da sidebar
function toggleRail(){
  const on=document.getElementById("sidebar").classList.toggle("rail");
  localStorage.setItem("poke-rail",on?"1":"0");
}
document.addEventListener("DOMContentLoaded",()=>{
  if(localStorage.getItem("poke-rail")==="1")
    document.getElementById("sidebar").classList.add("rail");
  // [3] no mobile a sidebar começa recolhida (vira drawer)
  if(window.matchMedia("(max-width:640px)").matches){
    document.getElementById("sidebar").classList.add("collapsed");
    document.body.classList.remove("sidebar-open");
  }
});

function buildSidebar(){
  const gl=document.getElementById("gen-list");
  const allG=makeItem("Todas","#888","gc-all");
  allG.classList.add("active"); allG.onclick=()=>setGen(null,allG); gl.appendChild(allG);
  GENS.forEach((g,i)=>{const el=makeItem(g.label,GEN_DOTS[i]||"#888",`gc-${i}`);el.onclick=()=>setGen(g,el);gl.appendChild(el);});
  const tl=document.getElementById("type-list");
  const allT=makeItem("Todos",null,"tc-all",true);
  allT.classList.add("active"); allT.onclick=()=>clearTypes(allT); tl.appendChild(allT);
  TYPES.forEach(t=>{const el=makeItem(t.charAt(0).toUpperCase()+t.slice(1),null,`tc-${t}`,true);el.onclick=()=>toggleType(t,el);tl.appendChild(el);});
}
function makeItem(label,dotColor,countId,checkbox){
  const el=document.createElement("div");
  el.className="filter-item";
  const mark=checkbox?`<span class="fi-check"></span>`:(dotColor?`<span class="fi-dot" style="background:${dotColor}"></span>`:"");
  el.innerHTML=`<div class="active-bar"></div><div class="fi-left">${mark}<span class="fi-label">${label}</span></div><span class="fi-count" id="${countId}">—</span>`;
  return el;
}
function updateCounts(){
  const base=activeGen?allPokemon.filter(p=>p.id>=activeGen.range[0]&&p.id<=activeGen.range[1]):allPokemon;
  const a=document.getElementById("gc-all");if(a)a.textContent=allPokemon.length;
  GENS.forEach((g,i)=>{const e=document.getElementById(`gc-${i}`);if(e)e.textContent=allPokemon.filter(p=>p.id>=g.range[0]&&p.id<=g.range[1]).length;});
  const ta=document.getElementById("tc-all");if(ta)ta.textContent=base.length;
  TYPES.forEach(t=>{const e=document.getElementById(`tc-${t}`);if(e)e.textContent=base.filter(p=>p.types.includes(t)).length;});
}
function setGen(g,el){
  activeGen=g;activeTypes.clear();
  document.querySelectorAll("#gen-list .filter-item").forEach(b=>b.classList.remove("active"));
  el.classList.add("active");
  document.querySelectorAll("#type-list .filter-item").forEach((b,i)=>{if(i===0)b.classList.add("active");else b.classList.remove("active");});
  if(showFavs){showFavs=false;updateFavBtn();}
  if(showCaught){showCaught=false;updateCaughtBtn();}
  updateCounts();applyFilters();
}
// Alterna um tipo na seleção múltipla (lógica E: precisa ter todos os selecionados)
function toggleType(t,el){
  if(activeTypes.has(t)){activeTypes.delete(t);el.classList.remove("active");}
  else{activeTypes.add(t);el.classList.add("active");}
  const allT=document.getElementById("tc-all");
  if(allT)allT.closest(".filter-item").classList.toggle("active",activeTypes.size===0);
  if(showFavs){showFavs=false;updateFavBtn();}
  if(showCaught){showCaught=false;updateCaughtBtn();}
  applyFilters();
}
function clearTypes(el){
  activeTypes.clear();
  document.querySelectorAll("#type-list .filter-item").forEach(b=>b.classList.remove("active"));
  el.classList.add("active");
  if(showFavs){showFavs=false;updateFavBtn();}
  if(showCaught){showCaught=false;updateCaughtBtn();}
  applyFilters();
}
