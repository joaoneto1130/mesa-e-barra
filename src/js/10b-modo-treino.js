/* ---------- modo treino: um exercício por vez, com a carga e as repetições de cada série ---------- */
let wmIdx=0, wmClockT=null, wmSummary=false, wmSwipe=null;
function wmCur(e,i){const done=S.log.sets[i]||[];for(let j=0;j<e.s;j++)if(!done[j])return j;return -1;}
function openWorkout(){
  const s=todaySession();
  if(!s){toast("Hoje é dia de descanso.");return;}
  if(!S.log.workout) S.log.workout={start:Date.now()};
  wmSummary=!!S.log.workout.end;
  const i=s.ex.findIndex((e,j)=>wmCur(e,j)>=0);
  wmIdx=i<0?0:i;
  saveLog();
  $("toast").hidden=true;
  $("wm").hidden=false; renderWorkout();
  clearInterval(wmClockT); wmClockT=setInterval(wmClock,15000); wmClock();
  updateWakeLock();
  if(!$("timer").hidden) tickRest();
}
function closeWorkout(){$("wm").hidden=true;clearInterval(wmClockT);updateWakeLock();renderTodayLift();renderAgenda();renderTreino();}
function wmClock(){
  const w=S.log.workout; if(!w||!w.start) return;
  const m=Math.max(w.end?1:0,Math.round(((w.end||Date.now())-w.start)/60000));
  $("wmClock").textContent=(m>=60?Math.floor(m/60)+" h "+(m%60)+" min":m+" min")+(w.end?", concluído":"");
}
function wmStepSize(e,kind){return kind==="r"?1:(e.bar?2.5:/cada/i.test(e.load||"")?1:2.5);}
function wmVal(kind,v){
  if(v===null||v===undefined||v===""||(typeof v==="number"&&!Number.isFinite(v))) return "";
  return kind==="r"?String(Math.round(num(v))):String(Math.round(num(v)*100)/100).replace(".",",");
}
function wmStepper(kind,j,v,unit,locked){
  return '<span class="wstep"><button type="button" class="wbtn" data-step="'+kind+'" data-j="'+j+'" data-d="-1" aria-label="Diminuir '+unit+'"'+(locked?' disabled':'')+'>'+icon("minus")+'</button>'
    +'<input class="winp" id="w'+kind+j+'" type="text" inputmode="decimal" value="'+wmVal(kind,v)+'" aria-label="'+(kind==="r"?"Repetições":"Carga em kg")+' da série '+(j+1)+'"'+(locked?' readonly':'')+'><span class="wunit">'+unit+'</span>'
    +'<button type="button" class="wbtn" data-step="'+kind+'" data-j="'+j+'" data-d="1" aria-label="Aumentar '+unit+'"'+(locked?' disabled':'')+'>'+icon("plus")+'</button></span>';
}
function renderWorkout(dir){
  const s=todaySession(); if(!s){closeWorkout();return;}
  const c=setsCount(s,S.log.sets), body=$("wmBody");
  $("wmName").textContent=s.name; $("wmCount").textContent=c.done+"/"+c.total; $("wmBar").style.width=pct(c.done,c.total);
  body.classList.remove("slide-l","slide-r");
  if(dir){void body.offsetWidth;body.classList.add(dir>0?"slide-l":"slide-r");}
  $("wmPrev").hidden=wmSummary; $("wmNext").hidden=wmSummary;
  if(wmSummary){renderWorkoutSummary(s);return;}
  wmIdx=Math.min(wmIdx,s.ex.length-1);
  const e=s.ex[wmIdx], k=exKey(e.n), done=S.log.sets[wmIdx]||[], data=(((S.log.exData||{})[k])||{}).sets||[];
  const last=lastSession(e,histLogs(),todayISO), sug=suggestNext(e,last);
  const range=parseRange(e.r), kgPlan=planKg(e), useReps=!e.cardio&&!!range, useKg=!e.cardio&&(kgPlan!==null||!!(last&&maxKg(last.sets)>0));
  const cur=wmCur(e,wmIdx);
  const carry=data.filter(Boolean).slice(-1)[0]; // última série feita nesta sessão: as próximas repetem a carga e as repetições
  let rows="";
  for(let j=0;j<e.s;j++){
    const d=data[j], isDone=!!done[j], prev=last&&last.sets[j];
    const reps=d?d.reps:carry&&carry.reps!=null?carry.reps:(sug&&sug.reps!=null?sug.reps:(prev&&prev.reps)||(range?range[1]:null));
    const kg=d?d.kg:carry&&carry.kg!=null?carry.kg:(sug&&sug.kg!=null?sug.kg:(prev&&num(prev.kg))||kgPlan);
    rows+='<li class="wset'+(isDone?' done':'')+(j===cur?' cur':'')+'"><span class="wn">'+(j+1)+'</span>'
      +(useReps?wmStepper("r",j,reps,"reps",isDone):'<span class="wfix">'+esc(e.r||"Feito")+'</span>')
      +(useKg?wmStepper("k",j,kg,"kg",isDone):'')
      +'<button type="button" class="wchk" data-chk="'+j+'" aria-pressed="'+isDone+'" aria-label="'+(isDone?"Desfazer série ":"Concluir série ")+(j+1)+'">'+icon("check")+'</button></li>';
  }
  const pk=(carry&&num(carry.kg))||(sug&&sug.kg)||e.kg;
  let plate="";
  if(e.bar&&pk>20){const p=plateSvg(pk);plate='<div class="plate-row">'+p.svg+'<p>'+esc(p.text)+'</p></div>';}
  const nx=s.ex[wmIdx+1];
  body.innerHTML='<p class="wpos">Exercício '+(wmIdx+1)+' de '+s.ex.length+'</p><h1 class="wh">'+esc(e.n)+'</h1><p class="note">'+esc(exLine(e))+'</p>'
    +(sug?'<div class="wsug">'+icon(sug.up?"trend":"target")+'<span>'+esc(sug.why)+'</span></div>':'')
    +(last?'<p class="note" style="margin-top:6px">Última vez, em '+last.date.slice(8,10)+'/'+last.date.slice(5,7)+': '+esc(last.sets.map(x=>(num(x.kg)?fmt(num(x.kg))+" kg × ":"")+(num(x.reps)||0)).join(", "))+'</p>':'')
    +plate+media(e,"w"+wmIdx)
    +'<ul class="wsets">'+rows+'</ul>'
    +(nx?'<div class="wnext">Próximo: <b>'+esc(nx.n)+'</b><br>'+esc(exLine(nx))+'</div>':'<div class="wnext">Este é o último exercício.</div>');
  bindVideos(body);
  $("wmPrev").disabled=wmIdx===0; $("wmNext").disabled=wmIdx>=s.ex.length-1;
  $("wmDone").textContent=cur>=0?"Concluir série "+(cur+1):wmIdx<s.ex.length-1?"Próximo exercício":"Finalizar treino";
}
function wmComplete(j){
  const s=todaySession(), e=s.ex[wmIdx], k=exKey(e.n), ri=$("wr"+j), ki=$("wk"+j);
  const reps=ri?Math.max(0,Math.round(num(ri.value,0))):null, kg=ki&&ki.value.trim()!==""?num(ki.value,NaN):NaN;
  S.log.exData=S.log.exData||{};
  const d=S.log.exData[k]||(S.log.exData[k]={n:e.n,sets:[]});
  d.n=e.n; d.sets[j]={reps,kg:Number.isFinite(kg)?Math.round(kg*100)/100:null};
  for(let x=0;x<d.sets.length;x++) if(d.sets[x]===undefined) d.sets[x]=null;
  (S.log.sets[wmIdx]||(S.log.sets[wmIdx]=[]))[j]=true;
  tap(); saveLog();
  const c=setsCount(s,S.log.sets);
  if(c.done===c.total){finishWorkout();return;}
  const r=parseRest(e.rest);
  if(r>0&&trainCfg.autoRest) startRest(r,e.n);
  renderWorkout();
}
function wmUndo(j){
  const s=todaySession(), e=s.ex[wmIdx], k=exKey(e.n);
  (S.log.sets[wmIdx]||[])[j]=false;
  if(S.log.exData&&S.log.exData[k]&&S.log.exData[k].sets) S.log.exData[k].sets[j]=null;
  if(S.log.workout&&S.log.workout.end){delete S.log.workout.end;wmSummary=false;}
  saveLog(); renderWorkout();
}
function finishWorkout(){
  S.log.workout=S.log.workout||{start:Date.now()};
  S.log.workout.end=Date.now();
  stopRest(); saveLog(); wmSummary=true; buzz(300); renderWorkout(); wmClock();
}
function renderWorkoutSummary(s){
  const w=S.log.workout||{}, c=setsCount(s,S.log.sets), mins=Math.max(1,Math.round(((w.end||Date.now())-(w.start||Date.now()))/60000));
  const before=histLogs().filter(l=>l.date<todayISO), prs=[];
  let vol=0;
  Object.values(S.log.exData||{}).forEach(d=>{
    const sets=(d.sets||[]).filter(Boolean), kg=maxKg(sets);
    vol+=setsVolume(sets);
    if(kg>0){const prev=exHistory(d.n,before).reduce((m,h)=>Math.max(m,maxKg(h.sets)),0);if(prev>0&&kg>prev)prs.push([d.n,kg,prev]);}
  });
  $("wmBody").innerHTML='<div class="wsum">'+icon("trophy","big")+'<h1 class="wh">Treino concluído</h1><p class="note" style="margin:0">'+esc(s.name)+'</p>'
    +'<div class="wstats"><div><b>'+mins+' min</b><span>duração</span></div><div><b>'+c.done+'/'+c.total+'</b><span>séries</span></div><div><b>'+fmt(Math.round(vol))+' kg</b><span>volume levantado</span></div><div><b>'+prs.length+'</b><span>'+(prs.length===1?"recorde":"recordes")+'</span></div></div>'
    +(prs.length?'<ul class="sumlist">'+prs.map(p=>'<li><span>'+esc(p[0])+'</span><b>'+fmt(p[1])+' kg (antes '+fmt(p[2])+')</b></li>').join("")+'</ul>':'')
    +(vol===0?'<p class="hint">Registre a carga e as repetições de cada série para ver o volume e os recordes.</p>':'')+'</div>';
  $("wmDone").textContent="Fechar"; $("wmRest").hidden=true;
}
function wmRestTick(left){
  if($("wm").hidden) return;
  const box=$("wmRest");
  if(left<0||$("timer").hidden||wmSummary){box.hidden=true;return;}
  box.hidden=false;
  $("wmRestVal").textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
  $("wmRestLbl").textContent=left>0?"Descanso"+(restLabel?": "+restLabel:""):"Descanso acabou. Próxima série!";
}
$("wmClose").addEventListener("click",closeWorkout);
$("wmPrev").addEventListener("click",()=>{if(wmIdx>0){wmIdx--;renderWorkout(-1);}});
$("wmNext").addEventListener("click",()=>{const s=todaySession();if(s&&wmIdx<s.ex.length-1){wmIdx++;renderWorkout(1);}});
$("wmDone").addEventListener("click",()=>{
  if(wmSummary){closeWorkout();return;}
  const s=todaySession(); if(!s) return;
  const e=s.ex[wmIdx], cur=wmCur(e,wmIdx);
  if(cur>=0) wmComplete(cur);
  else if(wmIdx<s.ex.length-1){wmIdx++;renderWorkout(1);}
  else finishWorkout();
});
$("wmRestAdd").addEventListener("click",()=>$("timerAdd").click());
$("wmRestSkip").addEventListener("click",()=>$("timerSkip").click());
$("wmBody").addEventListener("click",ev=>{
  const st=ev.target.closest("[data-step]");
  if(st){
    const e=todaySession().ex[wmIdx], kind=st.dataset.step, inp=$("w"+kind+st.dataset.j);
    const v=num(inp.value,kind==="r"?0:(planKg(e)||0))+wmStepSize(e,kind)*(+st.dataset.d);
    inp.value=wmVal(kind,Math.max(0,v)); return;
  }
  const ck=ev.target.closest("[data-chk]");
  if(ck){const j=+ck.dataset.chk;if((S.log.sets[wmIdx]||[])[j])wmUndo(j);else wmComplete(j);}
});
// deslizar para o lado troca de exercício
$("wmBody").addEventListener("touchstart",ev=>{const t=ev.touches[0];wmSwipe={x:t.clientX,y:t.clientY};},{passive:true});
$("wmBody").addEventListener("touchend",ev=>{
  if(!wmSwipe||wmSummary) return;
  const t=ev.changedTouches[0], dx=t.clientX-wmSwipe.x, dy=t.clientY-wmSwipe.y; wmSwipe=null;
  if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.5||ev.target.closest(".wstep,.plate-row")) return;
  (dx<0?$("wmNext"):$("wmPrev")).click();
});

