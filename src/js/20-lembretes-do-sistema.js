/* ---------- lembretes do sistema: água, refeições e treino ---------- */
// Notificações avulsas para os próximos dias, refeitas sempre que o plano ou o dia mudam e quando o app abre.
// Assim um lembrete some quando a refeição é marcada, a meta de água é batida ou o treino de hoje muda.
const RBASE=10000, RDAYS=10;
function loadRemind(){
  let c={}; try{c=JSON.parse(localStorage.getItem("mb-remind")||"{}")||{};}catch(e){}
  const w=c.water||{}, m=c.meals||{}, l=c.lift||{};
  return {enabled:!!c.enabled, asked:!!c.asked,
    water:{on:w.on!==false, every:[1,1.5,2,3].includes(w.every)?w.every:2, from:[6,7,8,9,10].includes(w.from)?w.from:8, to:[19,20,21,22,23].includes(w.to)?w.to:22},
    meals:{on:m.on!==false, lead:[0,15,30].includes(m.lead)?m.lead:0},
    lift:{on:l.on!==false, lead:[0,15,30,60].includes(l.lead)?l.lead:30}};
}
let remindCfg=loadRemind(), remindT=null, remindChannel=false;
function saveRemind(){try{localStorage.setItem("mb-remind",JSON.stringify(remindCfg));}catch(e){}}
function syncReminders(){if(!CAP.LocalNotifications)return;clearTimeout(remindT);remindT=setTimeout(doSyncReminders,1200);}
async function askRemindPermission(){
  const LN=CAP.LocalNotifications; if(!LN) return false;
  try{let p=await LN.checkPermissions();if(p.display!=="granted")p=await LN.requestPermissions();return p.display==="granted";}catch(e){return false;}
}
function leadText(min){return min>=60?(min/60)+" h":min+" min";}
function buildReminders(){
  const out=[], now=Date.now();
  const lift=S.plan.blocks.find(b=>b.type==="lift");
  for(let d=0;d<RDAYS;d++){
    const base=new Date(); base.setHours(0,0,0,0); base.setDate(base.getDate()+d);
    const isToday=d===0, di=(base.getDay()+6)%7;
    const at=mins=>{const x=new Date(base);x.setHours(Math.floor(mins/60),mins%60,0,0);return x;};
    const add=(slot,mins,title,body,tab)=>{if(mins<0||mins>=1440)return;const t=at(mins);if(t.getTime()<=now+30000)return;out.push({id:RBASE+d*100+slot,title,body,at:t,tab});};
    if(remindCfg.water.on&&!(isToday&&S.log.water>=S.plan.meta.water)){
      const step=Math.round(remindCfg.water.every*60);
      for(let k=0,mins=remindCfg.water.from*60;mins<=remindCfg.water.to*60&&k<20;mins+=step,k++)
        add(k,mins,"Hora de beber água","Meta de hoje: "+fmtL(S.plan.meta.water)+" L. Quando beber, toque em +250 ml no app.","hoje");
    }
    if(remindCfg.meals.on){
      (isToday?todayMeals():S.plan.meals).slice(0,20).forEach((m,i)=>{
        if(isToday&&S.log.mealsDone.includes(m.id)) return;
        add(20+i,toMin(m.h)-remindCfg.meals.lead,m.t+" às "+m.h.replace(":","h"),(m.sum?m.sum+". ":"")+m.kcal+" kcal.","hoje");
      });
    }
    if(remindCfg.lift.on&&lift){
      const sess=isToday?todaySession():(planKey(di)?S.plan.sessions[planKey(di)]:null);
      if(sess) add(40,toMin(lift.h)-remindCfg.lift.lead,(remindCfg.lift.lead?"Treino em "+leadText(remindCfg.lift.lead):"Hora do treino")+": "+sess.name,
        sess.ex.length+" exercícios"+(sess.dur?", "+sess.dur:"")+". Começa às "+lift.h.replace(":","h")+".","treino");
    }
  }
  return out;
}
async function doSyncReminders(){
  const LN=CAP.LocalNotifications; if(!LN) return;
  try{
    const pend=await LN.getPending();
    const old=((pend&&pend.notifications)||[]).filter(n=>n.id>=RBASE&&n.id<RBASE+RDAYS*100).map(n=>({id:n.id}));
    if(old.length) await LN.cancel({notifications:old});
    if(S.example||!remindCfg.enabled) return;
    const perm=await LN.checkPermissions(); if(perm.display!=="granted") return;
    if(!remindChannel){try{await LN.createChannel({id:"lembretes",name:"Lembretes",description:"Água, refeições e treino",importance:4,visibility:1,vibration:true});}catch(e){}remindChannel=true;}
    const list=buildReminders();
    if(list.length) await LN.schedule({notifications:list.map(n=>({id:n.id,title:n.title,body:n.body,channelId:"lembretes",extra:{tab:n.tab},schedule:{at:n.at,allowWhileIdle:true}}))});
  }catch(e){}
}
function remindSettings(){
  if(!CAP.LocalNotifications) return '<p class="sec-t">Lembretes</p><p class="note">Os lembretes de água, refeições e treino funcionam no app do celular.</p>';
  const c=remindCfg, sel=(id,cur,opts)=>'<select class="inp" id="'+id+'">'+opts.map(o=>opt(o[0],o[1],cur)).join("")+'</select>';
  const chk=(id,on,label)=>'<div class="checks"><label><input type="checkbox" id="'+id+'"'+(on?' checked':'')+'><span>'+label+'</span></label></div>';
  const hours=a=>a.map(h=>[h,h+"h"]);
  const lift=S.plan.blocks.find(b=>b.type==="lift");
  return '<p class="sec-t">Lembretes</p>'
    +'<div class="checks" style="margin-bottom:10px"><label><input type="checkbox" id="r-on"'+(c.enabled?' checked':'')+'><span>Ligar lembretes no celular</span></label></div>'
    +'<div id="r-box"'+(c.enabled?'':' hidden')+'>'
    +'<div class="rgroup">'+chk("r-water",c.water.on,"Água")+'<div class="frow3" style="margin-top:8px"><label class="field"><span>A cada</span>'+sel("r-every",c.water.every,[[1,"1 h"],[1.5,"1h30"],[2,"2 h"],[3,"3 h"]])+'</label><label class="field"><span>Das</span>'+sel("r-from",c.water.from,hours([6,7,8,9,10]))+'</label><label class="field"><span>Até as</span>'+sel("r-to",c.water.to,hours([19,20,21,22,23]))+'</label></div></div>'
    +'<div class="rgroup">'+chk("r-meals",c.meals.on,"Refeições")+'<label class="field" style="margin-top:8px"><span>Quando avisar</span>'+sel("r-mlead",c.meals.lead,[[0,"No horário da refeição"],[15,"15 min antes"],[30,"30 min antes"]])+'</label></div>'
    +'<div class="rgroup">'+chk("r-lift",c.lift.on,"Treino")+'<label class="field" style="margin-top:8px"><span>Quando avisar</span>'+sel("r-llead",c.lift.lead,[[0,"No horário do treino"],[15,"15 min antes"],[30,"30 min antes"],[60,"1 h antes"]])+'</label>'
      +(lift?'<p class="hint" style="margin-top:-4px">Treino às '+esc(lift.h.replace(":","h"))+', só nos dias de treino.</p>':'<p class="hint" style="margin-top:-4px;color:var(--warn)">Seu plano não tem horário de treino. Em Hoje, toque em Editar e adicione um compromisso do tipo "Horário do treino".</p>')+'</div>'
    +'<p class="hint">Não tocam: refeições já marcadas e água depois da meta batida. Os lembretes cobrem os próximos '+RDAYS+' dias e se renovam sempre que você abre o app.</p>'
    +'</div>';
}
function bindRemindSettings(){
  if(!$("r-on")) return;
  const read=()=>{
    const g=id=>$(id), n=id=>Number(g(id).value);
    remindCfg.water={on:g("r-water").checked,every:n("r-every"),from:n("r-from"),to:n("r-to")};
    remindCfg.meals={on:g("r-meals").checked,lead:n("r-mlead")};
    remindCfg.lift={on:g("r-lift").checked,lead:n("r-llead")};
    saveRemind(); syncReminders();
  };
  $("r-on").addEventListener("change",async()=>{
    const want=$("r-on").checked;
    if(want){
      const ok=await askRemindPermission();
      if(!ok){$("r-on").checked=false;toast("As notificações estão bloqueadas. Libere em Configurações do Android, Apps, Mesa e Barra, Notificações.");return;}
    }
    remindCfg.enabled=want; remindCfg.asked=true; $("r-box").hidden=!want; read(); renderBanners();
    if(want) toast("Lembretes ligados");
  });
  ["r-water","r-every","r-from","r-to","r-meals","r-mlead","r-lift","r-llead"].forEach(id=>$(id).addEventListener("change",read));
}

