const { describe, it, expect } = require("vitest");
const {
  genOf, genLabel, typeMult, typeEffectiveness, bestAttackType,
  formTag, prettyFormName, filterPokemonByTypesAnd, sortPokemonList,
} = require("../js/pure.js");

describe("genOf / genLabel", () => {
  it("identifica a geração pelo id nacional", () => {
    expect(genOf(1).label).toMatch(/Kanto/);
    expect(genOf(151).label).toMatch(/Kanto/);
    expect(genOf(152).label).toMatch(/Johto/);
    expect(genOf(1025).label).toMatch(/Paldea/);
  });
  it("retorna undefined para ids fora do intervalo conhecido", () => {
    expect(genOf(99999)).toBeUndefined();
  });
  it("genLabel devolve só o rótulo curto, sem a região", () => {
    expect(genLabel(1)).toBe("Gen I");
  });
});

describe("typeMult / typeEffectiveness", () => {
  it("dobra o dano quando super efetivo", () => {
    expect(typeMult("water", ["fire"])).toBe(2);
  });
  it("multiplica quando o defensor tem dois tipos afetados", () => {
    // água é 2x contra fogo e 2x contra terra → 4x contra fogo/terra
    expect(typeMult("water", ["fire", "ground"])).toBe(4);
  });
  it("retorna 0 para imunidades", () => {
    expect(typeMult("normal", ["ghost"])).toBe(0);
  });
  it("typeEffectiveness cobre todos os tipos da tabela", () => {
    const eff = typeEffectiveness(["fire"]);
    expect(eff.water).toBe(2);
    expect(eff.grass).toBe(0.5);
    expect(eff.normal).toBe(1);
  });
});

describe("bestAttackType", () => {
  it("escolhe o tipo mais efetivo dentre os do atacante", () => {
    // atacante água/voador contra defensor terra: água é 2x, voador é 1x
    const {type, mult} = bestAttackType(["water","flying"], ["ground"]);
    expect(type).toBe("water");
    expect(mult).toBe(2);
  });
  it("usa o único tipo quando o atacante é mono-tipo", () => {
    const {type, mult} = bestAttackType(["fire"], ["grass"]);
    expect(type).toBe("fire");
    expect(mult).toBe(2);
  });
});

describe("formTag / prettyFormName", () => {
  it("reconhece formas mega e regionais", () => {
    expect(formTag("charizard-mega-x").cls).toBe("mega");
    expect(formTag("raichu-alola").cls).toBe("alolan");
    expect(formTag("pikachu")).toBeNull();
  });
  it("formata o nome da variante removendo o nome base", () => {
    expect(prettyFormName("charizard-mega-x", "charizard")).toBe("Mega x");
    expect(prettyFormName("pikachu", "pikachu")).toBe("Base");
  });
});

describe("filterPokemonByTypesAnd", () => {
  const list = [
    {id:1, types:["water"]},
    {id:2, types:["water","flying"]},
    {id:3, types:["fire"]},
  ];
  it("sem tipos selecionados, devolve a lista inteira", () => {
    expect(filterPokemonByTypesAnd(list, new Set())).toHaveLength(3);
  });
  it("exige TODOS os tipos selecionados (lógica E)", () => {
    const result = filterPokemonByTypesAnd(list, new Set(["water","flying"]));
    expect(result.map(p=>p.id)).toEqual([2]);
  });
});

describe("sortPokemonList", () => {
  const list = [
    {id:3, name:"charmander", data:{stats:[{base_stat:10}]}},
    {id:1, name:"bulbasaur", data:{stats:[{base_stat:30}]}},
    {id:2, name:"squirtle", data:{stats:[{base_stat:20}]}},
  ];
  it("ordena por número por padrão", () => {
    expect(sortPokemonList(list,"number").map(p=>p.id)).toEqual([1,2,3]);
  });
  it("ordena por nome (A-Z)", () => {
    expect(sortPokemonList(list,"name").map(p=>p.name)).toEqual(["bulbasaur","charmander","squirtle"]);
  });
  it("ordena por stats totais decrescente", () => {
    expect(sortPokemonList(list,"stats-desc").map(p=>p.id)).toEqual([1,2,3]);
  });
  it("não modifica a lista original", () => {
    const copy = [...list];
    sortPokemonList(list, "name");
    expect(list).toEqual(copy);
  });
});
