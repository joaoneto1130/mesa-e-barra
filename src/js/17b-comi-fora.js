/* ---------- "comi algo fora do plano": atalho para o assistente ajustar o dia ---------- */
const OFFPLAN_CHIPS=["2 fatias de pizza","Um hambúrguer com batata","Um doce de sobremesa","2 latas de cerveja","Almoço em restaurante"];
function offPlanSheet(){
  const ok=agentReady();
  openSheet("Comi algo fora do plano",
    '<p class="note" style="margin:0 0 12px">Conte o que comeu ou vai comer. O assistente encaixa no dia de hoje e ajusta as refeições que faltam, sem mexer nas que você já marcou.</p>'
    +'<label class="field"><span>O que e quando</span><textarea class="inp" id="op-txt" placeholder="2 fatias de pizza de calabresa no jantar"></textarea></label>'
    +'<div class="suggest" style="margin-bottom:0">'+OFFPLAN_CHIPS.map((c,i)=>'<button class="sug" type="button" data-op="'+i+'">'+esc(c)+'</button>').join("")+'</div>'
    +(ok?'':'<p class="hint" style="margin-top:12px;color:var(--warn)">O assistente está desligado. Ligue em Configurações.</p>'),
    '<button class="btn" type="button" id="op-go"'+(ok?'':' disabled')+'>Ajustar meu dia</button>',
    ()=>{
      document.querySelectorAll("[data-op]").forEach(b=>b.addEventListener("click",()=>{
        const t=$("op-txt"), c=OFFPLAN_CHIPS[+b.dataset.op];
        t.value=t.value.trim()?t.value.trim()+", "+c.charAt(0).toLowerCase()+c.slice(1):c;
      }));
      $("op-go").onclick=()=>{
        const t=str($("op-txt").value,300);
        if(!t){$("op-txt").focus();return;}
        closeSheet(); show("assistente");
        sendToAgent("Comi (ou vou comer) fora do plano hoje: "+t+". Encaixe isso no meu dia de hoje e ajuste as refeições que ainda faltam.");
      };
    });
}

