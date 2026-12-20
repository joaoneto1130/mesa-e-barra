// Monta mobile/www/index.html, a página que vai dentro do APK.
// Monta dist/mesa-e-barra.html a partir de src/ e acrescenta window.MB_BUILD, que deixa o assistente fixo no Gemini.
// A chave vem de mobile/chave-gemini.txt (uma linha só), que não deve ser compartilhado nem publicado.
// Uso: node build-mobile.js            (exige a chave)
//      node build-mobile.js --sem-chave (gera sem assistente, só para testar o empacotamento)
const fs = require("fs");
const path = require("path");

const root = __dirname;
const keyFile = path.join(root, "mobile", "chave-gemini.txt");
const noKey = process.argv.includes("--sem-chave");
const MODEL = "gemini-3.5-flash-lite";

let key = "";
if (!noKey) {
  if (!fs.existsSync(keyFile)) {
    console.error("Falta o arquivo mobile/chave-gemini.txt com a chave do Gemini (uma linha só).");
    process.exit(1);
  }
  key = fs.readFileSync(keyFile, "utf8").trim();
  if (!/^(AIza[0-9A-Za-z_-]{30,}|AQ\.[0-9A-Za-z_.-]{20,})$/.test(key)) {
    console.error("A chave em mobile/chave-gemini.txt não parece uma chave do Gemini (deve começar com AIza ou AQ.).");
    process.exit(1);
  }
}

const src = fs.readFileSync(require("./build").build(), "utf8");
const build = key ? { platform: "android", gemini: { key, model: MODEL } } : { platform: "android" };
const head =
  '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
  '<meta name="theme-color" content="#f3f5f7">' +
  "<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}" +
  "body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>" +
  "<script>window.MB_BUILD=" + JSON.stringify(build) + ";</script>" +
  "</head><body>";

fs.mkdirSync(path.join(root, "mobile", "www"), { recursive: true });
fs.writeFileSync(path.join(root, "mobile", "www", "index.html"), head + src + "</body></html>");
console.log("mobile/www/index.html gerado " + (key ? "com o assistente (" + MODEL + ")" : "SEM assistente"));
