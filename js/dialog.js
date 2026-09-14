/* ============================================================
   dialog.js — diálogos customizados (substituem alert()/confirm()
   nativos, que travam a página e destoam do visual do app)
   ============================================================ */

function showToast(msg,ms){
  ms=ms||2800;
  const wrap=document.getElementById("toast-wrap");
  if(!wrap)return;
  const t=document.createElement("div");
  t.className="toast";
  t.textContent=msg;
  wrap.appendChild(t);
  setTimeout(()=>{
    t.classList.add("out");
    setTimeout(()=>t.remove(),220);
  },ms);
}

// Retorna uma Promise<boolean> — true se o usuário confirmar
function showConfirm(msg){
  return new Promise(resolve=>{
    const overlay=document.getElementById("dialog-overlay");
    const msgEl=document.getElementById("dialog-msg");
    const okBtn=document.getElementById("dialog-ok");
    const cancelBtn=document.getElementById("dialog-cancel");
    msgEl.textContent=msg;
    overlay.classList.add("open");
    function cleanup(result){
      overlay.classList.remove("open");
      okBtn.removeEventListener("click",onOk);
      cancelBtn.removeEventListener("click",onCancel);
      resolve(result);
    }
    function onOk(){cleanup(true);}
    function onCancel(){cleanup(false);}
    okBtn.addEventListener("click",onOk);
    cancelBtn.addEventListener("click",onCancel);
  });
}
