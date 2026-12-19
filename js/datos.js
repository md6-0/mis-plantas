"use strict";
/* Dónde se guardan las plantas: en la base de datos del artefacto si la app está en claude.ai y, si no, en el dispositivo. */
let almacen = null, AJUSTES = { casa: 21 };
const CLAVE = "regadera-plantas";
async function abrirAlmacen() {
  let c = window.claude; for (let i = 0; !c && window.self !== window.top && i < 30; i++) { await new Promise(r => setTimeout(r, 100)); c = window.claude; }
  const usar = async n => { try { return c ? await Promise.race([c.use(n), new Promise(r => setTimeout(() => r(null), 10000))]) : null; } catch { return null; } };
  const db = await usar("db");
  if (db) { const cola = {}; const fila = (id, f) => cola[id] = (cola[id] || Promise.resolve()).catch(() => {}).then(f);
    almacen = { nube: true, leer: async () => (await db.collection("plantas").get()).docs.map(d => JSON.parse(JSON.stringify({ ...d.data(), id: d.id }))), poner: p => fila(p.id, () => db.doc("plantas/" + p.id).set(p)), quitar: id => fila(id, () => db.doc("plantas/" + id).delete()),
      ajustes: async () => { const s = await db.doc("ajustes/app").get(); return s.exists ? JSON.parse(JSON.stringify(s.data())) : {}; }, ponerAjustes: a => fila("ajustes", () => db.doc("ajustes/app").set(a)) }; }
  else { const l = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { return []; } }, g = x => localStorage.setItem(CLAVE, JSON.stringify(x));
    almacen = { leer: async () => l(), poner: async p => g([...l().filter(x => x.id !== p.id), p]), quitar: async id => g(l().filter(x => x.id !== id)), todo: async x => g(x),
      ajustes: async () => { try { return JSON.parse(localStorage.getItem("regadera-ajustes")) || {}; } catch { return {}; } }, ponerAjustes: async a => localStorage.setItem("regadera-ajustes", JSON.stringify(a)) }; }
}
