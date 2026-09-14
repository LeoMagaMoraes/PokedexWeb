/* ============================================================
   compare.js — [9] aba "Comparar": escolher 2+ Pokémons e ver
   stats / tipos lado a lado, destacando o melhor de cada linha
   ============================================================ */

function openComparePicker(){
  if(compareList.length>=6){showToast("Máximo de 6 Pokémons na comparação.");return;}
  pickerMode="compare";
  document.getElementById("picker-search").value="";
  renderPickerList("");
  document.getElementById("picker-overlay").classList.add("open");
}
function addToCompare(id){
  if(!compareList.includes(id))compareList.push(id);
  saveCompare();
  renderCompare();
}
function removeFromCompare(id){
  compareList=compareList.filter(x=>x!==id);
  saveCompare();
  renderCompare();
}
function clearCompare(){compareList=[];saveCompare();renderCompare();}

function renderCompare(){
  const slots=document.getElementById("compare-slots");
  const out=document.getElementById("compare-output");
  const empty=document.getElementById("empty-compare");
  slots.innerHTML="";

  const mons=compareList.map(id=>allPokemon.find(p=>p.id===id)).filter(Boolean);
  mons.forEach(p=>{
    const el=document.createElement("div");
    el.className="compare-slot filled";
    el.innerHTML=`
      <img src="${p.img||sprite(p.id)}" alt="${p.name}"/>
      <div class="compare-slot-name">${p.name}</div>
      <button class="compare-slot-remove" onclick="event.stopPropagation();removeFromCompare(${p.id})" title="Remover">✕</button>`;
    el.onclick=()=>openModal(p);
    slots.appendChild(el);
  });
  if(mons.length<6){
    const add=document.createElement("div");
    add.className="compare-slot";
    add.innerHTML=`<span class="compare-slot-empty">＋</span>`;
    add.onclick=openComparePicker;
    slots.appendChild(add);
  }

  if(mons.length<2){out.innerHTML="";empty.style.display="block";return;}
  empty.style.display="none";

  const KEYS=["hp","attack","defense","special-attack","special-defense","speed"];
  const stat=(p,k)=>{const s=p.data.stats.find(s=>s.stat.name===k);return s?s.base_stat:0;};
  const total=p=>KEYS.reduce((a,k)=>a+stat(p,k),0);
  const rows=[];

  rows.push(`<tr><td class="row-label">Tipo</td>${mons.map(p=>
    `<td>${renderTypeBadges(p.types)}</td>`).join("")}</tr>`);
  rows.push(`<tr><td class="row-label">Fraquezas</td>${mons.map(p=>{
    const weak=Object.entries(typeEffectiveness(p.types)).filter(([,m])=>m>1).map(([t])=>t);
    return `<td>${weak.length?renderTypeBadges(weak):"—"}</td>`;
  }).join("")}</tr>`);
  rows.push(`<tr><td class="row-label">Altura</td>${mons.map(p=>`<td>${(p.data.height/10).toFixed(1)} m</td>`).join("")}</tr>`);
  rows.push(`<tr><td class="row-label">Peso</td>${mons.map(p=>`<td>${(p.data.weight/10).toFixed(1)} kg</td>`).join("")}</tr>`);

  const exps=mons.map(p=>p.data.base_experience||0);
  const bestExp=Math.max(...exps);
  rows.push(`<tr><td class="row-label">Exp base</td>${mons.map((p,i)=>
    `<td class="${exps[i]===bestExp&&exps[i]>0?"best":""}">${exps[i]||"—"}</td>`).join("")}</tr>`);

  KEYS.forEach(k=>{
    const vals=mons.map(p=>stat(p,k));
    const best=Math.max(...vals);
    const col=STAT_COLORS[k]||"#888";
    rows.push(`<tr><td class="row-label">${k.replace(/-/g," ")}</td>${mons.map((p,i)=>
      `<td class="${vals[i]===best?"best":""}">${vals[i]}
        <div class="compare-mini-bar"><div class="compare-mini-fill" style="width:${Math.min(100,vals[i]/255*100)}%;background:${col}"></div></div>
      </td>`).join("")}</tr>`);
  });

  const totals=mons.map(total);
  const bestTotal=Math.max(...totals);
  rows.push(`<tr><td class="row-label">Total</td>${mons.map((p,i)=>
    `<td class="${totals[i]===bestTotal?"best":""}"><strong>${totals[i]}</strong></td>`).join("")}</tr>`);

  out.innerHTML=`<div style="overflow-x:auto"><table class="compare-table">
    <thead><tr><th></th>${mons.map(p=>
      `<th><img src="${p.img||sprite(p.id)}" alt="" style="width:46px;height:46px;image-rendering:pixelated"><br>#${String(p.id).padStart(3,"0")}<br>${p.name}</th>`).join("")}</tr></thead>
    <tbody>${rows.join("")}</tbody></table></div>`;
}
