// Testes da progressão de cargas do modo treino.
const test = require("node:test");
const assert = require("node:assert/strict");
const { carregar, plain } = require("./carregar");

const app = carregar();
const parseRange = app.get("parseRange"), planKg = app.get("planKg"), suggestNext = app.get("suggestNext");
const loadEvolution = app.get("loadEvolution"), recentLoads = app.get("recentLoads"), lastSession = app.get("lastSession");

const supino = { n: "Supino reto com barra", s: 3, r: "8–10", bar: true, kg: 50, rest: "90 s" };
const sets = (kg, ...reps) => reps.map(r => ({ reps: r, kg }));

test("faixa de repetições e carga planejada", () => {
  assert.deepEqual(plain(parseRange("8–10")), [8, 10]);
  assert.deepEqual(plain(parseRange("10 cada perna")), [10, 10]);
  assert.equal(parseRange("45 s"), null);
  assert.equal(planKg(supino), 50);
  assert.equal(planKg({ load: "18 kg cada" }), 18);
  assert.equal(planKg({ load: "peso do corpo" }), null);
});

test("sugestão: topo da faixa em todas as séries sobe a carga", () => {
  const s = suggestNext(supino, { sets: sets(50, 10, 10, 10) });
  assert.equal(s.up, true);
  assert.equal(s.kg, 52.5);
  assert.equal(s.reps, 8);
});

test("sugestão: sem chegar no topo, mantém a carga e pede mais uma repetição", () => {
  const s = suggestNext(supino, { sets: sets(50, 10, 9, 8) });
  assert.equal(s.up, false);
  assert.equal(s.kg, 50);
  assert.equal(s.reps, 9);
});

test("sugestão: peso do corpo sobe as repetições; cardio não sugere", () => {
  const flexao = { n: "Flexão", s: 3, r: "8–12", load: "peso do corpo" };
  assert.equal(suggestNext(flexao, { sets: [{ reps: 12 }, { reps: 12 }, { reps: 12 }] }).reps, 14);
  assert.equal(suggestNext({ n: "Esteira", s: 1, r: "20 min", cardio: true }, { sets: [{ reps: 1 }] }), null);
});

test("halteres sobem de 2 em 2 kg; cargas pesadas na barra sobem de 5", () => {
  assert.equal(suggestNext({ n: "Desenvolvimento", s: 2, r: "8–10", load: "18 kg cada" }, { sets: sets(18, 10, 10) }).kg, 20);
  assert.equal(suggestNext({ n: "Agachamento", s: 2, r: "5–8", bar: true, kg: 80 }, { sets: sets(80, 8, 8) }).kg, 85);
});

test("histórico: última sessão, evolução e resumo para o assistente", () => {
  const logs = [
    { date: "2026-10-14", exData: { "supino reto com barra": { n: "Supino reto com barra", sets: sets(50, 10, 10, 9) } } },
    { date: "2026-10-17", exData: { "supino reto com barra": { n: "Supino reto com barra", sets: sets(52.5, 9, 8, 8) } } },
    { date: "2026-10-21", exData: {} }
  ];
  assert.equal(lastSession(supino, logs, "2026-10-21").date, "2026-10-17");
  const evo = loadEvolution(logs);
  assert.equal(evo[0].first, 50);
  assert.equal(evo[0].last, 52.5);
  assert.equal(evo[0].sessions, 2);
  assert.deepEqual(plain(recentLoads(logs)["Supino reto com barra"]), ["14/10: 50 kg × 10, 50 kg × 10, 50 kg × 9", "17/10: 52,5 kg × 9, 52,5 kg × 8, 52,5 kg × 8"]);
});
