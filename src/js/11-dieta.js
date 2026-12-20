/* ---------- dieta ---------- */
function renderDiet(){
  $("dietBanner").innerHTML=S.log.meals?'<div class="banner warn"><p>Hoje você segue um cardápio ajustado, que aparece na aba Hoje. Aqui fica o plano de sempre.</p></div>':"";
  const meta=S.plan.meta, tot=sumM(S.plan.meals), diff=meta.kcal?Math.round((tot.kcal-meta.kcal)/meta.kcal*100):0;
  $("metaCard").innerHTML='<div class="row-between"><div><div class="l">Meta diária</div><div class="v">'+fmt(meta.kcal)+' kcal</div><div class="d">'+meta.p+' g P, '+meta.c+' g C, '+meta.g+' g G, '+fmtL(meta.water)+' L de água</div></div>'
    +(editing?'<button class="mini" type="button" data-act="editMeta">Editar metas</button>':'')+'</div>'
    +'<p class="note" style="margin-top:8px'+(Math.abs(diff)>10?';color:var(--warn)':'')+'">As refeições somam '+fmt(tot.kcal)+' kcal'+(Math.abs(diff)>10?', '+(diff>0?'+':'')+diff+'% da meta.':'.')+'</p>'
    +'<ul class="legend"><li><i class="sw" style="background:var(--protein)"></i>Proteína</li><li><i class="sw" style="background:var(--carb)"></i>Carboidrato</li><li><i class="sw" style="background:var(--fat)"></i>Gordura</li></ul>';
  $("mealList").innerHTML=S.plan.meals.map((m,i)=>{
    const kp=m.p*4,kc=m.c*4,kg=m.g*9;
    return '<div class="card"><div class="meal-h"><div><div class="t">'+esc(m.t)+'</div><div class="d">'+esc(m.h.replace(":","h"))+', '+m.kcal+' kcal</div></div>'
      +(editing?'<button class="mini" type="button" data-meal="'+i+'">Editar</button>':'')+'</div>'
      +'<ul class="foods">'+m.foods.map(f=>'<li><span class="qty">'+esc(f[0])+'</span><span>'+esc(f[1])+(f[2]?'<span class="alt">'+esc(f[2])+'</span>':'')+'</span></li>').join("")+'</ul>'
      +(kp+kc+kg?'<div class="split" aria-hidden="true"><i style="flex:'+kp+';background:var(--protein)"></i><i style="flex:'+kc+';background:var(--carb)"></i><i style="flex:'+kg+';background:var(--fat)"></i></div>':'')
      +'<p class="split-l">'+m.p+' g P &middot; '+m.c+' g C &middot; '+m.g+' g G</p>'
      +(S.plan.features.recipes?(m.prep?'<details class="tip"><summary>Modo de preparo</summary><p>'+esc(m.prep)+'</p></details>':'<p class="note" style="margin-top:6px">Sem modo de preparo. Peça ao assistente ou edite a refeição.</p>'):'')+'</div>';
  }).join("")||'<div class="card empty">Nenhuma refeição no plano.</div>';
  $("mealList").querySelectorAll("[data-meal]").forEach(b=>b.addEventListener("click",()=>editMeal(+b.dataset.meal)));
  $("mealAdd").innerHTML=editing?'<button class="add-btn" type="button" data-act="addMeal">+ Adicionar refeição</button>':"";
  renderShop();
}
function renderShop(){
  const done=S.plan.shopDone;
  $("shop").innerHTML=S.plan.shop.map((r,i)=>'<li><label for="sh'+i+'"><input type="checkbox" id="sh'+i+'"'+(done.includes(r[1])?' checked':'')+'><span class="qty">'+esc(r[0])+'</span><span>'+esc(r[1])+'</span></label>'
    +(editing?'<button class="mini" type="button" data-shop-del="'+i+'" aria-label="Remover '+esc(r[1])+'">'+icon("x")+'</button>':'')+'</li>').join("")||'<li class="empty">Lista vazia.</li>';
  const count=()=>{$("shopCount").textContent=S.plan.shopDone.filter(n=>S.plan.shop.some(r=>r[1]===n)).length+" de "+S.plan.shop.length+" no carrinho";};
  count();
  $("shop").querySelectorAll("input").forEach((inp,i)=>inp.addEventListener("change",()=>{
    const n=S.plan.shop[i][1];
    S.plan.shopDone=inp.checked?[...S.plan.shopDone.filter(x=>x!==n),n]:S.plan.shopDone.filter(x=>x!==n);
    savePlan(); count();
  }));
  $("shop").querySelectorAll("[data-shop-del]").forEach(b=>b.addEventListener("click",()=>{S.plan.shop.splice(+b.dataset.shopDel,1);savePlan();renderShop();}));
  $("shopAdd").innerHTML=editing?'<div class="card"><div class="frow" style="grid-template-columns:90px minmax(0,1fr)"><label class="field"><span>Quantidade</span><input class="inp" id="shopQty" placeholder="1 kg"></label><label class="field"><span>Item</span><input class="inp" id="shopName" placeholder="peito de frango"></label></div><button class="btn small" type="button" data-act="addShop" style="width:100%">Adicionar à lista</button></div>':"";
}
document.querySelectorAll(".seg button").forEach(b=>b.addEventListener("click",()=>{
  document.querySelectorAll(".seg button").forEach(o=>o.setAttribute("aria-selected",String(o===b)));
  $("cardapio").hidden=b.dataset.seg!=="cardapio"; $("compras").hidden=b.dataset.seg!=="compras";
}));

async function shareShop(){
  const left=S.plan.shop.filter(r=>!S.plan.shopDone.includes(r[1])), list=left.length?left:S.plan.shop;
  const text="Lista de compras (Mesa e Barra)\n"+list.map(r=>"- "+(r[0]?r[0]+" ":"")+r[1]).join("\n");
  try{
    if(CAP.Share){await CAP.Share.share({title:"Lista de compras",text,dialogTitle:"Compartilhar lista"});return;}
    if(navigator.share){await navigator.share({title:"Lista de compras",text});return;}
  }catch(e){if(/cancel|abort/i.test(String((e&&e.message)||e)))return;}
  try{await navigator.clipboard.writeText(text);toast("Lista copiada. Cole no WhatsApp ou onde quiser.");}
  catch(e){toast("Não deu para compartilhar por aqui.");}
}

