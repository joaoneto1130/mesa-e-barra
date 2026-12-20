/* ---------- modelos de plano ---------- */
const TEMPLATES={
  academia:{
    profile:{local:"academia",equip:["Esteira","Barra e anilhas","Halteres","Máquinas"],days:5,minutes:75,goal:"perder",level:"intermediario",activity:"leve"},
    meta:{kcal:2300,p:170,c:240,g:70,water:3},
    meals:[
      {id:"cafe",h:"07:30",t:"Café da manhã",sum:"Aveia, banana, whey e leite desnatado",kcal:520,p:38,c:68,g:9,
       foods:[["60 g","aveia em flocos"],["1","banana prata"],["30 g","whey","ou 200 g de iogurte grego com 1 colher de mel"],["200 ml","leite desnatado"]]},
      {id:"almoco",h:"12:30",t:"Almoço",sum:"Arroz, frango grelhado, brócolis e azeite",kcal:640,p:45,c:72,g:17,
       foods:[["150 g","arroz branco cozido","ou 180 g de batata-doce"],["120 g","peito de frango grelhado","ou 130 g de tilápia, ou 150 g de patinho moído"],["100 g","brócolis no vapor"],["1 c. chá","azeite"]]},
      {id:"pre",h:"16:00",t:"Pré-treino",sum:"Pão integral, ovos mexidos e café",kcal:330,p:19,c:30,g:14,
       foods:[["2 fatias","pão integral"],["2","ovos mexidos"],["1 xíc.","café sem açúcar"]]},
      {id:"jantar",h:"20:00",t:"Jantar",sum:"Batata-doce, tilápia e salada",kcal:560,p:42,c:58,g:16,
       foods:[["180 g","batata-doce cozida"],["130 g","tilápia grelhada"],["à vontade","salada de folhas"],["1 c. chá","azeite"]]},
      {id:"ceia",h:"22:30",t:"Ceia",sum:"Iogurte grego e castanhas",kcal:250,p:26,c:12,g:14,
       foods:[["200 g","iogurte grego natural"],["20 g","castanha-do-pará"]]}
    ],
    blocks:[
      {h:"08:30",type:"study",t:"TCC: revisão do capítulo 2",d:"Até 11h30, na biblioteca.",side:"3 h"},
      {h:"14:00",type:"study",t:"TCC: escrever a metodologia",d:"Até 15h30.",side:"1h30"},
      {h:"16:45",type:"lift",t:"Treino",d:"",side:"1h15"},
      {h:"23:30",type:"rest",t:"Dormir",d:"Meta de 7 h de sono, acordar às 6h45.",side:""}
    ],
    sessions:{
      infA:{name:"Inferior A",dur:"cerca de 70 min",ex:[
        {n:"Agachamento livre",s:4,r:"5–8",kg:80,bar:true,rest:"2 min"},
        {n:"Levantamento terra romeno",s:3,r:"8–10",kg:70,bar:true,rest:"2 min"},
        {n:"Leg press",s:3,r:"10–12",load:"140 kg",rest:"90 s"},
        {n:"Cadeira flexora",s:3,r:"12–15",load:"40 kg",rest:"60 s"},
        {n:"Panturrilha em pé",s:4,r:"15–20",load:"60 kg",rest:"60 s"},
        {n:"Esteira",s:1,r:"15 min",load:"6 km/h, inclinação 5%",rest:"",cardio:true}]},
      cardio:{name:"Cardio na esteira",dur:"40 min",ex:[
        {n:"Esteira: caminhada rápida",s:1,r:"30 min",load:"6 km/h, inclinação 3%",rest:"",cardio:true},
        {n:"Esteira: intervalado",s:5,r:"1 min",load:"9 km/h, 1 min andando entre os tiros",rest:"60 s",cardio:true}]},
      supA:{name:"Superior A",dur:"cerca de 70 min",ex:[
        {n:"Supino reto com barra",s:4,r:"6–8",kg:57.5,bar:true,rest:"2 min"},
        {n:"Remada curvada com barra",s:4,r:"8–10",kg:50,bar:true,rest:"2 min"},
        {n:"Desenvolvimento com halteres",s:3,r:"8–10",load:"18 kg cada",rest:"90 s"},
        {n:"Puxada alta",s:3,r:"10–12",load:"55 kg",rest:"90 s"},
        {n:"Rosca direta",s:3,r:"10–12",load:"barra W com 14 kg",rest:"60 s"},
        {n:"Tríceps na corda",s:3,r:"12–15",load:"25 kg",rest:"60 s"},
        {n:"Esteira",s:1,r:"15 min",load:"6 km/h, inclinação 5%",rest:"",cardio:true}]},
      infB:{name:"Inferior B",dur:"cerca de 65 min",ex:[
        {n:"Levantamento terra",s:3,r:"4–6",kg:100,bar:true,rest:"3 min"},
        {n:"Afundo búlgaro",s:3,r:"8–10",load:"14 kg cada",rest:"90 s"},
        {n:"Elevação pélvica com barra",s:3,r:"10–12",kg:80,bar:true,rest:"90 s"},
        {n:"Cadeira extensora",s:3,r:"12–15",load:"45 kg",rest:"60 s"},
        {n:"Panturrilha sentado",s:4,r:"15–20",load:"35 kg",rest:"60 s"},
        {n:"Esteira",s:1,r:"15 min",load:"6 km/h, inclinação 5%",rest:"",cardio:true}]},
      supB:{name:"Superior B",dur:"cerca de 70 min",ex:[
        {n:"Desenvolvimento militar com barra",s:4,r:"6–8",kg:35,bar:true,rest:"2 min"},
        {n:"Barra fixa",s:4,r:"6–8",load:"peso do corpo",rest:"2 min"},
        {n:"Supino inclinado com halteres",s:3,r:"8–10",load:"22 kg cada",rest:"90 s"},
        {n:"Remada baixa",s:3,r:"10–12",load:"60 kg",rest:"90 s"},
        {n:"Elevação lateral",s:3,r:"12–15",load:"8 kg cada",rest:"60 s"},
        {n:"Rosca martelo",s:3,r:"10–12",load:"12 kg cada",rest:"60 s"},
        {n:"Esteira",s:1,r:"15 min",load:"6 km/h, inclinação 5%",rest:"",cardio:true}]}
    },
    week:[{key:"infA"},{key:"cardio"},{key:"supA"},{key:null,label:"Descanso"},{key:"infB"},{key:"supB"},{key:null,label:"Descanso"}],
    shop:[["1,5 kg","peito de frango"],["1 kg","tilápia"],["30","ovos"],["1 kg","arroz"],["1,3 kg","batata-doce"],["500 g","aveia em flocos"],["2 kg","brócolis e abobrinha"],["7","bananas prata"],["1,4 kg","iogurte grego natural"],["150 g","castanha-do-pará"]]
  },
  casa:{
    profile:{local:"casa",equip:["Corda de pular","Tapete"],days:5,minutes:40,goal:"perder",level:"iniciante",activity:"leve"},
    meta:{kcal:1900,p:115,c:200,g:68,water:2.5},
    meals:[
      {id:"cafe",h:"07:00",t:"Café da manhã",sum:"Ovos mexidos, pão integral e mamão",kcal:380,p:20,c:40,g:14,
       foods:[["2","ovos mexidos"],["1 fatia","pão integral"],["1/2","mamão papaia"],["1 xíc.","café sem açúcar"]]},
      {id:"almoco",h:"12:30",t:"Almoço",sum:"Arroz, feijão, frango e salada",kcal:590,p:45,c:65,g:14,
       foods:[["120 g","arroz cozido"],["80 g","feijão cozido"],["120 g","peito de frango","ou 2 ovos + 100 g de atum"],["à vontade","salada"],["1 c. chá","azeite"]]},
      {id:"lanche",h:"16:00",t:"Lanche",sum:"Iogurte, granola e banana",kcal:330,p:12,c:55,g:7,
       foods:[["170 g","iogurte natural"],["30 g","granola"],["1","banana"]]},
      {id:"jantar",h:"19:30",t:"Jantar",sum:"Omelete com legumes e batata-doce",kcal:430,p:26,c:30,g:22,
       foods:[["3","ovos (omelete com legumes)"],["100 g","batata-doce cozida"],["à vontade","salada de folhas"]]},
      {id:"ceia",h:"22:00",t:"Ceia",sum:"Leite e pasta de amendoim",kcal:190,p:11,c:11,g:11,
       foods:[["200 ml","leite"],["1 c. sopa","pasta de amendoim"]]}
    ],
    blocks:[
      {h:"09:00",type:"work",t:"Trabalho",d:"Até 12h.",side:"3 h"},
      {h:"13:30",type:"work",t:"Trabalho",d:"Até 18h.",side:"4h30"},
      {h:"18:30",type:"lift",t:"Treino",d:"",side:"40 min"},
      {h:"23:00",type:"rest",t:"Dormir",d:"Meta de 7 h de sono.",side:""}
    ],
    sessions:{
      corpoA:{name:"Corpo todo A",dur:"cerca de 40 min",ex:[
        {n:"Pular corda (aquecimento)",s:1,r:"3 min",load:"ritmo leve",rest:"60 s",cardio:true},
        {n:"Flexão de braço",s:4,r:"8–12",load:"joelhos no chão se precisar",rest:"60 s"},
        {n:"Agachamento livre",s:4,r:"15–20",load:"peso do corpo",rest:"60 s"},
        {n:"Afundo alternado",s:3,r:"10 cada perna",load:"peso do corpo",rest:"60 s"},
        {n:"Abdominal supra",s:3,r:"15–20",load:"",rest:"45 s"},
        {n:"Prancha",s:3,r:"40 s",load:"",rest:"30 s"},
        {n:"Pular corda intervalado",s:8,r:"40 s",load:"ritmo forte",rest:"20 s",cardio:true}]},
      corda:{name:"Cardio com corda",dur:"25 min",ex:[
        {n:"Pular corda contínuo",s:3,r:"5 min",load:"ritmo moderado",rest:"90 s",cardio:true},
        {n:"Polichinelo",s:3,r:"1 min",load:"",rest:"30 s",cardio:true},
        {n:"Prancha",s:2,r:"45 s",load:"",rest:"30 s"}]},
      corpoB:{name:"Corpo todo B",dur:"cerca de 40 min",ex:[
        {n:"Pular corda (aquecimento)",s:1,r:"3 min",load:"ritmo leve",rest:"60 s",cardio:true},
        {n:"Flexão diamante",s:3,r:"6–10",load:"",rest:"60 s"},
        {n:"Ponte de glúteo",s:4,r:"15",load:"pausa de 2 s no alto",rest:"45 s"},
        {n:"Agachamento com salto",s:3,r:"10",load:"",rest:"60 s"},
        {n:"Abdominal bicicleta",s:3,r:"20",load:"",rest:"45 s"},
        {n:"Abdominal infra",s:3,r:"12–15",load:"",rest:"45 s"},
        {n:"Prancha lateral",s:3,r:"30 s cada lado",load:"",rest:"30 s"}]}
    },
    week:[{key:"corpoA"},{key:"corda"},{key:"corpoB"},{key:null,label:"Descanso"},{key:"corpoA"},{key:"corda"},{key:null,label:"Descanso"}],
    shop:[["20","ovos"],["1 kg","peito de frango"],["1 kg","arroz"],["500 g","feijão"],["1 kg","batata-doce"],["1","mamão papaia"],["7","bananas"],["1,2 kg","iogurte natural"],["300 g","granola"],["1,5 L","leite"],["1 pote","pasta de amendoim"],["1 pacote","pão integral"]]
  }
};
const EXAMPLE_WEIGHTS=[[1,79.6],[2,79.1],[3,78.4]];

