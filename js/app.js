"use strict";
/* Pantalla: inicio con las plantas en su sitio, ficha, alta y edición, y ciudad. */
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let PLANTAS = [], ejemplo = false, reloj = 0;
const hoy = () => isoDe(new Date());
const fecha = (iso, o) => new Date(iso + "T12:00").toLocaleDateString("es-ES", o);
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
const agua = ml => ml >= 9950 ? Math.round(ml / 1000) + " l" : ml >= 1000 ? (ml / 1000).toFixed(1).replace(".0", "").replace(".", ",") + " l" : ml + " ml";
const grados = t => Math.round(t) + "°", aireFuera = w => `${grados(w.t)} y ${Math.round(w.h)} % de humedad`;
const lista = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " y " + l.at(-1);
const litros = mm => (mm < 10 ? Math.round(mm * 10) / 10 : Math.round(mm)).toString().replace(".", ",") + "\u00a0mm";
/** Mínima, máxima y lluvia. Un día sin previsión solo tiene la media del mes. */
const tiempoHTML = (w, d) => w.min == null ? `<span class="g">${grados(w.t)} de media</span><span class="mm"></span>` : `<span class="g">${grados(w.min)} a ${grados(w.max)}</span>${w.mm >= .05 ? `<button class="mm si" data-lluvia="${d}" aria-label="${litros(w.mm)} de lluvia. Ver cuánta agua reciben tus plantas">${litros(w.mm)}</button>` : `<span class="mm">${litros(w.mm)}</span>`}`;
/** "Hoy", "Mañana", "Mar 22" o "14 ene" */
function cuando(iso) { const n = diasEntre(hoy(), iso); return n <= 0 ? "Hoy" : n === 1 ? "Mañana" : n < 7 ? mayus(fecha(iso, { weekday: "short" })) + " " + Number(iso.slice(8)) : fecha(iso, { day: "numeric", month: "short" }); }
const estado = p => { const n = nivelHoy(p, hoy(), tiempoDe), d = proximoRiego(p, hoy(), tiempoDe); return { p, n, d, toca: d === hoy(), espera: n <= .02 && d !== hoy(), va: tendencia(p, hoy(), tiempoDe), mm: p.fuera && p.lluvia ? llueveHoy() : 0, ml: falta(p, n) }; };
/** Lluvia que se espera hoy en esa maceta, en ml. Con menos de 2 mm no cala y no se dice. */
const lluviaHoy = p => { const mm = tiempoDe(hoy()).mm; return mm >= 2 ? mlLluvia(p, mm) : 0; };
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* Ejemplos: solo en memoria, no se guardan */
function ejemplos() { const h = hoy(), m = (n, especie, dias, maceta, x) => ({ id: "ej" + especie, nombre: n, especie, dias: ESPECIES[especie].dias, maceta, regada: masDias(h, -dias), nivel: 1, ...x }), pasado = p => { const c = Math.max(2, Math.round(1 / gasto(p, tiempoDe(p.regada)))); return { ...p, riegos: Array.from({ length: Math.floor(50 / c) }, (_, i) => masDias(p.regada, -c * (i + 1))) }; };
  return [m("Limonero", "limonero", 6, 30, { fuera: true, lluvia: true }), m("Albahaca", "albahaca", 3, 14, { fuera: true }), m("Geranio", "geranio", 3, 18, { fuera: true, lluvia: true }), m("Lavanda", "lavanda", 8, 20, { fuera: true, lluvia: true }), m("Monstera", "monstera", 5, 24), m("Poto", "poto", 8, 15), m("Helecho", "helecho", 2, 17), m("Orquídea", "orquidea", 3, 12), m("Sansevieria", "sansevieria", 9, 17), m("Cactus", "cactus", 22, 10)].map(pasado); }

function plantaHTML(s) { return `<button class="planta${s.toca ? " hoy" : ""}" data-id="${esc(s.p.id)}">${svgPlanta(s.p, s.n, s)}<b>${esc(s.p.nombre)}</b><span><i style="font-style:normal">${s.espera ? "Espera lluvia" : cuando(s.d)}</i><br>${s.ml ? "Faltan " + agua(s.ml) : s.p.suelo ? "Con agua" : "Llena"}${lluviaHoy(s.p) ? `<br><i class="llu">Lluvia +${agua(lluviaHoy(s.p))}</i>` : ""}<em class="oculto">, ${s.va > 0 ? "gana agua desde ayer" : s.va < 0 ? "pierde agua desde ayer" : "igual que ayer"}</em></span></button>`; }
function pintar() {
  const S = PLANTAS.map(estado).sort((a, b) => a.d.localeCompare(b.d) || a.n - b.n), T = S.filter(s => s.toca), h = hoy(), w = tiempoDe(h), sig = S[0], P = S.filter(s => s.d === sig.d);
  $("#titulo").textContent = !S.length ? "Aún no hay plantas" : T.length ? (T.length === 1 ? "Hoy toca regar una" : `Hoy toca regar ${T.length}`) : "Hoy no toca regar";
  $("#que").textContent = T.length ? `${agua(T.reduce((a, s) => a + s.ml, 0))} de agua en total` : S.some(s => s.espera) ? `${lista(S.filter(s => s.espera).map(s => s.p.nombre))}, a la espera de la lluvia de hoy` : sig ? `${P.length > 1 ? "Próximas" : "Próxima"}: ${lista(P.map(s => s.p.nombre))}, ${diasEntre(h, sig.d) === 1 ? "mañana" : fecha(sig.d, { day: "numeric", month: "long" })}` : "";
  $("#regar").hidden = !T.length; $("#regar").textContent = T.length === 1 ? `Regar ${T[0].p.nombre}` : `Regar las ${T.length}`;
  $("#ejemplo").hidden = !ejemplo; $("#ciudad").setAttribute("aria-label", `${aireFuera(w)} en ${TIEMPO.lugar.nombre}. Cambiar de ciudad`); if (enMes()) pintarMes();
  for (const [sel, f, t] of [["#fuera", true, aireFuera(w)], ["#dentro", false, `${grados(w.casa)} de media`]]) { const l = S.filter(s => !!s.p.fuera === f), z = $(sel); z.hidden = false; z.querySelector(".temp").textContent = t; z.querySelector(".balda").innerHTML = l.map(plantaHTML).join("") + `<button class="hueco" data-sitio="${f ? "f" : "d"}" aria-label="Añadir planta ${f ? "fuera" : "dentro"}">${svgHueco(f)}<b>Añadir</b></button>`; }
  $("#dias").hidden = !S.length; $("#exportar").hidden = ejemplo || !S.length || !!almacen.nube;
  $("#dias ol").innerHTML = Array.from({ length: 7 }, (_, i) => { const d = masDias(h, i), l = S.filter(s => s.d === d); return `<li><b>${i ? mayus(fecha(d, { weekday: "long" })) + " " + Number(d.slice(8)) : "Hoy"}</b>${tiempoHTML(tiempoDe(d), d)}${l.length ? `<span class="toca">Regar ${esc(lista(l.map(s => s.p.nombre)))}</span>` : ""}</li>`; }).join("");
}
/** El agua sube desde el nivel anterior: enseña qué ha cambiado. */
function subirAgua(antes) { if (matchMedia("(prefers-reduced-motion:reduce)").matches) return; for (const [k, n] of antes) { const r = document.querySelector(`.planta[data-id="${CSS.escape(k)}"] .agua`); if (r) r.animate([{ transform: `translateY(${Number(r.dataset.alto) - r.dataset.tope * n}px)` }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(.3,.7,.2,1)" }); } }
function aviso(txt, deshacer) { clearTimeout(reloj); const a = $("#aviso"); a.hidden = false; a.firstElementChild.textContent = txt; const b = $("#deshacer"); b.hidden = !deshacer; b.onclick = () => { a.hidden = true; deshacer(); }; reloj = setTimeout(() => a.hidden = true, 8000); }
async function guardar(p) { const i = PLANTAS.findIndex(x => x.id === p.id); i < 0 ? PLANTAS.push(p) : PLANTAS[i] = p; pintar(); if (!ejemplo) try { await almacen.poner(p); } catch { aviso("No se ha podido guardar"); } }
async function regar(l) {
  const viejas = l.map(p => ({ ...p })), antes = l.map(p => [p.id, nivelHoy(p, hoy(), tiempoDe)]);
  const g = Promise.all(l.map(p => guardar(apuntar(p, { ...p, regada: hoy(), medida: null, mojada: null, nivel: 1, riegos: [hoy(), ...(p.riegos || [])].slice(0, 20) })))); subirAgua(antes);
  aviso(l.length === 1 ? `${l[0].nombre}, regada` : `${l.length} plantas regadas`, () => viejas.forEach(guardar)); await g;
}

/** Luz directa solo si se han puesto horas de sol */
const directa = p => p.luz === false && p.sol > 0;

/* Lluvia de un día de la previsión: lo que recibe cada planta */
function verLluvia(iso) {
  const d = $("#v"), mm = tiempoDe(iso).mm, l = PLANTAS.filter(p => p.fuera && p.lluvia).map(p => [p.nombre, mlLluvia(p, mm)]).sort((a, b) => b[1] - a[1]), media = l.reduce((a, x) => a + x[1], 0) / l.length, r = media < 100 ? 5 : 10, cuanta = agua(Math.round(media / r) * r);
  const txt = !l.length ? "Ninguna de tus plantas recibe lluvia. Si alguna se moja, pulsa su dibujo, después Editar, y marca Le cae la lluvia." : mm < 2 ? "Es muy poca: apenas moja la tierra, así que la app no la cuenta como riego." : l.length > 1 && PLANTAS.some(p => p.suelo) ? "Esto es lo que recibirá cada una, más o menos. En las del suelo se cuenta la tierra que tienen alrededor." : l.length === 1 ? `${l[0][0]} recibirá unos ${cuanta}.` : `Las plantas a las que les cae la lluvia recibirán de media unos ${cuanta} cada una.`;
  d.innerHTML = `<div class="cuerpo"><h2 tabindex="-1" autofocus>Lluvia ${iso === hoy() ? "de hoy" : "del " + fecha(iso, { weekday: "long", day: "numeric" })}, ${litros(mm)}</h2><p>${esc(txt)}</p>${l.length > 1 && mm >= 2 ? `<dl class="reparto">${l.map(([n, ml]) => `<div><dt>${esc(n)}</dt><dd>+${agua(ml)}</dd></div>`).join("")}</dl>` : ""}</div><div class="botones"><button class="bot" id="l-c">Cerrar</button></div>`;
  d.showModal(); $("#l-c").onclick = () => cerrar(d);
}

/* Ficha */
const cerrar = d => { d.close(); d.innerHTML = ""; };
/** Pregunta en una ventana aparte, encima de la que haya. Responde true solo si se pulsa el botón de la acción. */
function confirmar(titulo, texto, accion) {
  return new Promise(ok => { const d = $("#ok"); let si = false; d.innerHTML = `<div class="cuerpo"><h2 id="ok-t">${esc(titulo)}</h2><p>${esc(texto)}</p></div><div class="botones"><button class="bot" id="ok-n">Cancelar</button><button class="bot peligro" id="ok-s">${esc(accion)}</button></div>`;
    $("#ok-n").onclick = () => d.close(); $("#ok-s").onclick = () => { si = true; d.close(); }; d.onclose = () => { d.innerHTML = ""; ok(si); }; d.showModal(); });
}
/** Los litros del suelo, en regaderas de 10 l o, si son muchos, en minutos de manguera (unos 9 l por minuto). */
const medida = ml => ml < 5000 ? "" : ml <= 40000 ? `, ${ml < 7500 ? "algo más de media regadera de 10 l" : Math.round(ml / 1e4) === 1 ? "más o menos una regadera de 10 l" : `unas ${Math.round(ml / 1e4)} regaderas de 10 l`}` : `, unos ${Math.round(ml / 9000)} minutos de manguera`;
function ficha(pid) {
  const s = estado(PLANTAS.find(x => x.id === pid)), p = s.p, d = $("#v"), dias = diasEntre(p.regada, hoy());
  d.innerHTML = `<div class="ficha${p.fuera ? " f" : ""}"><div class="dib">${svgPlanta({ ...p, id: p.id + "-g" }, s.n, s)}</div><div class="txt"><h2>${esc(p.nombre)}</h2><p class="falta">${s.ml ? agua(s.ml) : p.suelo ? "Con agua" : "Llena"}</p>${!s.ml ? "" : p.suelo ? `<p>para empapar la tierra${medida(s.ml)}</p>` : "<p>para llenar la maceta</p>"}
    <dl><dt>Toca</dt><dd>${s.toca ? "hoy" : s.espera ? "no, hoy va a llover" : diasEntre(hoy(), s.d) === 1 ? "mañana" : "el " + fecha(s.d, { weekday: "long", day: "numeric", month: "long" })}</dd><dt>Último riego</dt><dd>${dias <= 0 ? "hoy" : dias === 1 ? "ayer" : `hace ${dias} días`}</dd><dt>${p.fuera ? "Fuera" : "Dentro"}</dt><dd>${p.fuera ? aireFuera(tiempoDe(hoy())) : `${grados(AJUSTES.casa)} de media`}</dd>${lluviaHoy(p) ? `<dt>Lluvia de hoy</dt><dd>+${agua(lluviaHoy(p))}</dd>` : ""}${directa(p) ? `<dt>Luz directa</dt><dd>${p.sol} h al día</dd>` : "<dt>Luz</dt><dd>indirecta</dd>"}</dl></div></div>
    <div class="botones"><button class="bot regar" id="f-r">Regar</button>${s.n < .5 ? '<button class="bot" id="f-h">Sigue húmeda</button>' : ""}${s.n <= .02 || dias <= 0 ? "" : '<button class="bot" id="f-s">Está seca</button>'}<button class="bot" id="f-e">Editar</button><button class="bot" id="f-c">Cerrar</button></div>`;
  d.showModal(); $("#f-c").onclick = () => cerrar(d); $("#f-r").onclick = () => { cerrar(d); regar([p]); }; $("#f-e").onclick = () => editar(p);
  /* Se ha secado antes de lo previsto: toca hoy y, desde ahora, la planta gasta un 15 % más */
  if (s.n > .02 && dias > 0) $("#f-s").onclick = () => { const v = { ...p }; cerrar(d); guardar(apuntar(p, { ...p, medida: hoy(), mojada: tiempoDe(hoy()).cae, nivel: 0, ajuste: Math.min(2.5, (p.ajuste || 1) * 1.15) })); aviso(`${p.nombre}, toca hoy`, () => guardar(v)); };
  /* La tierra manda: se aplaza el riego y, desde ahora, la planta gasta un 15 % menos */
  if (s.n < .5) $("#f-h").onclick = () => { const v = { ...p }; cerrar(d); guardar(apuntar(p, { ...p, medida: hoy(), mojada: tiempoDe(hoy()).cae, nivel: Math.max(s.n, .3), ajuste: Math.max(.4, (p.ajuste || 1) * .85) })); aviso(`${p.nombre}, riego aplazado`, () => guardar(v)); };
}

/* Alta y edición */
function editar(p, sitio) {
  const nueva = !p, d = $("#v"); p = p ? { ...p } : { id: id(), nombre: "", especie: "poto", dias: ESPECIES.poto.dias, maceta: 17, regada: hoy(), nivel: 1, lluvia: true, fuera: sitio === "f" }; let altoPropio = !!p.alto, propio = !nueva && p.nombre !== ESPECIES[p.especie].n;
  d.innerHTML = `<form id="e"><div class="cuerpo"><h2 tabindex="-1" autofocus>${nueva ? `Nueva planta ${p.fuera ? "fuera" : "dentro"}` : esc(p.nombre)}</h2>
    <fieldset><legend>Qué planta es</legend><input type="search" id="e-q" placeholder="Buscar" aria-label="Buscar planta" autocomplete="off"><div class="elige">${Object.entries(ESPECIES).map(([k, e]) => `<label class="op"><input type="radio" name="especie" value="${k}"${!nueva && k === p.especie ? " checked" : ""}>${svgPlanta({ id: "m" + k, especie: k, maceta: 17 }, .8)}${e.n}</label>`).join("")}</div></fieldset>
    <label>Nombre<input id="e-n" maxlength="30" value="${esc(p.nombre)}" placeholder="${nueva ? "" : ESPECIES[p.especie].n}" autocomplete="off"></label>
    <fieldset id="e-w"><legend${nueva ? " hidden" : ""}>Dónde está</legend><div class="sitios"${nueva ? " hidden" : ""}><label class="op"><input type="radio" name="sitio" value="d"${p.fuera ? "" : " checked"}>Dentro</label><label class="op f"><input type="radio" name="sitio" value="f"${p.fuera ? " checked" : ""}>Fuera</label></div><label class="marca" id="e-lc"><input type="checkbox" id="e-l"${p.lluvia ? " checked" : ""}>Le cae la lluvia</label></fieldset>
    <fieldset><legend>Luz</legend><div class="sitios neutro"><label class="op"><input type="radio" name="luz" value="i"${directa(p) ? "" : " checked"}>Indirecta</label><label class="op"><input type="radio" name="luz" value="d"${directa(p) ? " checked" : ""}>Directa</label></div></fieldset>
    <label id="e-sl"><span>Horas de luz directa, <output id="e-so"></output> al día</span><input type="range" id="e-s" min="1" max="12" value="${p.sol || 4}"></label>
    <fieldset><legend>Dónde está plantada</legend><div class="tres">${[["", "Maceta redonda"], ["1", "Maceta rectangular"], ["s", "Suelo o parterre"]].map(([v, t]) => `<label class="op"><input type="radio" name="forma" value="${v}"${v === (p.suelo ? "s" : p.largo ? "1" : "") ? " checked" : ""}>${svgForma(v)}${t}</label>`).join("")}</div></fieldset>
    <div id="e-su"><fieldset><legend>Cómo de alta es</legend><div class="tres altura">${["Hasta la rodilla", "Hasta la cintura", "Más alta"].map((t, i) => `<label class="op"><input type="radio" name="suelo" value="${i + 1}"${(p.suelo || 2) === i + 1 ? " checked" : ""}>${svgAltura(i)}${t}</label>`).join("")}</div></fieldset>
    <fieldset><legend>Cuántas iguales hay juntas</legend><div class="cuantas"><button type="button" id="e-jm" aria-label="Una menos">−</button><output id="e-j">${p.juntas || 1}</output><button type="button" id="e-jp" aria-label="Una más">+</button></div></fieldset>
    <fieldset><legend>Cuánto lleva plantada</legend><div class="sitios neutro"><label class="op"><input type="radio" name="nueva" value="1"${p.suelo && p.nueva ? " checked" : ""}>Menos de un año</label><label class="op"><input type="radio" name="nueva" value=""${p.suelo && p.nueva ? "" : " checked"}>Más de un año</label></div><p id="e-nt">Si la acabas de plantar, riégala todos los días las dos primeras semanas, aunque la app diga que no toca.</p></fieldset></div>
    <label id="e-gl"><span>Largo de la maceta, <output id="e-go">${p.largo || 40}</output> cm</span><input type="range" id="e-g" min="10" max="100" value="${p.largo || 40}"></label>
    <label class="e-pot"><span><span id="e-mt"></span> de la maceta, <output id="e-mo">${p.maceta}</output> cm</span><input type="range" id="e-m" min="6" max="60" value="${p.maceta}"></label>
    <label class="e-pot"><span>Alto de la maceta, <output id="e-ao">${altoDe(p)}</output> cm</span><input type="range" id="e-a" min="5" max="60" value="${altoDe(p)}"></label>
    <fieldset class="e-pot"><legend>Material</legend><div class="material"><label class="op"><input type="radio" name="barro" value=""${p.barro ? "" : " checked"}>${svgMaceta(false)}Plástico</label><label class="op"><input type="radio" name="barro" value="1"${p.barro ? " checked" : ""}>${svgMaceta(true)}Barro</label></div></fieldset>
    <label>Último riego<input type="date" id="e-r" max="${hoy()}" value="${p.regada}"></label></div>
    <div class="botones"><p class="mal" id="e-x" role="alert" hidden></p><button class="bot regar">${nueva ? "Añadir" : "Guardar"}</button><button type="button" class="bot" id="e-c">Cancelar</button>${nueva ? "" : '<button type="button" class="bot mal" id="e-b">Eliminar</button>'}</div></form>`;
  if (!d.open) d.showModal(); d.scrollTop = 0; const f = $("#e"), el = f.querySelector(".elige"), m = el.querySelector(":checked"); if (m) el.scrollLeft = m.parentElement.offsetLeft - el.clientWidth / 2 + 42;
  const ll = () => { $("#e-w").hidden = nueva && !p.fuera; $("#e-lc").hidden = f.sitio.value !== "f"; $("#e-sl").hidden = f.luz.value !== "d"; const fuera = f.sitio.value === "f"; f.querySelector("[name=forma][value=s]").parentElement.hidden = !fuera; if (!fuera && f.forma.value === "s") f.forma.value = ""; const su = f.forma.value === "s"; $("#e-su").hidden = !su; $("#e-nt").hidden = !f.nueva.value; for (const x of f.querySelectorAll(".e-pot")) x.hidden = su; $("#e-gl").hidden = f.forma.value !== "1"; $("#e-go").value = $("#e-g").value; $("#e-mt").textContent = f.forma.value === "1" ? "Ancho" : "Diámetro"; $("#e-so").value = $("#e-s").value; }; ll();
  /* El buscador mira también los otros nombres. «Otra» se queda siempre a la vista. */
  $("#e-q").onkeydown = e => { if (e.key === "Enter") e.preventDefault(); };
  f.oninput = e => { if (e.target.id === "e-q") { const t = llano(e.target.value.trim()); for (const o of f.querySelectorAll(".elige .op")) { const k = o.firstElementChild.value; o.hidden = k !== "otra" && !llano(ESPECIES[k].n + ", " + (ESPECIES[k].alias || "")).includes(t); } el.scrollLeft = 0; return; } if (e.target.name === "especie") { const s = ESPECIES[e.target.value]; $("#e-n").placeholder = s.n; if (!propio) $("#e-n").value = ""; } if (e.target.id === "e-n") propio = !!e.target.value; if (e.target.id === "e-a") altoPropio = true; if (!altoPropio) $("#e-a").value = $("#e-m").value; $("#e-mo").value = $("#e-m").value; $("#e-ao").value = $("#e-a").value; ll(); };
  const juntas = d => { $("#e-j").value = Math.max(1, Math.min(30, Number($("#e-j").value) + d)); }; $("#e-jm").onclick = () => juntas(-1); $("#e-jp").onclick = () => juntas(1);
  const mal = t => { $("#e-x").hidden = false; $("#e-x").textContent = t; };
  $("#e-c").onclick = () => cerrar(d);
  if (!nueva) $("#e-b").onclick = async () => { if (!await confirmar(`¿Eliminar ${p.nombre}?`, "Se borran también sus riegos.", "Eliminar")) return; cerrar(d); PLANTAS = PLANTAS.filter(x => x.id !== p.id); pintar(); if (!ejemplo) almacen.quitar(p.id).catch(() => aviso("No se ha podido eliminar")); aviso(`${p.nombre}, eliminada`, () => guardar(p)); };
  f.onsubmit = e => { e.preventDefault(); if (!f.especie.value) { d.scrollTop = 0; return mal("Elige qué planta es."); } const especie = f.especie.value, dias = nueva || especie !== p.especie ? ESPECIES[especie].dias : p.dias, regada = $("#e-r").value;
    if (!regada || regada > hoy()) return mal("El último riego no puede ser posterior a hoy.");
    const fuera = f.sitio.value === "f", q = { ...p, especie, nombre: $("#e-n").value.trim() || ESPECIES[especie].n, dias, maceta: Number($("#e-m").value), barro: !!f.barro.value, fuera, lluvia: fuera && $("#e-l").checked, luz: f.luz.value !== "d", sol: f.luz.value === "d" ? Number($("#e-s").value) : 0 };
    if (regada !== p.regada) Object.assign(q, { regada, medida: null, mojada: null, nivel: 1 }); const al = Number($("#e-a").value); if (al !== q.maceta) q.alto = al; else delete q.alto; if (f.forma.value === "1") q.largo = Number($("#e-g").value); else delete q.largo;
    delete q.suelo; delete q.juntas; delete q.nueva; if (f.forma.value === "s") { q.suelo = Number(f.suelo.value); q.juntas = Number($("#e-j").value); q.barro = false; delete q.alto; q.maceta = p.maceta; if (f.nueva.value) q.nueva = p.suelo && p.nueva ? p.nueva : hoy(); }
    if (especie !== p.especie || !p.suelo !== !q.suelo) delete q.ajuste; delete q.foto;
    if (ejemplo && nueva) { ejemplo = false; PLANTAS = []; } cerrar(d); guardar(nueva || regada !== p.regada ? apuntar(nueva ? null : p, q) : q); };
}

/* Temperatura de casa, puesta a mano */
function casa() {
  const d = $("#v");
  d.innerHTML = `<form id="t"><div class="cuerpo"><h2>Temperatura media de la casa</h2><label><output class="falta" id="t-o" style="margin:0">${AJUSTES.casa}°</output><input type="range" id="t-r" min="14" max="32" value="${AJUSTES.casa}" aria-label="Grados"></label></div><div class="botones"><button class="bot regar">Guardar</button><button type="button" class="bot" id="t-c">Cancelar</button></div></form>`;
  d.showModal(); $("#t-r").oninput = e => $("#t-o").value = e.target.value + "°"; $("#t-c").onclick = () => cerrar(d);
  $("#t").onsubmit = e => { e.preventDefault(); AJUSTES = { ...AJUSTES, casa: Number($("#t-r").value) }; cerrar(d); pintar(); almacen.ponerAjustes(AJUSTES).catch(() => aviso("No se ha podido guardar")); };
}

/* Ciudad */
function ciudad() {
  const d = $("#v"), est = TIEMPO.fecha ? `La app usa la previsión del tiempo de ${TIEMPO.lugar.nombre}, actualizada ${TIEMPO.fecha === hoy() ? "hoy" : "el " + fecha(TIEMPO.fecha, { day: "numeric", month: "long" })}.` : `Sin previsión de ${TIEMPO.lugar.nombre}. Mientras tanto, la app usa la media de cada mes en Alicante.`;
  d.innerHTML = `<form id="c"><div class="cuerpo"><h2 tabindex="-1" autofocus>${esc(TIEMPO.lugar.nombre)}</h2><p id="c-e">${esc(est)}</p><label>Busca una ciudad para cambiar tu ubicación<input id="c-q" enterkeyhint="search" autocomplete="off"></label><div class="lista" id="c-l"></div></div><div class="botones"><button class="bot regar">Buscar</button><button type="button" class="bot" id="c-c">Cerrar</button></div></form>`;
  d.showModal(); $("#c-c").onclick = () => cerrar(d);
  $("#c").onsubmit = async e => { e.preventDefault(); const q = $("#c-q").value.trim(), l = $("#c-l"); if (!q) return; l.textContent = "Buscando…";
    try { const r = await buscarLugar(q); if (!l.isConnected) return; l.innerHTML = r.length ? r.map((x, i) => `<button type="button" data-i="${i}"><b>${esc(x.nombre)}</b> ${esc(x.zona)}</button>`).join("") : `No aparece ninguna ciudad con el nombre "${esc(q)}".`;
      l.onclick = async ev => { const b = ev.target.closest("[data-i]"); if (!b) return; const x = r[b.dataset.i]; l.textContent = "Cargando el tiempo…"; if (await actualizarTiempo({ nombre: x.nombre, lat: x.lat, lon: x.lon })) { cerrar(d); pintar(); } else l.textContent = "No se ha podido cargar el tiempo de esa ciudad."; };
    } catch { if (l.isConnected) l.textContent = "No hay conexión con el servicio del tiempo."; } };
}

document.addEventListener("click", e => { const b = e.target.closest(".planta[data-id]"); if (b) ficha(b.dataset.id); const x = e.target.closest(".hueco"); if (x) editar(null, x.dataset.sitio); const l = e.target.closest("[data-lluvia]"); if (l) verLluvia(l.dataset.lluvia); });
$("#ciudad").onclick = ciudad; $("#casa").onclick = casa; $("#v").addEventListener("click", e => { if (e.target === $("#v")) cerrar($("#v")); });
$("#regar").onclick = () => regar(PLANTAS.map(estado).filter(s => s.toca).map(s => s.p));
$("#limpiar").onclick = () => { ejemplo = false; PLANTAS = []; pintar(); };
const marca = () => hoy() + new Date().getHours(); let ahora = marca(); document.addEventListener("visibilitychange", async () => { if (document.hidden) return; if (ahora !== marca()) { ahora = marca(); pintar(); } if (Date.now() - (TIEMPO.hora || 0) > 36e5 && await actualizarTiempo()) pintar(); });

(async () => {
  cargarTiempo(); await abrirAlmacen(); iniciarMes();   // las páginas, cuando ya se sabe dónde se guarda: se puede entrar por #ayuda o #guia
  try { const [pl, aj] = await Promise.all([almacen.leer(), almacen.ajustes()]); PLANTAS = pl.map(alDia); AJUSTES = { ...AJUSTES, ...aj }; if (!PLANTAS.length) { ejemplo = true; PLANTAS = ejemplos(); } iniciarCopia(); pintar(); if (enGuia()) pintarGuia(); } catch { $("#titulo").textContent = "No se han podido leer tus plantas"; $("#que").textContent = "Recarga la página para volver a intentarlo."; return; }
  if (await actualizarTiempo()) { if (ejemplo) PLANTAS = ejemplos(); pintar(); }
  if ("serviceWorker" in navigator && window.self === window.top) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
