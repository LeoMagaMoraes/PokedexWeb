/* ============================================================
   pure.js — funções puras e testáveis, sem tocar no DOM.
   Rodam tanto no navegador (expostas como globais, como antes)
   quanto no Node/Vitest (via module.exports), lendo os dados de
   constants.js nos dois ambientes.
   ============================================================ */
(function(){
  // No navegador, TYPE_CHART/GENS (declarados com const em constants.js)
  // são acessíveis como identificadores globais "soltos" — mas NÃO como
  // propriedades de window (const/let não viram propriedades do objeto
  // global). Por isso os recebemos como parâmetros em vez de ler via
  // window.TYPE_CHART/window.GENS.
  function makeApi(TYPE_CHART,GENS){
    function genOf(id){ return GENS.find(g=>id>=g.range[0]&&id<=g.range[1]); }
    function genLabel(id){ const g=genOf(id); return g?g.label.split("—")[0].trim():""; }

    // Multiplicador de dano de um tipo atacante contra os tipos defensores
    function typeMult(atkType,defTypes){
      let m=1;
      const row=TYPE_CHART[atkType]||{};
      defTypes.forEach(dt=>{ if(row[dt]!==undefined) m*=row[dt]; });
      return m;
    }

    // Tabela de efetividade (fraquezas/resistências/imunidades) de um conjunto de tipos defensores
    function typeEffectiveness(defTypes){
      const out={};
      Object.keys(TYPE_CHART).forEach(t=>{ out[t]=typeMult(t,defTypes); });
      return out;
    }

    // Dentre os tipos do atacante, o de maior efetividade contra o defensor (simula "melhor golpe")
    function bestAttackType(atkTypes,defTypes){
      let bestType=atkTypes[0],bestMult=typeMult(atkTypes[0],defTypes);
      for(let i=1;i<atkTypes.length;i++){
        const m=typeMult(atkTypes[i],defTypes);
        if(m>bestMult){bestMult=m;bestType=atkTypes[i];}
      }
      return {type:bestType,mult:bestMult};
    }

    function formTag(name){
      const n=name.toLowerCase();
      if(n.includes("mega"))    return{label:"Mega",   cls:"mega"};
      if(n.includes("gmax")||n.includes("gigantamax")) return{label:"G-Max",cls:"gmax"};
      if(n.includes("alola"))   return{label:"Alolan", cls:"alolan"};
      if(n.includes("galar"))   return{label:"Galarian",cls:"galarian"};
      if(n.includes("hisui"))   return{label:"Hisuian",cls:"hisuian"};
      if(n.includes("paldea"))  return{label:"Paldean",cls:"paldean"};
      if(n.includes("totem")||n.includes("origin")||n.includes("sky")||n.includes("therian")||
         n.includes("pirouette")||n.includes("resolute")||n.includes("black")||n.includes("white")||
         n.includes("ash")||n.includes("blade")||n.includes("dusk")||n.includes("dawn")||
         n.includes("10")||n.includes("complete")||n.includes("ultra")||n.includes("crowned")||
         n.includes("eternamax")||n.includes("hero")||n.includes("terastal")||n.includes("roaming"))
        return{label:"Forma",cls:"regional"};
      return null;
    }

    function prettyFormName(name,baseName){
      let n=name.replace(baseName+"-","").replace(/-/g," ").trim();
      if(!n||n===baseName)return"Base";
      return n.charAt(0).toUpperCase()+n.slice(1);
    }

    // Filtra por múltiplos tipos simultâneos com lógica E (precisa ter todos os selecionados)
    function filterPokemonByTypesAnd(list,typesSet){
      if(!typesSet||typesSet.size===0)return list;
      const types=[...typesSet];
      return list.filter(p=>types.every(t=>p.types.includes(t)));
    }

    function statTotal(p){
      return (p.data&&p.data.stats)?p.data.stats.reduce((a,s)=>a+s.base_stat,0):0;
    }

    function sortPokemonList(list,key){
      const arr=[...list];
      if(key==="name") arr.sort((a,b)=>a.name.localeCompare(b.name));
      else if(key==="stats-desc") arr.sort((a,b)=>statTotal(b)-statTotal(a));
      else if(key==="stats-asc") arr.sort((a,b)=>statTotal(a)-statTotal(b));
      else arr.sort((a,b)=>a.id-b.id); // "number" (padrão)
      return arr;
    }

    return {genOf,genLabel,typeMult,typeEffectiveness,bestAttackType,formTag,prettyFormName,filterPokemonByTypesAnd,sortPokemonList,statTotal};
  }

  if(typeof module!=="undefined"&&module.exports){
    const consts=require("./constants.js");
    module.exports=makeApi(consts.TYPE_CHART,consts.GENS);
  } else {
    // eslint-disable-next-line no-undef -- TYPE_CHART/GENS vêm de constants.js, carregado antes
    const api=makeApi(TYPE_CHART,GENS);
    Object.assign(window,api); // mantém compatibilidade: genOf(), typeMult() etc continuam globais
    window.PokedexPure=api;
  }
})();
