/* ---------- assistente ---------- */
let sampleFn=null, agentState="loading", claudeDenied=false, busy=false, ctl=null, chat=[], snaps={}, snapSeq=0;
const PLAN_REQUEST="Monte meu plano completo a partir do meu perfil: metas, cardápio do dia, treinos da semana (com cardio quando fizer sentido), horários da minha rotina e a lista de compras da semana.";
const SUGGESTIONS=[
  "Vou comer pizza no jantar hoje. Ajusta o resto do dia.",
  "Hoje não consigo ir à academia. Monta um treino em casa.",
  "Só tenho 30 minutos para treinar hoje.",
  "Troque o peixe do cardápio por outra proteína.",
  PLAN_REQUEST
];
const RULES=`Você é o assistente pessoal de dieta e treino do app Mesa e Barra. Fale em português do Brasil, em frases curtas, com tom direto e gentil. Você recebe o perfil da pessoa, o plano atual e o registro de hoje, e pode mudar o plano.

Como decidir o que mudar:
- Algo pontual (uma comida fora da dieta, um dia sem academia, pouco tempo hoje, um treino perdido) muda só o dia de HOJE: use changes.today.
- Mudança de rotina, de local de treino, de objetivo, ou pedido explícito para mudar o plano: use changes.plan.
- Pedido de plano completo: preencha changes.plan com meta, meals, sessions, week, blocks e shop, coerentes com o perfil.

Regras de dieta:
- Ao encaixar uma comida fora do plano, estime as calorias dela, inclua-a no cardápio de hoje e reduza as refeições que ainda não foram comidas para o dia ficar perto da meta (até 10% acima). Mantenha a proteína do dia o mais perto possível da meta. Nunca altere refeições que já estão em refeicoesJaComidas: copie-as iguais.
- Use alimentos comuns no Brasil, quantidades em gramas ou medidas caseiras, e respeite restrições e o que a pessoa não come.
- kcal deve bater com 4*p + 4*c + 9*g (diferença pequena é aceitável). A soma das refeições do plano deve ficar perto da meta de kcal.
- Mantenha o id das refeições que continuam existindo.

Regras de treino:
- Use só o equipamento do perfil. Em casa sem equipamento: peso do corpo, corda de pular, abdominais e afins.
- Cardio: dê duração e intensidade (ex.: esteira 20 min a 6 km/h, inclinação 5%; corda 10 rounds de 40 s com 20 s de pausa) e marque "cardio": true.
- "bar": true e "kg" só para exercícios com barra olímpica de 20 kg, com o peso total na barra.
- Use cargasRecentes (carga × repetições das últimas sessões) para progredir: se a pessoa fez o topo da faixa de repetições em todas as séries, suba a carga de 2 a 5 kg; se não chegou, mantenha a carga.
- Respeite dias por semana e minutos por treino do perfil. Iniciante: menos volume e exercícios simples.
- Preencha "rest" em TODO exercício: é o tempo do cronômetro de descanso entre séries no app. Força pesada (até 6 reps): 2 a 3 min. Hipertrofia (6 a 12 reps): 60 a 90 s. Acessórios e abdominais: 30 a 60 s. Intervalado: o tempo de pausa entre os tiros (ex.: "20 s"). Cardio contínuo de uma série: "". Escreva como "90 s" ou "2 min".
- Se o treino de hoje mudar, devolva a sessão completa em changes.today.session, ou "rest" se for dia sem treino.

Segurança: não dê diagnóstico. Se a pessoa citar dor, lesão, gravidez, doença ou remédio, seja conservador e recomende procurar um profissional. Não proponha menos de 1200 kcal por dia.

Recursos do app que você pode ligar em changes.plan.features (true liga, false desliga). O estado atual está em recursosAtivos.
- videos: botão de vídeo de execução em cada exercício (aba Treino). Ao ligar, preencha "videoQuery" em cada exercício com termos de busca curtos em português, como "agachamento livre execução". NUNCA invente links de vídeo: não preencha "video".
- tips: dicas de execução. Preencha "tips" em cada exercício, até 2 frases sobre postura, amplitude e respiração.
- recipes: modo de preparo. Preencha "prep" em cada refeição com passos curtos.
- habits: hábitos do dia na aba Hoje. Envie plan.habits com 3 a 6 itens, como [{"t":"Dormir 7 h ou mais"}].
- journal: diário com energia de 1 a 5 na aba Hoje. Use energia e diario de hojeReal para ajustar o plano.
- measurements: medidas corporais na aba Progresso.
- weekly: resumo da semana na aba Progresso.
Para preencher videoQuery, tips ou prep, reenvie plan.sessions ou plan.meals completos, com todos os outros campos iguais.
Se pedirem um recurso fora desta lista (notificações, fotos de refeições, integração com relógio, etc.), não finja que existe: diga que ainda não tem, sugira o recurso mais próximo da lista e escreva o pedido em "featureRequest".

Responda SOMENTE com um objeto JSON neste formato:
{
  "reply": "resposta para a pessoa, no máximo 4 frases",
  "summary": ["cada mudança feita, curta"],
  "featureRequest": null ou "pedido de recurso que o app ainda não tem",
  "changes": null ou {
    "today": {"meals": [Meal], "session": Session ou "rest", "note": "por que hoje é diferente"},
    "plan": {"profile": {campos que mudam}, "meta": {"kcal":n,"p":n,"c":n,"g":n,"water":litros}, "meals": [Meal], "sessions": {"chave": Session}, "week": [7 itens de segunda a domingo: {"key":"chave do treino ou null","label":"texto se for descanso"}], "blocks": [Block], "shop": [["quantidade","item"]], "features": {"videos": true}, "habits": [{"t":"hábito"}]}
  }
}
Meal = {"id":"texto","h":"HH:MM","t":"nome","sum":"resumo curto","kcal":n,"p":n,"c":n,"g":n,"foods":[["quantidade","alimento","troca opcional"]],"prep":"modo de preparo, só com o recurso recipes"}
Session = {"name":"nome curto","dur":"cerca de 45 min","ex":[{"n":"exercício","s":séries,"r":"8–10 ou 20 min","load":"carga ou detalhe","rest":"60 s","cardio":false,"bar":false,"kg":0,"tips":"dicas curtas","videoQuery":"termos de busca do vídeo"}]}
Block = {"h":"HH:MM","type":"study|work|lift|rest|other","t":"título","d":"detalhe","side":"duração"}  (use type "lift" para o horário do treino, só um)
Omita as chaves que não mudam. Uma lista enviada substitui a lista inteira. Se a mensagem for só uma pergunta, responda e use "changes": null.`;

function context(){
  const s=todaySession(), c=setsCount(s,S.log.sets);
  return {
    agora:hm(new Date()), hoje:W_D[todayIdx]+", "+todayISO, diaDaSemana:W_D[todayIdx],
    perfil:S.plan.profile, metaSugeridaPelaFormula:calcTargets(S.plan.profile),
    recursosAtivos:S.plan.features, habitos:S.plan.habits, cargasRecentes:recentLoads(histLogs()),
    metas:S.plan.meta, refeicoesDoPlano:S.plan.meals, treinos:S.plan.sessions,
    semana:S.plan.week.map((w,i)=>({dia:W_D[i],key:w.key,label:w.label})), rotina:S.plan.blocks, compras:S.plan.shop,
    hojeReal:{refeicoes:S.log.meals||"iguais ao plano",refeicoesJaComidas:S.log.mealsDone,treino:S.log.session==="rest"?"sem treino":(S.log.session||(planKey(todayIdx)||"descanso")),seriesFeitas:c.done+" de "+c.total,aguaLitros:S.log.water,observacao:S.log.note||"",energia:S.log.energy||null,diario:S.log.journal||""}
  };
}
function loadChat(pid){try{const v=JSON.parse(localStorage.getItem("mb5-chat-"+(pid||"exemplo"))||"[]");return Array.isArray(v)?v.slice(-30):[];}catch(e){return [];}}
function saveChat(){try{localStorage.setItem("mb5-chat-"+(S.pid||"exemplo"),JSON.stringify(chat.slice(-30).map(m=>({...m,undoId:null}))));}catch(e){}}

function applyChanges(ch){
  const before={plan:clone(S.plan),log:clone(S.log)};
  let tp=false, tl=false;
  const p=ch.plan&&typeof ch.plan==="object"?ch.plan:null;
  if(p){
    if(p.profile&&typeof p.profile==="object"){S.plan.profile=normProfile({...S.plan.profile,...p.profile,startDate:S.plan.profile.startDate});tp=true;}
    if(p.meta&&typeof p.meta==="object"){S.plan.meta=normMeta(p.meta,S.plan.meta);tp=true;}
    if(Array.isArray(p.meals)&&p.meals.length){S.plan.meals=normMeals(p.meals);tp=true;}
    if(p.sessions&&typeof p.sessions==="object"&&!Array.isArray(p.sessions)){const ns=normSessions(p.sessions);if(Object.keys(ns).length){S.plan.sessions=ns;tp=true;if(!S.log.session)S.log.sets={};}}
    if(Array.isArray(p.week)){S.plan.week=normWeek(p.week,S.plan.sessions);tp=true;}
    else if(tp) S.plan.week=normWeek(S.plan.week,S.plan.sessions);
    if(Array.isArray(p.blocks)&&p.blocks.length){S.plan.blocks=normBlocks(p.blocks);tp=true;}
    if(Array.isArray(p.shop)&&p.shop.length){S.plan.shop=normShop(p.shop);S.plan.shopDone=[];tp=true;}
    if(p.features&&typeof p.features==="object"){const nf=normFeatures({...S.plan.features,...p.features});if(nf.habits&&!S.plan.habits.length&&!Array.isArray(p.habits))S.plan.habits=normHabits(DEFAULT_HABITS);S.plan.features=nf;tp=true;}
    if(Array.isArray(p.habits)){S.plan.habits=normHabits(p.habits);tp=true;}
  }
  const t=ch.today&&typeof ch.today==="object"?ch.today:null;
  if(t){
    if(Array.isArray(t.meals)&&t.meals.length){S.log.meals=normMeals(t.meals);const ids=S.log.meals.map(m=>m.id);S.log.mealsDone=S.log.mealsDone.filter(i=>ids.includes(i));tl=true;}
    if(t.session==="rest"){S.log.session="rest";S.log.sets={};tl=true;}
    else if(t.session&&typeof t.session==="object"){S.log.session=normSession(t.session);S.log.sets={};tl=true;}
    if(t.note){S.log.note=str(t.note,200);tl=true;}
  }
  if(!tp&&!tl) return null;
  const id=++snapSeq; snaps[id]=before;
  if(tp){savePlan();updateIndexName();}
  saveLog();
  renderAll();
  return id;
}
function undo(id){
  const s=snaps[id]; if(!s) return;
  S.plan=s.plan; S.log=s.log; delete snaps[id];
  savePlan(); saveLog(); updateIndexName();
  chat.forEach(m=>{if(m.undoId===id){m.undoId=null;m.undone=true;}});
  saveChat(); renderAll(); toast("Mudanças desfeitas");
}
const ERR_COPY={
  rate_limited:"Muitas mensagens em pouco tempo, ou seu limite de uso do Claude acabou por agora. Espere um pouco e envie de novo.",
  invalid_json:"A resposta veio num formato que o app não entendeu, então nada foi alterado. Tente de novo, talvez pedindo menos coisas de uma vez.",
  session_expired:"Sua sessão do Claude expirou. Entre de novo e tente outra vez.",
  refused:"O assistente não respondeu a esse pedido. Tente escrever de outro jeito.",
  prompt_too_large:"A conversa ficou grande demais. Recarregue a página para começar uma conversa nova.",
  bad_key:"O Gemini recusou a chave. Confira a chave em Configurações.",
  model_unavailable:"Sua conta do Gemini não tem acesso a esse modelo. Os modelos 2.5 só funcionam para contas antigas. Em Configurações, escolha o Gemini 3.8 Flash.",
  overloaded:"O modelo do Gemini está sobrecarregado agora. Tente de novo em alguns minutos, ou troque para outro modelo em Configurações.",
  no_credits:"O projeto da sua chave está no modo pré-pago e o saldo acabou. No AI Studio, coloque crédito (mínimo de US$ 5) ou desvincule o faturamento do projeto para voltar ao plano gratuito.",
  network:"Não deu para conectar ao Gemini. Dentro do claude.ai o acesso a sites externos é bloqueado: abra o app pelo computador (app/index.html) ou pelo endereço onde ele estiver hospedado.",
  forbidden:"O Gemini negou o acesso. Confira se a chave e o projeto no Google AI Studio estão ativos.",
  bad_request:"O Gemini não aceitou o pedido. Tente de novo; se continuar, troque o modelo em Configurações.",
  no_provider:"Nenhum assistente ligado. Abra Configurações para colocar a chave do Gemini.",
  empty_completion:"O assistente não devolveu resposta. Tente de novo."
};
async function sendToAgent(text){
  text=String(text||"").trim();
  if(!text||busy) return;
  if(!agentReady()){toast("Ligue o assistente em Configurações.");return;}
  if(navigator.onLine===false){toast("Sem internet. Conecte-se e envie de novo.");return;}
  if(text===PLAN_REQUEST){setupPlanWithAgent(true);return;}
  chat.push({role:"user",content:text});
  busy=true; ctl=new AbortController();
  renderAgent(); scrollChat();
  const history=chat.filter(m=>!m.local).slice(-12).map(m=>({role:m.role,content:m.content}));
  while(history.length&&history[0].role!=="user") history.shift();
  const system=RULES+"\n\nDADOS ATUAIS (JSON):\n"+JSON.stringify(context());
  const big=text===PLAN_REQUEST||/plano completo|monte|refa[cç]|todos|cada|v[ií]deo|dica|preparo|semana inteira/i.test(text);
  try{
    const out=await aiJSON(system,history,{signal:ctl.signal,tier:big?"full":"quick"});
    const reply=out&&typeof out.reply==="string"&&out.reply.trim()?out.reply.trim():"Pronto.";
    let undoId=null, summary=[];
    if(out&&out.changes&&typeof out.changes==="object"){
      undoId=applyChanges(out.changes);
      summary=Array.isArray(out.summary)?out.summary.map(x=>str(x,140)).filter(Boolean).slice(0,10):[];
      if(undoId&&!summary.length) summary=["Plano atualizado."];
    }
    if(out&&typeof out.featureRequest==="string"&&out.featureRequest.trim()) addFeatureRequest(out.featureRequest);
    chat.push({role:"assistant",content:reply,summary:undoId?summary:[],undoId});
  }catch(e){
    const code=e&&e.code;
    if(code==="cancelled") chat.push({role:"assistant",content:"Parei. Nada foi alterado.",local:true});
    else if(["not_granted","sampling_disabled","not_declared","capability_disabled","capability_removed"].includes(code)){claudeDenied=true;chat.push({role:"assistant",content:"O assistente não tem permissão para usar o Claude nesta página. Libere o acesso nas permissões do app e recarregue.",local:true,err:true});}
    else chat.push({role:"assistant",content:ERR_COPY[code]||"Não deu para falar com o assistente agora, e nada foi alterado. Tente de novo em instantes.",local:true,err:true});
  }
  busy=false; ctl=null; saveChat(); renderAgent(); scrollChat();
}
function scrollChat(){if(tab==="assistente")requestAnimationFrame(()=>{$("scroll").scrollTop=$("scroll").scrollHeight;});}
function renderAgent(){
  const intro=$("agentIntro"), prov=activeProvider();
  const cfgBtn='<button class="btn soft small" type="button" data-act="settings" style="margin-top:10px">Configurações do assistente</button>';
  if(!prov&&agentState==="loading") intro.innerHTML='<p class="note">Conectando ao assistente…</p>';
  else if(!agentReady()) intro.innerHTML='<div class="v" style="font-size:18px">Assistente desligado</div><p class="note" style="margin-top:6px">'
    +(claudeDenied&&prov==="claude"?'O uso do Claude foi recusado nesta página. Libere nas permissões do app e recarregue.':IN_CLAUDE&&AIcfg.provider!=="gemini"?'Aqui no claude.ai o assistente usa o Claude. Se ele não carregar, recarregue a página.':'Fora do claude.ai, o assistente usa o Gemini. Coloque sua chave de API em Configurações para ligar.')
    +' O resto do app funciona normalmente.</p>'+cfgBtn;
  else intro.innerHTML='<div class="v" style="font-size:18px">Seu assistente</div><p class="prov">'+esc(providerLabel())+'</p><p class="note" style="margin-top:6px">Ele conhece seu perfil e seu plano. Peça em palavras simples: ele ajusta só o dia de hoje ou muda o plano, liga recursos do app, e toda mudança pode ser desfeita.'+(S.example?' No exemplo, as mudanças não ficam salvas.':'')+'</p>'+cfgBtn;
  const log=$("chatLog");
  log.innerHTML=chat.map((m,i)=>{
    if(m.role==="user") return '<div class="msg user">'+esc(m.content)+'</div>';
    let ch="";
    if(m.summary&&m.summary.length) ch='<div class="changes"><b>O que mudou</b><ul>'+m.summary.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ul>'+(m.undoId&&snaps[m.undoId]?'<button class="mini" type="button" data-undo="'+m.undoId+'">Desfazer</button>':m.undone?'<span class="note">Desfeito.</span>':'')+'</div>';
    return '<div class="msg bot'+(m.err?' err':'')+'">'+esc(m.content)+ch+'</div>';
  }).join("")+(busy?'<div class="msg bot typing">Pensando… pode levar até um minuto.</div>':'');
  log.querySelectorAll("[data-undo]").forEach(b=>b.addEventListener("click",()=>undo(+b.dataset.undo)));
  const ready=agentReady();
  $("suggest").innerHTML=ready&&!busy?SUGGESTIONS.map((s,i)=>'<button class="sug" type="button" data-sug="'+i+'">'+esc(s)+'</button>').join(""):"";
  $("suggest").querySelectorAll("[data-sug]").forEach(b=>b.addEventListener("click",()=>sendToAgent(SUGGESTIONS[+b.dataset.sug])));
  $("composer").hidden=tab!=="assistente"||!ready;
  $("sendBtn").textContent=busy?"Parar":"Enviar";
  $("msg").disabled=busy;
}
$("composer").addEventListener("submit",e=>{
  e.preventDefault();
  if(busy){if(ctl)ctl.abort();return;}
  const t=$("msg").value; $("msg").value=""; $("msg").style.height="";
  sendToAgent(t);
});
$("msg").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("composer").requestSubmit();}});
$("msg").addEventListener("input",()=>{const m=$("msg");m.style.height="auto";m.style.height=Math.min(120,m.scrollHeight)+"px";});
async function initAgent(){
  try{sampleFn=window.claude&&window.claude.use?await claude.use("sample"):null;}catch(e){sampleFn=null;}
  agentState="done";
  renderAgent();
}

