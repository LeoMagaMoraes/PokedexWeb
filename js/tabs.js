/* ============================================================
   tabs.js — navegação entre abas (Pokédex / Comparar / Times)
   ============================================================ */

function switchTab(tab){
  document.querySelectorAll(".tab-btn").forEach(b=>b.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(c=>c.classList.remove("active"));
  document.getElementById(`tab-${tab}-btn`).classList.add("active");
  document.getElementById(`tab-${tab}`).classList.add("active");
  const filters=document.getElementById("sidebar-filters");
  filters.style.display = tab==="pokedex" ? "" : "none";
  if(tab==="teams") renderTeams();
  if(tab==="compare") renderCompare();
}
