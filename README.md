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
- Catálogo completo (Gen I → IX) carregado em lotes com barra de progresso
- **Busca** por nome ou número
- **Filtros** por geração e por tipo, com contadores ao vivo na barra lateral
- **Carregamento infinito** (rola e carrega mais) + botão "Carregar mais" como reserva
- **Favoritos** (★) e **Capturados** (⚪) com visões dedicadas — tudo salvo no `localStorage`
- Modal de detalhes: stats com barras, habilidades, altura/peso/exp/geração,
  navegação ‹ › (e setas do teclado) e **formas & variações** (mega, gigamax, regionais)

### Comparar
- Aba própria para colocar **2 a 6 Pokémons lado a lado**
- Tabela com tipos, altura, peso, exp base, os 6 stats (com mini-barras) e total,
  destacando o melhor valor de cada linha

### Times de Batalha
- Crie vários times de até 6 Pokémons (seletor com busca)
- Cada time mostra os **tipos cobertos**
- Adicione/remova direto pelos cards ou pelo modal

### Simulador de Batalha
- Escolha 2 times e assista a uma **batalha automática**
- Cálculo por stats + **tabela de efetividade de tipos** (18×18)
- Log turno a turno animado, barras de HP e vencedor

### Interface
- Tema **claro/escuro** com transição em "ripple", lembrado entre sessões
- Barra lateral **retrátil** (modo "rail" só de ícones, expande no hover)
- **Layout responsivo** — no mobile a sidebar vira drawer e o grid se reorganiza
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
├── pokedex.html        # marcação + estilos + carrega os módulos js/
└── js/
    ├── constants.js    # cores, gerações, tipos, tabela de dano
    ├── state.js        # estado global + persistência (localStorage)
    ├── api.js          # acesso à PokeAPI (com cache)
    ├── theme.js        # tema claro/escuro
    ├── tabs.js         # navegação entre abas
    ├── sidebar.js      # filtros, contadores e modo "rail"
    ├── capture.js      # marcar como capturado
    ├── favorites.js    # favoritar + animação
    ├── modal.js        # modal de detalhes e formas/variações
    ├── teams.js        # times de batalha + seletor
    ├── compare.js      # aba Comparar
    ├── battle.js       # simulador de batalha
    ├── filters.js      # busca e aplicação de filtros
    ├── cards.js        # grade de cards + scroll infinito
    └── main.js         # ponto de entrada (carrega tudo)
```

Os scripts são carregados como `<script defer>` clássicos e compartilham o escopo
global — por isso a página funciona abrindo o arquivo direto, sem servidor local.

---

## Créditos

- Dados e sprites: [PokeAPI](https://pokeapi.co/) e [PokeAPI/sprites](https://github.com/PokeAPI/sprites)
- Fontes: [Orbitron](https://fonts.google.com/specimen/Orbitron) e [Inter](https://fonts.google.com/specimen/Inter)

Autor: **Leonardo Moraes** — 2026
