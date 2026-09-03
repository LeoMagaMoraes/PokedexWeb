/* ============================================================
   capture.js — marcar/desmarcar Pokémon como "capturado"
   ============================================================ */

function toggleCapture(id){
  if(captured.has(id))captured.delete(id);else captured.add(id);
  saveCaptured();
  // atualizar badge no card
  document.querySelectorAll(`.captured-badge[data-id="${id}"]`).forEach(b=>{
    b.textContent=captured.has(id)?"🔴":"⚪";
    b.title=captured.has(id)?"Capturado! (clique para desmarcar)":"Marcar como capturado";
    b.classList.toggle("caught",captured.has(id));
  });
  if(currentModalPoke&&currentModalPoke.id===id)updateModalCaptureBtn();
}
function toggleCaptureFromModal(){
  if(!currentModalPoke)return;
  toggleCapture(currentModalPoke.id);
}
function updateModalCaptureBtn(){
  if(!currentModalPoke)return;
  const btn=document.getElementById("m-capture-btn");
  const lbl=document.getElementById("m-capture-label");
  const isCaught=captured.has(currentModalPoke.id);
  btn.querySelector(".pokeball-icon").textContent=isCaught?"🔴":"⚪";
  lbl.textContent=isCaught?"Capturado! (clique para desmarcar)":"Marcar como capturado";
  btn.classList.toggle("caught",isCaught);
}
