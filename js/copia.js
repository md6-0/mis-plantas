"use strict";
/* Copia de las plantas en un archivo JSON: exportar, e importar en este u otro dispositivo.
   Lo que llega de fuera se revisa campo a campo (leerCopia): solo pasan los datos conocidos y con valores posibles. */

/* "regadera" es el nombre anterior de la app: se mantiene dentro del archivo y en el almacenamiento para no perder lo guardado. */
const FECHA = /^\d{4}-\d\d-\d\d$/;
/** Devuelve { plantas, ajustes, lugar, fecha } o lanza un Error con el motivo, escrito para quien la usa. */
function leerCopia(texto, hoy, especies) {
  let c; try { c = JSON.parse(texto); } catch { throw Error("El archivo no es una copia de Mis plantas o está dañado."); }
  if (!c || c.app !== "regadera" || !Array.isArray(c.plantas)) throw Error("El archivo no es una copia de Mis plantas.");
  if (c.version > 1) throw Error("La copia es de una versión más nueva. Recarga la página y vuelve a importarla.");
  const num = (x, a, b, def) => typeof x === "number" && isFinite(x) ? Math.max(a, Math.min(b, x)) : def, dia = x => typeof x === "string" && FECHA.test(x) && x >= "2000-01-01" && x <= hoy && isoDe(new Date(x + "T12:00")) === x;
  const vistos = new Set(), plantas = [];
  for (const p of c.plantas) {
    if (!p || typeof p !== "object" || !dia(p.regada)) continue;
    const especie = Object.hasOwn(especies, p.especie) ? p.especie : "otra", q = { especie, nombre: String(p.nombre || especies[especie].n).trim().slice(0, 30) || especies[especie].n, dias: num(p.dias, 1, 90, especies[especie].dias), maceta: Math.round(num(p.maceta, 6, 60, 17)), barro: p.barro === true, fuera: p.fuera === true, lluvia: p.fuera === true && p.lluvia === true, luz: p.luz !== false, sol: Math.round(num(p.sol, 0, 12, 0)), regada: p.regada, nivel: num(p.nivel, 0, 1, 1) };
    q.id = typeof p.id === "string" && /^[\w-]{1,40}$/.test(p.id) && !vistos.has(p.id) ? p.id : "i" + plantas.length + Math.random().toString(36).slice(2, 10); vistos.add(q.id);
    if (typeof p.alto === "number") q.alto = Math.round(num(p.alto, 5, 60, q.maceta));
    if (typeof p.largo === "number") q.largo = Math.round(num(p.largo, 10, 100, 40));
    if (q.fuera && [1, 2, 3].includes(p.suelo)) { q.suelo = p.suelo; q.juntas = Math.round(num(p.juntas, 1, 30, 1)); if (dia(p.nueva)) q.nueva = p.nueva; }
    if (p.ajuste != null) q.ajuste = num(p.ajuste, .4, 2.5, 1);
    if (dia(p.medida) && p.medida >= p.regada) { q.medida = p.medida; q.mojada = num(p.mojada, 0, 1000, 0); }
    if (Array.isArray(p.riegos)) q.riegos = p.riegos.filter(dia).slice(0, 20);
    const ev = Array.isArray(p.eventos) ? p.eventos.filter(e => e && dia(e.d)).map(e => ({ d: e.d, n: num(e.n, 0, 1, 1), a: num(e.a, .4, 2.5, 1), m: num(e.m, 0, 1000, 0), riego: e.riego === true })).sort((x, y) => x.d.localeCompare(y.d)).slice(-60) : []; if (ev.length) q.eventos = ev;
    plantas.push(q);
  }
  if (!plantas.length) throw Error("La copia no tiene ninguna planta.");
  const l = c.lugar, a = c.ajustes;
  return { plantas, fecha: dia(c.fecha) ? c.fecha : null, ajustes: a && typeof a.casa === "number" ? { casa: Math.round(num(a.casa, 14, 32, 21)) } : {},
    lugar: l && typeof l.nombre === "string" && l.nombre && Math.abs(l.lat) <= 90 && Math.abs(l.lon) <= 180 && typeof l.lat === "number" && typeof l.lon === "number" ? { nombre: l.nombre.slice(0, 80), lat: l.lat, lon: l.lon } : null };
}

const cuantas = n => n === 1 ? "1 planta" : `${n} plantas`;
function exportar() {
  const { nombre, lat, lon } = TIEMPO.lugar, t = JSON.stringify({ app: "regadera", version: 1, fecha: hoy(), lugar: { nombre, lat, lon }, ajustes: AJUSTES, plantas: PLANTAS.map(({ foto, ...p }) => p) }, null, 1);
  const u = URL.createObjectURL(new Blob([t], { type: "application/json" })), a = document.createElement("a"); a.href = u; a.download = `mis-plantas-${hoy()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
/** Cambia todo de una vez. Si no cabe o falla, lo que había no se toca. */
async function ponerTodo(x) {
  await almacen.todo(x.ejemplo ? [] : x.plantas); await almacen.ponerAjustes(x.ajustes);
  ejemplo = x.ejemplo; PLANTAS = x.plantas; AJUSTES = x.ajustes; TIEMPO = x.tiempo; try { localStorage.setItem("regadera-tiempo", JSON.stringify(TIEMPO)); } catch {}
  pintar(); if (Date.now() - (TIEMPO.hora || 0) > 36e5 && await actualizarTiempo()) pintar();
}
async function importar(archivo) {
  let c; try { c = leerCopia(await archivo.text(), hoy(), ESPECIES); } catch (e) { return aviso(e.message || "No se ha podido leer el archivo."); }
  const antes = { ejemplo, plantas: PLANTAS, ajustes: AJUSTES, tiempo: TIEMPO }, mismo = !c.lugar || c.lugar.lat === TIEMPO.lugar.lat && c.lugar.lon === TIEMPO.lugar.lon;
  const hacer = async () => { try { await ponerTodo({ ejemplo: false, plantas: c.plantas.map(alDia), ajustes: { ...AJUSTES, ...c.ajustes }, tiempo: mismo ? TIEMPO : { lugar: c.lugar, dias: {}, fecha: null, red: null } }); aviso(`${cuantas(c.plantas.length)} de la copia`, () => ponerTodo(antes).catch(() => aviso("No se ha podido deshacer"))); } catch { aviso("No se ha podido guardar la copia. Tus plantas siguen como estaban."); } };
  if (ejemplo || !PLANTAS.length) return hacer();
  const d = $("#v"); d.innerHTML = `<div class="cuerpo"><h2>Importar copia${c.fecha ? ` del ${fecha(c.fecha, { day: "numeric", month: "long" })}` : ""}</h2><p>Trae ${cuantas(c.plantas.length)} y sustituye a ${PLANTAS.length === 1 ? "la que tienes" : `las ${PLANTAS.length} que tienes`}.</p></div><div class="botones"><button class="bot regar" id="i-s">Sustituir</button><button class="bot" id="i-c">Cancelar</button></div>`;
  d.showModal(); $("#i-c").onclick = () => cerrar(d); $("#i-s").onclick = () => { cerrar(d); hacer(); };
}
function iniciarCopia() {
  $("#importar").hidden = $("#a-copia").hidden = !!almacen.nube; $("#exportar").onclick = exportar;
  const f = $("#archivo"); $("#importar").onclick = () => f.click(); f.onchange = async () => { const a = f.files[0]; if (a) await importar(a); f.value = ""; };
}
if (typeof module !== "undefined") module.exports = { leerCopia };
