// Carrega módulos de src/js num contexto isolado, como no app (todos compartilham o mesmo escopo).
// Só os módulos de cálculo, que não mexem na tela, podem ser carregados aqui.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const DIR = path.join(__dirname, "..", "src", "js");
const PUROS = ["02-utilidades", "02b-icones", "03-modelos-de-plano", "04-normalizacao", "04a-progressao", "16-montagem-do-plano"];

function carregar() {
  const arquivos = fs.readdirSync(DIR).filter(f => PUROS.some(p => f.startsWith(p))).sort();
  const ctx = vm.createContext({ console, window: {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
  for (const f of arquivos) vm.runInContext(fs.readFileSync(path.join(DIR, f), "utf8"), ctx, { filename: f });
  // const/let do topo ficam no escopo do contexto, não como propriedades; get() lê qualquer nome.
  return { get: nome => vm.runInContext(nome, ctx), arquivos };
}
// Objetos do contexto isolado têm outros protótipos; plain() permite comparar pelo conteúdo.
function plain(x) {
  return JSON.parse(JSON.stringify(x));
}

module.exports = { carregar, plain };
