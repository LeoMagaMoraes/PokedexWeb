/* ============================================================
   api.js — acesso à PokeAPI (cache em memória + cache
   persistente em localStorage, com TTL de 7 dias)
   ============================================================ */

const BULK_CACHE_KEY="poke-bulk-cache-v2";
const BULK_CACHE_TTL=7*24*60*60*1000; // 7 dias

// Mantém só os campos realmente usados pela UI — reduz memória e
// permite guardar a lista inteira em localStorage sem estourar a cota.
function trimPokemonData(d){
  return {
    height:d.height,
    weight:d.weight,
    base_experience:d.base_experience,
    abilities:d.abilities,
    stats:d.stats,
    species:{url:d.species?.url},
    cries:d.cries,
  };
}

async function fetchBasic(url,name){
  if(cache[name])return cache[name];
  const res=await fetch(url);const d=await res.json();
  const p={id:d.id,name:d.name,types:d.types.map(t=>t.type.name),img:d.sprites.other["official-artwork"]?.front_default||d.sprites.front_default,data:trimPokemonData(d)};
  cache[name]=p;return p;
}

function loadBulkCache(expectedCount){
  try{
    const raw=localStorage.getItem(BULK_CACHE_KEY);
    if(!raw)return null;
    const parsed=JSON.parse(raw);
    if(!parsed||!Array.isArray(parsed.list))return null;
    if(parsed.count!==expectedCount)return null;
    if(Date.now()-parsed.timestamp>BULK_CACHE_TTL)return null;
    return parsed.list;
  }catch(e){return null;}
}
function saveBulkCache(list,count){
  try{
    localStorage.setItem(BULK_CACHE_KEY,JSON.stringify({count,timestamp:Date.now(),list}));
  }catch(e){ /* localStorage indisponível/cheio: segue sem cache persistente */ }
}
