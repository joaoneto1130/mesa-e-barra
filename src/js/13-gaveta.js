/* ---------- gaveta ---------- */
function openSheet(title,body,foot,mount){
  $("sheetTitle").textContent=title; $("sheetBody").innerHTML=body; $("sheetFoot").innerHTML=foot;
  $("sheet").hidden=false; $("sheetBody").scrollTop=0; $("sheetBox").focus();
  if(mount) mount();
}
function closeSheet(){$("sheet").hidden=true;const b=$("sheetBox");b.style.transform="";b.style.transition="";}
// arrastar a gaveta para baixo fecha
(function(){
  const box=$("sheetBox"); let y0=null, dy=0;
  const start=e=>{if(e.target.closest("button"))return;y0=e.touches[0].clientY;dy=0;box.style.transition="none";};
  const move=e=>{if(y0===null)return;dy=Math.max(0,e.touches[0].clientY-y0);box.style.transform="translateY("+dy+"px)";};
  const end=()=>{
    if(y0===null) return; y0=null;
    box.style.transition="transform .18s ease-out";
    if(dy>90){box.style.transform="translateY(100%)";setTimeout(closeSheet,170);}
    else box.style.transform="";
  };
  [box.querySelector(".sheet-grip"),box.querySelector(".sheet-h")].forEach(h=>{
    h.addEventListener("touchstart",start,{passive:true});
    h.addEventListener("touchmove",move,{passive:true});
    h.addEventListener("touchend",end);
  });
})();
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",closeSheet));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("sheet").hidden)closeSheet();});
function armDelete(btn,fn){btn.addEventListener("click",()=>{if(btn.dataset.armed){fn();}else{btn.dataset.armed="1";btn.textContent="Toque de novo para excluir";}});}
const val=id=>$(id).value;
const opt=(v,l,cur)=>'<option value="'+esc(v)+'"'+(String(cur)===String(v)?' selected':'')+'>'+esc(l)+'</option>';

/* refeição */
function foodRow(f){return '<div class="food-row"><input class="inp" data-q placeholder="150 g" value="'+esc(f[0])+'" aria-label="Quantidade"><input class="inp" data-n placeholder="alimento" value="'+esc(f[1])+'" aria-label="Alimento"><button class="mini" type="button" data-rm aria-label="Remover alimento">'+icon("x")+'</button><input class="inp alt-inp" data-a placeholder="troca opcional (ex.: ou 130 g de tilápia)" value="'+esc(f[2]||"")+'" aria-label="Troca"></div>';}
function editMeal(i){
  const isNew=i<0, m=isNew?{id:"m"+Date.now().toString(36),h:"10:00",t:"",sum:"",kcal:0,p:0,c:0,g:0,foods:[["",""]]}:S.plan.meals[i];
  openSheet(isNew?"Nova refeição":"Editar refeição",
    '<div class="frow"><label class="field"><span>Nome</span><input class="inp" id="f-t" value="'+esc(m.t)+'" placeholder="Lanche da tarde"></label><label class="field"><span>Horário</span><input class="inp" type="time" id="f-h" value="'+esc(m.h)+'"></label></div>'
    +'<div class="field"><span>Alimentos</span><div id="f-foods">'+m.foods.map(foodRow).join("")+'</div><button class="add-btn" type="button" id="f-addfood" style="margin:0">+ Alimento</button></div>'
    +'<div class="frow4"><label class="field"><span>kcal</span><input class="inp" type="number" inputmode="numeric" id="f-kcal" value="'+m.kcal+'"></label><label class="field"><span>Prot. g</span><input class="inp" type="number" inputmode="numeric" id="f-p" value="'+m.p+'"></label><label class="field"><span>Carb. g</span><input class="inp" type="number" inputmode="numeric" id="f-c" value="'+m.c+'"></label><label class="field"><span>Gord. g</span><input class="inp" type="number" inputmode="numeric" id="f-g" value="'+m.g+'"></label></div>'
    +'<p class="hint" id="f-calc"></p>'
    +(S.plan.features.recipes?'<label class="field"><span>Modo de preparo</span><textarea class="inp" id="f-prep">'+esc(m.prep||"")+'</textarea></label>':'')
    +(agentReady()?'<button class="btn soft small" type="button" id="f-est" style="width:100%">Calcular macros com o assistente</button>':''),
    (isNew?'':'<button class="btn danger" type="button" id="f-del">Excluir</button>')+'<button class="btn" type="button" id="f-save">Salvar</button>',
    ()=>{
      const foods=$("f-foods");
      const bindRm=()=>foods.querySelectorAll("[data-rm]").forEach(b=>{b.onclick=()=>{b.closest(".food-row").remove();};});
      bindRm();
      $("f-addfood").onclick=()=>{foods.insertAdjacentHTML("beforeend",foodRow(["","",""]));bindRm();foods.lastElementChild.querySelector("[data-q]").focus();};
      const calc=()=>{const k=num(val("f-p"))*4+num(val("f-c"))*4+num(val("f-g"))*9;$("f-calc").textContent="Pelos macros: cerca de "+fmt(Math.round(k))+" kcal.";};
      ["f-p","f-c","f-g"].forEach(id=>$(id).addEventListener("input",calc)); calc();
      const readFoods=()=>[...foods.querySelectorAll(".food-row")].map(r=>[r.querySelector("[data-q]").value,r.querySelector("[data-n]").value,r.querySelector("[data-a]").value]).filter(f=>f[1].trim());
      if($("f-est")) $("f-est").onclick=async()=>{
        const list=readFoods(); if(!list.length){$("f-calc").textContent="Adicione os alimentos primeiro.";return;}
        const b=$("f-est"); b.disabled=true; b.textContent="Calculando…";
        try{
          const r=await aiJSON("Você estima valores nutricionais de refeições.",[{role:"user",content:"Estime calorias e macronutrientes desta refeição, usando a tabela TACO como referência para alimentos brasileiros. Responda só com JSON no formato {\"kcal\":número,\"p\":número,\"c\":número,\"g\":número}, valores inteiros, p/c/g em gramas.\n\n"+list.map(f=>"- "+f[0]+" "+f[1]).join("\n")}],{tier:"quick"});
          ["kcal","p","c","g"].forEach(k=>{if(Number.isFinite(Number(r&&r[k])))$("f-"+k).value=Math.round(Number(r[k]));});
          calc(); $("f-calc").textContent+=" Valores estimados pelo assistente; confira se quiser precisão.";
        }catch(e){$("f-calc").textContent=ERR_COPY[e&&e.code]||"Não deu para calcular agora. Preencha à mão ou tente de novo.";}
        b.disabled=false; b.textContent="Calcular macros com o assistente";
      };
      $("f-save").onclick=()=>{
        const nm=normMeal({id:m.id,h:val("f-h"),t:val("f-t")||"Refeição",sum:"",kcal:val("f-kcal"),p:val("f-p"),c:val("f-c"),g:val("f-g"),foods:readFoods(),prep:$("f-prep")?val("f-prep"):m.prep},0);
        nm.id=m.id;
        if(isNew) S.plan.meals.push(nm); else S.plan.meals[i]=nm;
        S.plan.meals.sort((a,b)=>dayMin(a.h)-dayMin(b.h));
        savePlan(); closeSheet(); renderAll(); toast(isNew?"Refeição adicionada":"Refeição salva");
      };
      if($("f-del")) armDelete($("f-del"),()=>{S.plan.meals.splice(i,1);savePlan();closeSheet();renderAll();toast("Refeição excluída");});
    });
}
function editMeta(){
  const m=S.plan.meta, t=calcTargets(S.plan.profile);
  openSheet("Metas diárias",
    '<div class="frow"><label class="field"><span>Calorias (kcal)</span><input class="inp" type="number" inputmode="numeric" id="f-kcal" value="'+m.kcal+'"></label><label class="field"><span>Água (L)</span><input class="inp" type="number" inputmode="decimal" step="0.1" id="f-w" value="'+m.water+'"></label></div>'
    +'<div class="frow3"><label class="field"><span>Proteína g</span><input class="inp" type="number" inputmode="numeric" id="f-p" value="'+m.p+'"></label><label class="field"><span>Carbo g</span><input class="inp" type="number" inputmode="numeric" id="f-c" value="'+m.c+'"></label><label class="field"><span>Gordura g</span><input class="inp" type="number" inputmode="numeric" id="f-g" value="'+m.g+'"></label></div>'
    +(t?'<button class="btn soft small" type="button" id="f-calcp" style="width:100%">Usar o cálculo pelo perfil: '+fmt(t.kcal)+' kcal</button><p class="hint" style="margin-top:8px">Cálculo de Mifflin-St Jeor com seu nível de atividade e objetivo. É um ponto de partida; ajuste pelo seu resultado nas próximas semanas.</p>':'<p class="hint">Preencha idade, altura e peso no perfil para o app sugerir as metas.</p>'),
    '<button class="btn" type="button" id="f-save">Salvar metas</button>',
    ()=>{
      if($("f-calcp")) $("f-calcp").onclick=()=>{$("f-kcal").value=t.kcal;$("f-p").value=t.p;$("f-c").value=t.c;$("f-g").value=t.g;$("f-w").value=t.water;};
      $("f-save").onclick=()=>{S.plan.meta=normMeta({kcal:val("f-kcal"),p:val("f-p"),c:val("f-c"),g:val("f-g"),water:val("f-w")},S.plan.meta);savePlan();closeSheet();renderAll();toast("Metas salvas");};
    });
}

/* exercício, treino e dia */
const RESTS=["","30 s","45 s","60 s","90 s","2 min","3 min"];
function editExercise(i){
  const v=viewed(); if(!v.tgt) return;
  const s=getSess(v.tgt), isNew=i<0;
  const e=isNew?{n:"",s:3,r:"10–12",load:"",rest:"60 s",cardio:false,bar:false}:s.ex[i];
  openSheet(isNew?"Novo exercício":"Editar exercício",
    '<label class="field"><span>Nome</span><input class="inp" id="f-n" value="'+esc(e.n)+'" placeholder="Supino reto, pular corda…"></label>'
    +'<div class="checks" style="margin-bottom:12px"><label><input type="radio" name="f-kind" value="forca"'+(e.cardio?'':' checked')+'><span>Força</span></label><label><input type="radio" name="f-kind" value="cardio"'+(e.cardio?' checked':'')+'><span>Cardio</span></label></div>'
    +'<div class="frow"><label class="field"><span>Séries ou rounds</span><input class="inp" type="number" inputmode="numeric" min="1" max="12" id="f-s" value="'+e.s+'"></label><label class="field"><span>Repetições ou tempo</span><input class="inp" id="f-r" value="'+esc(e.r)+'" placeholder="8–10 ou 20 min"></label></div>'
    +'<label class="field"><span>Carga ou detalhe</span><input class="inp" id="f-load" value="'+esc(e.load||"")+'" placeholder="18 kg cada, 6 km/h inclinação 5%…"></label>'
    +'<div class="checks" style="margin-bottom:12px"><label><input type="checkbox" id="f-bar"'+(e.bar?' checked':'')+'><span>Barra olímpica (mostra as anilhas)</span></label></div>'
    +'<label class="field" id="f-kgwrap"'+(e.bar?'':' hidden')+'><span>Peso total na barra (kg)</span><input class="inp" type="number" inputmode="decimal" step="0.5" id="f-kg" value="'+(e.kg||"")+'"></label>'
    +'<label class="field"><span>Descanso entre séries</span><select class="inp" id="f-rest">'+RESTS.map(r=>opt(r,r||"Sem descanso",e.rest)).join("")+(RESTS.includes(e.rest)?'':opt(e.rest,e.rest,e.rest))+'</select></label>'
    +(S.plan.features.videos?'<label class="field"><span>Vídeo (link do YouTube, opcional)</span><input class="inp" id="f-video" value="'+esc(e.video||"")+'" placeholder="https://youtube.com/shorts/…"></label><label class="field"><span>Busca do vídeo</span><input class="inp" id="f-vq" value="'+esc(e.videoQuery||"")+'" placeholder="'+esc((e.n||"exercício")+" execução")+'"></label>':'')
    +(S.plan.features.tips?'<label class="field"><span>Dicas de execução</span><textarea class="inp" id="f-tips">'+esc(e.tips||"")+'</textarea></label>':'')
    +(v.tgt.kind==="today"?'<p class="hint">Este é o treino ajustado de hoje. Mudanças aqui valem só para hoje.</p>':''),
    (isNew?'':'<button class="btn danger" type="button" id="f-del">Excluir</button>')+'<button class="btn" type="button" id="f-save">Salvar</button>',
    ()=>{
      $("f-bar").onchange=()=>{$("f-kgwrap").hidden=!$("f-bar").checked;};
      $("f-save").onclick=()=>{
        const ne=normEx({n:val("f-n")||"Exercício",s:val("f-s"),r:val("f-r"),load:val("f-load"),rest:val("f-rest"),cardio:document.querySelector('input[name="f-kind"]:checked').value==="cardio",bar:$("f-bar").checked,kg:val("f-kg"),video:$("f-video")?val("f-video"):e.video,videoQuery:$("f-vq")?val("f-vq"):e.videoQuery,tips:$("f-tips")?val("f-tips"):e.tips});
        const ns=clone(s); if(isNew) ns.ex.push(ne); else ns.ex[i]=ne;
        putSess(v.tgt,ns); closeSheet(); renderAll(); toast(isNew?"Exercício adicionado":"Exercício salvo");
      };
      if($("f-del")) armDelete($("f-del"),()=>{const ns=clone(s);ns.ex.splice(i,1);if(v.isToday)S.log.sets={};putSess(v.tgt,ns);closeSheet();renderAll();toast("Exercício excluído");});
    });
}
function editSession(){
  const v=viewed(); if(!v.tgt) return;
  const s=getSess(v.tgt);
  openSheet("Editar treino",
    '<label class="field"><span>Nome do treino</span><input class="inp" id="f-n" value="'+esc(s.name)+'"></label><label class="field"><span>Duração</span><input class="inp" id="f-d" value="'+esc(s.dur)+'" placeholder="cerca de 50 min"></label>',
    (v.tgt.kind==="plan"?'<button class="btn danger" type="button" id="f-del">Excluir treino</button>':'')+'<button class="btn" type="button" id="f-save">Salvar</button>',
    ()=>{
      $("f-save").onclick=()=>{const ns=clone(s);ns.name=str(val("f-n")||"Treino",30);ns.dur=str(val("f-d"),30);putSess(v.tgt,ns);closeSheet();renderAll();toast("Treino salvo");};
      if($("f-del")) armDelete($("f-del"),()=>{delete S.plan.sessions[v.tgt.key];S.plan.week=normWeek(S.plan.week,S.plan.sessions);savePlan();closeSheet();renderAll();toast("Treino excluído");});
    });
}
function editDay(){
  const w=S.plan.week[selDay]||{}, keys=Object.keys(S.plan.sessions);
  openSheet("Treino de "+W_D[selDay].toLowerCase(),
    '<div class="radios">'+keys.map(k=>'<label><input type="radio" name="f-day" value="'+esc(k)+'"'+(w.key===k?' checked':'')+'><span>'+esc(S.plan.sessions[k].name)+'<small>'+S.plan.sessions[k].ex.length+' exercícios</small></span></label>').join("")
    +'<label><input type="radio" name="f-day" value=""'+(w.key?'':' checked')+'><span>Descanso</span></label></div>'
    +(selDay===todayIdx&&S.log.session?'<p class="hint" style="margin-top:12px">Hoje tem um treino ajustado. Escolher aqui volta hoje para o plano.</p>':''),
    '<button class="btn" type="button" id="f-save">Salvar</button>',
    ()=>{$("f-save").onclick=()=>{
      const k=document.querySelector('input[name="f-day"]:checked').value||null;
      S.plan.week[selDay]={key:k,label:k?"":"Descanso"};
      if(selDay===todayIdx&&S.log.session){delete S.log.session;S.log.sets={};saveLog();}
      savePlan(); closeSheet(); renderAll();
    };});
}
function newSession(){
  const key="t"+Date.now().toString(36);
  S.plan.sessions[key]={name:"Novo treino",dur:"",ex:[]};
  S.plan.week[selDay]={key,label:""};
  if(selDay===todayIdx&&S.log.session){delete S.log.session;S.log.sets={};saveLog();}
  savePlan(); renderAll(); editSession();
}

/* compromisso */
function editBlock(i){
  const isNew=i<0, b=isNew?{h:"09:00",type:"study",t:"",d:"",side:""}:S.plan.blocks[i];
  openSheet(isNew?"Novo compromisso":"Editar compromisso",
    '<div class="frow"><label class="field"><span>Horário</span><input class="inp" type="time" id="f-h" value="'+esc(b.h)+'"></label><label class="field"><span>Tipo</span><select class="inp" id="f-type">'+Object.keys(BLOCK_TYPES).map(k=>opt(k,BLOCK_TYPES[k],b.type)).join("")+'</select></label></div>'
    +'<label class="field"><span>Título</span><input class="inp" id="f-t" value="'+esc(b.t)+'" placeholder="TCC: escrever a introdução"></label>'
    +'<label class="field"><span>Detalhe</span><input class="inp" id="f-d" value="'+esc(b.d)+'" placeholder="Até 11h30, na biblioteca."></label>'
    +'<label class="field"><span>Duração</span><input class="inp" id="f-side" value="'+esc(b.side)+'" placeholder="2 h"></label>'
    +'<p class="hint">No tipo "Horário do treino", o título é trocado pelo treino do dia.</p>',
    (isNew?'':'<button class="btn danger" type="button" id="f-del">Excluir</button>')+'<button class="btn" type="button" id="f-save">Salvar</button>',
    ()=>{
      $("f-save").onclick=()=>{
        const nb=normBlocks([{h:val("f-h"),type:val("f-type"),t:val("f-t")||BLOCK_TYPES[val("f-type")],d:val("f-d"),side:val("f-side")}])[0];
        const list=S.plan.blocks.filter((_,j)=>j!==i);
        if(nb.type==="lift") list.forEach(x=>{if(x.type==="lift")x.type="other";});
        list.push(nb); S.plan.blocks=normBlocks(list);
        savePlan(); closeSheet(); renderAll(); toast("Compromisso salvo");
      };
      if($("f-del")) armDelete($("f-del"),()=>{S.plan.blocks.splice(i,1);savePlan();closeSheet();renderAll();toast("Compromisso excluído");});
    });
}

/* peso */
function weighIn(){
  const last=S.plan.weighIns[S.plan.weighIns.length-1];
  openSheet("Registrar peso",
    '<label class="field"><span>Peso de hoje (kg)</span><input class="inp" type="number" inputmode="decimal" step="0.1" id="f-kg" value="'+(last?last.kg:(S.plan.profile.weight||""))+'"></label><p class="hint">Em jejum, depois de ir ao banheiro. Um registro por dia; registrar de novo substitui o de hoje.</p>'
    +(S.example?'<p class="hint">No exemplo, o registro não é salvo.</p>':''),
    '<button class="btn" type="button" id="f-save">Salvar</button>',
    ()=>{$("f-save").onclick=()=>{
      const kg=num(val("f-kg")); if(!(kg>20&&kg<400)){$("f-kg").focus();return;}
      if(!S.example){S.plan.weighIns=S.plan.weighIns.filter(w=>w.date!==todayISO).concat([{date:todayISO,kg:Math.round(kg*10)/10}]).sort((a,b)=>a.date<b.date?-1:1);savePlan();}
      closeSheet(); renderAll(); toast("Peso registrado: "+fmtL(kg)+" kg");
    };});
}

