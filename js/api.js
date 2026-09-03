/* ============================================================
   api.js — acesso à PokeAPI (com cache em memória)
   ============================================================ */

async function fetchBasic(url,name){
  if(cache[name])return cache[name];
  const res=await fetch(url);const d=await res.json();
  const p={id:d.id,name:d.name,types:d.types.map(t=>t.type.name),img:d.sprites.other["official-artwork"]?.front_default||d.sprites.front_default,data:d};
  cache[name]=p;return p;
}
