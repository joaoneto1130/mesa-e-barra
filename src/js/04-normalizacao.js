/* ---------- normalização (dados do assistente e de formulários) ---------- */
function defaultProfile(){return {name:"",sex:"",age:"",height:"",weight:"",goalWeight:"",goal:"perder",level:"iniciante",activity:"leve",local:"academia",equip:[],days:4,minutes:60,food:"",routine:"",startDate:todayISO};}
function normProfile(p){
  const d=defaultProfile(), o={};
  o.name=str(p.name,30); o.sex=["feminino","masculino","outro"].includes(p.sex)?p.sex:"";
  ["age","height","weight","goalWeight"].forEach(k=>{const n=num(p[k],NaN);o[k]=Number.isFinite(n)&&n>0?n:"";});
  o.goal=["perder","manter","ganhar"].includes(p.goal)?p.goal:d.goal;
  o.level=["iniciante","intermediario","avancado"].includes(p.level)?p.level:d.level;
  o.activity=["sedentario","leve","moderado","alto"].includes(p.activity)?p.activity:d.activity;
  o.local=["academia","casa","ambos"].includes(p.local)?p.local:d.local;
  o.equip=Array.isArray(p.equip)?p.equip.map(x=>str(x,30)).filter(Boolean).slice(0,15):[];
  o.days=Math.max(1,Math.min(7,Math.round(num(p.days,d.days))));
  o.minutes=Math.max(10,Math.min(180,Math.round(num(p.minutes,d.minutes))));
  o.food=str(p.food,400); o.routine=str(p.routine,500);
  o.startDate=/^\d{4}-\d{2}-\d{2}$/.test(p.startDate)?p.startDate:todayISO;
  return o;
}
function normMeal(m,i){
  m=m&&typeof m==="object"?m:{};
  const h=/^\d{1,2}:\d{2}$/.test(String(m.h))?String(m.h).padStart(5,"0"):"12:00";
  const foods=(Array.isArray(m.foods)?m.foods:[]).slice(0,20).map(f=>Array.isArray(f)?[str(f[0],20),str(f[1],60),str(f[2],100)]:[str(f&&f.qty,20),str(f&&(f.name||f.n),60),str(f&&f.alt,100)]).filter(f=>f[1]);
  return {id:sk(m.id)||("m"+i),h,t:str(m.t||"Refeição",40),sum:str(m.sum,120)||foods.map(f=>f[1]).slice(0,4).join(", "),
    kcal:Math.max(0,Math.round(num(m.kcal))),p:Math.max(0,Math.round(num(m.p))),c:Math.max(0,Math.round(num(m.c))),g:Math.max(0,Math.round(num(m.g))),foods,prep:str(m.prep,600)};
}
function normMeals(a){
  const seen={};
  return a.slice(0,10).map((m,i)=>{const x=normMeal(m,i);while(seen[x.id])x.id+="x";seen[x.id]=1;return x;}).sort((a,b)=>dayMin(a.h)-dayMin(b.h));
}
function normEx(e){
  e=e&&typeof e==="object"?e:{};
  const kg=num(e.kg,0), bar=!!e.bar&&kg>20;
  const o={n:str(e.n||e.name||"Exercício",60),s:Math.max(1,Math.min(12,Math.round(num(e.s,3)))),r:str(e.r,24),load:str(e.load,70),rest:str(e.rest,12),cardio:!!e.cardio,bar};
  if(bar) o.kg=Math.round(kg*4)/4;
  const v=str(e.video,300); if(/^https:\/\//i.test(v)) o.video=v;
  if(e.videoQuery) o.videoQuery=str(e.videoQuery,80);
  if(e.tips) o.tips=str(e.tips,300);
  return o;
}
function normSession(s){s=s&&typeof s==="object"?s:{};return {name:str(s.name||"Treino",30),dur:str(s.dur,30),ex:(Array.isArray(s.ex)?s.ex:[]).slice(0,16).map(normEx)};}
function normSessions(o){const out={};Object.keys(o).slice(0,10).forEach((k,i)=>{const kk=sk(k)||("t"+i);if(o[k]&&typeof o[k]==="object")out[kk]=normSession(o[k]);});return out;}
function normWeek(a,sessions){
  const out=[];
  for(let i=0;i<7;i++){
    const w=a[i]&&typeof a[i]==="object"?a[i]:{};
    const k=w.key!=null?sk(w.key):"";
    const key=k&&sessions[k]?k:null;
    out.push({key,label:key?"":(str(w.label,20)||"Descanso")});
  }
  return out;
}
function normBlocks(a){
  return a.slice(0,14).map(b=>{b=b&&typeof b==="object"?b:{};return {h:/^\d{1,2}:\d{2}$/.test(String(b.h))?String(b.h).padStart(5,"0"):"09:00",type:BLOCK_TYPES[b.type]?b.type:"other",t:str(b.t||"Compromisso",50),d:str(b.d,120),side:str(b.side,12)};}).sort((a,b)=>dayMin(a.h)-dayMin(b.h));
}
function normShop(a){return a.slice(0,40).map(r=>Array.isArray(r)?[str(r[0],20),str(r[1],50)]:[str(r&&r.qty,20),str(r&&(r.name||r.item),50)]).filter(r=>r[1]);}
function normMeta(m,old){
  old=old||{kcal:2000,p:120,c:220,g:65,water:2.5};
  const c=(v,lo,hi,d)=>{const n=num(v,NaN);return Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):d;};
  return {kcal:Math.round(c(m.kcal,800,6000,old.kcal)),p:Math.round(c(m.p,20,400,old.p)),c:Math.round(c(m.c,20,900,old.c)),g:Math.round(c(m.g,10,300,old.g)),water:Math.round(c(m.water,0.5,8,old.water)*10)/10};
}
function normPlan(p){
  p=p&&typeof p==="object"?p:{};
  const base=TEMPLATES.academia;
  const sessions=p.sessions&&typeof p.sessions==="object"?normSessions(p.sessions):normSessions(base.sessions);
  return {
    profile:normProfile(p.profile||{}),
    meta:normMeta(p.meta||{},base.meta),
    meals:Array.isArray(p.meals)?normMeals(p.meals):normMeals(base.meals),
    sessions,
    week:normWeek(Array.isArray(p.week)?p.week:[],sessions),
    blocks:Array.isArray(p.blocks)?normBlocks(p.blocks):[],
    shop:Array.isArray(p.shop)?normShop(p.shop):[],
    shopDone:Array.isArray(p.shopDone)?p.shopDone.map(x=>str(x,50)):[],
    weighIns:Array.isArray(p.weighIns)?p.weighIns.filter(w=>w&&/^\d{4}-\d{2}-\d{2}$/.test(w.date)&&num(w.kg)>0).map(w=>({date:w.date,kg:num(w.kg)})).slice(-200):[],
    features:(num(p.featuresRev)>=1?normFeatures(p.features):normFeatures({...(p.features||{}),videos:true})),
    featuresRev:1,
    habits:Array.isArray(p.habits)?normHabits(p.habits):[],
    measurements:Array.isArray(p.measurements)?p.measurements.filter(m=>m&&/^\d{4}-\d{2}-\d{2}$/.test(m.date)).slice(-100).map(m=>({date:m.date,waist:num(m.waist)||"",hip:num(m.hip)||"",arm:num(m.arm)||"",thigh:num(m.thigh)||""})):[],
    featureRequests:Array.isArray(p.featureRequests)?p.featureRequests.filter(r=>r&&r.text).slice(-30).map(r=>({date:str(r.date,10),text:str(r.text,200)})):[],
    weekly:p.weekly&&p.weekly.text?{date:str(p.weekly.date,10),text:str(p.weekly.text,2000)}:null
  };
}
function planFromTemplate(name,profile){
  const t=clone(TEMPLATES[name]);
  return normPlan({...t,profile:{...defaultProfile(),...t.profile,...(profile||{})}});
}
function calcTargets(p){
  const w=num(p.weight),h=num(p.height),a=num(p.age);
  if(!(w>30&&h>120&&a>10)) return null;
  const s=p.sex==="masculino"?5:p.sex==="feminino"?-161:-78;
  const bmr=10*w+6.25*h-5*a+s;
  const f={sedentario:1.2,leve:1.375,moderado:1.55,alto:1.725}[p.activity]||1.375;
  const tdee=bmr*f;
  let kcal=p.goal==="perder"?tdee-Math.min(500,tdee*0.2):p.goal==="ganhar"?tdee+300:tdee;
  kcal=Math.max(1200,Math.round(kcal/50)*50);
  const pr=Math.round(w*(p.goal==="perder"?1.8:1.6)), g=Math.round(w*0.8);
  const c=Math.max(60,Math.round((kcal-pr*4-g*9)/4));
  return {kcal,p:pr,c,g,water:Math.round(w*0.035*10)/10};
}

