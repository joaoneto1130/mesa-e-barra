/* ---------- recursos opcionais ---------- */
function ytId(u){const m=String(u||"").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([A-Za-z0-9_-]{11})/);return m?m[1]:null;}
function media(e,i){
  let h="";
  if(S.plan.features.videos){
    const id=ytId(e.video);
    if(id&&!IN_CLAUDE&&!window.MB_BUILD){
      h+='<div class="media-row"><button class="mini" type="button" data-vid="'+i+'" aria-expanded="false">'+icon("play")+'Ver execução</button></div><div class="vid '+(/shorts\//.test(e.video)?'tall':'wide')+'" id="vid-'+i+'" hidden data-src="https://www.youtube-nocookie.com/embed/'+id+'?rel=0&amp;playsinline=1"></div>';
    }else{
      const href=id?"https://www.youtube.com/watch?v="+id:(e.video||"https://www.youtube.com/results?search_query="+encodeURIComponent((e.videoQuery||e.n+" execução")+" shorts"));
      h+='<div class="media-row"><a class="mini" href="'+esc(href)+'" target="_blank" rel="noopener">'+icon("play")+(e.video?"Ver vídeo":"Ver vídeos de execução")+'</a></div>';
    }
  }
  if(S.plan.features.tips&&e.tips) h+='<details class="tip"><summary>Dicas de execução</summary><p>'+esc(e.tips)+'</p></details>';
  return h;
}
function bindVideos(box){
  box.querySelectorAll("[data-vid]").forEach(b=>b.addEventListener("click",()=>{
    const v=$("vid-"+b.dataset.vid), open=v.hidden;
    v.hidden=!open; b.setAttribute("aria-expanded",String(open)); b.innerHTML=open?icon("x")+"Fechar vídeo":icon("play")+"Ver execução";
    if(open){const f=document.createElement("iframe");f.src=v.dataset.src;f.title="Vídeo de execução";f.allow="accelerometer; encrypted-media; gyroscope; picture-in-picture";f.allowFullscreen=true;f.loading="lazy";v.appendChild(f);}
    else v.innerHTML="";
  }));
}
function renderHabits(){
  const box=$("habitsCard");
  if(!S.plan.features.habits){box.innerHTML="";return;}
  const done=S.log.habitsDone||[], n=S.plan.habits.filter(h=>done.includes(h.id)).length;
  box.innerHTML='<div class="card"><h2>Hábitos <span class="sub">'+n+' de '+S.plan.habits.length+'</span></h2><ul class="hab">'
    +S.plan.habits.map(h=>'<li><label><input type="checkbox" data-hab="'+esc(h.id)+'"'+(done.includes(h.id)?' checked':'')+'><span>'+esc(h.t)+'</span></label>'+(editing?'<button class="mini" type="button" data-hab-del="'+esc(h.id)+'" aria-label="Remover '+esc(h.t)+'">'+icon("x")+'</button>':'')+'</li>').join("")+'</ul>'
    +(S.plan.habits.length?'':'<p class="note">Sem hábitos. Toque em Editar para adicionar.</p>')
    +(editing?'<div class="frow" style="grid-template-columns:minmax(0,1fr) auto;margin-top:10px"><input class="inp" id="habNew" placeholder="Novo hábito" aria-label="Novo hábito"><button class="btn small" type="button" data-act="addHabit">Adicionar</button></div>':'')+'</div>';
  box.querySelectorAll("[data-hab]").forEach(c=>c.addEventListener("change",()=>{const set=new Set(S.log.habitsDone||[]);c.checked?set.add(c.dataset.hab):set.delete(c.dataset.hab);S.log.habitsDone=[...set];saveLog();renderHabits();}));
  box.querySelectorAll("[data-hab-del]").forEach(b=>b.addEventListener("click",()=>{S.plan.habits=S.plan.habits.filter(h=>h.id!==b.dataset.habDel);savePlan();renderHabits();}));
}
let journalT=null;
function renderJournal(){
  const box=$("journalCard");
  if(!S.plan.features.journal){box.innerHTML="";return;}
  const en=S.log.energy||0;
  box.innerHTML='<div class="card"><h2>Como foi o dia <span class="sub">energia de 1 a 5</span></h2><div class="energy">'
    +[1,2,3,4,5].map(n=>'<button type="button" data-en="'+n+'" aria-pressed="'+(en===n)+'" aria-label="Energia '+n+'">'+n+'</button>').join("")
    +'</div><textarea class="inp" id="journalTxt" placeholder="Dormi mal, o treino rendeu, fome à noite…" aria-label="Anotações do dia">'+esc(S.log.journal||"")+'</textarea><p class="note" style="margin-top:6px">O assistente lê isto para ajustar o plano.</p></div>';
  box.querySelectorAll("[data-en]").forEach(b=>b.addEventListener("click",()=>{const n=+b.dataset.en;S.log.energy=S.log.energy===n?0:n;saveLog();box.querySelectorAll("[data-en]").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.en===S.log.energy)));}));
  $("journalTxt").addEventListener("input",e=>{S.log.journal=str(e.target.value,1000);clearTimeout(journalT);journalT=setTimeout(saveLog,600);});
}
const MEASURES=[["waist","Cintura"],["hip","Quadril"],["arm","Braço"],["thigh","Coxa"]];
function renderMeasures(){
  const box=$("measureCard");
  if(!S.plan.features.measurements){box.innerHTML="";return;}
  const ms=S.plan.measurements, last=ms[ms.length-1], first=ms[0];
  let body;
  if(!last) body='<div class="empty">Registre suas medidas para acompanhar além do peso.</div>';
  else body='<div class="mgrid">'+MEASURES.map(([k,l])=>{const v=last[k], d=first!==last&&first[k]&&v?Math.round((v-first[k])*10)/10:null;return '<div><span class="d">'+l+'</span><b>'+(v?fmtL(v)+' cm':'—')+'</b>'+(d!==null?'<span class="d">'+(d>0?'+':'')+fmtL(d)+' cm desde o início</span>':'')+'</div>';}).join("")+'</div><p class="note" style="margin-top:8px">Último registro: '+esc(last.date.split("-").reverse().join("/"))+'</p>';
  box.innerHTML='<div class="card"><h2>Medidas</h2>'+body+'<button class="btn soft block" type="button" data-act="measure">Registrar medidas</button></div>';
}
function measureSheet(){
  const last=S.plan.measurements[S.plan.measurements.length-1]||{};
  openSheet("Registrar medidas",'<div class="frow">'+MEASURES.map(([k,l])=>'<label class="field"><span>'+l+' (cm)</span><input class="inp" type="number" inputmode="decimal" step="0.5" id="m-'+k+'" value="'+esc(last[k]||"")+'"></label>').join("")+'</div><p class="hint">Meça com fita, de manhã, sempre no mesmo ponto: cintura na altura do umbigo, braço e coxa no meio.</p>'+(S.example?'<p class="hint">No exemplo, nada é salvo.</p>':''),
    '<button class="btn" type="button" id="m-save">Salvar</button>',
    ()=>{$("m-save").onclick=()=>{const e={date:todayISO};MEASURES.forEach(([k])=>{const v=num(val("m-"+k));e[k]=v>0?Math.round(v*10)/10:"";});S.plan.measurements=S.plan.measurements.filter(x=>x.date!==todayISO).concat([e]);savePlan();closeSheet();renderProgress();toast("Medidas salvas");};});
}
let weeklyBusy=false;
function renderWeekly(){
  const box=$("weeklyCard");
  if(!S.plan.features.weekly){box.innerHTML="";return;}
  const w=S.plan.weekly;
  box.innerHTML='<div class="card"><h2>Resumo da semana'+(w?' <span class="sub">'+esc(w.date.split("-").reverse().join("/"))+'</span>':'')+'</h2>'
    +(weeklyBusy?'<p class="note">Lendo sua semana… pode levar até um minuto.</p>':w?'<p style="margin:0;white-space:pre-wrap;font-size:14px">'+esc(w.text)+'</p>':'<p class="note">O assistente lê os últimos 7 dias e escreve o que foi bem, o que faltou e um ajuste para a próxima semana.</p>')
    +(agentReady()?'<button class="btn soft block" type="button" data-act="weekly"'+(weeklyBusy?' disabled':'')+'>'+(w?'Gerar de novo':'Gerar resumo')+'</button>':'<p class="note" style="margin-top:8px">Ligue o assistente em Configurações para gerar o resumo.</p>')+'</div>';
}
async function genWeekly(){
  if(weeklyBusy||!agentReady()) return;
  weeklyBusy=true; renderWeekly();
  const days=[];
  for(let i=6;i>=0;i--){const d=iso(addDays(NOW,-i)), l=d===todayISO?S.log:S.hist[d];days.push({data:d,kcal:l?l.kcalDone||0:null,series:l?(l.setsDoneCount||0)+" de "+(l.setsTotal||0):null,aguaOk:l?!!l.waterOk:null,energia:l&&l.energy||null,diario:l&&l.journal||""});}
  const ctx={perfil:S.plan.profile,metas:S.plan.meta,dias:days,pesos:S.plan.weighIns.slice(-6),medidas:S.plan.measurements.slice(-3)};
  try{
    const r=await aiJSON("Você é o assistente de dieta e treino do app Mesa e Barra. Escreva em português do Brasil, tom direto e gentil, até 6 frases: o que foi bem, o que faltou e UM ajuste concreto para a próxima semana. Dias com valor null não têm registro: não invente dados. Não dê diagnóstico. Responda só com JSON {\"text\":\"...\"}.\n\nDADOS (JSON):\n"+JSON.stringify(ctx),[{role:"user",content:"Escreva o resumo da minha semana."}],{tier:"full"});
    if(r&&typeof r.text==="string"&&r.text.trim()){S.plan.weekly={date:todayISO,text:str(r.text,2000)};savePlan();}
    else toast("O resumo veio vazio. Tente de novo.");
  }catch(e){toast(ERR_COPY[e&&e.code]||"Não deu para gerar o resumo agora.");}
  weeklyBusy=false; renderWeekly();
}
function addFeatureRequest(t){t=str(t,200);if(!t)return;S.plan.featureRequests=(S.plan.featureRequests||[]).concat([{date:todayISO,text:t}]).slice(-30);savePlan();}

