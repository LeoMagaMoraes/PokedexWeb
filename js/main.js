/* ============================================================
   main.js — ponto de entrada: carrega os Pokémons e monta a página
   Deve ser o ÚLTIMO script carregado.
   ============================================================ */

async function init(){
  buildSidebar();
  const spinner=document.getElementById("spinner");
  const spinnerText=document.getElementById("spinner-text");
  try{
    const res=await fetch("https://pokeapi.co/api/v2/pokemon?limit=1025");
    const data=await res.json();const list=data.results;
    const BATCH=30,results=[];
    for(let i=0;i<list.length;i+=BATCH){
      spinnerText.textContent=`Carregando... ${Math.min(i+BATCH,list.length)} / ${list.length}`;
      const batch=await Promise.all(list.slice(i,i+BATCH).map(p=>fetchBasic(p.url,p.name).catch(()=>null)));
      results.push(...batch);
    }
    allPokemon=results.filter(Boolean).sort((a,b)=>a.id-b.id);
    filtered=[...allPokemon];
    spinner.style.display="none";
    updateCounts();
    document.getElementById("results-info").textContent=`${filtered.length} Pokémons encontrados`;
    startIntro(document.getElementById("poke-grid")); // [7] anima a 1ª leva de cards
    renderPage();
    setupInfiniteScroll();                            // [1] carregamento infinito
    if(compareList.length)renderCompare();
  }catch(err){
    spinner.querySelector(".pokeball-loader")?.remove();
    spinnerText.textContent="Erro ao carregar. Verifique sua conexão e recarregue a página.";
    console.error(err);
  }
}
init();
