/* ---------- cabeçalho ---------- */
function weekNumber(){
  if(S.example) return 3;
  return Math.max(1,Math.floor(daysBetween(S.plan.profile.startDate,todayISO)/7)+1);
}
function renderHeader(){
  $("dateLine").textContent=W_D[todayIdx]+", "+NOW.getDate()+" de "+MONTHS[NOW.getMonth()]+" · Semana "+weekNumber()+" de 12";
  const name=S.example?"Exemplo":(S.plan.profile.name||"Meu perfil");
  $("pName").textContent=name;
  $("pAv").textContent=(name.trim()[0]||"?").toUpperCase();
  const eb=$("editBtn");
  eb.hidden=!["hoje","dieta","treino"].includes(tab);
  eb.setAttribute("aria-pressed",String(editing));
  eb.textContent=editing?"Concluir":"Editar";
  $("footNote").textContent=S.example?"Exemplo: nada é salvo até você criar um perfil.":(Store.mode==="cloud"?"Salvo na sua conta do Claude. Só você vê seus perfis.":"Salvo só neste aparelho.");
}

