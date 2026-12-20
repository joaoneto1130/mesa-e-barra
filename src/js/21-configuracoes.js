/* ---------- configurações ---------- */
const APP_VERSION="1.5";
function trainSettings(){
  const r=(v,t,small,show)=>show===false?'':'<label><input type="radio" name="s-alarm" value="'+v+'"'+(trainCfg.alarm===v?' checked':'')+'><span>'+t+'<small>'+small+'</small></span></label>';
  return '<p class="sec-t">Descanso entre séries</p><p class="hint" style="margin-top:0">O tempo de cada descanso vem do exercício, como o assistente montou no plano.</p><div class="radios">'
    +r("notif","Notificação do app","Toca e vibra no fim do descanso, mesmo com a tela desligada.",!!CAP.LocalNotifications)
    +r("clock","Timer do relógio do celular","Cria um timer no app Relógio, que toca como alarme.",!!CAP.MbTimer)
    +r("app","Só na tela do app","Bipe e vibração apenas com o app aberto.")
    +'</div><div class="checks" style="margin-top:10px;flex-direction:column;align-items:flex-start"><label><input type="checkbox" id="s-auto"'+(trainCfg.autoRest?' checked':'')+'><span>Começar o descanso ao marcar uma série</span></label><label><input type="checkbox" id="s-awake"'+(trainCfg.keepAwake?' checked':'')+'><span>Manter a tela ligada na aba Treino</span></label></div>';
}
function bindTrainSettings(){
  const save=()=>{
    const a=document.querySelector('input[name="s-alarm"]:checked');
    trainCfg={alarm:a?a.value:trainCfg.alarm,autoRest:$("s-auto").checked,keepAwake:$("s-awake").checked};
    saveTrain(); updateWakeLock();
    if(trainCfg.alarm==="notif") ensureNotif();
  };
  document.querySelectorAll('input[name="s-alarm"],#s-auto,#s-awake').forEach(x=>x.addEventListener("change",save));
}
function settingsSheet(){
  const g=AIcfg.gemini, u=usageToday();
  const radio=(name,v,cur,title,small)=>'<label><input type="radio" name="'+name+'" value="'+v+'"'+(cur===v?' checked':'')+'><span>'+title+'<small>'+small+'</small></span></label>';
  const aiPart='<p class="sec-t">Assistente</p><div class="radios">'
    +radio("s-prov","auto",AIcfg.provider,"Automático","Claude quando o app está aberto no claude.ai; Gemini fora dele.")
    +radio("s-prov","gemini",AIcfg.provider,"Sempre Gemini",IN_CLAUDE?"Aqui no claude.ai o Gemini é bloqueado pela rede. Funciona no app aberto pelo computador ou hospedado.":"Usa a sua chave ou o seu servidor.")
    +radio("s-prov","claude",AIcfg.provider,"Sempre Claude","Só funciona dentro do claude.ai. Gasta o limite de uso de quem conversa.")
    +'</div><p class="sec-t">Gemini</p>'
    +'<div class="checks" style="margin-bottom:12px"><label><input type="radio" name="s-mode" value="key"'+(g.mode==="key"?' checked':'')+'><span>Chave neste aparelho</span></label><label><input type="radio" name="s-mode" value="proxy"'+(g.mode==="proxy"?' checked':'')+'><span>Servidor intermediário</span></label></div>'
    +'<div id="s-keybox"'+(g.mode==="key"?'':' hidden')+'><label class="field"><span>Chave de API do Gemini</span><input class="inp" type="password" id="s-key" value="'+esc(g.key)+'" placeholder="AIza… ou AQ.…" autocomplete="off"></label><p class="hint">Fica salva só neste navegador. Use para testes. Num app para outras pessoas, use o servidor, porque uma chave guardada no aparelho pode ser copiada.</p></div>'
    +'<div id="s-proxybox"'+(g.mode==="proxy"?'':' hidden')+'><label class="field"><span>Endereço do servidor</span><input class="inp" id="s-proxy" value="'+esc(g.proxy)+'" placeholder="https://mesa-e-barra-ia.seu-nome.workers.dev"></label><label class="field"><span>Senha do app (opcional)</span><input class="inp" type="password" id="s-token" value="'+esc(g.token)+'" autocomplete="off"></label></div>'
    +'<label class="field"><span>Modelo</span><select class="inp" id="s-model">'+GEMINI_MODELS.map(m=>opt(m[0],m[1],g.model)).join("")+(GEMINI_MODELS.some(m=>m[0]===g.model)?'':opt(g.model,g.model,g.model))+'</select></label>'
    +'<p class="hint">Os modelos 2.5 só funcionam para contas que já os usavam. Contas novas usam o 3.5 Flash-Lite ou o 3.8 Flash. O 3.8 às vezes fica sobrecarregado; o Flash-Lite responde em poucos segundos.</p>'
    +'<button class="btn soft small" type="button" id="s-test" style="width:100%">Salvar e testar conexão</button>'
    +'<div class="status" id="s-status">Hoje neste aparelho: '+(u.calls||0)+' pedidos ao Gemini, '+fmt(u.tokens||0)+' tokens.</div>'
    +'<p class="hint">No plano gratuito do Gemini, o Google pode usar as conversas para melhorar os produtos dele. Nos testes, prefira dados fictícios.</p>';
  const lockedPart='<p class="sec-t">Assistente</p><div class="status">Usando '+esc(modelLabel(g.model))+'. Hoje neste aparelho: '+(u.calls||0)+' pedidos, '+fmt(u.tokens||0)+' tokens.</div>';
  const body=(AIcfg.locked?lockedPart:aiPart)
    +'<p class="sec-t">Recursos do app</p><p class="hint" style="margin-top:0">Valem para o perfil atual. O assistente também liga um recurso quando você pede.</p>'
    +Object.keys(FEATURES).map(k=>'<div class="feat"><label><input type="checkbox" data-feat="'+k+'"'+(S.plan.features[k]?' checked':'')+'><span>'+esc(FEATURES[k].t)+' <span class="pill">'+esc(FEATURES[k].where)+'</span><small>'+esc(FEATURES[k].d)+'</small></span></label></div>').join("")
    +'<p class="sec-t">Pedidos que o app ainda não tem</p>'
    +((S.plan.featureRequests||[]).length?'<ul class="foods" style="margin-top:0">'+S.plan.featureRequests.slice().reverse().map(r=>'<li><span class="qty">'+esc(r.date.split("-").reverse().slice(0,2).join("/"))+'</span><span>'+esc(r.text)+'</span></li>').join("")+'</ul>':'<p class="note">Quando alguém pedir ao assistente um recurso que não existe, o pedido aparece aqui.</p>');
  openSheet("Configurações",themePicker()+trainSettings()+remindSettings()+body+'<p class="hint" style="margin-top:18px">Mesa e Barra '+APP_VERSION+'</p>','<button class="btn" type="button" id="s-save">Salvar</button>',()=>{
    bindThemePicker(); bindTrainSettings(); bindRemindSettings();
    document.querySelectorAll('input[name="s-mode"]').forEach(r=>r.addEventListener("change",()=>{const m=document.querySelector('input[name="s-mode"]:checked').value;$("s-keybox").hidden=m!=="key";$("s-proxybox").hidden=m!=="proxy";}));
    const read=()=>{
      if(!AIcfg.locked){const proxy=val("s-proxy").trim();
      AIcfg={provider:document.querySelector('input[name="s-prov"]:checked').value,gemini:{mode:document.querySelector('input[name="s-mode"]:checked').value,key:str(val("s-key"),200),proxy:/^https:\/\//.test(proxy)?str(proxy,300):"",token:str(val("s-token"),200),model:val("s-model")}};
      saveCfg();}
      const nf={}; document.querySelectorAll("[data-feat]").forEach(c=>{nf[c.dataset.feat]=c.checked;});
      if(nf.habits&&!S.plan.habits.length) S.plan.habits=normHabits(DEFAULT_HABITS);
      S.plan.features=normFeatures(nf); savePlan();
    };
    if($("s-test")) $("s-test").onclick=async()=>{
      read();
      const st=$("s-status");
      if(!geminiConfigured()){st.className="status bad";st.textContent="Coloque a chave ou o endereço do servidor primeiro.";return;}
      st.className="status"; st.textContent="Testando…";
      try{
        const r=await geminiJSON("Responda só com JSON.",[{role:"user",content:'Responda {"ok":true,"mensagem":"uma frase curta em português dizendo que a conexão funcionou"}'}],{tier:"quick"});
        st.className="status ok"; st.textContent="Funcionou com "+modelLabel(AIcfg.gemini.model)+": "+str(r&&r.mensagem||"ok",160);
      }catch(e){st.className="status bad";st.textContent=(ERR_COPY[e&&e.code]||"O teste falhou.")+(e&&e.message?" Detalhe: "+str(e.message,200):"");}
      renderAll();
    };
    $("s-save").onclick=()=>{read();closeSheet();renderAll();toast("Configurações salvas");};
  });
}

