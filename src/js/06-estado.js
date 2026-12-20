/* ---------- estado ---------- */
const S={pid:null,index:{profiles:[],current:null},plan:planFromTemplate("academia"),log:null,example:true,hist:{}};
function newLog(pid){return {type:"log",pid,date:todayISO,mealsDone:[],sets:{},water:0};}
S.log={...newLog(null),mealsDone:["cafe","almoco"],water:1.8};
let editing=false, tab="hoje", selDay=todayIdx;

function todayMeals(){return S.log.meals||S.plan.meals;}
function planKey(i){return (S.plan.week[i]||{}).key||null;}
function todaySession(){
  if(S.log.session==="rest") return null;
  if(S.log.session&&typeof S.log.session==="object") return S.log.session;
  const k=planKey(todayIdx);
  return k?S.plan.sessions[k]||null:null;
}
function setsCount(sess,sets){
  let done=0,total=0;
  if(sess) sess.ex.forEach((e,i)=>{total+=e.s;done+=((sets||{})[i]||[]).slice(0,e.s).filter(Boolean).length;});
  return {done,total};
}
function overridden(){return !!(S.log.meals||S.log.session);}
// Registros dos dias anteriores mais o de hoje, em ordem de data (para histórico e progressão).
function histLogs(){return Object.values(S.hist).filter(l=>l&&l.date&&l.date!==todayISO).concat(S.log&&S.log.date?[S.log]:[]).sort((a,b)=>a.date<b.date?-1:1);}

function savePlan(){if(!S.example&&S.pid) persist("plan-"+S.pid,()=>S.plan);syncReminders();}
function saveLog(){
  syncReminders();
  if(S.example||!S.pid) return;
  persist("log-"+S.pid+"-"+todayISO,()=>{
    const m=todayMeals(), done=m.filter(x=>S.log.mealsDone.includes(x.id));
    const c=setsCount(todaySession(),S.log.sets);
    S.log.kcalDone=sumM(done).kcal; S.log.metaKcal=S.plan.meta.kcal;
    S.log.setsDoneCount=c.done; S.log.setsTotal=c.total; S.log.plannedLift=c.total>0;
    S.log.waterOk=S.log.water>=S.plan.meta.water;
    S.hist[todayISO]=clone(S.log);
    return S.log;
  });
}
function saveIndex(){persist("index",()=>S.index);}

