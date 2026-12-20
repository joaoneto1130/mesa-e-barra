/* ---------- navegação e ações ---------- */
const TABS=["hoje","dieta","treino","progresso","assistente"];
const TITLES={hoje:"Hoje",dieta:"Dieta",treino:"Treino",progresso:"Progresso",assistente:"Assistente"};
function show(id){
  tab=id;
  if(!["hoje","dieta","treino"].includes(id)&&editing){editing=false;renderAll();}
  document.querySelectorAll(".tab").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===id)));
  TABS.forEach(t=>{$(t).hidden=t!==id;});
  const sec=$(id); sec.classList.remove("enter"); void sec.offsetWidth; sec.classList.add("enter");
  $("scrTitle").textContent=TITLES[id];
  $("scroll").scrollTop=0;
  renderHeader(); renderAgent();
  if(id==="treino"){const chips=$("week"),on=chips.querySelector('[aria-pressed="true"]');if(on)chips.scrollLeft=on.offsetLeft-chips.offsetLeft-8;}
  if(id==="assistente") scrollChat();
  updateWakeLock();
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>show(b.dataset.tab)));
if(CAP.LocalNotifications) CAP.LocalNotifications.addListener("localNotificationActionPerformed",ev=>{const t=ev&&ev.notification&&ev.notification.extra&&ev.notification.extra.tab;if(TABS.includes(t))show(t);});
$("scroll").addEventListener("scroll",()=>{$("appbar").classList.toggle("scrolled",$("scroll").scrollTop>4);},{passive:true});
$("editBtn").addEventListener("click",()=>{editing=!editing;renderAll();});
$("pchip").addEventListener("click",profilesSheet);
$("weighBtn").addEventListener("click",weighIn);
$("weighBtn2").addEventListener("click",weighIn);
$("addWater").addEventListener("click",()=>{S.log.water=Math.round((S.log.water+0.25)*100)/100;saveLog();renderWater();toast(S.log.water>=S.plan.meta.water?"Meta de água batida: "+fmtL(S.log.water)+" L":"+250 ml. Total: "+fmtL(S.log.water)+" L");});
$("subWater").addEventListener("click",()=>{S.log.water=Math.max(0,Math.round((S.log.water-0.25)*100)/100);saveLog();renderWater();});
$("resetDay").addEventListener("click",()=>{S.log.mealsDone=[];S.log.sets={};S.log.water=0;saveLog();stopRest();renderAll();toast("Marcações do dia limpas");});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-act]"); if(!b) return;
  const a=b.dataset.act;
  if(a==="newProfile") openOnboarding(1);
  else if(a==="clearOverride"){delete S.log.meals;delete S.log.session;delete S.log.note;S.log.sets={};const ids=S.plan.meals.map(m=>m.id);S.log.mealsDone=S.log.mealsDone.filter(i=>ids.includes(i));saveLog();renderAll();toast("Hoje voltou ao plano");}
  else if(a==="goToday"){selDay=todayIdx;renderTreino();show("treino");}
  else if(a==="addBlock") editBlock(-1);
  else if(a==="addMeal") editMeal(-1);
  else if(a==="editMeta") editMeta();
  else if(a==="addEx") editExercise(-1);
  else if(a==="editSession") editSession();
  else if(a==="editDay") editDay();
  else if(a==="newSession") newSession();
  else if(a==="settings") settingsSheet();
  else if(a==="workout") openWorkout();
  else if(a==="offPlan") offPlanSheet();
  else if(a==="shareShop") shareShop();
  else if(a==="remindOn"){askRemindPermission().then(ok=>{remindCfg.asked=true;remindCfg.enabled=ok;saveRemind();renderBanners();syncReminders();toast(ok?"Lembretes ligados. Ajuste os horários em Configurações.":"As notificações estão bloqueadas. Para ligar depois: Configurações do Android, Apps, Mesa e Barra, Notificações.");});}
  else if(a==="remindLater"){remindCfg.asked=true;saveRemind();renderBanners();toast("Você pode ligar os lembretes depois em Configurações.");}
  else if(a==="measure") measureSheet();
  else if(a==="weekly") genWeekly();
  else if(a==="addHabit"){const t=str($("habNew").value,60);if(!t){$("habNew").focus();return;}S.plan.habits.push({id:"h"+Date.now().toString(36),t});savePlan();renderHabits();}
  else if(a==="addShop"){const n=str($("shopName").value,50);if(!n){$("shopName").focus();return;}S.plan.shop.push([str($("shopQty").value,20),n]);savePlan();renderShop();toast("Item adicionado");}
});

function renderAll(){renderHeader();renderHoje();renderDiet();renderTreino();renderProgress();renderAgent();}
const CapApp=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;
if(CapApp) CapApp.addListener("backButton",()=>{
  if(!$("sheet").hidden&&!$("wm").hidden){closeSheet();return;}
  if(!$("wm").hidden){closeWorkout();return;}
  if(!$("onb").hidden){if(onbMode==="done"){closeOnboarding();show("hoje");}else if(onbMode==="setup"){}else if(onbStep>0){onbStep--;renderOnbStep();}else if(onbFirst)CapApp.exitApp();else closeOnboarding();}
  else if(!$("sheet").hidden) closeSheet();
  else if(editing){editing=false;renderAll();}
  else if(tab!=="hoje") show("hoje");
  else CapApp.exitApp();
});

renderAll();
const start=location.hash.slice(1);
show(TABS.includes(start)?start:"hoje");
initAgent();
(async()=>{
  await Store.init();
  const idx=await Store.get("index");
  if(idx&&Array.isArray(idx.profiles)&&idx.profiles.length){
    S.index={profiles:idx.profiles.filter(p=>p&&p.id).map(p=>({id:sk(p.id),name:str(p.name,30)})),current:idx.current};
    const cur=S.index.profiles.some(p=>p.id===idx.current)?idx.current:S.index.profiles[0].id;
    await loadProfile(cur);
  }
  renderHeader();
  maybeOnboard();
})();
