/* ============================================================
   translate.js — tradução automática (inglês → português) das
   descrições da Pokédex quando a PokeAPI não tem o texto em
   pt-BR/pt (comum para Pokémon de gerações mais antigas).
   Usa a MyMemory Translation API (gratuita, sem chave), com
   cache em memória para não retraduzir o mesmo texto de novo.
   ============================================================ */

const _translateCache={};

async function translateToPt(text){
  if(_translateCache[text]!==undefined)return _translateCache[text];
  try{
    const url=`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|pt-BR`;
    const res=await fetch(url);
    const data=await res.json();
    const translated=data?.responseData?.translatedText;
    if(!translated||/MYMEMORY WARNING/i.test(translated))throw new Error("Tradução indisponível");
    _translateCache[text]=translated;
    return translated;
  }catch(err){
    console.warn("Falha ao traduzir descrição:",err);
    _translateCache[text]=null;
    return null;
  }
}
