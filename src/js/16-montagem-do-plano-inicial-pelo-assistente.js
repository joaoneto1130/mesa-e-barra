/* ---------- montagem do plano inicial pelo assistente ---------- */
// Três pedidos menores e conferidos, em vez de um grande: rotina, cardápio (depois da rotina) e treinos (em paralelo).
const SETUP_BASE="Você é o assistente de dieta e treino do app Mesa e Barra. Monte a parte pedida do plano inicial de uma pessoa a partir do perfil dela. Escreva em português do Brasil. Não dê diagnóstico; se o perfil citar dor, lesão, gravidez, doença ou remédio, seja conservador. Responda SOMENTE com um objeto JSON no formato pedido.\n\n";
const SETUP_ROUTINE="Tarefa: organizar a rotina diária a partir do campo routine do perfil.\n"
  +"Regras:\n"
  +"- Crie compromissos (blocks) para estudo, trabalho, sono e o horário do treino. Não inclua refeições.\n"
  +"- Exatamente um bloco com type \"lift\", no horário em que o treino começa. Se a pessoa não disse o horário, escolha um que caiba na rotina e explique em \"d\".\n"
  +"- Um bloco com type \"rest\" para dormir, mirando 7 a 9 h de sono.\n"
  +"- Se o campo routine estiver vazio, use uma rotina comum: acordar 7h, trabalho ou estudo 9h às 18h, treino 18h30, dormir 23h.\n"
  +"- h em HH:MM (24 h). side é a duração curta (\"3 h\", \"1h30\"). d é um detalhe curto (\"Até 11h30.\").\n"
  +"Formato: {\"blocks\":[{\"h\":\"08:30\",\"type\":\"study|work|lift|rest|other\",\"t\":\"título\",\"d\":\"detalhe\",\"side\":\"duração\"}],\"wake\":\"06:45\",\"sleep\":\"23:00\"}";
const SETUP_DIET="Tarefa: definir as metas diárias, o cardápio de um dia típico e a lista de compras da semana.\n"
  +"Regras:\n"
  +"- meta: parta de metaSugeridaPelaFormula (ajuste no máximo 10% se tiver motivo). Nunca menos de 1200 kcal. water em litros.\n"
  +"- 4 a 6 refeições em horários que caibam na rotina: entre acorda e dorme, fora dos blocos de estudo ou trabalho quando possível, e uma refeição 1 a 2 h antes do bloco lift.\n"
  +"- A soma das kcal das refeições deve ficar a no máximo 5% da meta, e a proteína somada em pelo menos 90% da meta de proteína.\n"
  +"- Em cada refeição, kcal = 4*p + 4*c + 9*g (aproximado).\n"
  +"- Alimentos comuns no Brasil, práticos e baratos, em gramas ou medidas caseiras. Nos alimentos principais, dê uma troca no terceiro item.\n"
  +"- Respeite o campo food do perfil (restrições e o que a pessoa não come).\n"
  +"- shop: quantidades para 7 dias desse cardápio.\n"
  +"Formato: {\"meta\":{\"kcal\":n,\"p\":n,\"c\":n,\"g\":n,\"water\":n},\"meals\":[{\"id\":\"cafe\",\"h\":\"07:30\",\"t\":\"Café da manhã\",\"sum\":\"resumo curto\",\"kcal\":n,\"p\":n,\"c\":n,\"g\":n,\"foods\":[[\"60 g\",\"aveia em flocos\",\"ou 2 fatias de pão integral\"]]}],\"shop\":[[\"quantidade\",\"item\"]]}";
const SETUP_TRAIN="Tarefa: montar os treinos da semana.\n"
  +"Regras:\n"
  +"- Exatamente o número de dias de treino do campo days do perfil, com descanso entre dias pesados para o mesmo grupo muscular. Cada treino cabe em minutes minutos.\n"
  +"- Use só o local e os equipamentos do perfil (local e equip). Sem equipamento: peso do corpo, e corda de pular se tiver.\n"
  +"- Iniciante: 4 a 5 exercícios, 2 a 3 séries. Intermediário: 5 a 7 exercícios, 3 a 4 séries. Avançado: 6 a 8 exercícios, 3 a 5 séries.\n"
  +"- Objetivo perder: inclua cardio (no fim do treino ou num dia próprio). Ganhar: priorize força, com pouco cardio.\n"
  +"- Preencha rest em TODO exercício: força pesada 2 a 3 min; hipertrofia 60 a 90 s; acessórios e abdominais 30 a 60 s; intervalado: a pausa entre os tiros; cardio contínuo de uma série: \"\".\n"
  +"- bar: true e kg (peso total na barra, mínimo 20) só para exercícios com barra olímpica; cargas conservadoras para o nível e o peso da pessoa. Nos outros, a carga vai em load (\"12 kg cada\", \"peso do corpo\", \"6 km/h, inclinação 5%\").\n"
  +"- Cardio: cardio: true, r com a duração ou o tempo de cada tiro, load com a intensidade.\n"
  +"- videoQuery em TODO exercício: termos curtos de busca em português para achar um vídeo de execução (ex.: \"agachamento livre execução\"). Nunca invente links de vídeo.\n"
  +"- week: 7 itens, de segunda a domingo. key é a chave do treino do dia, ou null no descanso; label só nos dias de descanso (\"Descanso\" ou \"Caminhada leve\").\n"
  +"Formato: {\"sessions\":{\"chave\":{\"name\":\"nome curto\",\"dur\":\"cerca de 50 min\",\"ex\":[{\"n\":\"exercício\",\"s\":3,\"r\":\"8–10\",\"load\":\"\",\"rest\":\"90 s\",\"cardio\":false,\"bar\":false,\"kg\":0,\"videoQuery\":\"termos de busca\"}]}},\"week\":[{\"key\":\"chave ou null\",\"label\":\"\"}]}";
const HHMM=/^\d{1,2}:\d{2}$/;
function vRoutine(o){
  if(!o||!Array.isArray(o.blocks)||!o.blocks.length) return {ok:false,issues:["Envie a lista blocks."]};
  const b=normBlocks(o.blocks);
  let lift=0; b.forEach(x=>{if(x.type==="lift"){if(lift)x.type="other";lift++;}});
  if(!lift) return {ok:false,issues:["Inclua exatamente um bloco com type \"lift\" no horário do treino."]};
  const sleep=HHMM.test(o.sleep)?String(o.sleep).padStart(5,"0"):"23:00";
  if(!b.some(x=>x.type==="rest")) b.push({h:sleep,type:"rest",t:"Dormir",d:"Meta de 7 a 9 h de sono.",side:""});
  return {ok:true,value:{blocks:normBlocks(b),wake:HHMM.test(o.wake)?String(o.wake).padStart(5,"0"):"07:00",sleep}};
}
function vDiet(o,target){
  if(!o||!Array.isArray(o.meals)||o.meals.length<3) return {ok:false,issues:["Envie de 4 a 6 refeições em meals."]};
  let meta=normMeta(o.meta||{},target);
  if(Math.abs(meta.kcal-target.kcal)/target.kcal>0.12) meta={...meta,kcal:target.kcal,p:target.p,c:target.c,g:target.g};
  const meals=normMeals(o.meals);
  meals.forEach(m=>{const k=m.p*4+m.c*4+m.g*9;if(k>0&&Math.abs(k-m.kcal)/k>0.15)m.kcal=Math.round(k);});
  const tot=sumM(meals), issues=[];
  if(Math.abs(tot.kcal-meta.kcal)/meta.kcal>0.08) issues.push("As refeições somam "+tot.kcal+" kcal, mas a meta é "+meta.kcal+" kcal. Ajuste as porções para ficar a no máximo 5% da meta.");
  if(tot.p<meta.p*0.85) issues.push("A proteína das refeições soma "+tot.p+" g, abaixo da meta de "+meta.p+" g. Aumente a proteína.");
  const value={meta,meals,shop:Array.isArray(o.shop)?normShop(o.shop):[]};
  return issues.length?{ok:false,issues,value}:{ok:true,value};
}
function vTrain(o,p){
  if(!o||!o.sessions||typeof o.sessions!=="object"||Array.isArray(o.sessions)) return {ok:false,issues:["Envie o objeto sessions."]};
  const sessions=normSessions(o.sessions);
  Object.values(sessions).forEach(x=>x.ex.forEach(e=>{if(!e.cardio&&!parseRest(e.rest)){const n=parseFloat(e.r)||10;e.rest=n<=6?"2 min":n<=12?"90 s":"60 s";}}));
  if(!Object.values(sessions).some(x=>x.ex.length>=2)) return {ok:false,issues:["Os treinos vieram sem exercícios."]};
  const week=normWeek(Array.isArray(o.week)?o.week:[],sessions), days=week.filter(w=>w.key).length, want=num(p.days)||4;
  if(!days) return {ok:false,issues:["A semana não tem dias de treino. Use as chaves de sessions em week."]};
  const value={sessions,week};
  if(Math.abs(days-want)>1) return {ok:false,issues:["A semana tem "+days+" dias de treino, mas a pessoa treina "+want+" dias por semana."],value};
  return {ok:true,value};
}
const FATAL_CODES=["bad_key","no_credits","no_provider","not_granted","sampling_disabled","forbidden","model_unavailable"];
async function aiPart(system,task,validate){
  let turns=[{role:"user",content:task}], best=null;
  for(let attempt=0;attempt<2;attempt++){
    const ctl=new AbortController(), timer=activeProvider()==="gemini"?setTimeout(()=>ctl.abort(),90000):null;
    let out;
    try{out=await aiJSON(system,turns,{tier:"full",signal:ctl.signal});}
    catch(e){clearTimeout(timer);if(e&&FATAL_CODES.includes(e.code))throw e;continue;}
    clearTimeout(timer);
    const v=validate(out);
    if(v.ok) return v.value;
    if(v.value) best=v.value;
    turns=[{role:"user",content:task},{role:"assistant",content:JSON.stringify(out).slice(0,14000)},{role:"user",content:"Corrija e devolva o JSON completo de novo: "+v.issues.join(" ")}];
  }
  return best;
}
const SETUP_STEPS=[["goals","Metas de calorias e proteína"],["routine","Sua rotina e o horário do treino"],["diet","Cardápio nos seus horários"],["train","Treinos da semana"],["shop","Lista de compras"]];
function renderSetup(st){
  $("onb").hidden=false; $("onbDots").hidden=true; $("onbSkip").hidden=true; $("onbBack").hidden=true;
  $("onbNext").textContent="Montando…"; $("onbNext").disabled=true;
  $("onbBody").innerHTML='<div class="onb-hero">'+ONB_LOGO+'<h1 class="onb-h">Montando seu plano</h1><p class="note" style="font-size:15px;margin:0">O assistente está usando o que você contou. Leva menos de um minuto.</p><ul class="setup-list">'
    +SETUP_STEPS.map(([k,l])=>'<li class="'+st[k]+'"><span class="st '+st[k]+'" aria-hidden="true"></span>'+l+'</li>').join("")+'</ul></div>';
}
function renderSetupDone(res){
  const pl=S.plan, m=pl.meta, lift=pl.blocks.find(b=>b.type==="lift"), first=pl.meals[0];
  const days=pl.week.map((w,i)=>w.key?W_S[i]:null).filter(Boolean);
  const rows=[["Meta diária",fmt(m.kcal)+" kcal, "+m.p+" g de proteína"],["Água",fmtL(m.water)+" L por dia"],["Cardápio",pl.meals.length+" refeições"+(first?", a primeira às "+first.h.replace(":","h"):"")],
    ["Treinos",days.length+" por semana"+(days.length?": "+days.join(", "):"")],["Horário do treino",lift?lift.h.replace(":","h"):"não definido"],["Compras",pl.shop.length+" itens para a semana"]];
  const warn=res.fatal?(ERR_COPY[res.fatal.code]||"O assistente não respondeu agora.")+" Usamos um modelo pronto; na aba Assistente, peça \"Monte meu plano completo\" para tentar de novo."
    :res.fails.length?"Não deu para montar "+res.fails.join(" e ")+" com o assistente, então essa parte veio de um modelo. Na aba Assistente, peça \"Monte meu plano completo\" para tentar de novo.":"";
  $("onbBody").innerHTML='<div class="onb-hero">'+ONB_LOGO+'<h1 class="onb-h">Seu plano está pronto'+(pl.profile.name?", "+esc(pl.profile.name):"")+'</h1>'
    +(warn?'<div class="banner warn" style="margin:0;width:100%"><p>'+esc(warn)+'</p></div>':'')
    +'<ul class="sumlist">'+rows.map(r=>'<li><span>'+r[0]+'</span><b>'+esc(r[1])+'</b></li>').join("")+'</ul>'
    +'<p class="note" style="margin:0">Tudo pode ser ajustado: peça ao assistente ou toque em Editar.</p></div>';
  $("onbNext").textContent="Ver meu dia"; $("onbNext").disabled=false; onbMode="done";
}
async function setupPlanWithAgent(fromChat){
  if(!agentReady()){toast("Ligue o assistente em Configurações.");return;}
  if(navigator.onLine===false){toast("Sem internet. Conecte-se e tente de novo.");return;}
  closeSheet(); onbMode="setup";
  const pid=S.pid, p=S.plan.profile, target=calcTargets(p)||S.plan.meta;
  const before={plan:clone(S.plan),log:clone(S.log)};
  const st={goals:"done",routine:"doing",diet:"wait",train:"doing",shop:"wait"};
  renderSetup(st);
  let fatal=null;
  const guard=pr=>pr.catch(e=>{fatal=fatal||e;return null;});
  const base={perfil:p,metaSugeridaPelaFormula:target,diaDaSemana:W_D[todayIdx]};
  const trainP=guard(aiPart(SETUP_BASE+SETUP_TRAIN,"DADOS (JSON):\n"+JSON.stringify(base),o=>vTrain(o,p))).then(v=>{st.train=v?"done":"fail";if(onbMode==="setup")renderSetup(st);return v;});
  const routine=await guard(aiPart(SETUP_BASE+SETUP_ROUTINE,"DADOS (JSON):\n"+JSON.stringify(base),vRoutine));
  st.routine=routine?"done":"fail"; st.diet="doing"; st.shop="doing"; renderSetup(st);
  const diet=fatal?null:await guard(aiPart(SETUP_BASE+SETUP_DIET,"DADOS (JSON):\n"+JSON.stringify({...base,rotina:routine?routine.blocks:[],acorda:routine?routine.wake:"07:00",dorme:routine?routine.sleep:"23:00"}),o=>vDiet(o,target)));
  st.diet=diet?"done":"fail"; st.shop=diet&&diet.shop.length?"done":"fail"; renderSetup(st);
  const train=await trainP;
  if(S.pid!==pid) return;
  S.plan.meta=diet?diet.meta:target;
  if(diet){S.plan.meals=diet.meals;if(diet.shop.length){S.plan.shop=diet.shop;S.plan.shopDone=[];}}
  if(train){S.plan.sessions=train.sessions;S.plan.week=train.week;}
  if(routine) S.plan.blocks=routine.blocks;
  else if(!fromChat) S.plan.blocks=normBlocks([{h:"18:30",type:"lift",t:"Treino",d:"Horário sugerido; ajuste em Editar.",side:""},{h:"23:00",type:"rest",t:"Dormir",d:"Meta de 7 a 9 h de sono.",side:""}]);
  delete S.log.meals; delete S.log.session; delete S.log.note; S.log.sets={}; S.log.mealsDone=[];
  savePlan(); saveLog(); updateIndexName(); selDay=todayIdx; renderAll();
  const fails=[]; if(!routine)fails.push("a rotina"); if(!diet)fails.push("o cardápio"); if(!train)fails.push("os treinos");
  const done=[diet?"Metas e cardápio de "+fmt(S.plan.meta.kcal)+" kcal em "+S.plan.meals.length+" refeições":null,train?S.plan.week.filter(w=>w.key).length+" treinos por semana":null,routine?"Rotina com treino às "+(S.plan.blocks.find(b=>b.type==="lift")||{h:"?"}).h.replace(":","h"):null,diet&&diet.shop.length?"Lista de compras com "+S.plan.shop.length+" itens":null].filter(Boolean);
  if(done.length){
    const id=++snapSeq; snaps[id]=before;
    chat.push({role:"assistant",content:"Montei seu plano a partir do seu perfil. Se quiser mudar algo, é só pedir aqui.",summary:done,undoId:fromChat?id:null});
    saveChat(); renderAgent();
  }
  renderSetupDone({fatal:done.length?null:fatal,fails:done.length?fails:[]});
}

