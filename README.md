# Pokédex Web

Uma Pokédex interativa feita com **HTML, CSS e JavaScript puro** (sem frameworks),
consumindo a [PokeAPI](https://pokeapi.co/). Lista os 1025 Pokémons, com filtros,
busca, favoritos, captura, formas alternativas, montagem de times e simulador de batalha.

🔗 **Acesse online:** https://leomagamoraes.github.io/PokedexWeb/

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![PokeAPI](https://img.shields.io/badge/PokeAPI-2C3E50)

---

## Funcionalidades

### Pokédex
- Catálogo completo (Gen I → IX) carregado em lotes com barra de progresso,
  com **cache local (7 dias)** para recargas quase instantâneas
- **Busca ao vivo** por nome ou número (com debounce) + tecla Enter
- **Ordenação** por número, nome (A-Z) ou stats totais
- **Filtros** por geração e por **múltiplos tipos ao mesmo tempo** (lógica E),
  com contadores ao vivo na barra lateral
- **Carregamento infinito** (rola e carrega mais) + botão "Carregar mais" como reserva
- **Favoritos** (★) e **Capturados** (⚪) com visões dedicadas — tudo salvo no `localStorage`
- **Pokémon aleatório** com um clique
- **Deep link**: `pokedex.html?poke=25` já abre o modal daquele Pokémon
- **Exportar/importar backup** (favoritos, capturados, times, comparação) como `.json`
- Cards acessíveis por teclado (Tab + Enter/Espaço abre o modal)
- Modal de detalhes: stats com barras, habilidades, altura/peso/exp/geração,
  **fraquezas & resistências**, **descrição** (em pt-BR quando a PokeAPI já
  tem; senão traduzida automaticamente do inglês) e **cadeia evolutiva**
  (clicável), **som do grito**, navegação ‹ › (e setas do teclado) e
  **formas & variações** (mega, gigamax, regionais)

### Comparar
- Aba própria para colocar **2 a 6 Pokémons lado a lado**
- Tabela com tipos, **fraquezas**, altura, peso, exp base, os 6 stats
  (com mini-barras) e total, destacando o melhor valor de cada linha

### Times de Batalha
- Crie vários times de até 6 Pokémons (seletor com busca)
- Cada time mostra os **tipos cobertos** (ofensivo) e as
  **fraquezas compartilhadas** por 2+ membros (defensivo)
- Adicione/remova direto pelos cards ou pelo modal

### Simulador de Batalha
- Escolha 2 times e assista a uma **batalha automática**
- Cálculo por stats + **tabela de efetividade de tipos** (18×18),
  considerando o melhor dos dois tipos do atacante contra o defensor
- Log turno a turno animado, barras de HP e vencedor

### Interface
- Tema **claro/escuro** com transição em "ripple", lembrado entre sessões
- Barra lateral **retrátil** (modo "rail" só de ícones, expande no hover)
- **Layout responsivo** — no mobile a sidebar vira drawer e o grid se reorganiza
- Diálogos e notificações customizados (sem `alert`/`confirm` nativos do navegador)
- Animações: loading (pokébola), abertura de modal, hover dos cards,
  entrada da página em cascata e "pop" ao favoritar

---

## Como rodar

O projeto é 100% estático — **não precisa de build nem servidor**.

- **Online:** acesse https://leomagamoraes.github.io/PokedexWeb/
- **Local:** clone o repositório e abra `pokedex.html` (ou `index.html`) no navegador

```bash
git clone https://github.com/LeoMagaMoraes/PokedexWeb.git
cd PokedexWeb
# abra pokedex.html no navegador
```

> É necessário estar online: os dados vêm da PokeAPI em tempo de execução.

---

## Estrutura

```
PokedexWeb/
├── index.html          # redireciona para pokedex.html (entrada do GitHub Pages)
├── pokedex.html        # marcação + carrega css/style.css e os módulos js/
├── css/
│   └── style.css       # estilos (extraído do antigo <style> inline)
├── tests/
│   └── pure.test.js    # testes (Vitest) das funções puras de js/pure.js
└── js/
    ├── constants.js    # cores, gerações, tipos, tabela de dano
    ├── pure.js         # funções puras/testáveis (tipo, geração, filtro, ordenação)
    ├── state.js        # estado global + persistência (localStorage)
    ├── render.js       # helpers de renderização compartilhados (badges de tipo)
    ├── api.js          # acesso à PokeAPI + cache persistente (localStorage, 7 dias)
    ├── translate.js    # tradução automática (en→pt) das descrições sem pt-BR na PokeAPI
    ├── dialog.js        # diálogos/toasts customizados (substituem alert/confirm)
    ├── theme.js        # tema claro/escuro
    ├── tabs.js         # navegação entre abas
    ├── sidebar.js      # filtros (geração + multi-tipo), contadores e modo "rail"
    ├── capture.js      # marcar como capturado
    ├── favorites.js    # favoritar + animação
    ├── importExport.js # exportar/importar backup em .json
    ├── modal.js        # modal de detalhes, fraquezas, evolução, formas/variações
    ├── teams.js        # times de batalha + cobertura ofensiva/defensiva
    ├── compare.js      # aba Comparar
    ├── battle.js       # simulador de batalha
    ├── filters.js      # busca ao vivo, filtros e ordenação
    ├── cards.js        # grade de cards + scroll infinito (acessível por teclado)
    └── main.js         # ponto de entrada (carrega tudo, cache, deep link)
```

Os scripts são carregados como `<script defer>` clássicos e compartilham o escopo
global — por isso a página funciona abrindo o arquivo direto, sem servidor local.

---

## Testes e lint

`js/pure.js` concentra as funções sem efeitos colaterais (tipo, geração, filtros,
ordenação) e é o único ponto com testes automatizados, via [Vitest](https://vitest.dev/).

```bash
npm install
npm test        # roda os testes uma vez
npm run test:watch
npm run lint     # ESLint sobre js/
```

> Esses comandos são só para desenvolvimento (testes/lint) — não são necessários
> para rodar o site em si, que continua 100% estático.

---

## Créditos

- Dados e sprites: [PokeAPI](https://pokeapi.co/) e [PokeAPI/sprites](https://github.com/PokeAPI/sprites)
- Fontes: [Orbitron](https://fonts.google.com/specimen/Orbitron) e [Inter](https://fonts.google.com/specimen/Inter)

Autor: **Leonardo Moraes** — 2026
