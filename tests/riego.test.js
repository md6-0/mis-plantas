// node --test tests/
const test = require("node:test"), assert = require("node:assert"), R = require("../js/riego.js");
const p = x => ({ dias: 8, maceta: 17, regada: "2026-06-01", ...x }), w = (t, h = 50, casa = 20) => ({ t, h, casa, mm: 0 }), a = (t, mm = 0) => () => ({ ...w(t), mm });
test("a 20 °C fuera y con maceta de 17 cm, toca a los días de la especie", () => assert.equal(R.proximoRiego(p({ fuera: true }), "2026-06-01", a(20)), "2026-06-09"));
test("con más calor toca antes, y con frío, después", () => { assert.equal(R.proximoRiego(p({ fuera: true }), "2026-06-01", a(30)), "2026-06-06"); assert.equal(R.proximoRiego(p({ fuera: true }), "2026-06-01", a(10)), "2026-06-16"); });
test("con aire húmedo gasta menos que con aire seco", () => { const f = p({ fuera: true }); assert.ok(R.gasto(f, w(25, 85)) < R.gasto(f, w(25, 50))); assert.ok(R.gasto(f, w(25, 25)) > R.gasto(f, w(25, 50))); assert.ok(R.gasto(f, w(10, 100)) > 0); });
test("las de dentro solo dependen de la temperatura de casa", () => { assert.equal(R.gasto(p(), w(5, 90, 21)), R.gasto(p(), w(38, 20, 21))); assert.ok(R.gasto(p(), w(20, 50, 26)) > R.gasto(p(), w(20, 50, 21))); });
test("el sol directo acelera el gasto y la sombra lo frena", () => { const g = x => R.gasto(p({ fuera: true, ...x }), w(20)); assert.equal(g({}), g({ luz: true, sol: 0 })); assert.ok(g({ luz: false, sol: 6 }) > g({ luz: false, sol: 2 })); assert.ok(g({ luz: false, sol: 1 }) > g({ luz: true })); assert.ok(g({ luz: false, sol: 0 }) < g({ luz: true })); });
test("la lluvia solo llena las de fuera que se mojan", () => { assert.ok(R.lluvia(p({ fuera: true, lluvia: true }), 15) > 0.3); assert.equal(R.lluvia(p({ fuera: true }), 15), 0); assert.equal(R.lluvia(p({ lluvia: true }), 15), 0); assert.equal(R.lluvia(p({ fuera: true, lluvia: true }), 1), 0); });
test("el nivel nunca sale de 0 a 1", () => { assert.equal(R.nivelEn(p({ fuera: true }), "2026-09-01", a(35)), 0); assert.equal(R.nivelEn(p({ fuera: true, lluvia: true }), "2026-06-03", a(15, 80)), 1); });
test("falta es 0 recién regada y toda la capacidad en seco", () => { assert.equal(R.falta(p(), 1), 0); assert.equal(R.falta(p(), 0), R.capacidad(17)); });
test("el cambio de hora no descuadra los días", () => { assert.equal(R.diasEntre("2026-10-24", "2026-10-26"), 2); assert.equal(R.masDias("2026-10-25", 1), "2026-10-26"); });
