/* ---------- boas-vindas e cadastro em etapas ---------- */
let onbStep=0, onbFirst=false, onbMode="form";
const ONB_STEPS=6;
const ONB_LOGO='<svg viewBox="0 0 108 108" width="84" height="84" aria-hidden="true"><rect width="108" height="108" rx="26" style="fill:var(--accent)"/><g style="fill:var(--surface)"><rect x="24" y="52" width="60" height="4"/><rect x="34" y="39" width="8" height="30" rx="1"/><rect x="29" y="45" width="5" height="18" rx="1"/><rect x="43" y="48" width="2" height="12"/><rect x="66" y="39" width="8" height="30" rx="1"/><rect x="74" y="45" width="5" height="18" rx="1"/><rect x="63" y="48" width="2" height="12"/></g></svg>';
function onbHTML(){
  const p=defaultProfile();
  const sel=(id,cur,opts)=>'<select class="inp" id="'+id+'">'+opts.map(o=>opt(o[0],o[1],cur)).join("")+'</select>';
  const txt=(id,label,mode,ph)=>'<label class="field"><span>'+label+'</span><input class="inp" id="'+id+'" type="text" inputmode="'+mode+'" placeholder="'+ph+'" autocomplete="off"></label>';
  const ic=d=>'<span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg></span>';
  const step=(n,title,sub,inner)=>'<section class="onb-step" data-step="'+n+'" hidden><h2 class="onb-h">'+title+'</h2>'+(sub?'<p class="note" style="margin:-2px 0 16px">'+sub+'</p>':'')+inner+'</section>';
  return '<section class="onb-step" data-step="0"><div class="onb-hero">'+ONB_LOGO+'<h1 class="onb-h">Bem-vindo ao Mesa e Barra</h1><p class="note" style="font-size:15px;margin:0">Dieta, treino e rotina no mesmo lugar, com um assistente que ajusta o plano quando o dia sai do previsto.</p>'
      +'<ul class="onb-list"><li>'+ic("M4 4v16M2.5 4v4.5a1.5 1.5 0 0 0 3 0V4M14 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z")+'<span><b>Cardápio em gramas</b>Com trocas prontas e as metas de calorias e proteína.</span></li>'
      +'<li>'+ic("M2.5 12h19M5.5 8.5v7M8.5 6.5v11M15.5 6.5v11M18.5 8.5v7")+'<span><b>Ficha de treino</b>Séries para marcar e cronômetro de descanso com alarme.</span></li>'
      +'<li>'+ic("M4 5h16v11H10l-5 4v-4H4z")+'<span><b>Assistente</b>Vai comer fora ou não vai à academia? Ele refaz o dia para você.</span></li></ul>'
      +'<p class="hint" style="margin-top:6px">Leva uns 2 minutos. '+(Store.mode==="cloud"?"Seus dados ficam na sua conta do Claude.":"Seus dados ficam só neste aparelho.")+'</p></div></section>'
    +step(1,"Sobre você","Com esses dados o app calcula suas metas de calorias e proteína.",
      '<label class="field"><span>Como o app deve te chamar</span><input class="inp" id="p-name" type="text" autocomplete="given-name" placeholder="Seu nome"></label>'
      +'<div class="frow"><label class="field"><span>Sexo</span>'+sel("p-sex","",[["","Prefiro não dizer"],["feminino","Feminino"],["masculino","Masculino"],["outro","Outro"]])+'</label>'+txt("p-age","Idade","numeric","23")+'</div>'
      +'<div class="frow3">'+txt("p-height","Altura (cm)","numeric","172")+txt("p-weight","Peso (kg)","decimal","70,5")+txt("p-goalWeight","Meta (kg)","decimal","opcional")+'</div>'
      +'<p class="err" id="onbErr" role="alert"></p>')
    +step(2,"Seu objetivo","",
      '<label class="field"><span>O que você quer agora</span>'+sel("p-goal",p.goal,[["perder","Perder gordura"],["manter","Manter o peso"],["ganhar","Ganhar massa"]])+'</label>'
      +'<label class="field"><span>Experiência com treino</span>'+sel("p-level",p.level,[["iniciante","Iniciante"],["intermediario","Intermediário"],["avancado","Avançado"]])+'</label>'
      +'<label class="field"><span>Atividade no dia a dia, fora do treino</span>'+sel("p-activity",p.activity,[["sedentario","Sedentária (sentado quase o dia todo)"],["leve","Leve (anda um pouco)"],["moderado","Moderada (em pé ou andando boa parte do dia)"],["alto","Alta (trabalho físico)"]])+'</label>')
    +step(3,"Seu treino","O assistente só usa o que você tem.",
      '<label class="field"><span>Onde você treina</span>'+sel("p-local",p.local,[["academia","Academia"],["casa","Em casa"],["ambos","Academia e casa"]])+'</label>'
      +'<div class="field"><span>Equipamentos disponíveis</span><div class="checks">'+EQUIP.map(q=>'<label><input type="checkbox" data-eq value="'+esc(q)+'"><span>'+esc(q)+'</span></label>').join("")+'</div></div>'
      +'<div class="frow"><label class="field"><span>Dias por semana</span>'+sel("p-days",p.days,[[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"]])+'</label><label class="field"><span>Minutos por treino</span>'+sel("p-minutes",p.minutes,[[20,"20"],[30,"30"],[40,"40"],[45,"45"],[60,"60"],[75,"75"],[90,"90"]])+'</label></div>')
    +step(4,"Alimentação e rotina","Opcional, mas ajuda o assistente a acertar o cardápio e os horários.",
      '<label class="field"><span>Restrições, alergias e o que você não come</span><textarea class="inp" id="p-food" placeholder="Sem lactose, não como peixe…"></textarea></label>'
      +'<label class="field"><span>Sua rotina</span><textarea class="inp" id="p-routine" placeholder="Acordo 6h45, estudo 8h30–11h30 e 14h–15h30, treino 16h45, durmo 23h30"></textarea></label>')
    +step(5,"Como começar","",'<div class="target" id="onbTarget"></div><div class="radios" id="onbFrom"></div><p class="hint" style="margin-top:12px">Tudo pode ser editado depois. Este app não substitui nutricionista nem educador físico.</p>');
}
function openOnboarding(startStep){
  closeSheet();
  onbFirst=!S.index.profiles.length;
  onbStep=startStep||0; onbMode="form";
  $("onbBody").innerHTML=onbHTML();
  $("onb").hidden=false;
  renderOnbStep();
}
function closeOnboarding(){$("onb").hidden=true;$("onbBody").innerHTML="";}
function renderOnbStep(){
  $("onbDots").hidden=false; $("onbSkip").hidden=false; $("onbNext").disabled=false;
  document.querySelectorAll(".onb-step").forEach(x=>{x.hidden=+x.dataset.step!==onbStep;});
  $("onbDots").innerHTML=Array.from({length:ONB_STEPS},(_,i)=>'<i class="'+(i===onbStep?'on':i<onbStep?'done':'')+'"></i>').join("");
  $("onbBack").hidden=onbStep===0;
  $("onbNext").textContent=onbStep===0?"Criar meu perfil":onbStep===ONB_STEPS-1?(agentReady()?"Montar meu plano":"Criar perfil"):"Continuar";
  $("onbSkip").textContent=onbFirst?"Ver um exemplo":"Cancelar";
  if(onbStep===ONB_STEPS-1){
    const t=calcTargets(readProfile());
    $("onbTarget").innerHTML=t?'Sua meta inicial: <b>'+fmt(t.kcal)+' kcal</b> por dia, com '+t.p+' g de proteína e '+fmtL(t.water)+' L de água.':'Sem idade, altura e peso o app não calcula suas metas; você pode preencher depois.';
    const ia=agentReady(), cur=(document.querySelector('input[name="p-from"]:checked')||{}).value;
    const r=(v,t,small,on)=>'<label><input type="radio" name="p-from" value="'+v+'"'+(on?' checked':'')+'><span>'+t+'<small>'+small+'</small></span></label>';
    $("onbFrom").innerHTML=ia
      ?'<p class="note" style="margin:0 0 10px;color:var(--fg)">Ao concluir, o assistente monta tudo a partir do que você contou: as metas, o cardápio nos seus horários, os treinos da semana com o descanso de cada exercício, a sua rotina, os lembretes e a lista de compras. Leva menos de um minuto.</p>'
        +'<details class="tip"'+(cur&&cur!=="ia"?' open':'')+'><summary>Prefiro começar de um modelo pronto</summary><div class="radios" style="margin-top:8px">'
        +r("ia","Montado pelo assistente","Recomendado.",!cur||cur==="ia")
        +r("academia","Modelo de academia","Divisão superior e inferior com esteira. Não usa os seus dados.",cur==="academia")
        +r("casa","Modelo em casa","Corda, flexões e abdominais. Não usa os seus dados.",cur==="casa")+'</div></details>'
      :r("academia","Modelo de academia","Divisão superior e inferior com esteira.",cur!=="casa")
        +r("casa","Modelo em casa","Corda, flexões e abdominais, sem equipamento.",cur==="casa");
  }
  $("onbBody").scrollTop=0;
}
function onbValidate(){
  if(onbStep!==1) return true;
  const g=id=>$(id).value.trim(), errs=[];
  if(!g("p-name")) errs.push(["p-name","Escreva como o app deve te chamar."]);
  const a=num(g("p-age"),NaN), h=num(g("p-height"),NaN), w=num(g("p-weight"),NaN);
  if(!(a>=12&&a<=100)) errs.push(["p-age","Coloque sua idade, entre 12 e 100."]);
  if(!(h>=120&&h<=230)) errs.push(["p-height","Coloque a altura em centímetros, como 172."]);
  if(!(w>=30&&w<=300)) errs.push(["p-weight","Coloque o peso em quilos, como 70,5."]);
  $("onbErr").textContent=errs.map(e=>e[1]).join(" ");
  if(errs.length){$(errs[0][0]).focus();return false;}
  return true;
}
$("onbNext").addEventListener("click",()=>{
  if(onbMode==="done"){closeOnboarding();show("hoje");return;}
  if(onbMode==="setup") return;
  if(!onbValidate()) return;
  if(onbStep<ONB_STEPS-1){onbStep++;renderOnbStep();return;}
  const p=readProfile(), from=(document.querySelector('input[name="p-from"]:checked')||{}).value||(agentReady()?"ia":"academia");
  if(from!=="ia") closeOnboarding();
  createProfile(p,from);
});
$("onbBack").addEventListener("click",()=>{if(onbStep>0){onbStep--;renderOnbStep();}});
$("onbSkip").addEventListener("click",()=>{
  if(onbFirst){try{sessionStorage.setItem("mb-onb-skip","1");}catch(e){}}
  closeOnboarding();
  if(onbFirst) toast("Este é um exemplo. Toque em Criar meu perfil quando quiser começar.");
});
function maybeOnboard(){
  if(S.index.profiles.length) return;
  let skip=false; try{skip=sessionStorage.getItem("mb-onb-skip")==="1";}catch(e){}
  if(!skip) openOnboarding(0);
}

