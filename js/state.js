/* ============================================================
   state.js — estado global compartilhado + persistência (localStorage)
   ============================================================ */

let allPokemon=[],filtered=[],cache={};
let page=0,activeGen=null,searchVal="",showFavs=false,showCaught=false,currentModalPoke=null;
let activeTypes=new Set(); // filtro de tipo — múltipla seleção, lógica E
let sortKey="number";      // "number" | "name" | "stats-desc" | "stats-asc"
const PER=20;
const favorites=new Set(JSON.parse(localStorage.getItem("poke-favs")||"[]"));

// Times: [{id, name, members:[pokeId|null x6]}]
let teams=JSON.parse(localStorage.getItem("poke-teams")||"[]");
let pickerTarget={teamId:null,slotIdx:null};
let pickerMode="team"; // "team" | "compare"

// [9] Lista de comparação (ids de pokémon)
let compareList=JSON.parse(localStorage.getItem("poke-compare")||"[]");
function saveCompare(){localStorage.setItem("poke-compare",JSON.stringify(compareList));}

function saveFavs(){localStorage.setItem("poke-favs",JSON.stringify([...favorites]));}
function saveTeams(){localStorage.setItem("poke-teams",JSON.stringify(teams));}
function ts(t){const c=TYPE_COLORS[t]||{bg:"#888",text:"#fff"};return`background:${c.bg};color:${c.text};`;}
function sprite(id){return`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;}

const captured=new Set(JSON.parse(localStorage.getItem("poke-captured")||"[]"));
function saveCaptured(){localStorage.setItem("poke-captured",JSON.stringify([...captured]));}
