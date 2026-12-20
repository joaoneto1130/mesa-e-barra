/* ---------- perfis ---------- */
function profileForm(p,isNew){
  const sel=(id,cur,opts)=>'<select class="inp" id="'+id+'">'+opts.map(o=>opt(o[0],o[1],cur)).join("")+'</select>';
  return '<label class="field"><span>Nome</span><input class="inp" id="p-name" value="'+esc(p.name)+'" placeholder="Como o app te chama"></label>'
    +'<div class="frow"><label class="field"><span>Sexo</span>'+sel("p-sex",p.sex,[["","Prefiro não dizer"],["feminino","Feminino"],["masculino","Masculino"],["outro","Outro"]])+'</label><label class="field"><span>Idade</span><input class="inp" type="number" inputmode="numeric" id="p-age" value="'+esc(p.age)+'"></label></div>'
    +'<div class="frow3"><label class="field"><span>Altura (cm)</span><input class="inp" type="number" inputmode="numeric" id="p-height" value="'+esc(p.height)+'"></label><label class="field"><span>Peso (kg)</span><input class="inp" type="number" inputmode="decimal" step="0.1" id="p-weight" value="'+esc(p.weight)+'"></label><label class="field"><span>Meta (kg)</span><input class="inp" type="number" inputmode="decimal" step="0.1" id="p-goalWeight" value="'+esc(p.goalWeight)+'"></label></div>'
    +'<div class="frow"><label class="field"><span>Objetivo</span>'+sel("p-goal",p.goal,[["perder","Perder gordura"],["manter","Manter o peso"],["ganhar","Ganhar massa"]])+'</label><label class="field"><span>Experiência</span>'+sel("p-level",p.level,[["iniciante","Iniciante"],["intermediario","Intermediário"],["avancado","Avançado"]])+'</label></div>'
    +'<label class="field"><span>Atividade no dia a dia, fora do treino</span>'+sel("p-activity",p.activity,[["sedentario","Sedentária (sentado quase o dia todo)"],["leve","Leve (anda um pouco)"],["moderado","Moderada (em pé ou andando boa parte do dia)"],["alto","Alta (trabalho físico)"]])+'</label>'
    +'<label class="field"><span>Onde treina</span>'+sel("p-local",p.local,[["academia","Academia"],["casa","Em casa"],["ambos","Academia e casa"]])+'</label>'
    +'<div class="field"><span>Equipamentos disponíveis</span><div class="checks">'+EQUIP.map((q,i)=>'<label><input type="checkbox" data-eq value="'+esc(q)+'"'+(p.equip.includes(q)?' checked':'')+'><span>'+esc(q)+'</span></label>').join("")+'</div></div>'
    +'<div class="frow"><label class="field"><span>Dias de treino por semana</span>'+sel("p-days",p.days,[[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"]])+'</label><label class="field"><span>Minutos por treino</span>'+sel("p-minutes",p.minutes,[[20,"20"],[30,"30"],[40,"40"],[45,"45"],[60,"60"],[75,"75"],[90,"90"]])+'</label></div>'
    +'<label class="field"><span>Alimentação: restrições, alergias e o que não come</span><textarea class="inp" id="p-food" placeholder="Sem lactose, não como peixe…">'+esc(p.food)+'</textarea></label>'
    +'<label class="field"><span>Sua rotina</span><textarea class="inp" id="p-routine" placeholder="Acordo 6h45, estudo TCC 8h30–11h30 e 14h–15h30, treino 16h45, durmo 23h30">'+esc(p.routine)+'</textarea></label>'
    +(isNew?'<div class="field"><span>Começar com</span><div class="radios">'
      +(agentReady()?'<label><input type="radio" name="p-from" value="ia" checked><span>Plano montado pelo assistente<small>Usa seus dados para criar metas, cardápio, treinos e compras. Leva cerca de um minuto.</small></span></label>':'')
      +'<label><input type="radio" name="p-from" value="academia"'+(agentReady()?'':' checked')+'><span>Exemplo de academia<small>Divisão superior e inferior com esteira. Dá para editar tudo depois.</small></span></label>'
      +'<label><input type="radio" name="p-from" value="casa"><span>Exemplo em casa<small>Corda, flexões e abdominais, sem equipamento.</small></span></label></div></div>':'')
    +'<p class="hint">Este app não substitui nutricionista nem educador físico. Se tiver alguma condição de saúde, converse com um profissional.</p>';
}
function readProfile(){
  const g=id=>$(id).value;
  return normProfile({name:g("p-name"),sex:g("p-sex"),age:g("p-age"),height:g("p-height"),weight:g("p-weight"),goalWeight:g("p-goalWeight"),goal:g("p-goal"),level:g("p-level"),activity:g("p-activity"),local:g("p-local"),
    equip:[...document.querySelectorAll("[data-eq]:checked")].map(x=>x.value),days:g("p-days"),minutes:g("p-minutes"),food:g("p-food"),routine:g("p-routine"),startDate:todayISO});
}
function newProfileSheet(){
  openSheet("Novo perfil",profileForm(defaultProfile(),true),'<button class="btn" type="button" id="p-save">Criar perfil</button>',()=>{
    $("p-save").onclick=()=>{
      const p=readProfile(), from=(document.querySelector('input[name="p-from"]:checked')||{}).value||"academia";
      closeSheet(); createProfile(p,from);
    };
  });
}
function editProfileSheet(){
  const p=S.plan.profile;
  openSheet("Editar perfil",profileForm(p,false)+'<div class="checks" style="margin-bottom:12px"><label><input type="checkbox" id="p-retarget"><span>Recalcular metas de calorias e macros</span></label></div>',
    '<button class="btn" type="button" id="p-save">Salvar perfil</button>',()=>{
    $("p-save").onclick=()=>{
      const np=readProfile(); np.startDate=p.startDate;
      const oldW=num(p.weight);
      S.plan.profile=np;
      if(np.weight&&num(np.weight)!==oldW) S.plan.weighIns=S.plan.weighIns.filter(w=>w.date!==todayISO).concat([{date:todayISO,kg:num(np.weight)}]).sort((a,b)=>a.date<b.date?-1:1);
      if($("p-retarget").checked){const t=calcTargets(np);if(t)S.plan.meta=t;}
      updateIndexName(); savePlan(); closeSheet(); renderAll();
      toast("Perfil salvo. Peça ao assistente se quiser refazer o plano.");
    };
  });
}
function profilesSheet(){
  const list=S.index.profiles.map(p=>'<li><button type="button" class="'+(p.id===S.pid&&!S.example?'on':'')+'" data-pid="'+esc(p.id)+'"><span class="av">'+esc((p.name||"?").trim()[0]||"?").toUpperCase()+'</span><span>'+esc(p.name||"Sem nome")+'</span></button></li>').join("");
  openSheet("Perfis",
    (list?'<ul class="plist">'+list+'</ul>':'<p class="note" style="margin-bottom:12px">Você ainda não tem perfis. Cada pessoa pode ter o seu, com dados, plano e treinos próprios.</p>')
    +'<p class="hint">'+(Store.mode==="cloud"?"Os perfis ficam salvos na sua conta do Claude e só você os vê. Outra pessoa que abrir este app com a conta dela tem os perfis dela.":"Os perfis ficam salvos só neste aparelho.")+'</p>'
    +'<button class="btn ghost small" type="button" data-act="settings" style="width:100%">Configurações: tema, assistente e recursos</button>',
    (S.example?'':'<button class="btn ghost" type="button" id="p-edit">Editar perfil</button>')+'<button class="btn" type="button" id="p-new">Novo perfil</button>',
    ()=>{
      document.querySelectorAll("[data-pid]").forEach(b=>b.addEventListener("click",async()=>{closeSheet();await loadProfile(b.dataset.pid);saveIndex();toast("Perfil: "+(S.plan.profile.name||"sem nome"));}));
      $("p-new").onclick=()=>openOnboarding(1);
      if($("p-edit")) $("p-edit").onclick=()=>{
        editProfileSheet();
        $("sheetFoot").insertAdjacentHTML("afterbegin",'<button class="btn danger" type="button" id="p-del">Excluir</button>');
        armDelete($("p-del"),deleteProfile);
      };
    });
}
function updateIndexName(){
  const e=S.index.profiles.find(p=>p.id===S.pid);
  if(e){e.name=S.plan.profile.name||"Meu perfil";saveIndex();}
}
async function createProfile(p,from){
  const pid="p"+Date.now().toString(36);
  const tpl=from==="casa"||(from==="ia"&&p.local==="casa")?"casa":"academia";
  const plan=planFromTemplate(tpl,{});
  plan.profile={...p,startDate:todayISO};
  if(from==="ia"){const t=calcTargets(p);if(t)plan.meta=t;}
  plan.weighIns=p.weight?[{date:todayISO,kg:num(p.weight)}]:[];
  S.index.profiles.push({id:pid,name:p.name||"Perfil "+(S.index.profiles.length+1)});
  S.index.current=pid; saveIndex();
  S.pid=pid; S.plan=plan; S.example=false; S.log=newLog(pid); S.hist={};
  chat=loadChat(pid); snaps={};
  savePlan(); selDay=todayIdx; renderAll();
  if(from==="ia"){show("hoje");setupPlanWithAgent(false);}
  else toast("Perfil criado. Use Editar para ajustar o plano.");
}
async function loadProfile(pid){
  const plan=await Store.get("plan-"+pid);
  if(!plan){S.index.profiles=S.index.profiles.filter(p=>p.id!==pid);return;}
  S.pid=pid; S.plan=normPlan(plan); S.example=false; S.index.current=pid;
  const log=await Store.get("log-"+pid+"-"+todayISO);
  S.log=log&&log.date===todayISO?{...newLog(pid),...log}:newLog(pid);
  if(S.log.meals) S.log.meals=normMeals(S.log.meals);
  if(S.log.session&&S.log.session!=="rest") S.log.session=normSession(S.log.session);
  S.hist={}; chat=loadChat(pid); snaps={}; selDay=todayIdx;
  renderAll();
  const logs=await Store.logs(pid);
  logs.forEach(l=>{if(l.date&&l.date!==todayISO)S.hist[l.date]=l;});
  renderProgress(); renderWeek(); syncReminders();
}
async function deleteProfile(){
  const pid=S.pid;
  S.index.profiles=S.index.profiles.filter(p=>p.id!==pid);
  await Store.del("plan-"+pid);
  try{localStorage.removeItem("mb5-chat-"+pid);}catch(e){}
  closeSheet();
  if(S.index.profiles.length){S.index.current=S.index.profiles[0].id;saveIndex();await loadProfile(S.index.current);}
  else{S.index.current=null;saveIndex();S.pid=null;S.example=true;S.plan=planFromTemplate("academia");S.log={...newLog(null),mealsDone:["cafe","almoco"],water:1.8};chat=loadChat(null);renderAll();syncReminders();}
  toast("Perfil excluído");
}

