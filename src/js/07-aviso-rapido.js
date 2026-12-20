/* ---------- aviso rápido ---------- */
let toastT=null;
function toast(msg){
  const el=$("toast");
  el.textContent=msg; el.hidden=false;
  el.style.animation="none"; void el.offsetWidth; el.style.animation="";
  clearTimeout(toastT); toastT=setTimeout(()=>{el.hidden=true;},2600);
}

