// Testes das conferências que o app faz no plano montado pelo assistente.
const test = require("node:test");
const assert = require("node:assert/strict");
const { carregar } = require("./carregar");

const app = carregar();
const vDiet = app.get("vDiet"), vTrain = app.get("vTrain"), vRoutine = app.get("vRoutine");
const meta = { kcal: 2000, p: 150, c: 200, g: 65, water: 3 };
const meal = (id, h, kcal, p) => ({ id, h, t: id, kcal, p, c: Math.round((kcal - p * 4 - 15 * 9) / 4), g: 15, foods: [["100 g", "arroz"]] });

test("cardápio: aceita quando a soma bate a meta", () => {
  const r = vDiet({ meta, meals: [meal("a", "07:00", 500, 40), meal("b", "12:00", 700, 50), meal("c", "16:00", 300, 25), meal("d", "20:00", 500, 40)] }, meta);
  assert.equal(r.ok, true);
});

test("cardápio: pede correção quando a soma passa de 8% da meta", () => {
  const r = vDiet({ meta, meals: [meal("a", "07:00", 900, 40), meal("b", "12:00", 900, 50), meal("c", "20:00", 900, 60)] }, meta);
  assert.equal(r.ok, false);
  assert.match(r.issues.join(" "), /somam/);
  assert.ok(r.value, "guarda o resultado para usar se a correção falhar");
});

test("cardápio: meta muito longe da fórmula volta para a fórmula", () => {
  const r = vDiet({ meta: { kcal: 3500, p: 150, c: 400, g: 90 }, meals: [meal("a", "07:00", 500, 40), meal("b", "12:00", 700, 50), meal("c", "16:00", 300, 25), meal("d", "20:00", 500, 40)] }, meta);
  assert.equal(r.value.meta.kcal, 2000);
});

test("treino: número de dias errado pede correção; descanso vazio é preenchido", () => {
  const sessions = { a: { name: "A", ex: [{ n: "Supino", s: 3, r: "8–10" }, { n: "Remada", s: 3, r: "4–6" }] } };
  const week = [{ key: "a" }, { key: null }, { key: null }, { key: null }, { key: null }, { key: null }, { key: null }];
  const r = vTrain({ sessions, week }, { days: 4 });
  assert.equal(r.ok, false);
  assert.match(r.issues[0], /1 dias de treino/);
  const ok = vTrain({ sessions, week: [{ key: "a" }, { key: null }, { key: "a" }, { key: null }, { key: "a" }, { key: null }, { key: null }] }, { days: 3 });
  assert.equal(ok.ok, true);
  assert.equal(ok.value.sessions.a.ex[0].rest, "90 s");
  assert.equal(ok.value.sessions.a.ex[1].rest, "2 min");
});

test("rotina: exige horário de treino e cria o sono se faltar", () => {
  assert.equal(vRoutine({ blocks: [{ h: "09:00", type: "work", t: "Trabalho" }] }).ok, false);
  const r = vRoutine({ blocks: [{ h: "18:30", type: "lift", t: "Treino" }], sleep: "23:30" });
  assert.equal(r.ok, true);
  assert.ok(r.value.blocks.some(b => b.type === "rest" && b.h === "23:30"));
});
