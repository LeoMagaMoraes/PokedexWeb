/* ============================================================
   modal.js — modal de detalhes do Pokémon: abertura, navegação
   prev/next, teclado e as formas & variações (mega, gmax, regionais)
   ============================================================ */

function openModal(p){
  currentModalPoke=p;const d=p.data;
  document.getElementById("m-num").textContent=`#${String(p.id).padStart(3,"0")}`;
  document.getElementById("m-name").textContent=p.name;
  const img=document.getElementById("m-img");img.src=p.img||sprite(p.id);img.alt=p.name;
  document.getElementById("m-types").innerHTML=p.types.map(t=>`<span class="type-badge" style="${ts(t)};padding:4px 16px;font-size:11px">${t}</span>`).join("");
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
  // carregar formas em background
  loadForms(p);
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

/* ── Formas & variações ── */
const formsCache={};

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

async function loadForms(p){
  const sec=document.getElementById("m-forms-section");
  const wrap=document.getElementById("m-forms");
  sec.style.display="none";
  wrap.innerHTML="";

  const baseName=p.name.split("-")[0];
  const key=baseName;

  try{
    // Busca species para pegar as varieties (formas base + regionais)
    let varieties=[];
    if(formsCache[key]){
      varieties=formsCache[key];
    } else {
      // species url a partir do data já carregado
      const speciesUrl=p.data.species?.url;
      if(!speciesUrl)return;
      const sr=await fetch(speciesUrl);
      const sd=await sr.json();
      varieties=sd.varieties||[];
      formsCache[key]=varieties;
    }

    // Busca também as formas do pokémon (para mega/gmax que vêm via /pokemon-form/)
    const formUrls=p.data.forms||[];

    // Monta lista de variantes: varieties + formas do próprio pokémon (não duplicar)
    // Carrega dados de cada variety
    const allForms=[];

    for(const v of varieties){
      try{
        const r=await fetch(v.pokemon.url);
        const d=await r.json();
        const artImg=d.sprites?.other?.["official-artwork"]?.front_default||d.sprites?.front_default;
        const formSprite=d.sprites?.front_default;
        allForms.push({
          name:d.name,
          img:artImg||formSprite,
          types:d.types.map(t=>t.type.name),
          isDefault:v.is_default,
        });
      } catch{/* skip */}
    }

    // Se só tem a forma base, sem interesse
    if(allForms.length<=1)return;

    // Renderiza
    wrap.innerHTML="";
    allForms.forEach((f,idx)=>{
      const chip=document.createElement("div");
      chip.className="form-chip"+(f.isDefault?" active":"");
      const tag=formTag(f.name);
      const label=prettyFormName(f.name,baseName);
      chip.innerHTML=`
        <img src="${f.img||sprite(p.id)}" alt="${f.name}" onerror="this.src='${sprite(p.id)}'"/>
        ${tag?`<span class="form-chip-tag ${tag.cls}">${tag.label}</span>`:""}
        <span class="form-chip-label">${label}</span>`;
      chip.onclick=()=>switchForm(f,chip,p);
      wrap.appendChild(chip);
    });

    sec.style.display="";
  } catch(err){
    console.warn("Erro ao carregar formas:",err);
  }
}

function switchForm(form,chip,basePoke){
  // Atualiza imagem e nome e tipos no modal para a forma selecionada
  document.getElementById("m-img").src=form.img||sprite(basePoke.id);
  document.getElementById("m-name").textContent=form.isDefault?basePoke.name:form.name.replace(/-/g," ");
  document.getElementById("m-types").innerHTML=form.types.map(t=>`<span class="type-badge" style="${ts(t)};padding:4px 16px;font-size:11px">${t}</span>`).join("");
  document.querySelectorAll(".form-chip").forEach(c=>c.classList.remove("active"));
  chip.classList.add("active");
}
