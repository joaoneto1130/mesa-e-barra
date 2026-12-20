/* ---------- progressão de cargas: histórico por exercício e sugestão da próxima carga ---------- */
// Cada registro do dia guarda exData: {chave do exercício: {n: nome, sets: [{reps, kg}, ...]}}.
// Só séries registradas no modo treino entram aqui; marcar a série na ficha não informa carga nem repetições.
function exKey(n){return String(n||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
// Faixa de repetições: "8–10" -> [8,10], "15" -> [15,15], "10 cada perna" -> [10,10]; tempo ("45 s", "20 min") -> null.
function parseRange(r){
  const t=String(r||"").replace(/[–—]/g,"-");
  if(/\d\s*(s|seg|min)\b/i.test(t)) return null;
  const m=t.match(/(\d+)\s*-\s*(\d+)/);
  if(m) return [Math.min(+m[1],+m[2]),Math.max(+m[1],+m[2])];
  const n=t.match(/(\d+)/);
  return n?[+n[1],+n[1]]:null;
}
// Carga planejada em kg: barra (kg total) ou o número do campo de carga ("18 kg cada", "55 kg").
function planKg(e){
  if(e.bar&&e.kg>0) return e.kg;
  const m=String(e.load||"").replace(",",".").match(/(\d+(?:\.\d+)?)\s*kg/i);
  return m?parseFloat(m[1]):null;
}
function kgStep(e,kg){if(e.bar)return kg>=60?5:2.5;if(/cada/i.test(e.load||""))return 2;return kg>=40?5:2.5;}
function roundKg(kg,e){const st=e.bar?2.5:/cada/i.test(e.load||"")?1:2.5;return Math.max(e.bar?20:0,Math.round(kg/st)*st);}
function maxKg(sets){return sets.reduce((m,s)=>Math.max(m,num(s&&s.kg)||0),0);}
function setsVolume(sets){return sets.reduce((v,s)=>v+(s?(num(s.reps)||0)*(num(s.kg)||0):0),0);}
// Sessões anteriores do exercício, da mais antiga para a mais recente.
function exHistory(name,logs){
  const k=exKey(name);
  return logs.filter(l=>l&&l.exData&&l.exData[k]&&(l.exData[k].sets||[]).some(Boolean))
    .map(l=>({date:l.date,sets:l.exData[k].sets.filter(Boolean)}));
}
function lastSession(e,logs,beforeDate){const h=exHistory(e.n,logs.filter(l=>l.date<beforeDate));return h.length?h[h.length-1]:null;}
// Progressão dupla: fez o topo da faixa em todas as séries, sobe a carga; senão, mantém e busca mais repetições.
function suggestNext(e,last){
  const range=parseRange(e.r);
  if(!range||e.cardio||!last||!last.sets.length) return null;
  const sets=last.sets, kg=maxKg(sets), reps=sets.map(s=>num(s.reps)||0);
  const allTop=sets.length>=e.s&&reps.every(r=>r>=range[1]);
  if(kg>0){
    if(allTop){const nk=roundKg(kg+kgStep(e,kg),e);return {kg:nk,reps:range[0],up:true,why:"Você fez "+range[1]+" repetições em todas as séries com "+fmt(kg)+" kg. Hoje, suba para "+fmt(nk)+" kg."};}
    return {kg,reps:Math.min(range[1],Math.max(range[0],Math.min(...reps)+1)),up:false,why:"Mantenha "+fmt(kg)+" kg e busque "+range[1]+" repetições em todas as séries."};
  }
  if(allTop) return {kg:null,reps:range[1]+2,up:true,why:"Você fez "+range[1]+" em todas as séries. Hoje, tente "+(range[1]+2)+"."};
  return null;
}
// Evolução por exercício (maior carga de cada dia), para a aba Progresso.
function loadEvolution(logs){
  const by={};
  logs.forEach(l=>{if(!l||!l.exData)return;Object.keys(l.exData).forEach(k=>{const d=l.exData[k],kg=maxKg((d.sets||[]).filter(Boolean));if(kg>0)(by[k]=by[k]||{name:d.n||k,pts:[]}).pts.push({date:l.date,kg});});});
  return Object.values(by).map(x=>{const a=x.pts[0].kg,b=x.pts[x.pts.length-1].kg;return {name:x.name,first:a,last:b,sessions:x.pts.length,delta:Math.round((b-a)*100)/100};})
    .sort((a,b)=>b.delta-a.delta||b.sessions-a.sessions);
}
// Resumo curto das últimas sessões, para o assistente progredir as cargas.
function recentLoads(logs){
  const by={};
  logs.forEach(l=>{if(!l||!l.exData)return;Object.keys(l.exData).forEach(k=>{const d=l.exData[k],sets=(d.sets||[]).filter(Boolean);if(!sets.length)return;
    (by[k]=by[k]||{n:d.n||k,s:[]}).s.push(l.date.slice(8,10)+"/"+l.date.slice(5,7)+": "+sets.map(x=>(num(x.kg)?fmt(num(x.kg))+" kg × ":"")+(num(x.reps)||0)).join(", "));});});
  const out={}; Object.values(by).slice(0,14).forEach(x=>{out[x.n]=x.s.slice(-3);});
  return out;
}

