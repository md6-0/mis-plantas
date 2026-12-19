"use strict";
/* Último mes: el agua de cada planta, día a día, dibujada como una jardinera de cristal que se alarga con el tiempo. */
const MES = 30;
const ICONO = { riego: '<path d="M7 8h8v9H7zM7 10L2 6M1 8l3-4M15 10c5-1 5 5 0 5M8 8c0-4 6-4 6 0"/>', lluvia: '<path d="M5 4v5M11 2v5M16 6v5M8 12v5M14 14v4"/>' };
const resumen = (p, s) => { const r = s.filter(x => x.riego).length, mm = p.fuera && p.lluvia ? s.reduce((a, x) => a + x.mm, 0) : 0; return (r ? `${r} ${r === 1 ? "riego" : "riegos"}` : "Sin riegos") + (mm >= .05 ? ` y ${litros(mm)} de lluvia` : ""); };
const diaTxt = (x, h) => `${x.d === h ? "Hoy" : mayus(fecha(x.d, { weekday: "short" })) + " " + fecha(x.d, { day: "numeric", month: "short" })}, ${Math.round(x.n * 100)} % de agua${x.riego ? ", regada" : ""}`;

function jardinera(s) {
  const p = s.p, h = hoy(), l = serie(p, h, tiempoDe, MES), k = Math.min(MES - 1, MES - diasEntre(l[0].d, h)), ancho = MES - k, X = x => ancho - diasEntre(x.d, h), Y = n => (100 - 100 * n).toFixed(1);
  const linea = (l.length > 1 ? l : [{ ...l[0], d: masDias(h, -1), antes: null }, l[0]]).map(x => (x.antes != null && x.riego ? `L${X(x)} ${Y(x.antes)}` : "") + `L${X(x)} ${Y(x.n)}`).join("");
  let ult = -9; const marcas = l.map(x => { const t = x.riego ? "riego" : x.entra > 0 ? "lluvia" : ""; if (!t || X(x) - ult < 2) return ""; ult = X(x); return `<svg class="${t}" viewBox="0 0 20 20" style="left:${X(x) / ancho * 100}%" aria-hidden="true">${ICONO[t]}</svg>`; }).join("");
  return `<article class="mes-p" data-id="${esc(p.id)}"><h3>${esc(p.nombre)}</h3><output>${resumen(p, l)}</output>
    ${svgPlanta({ ...p, id: p.id + "-m" }, s.n)}
    <div class="caja">${k >= 12 ? `<p>Sin datos hasta el ${fecha(l[0].d, { day: "numeric", month: "short" })}</p>` : ""}<div class="jar${p.barro ? " barro" : ""}" style="left:${k / MES * 100}%">${marcas}<svg class="curva" viewBox="0 0 ${ancho} 100" preserveAspectRatio="none" aria-hidden="true"><path class="agua" d="M0 100${linea}V100Z"/></svg><i hidden></i><input type="range" min="0" max="${l.length - 1}" value="${l.length - 1}" aria-label="Agua de ${esc(p.nombre)} cada día" aria-valuetext="${esc(diaTxt(l.at(-1), h))}"></div></div>
    <div class="eje"><span>${fecha(masDias(h, -MES), { day: "numeric", month: "short" })}</span><span>${fecha(masDias(h, -MES / 2), { day: "numeric", month: "short" })}</span><span>Hoy</span></div></article>`;
}
function pintarMes() {
  const S = PLANTAS.map(estado); SERIES = {};
  for (const [sel, f] of [["#mes-f", true], ["#mes-d", false]]) { const l = S.filter(s => !!s.p.fuera === f), z = $(sel); z.hidden = !l.length; z.querySelector(".lista-mes").innerHTML = l.map(jardinera).join(""); }
}
let SERIES = {};
/** Señala un día del gráfico y escribe cuánta agua había. Sin día, vuelve al resumen. */
function senalar(a, i) {
  const p = PLANTAS.find(x => x.id === a.dataset.id); if (!p) return; const l = SERIES[p.id] ||= serie(p, hoy(), tiempoDe, MES), r = a.querySelector("input"), m = a.querySelector(".jar i"), o = a.querySelector("output");
  if (i == null) { m.hidden = true; o.textContent = resumen(p, l); o.className = ""; return; }
  i = Math.max(0, Math.min(l.length - 1, i)); r.value = i; m.hidden = false; m.style.left = (l.length > 1 ? i / (l.length - 1) * 100 : 100) + "%"; o.textContent = diaTxt(l[i], hoy()); o.className = "dia"; r.setAttribute("aria-valuetext", o.textContent);
}
function iniciarMes() {
  const z = $("#mes"), art = e => e.target.matches && e.target.matches(".jar input") ? e.target.closest("article") : null;
  z.addEventListener("input", e => { const a = art(e); if (a) senalar(a, Number(e.target.value)); });
  z.addEventListener("focusin", e => { const a = art(e); if (a) senalar(a, Number(e.target.value)); });
  z.addEventListener("focusout", e => { const a = art(e); if (a) senalar(a); });
  z.addEventListener("pointermove", e => { const a = art(e); if (a && e.pointerType === "mouse") { const c = e.target.getBoundingClientRect(); senalar(a, Math.round((e.clientX - c.left) / c.width * e.target.max)); } });
  z.addEventListener("pointerout", e => { const a = art(e); if (a && e.pointerType === "mouse" && document.activeElement !== e.target) senalar(a); });
  $("#ver-mes").onclick = () => { desdeInicio = true; location.hash = "mes"; };
  $("#ver-ayuda").onclick = () => { desdeInicio = true; location.hash = "ayuda"; };
  iniciarGuia();
  for (const b of document.querySelectorAll(".volver")) b.onclick = () => { if (desdeInicio) history.back(); else location.hash = ""; desdeInicio = false; };
  addEventListener("hashchange", ver); ver();
}

const enMes = () => location.hash === "#mes", enAyuda = () => location.hash === "#ayuda", enGuia = () => location.hash === "#guia";
function ver() { $("#inicio").hidden = enMes() || enAyuda() || enGuia(); $("#mes").hidden = !enMes(); $("#ayuda").hidden = !enAyuda(); if (enMes()) pintarMes(); if (enAyuda()) pintarAyuda(); $("#guia").hidden = !enGuia(); if (enGuia()) pintarGuia(); scrollTo(0, 0); }
let desdeInicio = false;
