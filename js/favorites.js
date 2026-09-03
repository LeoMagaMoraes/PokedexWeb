/* ============================================================
   favorites.js — favoritar Pokémon [8], filtros "Favoritos" / "Capturados"
   ============================================================ */

// [8] Dispara a animação de "pop" + anel num botão de favorito
function popFav(btn){
  if(!btn)return;
  btn.classList.remove("pop");
  void btn.offsetWidth;              // reinicia a animação
  btn.classList.add("pop");
  btn.addEventListener("animationend",()=>btn.classList.remove("pop"),{once:true});
}
function toggleFav(id){
  if(favorites.has(id))favorites.delete(id);else favorites.add(id);
  saveFavs();
  const nowFav=favorites.has(id);
  document.querySelectorAll(`.fav-btn[data-id="${id}"]`).forEach(btn=>{
    btn.textContent=nowFav?"★":"☆";
    btn.classList.toggle("faved",nowFav);
    if(nowFav)popFav(btn);
  });
  if(currentModalPoke&&currentModalPoke.id===id){
    updateModalFavBtn();
    if(nowFav)popFav(document.getElementById("m-fav-btn"));
  }
  if(showFavs)applyFilters();
}
function toggleFavFromModal(){if(!currentModalPoke)return;toggleFav(currentModalPoke.id);}
function updateModalFavBtn(){
  if(!currentModalPoke)return;
  const btn=document.getElementById("m-fav-btn");
  const isFav=favorites.has(currentModalPoke.id);
  btn.textContent=isFav?"★":"☆";btn.classList.toggle("faved",isFav);
  btn.title=isFav?"Remover dos favoritos":"Adicionar aos favoritos";
}
function toggleFavView(){showFavs=!showFavs;if(showFavs)showCaught=false;updateFavBtn();updateCaughtBtn();applyFilters();}
function updateFavBtn(){
  const btn=document.getElementById("fav-view-btn");
  if(!btn)return;
  btn.textContent=showFavs?"★ Favoritos":"☆ Favoritos";
  btn.classList.toggle("fav-active",showFavs);
}
function toggleCaughtView(){showCaught=!showCaught;if(showCaught)showFavs=false;updateFavBtn();updateCaughtBtn();applyFilters();}
function updateCaughtBtn(){
  const btn=document.getElementById("caught-view-btn");
  if(!btn)return;
  btn.textContent=showCaught?"🔴 Capturados":"⚪ Capturados";
  btn.classList.toggle("fav-active",showCaught);
}
