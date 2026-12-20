/* ---------- treino ---------- */
const PLATES=[[25,"--pl-red",46,12],[20,"--pl-blue",46,11],[15,"--pl-yellow",46,10],[10,"--pl-green",46,9],[5,"--pl-white",32,7],[2.5,"--pl-red",26,6],[1.25,"--pl-silver",22,5]];
function plateSvg(total){
  let rem=(total-20)/2; const used=[];
  PLATES.forEach(p=>{while(rem>=p[0]-1e-6){used.push(p);rem-=p[0];}});
  const cy=25;
  let g='<rect x="0" y="'+(cy-3)+'" width="32" height="6" style="fill:var(--muted)"/><rect x="30" y="'+(cy-9)+'" width="7" height="18" rx="1" style="fill:var(--muted)"/><rect x="37" y="'+(cy-5)+'" width="113" height="10" style="fill:var(--pl-silver)"/>';
  let x=39;
  used.forEach(p=>{if(x>146)return;g+='<rect x="'+x+'" y="'+(cy-p[2]/2)+'" width="'+p[3]+'" height="'+p[2]+'" rx="2" style="fill:var('+p[1]+');stroke:var(--fg);stroke-width:1"/>';x+=p[3]+1;});
  const extra=rem>0.01?" (sobram "+fmt(Math.round(rem*100)/100)+" kg sem anilha)":"";
  return {svg:'<svg viewBox="0 0 150 50" role="img" aria-label="Barra montada com '+fmt(total)+' kg">'+g+'</svg>',text:'Barra de 20 kg + '+fmt((total-20)/2)+' kg de cada lado: '+used.map(p=>fmt(p[0])).join(" + ")+extra};
}
function exLine(e){
  if(e.cardio) return [e.s>1?e.s+" × "+e.r:e.r,e.load,e.rest&&e.s>1?"pausa "+e.rest:""].filter(Boolean).join(" · ");
  const load=e.bar?fmt(e.kg)+" kg":e.load;
  return [e.s+" × "+e.r+(/\d$/.test(e.r)?" reps":""),load,e.rest?"descanso "+e.rest:""].filter(Boolean).join(" · ");
}
function viewed(){
  if(selDay===todayIdx){
    if(S.log.session==="rest") return {s:null,isToday:true,tgt:null};
    if(S.log.session) return {s:S.log.session,isToday:true,tgt:{kind:"today"}};
  }
  const k=planKey(selDay);
  return {s:k?S.plan.sessions[k]:null,isToday:selDay===todayIdx,tgt:k?{kind:"plan",key:k}:null};
}
function getSess(t){return t.kind==="today"?S.log.session:S.plan.sessions[t.key];}
function putSess(t,s){if(t.kind==="today"){S.log.session=s;saveLog();}else{S.plan.sessions[t.key]=s;savePlan();}}
function dayLabel(i){
  if(i===todayIdx&&S.log.session==="rest") return "Descanso";
  if(i===todayIdx&&S.log.session) return S.log.session.name;
  const w=S.plan.week[i]||{};
  return w.key&&S.plan.sessions[w.key]?S.plan.sessions[w.key].name:(w.label||"Descanso");
}
function dayDone(i){
  const date=iso(addDays(NOW,i-todayIdx));
  const l=date===todayISO?S.log:S.hist[date];
  if(S.example) return i<todayIdx&&!!planKey(i);
  return !!(l&&l.setsTotal>0&&l.setsDoneCount>=l.setsTotal*0.5);
}
function renderWeek(){
  const box=$("week");
  box.innerHTML=S.plan.week.map((w,i)=>{
    const rest=dayLabel(i)==="Descanso"||!(w.key||(i===todayIdx&&S.log.session&&S.log.session!=="rest"));
    const st=i===todayIdx?"hoje":dayDone(i)?"feito":rest?"descanso":"treino";
    return '<button type="button" class="chip'+(i===todayIdx?' today':'')+'" data-day="'+i+'" aria-pressed="'+(i===selDay)+'"><span class="dn">'+W_S[i]+'</span><span class="dt">'+esc(dayLabel(i))+'</span><span class="st">'+st+'</span></button>';
  }).join("");
  box.querySelectorAll(".chip").forEach(b=>b.addEventListener("click",()=>{selDay=+b.dataset.day;renderTreino();}));
}
function renderFicha(){
  const v=viewed(), box=$("ficha");
  const editRow=editing?'<div class="actions">'+(v.tgt?'<button class="mini" type="button" data-act="editSession">Nome e duração</button>':'')+'<button class="mini" type="button" data-act="editDay">Trocar treino de '+W_S[selDay].toLowerCase()+'</button><button class="mini" type="button" data-act="newSession">+ Novo treino</button></div>':"";
  if(!v.s){
    box.innerHTML='<div class="v">Descanso</div><div class="d">'+esc(v.isToday&&S.log.session==="rest"?(S.log.note||"Sem treino hoje."):"Dia livre. Uma caminhada leve ajuda na recuperação.")+'</div>'+editRow;
    return;
  }
  const s=v.s, c=setsCount(s,v.isToday?S.log.sets:{});
  const rows=s.ex.map((e,i)=>{
    const done=v.isToday?(S.log.sets[i]||[]):[];
    let plate="";
    if(e.bar&&e.kg>20){const p=plateSvg(e.kg);plate='<div class="plate-row">'+p.svg+'<p>'+esc(p.text)+'</p></div>';}
    let sets="";
    if(v.isToday){
      sets='<div class="sets">';
      for(let k=0;k<e.s;k++) sets+='<button type="button" class="set" data-ex="'+i+'" data-set="'+k+'" aria-pressed="'+(!!done[k])+'" aria-label="'+esc(e.n)+', série '+(k+1)+' de '+e.s+'">'+(k+1)+'</button>';
      const rs=parseRest(e.rest);
      if(rs>0) sets+='<button type="button" class="restbtn" data-rest="'+i+'" aria-label="Iniciar descanso de '+esc(e.rest)+' depois de '+esc(e.n)+'">'+icon("timer")+esc(e.rest)+'</button>';
      sets+='</div>';
    }
    const ed=editing?'<div class="ex-edit"><button class="mini" type="button" data-up="'+i+'" aria-label="Subir"'+(i===0?' disabled':'')+'>'+icon("up")+'</button><button class="mini" type="button" data-down="'+i+'" aria-label="Descer"'+(i===s.ex.length-1?' disabled':'')+'>'+icon("down")+'</button><button class="mini" type="button" data-edit-ex="'+i+'">Editar</button></div>':"";
    return '<li><span class="ex-n'+(e.cardio?' cardio':'')+'">'+(i+1)+'</span><div class="item"><div class="t">'+esc(e.n)+'</div><div class="d">'+esc(exLine(e))+'</div>'+plate+media(e,i)+sets+ed+'</div></li>';
  }).join("");
  box.innerHTML='<div class="row-between"><div><div class="v">'+esc(s.name)+'</div><div class="d">'+s.ex.length+' exercícios'+(s.dur?', '+esc(s.dur):'')+'</div></div>'
    +(v.isToday?'<span class="pill'+(S.log.session?' warn':'')+'" id="fichaCount">'+(S.log.session?'ajustado · ':'')+c.done+' / '+c.total+'</span>':'<span class="pill">'+W_S[selDay]+'</span>')+'</div>'
    +(v.isToday?'<div class="bar" style="margin-bottom:14px"><i id="fichaBar" style="width:'+pct(c.done,c.total)+';background:var(--accent)"></i></div>':'<p class="note" style="margin:8px 0 12px">As séries se marcam no dia do treino.</p>')
    +(v.isToday&&!editing?'<button class="btn block wm-open" type="button" data-act="workout">'+icon("playc")+'Modo treino</button>':'')
    +editRow+'<ul class="exs" style="margin-top:'+(editing?'12px':'0')+'">'+rows+'</ul>'
    +(editing?'<button class="add-btn" type="button" data-act="addEx" style="margin:8px 0 0">+ Adicionar exercício</button>':'');
  box.querySelectorAll(".set").forEach(b=>b.addEventListener("click",()=>toggleSet(s,+b.dataset.ex,+b.dataset.set,b)));
  box.querySelectorAll("[data-edit-ex]").forEach(b=>b.addEventListener("click",()=>editExercise(+b.dataset.editEx)));
  box.querySelectorAll("[data-up]").forEach(b=>b.addEventListener("click",()=>moveEx(+b.dataset.up,-1)));
  box.querySelectorAll("[data-down]").forEach(b=>b.addEventListener("click",()=>moveEx(+b.dataset.down,1)));
  bindVideos(box);
  box.querySelectorAll("[data-rest]").forEach(b=>b.addEventListener("click",()=>{const e=s.ex[+b.dataset.rest];startRest(parseRest(e.rest),e.n);}));
}
function renderTreino(){renderWeek();renderFicha();}
function toggleSet(s,ex,k,btn){
  const arr=S.log.sets[ex]||(S.log.sets[ex]=[]);
  arr[k]=!arr[k];
  btn.setAttribute("aria-pressed",String(!!arr[k]));
  tap();
  saveLog();
  const c=setsCount(s,S.log.sets);
  const pc=$("fichaCount"); if(pc) pc.textContent=(S.log.session?'ajustado · ':'')+c.done+" / "+c.total;
  const pb=$("fichaBar"); if(pb) pb.style.width=pct(c.done,c.total);
  renderTodayLift(); renderAgenda();
  if(arr[k]){
    if(c.done===c.total){stopRest();toast("Treino concluído: "+c.total+" séries");}
    else if(trainCfg.autoRest){const r=parseRest(s.ex[ex].rest);if(r>0)startRest(r,s.ex[ex].n);}
  }
}
function moveEx(i,dir){
  const v=viewed(); if(!v.tgt) return;
  const s=clone(getSess(v.tgt)), j=i+dir;
  if(j<0||j>=s.ex.length) return;
  [s.ex[i],s.ex[j]]=[s.ex[j],s.ex[i]];
  if(v.isToday){const a=S.log.sets[i],b=S.log.sets[j];S.log.sets[i]=b;S.log.sets[j]=a;}
  putSess(v.tgt,s); renderFicha();
}

/* cronômetro */
const CAP=(window.Capacitor&&window.Capacitor.Plugins)||{};
function loadTrain(){
  let c={}; try{c=JSON.parse(localStorage.getItem("mb-train")||"{}")||{};}catch(e){}
  const def=CAP.LocalNotifications?"notif":"app";
  return {alarm:["notif","clock","app"].includes(c.alarm)?c.alarm:def,autoRest:c.autoRest!==false,keepAwake:c.keepAwake!==false};
}
let trainCfg=loadTrain();
function saveTrain(){try{localStorage.setItem("mb-train",JSON.stringify(trainCfg));}catch(e){}}
const REST_NOTIF_ID=4201;
let restEnd=0,restTotal=0,restTick=null,restHide=null,restLabel="",restNotifDone=false,audioCtx=null,notifReady=null;
async function ensureNotif(){
  const LN=CAP.LocalNotifications; if(!LN) return false;
  if(notifReady!==null) return notifReady;
  try{
    let p=await LN.checkPermissions();
    if(p.display!=="granted") p=await LN.requestPermissions();
    notifReady=p.display==="granted";
    if(notifReady){try{await LN.createChannel({id:"descanso",name:"Fim do descanso",description:"Avisa quando o descanso entre séries acaba",importance:5,visibility:1,vibration:true});}catch(e){}}
  }catch(e){notifReady=false;}
  return notifReady;
}
async function scheduleRestAlarm(){
  const LN=CAP.LocalNotifications;
  if(trainCfg.alarm==="notif"&&LN){
    if(!(await ensureNotif())){toast("Sem permissão de notificação: o aviso do descanso fica só na tela.");return;}
    try{await LN.cancel({notifications:[{id:REST_NOTIF_ID}]});}catch(e){}
    try{await LN.schedule({notifications:[{id:REST_NOTIF_ID,title:"Descanso acabou",body:restLabel?"Próxima série: "+restLabel:"Hora da próxima série",channelId:"descanso",schedule:{at:new Date(restEnd),allowWhileIdle:true}}]});}catch(e){}
  }else if(trainCfg.alarm==="clock"&&CAP.MbTimer){
    try{await CAP.MbTimer.setSystemTimer({seconds:Math.max(1,Math.round((restEnd-Date.now())/1000)),label:"Descanso"+(restLabel?": "+restLabel:"")});}
    catch(e){toast("O relógio do celular não aceitou o timer. O aviso fica só na tela.");}
  }
}
function cancelRestAlarm(){const LN=CAP.LocalNotifications;if(LN)LN.cancel({notifications:[{id:REST_NOTIF_ID}]}).catch(()=>{});}
function beep(){
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    const t=audioCtx.currentTime;
    [0,0.28,0.56].forEach(d=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=880;g.gain.setValueAtTime(0.0001,t+d);g.gain.exponentialRampToValueAtTime(0.35,t+d+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+d+0.2);o.connect(g).connect(audioCtx.destination);o.start(t+d);o.stop(t+d+0.22);});
  }catch(e){}
}
function buzz(ms){try{if(CAP.Haptics)CAP.Haptics.vibrate({duration:ms});else if(navigator.vibrate)navigator.vibrate(ms);}catch(e){}}
function tap(){try{if(CAP.Haptics)CAP.Haptics.impact({style:"LIGHT"});}catch(e){}}
function startRest(sec,label){
  if(!(sec>0)) return;
  clearTimeout(restHide); restTotal=sec; restEnd=Date.now()+sec*1000; restLabel=label||""; restNotifDone=false;
  try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==="suspended")audioCtx.resume();}catch(e){}
  $("timer").hidden=false; $("timerLbl").textContent="Descanso"+(restLabel?" · "+restLabel:"");
  clearInterval(restTick); restTick=setInterval(tickRest,250); tickRest();
  scheduleRestAlarm();
}
function tickRest(){
  const ms=restEnd-Date.now(), left=Math.max(0,Math.ceil(ms/1000));
  $("timerVal").textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
  $("timerBar").style.width=(restTotal?left/restTotal*100:0)+"%";
  wmRestTick(left);
  // com o app na tela, o próprio app avisa; a notificação só fica para quando ele estiver em segundo plano
  if(ms<=1500&&!restNotifDone&&document.visibilityState==="visible"&&trainCfg.alarm==="notif"){restNotifDone=true;cancelRestAlarm();}
  if(left===0){
    clearInterval(restTick);
    $("timerLbl").textContent="Descanso acabou"; $("timerVal").textContent="Próxima série";
    if(document.visibilityState==="visible"&&trainCfg.alarm!=="clock"){beep();buzz(700);}
    restHide=setTimeout(stopRest,4000);
  }
}
function stopRest(){clearInterval(restTick);clearTimeout(restHide);$("timer").hidden=true;cancelRestAlarm();wmRestTick(-1);}
$("timerAdd").addEventListener("click",()=>{
  if(Date.now()>=restEnd){startRest(30,restLabel);return;}
  restEnd+=30000; restTotal+=30; restNotifDone=false; tickRest();
  if(trainCfg.alarm==="clock") toast("O timer do relógio não muda. Ajuste no app Relógio se precisar."); else scheduleRestAlarm();
});
$("timerSkip").addEventListener("click",()=>{stopRest();if(trainCfg.alarm==="clock")toast("Se o timer do app Relógio estiver contando, pare por lá.");});
let wakeLock=null;
async function updateWakeLock(){
  const want=trainCfg.keepAwake&&(tab==="treino"||!$("wm").hidden)&&document.visibilityState==="visible";
  try{
    if(want&&!wakeLock&&navigator.wakeLock){wakeLock=await navigator.wakeLock.request("screen");wakeLock.addEventListener("release",()=>{wakeLock=null;});}
    else if(!want&&wakeLock){const w=wakeLock;wakeLock=null;await w.release();}
  }catch(e){}
}
document.addEventListener("visibilitychange",()=>{if(!$("timer").hidden&&document.visibilityState==="visible")tickRest();updateWakeLock();});

// deslizar a ficha para o lado troca o dia da semana
(function(){
  let sw=null; const f=$("ficha");
  f.addEventListener("touchstart",e=>{const t=e.touches[0];sw={x:t.clientX,y:t.clientY};},{passive:true});
  f.addEventListener("touchend",e=>{
    if(!sw||editing) return;
    const t=e.changedTouches[0], dx=t.clientX-sw.x, dy=t.clientY-sw.y; sw=null;
    if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.5||e.target.closest(".plate-row,.sets")) return;
    selDay=(selDay+(dx<0?1:6))%7; renderTreino();
    f.classList.remove("slide-l","slide-r"); void f.offsetWidth; f.classList.add(dx<0?"slide-l":"slide-r");
    const chips=$("week"), on=chips.querySelector('[aria-pressed="true"]');
    if(on) chips.scrollTo({left:on.offsetLeft-chips.offsetLeft-8,behavior:"smooth"});
  });
})();

