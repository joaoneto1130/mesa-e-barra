/* ---------- utilidades ---------- */
const fmt=n=>Number(n).toLocaleString("pt-BR");
const fmtL=n=>Number(n).toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:2});
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const num=(v,d=0)=>{const n=Number(String(v==null?"":v).replace(",","."));return Number.isFinite(n)?n:d;};
const str=(v,max=120)=>String(v==null?"":v).trim().slice(0,max);
const sk=k=>String(k==null?"":k).replace(/[^a-zA-Z0-9_-]/g,"").slice(0,24);
const $=id=>document.getElementById(id);
const W_D=["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"];
const W_S=["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"];
const MONTHS=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const NOW=new Date();
const todayIdx=(NOW.getDay()+6)%7;
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
const todayISO=iso(NOW);
function addDays(d,n){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x;}
function fromISO(s){const [y,m,d]=String(s).split("-").map(Number);return new Date(y,(m||1)-1,d||1);}
function daysBetween(a,b){return Math.round((fromISO(b)-fromISO(a))/86400000);}
function toMin(h){const [a,b]=String(h).split(":").map(Number);return (a||0)*60+(b||0);}
function dayMin(h){const m=toMin(h);return m<240?m+1440:m;}
function hm(d){return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");}
const pct=(v,m)=>(m>0?Math.min(100,v/m*100):0)+"%";
function sumM(list){return list.reduce((a,m)=>({kcal:a.kcal+m.kcal,p:a.p+m.p,c:a.c+m.c,g:a.g+m.g}),{kcal:0,p:0,c:0,g:0});}
/* Descanso em segundos a partir do texto do plano: "90 s", "2 min", "1:30", "1 min 30 s", "2–3 min" (usa o maior). */
function parseRest(t){
  t=String(t||"").toLowerCase().replace(/,/g,".");
  const clock=t.match(/(\d+):(\d{1,2})/);
  if(clock) return Math.min(900,(+clock[1])*60+(+clock[2]));
  const mm=t.match(/(\d+(?:\.\d+)?)\s*(?:min|m\b)/), ss=t.match(/(\d+)\s*(?:s\b|seg|sec)/);
  let sec=0;
  if(mm) sec+=Math.round(parseFloat(mm[1])*60);
  if(ss&&(!mm||t.indexOf(ss[0])>t.indexOf(mm[0]))) sec+=+ss[1];
  if(!mm&&!ss){const n=parseFloat(t);if(Number.isFinite(n)) sec=n>10?Math.round(n):Math.round(n*60);}
  return Math.max(0,Math.min(900,sec));
}
const BLOCK_TYPES={study:"Estudo",work:"Trabalho",lift:"Horário do treino",rest:"Sono e descanso",other:"Outro"};
const EQUIP=["Esteira","Bicicleta","Halteres","Barra e anilhas","Máquinas","Barra fixa","Corda de pular","Elástico","Banco","Tapete"];
/* Recursos prontos que o assistente pode ligar. Para criar um novo: some aqui, no texto RULES e numa função render. */
const FEATURES={
  videos:{t:"Vídeos de execução",d:"Botão em cada exercício da ficha com um vídeo curto de como fazer.",where:"Treino"},
  tips:{t:"Dicas de execução",d:"Dicas curtas de postura, amplitude e respiração em cada exercício.",where:"Treino"},
  recipes:{t:"Modo de preparo",d:"Como preparar cada refeição do cardápio.",where:"Dieta"},
  habits:{t:"Hábitos do dia",d:"Lista de hábitos para marcar, como sono, passos e frutas.",where:"Hoje"},
  journal:{t:"Diário",d:"Energia de 1 a 5 e um campo para anotar como foi o dia.",where:"Hoje"},
  measurements:{t:"Medidas corporais",d:"Registro de cintura, quadril, braço e coxa.",where:"Progresso"},
  weekly:{t:"Resumo da semana",d:"O assistente lê os últimos 7 dias e sugere um ajuste.",where:"Progresso"}
};
const DEFAULT_HABITS=["Dormir 7 h ou mais","8 mil passos","2 frutas","Sem refrigerante"];
function normFeatures(f){const o={};Object.keys(FEATURES).forEach(k=>{o[k]=!!(f&&f[k]);});return o;}
function normHabits(a){const seen={};return a.slice(0,12).map((h,i)=>{const t=str(typeof h==="string"?h:h&&h.t,60);let id=sk(h&&h.id)||("h"+i);while(seen[id])id+="x";seen[id]=1;return {id,t};}).filter(h=>h.t);}

