// Testes dos cálculos do app: descanso, metas, ordem do dia e normalização do plano.
// Rodar: npm test (na pasta do projeto)
const test = require("node:test");
const assert = require("node:assert/strict");
const { carregar, plain } = require("./carregar");

const app = carregar();
const parseRest = app.get("parseRest");
const calcTargets = app.get("calcTargets");
const normProfile = app.get("normProfile");
const normBlocks = app.get("normBlocks");
const normPlan = app.get("normPlan");
const normMeals = app.get("normMeals");
const normWeek = app.get("normWeek");

test("descanso: lê os formatos que o assistente escreve", () => {
  const casos = { "90 s": 90, "2 min": 120, "1:30": 90, "1 min 30 s": 90, "2–3 min": 180, "60-90 s": 90, "45s": 45, "1,5 min": 90, "": 0, "90": 90, "2": 120 };
  for (const [texto, esperado] of Object.entries(casos)) assert.equal(parseRest(texto), esperado, texto);
});

test("metas: déficit de no máximo 20% e proteína de 1,8 g/kg para perder", () => {
  const voce = calcTargets(normProfile({ sex: "masculino", age: 23, height: 178, weight: 78.4, goal: "perder", activity: "leve" }));
  assert.equal(voce.kcal, 1950);
  assert.equal(voce.p, 141);
  const casa = calcTargets(normProfile({ sex: "feminino", age: 22, height: 163, weight: 61, goal: "perder", activity: "sedentario" }));
  assert.equal(casa.kcal, 1300, "não cai para o piso de 1.200 kcal");
  assert.ok(calcTargets(normProfile({ age: 0, height: 0, weight: 0 })) === null, "sem dados, sem meta");
});

test("metas: nunca abaixo de 1.200 kcal", () => {
  const t = calcTargets(normProfile({ sex: "feminino", age: 60, height: 150, weight: 45, goal: "perder", activity: "sedentario" }));
  assert.ok(t.kcal >= 1200);
});

test("rotina: horários de madrugada vão para o fim do dia", () => {
  const b = normBlocks([{ h: "00:00", type: "rest", t: "Dormir" }, { h: "08:00", type: "rest", t: "Acordar" }, { h: "19:00", type: "lift", t: "Treino" }]);
  assert.deepEqual(plain(b.map(x => x.h)), ["08:00", "19:00", "00:00"]);
});

test("plano: vídeos ligados por padrão, respeitando quem desligou", () => {
  assert.equal(normPlan({}).features.videos, true, "plano novo");
  assert.equal(normPlan({ features: { videos: false } }).features.videos, true, "plano de antes da versão 1.4");
  assert.equal(normPlan({ features: { videos: false }, featuresRev: 1 }).features.videos, false, "desligado de propósito");
});

test("plano: ids de refeição únicos e semana só com treinos que existem", () => {
  const meals = normMeals([{ id: "almoco", h: "12:00" }, { id: "almoco", h: "13:00" }]);
  assert.notEqual(meals[0].id, meals[1].id);
  const week = normWeek([{ key: "a" }, { key: "nao-existe" }], { a: { name: "A", ex: [] } });
  assert.equal(week.length, 7);
  assert.equal(week[0].key, "a");
  assert.equal(week[1].key, null);
});
