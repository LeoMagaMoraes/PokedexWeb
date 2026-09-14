/* ============================================================
   main.js — ponto de entrada: carrega os Pokémons (com cache
   persistente) e monta a página. Deve ser o ÚLTIMO script carregado.
   ============================================================ */

async function init(){
  buildSidebar();
  const spinner=document.getElementById("spinner");
  const spinnerText=document.getElementById("spinner-text");
  try{
    const res=await fetch("https://pokeapi.co/api/v2/pokemon?limit=1025");
    const data=await res.json();const list=data.results;

    const cached=loadBulkCache(list.length);
    if(cached){
      allPokemon=cached;
      cache={};allPokemon.forEach(p=>{cache[p.name]=p;});
    } else {
      const BATCH=30,results=[];
      for(let i=0;i<list.length;i+=BATCH){
        spinnerText.textContent=`Carregando... ${Math.min(i+BATCH,list.length)} / ${list.length}`;
        const batch=await Promise.all(list.slice(i,i+BATCH).map(p=>fetchBasic(p.url,p.name).catch(()=>null)));
        results.push(...batch);
      }
      allPokemon=results.filter(Boolean).sort((a,b)=>a.id-b.id);
      saveBulkCache(allPokemon,list.length);
    }

    filtered=[...allPokemon];
    spinner.style.display="none";
    updateCounts();
    document.getElementById("results-info").textContent=`${filtered.length} Pokémons encontrados`;
    startIntro(document.getElementById("poke-grid")); // [7] anima a 1ª leva de cards
    renderPage();
    setupInfiniteScroll();                            // [1] carregamento infinito
    if(compareList.length)renderCompare();
    openFromDeepLink();
  }catch(err){
    spinner.querySelector(".pokeball-loader")?.remove();
    spinnerText.textContent="Erro ao carregar. Verifique sua conexão e recarregue a página.";
    console.error(err);
  }
}

// Deep link: abrindo pokedex.html?poke=25 já abre o modal do Pokémon 25
function openFromDeepLink(){
  const idParam=new URLSearchParams(location.search).get("poke");
  if(!idParam)return;
  const p=allPokemon.find(x=>x.id===parseInt(idParam,10));
  if(p)openModal(p);
}

function openRandomPokemon(){
  if(!allPokemon.length){showToast("Aguarde o carregamento...");return;}
  openModal(allPokemon[Math.floor(Math.random()*allPokemon.length)]);
}

init();
