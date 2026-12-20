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
/** Luz: indirecta vale 1; cada hora de luz directa suma un 8 %. */
const factorLuz = p => p.luz === false && p.sol > 0 ? 1 + 0.08 * p.sol : 1;
/** Alto de la maceta en cm. Si no se ha puesto, se supone tan alta como ancha. */
const altoDe = p => p.alto || p.maceta;
/** Una maceta honda tarda más en secarse. El ancho no cuenta aquí: con más boca hay más reserva, pero también más planta y más evaporación. */
const factorMaceta = p => Math.pow(17 / altoDe(p), 0.7);
/** El barro sin esmaltar es poroso y también se seca por las paredes: un 35 % más de gasto (estimación de partida). */
const factorMaterial = p => p.barro ? 1.35 : 1;
/** Boca de la maceta en cm²: redonda (p.maceta es el diámetro) o rectangular (p.largo por p.maceta, que es el ancho). */
const boca = p => p.largo ? p.largo * p.maceta : Math.PI / 4 * p.maceta * p.maceta;
/** Agua que admite la maceta, en ml: algo más de la sexta parte de boca por alto (en una redonda, 0,13 × diámetro² × alto). */
const capacidad = p => Math.max(10, Math.round(boca(p) * altoDe(p) * 0.13 / (Math.PI / 4) / 10) * 10);

/** Parte del agua que gasta la planta ese día. p.ajuste la afina quien la cuida con «Sigue húmeda» y «Está seca». */
function gasto(p, w) {
  const aire = p.fuera ? factorAire(w.t, w.h) : factorAire(w.casa, 50);
  return aire * factorLuz(p) * factorMaceta(p) * factorMaterial(p) * (p.ajuste || 1) / p.dias;
}
/** Parte de la maceta que llena la lluvia de un día (mm = litros por m²). Con menos de 2 mm apenas cala. */
function lluvia(p, mm) {
  if (!p.fuera || !p.lluvia || !(mm >= 2)) return 0;
  return mm * boca(p) / 10 / capacidad(p);
}
/** Agua de lluvia que cae dentro de la maceta en un día, en ml (1 mm en 10 cm² es 1 ml). Cuenta toda, aunque luego rebose. */
function mlLluvia(p, mm) { const ml = p.fuera && p.lluvia ? mm * boca(p) / 10 : 0, r = ml < 100 ? 5 : 10; return Math.round(ml / r) * r; }
/** Día desde el que se cuenta: el último riego o, si es posterior, el día en que se miró la tierra. */
const desde = p => p.medida || p.regada;
/** Lluvia que entra un día. Si ese día se miró la tierra, la que ya había caído (p.mojada, en mm) no cuenta otra vez. */
const entra = (p, d, mm) => Math.max(0, lluvia(p, mm) - (d === p.medida ? lluvia(p, p.mojada || 0) : 0));
/** Nivel de agua al empezar un día. tiempo(iso) → { t y h: temperatura y humedad medias de fuera, mm: lluvia del día, cae: la que ya ha caído, casa: temperatura de dentro }. */
function nivelEn(p, iso, tiempo) {
  let n = p.nivel == null ? 1 : p.nivel;
  for (let d = desde(p); d < iso; d = masDias(d, 1)) { const w = tiempo(d); n = Math.min(1, Math.max(0, n - gasto(p, w)) + entra(p, d, w.mm)); }
  return n;
}
/** Nivel ahora: el de esta mañana más la lluvia que ya ha caído hoy. */
const nivelHoy = (p, hoy, tiempo) => Math.min(1, nivelEn(p, hoy, tiempo) + entra(p, hoy, tiempo(hoy).cae || 0));
/** Desde ayer: 1 si la maceta ha ganado agua, -1 si la ha perdido y 0 si sigue igual (llena o ya seca). */
function tendencia(p, hoy, tiempo) {
  const ayer = masDias(hoy, -1); if (p.regada === hoy && !p.medida) return 1;
  const d = desde(p) === hoy ? entra(p, hoy, tiempo(hoy).cae || 0) - gasto(p, tiempo(ayer)) : nivelHoy(p, hoy, tiempo) - nivelEn(p, ayer, tiempo);
  return Math.abs(d) < 1e-4 ? 0 : Math.sign(d);
}
/** ¿Compensa esperar? Sí, si la lluvia que falta por caer ese día llena al menos la quinta parte de la maceta. */
const esperaLluvia = (p, d, w, hoy) => entra(p, d, w.mm) - (d === hoy ? entra(p, d, w.cae || 0) : 0) >= 0.2;
/** Primer día, desde hoy, en que le toca agua (como mucho, a 120 días). */
function proximoRiego(p, hoy, tiempo) {
  let n = nivelEn(p, hoy, tiempo), d = hoy;
  for (let i = 0; i < 120; i++) { const w = tiempo(d); if ((i ? n : nivelHoy(p, hoy, tiempo)) <= 0.02 && !esperaLluvia(p, d, w, hoy)) return d; n = Math.min(1, Math.max(0, n - gasto(p, w)) + entra(p, d, w.mm)); d = masDias(d, 1); }
  return d;
}
/** Lo que ha pasado con la planta: cada riego y cada vez que se miró la tierra. { d: día, n: nivel, a: ajuste desde entonces, m: mm ya caídos, riego }.
    Las plantas anteriores a la 1.7 no lo tienen y se deduce de sus riegos. */
function eventos(p) {
  if (p.eventos) return p.eventos;
  const a = p.ajuste || 1, l = (p.riegos || []).filter(d => d < p.regada).map(d => ({ d, n: 1, a, riego: true })), n = p.nivel == null ? 1 : p.nivel;
  l.push({ d: p.regada, n: p.medida ? 1 : n, a, riego: !!p.medida || n === 1 }); if (p.medida) l.push({ d: p.medida, n, a, m: p.mojada || 0, riego: false });
  return l.sort((x, y) => x.d.localeCompare(y.d));
}
/** Apunta en q el último cambio. Si el último riego pasa a una fecha anterior, se borra lo que hubiera después. */
function apuntar(p, q) {
  const riego = !q.medida, d = desde(q), antes = p ? eventos(p).filter(e => riego ? e.d < d || (e.d === d && !e.riego) : true) : [];
  return { ...q, eventos: [...antes, { d, n: q.nivel, a: q.ajuste || 1, m: q.mojada || 0, riego }].slice(-60) };
}
/** Nivel de cada día de los últimos `dias`, desde que hay datos: [{ d, antes: nivel antes de regar, n, riego, mm, entra: parte que llenó la lluvia }]. */
function serie(p, hoy, tiempo, dias) {
  const ev = eventos(p), ini = masDias(hoy, -dias), l = []; let n = null, act = null, lleno = 0;
  for (let d = ev[0].d; d <= hoy; d = masDias(d, 1)) {
    const antes = n, e = ev.filter(x => x.d === d), w = tiempo(d); for (const x of e) { n = x.n; act = x; }
    const pp = { ...p, ajuste: act.a, medida: act.d === d && !act.riego ? d : null, mojada: act.m }; lleno = entra(pp, d, d === hoy ? w.cae || 0 : w.mm);
    if (d >= ini) l.push({ d, antes, n, riego: e.some(x => x.riego), mm: d === hoy ? w.cae || 0 : w.mm, entra: lleno });
    n = Math.min(1, Math.max(0, n - gasto(pp, w)) + lleno);
  }
  if (l.length) l.at(-1).n = nivelHoy(p, hoy, tiempo);
  return l;
}
/** Agua para volver a llenarla, en ml. */
const falta = (p, nivel) => Math.round(capacidad(p) * (1 - nivel) / 10) * 10;

if (typeof module !== "undefined") module.exports = { sedAire, factorAire, factorLuz, factorMaceta, capacidad, gasto, lluvia, mlLluvia, nivelEn, nivelHoy, tendencia, eventos, apuntar, serie, proximoRiego, falta, masDias, diasEntre };
