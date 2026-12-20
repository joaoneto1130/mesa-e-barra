/* ---------- armazenamento: conta do Claude (privado) ou este aparelho ---------- */
const Store={
  mode:"local", db:null, uid:null,
  async init(){
    try{
      if(!window.claude||!window.claude.use) return;
      const [db,user]=await Promise.all([claude.use("db"),claude.use("user")]);
      if(db&&user){const id=await user.id();if(id){this.db=db;this.uid=id;this.mode="cloud";}}
    }catch(e){}
  },
  ref(id){return this.db.doc("data/users/"+this.uid+"/"+id);},
  async get(id){
    if(this.mode==="cloud"){try{const s=await this.ref(id).get();return s.exists?clone(s.data()):null;}catch(e){return null;}}
    try{const v=localStorage.getItem("mb5:"+id);return v?JSON.parse(v):null;}catch(e){return null;}
  },
  async set(id,data){
    if(this.mode==="cloud") return this.ref(id).set(clone(data));
    try{localStorage.setItem("mb5:"+id,JSON.stringify(data));}catch(e){}
  },
  async del(id){
    if(this.mode==="cloud"){try{await this.ref(id).delete();}catch(e){}return;}
    try{localStorage.removeItem("mb5:"+id);}catch(e){}
  },
  async logs(pid){
    const out=[];
    if(this.mode==="cloud"){
      try{const q=await this.db.collection("data/users/"+this.uid).where("pid","==",pid).limit(400).get();q.docs.forEach(d=>{const v=d.data();if(v&&v.type==="log")out.push(clone(v));});}catch(e){}
      return out;
    }
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf("mb5:log-"+pid+"-")===0){const v=JSON.parse(localStorage.getItem(k));if(v)out.push(v);}}}catch(e){}
    return out;
  }
};
const writers={};
function persist(id,getData){
  const w=writers[id]||(writers[id]={timer:null,chain:Promise.resolve()});
  clearTimeout(w.timer);
  w.timer=setTimeout(()=>{
    const data=getData();
    w.chain=w.chain.then(()=>Store.set(id,data)).catch(e=>storeError(e,id,data));
  },400);
}
async function storeError(e,id,data){
  const code=e&&e.code;
  if(code==="unavailable"){
    await new Promise(r=>setTimeout(r,600+Math.random()*600));
    try{await Store.set(id,data);return;}catch(e2){}
  }
  if(code==="quota_exceeded"){toast("Espaço do app cheio. Exclua perfis que não usa mais.");return;}
  if(Store.mode==="cloud"){
    Store.mode="local";
    toast("Não deu para salvar na sua conta. Agora as mudanças ficam só neste aparelho.");
    try{await Store.set(id,data);}catch(e3){}
  }
}

