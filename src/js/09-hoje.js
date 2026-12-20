/* ---------- hoje ---------- */
const RING=2*Math.PI*52;
function renderBanners(){
  let h="";
  if(S.example) h+='<div class="banner"><p>Este é um plano de exemplo. Crie seu perfil para salvar e ter um plano feito para você.</p><button class="btn small" type="button" data-act="newProfile">Criar meu perfil</button></div>';
  if(CAP.LocalNotifications&&!S.example&&!remindCfg.enabled&&!remindCfg.asked) h+='<div class="banner"><p><b>Quer lembretes no celular?</b> Água, refeições e treino, nos horários do seu plano.</p><span style="display:flex;gap:8px"><button class="btn ghost small" type="button" data-act="remindLater">Agora não</button><button class="btn small" type="button" data-act="remindOn">Ativar</button></span></div>';
  if(overridden()) h+='<div class="banner warn"><p><b>Hoje está ajustado.</b> '+esc(S.log.note||"O assistente mudou o dia de hoje.")+'</p><button class="btn ghost small" type="button" data-act="clearOverride">Voltar ao plano</button></div>';
  $("hojeBanners").innerHTML=h;
}
function renderFuel(){
  const meals=todayMeals(), meta=S.plan.meta;
  const s=sumM(meals.filter(m=>S.log.mealsDone.includes(m.id)));
  $("kcalNow").textContent=fmt(s.kcal);
  $("kcalOf").textContent="de "+fmt(meta.kcal)+" kcal";
  const ring=$("ringPrg");
  ring.style.strokeDasharray=RING;
  ring.style.strokeDashoffset=RING*(1-Math.min(1,s.kcal/meta.kcal));
  const left=meta.kcal-s.kcal, next=meals.find(m=>!S.log.mealsDone.includes(m.id));
  $("kcalLeft").textContent=(left>0?"Faltam "+fmt(left)+" kcal.":"Meta do dia batida.")+(next?" Próxima refeição: "+next.t.toLowerCase()+", às "+next.h.replace(":","h")+".":"");
  const rows=[["Proteína",s.p,meta.p,"--protein"],["Carboidrato",s.c,meta.c,"--carb"],["Gordura",s.g,meta.g,"--fat"]];
  const box=$("macros");
  if(!box.children.length) box.innerHTML=rows.map(r=>'<div class="macro"><div class="row"><span class="name">'+r[0]+'</span><span></span></div><div class="bar"><i style="background:var('+r[3]+')"></i></div></div>').join("");
  rows.forEach((r,i)=>{const el=box.children[i];el.querySelector(".row span:last-child").textContent=r[1]+" / "+r[2]+" g";el.querySelector("i").style.width=pct(r[1],r[2]);});
}
function renderBody(){
  const w=S.plan.weighIns;
  if(S.example){$("weightVal").textContent="78,4 kg";$("weightSub").textContent="-1,2 kg desde a semana 1";return;}
  if(w.length){
    const last=w[w.length-1], first=w[0], diff=Math.round((last.kg-first.kg)*10)/10;
    $("weightVal").textContent=fmtL(last.kg)+" kg";
    $("weightSub").textContent=w.length>1?(diff>0?"+":"")+fmtL(diff)+" kg desde o início":"Primeiro registro";
  }else{$("weightVal").textContent="—";$("weightSub").textContent="Registre seu peso";}
}
function renderWater(){
  $("waterTxt").textContent=fmtL(S.log.water)+" / "+fmtL(S.plan.meta.water)+" L";
  $("waterBar").style.width=pct(S.log.water,S.plan.meta.water);
}
function renderTodayLift(){
  const s=todaySession(), box=$("todayLift");
  const block=S.plan.blocks.find(b=>b.type==="lift");
  if(!s){
    box.innerHTML='<div class="l">Treino de hoje</div><div class="v">Descanso</div><div class="d">'+esc(S.log.session==="rest"?(S.log.note||"Sem treino hoje."):"Dia livre. Uma caminhada leve ajuda na recuperação.")+'</div>';
    return;
  }
  const c=setsCount(s,S.log.sets);
  box.innerHTML='<div class="row-between"><div><div class="l">Treino de hoje</div><div class="v">'+esc(s.name)+'</div><div class="d">'+s.ex.length+' exercícios'+(s.dur?', '+esc(s.dur):'')+'</div></div>'
    +(S.log.session?'<span class="pill warn">ajustado</span>':(block?'<span class="pill">'+esc(block.h.replace(":","h"))+'</span>':''))+'</div>'
    +'<div class="bar"><i style="width:'+pct(c.done,c.total)+';background:var(--accent)"></i></div>'
    +'<div class="d" style="margin-top:6px">'+c.done+' de '+c.total+' séries</div>'
    +'<button class="btn block" type="button" data-act="workout">'+icon("playc")+(c.done===0?"Começar treino":c.done<c.total?"Continuar treino":"Ver resumo do treino")+'</button>';
}
function renderAgenda(){
  const meals=todayMeals();
  const items=[...meals.map(m=>({h:m.h,type:"meal",m})),...S.plan.blocks.map((b,i)=>({...b,bi:i}))].sort((a,b)=>dayMin(a.h)-dayMin(b.h));
  const d=new Date(), nm=d.getHours()*60+d.getMinutes();
  const ol=$("agenda"); ol.innerHTML="";
  let placed=false;
  const nowRow=()=>{const li=document.createElement("li");li.className="ev now";li.innerHTML='<time>'+hm(d)+'</time><span class="rail"><span class="mk"></span></span><div><span class="now-line">agora</span></div><span></span>';return li;};
  items.forEach(it=>{
    if(!placed&&dayMin(it.h)>nm){ol.appendChild(nowRow());placed=true;}
    const li=document.createElement("li"); li.className="ev";
    if(it.type==="meal"){
      const m=it.m, id="ag-"+m.id, done=S.log.mealsDone.includes(m.id);
      li.classList.toggle("done",done);
      li.innerHTML='<time>'+esc(m.h)+'</time><span class="rail"><input type="checkbox" id="'+id+'"'+(done?' checked':'')+' aria-describedby="'+id+'-d"></span>'
        +'<div class="item"><label class="t" for="'+id+'">'+esc(m.t)+'</label><p class="d" id="'+id+'-d">'+esc(m.sum)+'</p></div><span class="kcal">'+m.kcal+' kcal</span>';
      li.querySelector("input").addEventListener("change",e=>toggleMeal(m,e.target.checked));
    }else{
      let t=it.t, dd=it.d;
      if(it.type==="lift"){const s=todaySession();if(s){const c=setsCount(s,S.log.sets);t="Treino: "+s.name;dd=c.done+" de "+c.total+" séries feitas";}else{t="Sem treino hoje";dd="Horário livre.";}}
      li.innerHTML='<time>'+esc(it.h)+'</time><span class="rail"><span class="mk '+esc(it.type)+'"></span></span>'
        +'<div class="item"><span class="t">'+esc(t)+'</span><p class="d">'+esc(dd)+'</p></div>'
        +(editing?'<span><button class="mini" type="button" data-block="'+it.bi+'">Editar</button></span>':'<span class="kcal">'+esc(it.side)+'</span>');
    }
    ol.appendChild(li);
  });
  if(!placed) ol.appendChild(nowRow());
  $("agendaSub").textContent=editing?"refeições se editam na aba Dieta":"marque cada refeição quando comer";
  $("agendaAdd").innerHTML=editing?'<button class="add-btn" type="button" data-act="addBlock" style="margin:8px 0 0">+ Adicionar compromisso</button>':"";
  ol.querySelectorAll("[data-block]").forEach(b=>b.addEventListener("click",()=>editBlock(+b.dataset.block)));
}
function renderHoje(){renderBanners();renderFuel();renderBody();renderWater();renderTodayLift();renderHabits();renderJournal();renderAgenda();}

function toggleMeal(m,done){
  const set=new Set(S.log.mealsDone);
  done?set.add(m.id):set.delete(m.id);
  S.log.mealsDone=[...set];
  saveLog(); renderHoje();
  if(done) toast(m.t+" registrado: "+m.kcal+" kcal");
}

