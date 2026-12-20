/* ---------- fonte da IA: Claude (dentro do claude.ai) ou Gemini (fora dele) ---------- */
const IN_CLAUDE=!!(window.claude&&window.claude.use);
const GEMINI_MODELS=[["gemini-3.5-flash-lite","Gemini 3.5 Flash-Lite (rápido e barato)"],["gemini-3.8-flash","Gemini 3.8 Flash (mais capaz)"],["gemini-2.5-flash","Gemini 2.5 Flash (só contas antigas)"],["gemini-2.5-flash-lite","Gemini 2.5 Flash-Lite (só contas antigas)"]];
function loadCfg(){
  const B=window.MB_BUILD;
  if(B&&B.gemini&&B.gemini.key) return {provider:"gemini",locked:true,gemini:{mode:"key",key:String(B.gemini.key),proxy:"",token:"",model:B.gemini.model||"gemini-3.5-flash-lite"}};
  let c={};
  try{c=JSON.parse(localStorage.getItem("mb6-ai")||"{}")||{};}catch(e){}
  const g=c.gemini||{};
  return {provider:["auto","gemini","claude"].includes(c.provider)?c.provider:"auto",
    gemini:{mode:g.mode==="proxy"?"proxy":"key",key:str(g.key,200),proxy:/^https:\/\//.test(g.proxy||"")?str(g.proxy,300):"",token:str(g.token,200),model:str(g.model,60)||"gemini-3.5-flash-lite"}};
}
let AIcfg=loadCfg();
function saveCfg(){if(AIcfg.locked)return;try{localStorage.setItem("mb6-ai",JSON.stringify(AIcfg));}catch(e){}}
function geminiConfigured(){const g=AIcfg.gemini;return g.mode==="proxy"?!!g.proxy:!!g.key;}
function activeProvider(){
  if(AIcfg.provider==="gemini") return geminiConfigured()?"gemini":null;
  if(AIcfg.provider==="claude") return sampleFn?"claude":null;
  if(IN_CLAUDE) return sampleFn?"claude":null;
  return geminiConfigured()?"gemini":null;
}
function agentReady(){const p=activeProvider();return !!p&&!(p==="claude"&&claudeDenied);}
function modelLabel(id){const m=GEMINI_MODELS.find(x=>x[0]===id);return m?m[1].replace(/ \(.*\)$/,""):id;}
function providerLabel(){
  const p=activeProvider();
  if(p==="claude") return "Usando o Claude da sua conta. Cada mensagem gasta o seu limite de uso.";
  if(p==="gemini") return "Usando "+modelLabel(AIcfg.gemini.model)+(AIcfg.gemini.mode==="proxy"?" pelo servidor.":" com a chave salva neste aparelho.");
  return "";
}
function usageToday(){try{const t=JSON.parse(localStorage.getItem("mb6-usage")||"{}");return t.date===todayISO?t:{calls:0,tokens:0};}catch(e){return {calls:0,tokens:0};}}
function countUsage(u){
  try{const d=usageToday();d.date=todayISO;d.calls=(d.calls||0)+1;d.tokens=(d.tokens||0)+num(u&&u.totalTokenCount);localStorage.setItem("mb6-usage",JSON.stringify(d));}catch(e){}
}
function parseLooseJSON(t){
  t=String(t||"").trim();
  try{return JSON.parse(t);}catch(e){}
  const m=t.match(/\x60{3}(?:json)?\s*([\s\S]*?)\x60{3}/);
  if(m){try{return JSON.parse(m[1]);}catch(e){}}
  const a=t.indexOf("{"), b=t.lastIndexOf("}");
  if(a>=0&&b>a){try{return JSON.parse(t.slice(a,b+1));}catch(e){}}
  return undefined;
}
/* Uma entrada única para a IA: o resto do app não sabe qual fonte responde. */
async function aiJSON(system,turns,opts){
  opts=opts||{};
  const prov=activeProvider();
  if(prov==="claude") return await sampleFn.json([{role:"user",content:system}].concat(turns),{signal:opts.signal,cache:false,modelTier:opts.tier==="full"?"default":"quick"});
  if(prov==="gemini") return await geminiJSON(system,turns,opts);
  throw {code:"no_provider",message:""};
}
async function geminiJSON(system,turns,opts){
  opts=opts||{};
  const g=AIcfg.gemini, signal=opts.signal;
  let model=g.model||"gemini-3.5-flash-lite";
  const contents=[];
  turns.forEach(t=>{const role=t.role==="assistant"?"model":"user";const last=contents[contents.length-1];if(last&&last.role===role)last.parts[0].text+="\n\n"+t.content;else contents.push({role,parts:[{text:String(t.content)}]});});
  while(contents.length&&contents[0].role!=="user") contents.shift();
  const gen={responseMimeType:"application/json",temperature:0.4,maxOutputTokens:opts.tier==="full"?16384:4096};
  if(/^gemini-2\.5/.test(model)) gen.thinkingConfig={thinkingBudget:opts.tier==="full"?2048:512};
  const body={systemInstruction:{parts:[{text:system}]},contents,generationConfig:gen};
  const call=async()=>{
    const proxy=g.mode==="proxy";
    const url=proxy?g.proxy:"https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent";
    const headers={"Content-Type":"application/json"};
    if(proxy){if(g.token)headers["X-App-Token"]=g.token;}else headers["x-goog-api-key"]=g.key;
    let res;
    try{res=await fetch(url,{method:"POST",headers,body:JSON.stringify(proxy?{model,...body}:body),signal});}
    catch(e){if(signal&&signal.aborted)throw {code:"cancelled"};throw {code:"network",message:String(e&&e.message||e)};}
    let data=null;
    try{data=await res.json();}catch(e){if(signal&&signal.aborted)throw {code:"cancelled"};}
    return {res,data};
  };
  let r=await call();
  if(!r.res.ok&&r.res.status===400&&gen.thinkingConfig&&/thinking/i.test(JSON.stringify(r.data||""))){delete gen.thinkingConfig;r=await call();}
  if(!r.res.ok&&r.res.status===503){const alt={"gemini-3.5-flash-lite":"gemini-3.8-flash","gemini-3.8-flash":"gemini-3.5-flash-lite"}[model];if(alt){model=alt;delete gen.thinkingConfig;r=await call();}}
  if(!r.res.ok){
    const err=(r.data&&r.data.error)||{}, msg=String(err.message||""), st=String(err.status||""), http=r.res.status;
    let code="upstream_error";
    if(http===402||/prepayment|prepay|credits are depleted/i.test(msg)) code="no_credits";
    else if(http===429||st==="RESOURCE_EXHAUSTED") code="rate_limited";
    else if(http===503||st==="UNAVAILABLE") code="overloaded";
    else if(/api key|api_key/i.test(msg)||http===401) code="bad_key";
    else if(http===404||/not found|not supported|not available|no longer available|access/i.test(msg)&&/model/i.test(msg)) code="model_unavailable";
    else if(http===403) code="forbidden";
    else if(http===400) code="bad_request";
    throw {code,message:msg||("HTTP "+http)};
  }
  const data=r.data||{};
  countUsage(data.usageMetadata);
  const cand=data.candidates&&data.candidates[0];
  if(!cand) throw {code:data.promptFeedback&&data.promptFeedback.blockReason?"refused":"empty_completion",message:""};
  if(cand.finishReason==="SAFETY"||cand.finishReason==="PROHIBITED_CONTENT") throw {code:"refused",message:""};
  const text=((cand.content&&cand.content.parts)||[]).filter(p=>!p.thought).map(p=>p.text||"").join("");
  const val=parseLooseJSON(text);
  if(val===undefined) throw {code:"invalid_json",text,message:cand.finishReason==="MAX_TOKENS"?"Resposta cortada pelo limite de tamanho":""};
  return val;
}

