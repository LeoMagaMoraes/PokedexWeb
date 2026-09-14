/* ============================================================
   render.js — helpers de renderização compartilhados entre
   cards.js, modal.js, compare.js e teams.js (evita duplicação)
   ============================================================ */

// Renderiza os badges de tipo de um pokémon. `extraStyle` permite ajustar
// padding/font-size pontualmente (ex.: dentro do modal).
function renderTypeBadges(types,extraStyle){
  extraStyle=extraStyle||"";
  return types.map(t=>`<span class="type-badge" style="${ts(t)}${extraStyle}">${t}</span>`).join("");
}
