"use strict";
/* Cuánta agua le queda a cada planta. Sin pantalla ni red, para poder probarlo (tests/riego.test.js).
   nivel: 1 = recién regada, 0 = toca regar. Se cuenta desde p.medida (el día en que se miró la tierra) o, si no hay, desde p.regada. Cada día gasta 1/días, corregido por el aire y la maceta. */

const DIA = 864e5;
const isoDe = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const masDias = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); return isoDe(new Date(y, m - 1, d + n)); };
const diasEntre = (a, b) => Math.round((Date.parse(b + "T12:00Z") - Date.parse(a + "T12:00Z")) / DIA);

/** Sed del aire (déficit de presión de vapor, en kPa): sube con el calor y baja con la humedad. */
const sedAire = (t, h) => 0.6108 * Math.exp(17.27 * t / (t + 237.3)) * (1 - Math.min(h, 99) / 100);
/** Gasto respecto a un día de 20 °C y 50 % de humedad, que vale 1. */
const factorAire = (t, h) => Math.max(0.2, Math.min(3.5, sedAire(t, h) / sedAire(20, 50)));
/** Luz: con claridad pero sin sol directo vale 1; cada hora de sol directo suma un 8 %; a la sombra gasta un 20 % menos. */
const factorLuz = p => p.luz !== false ? 1 : p.sol > 0 ? 1 + 0.08 * p.sol : 0.8;
/** Una maceta grande guarda más agua y tarda más en secarse. */
const factorMaceta = cm => Math.pow(17 / cm, 0.7);
/** Agua que admite la maceta: la quinta parte de su volumen aproximado, en ml. */
const capacidad = cm => Math.round(Math.pow(cm, 3) * 0.13 / 10) * 10;

/** Parte del agua que gasta la planta ese día. p.ajuste la afina quien la cuida con «Sigue húmeda» y «Está seca». */
function gasto(p, w) {
  const aire = p.fuera ? factorAire(w.t, w.h) : factorAire(w.casa, 50);
  return aire * factorLuz(p) * factorMaceta(p.maceta) * (p.ajuste || 1) / p.dias;
}
/** Parte de la maceta que llena la lluvia de un día (mm = litros por m²). Con menos de 2 mm apenas cala. */
function lluvia(p, mm) {
  if (!p.fuera || !p.lluvia || !(mm >= 2)) return 0;
  return mm * Math.PI * Math.pow(p.maceta / 200, 2) * 1000 / capacidad(p.maceta);
}
/** Nivel de agua al llegar a un día. tiempo(iso) → { t y h: temperatura y humedad medias de fuera, mm: lluvia, casa: temperatura de dentro }. */
function nivelEn(p, iso, tiempo) {
  let n = p.nivel == null ? 1 : p.nivel;
  for (let d = p.medida || p.regada; d < iso; d = masDias(d, 1)) { const w = tiempo(d); n = Math.min(1, Math.max(0, n - gasto(p, w)) + lluvia(p, w.mm)); }
  return n;
}
/** Primer día, desde hoy, en que le toca agua (como mucho, a 120 días). */
function proximoRiego(p, hoy, tiempo) {
  let n = nivelEn(p, hoy, tiempo), d = hoy;
  for (let i = 0; i < 120; i++) { if (n <= 0.02) return d; const w = tiempo(d); n = Math.min(1, Math.max(0, n - gasto(p, w)) + lluvia(p, w.mm)); d = masDias(d, 1); }
  return d;
}
/** Agua para volver a llenarla, en ml. */
const falta = (p, nivel) => Math.round(capacidad(p.maceta) * (1 - nivel) / 10) * 10;

if (typeof module !== "undefined") module.exports = { sedAire, factorAire, factorLuz, factorMaceta, capacidad, gasto, lluvia, nivelEn, proximoRiego, falta, masDias, diasEntre };
