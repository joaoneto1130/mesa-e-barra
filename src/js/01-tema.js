/* ---------- tema ---------- */
const THEMES=[
  {id:"auto",t:"Automático",pv:["linear-gradient(90deg,#f3f5f7 50%,#14171a 50%)","#2f6f4e","#58b083"]},
  {id:"claro",t:"Claro",pv:["#f3f5f7","#2f6f4e","#3a6ea5"]},
  {id:"escuro",t:"Escuro",pv:["#14171a","#58b083","#6fa3d8"]},
  {id:"vermelho",t:"Vermelho",pv:["#faf4f4","#c0262d","#3a6ea5"]},
  {id:"pordosol",t:"Pôr do sol",pv:["linear-gradient(180deg,#3a1f3c,#22142b)","#ff8a4c","#ec6f9d"]},
  {id:"oceano",t:"Oceano",pv:["#eef5f8","#0f6c8c","#3f8f5c"]},
  {id:"meianoite",t:"Meia-noite",pv:["#05070a","#5eb8ff","#a593ff"]}
];
function getTheme(){try{const t=localStorage.getItem("mb-theme");return THEMES.some(x=>x.id===t)?t:"auto";}catch(e){return "auto";}}
function syncSystemBars(){
  const bg=getComputedStyle(document.body).backgroundColor;
  const meta=document.querySelector('meta[name="theme-color"]'); if(meta) meta.setAttribute("content",bg);
  const m=bg.match(/\d+(\.\d+)?/g), lum=m?(0.299*m[0]+0.587*m[1]+0.114*m[2])/255:1;
  const SB=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.SystemBars;
  if(SB&&SB.setStyle) SB.setStyle({style:lum<0.5?"DARK":"LIGHT"}).catch(()=>{});
}
function applyTheme(t){
  const r=document.documentElement;
  if(t==="auto") r.removeAttribute("data-app-theme"); else r.setAttribute("data-app-theme",t);
  requestAnimationFrame(syncSystemBars);
}
applyTheme(getTheme());
try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(getTheme()==="auto")syncSystemBars();});}catch(e){}
function themePicker(){
  const cur=getTheme();
  return '<p class="sec-t" style="margin-top:0">Aparência</p><div class="themes" role="group" aria-label="Tema">'
    +THEMES.map(x=>'<button type="button" class="th" data-theme-id="'+x.id+'" aria-pressed="'+(x.id===cur)+'"><span class="pv" style="background:'+x.pv[0]+'"><i style="background:'+x.pv[1]+'"></i><i style="background:'+x.pv[2]+'"></i></span>'+x.t+'</button>').join("")
    +'</div><p class="hint" style="margin-top:8px">O tema vale para este aparelho.</p>';
}
function bindThemePicker(){
  document.querySelectorAll("[data-theme-id]").forEach(b=>b.addEventListener("click",()=>{
    const t=b.dataset.themeId;
    try{localStorage.setItem("mb-theme",t);}catch(e){}
    applyTheme(t);
    document.querySelectorAll("[data-theme-id]").forEach(o=>o.setAttribute("aria-pressed",String(o===b)));
  }));
}

