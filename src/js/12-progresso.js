/* ---------- progresso ---------- */
function drawChart(pts,goal,weeks){
  const W=360,H=200,L=34,R=10,T=14,B=26;
  const vals=pts.map(p=>p[1]).concat(goal?[goal]:[]);
  let lo=Math.floor(Math.min(...vals)-1), hi=Math.ceil(Math.max(...vals)+1);
  if(hi-lo<4) hi=lo+4;
  const step=(hi-lo)<=8?2:Math.ceil((hi-lo)/4);
  const x=w=>L+(w-1)*(W-L-R)/(weeks-1), y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
  let g="";
  for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step){g+='<line class="c-grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text class="c-lbl" x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end">'+v+'</text>';}
  [...new Set([1,Math.round(weeks/3),Math.round(weeks*2/3),weeks])].forEach(w=>{g+='<text class="c-lbl" x="'+x(w)+'" y="'+(H-6)+'" text-anchor="middle">sem '+w+'</text>';});
  let hitW=null, rate=0;
  if(goal){
    g+='<line class="c-goal" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(goal)+'" y2="'+y(goal)+'"/><text class="c-lbl" x="'+(W-R)+'" y="'+(y(goal)-6)+'" text-anchor="end">meta</text>';
    if(pts.length>=2){
      const f=pts[0], l=pts[pts.length-1];
      rate=(l[1]-f[1])/Math.max(0.1,l[0]-f[0]);
      if(rate!==0&&(goal-l[1])/rate>0){
        hitW=l[0]+(goal-l[1])/rate;
        const endW=Math.min(hitW,weeks), endV=l[1]+rate*(endW-l[0]);
        g+='<line class="c-proj" x1="'+x(l[0])+'" y1="'+y(l[1])+'" x2="'+x(endW)+'" y2="'+y(endV)+'"/>';
        const mw=(l[0]+endW)/2, mv=l[1]+rate*(mw-l[0]);
        if(endW-l[0]>2) g+='<text class="c-acc" x="'+(x(mw)+4)+'" y="'+(y(mv)-10)+'">ritmo atual</text>';
      }
    }
  }
  if(pts.length>1) g+='<polyline class="c-line" points="'+pts.map(p=>x(p[0])+","+y(p[1])).join(" ")+'"/>';
  pts.forEach((p,i)=>{g+=i===pts.length-1?'<circle class="c-dot-end" cx="'+x(p[0])+'" cy="'+y(p[1])+'" r="5"/>':'<circle class="c-dot" cx="'+x(p[0])+'" cy="'+y(p[1])+'" r="3.5"/>';});
  const l=pts[pts.length-1], right=x(l[0])>W-80;
  g+='<text class="c-ink" x="'+(x(l[0])+(right?-10:10))+'" y="'+(y(l[1])-8)+'"'+(right?' text-anchor="end"':'')+'>'+fmtL(l[1])+' kg</text>';
  return {svg:'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Peso ao longo das semanas, último registro '+fmtL(l[1])+' kg">'+g+'</svg>',hitW,rate};
}
function renderProgress(){
  const goal=S.example?74:num(S.plan.profile.goalWeight)||null;
  let pts;
  if(S.example) pts=EXAMPLE_WEIGHTS;
  else pts=S.plan.weighIns.map(w=>[Math.max(1,daysBetween(S.plan.profile.startDate,w.date)/7+1),w.kg]);
  $("chartSub").textContent=goal?"meta "+fmtL(goal)+" kg":"";
  if(!pts.length){
    $("chart").innerHTML='<div class="empty">Registre seu peso para ver a curva aqui.</div>';
    $("chartNote").textContent="Pese-se em jejum, sempre no mesmo horário.";
  }else{
    const weeks=Math.max(12,Math.ceil(pts[pts.length-1][0]));
    const ch=drawChart(pts,goal,weeks);
    $("chart").innerHTML=ch.svg;
    $("chartNote").textContent=ch.hitW?"No ritmo atual, de "+fmtL(Math.abs(Math.round(ch.rate*10)/10))+" kg por semana, você chega a "+fmtL(goal)+" kg perto da semana "+Math.round(ch.hitW)+".":pts.length<2?"Com dois registros ou mais, o app mostra o ritmo e a previsão.":"Média semanal, pesagem em jejum.";
  }
  renderAdherence(); renderLoads(); renderMeasures(); renderWeekly();
}
function renderAdherence(){
  const startMon=addDays(NOW,-todayIdx-14);
  const rows=[["Dieta","diet"],["Treino","lift"],["Água","water"]];
  let html='<div class="wks wk-labels"><span>há 2 semanas</span><span>semana passada</span><span>esta semana</span></div><span></span>';
  rows.forEach(([name,kind])=>{
    let ok=0,tot=0,cells="";
    for(let i=0;i<21;i++){
      const date=iso(addDays(startMon,i)), di=i%7;
      let c;
      if(date===todayISO) c="today";
      else if(date>todayISO) c="future";
      else if(S.example){
        const plan=kind!=="lift"||[0,1,2,4,5].includes(di), miss={diet:[5,12],lift:[11],water:[3,8,13]}[kind];
        if(!plan) c="off"; else {tot++; if(miss.includes(i)) c="miss"; else {c="ok";ok++;}}
      }else if(date<S.plan.profile.startDate) c="off";
      else{
        const l=S.hist[date];
        const planned=kind!=="lift"||(l?l.plannedLift:!!planKey(di));
        if(!planned) c="off";
        else{
          tot++;
          const good=l&&(kind==="diet"?l.kcalDone>=0.8*(l.metaKcal||S.plan.meta.kcal):kind==="lift"?l.setsTotal>0&&l.setsDoneCount>=l.setsTotal*0.5:l.waterOk);
          if(good){c="ok";ok++;} else c="miss";
        }
      }
      if(di===0) cells+=(i?'</div>':'')+'<div class="wk">';
      cells+='<i class="'+c+'"></i>';
    }
    cells+='</div>';
    html+='<span class="name">'+name+'</span><div class="wks" role="img" aria-label="'+name+': '+ok+' de '+tot+' dias cumpridos">'+cells+'</div><span class="val">'+ok+' / '+tot+'</span>';
  });
  $("adh").innerHTML=html;
}
function renderLoads(){
  if(S.example){
    $("loadsTitle").textContent="Cargas que subiram";
    $("loads").innerHTML=[["Supino reto","50 kg → 57,5 kg","+15%"],["Agachamento livre","70 kg → 80 kg","+14%"],["Remada curvada","45 kg → 50 kg","+11%"]].map(r=>'<li><div><div class="t">'+r[0]+'</div><div class="d">'+r[1]+'</div></div><span class="pill">'+r[2]+'</span></li>').join("");
    return;
  }
  const evo=loadEvolution(histLogs());
  if(evo.length){
    $("loadsTitle").textContent="Evolução das cargas";
    $("loads").innerHTML=evo.slice(0,8).map(r=>'<li><div><div class="t">'+esc(r.name)+'</div><div class="d">'+(r.sessions>1?fmt(r.first)+' → '+fmt(r.last)+' kg em '+r.sessions+' treinos':fmt(r.last)+' kg no primeiro registro')+'</div></div><span class="pill'+(r.delta<0?' warn':'')+'">'+(r.delta>0?'+':'')+fmt(r.delta)+' kg</span></li>').join("");
    return;
  }
  $("loadsTitle").textContent="Cargas atuais";
  const rows=[];
  Object.values(S.plan.sessions).forEach(s=>s.ex.forEach(e=>{if(!e.cardio&&(e.bar||e.load)&&!rows.some(r=>r[0]===e.n))rows.push([e.n,e.bar?fmt(e.kg)+" kg":e.load,s.name]);}));
  $("loads").innerHTML=rows.slice(0,8).map(r=>'<li><div><div class="t">'+esc(r[0])+'</div><div class="d">'+esc(r[2])+'</div></div><span class="pill">'+esc(r[1])+'</span></li>').join("")||'<li class="empty">Sem exercícios com carga no plano.</li>';
}

