// Monta o app num arquivo só (dist/mesa-e-barra.html) a partir de src/.
// O app é publicado no Claude e embalado no APK como um HTML único; o código fica separado só para editar.
// Ordem: cabecalho.html, <style> com src/css/*.css, corpo.html, <script> com src/js/*.js, final.html.
// Os módulos de script compartilham o mesmo escopo, então a ordem dos números no nome importa.
// Uso: node build.js
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "src");
const OUT = path.join(__dirname, "dist", "mesa-e-barra.html");

function readDir(dir, ext) {
  return fs.readdirSync(path.join(SRC, dir)).filter(f => f.endsWith(ext)).sort()
    .map(f => fs.readFileSync(path.join(SRC, dir, f), "utf8")).join("");
}

function build() {
  const read = f => fs.readFileSync(path.join(SRC, f), "utf8");
  const html = read("cabecalho.html") + "<style>\n" + readDir("css", ".css") + "</style>\n"
    + read("corpo.html") + "<script>\n" + readDir("js", ".js") + "</script>" + read("final.html");
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, html);
  return OUT;
}

module.exports = { build, OUT };
if (require.main === module) console.log("gerado:", path.relative(__dirname, build()));
