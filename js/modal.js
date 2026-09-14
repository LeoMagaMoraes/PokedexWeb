/* ============================================================
   modal.js — modal de detalhes do Pokémon: abertura, navegação
   prev/next, teclado, fraquezas, evolução, descrição, som do
   grito e as formas & variações (mega, gmax, regionais)
   ============================================================ */

function openModal(p){
  currentModalPoke=p;const d=p.data;
  document.getElementById("m-num").textContent=`#${String(p.id).padStart(3,"0")}`;
  document.getElementById("m-name").textContent=p.name;
  const img=document.getElementById("m-img");img.src=p.img||sprite(p.id);img.alt=p.name;
  document.getElementById("m-types").innerHTML=renderTypeBadges(p.types,";padding:4px 16px;font-size:11px");
  document.getElementById("m-height").textContent=`${(d.height/10).toFixed(1)} m`;
  document.getElementById("m-weight").textContent=`${(d.weight/10).toFixed(1)} kg`;
  document.getElementById("m-exp").textContent=d.base_experience||"—";
  document.getElementById("m-gen").textContent=genLabel(p.id)||"—";
  document.getElementById("m-abilities").innerHTML=d.abilities.map(a=>`<span class="abt">${a.ability.name.replace(/-/g," ")}</span>`).join("");
  document.getElementById("m-stats").innerHTML=d.stats.map(s=>{
    const col=STAT_COLORS[s.stat.name]||"#888";
    const pct=Math.min(100,Math.round((s.base_stat/255)*100));
    return`<div class="stat-row"><span class="stat-name">${s.stat.name.replace(/-/g," ")}</span><span class="stat-val">${s.base_stat}</span><div class="stat-bar"><div class="stat-fill" style="width:${pct}%;background:${col}"></div></div></div>`;
  }).join("");
  renderWeaknesses(p.types);

  const cryBtn=document.getElementById("m-cry-btn");
  cryBtn.style.display=d.cries?.latest?"":"none";

  document.getElementById("m-forms-section").style.display="none";
  const fb=document.getElementById("m-forms-body");
  const fc=document.getElementById("forms-chevron");
  const ft=document.getElementById("forms-toggle");
  fb.classList.remove("open");
  fc.classList.remove("open");
  ft.setAttribute("aria-expanded","false");
  updateModalFavBtn();updateModalTeamBtn();updateModalCaptureBtn();
  updateModalNav(p);
  document.getElementById("modal-overlay").classList.add("open");
  // carregar formas, descrição e evolução em background
  loadDetails(p);
}

// ── Fraquezas / Resistências ──
function renderWeaknesses(types){
  const eff=typeEffectiveness(types);
  const entries=Object.entries(eff).filter(([,m])=>m!==1).sort((a,b)=>b[1]-a[1]);
  const el=document.getElementById("m-weaknesses");
  if(!entries.length){el.innerHTML='<span class="weak-none">Sem fraquezas ou resistências notáveis.</span>';return;}
  el.innerHTML=entries.map(([t,m])=>{
    const c=TYPE_COLORS[t]||{bg:"#888",text:"#fff"};
    const label=m===0?"Imune":m>=4?"×4":m>1?"×2":m<=0.25?"×¼":"×½";
    return`<span class="weak-chip" style="background:${c.bg};color:${c.text}">${t} <span class="wc-mult">${label}</span></span>`;
  }).join("");
}

// ── Som do grito ──
function playCry(){
  if(!currentModalPoke)return;
  const url=currentModalPoke.data.cries?.latest;
  if(!url){showToast("Som não disponível para este Pokémon.");return;}
  new Audio(url).play().catch(()=>{});
}

function updateModalNav(p){
  const list=allPokemon;
  const idx=list.findIndex(x=>x.id===p.id);
  const prevP=idx>0?list[idx-1]:null;
  const nextP=idx<list.length-1?list[idx+1]:null;
  const prevBtn=document.getElementById("m-prev");
  const nextBtn=document.getElementById("m-next");
  if(prevP){
    prevBtn.style.display="flex";
    document.getElementById("m-prev-num").textContent=`#${String(prevP.id).padStart(3,"0")}`;
    document.getElementById("m-prev-name").textContent=prevP.name;
  } else { prevBtn.style.display="none"; }
  if(nextP){
    nextBtn.style.display="flex";
    document.getElementById("m-next-num").textContent=`#${String(nextP.id).padStart(3,"0")}`;
    document.getElementById("m-next-name").textContent=nextP.name;
  } else { nextBtn.style.display="none"; }
}

/* ── Toggle formas retráteis ── */
function toggleForms(){
  const body=document.getElementById("m-forms-body");
  const chevron=document.getElementById("forms-chevron");
  const btn=document.getElementById("forms-toggle");
  const isOpen=body.classList.contains("open");
  body.classList.toggle("open",!isOpen);
  chevron.classList.toggle("open",!isOpen);
  btn.setAttribute("aria-expanded",String(!isOpen));
}

function navigateModal(dir){
  if(!currentModalPoke)return;
  const list=allPokemon;
  const idx=list.findIndex(x=>x.id===currentModalPoke.id);
  const target=list[idx+dir];
  if(target) openModal(target);
}
function closeModal(e){
  if(e===null||e.target===document.getElementById("modal-overlay")){
    document.getElementById("modal-overlay").classList.remove("open");
    currentModalPoke=null;
  }
}
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){closeModal(null);closePicker(null);closeBattle(null);}
  if(document.getElementById("modal-overlay").classList.contains("open")){
    if(e.key==="ArrowLeft")  navigateModal(-1);
    if(e.key==="ArrowRight") navigateModal(1);
  }
});

/* ── Espécie: formas & variações, descrição e cadeia evolutiva ──
   Um único fetch de /pokemon-species/ alimenta as três seções,
   com cache por nome-base para não refazer a requisição ao reabrir. */
const speciesCache={};
const evoChainCache={};

async function loadDetails(p){
  const sec=document.getElementById("m-forms-section");
  const wrap=document.getElementById("m-forms");
  sec.style.display="none";wrap.innerHTML="";
  document.getElementById("m-desc-title").style.display="none";
  document.getElementById("m-desc").style.display="none";
  document.getElementById("m-evo-title").style.display="none";
  document.getElementById("m-evo").style.display="none";

  const baseName=p.name.split("-")[0];
  try{
    let sd=speciesCache[baseName];
    if(!sd){
      const speciesUrl=p.data.species?.url;
      if(!speciesUrl)return;
      const sr=await fetch(speciesUrl);
      sd=await sr.json();
      speciesCache[baseName]=sd;
    }
    if(currentModalPoke!==p)return; // usuário já navegou para outro pokémon

    renderFlavorText(sd,p);
    await renderEvolution(sd,p);
    if(currentModalPoke!==p)return;
    await renderForms(sd,p,baseName);
  }catch(err){
    console.warn("Erro ao carregar detalhes:",err);
  }
}

function cleanFlavorText(text){
  return text.replace(/[\n\f\r]/g," ").replace(/\s+/g," ").trim();
}

// Usa a descrição em pt-BR/pt da PokeAPI quando existir; senão, mostra o
// texto em inglês imediatamente e o substitui por uma tradução automática
// assim que ela chegar (ver js/translate.js).
async function renderFlavorText(sd,p){
  const entries=sd.flavor_text_entries||[];
  const ptEntry=entries.find(e=>e.language.name==="pt-br")||entries.find(e=>e.language.name==="pt");
  const enEntry=entries.find(e=>e.language.name==="en");
  const titleEl=document.getElementById("m-desc-title");
  const descEl=document.getElementById("m-desc");

  if(ptEntry){
    titleEl.style.display="";
    descEl.style.display="";
    descEl.textContent=cleanFlavorText(ptEntry.flavor_text);
    return;
  }
  if(!enEntry)return;

  const enText=cleanFlavorText(enEntry.flavor_text);
  titleEl.style.display="";
  descEl.style.display="";
  descEl.textContent=enText; // mostra em inglês enquanto a tradução carrega

  const translated=await translateToPt(enText);
  if(currentModalPoke!==p)return; // usuário já navegou para outro pokémon
  if(translated)descEl.textContent=translated;
}

async function renderEvolution(sd,p){
  const url=sd.evolution_chain?.url;
  if(!url)return;
  let chain=evoChainCache[url];
  if(!chain){
    const r=await fetch(url);
    const cd=await r.json();
    chain=cd.chain;
    evoChainCache[url]=chain;
  }
  if(currentModalPoke!==p)return;

  const stages=[];
  (function walk(node,cond){
    stages.push({name:node.species.name,cond});
    (node.evolves_to||[]).forEach(next=>{
      const detail=(next.evolution_details||[])[0];
      let c="";
      if(detail){
        if(detail.min_level)c=`Nv. ${detail.min_level}`;
        else if(detail.item)c=detail.item.name.replace(/-/g," ");
        else if(detail.trigger?.name==="trade")c="Troca";
        else if(detail.min_happiness)c="Amizade";
        else c=(detail.trigger?.name||"").replace(/-/g," ");
      }
      walk(next,c);
    });
  })(chain,"");

  if(stages.length<=1)return;
  const baseName=p.name.split("-")[0];
  const wrap=document.getElementById("m-evo");
  document.getElementById("m-evo-title").style.display="";
  wrap.style.display="";
  wrap.innerHTML=stages.map((s,i)=>{
    const target=allPokemon.find(x=>x.name===s.name);
    const img=target?(target.img||sprite(target.id)):"";
    const isCurrent=s.name===baseName;
    const arrow=i>0?`<span class="evo-arrow">→${s.cond?`<div class="evo-cond">${s.cond}</div>`:""}</span>`:"";
    return arrow+`<div class="evo-stage${isCurrent?" current":""}" data-target-id="${target?target.id:""}">
        <img src="${img}" alt="${s.name}" onerror="this.style.visibility='hidden'"/>
        <span>${s.name.replace(/-/g," ")}</span>
      </div>`;
  }).join("");
  wrap.querySelectorAll(".evo-stage[data-target-id]").forEach(el=>{
    const id=+el.getAttribute("data-target-id");
    if(!id)return;
    el.style.cursor="pointer";
    el.addEventListener("click",()=>{
      const target=allPokemon.find(x=>x.id===id);
      if(target)openModal(target);
    });
  });
}

function formTagAndLabel(name,baseName){
  return {tag:formTag(name),label:prettyFormName(name,baseName)};
}

async function renderForms(sd,p,baseName){
  const sec=document.getElementById("m-forms-section");
  const wrap=document.getElementById("m-forms");
  const key=baseName;
  const cacheEntry=speciesCache[`${key}__forms`];
  let allForms;
  if(cacheEntry){
    allForms=cacheEntry;
  }else{
    const varieties=sd.varieties||[];
    allForms=[];
    for(const v of varieties){
      try{
        const r=await fetch(v.pokemon.url);
        const d=await r.json();
        const artImg=d.sprites?.other?.["official-artwork"]?.front_default||d.sprites?.front_default;
        allForms.push({name:d.name,img:artImg,types:d.types.map(t=>t.type.name),isDefault:v.is_default});
      }catch{/* skip */}
    }
    speciesCache[`${key}__forms`]=allForms;
  }
  if(currentModalPoke!==p)return;
  if(allForms.length<=1)return;

  wrap.innerHTML="";
  allForms.forEach(f=>{
    const chip=document.createElement("div");
    chip.className="form-chip"+(f.isDefault?" active":"");
    const {tag,label}=formTagAndLabel(f.name,baseName);
    chip.innerHTML=`
      <img src="${f.img||sprite(p.id)}" alt="${f.name}" onerror="this.src='${sprite(p.id)}'"/>
      ${tag?`<span class="form-chip-tag ${tag.cls}">${tag.label}</span>`:""}
      <span class="form-chip-label">${label}</span>`;
    chip.onclick=()=>switchForm(f,chip,p);
    wrap.appendChild(chip);
  });
  sec.style.display="";
}

function switchForm(form,chip,basePoke){
  document.getElementById("m-img").src=form.img||sprite(basePoke.id);
  document.getElementById("m-name").textContent=form.isDefault?basePoke.name:form.name.replace(/-/g," ");
  document.getElementById("m-types").innerHTML=renderTypeBadges(form.types,";padding:4px 16px;font-size:11px");
  renderWeaknesses(form.types);
  document.querySelectorAll(".form-chip").forEach(c=>c.classList.remove("active"));
  chip.classList.add("active");
}
