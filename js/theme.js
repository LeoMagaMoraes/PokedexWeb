/* ============================================================
   theme.js — alternância de tema claro/escuro com efeito "ripple"
   ============================================================ */

function toggleTheme(){
  const html=document.documentElement;
  const isDark=html.getAttribute("data-theme")==="dark";
  const next=isDark?"light":"dark";
  const rippleColor=isDark?"#f0f0f8":"#0f0f1a";
  const btn=document.getElementById("theme-btn");
  const rect=btn.getBoundingClientRect();
  const cx=rect.left+rect.width/2, cy=rect.top+rect.height/2;
  const maxR=Math.hypot(Math.max(cx,window.innerWidth-cx),Math.max(cy,window.innerHeight-cy))*2;
  const el=document.getElementById("theme-ripple");
  el.style.cssText=`width:${maxR}px;height:${maxR}px;left:${cx-maxR/2}px;top:${cy-maxR/2}px;background:${rippleColor};transform:scale(0);opacity:1;transition:transform .55s cubic-bezier(.4,0,.2,1),opacity .4s ease .3s;`;
  el.getBoundingClientRect();
  el.style.transform="scale(1)";
  setTimeout(()=>{html.setAttribute("data-theme",next);btn.textContent=next==="light"?"🌞":"🌙";localStorage.setItem("poke-theme",next);},280);
  setTimeout(()=>{el.style.opacity="0";},500);
  setTimeout(()=>{el.style.transform="scale(0)";el.style.opacity="1";},900);
}
(function(){
  const t=localStorage.getItem("poke-theme");
  if(t){
    document.documentElement.setAttribute("data-theme",t);
    document.addEventListener("DOMContentLoaded",()=>{document.getElementById("theme-btn").textContent=t==="light"?"🌞":"🌙";});
  }
})();
