/* ============================================================
   importExport.js — backup/restauração de favoritos, capturados,
   times e lista de comparação como arquivo .json
   ============================================================ */

function exportData(){
  const payload={
    version:1,
    exportedAt:new Date().toISOString(),
    favorites:[...favorites],
    captured:[...captured],
    teams:teams,
    compareList:compareList,
  };
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;
  a.download=`pokedex-backup-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast("Backup exportado!");
}

function triggerImport(){
  document.getElementById("import-file-input").click();
}

async function importData(input){
  const file=input.files&&input.files[0];
  if(!file)return;
  try{
    const text=await file.text();
    const data=JSON.parse(text);
    if(!data||typeof data!=="object")throw new Error("Formato inválido");
    const ok=await showConfirm("Importar este backup vai SUBSTITUIR seus favoritos, capturados e times atuais. Deseja continuar?");
    if(!ok)return;
    if(Array.isArray(data.favorites)){favorites.clear();data.favorites.forEach(id=>favorites.add(id));saveFavs();}
    if(Array.isArray(data.captured)){captured.clear();data.captured.forEach(id=>captured.add(id));saveCaptured();}
    if(Array.isArray(data.teams)){teams=data.teams;saveTeams();}
    if(Array.isArray(data.compareList)){compareList=data.compareList;saveCompare();}
    showToast("Backup importado com sucesso!");
    applyFilters();
    if(document.getElementById("tab-teams").classList.contains("active"))renderTeams();
    if(document.getElementById("tab-compare").classList.contains("active"))renderCompare();
  }catch(err){
    console.error(err);
    showToast("Erro ao importar: arquivo inválido.");
  }finally{
    input.value="";
  }
}
