/* ============================================================
   constants.js — dados estáticos (cores, gerações, tipos, tabela de dano)
   ============================================================ */

const TYPE_COLORS={
  normal:{bg:"#A8A878",text:"#fff"},fire:{bg:"#F08030",text:"#fff"},
  water:{bg:"#6890F0",text:"#fff"},electric:{bg:"#F8D030",text:"#444"},
  grass:{bg:"#78C850",text:"#fff"},ice:{bg:"#98D8D8",text:"#444"},
  fighting:{bg:"#C03028",text:"#fff"},poison:{bg:"#A040A0",text:"#fff"},
  ground:{bg:"#E0C068",text:"#444"},flying:{bg:"#A890F0",text:"#fff"},
  psychic:{bg:"#F85888",text:"#fff"},bug:{bg:"#A8B820",text:"#fff"},
  rock:{bg:"#B8A038",text:"#fff"},ghost:{bg:"#705898",text:"#fff"},
  dragon:{bg:"#7038F8",text:"#fff"},dark:{bg:"#705848",text:"#fff"},
  steel:{bg:"#B8B8D0",text:"#444"},fairy:{bg:"#EE99AC",text:"#444"},
};
const STAT_COLORS={
  hp:"#f87171",attack:"#fb923c","special-attack":"#a78bfa",
  defense:"#60a5fa","special-defense":"#34d399",speed:"#fbbf24",
};
const GENS=[
  {label:"Gen I — Kanto",range:[1,151]},{label:"Gen II — Johto",range:[152,251]},
  {label:"Gen III — Hoenn",range:[252,386]},{label:"Gen IV — Sinnoh",range:[387,493]},
  {label:"Gen V — Unova",range:[494,649]},{label:"Gen VI — Kalos",range:[650,721]},
  {label:"Gen VII — Alola",range:[722,809]},{label:"Gen VIII — Galar",range:[810,905]},
  {label:"Gen IX — Paldea",range:[906,1025]},
];
const TYPES=["normal","fire","water","electric","grass","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"];
// [2] Cor do "dot" de cada geração no rail retrátil
const GEN_DOTS=["#e63946","#457b9d","#06d6a0","#a78bfa","#ffd166","#ef476f","#8338ec","#3a86ff","#fb5607"];
// [11] Tabela de efetividade de tipos (só multiplicadores != 1) — atacante -> { defensor: mult }
const TYPE_CHART={
  normal:{rock:.5,ghost:0,steel:.5},
  fire:{fire:.5,water:.5,grass:2,ice:2,bug:2,rock:.5,dragon:.5,steel:2},
  water:{fire:2,water:.5,grass:.5,ground:2,rock:2,dragon:.5},
  electric:{water:2,electric:.5,grass:.5,ground:0,flying:2,dragon:.5},
  grass:{fire:.5,water:2,grass:.5,poison:.5,ground:2,flying:.5,bug:.5,rock:2,dragon:.5,steel:.5},
  ice:{fire:.5,water:.5,grass:2,ice:.5,ground:2,flying:2,dragon:2,steel:.5},
  fighting:{normal:2,ice:2,poison:.5,flying:.5,psychic:.5,bug:.5,rock:2,ghost:0,dark:2,steel:2,fairy:.5},
  poison:{grass:2,poison:.5,ground:.5,rock:.5,ghost:.5,steel:0,fairy:2},
  ground:{fire:2,electric:2,grass:.5,poison:2,flying:0,bug:.5,rock:2,steel:2},
  flying:{electric:.5,grass:2,fighting:2,bug:2,rock:.5,steel:.5},
  psychic:{fighting:2,poison:2,psychic:.5,dark:0,steel:.5},
  bug:{fire:.5,grass:2,fighting:.5,poison:.5,flying:.5,psychic:2,ghost:.5,dark:2,steel:.5,fairy:.5},
  rock:{fire:2,ice:2,fighting:.5,ground:.5,flying:2,bug:2,steel:.5},
  ghost:{normal:0,psychic:2,ghost:2,dark:.5},
  dragon:{dragon:2,steel:.5,fairy:0},
  dark:{fighting:.5,psychic:2,ghost:2,dark:.5,fairy:.5},
  steel:{fire:.5,water:.5,electric:.5,ice:2,rock:2,steel:.5,fairy:2},
  fairy:{fire:.5,fighting:2,poison:.5,dragon:2,dark:2,steel:.5},
};

// Exporta também via CommonJS para permitir uso em testes (Node/Vitest),
// sem afetar o uso normal como scripts globais no navegador.
if(typeof module!=="undefined"&&module.exports){
  module.exports={TYPE_COLORS,STAT_COLORS,GENS,TYPES,GEN_DOTS,TYPE_CHART};
}
