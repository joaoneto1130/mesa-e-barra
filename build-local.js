// Gera app/index.html, a página completa para abrir fora do claude.ai (no computador, no celular ou hospedada).
// Monta dist/mesa-e-barra.html a partir de src/ (o mesmo arquivo publicado no Claude) e só acrescenta o cabeçalho de um HTML normal.
// Uso: node build-local.js
const fs = require("fs");
const path = require("path");
const { build } = require("./build");

const src = fs.readFileSync(build(), "utf8");
const head =
  '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
  "<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}" +
  "body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>" +
  "</head><body>";

fs.mkdirSync(path.join(__dirname, "app"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "app", "index.html"), head + src + "</body></html>");
console.log("app/index.html gerado");
